const express = require('express')
const mongoose = require('mongoose')
const Question = require('../models/Question')

const router = express.Router()

// GET /api/questions?categoryId=xxx&page=1&pageSize=20
router.get('/', async (req, res) => {
  try {
    const { categoryId, page = 1, pageSize = 20 } = req.query
    const filter = categoryId ? { categoryId: new mongoose.Types.ObjectId(categoryId) } : {}
    const total = await Question.countDocuments(filter)
    const list = await Question.find(filter)
      .skip((page - 1) * pageSize)
      .limit(Number(pageSize))
      .lean()

    res.json({ code: 0, data: { list, total, page: Number(page), pageSize: Number(pageSize) } })
  } catch (e) {
    res.json({ code: -1, message: e.message })
  }
})

// GET /api/questions/random?categoryId=xxx&count=50
router.get('/random', async (req, res) => {
  try {
    const { categoryId, count = 50 } = req.query
    const filter = categoryId ? { categoryId: new mongoose.Types.ObjectId(categoryId) } : {}
    const list = await Question.aggregate([
      { $match: filter },
      { $sample: { size: Number(count) } }
    ])
    res.json({ code: 0, data: list })
  } catch (e) {
    res.json({ code: -1, message: e.message })
  }
})

module.exports = router
