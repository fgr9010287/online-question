const express = require('express')
const Category = require('../models/Category')
const Question = require('../models/Question')

const router = express.Router()

// GET /api/categories
router.get('/', async (req, res) => {
  try {
    const categories = await Category.find().sort({ order: 1, createdAt: -1 }).lean()
    const counts = await Question.aggregate([
      { $group: { _id: '$categoryId', count: { $sum: 1 } } }
    ])
    const countMap = {}
    counts.forEach(c => { countMap[c._id.toString()] = c.count })

    const list = categories.map(c => ({
      _id: c._id,
      name: c.name,
      questionCount: countMap[c._id.toString()] || 0,
      order: c.order,
      createTime: c.createdAt
    }))
    res.json({ code: 0, data: list })
  } catch (e) {
    res.json({ code: -1, message: e.message })
  }
})

module.exports = router
