const cloud = require('../../utils/cloud')
const util = require('../../utils/util')

Page({
  data: {
    categories: [],
    questionCount: 50,
    duration: 60,
    selectedCategory: '',
    selectedCategoryIndex: 0,
    selectedCountIndex: 3,
    selectedDurationIndex: 3,
    countOptions: [10, 20, 30, 50],
    durationOptions: [15, 30, 45, 60, 90, 120]
  },

  onShow() {
    this.loadCategories()
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setSelected('/pages/exam/exam')
      this.getTabBar().updateAdmin()
    }
  },

  async loadCategories() {
    try {
      const categories = await cloud.getCategories()
      this.setData({
        categories: [{ _id: '', name: '全部分类' }, ...categories]
      })
    } catch (e) {}
  },

  onCategoryChange(e) {
    const idx = e.detail.value
    this.setData({
      selectedCategoryIndex: idx,
      selectedCategory: this.data.categories[idx]._id
    })
  },

  onCountChange(e) {
    const idx = e.detail.value
    this.setData({
      selectedCountIndex: idx,
      questionCount: this.data.countOptions[idx]
    })
  },

  onDurationChange(e) {
    const idx = e.detail.value
    this.setData({
      selectedDurationIndex: idx,
      duration: this.data.durationOptions[idx]
    })
  },

  async startExam() {
    const { selectedCategory, questionCount, duration } = this.data
    util.showLoading('组卷中...')

    try {
      const questions = await cloud.getRandomQuestions(selectedCategory, questionCount)
      if (!questions || questions.length === 0) {
        util.hideLoading()
        util.showToast('题目不足，请先导入题库')
        return
      }

      // 存入缓存供考试页使用
      const store = require('../../utils/store')
      store.set('exam_questions', questions)
      store.set('exam_config', {
        categoryId: selectedCategory,
        questionCount: questions.length,
        duration: duration * 60 // 转为秒
      })

      util.hideLoading()
      wx.navigateTo({ url: '/pages/testing/testing' })
    } catch (e) {
      util.hideLoading()
      util.showToast('组卷失败')
    }
  }
})
