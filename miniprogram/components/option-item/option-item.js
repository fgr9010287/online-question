Component({
  properties: {
    label: { type: String, value: '' },
    content: { type: String, value: '' },
    selected: { type: Boolean, value: false },
    correct: { type: Boolean, value: false },
    wrong: { type: Boolean, value: false },
    showResult: { type: Boolean, value: false },
    disabled: { type: Boolean, value: false }
  }
})
