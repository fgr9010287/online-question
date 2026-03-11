const express = require('express')
const multer = require('multer')
const XLSX = require('xlsx')
const path = require('path')
const fs = require('fs')
const Category = require('../models/Category')
const Question = require('../models/Question')
const requireAdmin = require('../middleware/requireAdmin')

// 文件上传配置：限制类型、大小
const upload = multer({
  dest: path.join(__dirname, '../uploads/'),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB 限制
  fileFilter: (req, file, cb) => {
    // 只允许 Excel 文件
    const allowedMimes = ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-excel']
    const allowedExts = ['.xlsx', '.xls']
    const ext = path.extname(file.originalname).toLowerCase()

    if (!allowedMimes.includes(file.mimetype) || !allowedExts.includes(ext)) {
      return cb(new Error('只支持 Excel 文件（.xlsx 或 .xls）'))
    }
    cb(null, true)
  }
})
const router = express.Router()

// POST /api/import/excel (管理员专用)
router.post('/excel', requireAdmin, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.json({ code: -1, message: '未上传文件' })

    const workbook = XLSX.readFile(req.file.path)
    const sheetName = workbook.SheetNames[0]
    const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { header: 1 })

    // 清理临时文件
    fs.unlink(req.file.path, () => {})

    if (rows.length < 2) {
      return res.json({ code: -1, message: '文件内容为空' })
    }

    // 跳过表头行
    const dataRows = rows.slice(1).filter(r => r.length >= 8 && r[0] && r[2])

    const categoryMap = {}
    const questions = []

    for (const row of dataRows) {
      const [catName, typeStr, stem, optA, optB, optC, optD, answer, analysis] = row

      // 获取或创建分类
      if (!categoryMap[catName]) {
        let cat = await Category.findOne({ name: catName })
        if (!cat) {
          cat = await Category.create({ name: catName, order: Object.keys(categoryMap).length + 1 })
        }
        categoryMap[catName] = cat
      }
      const category = categoryMap[catName]

      // 判断题型
      let type = 'single'
      if (String(typeStr).includes('多')) type = 'multi'
      else if (String(typeStr).includes('判')) type = 'judge'

      // 构建选项
      const options = []
      if (type === 'judge') {
        options.push({ label: 'A', content: '正确' }, { label: 'B', content: '错误' })
      } else {
        if (optA) options.push({ label: 'A', content: String(optA) })
        if (optB) options.push({ label: 'B', content: String(optB) })
        if (optC) options.push({ label: 'C', content: String(optC) })
        if (optD) options.push({ label: 'D', content: String(optD) })
      }

      // 解析答案
      let parsedAnswer = String(answer).trim().toUpperCase()
      if (type === 'multi') {
        parsedAnswer = parsedAnswer.split('').filter(c => /[A-D]/.test(c))
      }

      questions.push({
        categoryId: category._id,
        type,
        stem: String(stem).trim(),
        options,
        answer: parsedAnswer,
        analysis: analysis ? String(analysis).trim() : ''
      })
    }

    // 批量插入题目
    if (questions.length > 0) {
      await Question.insertMany(questions)
    }

    res.json({
      code: 0,
      data: {
        total: questions.length,
        categories: Object.keys(categoryMap).length
      }
    })
  } catch (e) {
    res.json({ code: -1, message: e.message })
  }
})

module.exports = router
