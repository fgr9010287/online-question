const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

// 管理员密码（首次设置管理员时使用，部署后建议修改）
const ADMIN_PASSWORD = 'admin'

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const { action } = event

  try {
    switch (action) {
      case 'checkRole':
        return await checkRole(openid)
      case 'setAdmin':
        return await setAdmin(openid, event.password)
      case 'deleteCategory':
        return await deleteCategory(openid, event.categoryId)
      case 'deleteQuestion':
        return await deleteQuestion(openid, event.questionId)
      case 'getAdminStats':
        return await getAdminStats(openid)
      default:
        return { code: -1, message: '未知操作' }
    }
  } catch (err) {
    console.error(err)
    return { code: -1, message: err.message }
  }
}

// 检查用户角色
async function checkRole(openid) {
  const res = await db.collection('admins').where({ _openid: openid }).get()
  return {
    code: 0,
    data: {
      isAdmin: res.data.length > 0,
      openid
    }
  }
}

// 设置管理员（需要密码验证）
async function setAdmin(openid, password) {
  if (password !== ADMIN_PASSWORD) {
    return { code: -1, message: '管理员密码错误' }
  }

  // 检查是否已是管理员
  const existing = await db.collection('admins').where({ _openid: openid }).get()
  if (existing.data.length > 0) {
    return { code: 0, data: { isAdmin: true }, message: '已经是管理员' }
  }

  await db.collection('admins').add({
    data: {
      _openid: openid,
      createTime: db.serverDate()
    }
  })

  return { code: 0, data: { isAdmin: true }, message: '设置成功' }
}

// 验证管理员身份
async function verifyAdmin(openid) {
  const res = await db.collection('admins').where({ _openid: openid }).get()
  if (res.data.length === 0) {
    throw new Error('无管理员权限')
  }
}

// 删除分类（连带删除该分类下所有题目）
async function deleteCategory(openid, categoryId) {
  await verifyAdmin(openid)

  // 删除该分类下的所有题目（分批，每批最多20条）
  let deleted = 0
  while (true) {
    const batch = await db.collection('questions')
      .where({ categoryId })
      .limit(20)
      .get()

    if (batch.data.length === 0) break

    const tasks = batch.data.map(q =>
      db.collection('questions').doc(q._id).remove()
    )
    await Promise.all(tasks)
    deleted += batch.data.length
  }

  // 删除分类
  await db.collection('categories').doc(categoryId).remove()

  return { code: 0, data: { deletedQuestions: deleted } }
}

// 删除单个题目
async function deleteQuestion(openid, questionId) {
  await verifyAdmin(openid)

  // 获取题目信息
  const question = await db.collection('questions').doc(questionId).get()
  const categoryId = question.data.categoryId

  // 删除题目
  await db.collection('questions').doc(questionId).remove()

  // 更新分类计数
  await db.collection('categories').doc(categoryId).update({
    data: { questionCount: _.inc(-1) }
  })

  // 清理相关错题记录
  await db.collection('wrong_questions')
    .where({ questionId })
    .remove()

  return { code: 0, data: { deleted: true } }
}

// 管理员统计
async function getAdminStats(openid) {
  await verifyAdmin(openid)

  const totalQuestions = await db.collection('questions').count()
  const totalCategories = await db.collection('categories').count()
  const totalRecords = await db.collection('records').count()
  const totalExams = await db.collection('exams').count()

  // 获取分类列表及题目数
  const categories = await db.collection('categories')
    .orderBy('createTime', 'desc')
    .get()

  return {
    code: 0,
    data: {
      totalQuestions: totalQuestions.total,
      totalCategories: totalCategories.total,
      totalRecords: totalRecords.total,
      totalExams: totalExams.total,
      categories: categories.data
    }
  }
}
