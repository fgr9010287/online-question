const cloud = require('../../utils/cloud')
const util = require('../../utils/util')

Page({
  data: {
    loading: true,
    report: null,
    maxDayTotal: 0
  },

  onShow() {
    this.loadReport()
  },

  async loadReport() {
    this.setData({ loading: true })
    try {
      const data = await cloud.getReport()

      // 计算7天趋势图的最大值
      const maxDayTotal = Math.max(...data.days.map(d => d.total), 1)

      // 处理考试数据
      const recentExams = (data.recentExams || []).map(e => ({
        ...e,
        scoreText: e.score + '分',
        dateText: util.formatDate(e.createTime)
      }))

      this.setData({
        report: { ...data, recentExams },
        maxDayTotal,
        loading: false
      })
    } catch (e) {
      util.showToast('加载失败')
      this.setData({ loading: false })
    }
  }
})
