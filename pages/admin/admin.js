var util = require('../../utils/util.js')

Page({
  data: {
    stats: {
      total: 0,
      textCount: 0,
      urlCount: 0,
      mapCount: 0,
      cardCount: 0,
      todayCount: 0,
      weekCount: 0,
      monthCount: 0
    },
    recentRecords: [],
    currentTab: 'dashboard',
    isAdmin: false,
    adminPassword: ''
  },

  onLoad() {
    this.loadDashboardData()
  },

  onShow() {
    this.loadDashboardData()
  },

  loadDashboardData() {
    var stats = util.getStatistics()
    var records = util.getQRRecords().slice(0, 20)
    this.setData({
      stats: stats,
      recentRecords: records
    })
  },

  onSwitchTab(e) {
    var tab = e.currentTarget.dataset.tab
    if (tab === 'config' && !this.data.isAdmin) {
      this.showAdminLogin()
      return
    }
    this.setData({ currentTab: tab })
  },

  showAdminLogin() {
    var that = this
    wx.showModal({
      title: '管理员验证',
      editable: true,
      placeholderText: '请输入管理密码',
      success: function(res) {
        if (res.confirm && res.content === 'admin888') {
          that.setData({ isAdmin: true, currentTab: 'config' })
          wx.showToast({ title: '验证成功', icon: 'success' })
        } else if (res.confirm) {
          wx.showToast({ title: '密码错误', icon: 'none' })
        }
      }
    })
  },

  onClearRecords() {
    var that = this
    wx.showModal({
      title: '提示',
      content: '确定清除所有生成记录？此操作不可恢复',
      success: function(res) {
        if (res.confirm) {
          wx.removeStorageSync('qrRecords')
          that.loadDashboardData()
          wx.showToast({ title: '已清除', icon: 'success' })
        }
      }
    })
  },

  onNavigateToAdConfig() {
    wx.navigateTo({ url: '/pages/admin/ad-config/ad-config' })
  },

  onRecordItemTap(e) {
    var idx = e.currentTarget.dataset.index
    var record = this.data.recentRecords[idx]
    if (record.type === 'text') {
      wx.navigateTo({ url: '/pages/text/text' })
    } else if (record.type === 'url') {
      wx.navigateTo({ url: '/pages/url/url' })
    } else if (record.type === 'map') {
      wx.navigateTo({ url: '/pages/map/map' })
    } else if (record.type === 'card') {
      wx.navigateTo({ url: '/pages/card/card' })
    }
  }
})
