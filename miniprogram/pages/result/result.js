const util = require('../../utils/util')
const store = require('../../utils/store')

Page({
  data: {
    score: 0,
    correctCount: 0,
    questionCount: 0,
    duration: 0,
    questions: [],
    answers: [],
    showDetail: false
  },

  onLoad() {
    const result = store.get('exam_result')
    if (!result) {
      wx.navigateBack()
      return
    }

    this.setData({
      score: result.score,
      correctCount: result.correctCount,
      questionCount: result.questionCount,
      duration: result.duration,
      durationText: util.formatTime(result.duration),
      correctRate: result.questionCount > 0 ? Math.round((result.correctCount / result.questionCount) * 100) : 0,
      questions: result.questions || [],
      answers: result.answers || []
    })
  },

  toggleDetail() {
    this.setData({ showDetail: !this.data.showDetail })
  },

  goBack() {
    wx.switchTab({ url: '/pages/exam/exam' })
  },

  goToWrong() {
    wx.navigateTo({ url: '/pages/wrong/wrong' })
  }
})
