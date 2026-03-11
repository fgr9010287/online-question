const cloud = require('../../utils/cloud')
const util = require('../../utils/util')

Page({
  data: {
    categoryId: '',
    categoryName: '',
    questions: [],
    loading: true,
    page: 1,
    hasMore: true
  },

  onLoad(options) {
    this.setData({
      categoryId: options.categoryId,
      categoryName: decodeURIComponent(options.categoryName || '题目管理')
    })
    wx.setNavigationBarTitle({ title: decodeURIComponent(options.categoryName || '题目管理') })
    this.loadQuestions()
  },

  async loadQuestions() {
    this.setData({ loading: true })
    try {
      const res = await cloud.getQuestionsByCategory(this.data.categoryId, this.data.page, 20)
      const list = this.data.page === 1 ? res.list : [...this.data.questions, ...res.list]
      this.setData({
        questions: list,
        hasMore: list.length < res.total,
        loading: false
      })
    } catch (e) {
      util.showToast('加载失败')
      this.setData({ loading: false })
    }
  },

  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.setData({ page: this.data.page + 1 })
      this.loadQuestions()
    }
  },

  deleteQuestion(e) {
    const { id, index } = e.currentTarget.dataset
    wx.showModal({
      title: '删除题目',
      content: '确定删除这道题目？',
      confirmColor: '#F56C6C',
      success: async (res) => {
        if (res.confirm) {
          try {
            await cloud.deleteQuestion(id)
            const list = [...this.data.questions]
            list.splice(index, 1)
            this.setData({ questions: list })
            util.showToast('已删除')
          } catch (e) {
            util.showToast('删除失败')
          }
        }
      }
    })
  }
})
