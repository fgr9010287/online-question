const mongoose = require('mongoose')

const examSchema = new mongoose.Schema({
  openid: { type: String, required: true, index: true },
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', index: true },
  questionCount: { type: Number, required: true },
  correctCount: { type: Number, required: true },
  score: { type: Number, required: true },
  duration: { type: Number, required: true }
}, { timestamps: true })

// 复合索引：加速按用户+日期的查询
examSchema.index({ openid: 1, createdAt: -1 })

module.exports = mongoose.model('Exam', examSchema)
