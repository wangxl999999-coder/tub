var qrDraw = require('../../utils/qr-draw.js')
var util = require('../../utils/util.js')

Page({
  data: {
    locationName: '',
    locationAddress: '',
    latitude: 0,
    longitude: 0,
    hasLocation: false,
    bottomText: '',
    logoPath: '',
    hasLogo: false,
    qrGenerated: false,
    canvasId: 'mapQrCanvas'
  },

  onChooseLocation() {
    var that = this
    wx.chooseLocation({
      success: function(res) {
        that.setData({
          locationName: res.name,
          locationAddress: res.address,
          latitude: res.latitude,
          longitude: res.longitude,
          hasLocation: true
        })
      },
      fail: function(err) {
        if (err.errMsg && err.errMsg.indexOf('auth deny') !== -1) {
          wx.showModal({
            title: '提示',
            content: '需要授权位置信息才能选择位置',
            confirmText: '去授权',
            success: function(modalRes) {
              if (modalRes.confirm) {
                wx.openSetting()
              }
            }
          })
        }
      }
    })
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
    if (!that.data.hasLocation) {
      wx.showToast({ title: '请先选择位置', icon: 'none' })
      return
    }

    var geoUrl = util.buildGeoUrl({
      latitude: that.data.latitude,
      longitude: that.data.longitude,
      name: that.data.locationName
    })

    wx.showLoading({ title: '生成中...' })

    that.setData({ qrGenerated: true }, function() {
      setTimeout(function() {
        qrDraw.drawQRCode({
          canvasId: that.data.canvasId,
          text: geoUrl,
          size: 260,
          logo: that.data.hasLogo ? that.data.logoPath : '',
          bottomText: that.data.bottomText || that.data.locationName,
          complete: function() {
            wx.hideLoading()
            wx.showToast({ title: '生成成功', icon: 'success' })
            util.saveQRRecord('map', {
              name: that.data.locationName,
              address: that.data.locationAddress,
              latitude: that.data.latitude,
              longitude: that.data.longitude,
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
