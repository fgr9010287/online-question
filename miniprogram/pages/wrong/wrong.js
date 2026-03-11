const cloud = require('../../utils/cloud')
const util = require('../../utils/util')
const store = require('../../utils/store')

Page({
  data: {
    wrongList: [],
    categories: [],
    selectedCategory: '',
    loading: true,
    page: 1,
    hasMore: true,
    total: 0
  },

  onShow() {
    this.setData({ wrongList: [], page: 1, hasMore: true })
    this.loadCategories()
    this.loadWrongQuestions()
  },

  async loadCategories() {
    try {
      const categories = await cloud.getCategories()
      this.setData({
        categories: [{ _id: '', name: '全部' }, ...categories]
      })
    } catch (e) {}
  },

  async loadWrongQuestions() {
    if (!this.data.hasMore && this.data.page > 1) return
    this.setData({ loading: true })

    try {
      const res = await cloud.getWrongQuestions(this.data.selectedCategory, this.data.page)
      const list = this.data.page === 1 ? res.list : [...this.data.wrongList, ...res.list]

      this.setData({
        wrongList: list,
        total: res.total,
        hasMore: list.length < res.total,
        loading: false
      })
    } catch (e) {
      util.showToast('加载失败')
      this.setData({ loading: false })
    }
  },

  onCategoryTap(e) {
    const categoryId = e.currentTarget.dataset.id
    this.setData({
      selectedCategory: categoryId,
      wrongList: [],
      page: 1,
      hasMore: true
    })
    this.loadWrongQuestions()
  },

  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.setData({ page: this.data.page + 1 })
      this.loadWrongQuestions()
    }
  },

  // 重做错题
  practiceSingle(e) {
    const { index } = e.currentTarget.dataset
    const item = this.data.wrongList[index]
    if (!item || !item.question) return

    store.set('wrong_practice_data', [item.question])
    wx.navigateTo({
      url: `/pages/practice/practice?categoryId=wrong&categoryName=${encodeURIComponent('错题重做')}&mode=wrong`
    })
  },

  // 重做全部错题
  practiceAll() {
    const questions = this.data.wrongList
      .filter(w => w.question)
      .map(w => w.question)

    if (questions.length === 0) {
      util.showToast('暂无错题')
      return
    }

    store.set('wrong_practice_data', questions)
    wx.navigateTo({
      url: `/pages/practice/practice?categoryId=wrong&categoryName=${encodeURIComponent('错题重做')}&mode=wrong`
    })
  },

  // 标记已掌握
  async markMastered(e) {
    const { index } = e.currentTarget.dataset
    const item = this.data.wrongList[index]

    try {
      await cloud.markMastered(item.questionId)
      const list = [...this.data.wrongList]
      list.splice(index, 1)
      this.setData({ wrongList: list, total: this.data.total - 1 })
      util.showToast('已标记掌握')
    } catch (e) {
      util.showToast('操作失败')
    }
  }
})
