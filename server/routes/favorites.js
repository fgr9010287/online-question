const express = require('express')
const Favorite = require('../models/Favorite')
const Question = require('../models/Question')

const router = express.Router()

// POST /api/favorites
router.post('/', async (req, res) => {
  try {
    const { questionId } = req.body
    await Favorite.findOneAndUpdate(
      { openid: req.openid, questionId },
      { openid: req.openid, questionId },
      { upsert: true }
    )
    res.json({ code: 0, data: { added: true } })
  } catch (e) {
    res.json({ code: -1, message: e.message })
  }
})

// DELETE /api/favorites/:questionId
router.delete('/:questionId', async (req, res) => {
  try {
    await Favorite.deleteOne({ openid: req.openid, questionId: req.params.questionId })
    res.json({ code: 0, data: { removed: true } })
  } catch (e) {
    res.json({ code: -1, message: e.message })
  }
})

// GET /api/favorites?page=1&pageSize=20
router.get('/', async (req, res) => {
  try {
    const { page = 1, pageSize = 20 } = req.query
    const openid = req.openid
    const total = await Favorite.countDocuments({ openid })
    const favs = await Favorite.find({ openid })
      .skip((page - 1) * pageSize)
      .limit(Number(pageSize))
      .sort({ createdAt: -1 })
      .lean()

    const questionIds = favs.map(f => f.questionId)
    const questions = await Question.find({ _id: { $in: questionIds } }).lean()
    const qMap = {}
    questions.forEach(q => { qMap[q._id.toString()] = q })

    const list = favs.map(f => qMap[f.questionId.toString()]).filter(Boolean)

    res.json({ code: 0, data: { list, total, page: Number(page), pageSize: Number(pageSize) } })
  } catch (e) {
    res.json({ code: -1, message: e.message })
  }
})

// GET /api/favorites/check/:questionId
router.get('/check/:questionId', async (req, res) => {
  try {
    const fav = await Favorite.findOne({ openid: req.openid, questionId: req.params.questionId })
    res.json({ code: 0, data: { isFavorite: !!fav } })
  } catch (e) {
    res.json({ code: -1, message: e.message })
  }
})

// POST /api/favorites/batch-check
router.post('/batch-check', async (req, res) => {
  try {
    const { questionIds } = req.body
    const favs = await Favorite.find({ openid: req.openid, questionId: { $in: questionIds || [] } }).lean()
    const favoriteIds = favs.map(f => f.questionId.toString())
    res.json({ code: 0, data: { favoriteIds } })
  } catch (e) {
    res.json({ code: -1, message: e.message })
  }
})

module.exports = router
