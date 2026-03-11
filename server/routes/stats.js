const express = require('express')
const Record = require('../models/Record')
const WrongQuestion = require('../models/WrongQuestion')
const Exam = require('../models/Exam')
const Category = require('../models/Category')
const Question = require('../models/Question')

const router = express.Router()

// GET /api/stats/overview
router.get('/overview', async (req, res) => {
  try {
    const openid = req.openid

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    // 并行查询，避免串行等待
    const [recordStats, wrongCount, examCount, todayCount, recentExams] = await Promise.all([
      Record.aggregate([
        { $match: { openid } },
        { $group: { _id: null, total: { $sum: 1 }, correct: { $sum: { $cond: ['$isCorrect', 1, 0] } } } }
      ]),
      WrongQuestion.countDocuments({ openid, mastered: false }),
      Exam.countDocuments({ openid }),
      Record.countDocuments({ openid, createdAt: { $gte: today } }),
      Exam.find({ openid }).sort({ createdAt: -1 }).limit(5).lean()
    ])

    const totalAnswered = recordStats[0]?.total || 0
    const totalCorrect = recordStats[0]?.correct || 0

    res.json({
      code: 0,
      data: {
        totalAnswered,
        totalCorrect,
        correctRate: totalAnswered > 0 ? Math.round(totalCorrect / totalAnswered * 100) : 0,
        wrongCount,
        examCount,
        todayCount,
        recentExams
      }
    })
  } catch (e) {
    res.json({ code: -1, message: e.message })
  }
})

// GET /api/stats/category/:categoryId
router.get('/category/:categoryId', async (req, res) => {
  try {
    const { categoryId } = req.params
    const openid = req.openid

    const [totalQuestions, recordStats] = await Promise.all([
      Question.countDocuments({ categoryId }),
      Record.aggregate([
        { $match: { openid, categoryId: new (require('mongoose').Types.ObjectId)(categoryId) } },
        { $group: { _id: null, total: { $sum: 1 }, correct: { $sum: { $cond: ['$isCorrect', 1, 0] } } } }
      ])
    ])

    const answered = recordStats[0]?.total || 0
    const correct = recordStats[0]?.correct || 0

    res.json({
      code: 0,
      data: {
        totalQuestions,
        answered,
        correct,
        correctRate: answered > 0 ? Math.round(correct / answered * 100) : 0
      }
    })
  } catch (e) {
    res.json({ code: -1, message: e.message })
  }
})

// GET /api/stats/report
router.get('/report', async (req, res) => {
  try {
    const openid = req.openid

    // 7天前的起始时间
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6)
    sevenDaysAgo.setHours(0, 0, 0, 0)

    const [
      totalStats,
      dailyStats,
      categoryRecordStats,
      categories,
      questionCounts,
      wrongCount,
      exams
    ] = await Promise.all([
      // 总体统计
      Record.aggregate([
        { $match: { openid } },
        { $group: { _id: null, total: { $sum: 1 }, correct: { $sum: { $cond: ['$isCorrect', 1, 0] } } } }
      ]),
      // 近7天每日统计
      Record.aggregate([
        { $match: { openid, createdAt: { $gte: sevenDaysAgo } } },
        { $group: {
          _id: { $dateToString: { format: '%m/%d', date: '$createdAt' } },
          total: { $sum: 1 },
          correct: { $sum: { $cond: ['$isCorrect', 1, 0] } }
        }}
      ]),
      // 按分类统计
      Record.aggregate([
        { $match: { openid } },
        { $group: {
          _id: '$categoryId',
          total: { $sum: 1 },
          correct: { $sum: { $cond: ['$isCorrect', 1, 0] } }
        }}
      ]),
      Category.find().lean(),
      Question.aggregate([{ $group: { _id: '$categoryId', count: { $sum: 1 } } }]),
      WrongQuestion.countDocuments({ openid, mastered: false }),
      Exam.find({ openid }).sort({ createdAt: -1 }).limit(10).lean()
    ])

    // 构建7天趋势
    const dailyMap = {}
    dailyStats.forEach(d => { dailyMap[d._id] = d })
    const days = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const key = (d.getMonth() + 1) + '/' + d.getDate()
      // 聚合返回的格式可能带前导零，构建兼容映射
      const padKey = String(d.getMonth() + 1).padStart(2, '0') + '/' + String(d.getDate()).padStart(2, '0')
      const stat = dailyMap[key] || dailyMap[padKey] || { total: 0, correct: 0 }
      days.push({
        date: key,
        total: stat.total,
        correct: stat.correct,
        rate: stat.total > 0 ? Math.round(stat.correct / stat.total * 100) : 0
      })
    }

    // 构建分类统计
    const qCountMap = {}
    questionCounts.forEach(c => { qCountMap[c._id.toString()] = c.count })
    const catRecordMap = {}
    categoryRecordStats.forEach(c => { if (c._id) catRecordMap[c._id.toString()] = c })

    const categoryStats = categories.map(cat => {
      const catId = cat._id.toString()
      const stat = catRecordMap[catId] || { total: 0, correct: 0 }
      return {
        name: cat.name,
        totalQuestions: qCountMap[catId] || 0,
        answered: stat.total,
        correct: stat.correct,
        rate: stat.total > 0 ? Math.round(stat.correct / stat.total * 100) : 0
      }
    })

    const totalAnswered = totalStats[0]?.total || 0
    const totalCorrect = totalStats[0]?.correct || 0

    res.json({
      code: 0,
      data: {
        days,
        categoryStats,
        totalAnswered,
        totalCorrect,
        correctRate: totalAnswered > 0 ? Math.round(totalCorrect / totalAnswered * 100) : 0,
        wrongCount,
        examCount: exams.length,
        recentExams: exams
      }
    })
  } catch (e) {
    res.json({ code: -1, message: e.message })
  }
})

module.exports = router
