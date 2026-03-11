Component({
  data: {
    selected: '',
    isAdmin: false,
    list: [
      {
        pagePath: "/pages/index/index",
        text: "首页",
        icon: "tab-home",
        adminOnly: false
      },
      {
        pagePath: "/pages/question/question",
        text: "题库",
        icon: "tab-book",
        adminOnly: true
      },
      {
        pagePath: "/pages/exam/exam",
        text: "考试",
        icon: "tab-exam",
        adminOnly: false
      },
      {
        pagePath: "/pages/profile/profile",
        text: "我的",
        icon: "tab-user",
        adminOnly: false
      }
    ]
  },

  lifetimes: {
    attached() {
      this.updateAdmin()
    }
  },

  methods: {
    switchTab(e) {
      const { path } = e.currentTarget.dataset
      wx.switchTab({ url: path })
    },

    setSelected(path) {
      this.setData({ selected: path })
    },

    updateAdmin() {
      const app = getApp()
      this.setData({ isAdmin: !!app.globalData.isAdmin })
    }
  }
})
