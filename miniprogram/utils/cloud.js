/**
 * 服务端 API 调用封装
 * 所有页面通过此模块与后端通信，页面代码无需修改
 */

// ====== 环境配置 ======
// 本地开发: http://localhost:3000/api
// 生产环境: https://你的域名/api（需在微信公众平台配置 request 合法域名）
const ENV = {
  dev: 'http://localhost:3000/api',
  prod: 'https://你的域名/api'       // TODO: 替换为你的云服务器域名
}

// 根据环境自动选择 API 地址
// 开发环境：使用 localhost
// 生产环境：使用配置的域名
const BASE_URL = typeof wx !== 'undefined' && wx.getSystemInfoSync().platform === 'devtools'
  ? ENV.dev
  : ENV.prod

// ====== 开发用户配置 ======
// 仅本地开发有效，生产环境会被服务端忽略
// 切换用户：改成 'user2'、'user3' 等，各用户数据独立
const DEV_USER = 'user1'

let _token = ''

// 设置登录 token
const setToken = (token) => { _token = token }
const getToken = () => _token

/**
 * 通用 HTTP 请求
 */
const request = (url, method = 'GET', data) => {
  return new Promise((resolve, reject) => {
    wx.request({
      url: BASE_URL + url,
      method,
      data,
      header: {
        'Content-Type': 'application/json',
        'Authorization': _token ? 'Bearer ' + _token : ''
      },
      success: (res) => {
        if (res.data && res.data.code === 0) {
          resolve(res.data.data)
        } else {
          reject(new Error(res.data ? res.data.message : '请求失败'))
        }
      },
      fail: (err) => {
        reject(new Error(err.errMsg || '网络请求失败'))
      }
    })
  })
}

/**
 * 登录：wx.login code → 服务端换取 token
 */
const login = (code) => request('/auth/login', 'POST', { code, devUser: DEV_USER })

// ===== 题库相关 =====
const getCategories = () => request('/categories')

const getQuestionsByCategory = (categoryId, page = 1, pageSize = 20) =>
  request(`/questions?categoryId=${categoryId}&page=${page}&pageSize=${pageSize}`)

const getRandomQuestions = (categoryId, count) => {
  let url = `/questions/random?count=${count || 50}`
  if (categoryId) url += `&categoryId=${categoryId}`
  return request(url)
}

// ===== 答题相关 =====
const submitAnswer = (questionId, categoryId, userAnswer, isCorrect) =>
  request('/answers', 'POST', { questionId, categoryId, userAnswer, isCorrect })

// ===== 考试相关 =====
const submitExam = (examData) => request('/exams', 'POST', examData)

// ===== 统计相关 =====
const getStats = () => request('/stats/overview')
const getCategoryStats = (categoryId) => request(`/stats/category/${categoryId}`)
const getReport = () => request('/stats/report')

// ===== 错题相关 =====
const getWrongQuestions = (categoryId, page = 1, pageSize = 20) => {
  let url = `/wrong-questions?page=${page}&pageSize=${pageSize}`
  if (categoryId) url += `&categoryId=${categoryId}`
  return request(url)
}
const markMastered = (questionId) =>
  request(`/wrong-questions/${questionId}/mastered`, 'POST')

// ===== 管理员相关 =====
const checkAdmin = () => request('/admin/check')
const setAdmin = (password) => request('/admin/set', 'POST', { password })
const deleteCategory = (categoryId) => request(`/admin/categories/${categoryId}`, 'DELETE')
const deleteQuestion = (questionId) => request(`/admin/questions/${questionId}`, 'DELETE')
const getAdminStats = () => request('/admin/stats')

// ===== 打卡相关 =====
const checkin = () => request('/checkin', 'POST')
const getCheckinStatus = () => request('/checkin/status')

// ===== 收藏相关 =====
const addFavorite = (questionId) => request('/favorites', 'POST', { questionId })
const removeFavorite = (questionId) => request(`/favorites/${questionId}`, 'DELETE')
const getFavorites = (page = 1, pageSize = 20) =>
  request(`/favorites?page=${page}&pageSize=${pageSize}`)
const checkFavorite = (questionId) => request(`/favorites/check/${questionId}`)
const batchCheckFavorite = (questionIds) =>
  request('/favorites/batch-check', 'POST', { questionIds })

module.exports = {
  BASE_URL,
  setToken,
  getToken,
  login,
  getCategories,
  getQuestionsByCategory,
  getRandomQuestions,
  submitAnswer,
  submitExam,
  getStats,
  getCategoryStats,
  getWrongQuestions,
  markMastered,
  checkAdmin,
  setAdmin,
  deleteCategory,
  deleteQuestion,
  getAdminStats,
  checkin,
  getCheckinStatus,
  addFavorite,
  removeFavorite,
  getFavorites,
  checkFavorite,
  batchCheckFavorite,
  getReport
}
