var qrDraw = require('../../utils/qr-draw.js')
var util = require('../../utils/util.js')

Page({
  data: {
    textContent: '',
    bottomText: '',
    logoPath: '',
    hasLogo: false,
    qrGenerated: false,
    canvasId: 'textQrCanvas'
  },

  onTextContentInput(e) {
    this.setData({ textContent: e.detail.value })
  },

  onBottomTextInput(e) {
    this.setData({ bottomText: e.detail.value })
  },

  onChooseLogo() {
    var that = this
    qrDraw.chooseLogo().then(function(path) {
      that.setData({ logoPath: path, hasLogo: true })
    }).catch(function() {})
  },

  onRemoveLogo() {
    this.setData({ logoPath: '', hasLogo: false })
  },

  onGenerate() {
    var that = this
    if (!that.data.textContent.trim()) {
      wx.showToast({ title: '请输入文本内容', icon: 'none' })
      return
    }

    wx.showLoading({ title: '生成中...' })

    that.setData({ qrGenerated: true }, function() {
      setTimeout(function() {
        qrDraw.drawQRCode({
          canvasId: that.data.canvasId,
          text: that.data.textContent,
          size: 260,
          logo: that.data.hasLogo ? that.data.logoPath : '',
          bottomText: that.data.bottomText,
          complete: function() {
            wx.hideLoading()
            wx.showToast({ title: '生成成功', icon: 'success' })
            util.saveQRRecord('text', {
              content: that.data.textContent,
              bottomText: that.data.bottomText,
              hasLogo: that.data.hasLogo
            })
          },
          fail: function(err) {
            wx.hideLoading()
            that.setData({ qrGenerated: false })
            wx.showToast({ title: '生成失败', icon: 'none' })
            console.error('QR generation failed:', err)
          }
        })
      }, 150)
    })
  },

  onPreview() {
    qrDraw.previewQRCode(this.data.canvasId).catch(function() {
      wx.showToast({ title: '预览失败', icon: 'none' })
    })
  },

  onSave() {
    qrDraw.saveQRCodeToAlbum(this.data.canvasId).catch(function(err) {
      console.error('Save failed:', err)
    })
  }
})
