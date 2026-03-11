const express = require('express')
const Question = require('../models/Question')
const Exam = require('../models/Exam')
const Record = require('../models/Record')
const WrongQuestion = require('../models/WrongQuestion')

const router = express.Router()

// POST /api/exams
// 前端发送 answers 为数组: [{ questionId, userAnswer, isCorrect }]
router.post('/', async (req, res) => {
  try {
    const { answers, duration } = req.body
    const categoryId = req.body.categoryId || undefined
    const openid = req.openid
    let correctCount = 0

    const wrongList = []

    if (!Array.isArray(answers) || answers.length === 0) {
      return res.json({ code: -1, message: '答题数据不能为空' })
    }

    // 数组格式：从数据库重新校验答案
    const questionIds = answers.map(a => a.questionId).filter(Boolean)
    const questions = await Question.find({ _id: { $in: questionIds } }).lean()
    const qMap = {}
    questions.forEach(q => { qMap[q._id.toString()] = q })

    answers.forEach(a => {
      const q = qMap[a.questionId]
      if (!q) return
      let correct = false
      if (a.userAnswer) {
        if (q.type === 'multi') {
          if (Array.isArray(a.userAnswer)) {
            const s1 = [...a.userAnswer].sort()
            const s2 = [...q.answer].sort()
            correct = s1.length === s2.length && s1.every((v, i) => v === s2[i])
          }
        } else {
          correct = a.userAnswer === q.answer
        }
      }
      if (correct) {
        correctCount++
      } else {
        wrongList.push({ questionId: a.questionId, categoryId: q.categoryId })
      }
    })

    // 写入答题记录
    const records = answers.map(a => {
      const q = qMap[a.questionId]
      return q ? {
        openid,
        questionId: a.questionId,
        categoryId: q.categoryId,
        userAnswer: a.userAnswer,
        isCorrect: wrongList.every(w => w.questionId !== a.questionId)
      } : null
    }).filter(Boolean)
    if (records.length > 0) await Record.insertMany(records)

    // 写入错题集（未答+答错）
    for (const w of wrongList) {
      await WrongQuestion.findOneAndUpdate(
        { openid, questionId: w.questionId },
        { $inc: { wrongCount: 1 }, $set: { mastered: false, categoryId: w.categoryId } },
        { upsert: true }
      )
    }

    // 使用实际答题数量计算分数，防止客户端伪造 questionCount
    const actualQuestionCount = answers.length
    const score = actualQuestionCount > 0 ? Math.round((correctCount / actualQuestionCount) * 100) : 0
    const exam = await Exam.create({ openid, categoryId, questionCount: actualQuestionCount, correctCount, score, duration })

    res.json({ code: 0, data: { examId: exam._id, score, correctCount, questionCount } })
  } catch (e) {
    res.json({ code: -1, message: e.message })
  }
})

module.exports = router
