const cloud = require('../../utils/cloud')
const util = require('../../utils/util')
const store = require('../../utils/store')

Page({
  data: {
    questions: [],
    currentIndex: 0,
    userAnswers: {},
    remainTime: 0,
    totalTime: 0,
    showAnswerCard: false,
    submitting: false
  },

  timer: null,

  onLoad() {
    const questions = store.get('exam_questions', [])
    const config = store.get('exam_config', {})

    if (questions.length === 0) {
      util.showToast('考试数据异常')
      setTimeout(() => wx.navigateBack(), 1500)
      return
    }

    this.setData({
      questions,
      remainTime: config.duration || 3600,
      totalTime: config.duration || 3600,
      categoryId: config.categoryId || ''
    })

    this.startTimer()
  },

  startTimer() {
    this.timer = setInterval(() => {
      const remain = this.data.remainTime - 1
      if (remain <= 0) {
        clearInterval(this.timer)
        this.autoSubmit()
        return
      }
      this.setData({ remainTime: remain })
    }, 1000)
  },

  onSelectAnswer(e) {
    const { answer } = e.detail
    const question = this.data.questions[this.data.currentIndex]
    this.setData({ [`userAnswers.${question._id}`]: answer })

    // 非多选自动跳下一题
    if (question.type !== 'multi') {
      setTimeout(() => this.goNext(), 300)
    }
  },

  onConfirmAnswer() {
    setTimeout(() => this.goNext(), 300)
  },

  goNext() {
    const { currentIndex, questions } = this.data
    if (currentIndex < questions.length - 1) {
      this.setData({ currentIndex: currentIndex + 1 })
    }
  },

  goPrev() {
    if (this.data.currentIndex > 0) {
      this.setData({ currentIndex: this.data.currentIndex - 1 })
    }
  },

  goToQuestion(e) {
    this.setData({
      currentIndex: e.currentTarget.dataset.index,
      showAnswerCard: false
    })
  },

  toggleAnswerCard() {
    this.setData({ showAnswerCard: !this.data.showAnswerCard })
  },

  autoSubmit() {
    wx.showModal({
      title: '时间到',
      content: '考试时间已结束，自动交卷',
      showCancel: false,
      success: () => this.doSubmit()
    })
  },

  submitExam() {
    const { userAnswers, questions } = this.data
    const answered = Object.keys(userAnswers).length
    const unanswered = questions.length - answered

    const content = unanswered > 0
      ? `还有 ${unanswered} 题未作答，确定交卷？`
      : '确定交卷？'

    wx.showModal({
      title: '交卷确认',
      content,
      success: (res) => {
        if (res.confirm) this.doSubmit()
      }
    })
  },

  async doSubmit() {
    if (this.data.submitting) return
    this.setData({ submitting: true })
    clearInterval(this.timer)

    const { questions, userAnswers, totalTime, remainTime, categoryId } = this.data
    const duration = totalTime - remainTime

    const answers = questions.map(q => {
      const userAnswer = userAnswers[q._id] || null
      const isCorrect = userAnswer ? util.checkAnswer(q, userAnswer) : false
      return {
        questionId: q._id,
        userAnswer,
        isCorrect
      }
    })

    util.showLoading('提交中...')

    try {
      const result = await cloud.submitExam({
        categoryId,
        questionCount: questions.length,
        answers,
        duration,
        totalTime
      })

      util.hideLoading()

      // 存结果供结果页使用
      store.set('exam_result', {
        ...result,
        questions,
        answers,
        duration
      })

      wx.redirectTo({ url: '/pages/result/result' })
    } catch (e) {
      util.hideLoading()
      util.showToast('提交失败')
      this.setData({ submitting: false })
    }
  },

  onUnload() {
    if (this.timer) clearInterval(this.timer)
  }
})
