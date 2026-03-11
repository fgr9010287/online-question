const cloud = require('../../utils/cloud')
const util = require('../../utils/util')

Page({
  data: {
    list: [],
    loading: true,
    page: 1,
    total: 0,
    hasMore: true
  },

  onShow() {
    this.setData({ list: [], page: 1, hasMore: true })
    this.loadFavorites()
  },

  async loadFavorites() {
    if (!this.data.hasMore) return
    this.setData({ loading: true })

    try {
      const data = await cloud.getFavorites(this.data.page, 20)
      const list = this.data.page === 1 ? data.list : this.data.list.concat(data.list)
      this.setData({
        list,
        total: data.total,
        loading: false,
        hasMore: list.length < data.total
      })
    } catch (e) {
      util.showToast('加载失败')
      this.setData({ loading: false })
    }
  },

  onReachBottom() {
    if (this.data.hasMore) {
      this.setData({ page: this.data.page + 1 })
      this.loadFavorites()
    }
  },

  goToPractice(e) {
    const { id, name } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/practice/practice?categoryId=${id}&categoryName=${encodeURIComponent(name)}`
    })
  },

  async removeFavorite(e) {
    const { id, index } = e.currentTarget.dataset
    try {
      await cloud.removeFavorite(id)
      const list = [...this.data.list]
      list.splice(index, 1)
      this.setData({ list, total: this.data.total - 1 })
      util.showToast('已取消收藏')
    } catch (e) {
      util.showToast('操作失败')
    }
  }
})
