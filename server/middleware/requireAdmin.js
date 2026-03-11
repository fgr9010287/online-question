const Admin = require('../models/Admin')

/**
 * 管理员权限校验中间件
 */
module.exports = async function requireAdmin(req, res, next) {
  try {
    const admin = await Admin.findOne({ openid: req.openid })
    if (!admin) return res.json({ code: -1, message: '无管理员权限' })
    next()
  } catch (e) {
    res.json({ code: -1, message: e.message })
  }
}
