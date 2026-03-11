const express = require('express')
const jwt = require('jsonwebtoken')
const config = require('../config')
const { code2session } = require('../utils/wechat')

const router = express.Router()

/**
 * POST /api/auth/login
 * Body: { code }
 * 通过 wx.login 的 code 换取 openid，签发 JWT
 */
router.post('/login', async (req, res) => {
  try {
    const { code, devUser } = req.body
    if (!code) return res.json({ code: -1, message: '缺少 code' })

    const session = await code2session(code, devUser)
    const token = jwt.sign({ openid: session.openid }, config.jwtSecret, { expiresIn: '30d' })

    res.json({ code: 0, data: { token, openid: session.openid } })
  } catch (e) {
    res.json({ code: -1, message: e.message })
  }
})

module.exports = router
