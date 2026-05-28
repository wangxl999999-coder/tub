Page({
  data: {
    scanResult: '',
    scanType: '',
    hasResult: false,
    scanHistory: [],
    showHistory: false
  },

  onLoad() {
    this.loadScanHistory()
  },

  onShow() {
    this.loadScanHistory()
  },

  loadScanHistory() {
    var history = wx.getStorageSync('scanHistory') || []
    this.setData({ scanHistory: history })
  },

  onScanCode() {
    var that = this
    wx.scanCode({
      onlyFromCamera: false,
      scanType: ['qrCode', 'barCode'],
      success: function(res) {
        var result = res.result
        var scanType = res.scanType
        var typeLabel = '未知'
        if (scanType === 'QR_CODE') typeLabel = '二维码'
        else if (scanType === 'EAN_13') typeLabel = '条形码(EAN-13)'
        else if (scanType === 'EAN_8') typeLabel = '条形码(EAN-8)'
        else if (scanType === 'CODE_128') typeLabel = '条形码(CODE-128)'

        that.setData({
          scanResult: result,
          scanType: typeLabel,
          hasResult: true
        })

        var history = wx.getStorageSync('scanHistory') || []
        history.unshift({
          result: result,
          type: typeLabel,
          time: that.formatTime(new Date())
        })
        if (history.length > 50) history = history.slice(0, 50)
        wx.setStorageSync('scanHistory', history)
        that.setData({ scanHistory: history })
      },
      fail: function(err) {
        if (err.errMsg && err.errMsg.indexOf('cancel') === -1) {
          wx.showToast({ title: '扫码失败', icon: 'none' })
        }
      }
    })
  },

  onCopyResult() {
    wx.setClipboardData({
      data: this.data.scanResult,
      success: function() {
        wx.showToast({ title: '已复制', icon: 'success' })
      }
    })
  },

  onOpenUrl() {
    var result = this.data.scanResult
    if (/^https?:\/\//i.test(result)) {
      wx.navigateTo({
        url: '/pages/webview/webview?url=' + encodeURIComponent(result)
      })
    } else {
      wx.setClipboardData({
        data: result,
        success: function() {
          wx.showToast({ title: '不是网址，已复制到剪贴板', icon: 'none' })
        }
      })
    }
  },

  onToggleHistory() {
    this.setData({ showHistory: !this.data.showHistory })
  },

  onClearHistory() {
    var that = this
    wx.showModal({
      title: '提示',
      content: '确定清除所有扫码历史？',
      success: function(res) {
        if (res.confirm) {
          wx.removeStorageSync('scanHistory')
          that.setData({ scanHistory: [], showHistory: false })
          wx.showToast({ title: '已清除', icon: 'success' })
        }
      }
    })
  },

  onHistoryItemTap(e) {
    var idx = e.currentTarget.dataset.index
    var item = this.data.scanHistory[idx]
    this.setData({
      scanResult: item.result,
      scanType: item.type,
      hasResult: true,
      showHistory: false
    })
  },

  formatTime(date) {
    var year = date.getFullYear()
    var month = date.getMonth() + 1
    var day = date.getDate()
    var hour = date.getHours()
    var minute = date.getMinutes()
    var second = date.getSeconds()
    function pad(n) { return n < 10 ? '0' + n : '' + n }
    return year + '/' + pad(month) + '/' + pad(day) + ' ' + pad(hour) + ':' + pad(minute) + ':' + pad(second)
  }
})
