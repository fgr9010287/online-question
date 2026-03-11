const express = require('express')
const Checkin = require('../models/Checkin')

const router = express.Router()

// 配置：最大连续天数计算范围
const MAX_STREAK_DAYS = process.env.MAX_STREAK_DAYS || 365

function todayStr() {
  const d = new Date()
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function calcStreak(dateSet) {
  let streak = 0
  const d = new Date()
  if (dateSet.has(todayStr())) {
    streak = 1
    for (let i = 1; i < MAX_STREAK_DAYS; i++) {
      d.setDate(d.getDate() - 1)
      const year = d.getFullYear()
      const month = String(d.getMonth() + 1).padStart(2, '0')
      const day = String(d.getDate()).padStart(2, '0')
      const k = `${year}-${month}-${day}`
      if (dateSet.has(k)) streak++
      else break
    }
  }
  return streak
}

// POST /api/checkin
router.post('/', async (req, res) => {
  try {
    const openid = req.openid
    const date = todayStr()

    const existing = await Checkin.findOne({ openid, date })
    if (existing) return res.json({ code: -1, message: '今日已打卡' })

    await Checkin.create({ openid, date })

    const allCheckins = await Checkin.find({ openid }).lean()
    const dateSet = new Set(allCheckins.map(c => c.date))

    res.json({ code: 0, data: { streak: calcStreak(dateSet), totalDays: allCheckins.length } })
  } catch (e) {
    res.json({ code: -1, message: e.message })
  }
})

// GET /api/checkin/status
router.get('/status', async (req, res) => {
  try {
    const openid = req.openid
    const allCheckins = await Checkin.find({ openid }).lean()
    const dateSet = new Set(allCheckins.map(c => c.date))

    res.json({
      code: 0,
      data: {
        checkedToday: dateSet.has(todayStr()),
        streak: calcStreak(dateSet),
        totalDays: allCheckins.length
      }
    })
  } catch (e) {
    res.json({ code: -1, message: e.message })
  }
})

module.exports = router
