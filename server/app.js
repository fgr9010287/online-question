const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const config = require('./config')
const auth = require('./middleware/auth')
const errorHandler = require('./middleware/errorHandler')

const app = express()

// CORS 配置：限制来源
const corsOptions = {
  origin: process.env.NODE_ENV === 'production'
    ? process.env.CORS_ORIGIN || 'https://your-domain.com' // 生产环境需配置实际域名
    : ['http://localhost:3000', 'http://127.0.0.1:3000'], // 开发环境允许本地
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}

// 中间件
app.use(cors(corsOptions))
app.use(express.json())

// 请求日志
app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`)
  next()
})

// 公开路由（无需登录）
app.use('/api/auth', require('./routes/auth'))

// 需鉴权的路由
app.use('/api/categories', auth, require('./routes/categories'))
app.use('/api/questions', auth, require('./routes/questions'))
app.use('/api/answers', auth, require('./routes/answers'))
app.use('/api/exams', auth, require('./routes/exams'))
app.use('/api/stats', auth, require('./routes/stats'))
app.use('/api/wrong-questions', auth, require('./routes/wrong'))
app.use('/api/admin', auth, require('./routes/admin'))
app.use('/api/checkin', auth, require('./routes/checkin'))
app.use('/api/favorites', auth, require('./routes/favorites'))
app.use('/api/import', auth, require('./routes/import'))

// 健康检查
app.get('/health', (req, res) => res.json({ status: 'ok' }))

// 根路径
app.get('/', (req, res) => {
  res.json({
    name: '答题小程序 API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      auth: 'POST /api/auth/login',
      categories: 'GET /api/categories',
      questions: 'GET /api/questions',
      health: 'GET /health'
    }
  })
})

// 错误处理中间件（必须在所有路由之后）
app.use(errorHandler)

// 启动
mongoose.connect(config.mongoUri).then(() => {
  console.log('MongoDB connected')
  app.listen(config.port, () => {
    console.log(`Server running on port ${config.port}`)
  })
}).catch(err => {
  console.error('MongoDB connection error:', err)
  process.exit(1)
})
