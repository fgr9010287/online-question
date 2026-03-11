const express = require('express')
const mongoose = require('mongoose')
const rateLimit = require('express-rate-limit')
const config = require('../config')
const Admin = require('../models/Admin')
const Category = require('../models/Category')
const Question = require('../models/Question')
const WrongQuestion = require('../models/WrongQuestion')
const Record = require('../models/Record')
const Exam = require('../models/Exam')
const requireAdmin = require('../middleware/requireAdmin')

const router = express.Router()

// 管理员密码验证限流：每 IP 每 15 分钟最多 5 次尝试
const adminSetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 分钟
  max: 5, // 最多 5 次尝试
  message: { code: -1, message: '尝试次数过多，请 15 分钟后再试' },
  standardHeaders: true,
  legacyHeaders: false,
})

// GET /api/admin/check
router.get('/check', async (req, res) => {
  try {
    const admin = await Admin.findOne({ openid: req.openid })
    res.json({ code: 0, data: { isAdmin: !!admin, openid: req.openid } })
  } catch (e) {
    res.json({ code: -1, message: e.message })
  }
})

// POST /api/admin/set
router.post('/set', adminSetLimiter, async (req, res) => {
  try {
    const { password } = req.body
    if (password !== config.adminPassword) {
      return res.json({ code: -1, message: '管理员密码错误' })
    }

    await Admin.findOneAndUpdate(
      { openid: req.openid },
      { openid: req.openid },
      { upsert: true }
    )
    res.json({ code: 0, data: { isAdmin: true }, message: '设置成功' })
  } catch (e) {
    res.json({ code: -1, message: e.message })
  }
})

// DELETE /api/admin/categories/:id
router.delete('/categories/:id', requireAdmin, async (req, res) => {
  const session = await mongoose.startSession()
  session.startTransaction()
  try {
    const categoryId = req.params.id
    // 删除该分类下所有题目
    const deleted = await Question.deleteMany({ categoryId }, { session })
    await Category.findByIdAndDelete(categoryId, { session })
    await session.commitTransaction()
    res.json({ code: 0, data: { deletedQuestions: deleted.deletedCount } })
  } catch (e) {
    await session.abortTransaction()
    res.json({ code: -1, message: e.message })
  } finally {
    session.endSession()
  }
})

// DELETE /api/admin/questions/:id
router.delete('/questions/:id', requireAdmin, async (req, res) => {
  const session = await mongoose.startSession()
  session.startTransaction()
  try {
    const questionId = req.params.id
    await Question.findByIdAndDelete(questionId, { session })
    await WrongQuestion.deleteMany({ questionId }, { session })
    await session.commitTransaction()
    res.json({ code: 0, data: { deleted: true } })
  } catch (e) {
    await session.abortTransaction()
    res.json({ code: -1, message: e.message })
  } finally {
    session.endSession()
  }
})

// GET /api/admin/stats
router.get('/stats', requireAdmin, async (req, res) => {
  try {
    const totalQuestions = await Question.countDocuments()
    const totalCategories = await Category.countDocuments()
    const totalRecords = await Record.countDocuments()
    const totalExams = await Exam.countDocuments()

    const categories = await Category.find().sort({ createdAt: -1 }).lean()
    const counts = await Question.aggregate([
      { $group: { _id: '$categoryId', count: { $sum: 1 } } }
    ])
    const countMap = {}
    counts.forEach(c => { countMap[c._id.toString()] = c.count })

    const catList = categories.map(c => ({
      ...c,
      questionCount: countMap[c._id.toString()] || 0
    }))

    res.json({
      code: 0,
      data: {
        totalQuestions,
        totalCategories,
        totalRecords,
        totalExams,
        categories: catList
      }
    })
  } catch (e) {
    res.json({ code: -1, message: e.message })
  }
})

module.exports = router
