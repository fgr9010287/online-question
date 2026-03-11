const jwt = require('jsonwebtoken')
const config = require('../config')

/**
 * JWT 鉴权中间件
 * 从 Authorization: Bearer <token> 中解析 openid
 * 解析后挂载到 req.openid
 */
module.exports = function auth(req, res, next) {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ code: -1, message: '未登录' })
  }

  try {
    const token = header.slice(7)
    const decoded = jwt.verify(token, config.jwtSecret)
    req.openid = decoded.openid
    next()
  } catch (e) {
    res.status(401).json({ code: -1, message: 'token 无效或已过期' })
  }
}
