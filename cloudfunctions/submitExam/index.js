const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const { categoryId, questionCount, answers, duration, totalTime } = event

  try {
    // 计算成绩
    let correctCount = 0
    const answerDetails = []

    for (const item of answers) {
      const isCorrect = item.isCorrect
      if (isCorrect) correctCount++

      answerDetails.push({
        questionId: item.questionId,
        userAnswer: item.userAnswer,
        isCorrect
      })
    }

    const score = Math.round((correctCount / questionCount) * 100)

    // 保存考试记录
    const examResult = await db.collection('exams').add({
      data: {
        _openid: openid,
        categoryId,
        questionCount,
        score,
        correctCount,
        duration,
        totalTime,
        answers: answerDetails,
        createTime: db.serverDate()
      }
    })

    // 批量更新错题
    const wrongAnswers = answerDetails.filter(a => !a.isCorrect)
    for (const wrong of wrongAnswers) {
      const existing = await db.collection('wrong_questions')
        .where({ _openid: openid, questionId: wrong.questionId })
        .get()

      if (existing.data.length > 0) {
        await db.collection('wrong_questions').doc(existing.data[0]._id).update({
          data: {
            wrongCount: db.command.inc(1),
            lastWrongTime: db.serverDate(),
            mastered: false
          }
        })
      } else {
        await db.collection('wrong_questions').add({
          data: {
            _openid: openid,
            questionId: wrong.questionId,
            categoryId,
            wrongCount: 1,
            lastWrongTime: db.serverDate(),
            mastered: false
          }
        })
      }
    }

    return {
      code: 0,
      data: {
        examId: examResult._id,
        score,
        correctCount,
        questionCount,
        duration
      }
    }
  } catch (err) {
    console.error(err)
    return { code: -1, message: err.message }
  }
}
