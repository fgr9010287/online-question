const cloud = require('../../utils/cloud')

Page({
  data: {
    userInfo: null,
    stats: {
      totalAnswered: 0,
      correctRate: 0,
      wrongCount: 0,
      examCount: 0
    },
    hasLogin: false,
    isAdmin: false
  },

  onShow() {
    const app = getApp()
    this.setData({ isAdmin: app.globalData.isAdmin })
    this.loadStats()
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setSelected('/pages/profile/profile')
      this.getTabBar().updateAdmin()
    }
  },

  async loadStats() {
    try {
      const data = await cloud.getStats()
      this.setData({
        stats: {
          totalAnswered: data.totalAnswered || 0,
          correctRate: data.correctRate || 0,
          wrongCount: data.wrongCount || 0,
          examCount: data.examCount || 0
        }
      })
    } catch (e) {}
  },

  getUserProfile() {
    wx.getUserProfile({
      desc: '用于展示用户信息',
      success: (res) => {
        this.setData({ userInfo: res.userInfo, hasLogin: true })
      }
    })
  },

  goToWrong() {
    wx.navigateTo({ url: '/pages/wrong/wrong' })
  },

  goToFavorites() {
    wx.navigateTo({ url: '/pages/favorites/favorites' })
  },

  goToReport() {
    wx.navigateTo({ url: '/pages/report/report' })
  },

  goToImport() {
    wx.navigateTo({ url: '/pages/import/import' })
  },

  goToAdmin() {
    wx.navigateTo({ url: '/pages/admin/admin' })
  },

  clearCache() {
    wx.showModal({
      title: '清除缓存',
      content: '将清除本地答题进度缓存，云端数据不受影响',
      success: (res) => {
        if (res.confirm) {
          try {
            wx.clearStorageSync()
            wx.showToast({ title: '缓存已清除', icon: 'success' })
          } catch (e) {}
        }
      }
    })
  },

  showAbout() {
    wx.showModal({
      title: '关于',
      content: '在线刷题小程序 v1.2.0\n支持导入Excel题库、在线刷题、模拟考试、错题管理、学习打卡、收藏题目、答题报告',
      showCancel: false
    })
  }
})
