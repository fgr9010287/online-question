/**
 * CSV 解析器 —— 将 CSV 内容解析为题库数据
 * 格式：分类,题型,题干,A,B,C,D,答案,解析
 */

function parseRow(line) {
  const result = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"'
        i++
      } else if (ch === '"') {
        inQuotes = false
      } else {
        current += ch
      }
    } else {
      if (ch === '"') {
        inQuotes = true
      } else if (ch === ',' || ch === '\t') {
        result.push(current.trim())
        current = ''
      } else {
        current += ch
      }
    }
  }
  result.push(current.trim())
  return result
}

function parseCsv(content) {
  // 去掉 BOM
  if (content.charCodeAt(0) === 0xFEFF) {
    content = content.substr(1)
  }

  const lines = content.split(/\r?\n/).filter(l => l.trim())
  if (lines.length < 2) return { categories: [], questions: [] }

  const rows = lines.slice(1).map(line => parseRow(line))

  const categoryMap = {}
  const questions = []
  let catOrder = 1

  rows.forEach((cols, idx) => {
    if (cols.length < 8) return

    const [catName, typeStr, stem, optA, optB, optC, optD, answer, analysis] = cols
    if (!catName || !stem) return

    // 获取或创建分类
    if (!categoryMap[catName]) {
      categoryMap[catName] = {
        _id: 'cat_imp_' + Date.now() + '_' + (catOrder++),
        name: catName,
        questionCount: 0,
        order: catOrder,
        createTime: new Date().toISOString()
      }
    }

    // 判断题型
    let type = 'single'
    if (typeStr.includes('多')) type = 'multi'
    else if (typeStr.includes('判')) type = 'judge'

    // 构建选项
    const options = []
    if (type === 'judge') {
      options.push({ label: 'A', content: '正确' })
      options.push({ label: 'B', content: '错误' })
    } else {
      if (optA) options.push({ label: 'A', content: optA })
      if (optB) options.push({ label: 'B', content: optB })
      if (optC) options.push({ label: 'C', content: optC })
      if (optD) options.push({ label: 'D', content: optD })
    }

    // 解析答案
    let parsedAnswer = answer.trim().toUpperCase()
    if (type === 'multi') {
      parsedAnswer = parsedAnswer.split('').filter(c => /[A-D]/.test(c))
    }

    questions.push({
      _id: 'q_imp_' + Date.now() + '_' + idx + '_' + Math.random().toString(36).substr(2, 4),
      categoryId: categoryMap[catName]._id,
      type,
      stem: stem.trim(),
      options,
      answer: parsedAnswer,
      analysis: (analysis || '').trim()
    })

    categoryMap[catName].questionCount++
  })

  return {
    categories: Object.values(categoryMap),
    questions
  }
}

module.exports = { parseCsv }
