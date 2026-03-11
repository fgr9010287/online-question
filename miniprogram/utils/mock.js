/**
 * 本地 Mock 数据层 —— 无云开发环境时自动降级使用
 * 所有数据存储在 localStorage，前缀 mock_
 */

// ===== 存储工具 =====
const get = (key) => {
  try { return wx.getStorageSync('mock_' + key) || null } catch (e) { return null }
}
const set = (key, val) => {
  try { wx.setStorageSync('mock_' + key, val) } catch (e) {}
}

// ===== 种子数据 =====
const SEED_CATEGORIES = [
  { _id: 'cat_1', name: '计算机基础', questionCount: 5, order: 1, createTime: '2024-01-01T00:00:00Z' },
  { _id: 'cat_2', name: '网络安全', questionCount: 5, order: 2, createTime: '2024-01-02T00:00:00Z' }
]

const SEED_QUESTIONS = [
  {
    _id: 'q_1', categoryId: 'cat_1', type: 'single',
    stem: 'CPU 是以下哪项的缩写？',
    options: [
      { label: 'A', content: 'Computer Personal Unit' },
      { label: 'B', content: 'Central Processing Unit' },
      { label: 'C', content: 'Central Personal Unit' },
      { label: 'D', content: 'Computer Processing Unit' }
    ],
    answer: 'B', analysis: 'CPU 全称 Central Processing Unit，即中央处理器。'
  },
  {
    _id: 'q_2', categoryId: 'cat_1', type: 'single',
    stem: '1GB 等于多少 MB？',
    options: [
      { label: 'A', content: '512' },
      { label: 'B', content: '1000' },
      { label: 'C', content: '1024' },
      { label: 'D', content: '2048' }
    ],
    answer: 'C', analysis: '1GB = 1024MB，计算机中采用二进制，1024 = 2^10。'
  },
  {
    _id: 'q_3', categoryId: 'cat_1', type: 'multi',
    stem: '下列哪些是编程语言？',
    options: [
      { label: 'A', content: 'Python' },
      { label: 'B', content: 'Java' },
      { label: 'C', content: 'C++' },
      { label: 'D', content: 'Photoshop' }
    ],
    answer: ['A', 'B', 'C'], analysis: 'Python、Java、C++ 都是编程语言，Photoshop 是图像处理软件。'
  },
  {
    _id: 'q_4', categoryId: 'cat_1', type: 'judge',
    stem: '二进制只有 0 和 1 两个数字。',
    options: [
      { label: 'A', content: '正确' },
      { label: 'B', content: '错误' }
    ],
    answer: 'A', analysis: '二进制（Binary）是以 2 为基数的计数系统，只使用 0 和 1 两个数字。'
  },
  {
    _id: 'q_5', categoryId: 'cat_1', type: 'single',
    stem: '以下哪个不是操作系统？',
    options: [
      { label: 'A', content: 'Windows' },
      { label: 'B', content: 'Linux' },
      { label: 'C', content: 'Oracle' },
      { label: 'D', content: 'macOS' }
    ],
    answer: 'C', analysis: 'Oracle 是数据库管理系统，不是操作系统。'
  },
  {
    _id: 'q_6', categoryId: 'cat_2', type: 'single',
    stem: 'HTTP 协议的默认端口号是？',
    options: [
      { label: 'A', content: '443' },
      { label: 'B', content: '80' },
      { label: 'C', content: '8080' },
      { label: 'D', content: '3306' }
    ],
    answer: 'B', analysis: 'HTTP 默认端口 80，HTTPS 默认端口 443，MySQL 默认端口 3306。'
  },
  {
    _id: 'q_7', categoryId: 'cat_2', type: 'single',
    stem: 'SQL 注入属于哪类安全威胁？',
    options: [
      { label: 'A', content: 'Web 应用攻击' },
      { label: 'B', content: '物理攻击' },
      { label: 'C', content: '社会工程学' },
      { label: 'D', content: '硬件漏洞' }
    ],
    answer: 'A', analysis: 'SQL 注入是一种常见的 Web 应用攻击方式，通过构造恶意 SQL 语句来操作数据库。'
  },
  {
    _id: 'q_8', categoryId: 'cat_2', type: 'multi',
    stem: '以下哪些是常见的网络攻击方式？',
    options: [
      { label: 'A', content: 'DDoS 攻击' },
      { label: 'B', content: 'XSS 跨站脚本' },
      { label: 'C', content: 'SQL 注入' },
      { label: 'D', content: '磁盘整理' }
    ],
    answer: ['A', 'B', 'C'], analysis: 'DDoS、XSS、SQL注入都是常见网络攻击方式，磁盘整理是系统维护操作。'
  },
  {
    _id: 'q_9', categoryId: 'cat_2', type: 'judge',
    stem: 'HTTPS 比 HTTP 更安全。',
    options: [
      { label: 'A', content: '正确' },
      { label: 'B', content: '错误' }
    ],
    answer: 'A', analysis: 'HTTPS 在 HTTP 基础上加入了 SSL/TLS 加密层，传输数据经过加密，更加安全。'
  },
  {
    _id: 'q_10', categoryId: 'cat_2', type: 'judge',
    stem: '防火墙可以完全阻止所有网络攻击。',
    options: [
      { label: 'A', content: '正确' },
      { label: 'B', content: '错误' }
    ],
    answer: 'B', analysis: '防火墙是重要的安全设备，但不能阻止所有攻击，如社会工程学、内部攻击等。'
  }
]

// ===== 初始化 =====
function init() {
  if (!get('initialized')) {
    set('categories', SEED_CATEGORIES)
    set('questions', SEED_QUESTIONS)
    set('records', [])
    set('wrong_questions', [])
    set('exams', [])
    set('favorites', [])
    set('checkins', [])
    set('isAdmin', false)
    set('initialized', true)
  }
}

// ===== 辅助函数 =====
function genId() {
  return 'mock_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6)
}

function todayStr() {
  const d = new Date()
  return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate()
}

// ===== 题库相关 =====
function getCategories() {
  const cats = get('categories') || []
  const questions = get('questions') || []
  return cats.map(c => ({
    ...c,
    questionCount: questions.filter(q => q.categoryId === c._id).length
  }))
}

function getByCategory(data) {
  const { categoryId, page = 1, pageSize = 20 } = data
  const questions = (get('questions') || []).filter(q => q.categoryId === categoryId)
  const skip = (page - 1) * pageSize
  return {
    list: questions.slice(skip, skip + pageSize),
    total: questions.length,
    page,
    pageSize
  }
}

function getRandom(data) {
  const { categoryId, count = 50 } = data
  let questions = get('questions') || []
  if (categoryId) questions = questions.filter(q => q.categoryId === categoryId)
  // shuffle
  for (let i = questions.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [questions[i], questions[j]] = [questions[j], questions[i]]
  }
  return questions.slice(0, Math.min(count, questions.length))
}

// ===== 答题相关 =====
function submitAnswer(data) {
  const { questionId, categoryId, userAnswer, isCorrect } = data
  const records = get('records') || []
  records.push({
    _id: genId(),
    _openid: 'mock',
    questionId,
    categoryId,
    userAnswer,
    isCorrect,
    createTime: new Date().toISOString()
  })
  set('records', records)

  // 维护错题集
  const wrongs = get('wrong_questions') || []
  const idx = wrongs.findIndex(w => w.questionId === questionId)
  if (!isCorrect) {
    if (idx >= 0) {
      wrongs[idx].wrongCount = (wrongs[idx].wrongCount || 1) + 1
      wrongs[idx].mastered = false
    } else {
      wrongs.push({ _id: genId(), _openid: 'mock', questionId, categoryId, wrongCount: 1, mastered: false, createTime: new Date().toISOString() })
    }
  }
  set('wrong_questions', wrongs)
  return { success: true }
}

// ===== 考试相关 =====
function submitExam(data) {
  const { answers, questionCount, duration, categoryId } = data
  let correctCount = 0
  const questions = get('questions') || []

  if (answers) {
    Object.keys(answers).forEach(qId => {
      const q = questions.find(x => x._id === qId)
      if (!q) return
      const userAns = answers[qId]
      let correct = false
      if (q.type === 'multi') {
        if (Array.isArray(userAns)) {
          const s1 = [...userAns].sort()
          const s2 = [...q.answer].sort()
          correct = s1.length === s2.length && s1.every((v, i) => v === s2[i])
        }
      } else {
        correct = userAns === q.answer
      }
      if (correct) correctCount++
    })
  }

  const score = questionCount > 0 ? Math.round((correctCount / questionCount) * 100) : 0
  const exam = {
    _id: genId(),
    _openid: 'mock',
    categoryId,
    questionCount,
    correctCount,
    score,
    duration,
    createTime: new Date().toISOString()
  }
  const exams = get('exams') || []
  exams.push(exam)
  set('exams', exams)

  return { examId: exam._id, score, correctCount, questionCount }
}

// ===== 统计相关 =====
function getOverview() {
  const records = get('records') || []
  const wrongs = (get('wrong_questions') || []).filter(w => !w.mastered)
  const exams = get('exams') || []

  const totalAnswered = records.length
  const totalCorrect = records.filter(r => r.isCorrect).length

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const todayCount = records.filter(r => new Date(r.createTime) >= today).length

  const recentExams = exams.sort((a, b) => b.createTime > a.createTime ? 1 : -1).slice(0, 5)

  return {
    totalAnswered,
    totalCorrect,
    correctRate: totalAnswered > 0 ? Math.round(totalCorrect / totalAnswered * 100) : 0,
    wrongCount: wrongs.length,
    examCount: exams.length,
    todayCount,
    recentExams
  }
}

function getCategoryStatsData(data) {
  const { categoryId } = data
  const questions = (get('questions') || []).filter(q => q.categoryId === categoryId)
  const records = (get('records') || []).filter(r => r.categoryId === categoryId)
  const correct = records.filter(r => r.isCorrect)

  return {
    totalQuestions: questions.length,
    answered: records.length,
    correct: correct.length,
    correctRate: records.length > 0 ? Math.round(correct.length / records.length * 100) : 0
  }
}

function getReport() {
  const records = get('records') || []
  const categories = get('categories') || []
  const questions = get('questions') || []
  const exams = get('exams') || []
  const wrongs = (get('wrong_questions') || []).filter(w => !w.mastered)

  // 近7天
  const dayMap = {}
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const key = (d.getMonth() + 1) + '/' + d.getDate()
    dayMap[key] = { date: key, total: 0, correct: 0 }
  }
  records.forEach(r => {
    const d = new Date(r.createTime)
    const key = (d.getMonth() + 1) + '/' + d.getDate()
    if (dayMap[key]) {
      dayMap[key].total++
      if (r.isCorrect) dayMap[key].correct++
    }
  })
  const days = Object.values(dayMap).map(d => ({
    ...d,
    rate: d.total > 0 ? Math.round(d.correct / d.total * 100) : 0
  }))

  // 分类表现
  const categoryStats = categories.map(cat => {
    const totalQ = questions.filter(q => q.categoryId === cat._id).length
    const catRecords = records.filter(r => r.categoryId === cat._id)
    const correctR = catRecords.filter(r => r.isCorrect)
    return {
      name: cat.name,
      totalQuestions: totalQ,
      answered: catRecords.length,
      correct: correctR.length,
      rate: catRecords.length > 0 ? Math.round(correctR.length / catRecords.length * 100) : 0
    }
  })

  const totalAnswered = records.length
  const totalCorrect = records.filter(r => r.isCorrect).length
  const recentExams = exams.sort((a, b) => b.createTime > a.createTime ? 1 : -1).slice(0, 10)

  return {
    days,
    categoryStats,
    totalAnswered,
    totalCorrect,
    correctRate: totalAnswered > 0 ? Math.round(totalCorrect / totalAnswered * 100) : 0,
    wrongCount: wrongs.length,
    examCount: exams.length,
    recentExams
  }
}

// ===== 错题相关 =====
function getWrongList(data) {
  const { categoryId, page = 1, pageSize = 20 } = data
  let wrongs = (get('wrong_questions') || []).filter(w => !w.mastered)
  if (categoryId) wrongs = wrongs.filter(w => w.categoryId === categoryId)

  const questions = get('questions') || []
  const total = wrongs.length
  const skip = (page - 1) * pageSize
  const slice = wrongs.slice(skip, skip + pageSize)

  const list = slice.map(w => {
    const q = questions.find(x => x._id === w.questionId)
    return q ? { _id: w._id, questionId: w.questionId, wrongCount: w.wrongCount, question: q } : null
  }).filter(Boolean)

  return { list, total, page, pageSize }
}

function markMastered(data) {
  const wrongs = get('wrong_questions') || []
  const idx = wrongs.findIndex(w => w.questionId === data.questionId)
  if (idx >= 0) {
    wrongs[idx].mastered = true
    set('wrong_questions', wrongs)
  }
  return { success: true }
}

// ===== 管理员相关 =====
function checkRole() {
  return { isAdmin: !!get('isAdmin'), openid: 'mock_openid' }
}

function setAdminPassword(data) {
  if (data.password === 'admin') {
    set('isAdmin', true)
    return { success: true }
  }
  throw new Error('密码错误')
}

function deleteCategory(data) {
  const cats = (get('categories') || []).filter(c => c._id !== data.categoryId)
  const qs = (get('questions') || []).filter(q => q.categoryId !== data.categoryId)
  set('categories', cats)
  set('questions', qs)
  return { success: true }
}

function deleteQuestion(data) {
  const qs = (get('questions') || []).filter(q => q._id !== data.questionId)
  set('questions', qs)
  return { success: true }
}

function getAdminStats() {
  const cats = get('categories') || []
  const qs = get('questions') || []
  return {
    categoryCount: cats.length,
    questionCount: qs.length,
    categories: cats.map(c => ({
      ...c,
      questionCount: qs.filter(q => q.categoryId === c._id).length
    }))
  }
}

// ===== 打卡相关 =====
function doCheckin() {
  const checkins = get('checkins') || []
  const key = todayStr()
  if (checkins.includes(key)) throw new Error('今日已打卡')
  checkins.push(key)
  set('checkins', checkins)

  // 算连续天数
  let streak = 1
  const d = new Date()
  for (let i = 1; i < 365; i++) {
    d.setDate(d.getDate() - 1)
    const k = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate()
    if (checkins.includes(k)) streak++
    else break
  }

  return { streak, totalDays: checkins.length }
}

function getCheckinStatus() {
  const checkins = get('checkins') || []
  const checkedToday = checkins.includes(todayStr())
  let streak = checkedToday ? 1 : 0
  const d = new Date()
  if (checkedToday) {
    for (let i = 1; i < 365; i++) {
      d.setDate(d.getDate() - 1)
      const k = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate()
      if (checkins.includes(k)) streak++
      else break
    }
  }
  return { checkedToday, streak, totalDays: checkins.length }
}

// ===== 收藏相关 =====
function addFavorite(data) {
  const favs = get('favorites') || []
  if (favs.includes(data.questionId)) return { added: false }
  favs.push(data.questionId)
  set('favorites', favs)
  return { added: true }
}

function removeFavorite(data) {
  const favs = (get('favorites') || []).filter(id => id !== data.questionId)
  set('favorites', favs)
  return { removed: true }
}

function listFavorites(data) {
  const { page = 1, pageSize = 20 } = data
  const favs = get('favorites') || []
  const questions = get('questions') || []
  const total = favs.length
  const skip = (page - 1) * pageSize
  const slice = favs.slice(skip, skip + pageSize)
  const list = slice.map(id => questions.find(q => q._id === id)).filter(Boolean)
  return { list, total, page, pageSize }
}

function checkFavoriteStatus(data) {
  const favs = get('favorites') || []
  return { isFavorite: favs.includes(data.questionId) }
}

function batchCheckFavorites(data) {
  const favs = get('favorites') || []
  const ids = (data.questionIds || []).filter(id => favs.includes(id))
  return { favoriteIds: ids }
}

// ===== 导入（本地 CSV 解析） =====
function localImport(data) {
  init()
  const { categories: newCats, questions: newQs } = data

  const cats = get('categories') || []
  const questions = get('questions') || []

  // 合并分类（同名复用已有分类）
  newCats.forEach(nc => {
    const existing = cats.find(c => c.name === nc.name)
    if (existing) {
      newQs.forEach(q => {
        if (q.categoryId === nc._id) q.categoryId = existing._id
      })
    } else {
      cats.push(nc)
    }
  })

  // 添加题目
  questions.push(...newQs)

  set('categories', cats)
  set('questions', questions)

  const catNames = [...new Set(newCats.map(c => c.name))]
  return { total: newQs.length, categories: catNames.length }
}

function importExcel() {
  return { total: 0, categories: 0, message: '本地模式不支持导入，请配置云开发环境' }
}

// ===== 路由 =====
function handleCall(name, data) {
  init()
  return new Promise((resolve, reject) => {
    try {
      let result
      switch (name) {
        case 'getQuestions':
          if (data.action === 'getCategories') result = getCategories()
          else if (data.action === 'getByCategory') result = getByCategory(data)
          else if (data.action === 'getRandom') result = getRandom(data)
          else result = []
          break
        case 'submitAnswer':
          result = submitAnswer(data)
          break
        case 'submitExam':
          result = submitExam(data)
          break
        case 'getStats':
          if (data.action === 'overview') result = getOverview()
          else if (data.action === 'category') result = getCategoryStatsData(data)
          else if (data.action === 'report') result = getReport()
          else result = {}
          break
        case 'getWrongQuestions':
          if (data.action === 'list') result = getWrongList(data)
          else if (data.action === 'markMastered') result = markMastered(data)
          else result = {}
          break
        case 'importExcel':
          result = importExcel()
          break
        case 'admin':
          if (data.action === 'checkRole') result = checkRole()
          else if (data.action === 'setAdmin') result = setAdminPassword(data)
          else if (data.action === 'deleteCategory') result = deleteCategory(data)
          else if (data.action === 'deleteQuestion') result = deleteQuestion(data)
          else if (data.action === 'getAdminStats') result = getAdminStats()
          else result = {}
          break
        case 'checkin':
          if (data.action === 'checkin') result = doCheckin()
          else if (data.action === 'getStatus') result = getCheckinStatus()
          else result = {}
          break
        case 'favorites':
          if (data.action === 'add') result = addFavorite(data)
          else if (data.action === 'remove') result = removeFavorite(data)
          else if (data.action === 'list') result = listFavorites(data)
          else if (data.action === 'check') result = checkFavoriteStatus(data)
          else if (data.action === 'batchCheck') result = batchCheckFavorites(data)
          else result = {}
          break
        default:
          result = {}
      }
      resolve(result)
    } catch (e) {
      reject(e)
    }
  })
}

module.exports = { handleCall, localImport, init }
