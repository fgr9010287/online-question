const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const { questionId, categoryId, userAnswer, isCorrect } = event

  try {
    // 保存答题记录
    await db.collection('records').add({
      data: {
        _openid: openid,
        questionId,
        categoryId,
        isCorrect,
        userAnswer,
        createTime: db.serverDate()
      }
    })

    // 处理错题
    if (!isCorrect) {
      // 查找是否已有错题记录
      const existing = await db.collection('wrong_questions')
        .where({ _openid: openid, questionId })
        .get()

      if (existing.data.length > 0) {
        // 更新错误次数
        await db.collection('wrong_questions').doc(existing.data[0]._id).update({
          data: {
            wrongCount: _.inc(1),
            lastWrongTime: db.serverDate(),
            mastered: false
          }
        })
      } else {
        // 新增错题
        await db.collection('wrong_questions').add({
          data: {
            _openid: openid,
            questionId,
            categoryId,
            wrongCount: 1,
            lastWrongTime: db.serverDate(),
            mastered: false
          }
        })
      }
    } else {
      // 答对了，检查是否可以标记为已掌握（连续答对可取消错题标记）
      const wrongRecord = await db.collection('wrong_questions')
        .where({ _openid: openid, questionId, mastered: false })
        .get()

      if (wrongRecord.data.length > 0) {
        await db.collection('wrong_questions').doc(wrongRecord.data[0]._id).update({
          data: { mastered: true }
        })
      }
    }

    return { code: 0, data: { isCorrect } }
  } catch (err) {
    console.error(err)
    return { code: -1, message: err.message }
  }
}
