const mongoose = require('mongoose')

const checkinSchema = new mongoose.Schema({
  openid: { type: String, required: true, index: true },
  date: { type: String, required: true } // 'YYYY-M-D'
}, { timestamps: true })

checkinSchema.index({ openid: 1, date: 1 }, { unique: true })

module.exports = mongoose.model('Checkin', checkinSchema)
