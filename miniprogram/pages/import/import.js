const cloud = require('../../utils/cloud')
const util = require('../../utils/util')

Page({
  data: {
    importing: false,
    result: null,
    isAdmin: false
  },

  onShow() {
    const app = getApp()
    this.setData({ isAdmin: app.globalData.isAdmin })
  },

  chooseFile() {
    if (!this.data.isAdmin) {
      util.showToast('仅管理员可导入题库')
      return
    }
    wx.chooseMessageFile({
      count: 1,
      type: 'file',
      extension: ['xlsx', 'xls', 'csv'],
      success: (res) => {
        const file = res.tempFiles[0]
        if (file.size > 10 * 1024 * 1024) {
          util.showToast('文件不能超过 10MB')
          return
        }
        this.uploadAndImport(file.path, file.name)
      }
    })
  },

  uploadAndImport(filePath, fileName) {
    this.setData({ importing: true, result: null })
    util.showLoading('正在上传解析...')

    wx.uploadFile({
      url: cloud.BASE_URL + '/import/excel',
      filePath,
      name: 'file',
      header: {
        'Authorization': 'Bearer ' + cloud.getToken()
      },
      success: (res) => {
        try {
          const data = JSON.parse(res.data)
          if (data.code === 0) {
            this.setData({
              importing: false,
              result: { success: true, total: data.data.total, categories: data.data.categories }
            })
            util.showToast('导入成功')
          } else {
            throw new Error(data.message || '导入失败')
          }
        } catch (e) {
          this.setData({
            importing: false,
            result: { success: false, message: e.message || '导入失败' }
          })
          util.showToast('导入失败')
        }
        util.hideLoading()
      },
      fail: (err) => {
        this.setData({
          importing: false,
          result: { success: false, message: err.errMsg || '上传失败' }
        })
        util.hideLoading()
        util.showToast('上传失败')
      }
    })
  },

  goToQuestion() {
    wx.switchTab({ url: '/pages/question/question' })
  }
})
