const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

exports.main = async (event) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const { action } = event

  try {
    switch (action) {
      case 'add':
        return await addFavorite(openid, event.questionId)
      case 'remove':
        return await removeFavorite(openid, event.questionId)
      case 'list':
        return await listFavorites(openid, event.page, event.pageSize)
      case 'check':
        return await checkFavorite(openid, event.questionId)
      case 'batchCheck':
        return await batchCheck(openid, event.questionIds)
      default:
        return { code: -1, message: '未知操作' }
    }
  } catch (err) {
    console.error(err)
    return { code: -1, message: err.message }
  }
}

async function addFavorite(openid, questionId) {
  const existing = await db.collection('favorites')
    .where({ _openid: openid, questionId })
    .count()

  if (existing.total > 0) {
    return { code: 0, data: { added: false, message: '已收藏' } }
  }

  await db.collection('favorites').add({
    data: {
      _openid: openid,
      questionId,
      createTime: db.serverDate()
    }
  })

  return { code: 0, data: { added: true } }
}

async function removeFavorite(openid, questionId) {
  await db.collection('favorites')
    .where({ _openid: openid, questionId })
    .remove()

  return { code: 0, data: { removed: true } }
}

async function listFavorites(openid, page = 1, pageSize = 20) {
  const skip = (page - 1) * pageSize

  const countRes = await db.collection('favorites')
    .where({ _openid: openid })
    .count()

  const favRes = await db.collection('favorites')
    .where({ _openid: openid })
    .orderBy('createTime', 'desc')
    .skip(skip)
    .limit(pageSize)
    .get()

  // 获取题目详情
  const questionIds = favRes.data.map(f => f.questionId)
  if (questionIds.length === 0) {
    return { code: 0, data: { list: [], total: 0, page, pageSize } }
  }

  const questionsRes = await db.collection('questions')
    .where({ _id: _.in(questionIds) })
    .get()

  const questionMap = {}
  questionsRes.data.forEach(q => { questionMap[q._id] = q })

  const list = favRes.data
    .map(f => questionMap[f.questionId])
    .filter(Boolean)

  return {
    code: 0,
    data: { list, total: countRes.total, page, pageSize }
  }
}

async function checkFavorite(openid, questionId) {
  const res = await db.collection('favorites')
    .where({ _openid: openid, questionId })
    .count()

  return { code: 0, data: { isFavorite: res.total > 0 } }
}

async function batchCheck(openid, questionIds) {
  if (!questionIds || questionIds.length === 0) {
    return { code: 0, data: { favoriteIds: [] } }
  }

  const res = await db.collection('favorites')
    .where({ _openid: openid, questionId: _.in(questionIds) })
    .get()

  const favoriteIds = res.data.map(f => f.questionId)
  return { code: 0, data: { favoriteIds } }
}
