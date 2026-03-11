const cloud = require('../../utils/cloud')
const util = require('../../utils/util')
const store = require('../../utils/store')

Page({
  data: {
    categoryId: '',
    categoryName: '',
    questions: [],
    currentIndex: 0,
    userAnswers: {},
    showAnswer: false,
    loading: true,
    total: 0,
    favoriteMap: {}
  },

  onLoad(options) {
    const { categoryId, categoryName, mode } = options
    this.setData({
      categoryId,
      categoryName: decodeURIComponent(categoryName || '刷题'),
      mode: mode || 'practice'
    })
    wx.setNavigationBarTitle({ title: decodeURIComponent(categoryName || '刷题') })
    this.loadQuestions()
  },

  async loadQuestions() {
    try {
      let questions
      if (this.data.mode === 'wrong') {
        // 错题模式 - 从页面参数获取题目IDs
        const questionData = store.get('wrong_practice_data')
        questions = questionData || []
      } else {
        const res = await cloud.getQuestionsByCategory(this.data.categoryId, 1, 100)
        questions = res.list
      }

      // 恢复进度
      const progress = store.getProgress(this.data.categoryId)
      const userAnswers = {}
      if (progress.answered) {
        progress.answered.forEach(a => { userAnswers[a.questionId] = a.answer })
      }

      this.setData({
        questions,
        total: questions.length,
        currentIndex: progress.index || 0,
        userAnswers,
        loading: false
      })

      // 批量检查收藏状态
      this.checkFavorites(questions.map(q => q._id))
    } catch (e) {
      util.showToast('加载失败')
      this.setData({ loading: false })
    }
  },

  onSelectAnswer(e) {
    const { answer } = e.detail
    const { questions, currentIndex } = this.data
    const question = questions[currentIndex]

    const key = `userAnswers.${question._id}`
    this.setData({ [key]: answer })

    // 非多选题直接提交
    if (question.type !== 'multi') {
      this.submitCurrentAnswer(answer)
    }
  },

  onConfirmAnswer() {
    const { questions, currentIndex, userAnswers } = this.data
    const question = questions[currentIndex]
    this.submitCurrentAnswer(userAnswers[question._id])
  },

  async submitCurrentAnswer(answer) {
    const { questions, currentIndex, categoryId } = this.data
    const question = questions[currentIndex]
    const isCorrect = util.checkAnswer(question, answer)

    this.setData({ showAnswer: true })

    // 保存进度
    this.saveProgress()

    // 异步提交到云端
    cloud.submitAnswer(question._id, categoryId, answer, isCorrect).catch(() => {})
  },

  goNext() {
    const { currentIndex, total } = this.data
    if (currentIndex < total - 1) {
      const nextIndex = currentIndex + 1
      const question = this.data.questions[nextIndex]
      const hasAnswer = this.data.userAnswers[question._id] !== undefined

      this.setData({
        currentIndex: nextIndex,
        showAnswer: hasAnswer
      })
      this.saveProgress()
    } else {
      wx.showModal({
        title: '提示',
        content: '已经是最后一题了',
        showCancel: false
      })
    }
  },

  goPrev() {
    const { currentIndex } = this.data
    if (currentIndex > 0) {
      const prevIndex = currentIndex - 1
      const question = this.data.questions[prevIndex]
      const hasAnswer = this.data.userAnswers[question._id] !== undefined

      this.setData({
        currentIndex: prevIndex,
        showAnswer: hasAnswer
      })
    }
  },

  saveProgress() {
    const { categoryId, currentIndex, userAnswers } = this.data
    const answered = Object.entries(userAnswers).map(([questionId, answer]) => ({
      questionId, answer
    }))
    store.setProgress(categoryId, { index: currentIndex, answered })
  },

  onUnload() {
    this.saveProgress()
  },

  async checkFavorites(questionIds) {
    try {
      const data = await cloud.batchCheckFavorite(questionIds)
      const favoriteMap = {}
      ;(data.favoriteIds || []).forEach(id => { favoriteMap[id] = true })
      this.setData({ favoriteMap })
    } catch (e) {}
  },

  async onToggleFavorite(e) {
    const { questionId } = e.detail
    const isFav = this.data.favoriteMap[questionId]
    try {
      if (isFav) {
        await cloud.removeFavorite(questionId)
        this.setData({ [`favoriteMap.${questionId}`]: false })
        util.showToast('已取消收藏')
      } else {
        await cloud.addFavorite(questionId)
        this.setData({ [`favoriteMap.${questionId}`]: true })
        util.showToast('已收藏')
      }
    } catch (e) {
      util.showToast('操作失败')
    }
  }
})
