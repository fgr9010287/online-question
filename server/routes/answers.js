const express = require('express')
const Record = require('../models/Record')
const WrongQuestion = require('../models/WrongQuestion')
const Question = require('../models/Question')

const router = express.Router()

// POST /api/answers
router.post('/', async (req, res) => {
  try {
    const { questionId, categoryId, userAnswer } = req.body
    const openid = req.openid

    // 服务端判分：根据题库答案重新计算 isCorrect
    const question = await Question.findById(questionId)
    if (!question) {
      return res.json({ code: -1, message: '题目不存在' })
    }

    const isCorrect = question.answer === userAnswer

    await Record.create({ openid, questionId, categoryId, userAnswer, isCorrect })

    // 维护错题集
    if (!isCorrect) {
      await WrongQuestion.findOneAndUpdate(
        { openid, questionId },
        { $inc: { wrongCount: 1 }, $set: { mastered: false, categoryId } },
        { upsert: true }
      )
    }

    res.json({ code: 0, data: { success: true, isCorrect } })
  } catch (e) {
    res.json({ code: -1, message: e.message })
  }
})

module.exports = router
