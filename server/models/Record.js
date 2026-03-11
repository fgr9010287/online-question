const mongoose = require('mongoose')

const recordSchema = new mongoose.Schema({
  openid: { type: String, required: true, index: true },
  questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
  userAnswer: mongoose.Schema.Types.Mixed,
  isCorrect: { type: Boolean, required: true }
}, { timestamps: true })

// 复合索引：加速按用户+分类+日期的查询
recordSchema.index({ openid: 1, categoryId: 1, createdAt: -1 })
recordSchema.index({ openid: 1, createdAt: -1 })

module.exports = mongoose.model('Record', recordSchema)
