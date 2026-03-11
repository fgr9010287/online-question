const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

exports.main = async (event) => {
  const { action } = event

  try {
    switch (action) {
      case 'getCategories':
        return await getCategories()
      case 'getByCategory':
        return await getByCategory(event)
      case 'getRandom':
        return await getRandom(event)
      case 'search':
        return await searchQuestions(event)
      default:
        return { code: -1, message: '未知操作' }
    }
  } catch (err) {
    console.error(err)
    return { code: -1, message: err.message }
  }
}

async function getCategories() {
  const res = await db.collection('categories')
    .orderBy('order', 'asc')
    .orderBy('createTime', 'asc')
    .get()

  return { code: 0, data: res.data }
}

async function getByCategory({ categoryId, page = 1, pageSize = 20 }) {
  const skip = (page - 1) * pageSize

  const countRes = await db.collection('questions')
    .where({ categoryId })
    .count()

  const res = await db.collection('questions')
    .where({ categoryId })
    .skip(skip)
    .limit(pageSize)
    .get()

  return {
    code: 0,
    data: {
      list: res.data,
      total: countRes.total,
      page,
      pageSize
    }
  }
}

async function getRandom({ categoryId, count = 50 }) {
  const where = categoryId ? { categoryId } : {}

  // 获取总数
  const countRes = await db.collection('questions').where(where).count()
  const total = countRes.total

  if (total === 0) {
    return { code: 0, data: [] }
  }

  const actualCount = Math.min(count, total)

  // 使用聚合的 sample 随机抽取
  const res = await db.collection('questions')
    .aggregate()
    .match(where)
    .sample({ size: actualCount })
    .end()

  return { code: 0, data: res.list }
}

async function searchQuestions({ keyword, page = 1, pageSize = 20 }) {
  if (!keyword || !keyword.trim()) {
    return { code: 0, data: { list: [], total: 0, page, pageSize } }
  }

  const skip = (page - 1) * pageSize
  const regex = db.RegExp({ regexp: keyword.trim(), options: 'i' })

  const countRes = await db.collection('questions')
    .where({ stem: regex })
    .count()

  const res = await db.collection('questions')
    .where({ stem: regex })
    .skip(skip)
    .limit(pageSize)
    .get()

  return {
    code: 0,
    data: {
      list: res.data,
      total: countRes.total,
      page,
      pageSize
    }
  }
}
