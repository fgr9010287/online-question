const cloud = require('../../utils/cloud')
const util = require('../../utils/util')

Page({
  data: {
    categories: [],
    loading: true
  },

  onShow() {
    this.loadCategories()
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setSelected('/pages/question/question')
      this.getTabBar().updateAdmin()
    }
  },

  async loadCategories() {
    this.setData({ loading: true })
    try {
      const categories = await cloud.getCategories()
      this.setData({ categories, loading: false })
    } catch (e) {
      util.showToast('加载失败')
      this.setData({ loading: false })
    }
  },

  goToPractice(e) {
    const { id, name } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/practice/practice?categoryId=${id}&categoryName=${encodeURIComponent(name)}`
    })
  }
})
