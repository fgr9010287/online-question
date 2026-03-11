const cloud = require('wx-server-sdk')
const XLSX = require('xlsx')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

// Excel 列映射: 分类 | 题型 | 题干 | 选项A | 选项B | 选项C | 选项D | 答案 | 解析
const COL_MAP = {
  category: 0,
  type: 1,
  stem: 2,
  optionA: 3,
  optionB: 4,
  optionC: 5,
  optionD: 6,
  answer: 7,
  analysis: 8
}

const TYPE_MAP = {
  '单选': 'single', '单选题': 'single',
  '多选': 'multi', '多选题': 'multi',
  '判断': 'judge', '判断题': 'judge'
}

exports.main = async (event) => {
  const { fileID } = event

  if (!fileID) {
    return { code: -1, message: '缺少文件ID' }
  }

  try {
    // 下载文件
    const res = await cloud.downloadFile({ fileID })
    const buffer = res.fileContent

    // 解析 Excel
    const workbook = XLSX.read(buffer, { type: 'buffer' })
    const sheet = workbook.Sheets[workbook.SheetNames[0]]
    const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' })

    if (rows.length < 2) {
      return { code: -1, message: 'Excel 文件为空或格式不正确' }
    }

    // 跳过表头
    const dataRows = rows.slice(1).filter(row => row[COL_MAP.stem])

    // 收集分类
    const categorySet = new Set()
    dataRows.forEach(row => {
      const cat = String(row[COL_MAP.category] || '默认分类').trim()
      categorySet.add(cat)
    })

    // 创建或获取分类
    const categoryMap = {}
    for (const catName of categorySet) {
      const existing = await db.collection('categories')
        .where({ name: catName })
        .get()

      if (existing.data.length > 0) {
        categoryMap[catName] = existing.data[0]._id
      } else {
        const result = await db.collection('categories').add({
          data: {
            name: catName,
            parentId: '',
            questionCount: 0,
            order: 0,
            createTime: db.serverDate()
          }
        })
        categoryMap[catName] = result._id
      }
    }

    // 解析题目
    const questions = []
    const categoryCount = {}

    for (const row of dataRows) {
      const catName = String(row[COL_MAP.category] || '默认分类').trim()
      const typeStr = String(row[COL_MAP.type] || '单选').trim()
      const type = TYPE_MAP[typeStr] || 'single'
      const stem = String(row[COL_MAP.stem]).trim()
      const answerStr = String(row[COL_MAP.answer]).trim().toUpperCase()

      // 构建选项
      const options = []
      const labels = ['A', 'B', 'C', 'D']
      const optCols = [COL_MAP.optionA, COL_MAP.optionB, COL_MAP.optionC, COL_MAP.optionD]

      if (type === 'judge') {
        options.push({ label: 'A', content: '正确' })
        options.push({ label: 'B', content: '错误' })
      } else {
        for (let i = 0; i < 4; i++) {
          const content = String(row[optCols[i]] || '').trim()
          if (content) {
            options.push({ label: labels[i], content })
          }
        }
      }

      // 处理答案
      let answer
      if (type === 'multi') {
        answer = answerStr.split('').filter(c => labels.includes(c)).sort()
      } else {
        answer = answerStr
      }

      const categoryId = categoryMap[catName]
      questions.push({
        categoryId,
        type,
        stem,
        options,
        answer,
        analysis: String(row[COL_MAP.analysis] || '').trim(),
        createTime: db.serverDate()
      })

      categoryCount[categoryId] = (categoryCount[categoryId] || 0) + 1
    }

    // 批量写入题目（每次最多 20 条）
    let imported = 0
    for (let i = 0; i < questions.length; i += 20) {
      const batch = questions.slice(i, i + 20)
      const tasks = batch.map(q => db.collection('questions').add({ data: q }))
      await Promise.all(tasks)
      imported += batch.length
    }

    // 更新分类题目数量
    const _ = db.command
    for (const [catId, count] of Object.entries(categoryCount)) {
      await db.collection('categories').doc(catId).update({
        data: { questionCount: _.inc(count) }
      })
    }

    return {
      code: 0,
      message: '导入成功',
      data: {
        total: imported,
        categories: Object.keys(categoryCount).length
      }
    }
  } catch (err) {
    console.error('导入失败:', err)
    return { code: -1, message: '导入失败: ' + err.message }
  }
}
