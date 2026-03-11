const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

function getDateStr(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const { action } = event

  try {
    switch (action) {
      case 'checkin':
        return await doCheckin(openid)
      case 'getStatus':
        return await getStatus(openid)
      default:
        return { code: -1, message: '未知操作' }
    }
  } catch (err) {
    console.error(err)
    return { code: -1, message: err.message }
  }
}

// 执行打卡
async function doCheckin(openid) {
  const today = getDateStr(new Date())

  // 检查今天是否已打卡
  const existing = await db.collection('checkins')
    .where({ _openid: openid, date: today })
    .get()

  if (existing.data.length > 0) {
    return { code: -1, message: '今天已经打卡了' }
  }

  // 计算连续打卡天数
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const yesterdayStr = getDateStr(yesterday)

  const yesterdayRecord = await db.collection('checkins')
    .where({ _openid: openid, date: yesterdayStr })
    .get()

  let streak = 1
  if (yesterdayRecord.data.length > 0) {
    streak = (yesterdayRecord.data[0].streak || 0) + 1
  }

  // 保存打卡
  await db.collection('checkins').add({
    data: {
      _openid: openid,
      date: today,
      streak,
      createTime: db.serverDate()
    }
  })

  return {
    code: 0,
    data: { date: today, streak }
  }
}

// 获取打卡状态
async function getStatus(openid) {
  const today = getDateStr(new Date())

  // 今日是否打卡
  const todayRecord = await db.collection('checkins')
    .where({ _openid: openid, date: today })
    .get()

  const checkedToday = todayRecord.data.length > 0

  // 当前连续天数
  let streak = 0
  if (checkedToday) {
    streak = todayRecord.data[0].streak || 1
  } else {
    // 检查昨天是否打卡
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    const yesterdayRecord = await db.collection('checkins')
      .where({ _openid: openid, date: getDateStr(yesterday) })
      .get()
    if (yesterdayRecord.data.length > 0) {
      streak = yesterdayRecord.data[0].streak || 0
    }
  }

  // 总打卡天数
  const totalDays = await db.collection('checkins')
    .where({ _openid: openid })
    .count()

  return {
    code: 0,
    data: {
      checkedToday,
      streak,
      totalDays: totalDays.total
    }
  }
}
