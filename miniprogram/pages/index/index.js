const cloud = require('../../utils/cloud')
const util = require('../../utils/util')

Page({
  data: {
    stats: {
      todayCount: 0,
      totalAnswered: 0,
      correctRate: 0,
      wrongCount: 0,
      examCount: 0
    },
    recentExams: [],
    loading: true,
    // 打卡
    checkedToday: false,
    streak: 0,
    totalDays: 0,
    checkinLoading: false
  },

  onShow() {
    getApp().onLoginReady(() => {
      this.loadStats()
      this.loadCheckinStatus()
    })
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setSelected('/pages/index/index')
      this.getTabBar().updateAdmin()
    }
  },

  async loadStats() {
    try {
      const data = await cloud.getStats()
      this.setData({
        stats: {
          todayCount: data.todayCount || 0,
          totalAnswered: data.totalAnswered || 0,
          correctRate: data.correctRate || 0,
          wrongCount: data.wrongCount || 0,
          examCount: data.examCount || 0
        },
        recentExams: (data.recentExams || []).map(e => ({
          ...e,
          scoreText: e.score + '分',
          dateText: util.formatDate(e.createdAt)
        })),
        loading: false
      })
    } catch (e) {
      this.setData({ loading: false })
    }
  },

  async loadCheckinStatus() {
    try {
      const data = await cloud.getCheckinStatus()
      this.setData({
        checkedToday: data.checkedToday,
        streak: data.streak,
        totalDays: data.totalDays
      })
    } catch (e) {}
  },

  async doCheckin() {
    if (this.data.checkedToday || this.data.checkinLoading) return
    this.setData({ checkinLoading: true })
    try {
      const data = await cloud.checkin()
      this.setData({
        checkedToday: true,
        streak: data.streak,
        totalDays: this.data.totalDays + 1,
        checkinLoading: false
      })
      wx.showToast({ title: '打卡成功', icon: 'success' })
    } catch (e) {
      this.setData({ checkinLoading: false })
      util.showToast(e.message || '打卡失败')
    }
  },

  goToPractice() {
    wx.switchTab({ url: '/pages/question/question' })
  },

  goToExam() {
    wx.switchTab({ url: '/pages/exam/exam' })
  },

  goToWrong() {
    wx.navigateTo({ url: '/pages/wrong/wrong' })
  },

  goToFavorites() {
    wx.navigateTo({ url: '/pages/favorites/favorites' })
  },

  goToImport() {
    wx.navigateTo({ url: '/pages/import/import' })
  }
})
