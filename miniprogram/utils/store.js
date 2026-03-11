/**
 * 简易状态管理 - 基于本地缓存
 */

const STORAGE_PREFIX = 'quiz_'

// 获取缓存
const get = (key, defaultValue = null) => {
  try {
    const value = wx.getStorageSync(STORAGE_PREFIX + key)
    return value !== '' ? value : defaultValue
  } catch (e) {
    return defaultValue
  }
}

// 设置缓存
const set = (key, value) => {
  try {
    wx.setStorageSync(STORAGE_PREFIX + key, value)
  } catch (e) {
    console.error('Storage set error:', e)
  }
}

// 删除缓存
const remove = (key) => {
  try {
    wx.removeStorageSync(STORAGE_PREFIX + key)
  } catch (e) {
    console.error('Storage remove error:', e)
  }
}

// 答题进度管理
const getProgress = (categoryId) => get(`progress_${categoryId}`, { index: 0, answered: [] })

const setProgress = (categoryId, progress) => set(`progress_${categoryId}`, progress)

const clearProgress = (categoryId) => remove(`progress_${categoryId}`)

module.exports = {
  get,
  set,
  remove,
  getProgress,
  setProgress,
  clearProgress
}
