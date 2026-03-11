const mongoose = require('mongoose')

const questionSchema = new mongoose.Schema({
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
  type: { type: String, enum: ['single', 'multi', 'judge'], required: true },
  stem: { type: String, required: true },
  options: [{
    label: String,
    content: String
  }],
  answer: mongoose.Schema.Types.Mixed, // String for single/judge, [String] for multi
  analysis: { type: String, default: '' }
}, { timestamps: true })

module.exports = mongoose.model('Question', questionSchema)
