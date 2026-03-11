const cloud = require('../../utils/cloud')
const util = require('../../utils/util')

Page({
  data: {
    isAdmin: false,
    stats: null,
    categories: [],
    loading: true
  },

  onShow() {
    const app = getApp()
    this.setData({ isAdmin: app.globalData.isAdmin })
    if (app.globalData.isAdmin) {
      this.loadAdminData()
    } else {
      this.setData({ loading: false })
    }
  },

  async loadAdminData() {
    try {
      const data = await cloud.getAdminStats()
      this.setData({
        stats: {
          totalQuestions: data.totalQuestions,
          totalCategories: data.totalCategories,
          totalRecords: data.totalRecords,
          totalExams: data.totalExams
        },
        categories: data.categories,
        loading: false
      })
    } catch (e) {
      util.showToast('加载失败')
      this.setData({ loading: false })
    }
  },

  // 输入密码成为管理员
  becomeAdmin() {
    wx.showModal({
      title: '管理员验证',
      editable: true,
      placeholderText: '请输入管理员密码',
      success: async (res) => {
        if (res.confirm && res.content) {
          util.showLoading('验证中...')
          try {
            await cloud.setAdmin(res.content)
            const app = getApp()
            app.globalData.isAdmin = true
            this.setData({ isAdmin: true })
            util.hideLoading()
            util.showToast('验证成功')
            this.loadAdminData()
          } catch (e) {
            util.hideLoading()
            util.showToast(e.message || '密码错误')
          }
        }
      }
    })
  },

  goToImport() {
    wx.navigateTo({ url: '/pages/import/import' })
  },

  goToCategory(e) {
    const { id, name } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/admin-questions/admin-questions?categoryId=${id}&categoryName=${encodeURIComponent(name)}`
    })
  },

  deleteCategory(e) {
    const { id, name } = e.currentTarget.dataset
    wx.showModal({
      title: '删除分类',
      content: `确定删除「${name}」及其所有题目？此操作不可撤销。`,
      confirmColor: '#F56C6C',
      success: async (res) => {
        if (res.confirm) {
          util.showLoading('删除中...')
          try {
            await cloud.deleteCategory(id)
            util.hideLoading()
            util.showToast('删除成功')
            this.loadAdminData()
          } catch (e) {
            util.hideLoading()
            util.showToast('删除失败')
          }
        }
      }
    })
  }
})
