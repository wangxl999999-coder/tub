var qrDraw = require('../../utils/qr-draw.js')
var util = require('../../utils/util.js')

Page({
  data: {
    name: '',
    phone: '',
    tel: '',
    email: '',
    company: '',
    address: '',
    title: '',
    url: '',
    note: '',
    bottomText: '',
    logoPath: '',
    hasLogo: false,
    qrGenerated: false,
    canvasId: 'cardQrCanvas',
    showMore: false
  },

  onNameInput(e) { this.setData({ name: e.detail.value }) },
  onPhoneInput(e) { this.setData({ phone: e.detail.value }) },
  onTelInput(e) { this.setData({ tel: e.detail.value }) },
  onEmailInput(e) { this.setData({ email: e.detail.value }) },
  onCompanyInput(e) { this.setData({ company: e.detail.value }) },
  onAddressInput(e) { this.setData({ address: e.detail.value }) },
  onTitleInput(e) { this.setData({ title: e.detail.value }) },
  onUrlInput(e) { this.setData({ url: e.detail.value }) },
  onNoteInput(e) { this.setData({ note: e.detail.value }) },
  onBottomTextInput(e) { this.setData({ bottomText: e.detail.value }) },

  onToggleMore() {
    this.setData({ showMore: !this.data.showMore })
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
    if (!that.data.name.trim()) {
      wx.showToast({ title: '请输入姓名', icon: 'none' })
      return
    }

    var vcard = util.buildVCard({
      name: that.data.name,
      phone: that.data.phone,
      tel: that.data.tel,
      email: that.data.email,
      company: that.data.company,
      address: that.data.address,
      title: that.data.title,
      url: that.data.url,
      note: that.data.note
    })

    wx.showLoading({ title: '生成中...' })

    that.setData({ qrGenerated: true }, function() {
      setTimeout(function() {
        qrDraw.drawQRCode({
          canvasId: that.data.canvasId,
          text: vcard,
          size: 260,
          logo: that.data.hasLogo ? that.data.logoPath : '',
          bottomText: that.data.bottomText || that.data.name,
          complete: function() {
            wx.hideLoading()
            wx.showToast({ title: '生成成功', icon: 'success' })
            util.saveQRRecord('card', {
              name: that.data.name,
              company: that.data.company,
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
