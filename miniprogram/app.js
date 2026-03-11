const cloud = require('./utils/cloud')

App({
  onLaunch() {
    this._loginCallbacks = []
    this._loginDone = false
    this.doLogin()
  },

  doLogin() {
    wx.login({
      success: async (res) => {
        if (!res.code) {
          console.error('wx.login 失败')
          this._fireLoginReady()
          return
        }
        try {
          const data = await cloud.login(res.code)
          cloud.setToken(data.token)
          this.globalData.openid = data.openid
          this._fireLoginReady()
          this.checkAdmin()
        } catch (e) {
          console.error('登录失败:', e)
          this._fireLoginReady()
        }
      }
    })
  },

  _fireLoginReady() {
    this._loginDone = true
    this._loginCallbacks.forEach(cb => cb())
    this._loginCallbacks = []
  },

  onLoginReady(cb) {
    if (this._loginDone) cb()
    else this._loginCallbacks.push(cb)
  },

  async checkAdmin() {
    try {
      const data = await cloud.checkAdmin()
      this.globalData.isAdmin = data.isAdmin
    } catch (e) {
      this.globalData.isAdmin = false
    }
    const tabBar = this.getTabBar && this.getTabBar()
    if (tabBar) tabBar.updateAdmin()
  },

  globalData: {
    userInfo: null,
    openid: null,
    isAdmin: false
  }
})
