const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const { action, categoryId } = event

  try {
    switch (action) {
      case 'overview':
        return await getOverview(openid)
      case 'category':
        return await getCategoryStats(openid, categoryId)
      case 'report':
        return await getReport(openid)
      default:
        return { code: -1, message: '未知操作' }
    }
  } catch (err) {
    console.error(err)
    return { code: -1, message: err.message }
  }
}

async function getOverview(openid) {
  // 总答题数
  const totalRes = await db.collection('records')
    .where({ _openid: openid })
    .count()

  // 正确数
  const correctRes = await db.collection('records')
    .where({ _openid: openid, isCorrect: true })
    .count()

  // 错题数
  const wrongRes = await db.collection('wrong_questions')
    .where({ _openid: openid, mastered: false })
    .count()

  // 考试次数
  const examRes = await db.collection('exams')
    .where({ _openid: openid })
    .count()

  // 最近考试
  const recentExams = await db.collection('exams')
    .where({ _openid: openid })
    .orderBy('createTime', 'desc')
    .limit(5)
    .get()

  // 今日答题数
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const todayRes = await db.collection('records')
    .where({
      _openid: openid,
      createTime: _.gte(today)
    })
    .count()

  return {
    code: 0,
    data: {
      totalAnswered: totalRes.total,
      totalCorrect: correctRes.total,
      correctRate: totalRes.total > 0 ? Math.round((correctRes.total / totalRes.total) * 100) : 0,
      wrongCount: wrongRes.total,
      examCount: examRes.total,
      todayCount: todayRes.total,
      recentExams: recentExams.data
    }
  }
}

async function getCategoryStats(openid, categoryId) {
  // 该分类总题数
  const totalQ = await db.collection('questions')
    .where({ categoryId })
    .count()

  // 已答题数
  const answeredRes = await db.collection('records')
    .where({ _openid: openid, categoryId })
    .count()

  // 正确数
  const correctRes = await db.collection('records')
    .where({ _openid: openid, categoryId, isCorrect: true })
    .count()

  return {
    code: 0,
    data: {
      totalQuestions: totalQ.total,
      answered: answeredRes.total,
      correct: correctRes.total,
      correctRate: answeredRes.total > 0 ? Math.round((correctRes.total / answeredRes.total) * 100) : 0
    }
  }
}

async function getReport(openid) {
  // 1. 近7天答题趋势
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
  sevenDaysAgo.setHours(0, 0, 0, 0)

  const recentRecords = await db.collection('records')
    .where({
      _openid: openid,
      createTime: _.gte(sevenDaysAgo)
    })
    .orderBy('createTime', 'asc')
    .limit(1000)
    .get()

  // 按天分组
  const dayMap = {}
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const key = `${d.getMonth() + 1}/${d.getDate()}`
    dayMap[key] = { date: key, total: 0, correct: 0 }
  }
  recentRecords.data.forEach(r => {
    const d = new Date(r.createTime)
    const key = `${d.getMonth() + 1}/${d.getDate()}`
    if (dayMap[key]) {
      dayMap[key].total++
      if (r.isCorrect) dayMap[key].correct++
    }
  })
  const days = Object.values(dayMap).map(d => ({
    ...d,
    rate: d.total > 0 ? Math.round(d.correct / d.total * 100) : 0
  }))

  // 2. 分类表现
  const categories = await db.collection('categories').get()
  const categoryStats = []
  for (const cat of categories.data) {
    const totalQ = await db.collection('questions')
      .where({ categoryId: cat._id }).count()
    const answered = await db.collection('records')
      .where({ _openid: openid, categoryId: cat._id }).count()
    const correct = await db.collection('records')
      .where({ _openid: openid, categoryId: cat._id, isCorrect: true }).count()
    categoryStats.push({
      name: cat.name,
      totalQuestions: totalQ.total,
      answered: answered.total,
      correct: correct.total,
      rate: answered.total > 0 ? Math.round(correct.total / answered.total * 100) : 0
    })
  }

  // 3. 总览
  const totalAnswered = await db.collection('records')
    .where({ _openid: openid }).count()
  const totalCorrect = await db.collection('records')
    .where({ _openid: openid, isCorrect: true }).count()
  const totalWrong = await db.collection('wrong_questions')
    .where({ _openid: openid, mastered: false }).count()
  const totalExams = await db.collection('exams')
    .where({ _openid: openid }).count()

  // 4. 最近考试成绩
  const recentExams = await db.collection('exams')
    .where({ _openid: openid })
    .orderBy('createTime', 'desc')
    .limit(10)
    .get()

  return {
    code: 0,
    data: {
      days,
      categoryStats,
      totalAnswered: totalAnswered.total,
      totalCorrect: totalCorrect.total,
      correctRate: totalAnswered.total > 0 ? Math.round(totalCorrect.total / totalAnswered.total * 100) : 0,
      wrongCount: totalWrong.total,
      examCount: totalExams.total,
      recentExams: recentExams.data
    }
  }
}
