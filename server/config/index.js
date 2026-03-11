require('dotenv').config()

module.exports = {
  port: process.env.PORT || 3000,
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/quiz',
  jwtSecret: process.env.JWT_SECRET || 'quiz_app_dev_secret',
  adminPassword: process.env.ADMIN_PASSWORD || 'admin',
  wx: {
    appid: process.env.WX_APPID || '',
    secret: process.env.WX_SECRET || ''
  }
}
