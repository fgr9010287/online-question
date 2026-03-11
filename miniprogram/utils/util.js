/**
 * 通用工具函数
 */

// 格式化时间
const formatTime = (seconds) => {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${pad(m)}:${pad(s)}`
}

const pad = (n) => (n < 10 ? '0' + n : '' + n)

// 格式化日期
const formatDate = (date) => {
  if (!date) return ''
  if (typeof date === 'string') date = new Date(date)
  const y = date.getFullYear()
  const m = pad(date.getMonth() + 1)
  const d = pad(date.getDate())
  return `${y}-${m}-${d}`
}

// 百分比
const toPercent = (num, total) => {
  if (total === 0) return '0%'
  return Math.round((num / total) * 100) + '%'
}

// 打乱数组
const shuffle = (arr) => {
  const result = [...arr]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

// 题型文本映射
const typeMap = {
  single: '单选题',
  multi: '多选题',
  judge: '判断题'
}

const getTypeName = (type) => typeMap[type] || '未知题型'

// 判断答案是否正确
const checkAnswer = (question, userAnswer) => {
  if (question.type === 'multi') {
    if (!Array.isArray(userAnswer)) return false
    const sorted = [...userAnswer].sort()
    const correct = [...question.answer].sort()
    return sorted.length === correct.length && sorted.every((v, i) => v === correct[i])
  }
  return userAnswer === question.answer
}

// 显示提示
const showToast = (title, icon = 'none') => {
  wx.showToast({ title, icon, duration: 2000 })
}

const showLoading = (title = '加载中...') => {
  wx.showLoading({ title, mask: true })
}

const hideLoading = () => {
  wx.hideLoading()
}

module.exports = {
  formatTime,
  formatDate,
  toPercent,
  shuffle,
  getTypeName,
  checkAnswer,
  showToast,
  showLoading,
  hideLoading
}
