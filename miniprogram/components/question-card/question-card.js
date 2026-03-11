Component({
  properties: {
    question: { type: Object, value: {} },
    index: { type: Number, value: 0 },
    total: { type: Number, value: 0 },
    showAnswer: { type: Boolean, value: false },
    userAnswer: { type: null, value: null },
    mode: { type: String, value: 'practice' }, // practice | exam | review
    isFavorite: { type: Boolean, value: false }
  },

  methods: {
    onSelectOption(e) {
      if (this.data.showAnswer && this.data.mode !== 'exam') return
      const { value } = e.currentTarget.dataset
      const { question, userAnswer } = this.data

      if (question.type === 'multi') {
        let selected = Array.isArray(userAnswer) ? [...userAnswer] : []
        const idx = selected.indexOf(value)
        if (idx > -1) {
          selected.splice(idx, 1)
        } else {
          selected.push(value)
        }
        selected.sort()
        this.triggerEvent('select', { answer: selected })
      } else {
        this.triggerEvent('select', { answer: value })
      }
    },

    onConfirmMulti() {
      this.triggerEvent('confirm')
    },

    onToggleFavorite() {
      this.triggerEvent('toggleFavorite', { questionId: this.data.question._id })
    }
  }
})
