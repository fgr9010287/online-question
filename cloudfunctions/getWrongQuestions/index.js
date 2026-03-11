const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const { action } = event

  try {
    switch (action) {
      case 'list':
        return await getList(openid, event)
      case 'markMastered':
        return await markMastered(openid, event)
      case 'stats':
        return await getWrongStats(openid)
      default:
        return { code: -1, message: '未知操作' }
    }
  } catch (err) {
    console.error(err)
    return { code: -1, message: err.message }
  }
}

async function getList(openid, { categoryId, page = 1, pageSize = 20 }) {
  const where = { _openid: openid, mastered: false }
  if (categoryId) where.categoryId = categoryId

  const countRes = await db.collection('wrong_questions').where(where).count()

  const wrongList = await db.collection('wrong_questions')
    .where(where)
    .orderBy('wrongCount', 'desc')
    .orderBy('lastWrongTime', 'desc')
    .skip((page - 1) * pageSize)
    .limit(pageSize)
    .get()

  // 获取题目详情
  const questionIds = wrongList.data.map(w => w.questionId)
  if (questionIds.length === 0) {
    return { code: 0, data: { list: [], total: 0 } }
  }

  const questions = await db.collection('questions')
    .where({ _id: _.in(questionIds) })
    .get()

  const questionMap = {}
  questions.data.forEach(q => { questionMap[q._id] = q })

  const list = wrongList.data.map(w => ({
    ...w,
    question: questionMap[w.questionId] || null
  })).filter(w => w.question)

  return {
    code: 0,
    data: { list, total: countRes.total, page, pageSize }
  }
}

async function markMastered(openid, { questionId }) {
  const res = await db.collection('wrong_questions')
    .where({ _openid: openid, questionId })
    .update({ data: { mastered: true } })

  return { code: 0, data: { updated: res.stats.updated } }
}

async function getWrongStats(openid) {
  const total = await db.collection('wrong_questions')
    .where({ _openid: openid, mastered: false })
    .count()

  const mastered = await db.collection('wrong_questions')
    .where({ _openid: openid, mastered: true })
    .count()

  return {
    code: 0,
    data: {
      wrongCount: total.total,
      masteredCount: mastered.total
    }
  }
}
