const express = require('express')
const WrongQuestion = require('../models/WrongQuestion')
const Question = require('../models/Question')

const router = express.Router()

// GET /api/wrong-questions?categoryId=xxx&page=1&pageSize=20
router.get('/', async (req, res) => {
  try {
    const { categoryId, page = 1, pageSize = 20 } = req.query
    const openid = req.openid
    const filter = { openid, mastered: false }
    if (categoryId) filter.categoryId = categoryId

    const total = await WrongQuestion.countDocuments(filter)
    const wrongs = await WrongQuestion.find(filter)
      .skip((page - 1) * pageSize)
      .limit(Number(pageSize))
      .sort({ createdAt: -1 })
      .lean()

    // 关联查询题目详情
    const questionIds = wrongs.map(w => w.questionId)
    const questions = await Question.find({ _id: { $in: questionIds } }).lean()
    const qMap = {}
    questions.forEach(q => { qMap[q._id.toString()] = q })

    const list = wrongs.map(w => ({
      _id: w._id,
      questionId: w.questionId,
      wrongCount: w.wrongCount,
      question: qMap[w.questionId.toString()] || null
    })).filter(item => item.question)

    res.json({ code: 0, data: { list, total, page: Number(page), pageSize: Number(pageSize) } })
  } catch (e) {
    res.json({ code: -1, message: e.message })
  }
})

// POST /api/wrong-questions/:questionId/mastered
router.post('/:questionId/mastered', async (req, res) => {
  try {
    await WrongQuestion.findOneAndUpdate(
      { openid: req.openid, questionId: req.params.questionId },
      { mastered: true }
    )
    res.json({ code: 0, data: { success: true } })
  } catch (e) {
    res.json({ code: -1, message: e.message })
  }
})

module.exports = router
