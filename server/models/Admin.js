const mongoose = require('mongoose')

const adminSchema = new mongoose.Schema({
  openid: { type: String, required: true, unique: true }
}, { timestamps: true })

module.exports = mongoose.model('Admin', adminSchema)
