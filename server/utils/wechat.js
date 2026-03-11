const https = require('https')
const config = require('../config')

/**
 * 通过 wx.login 的 code 换取 openid
 * 开发模式（未配置 appid/secret）：使用 devUser 作为 openid
 * 生产模式：调用微信 code2session 接口
 */
function code2session(code, devUser) {
  // 只在明确的开发环境才允许 dev 模式，防止生产环境误开后门
  if ((!config.wx.appid || !config.wx.secret) && process.env.NODE_ENV === 'development') {
    // 开发模式：用 devUser 区分不同测试用户
    const user = devUser || 'default'
    return Promise.resolve({ openid: 'dev_' + user })
  }

  // 生产环境必须配置微信 appid/secret
  if (!config.wx.appid || !config.wx.secret) {
    return Promise.reject(new Error('生产环境必须配置 WX_APPID 和 WX_SECRET'))
  }

  // 生产模式：真实微信登录
  const url = `https://api.weixin.qq.com/sns/jscode2session?appid=${config.wx.appid}&secret=${config.wx.secret}&js_code=${code}&grant_type=authorization_code`

  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = ''
      res.on('data', chunk => { data += chunk })
      res.on('end', () => {
        try {
          const json = JSON.parse(data)
          if (json.openid) resolve(json)
          else reject(new Error(json.errmsg || 'code2session failed'))
        } catch (e) {
          reject(e)
        }
      })
    }).on('error', reject)
  })
}

module.exports = { code2session }
