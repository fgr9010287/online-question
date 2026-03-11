const mongoose = require('mongoose')

const wrongQuestionSchema = new mongoose.Schema({
  openid: { type: String, required: true, index: true },
  questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  wrongCount: { type: Number, default: 1 },
  mastered: { type: Boolean, default: false }
}, { timestamps: true })

wrongQuestionSchema.index({ openid: 1, questionId: 1 }, { unique: true })

module.exports = mongoose.model('WrongQuestion', wrongQuestionSchema)
