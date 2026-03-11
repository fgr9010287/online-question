const mongoose = require('mongoose')

const favoriteSchema = new mongoose.Schema({
  openid: { type: String, required: true, index: true },
  questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true }
}, { timestamps: true })

favoriteSchema.index({ openid: 1, questionId: 1 }, { unique: true })

module.exports = mongoose.model('Favorite', favoriteSchema)
