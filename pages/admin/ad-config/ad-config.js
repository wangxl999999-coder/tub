Page({
  data: {
    bannerAdUnitId: '',
    interstitialAdUnitId: '',
    rewardedAdUnitId: '',
    adEnabled: false
  },

  onLoad() {
    var adConfig = wx.getStorageSync('adConfig') || {
      bannerAdUnitId: '',
      interstitialAdUnitId: '',
      rewardedAdUnitId: '',
      adEnabled: false
    }
    this.setData({
      bannerAdUnitId: adConfig.bannerAdUnitId || '',
      interstitialAdUnitId: adConfig.interstitialAdUnitId || '',
      rewardedAdUnitId: adConfig.rewardedAdUnitId || '',
      adEnabled: adConfig.adEnabled || false
    })
  },

  onBannerAdInput(e) {
    this.setData({ bannerAdUnitId: e.detail.value })
  },

  onInterstitialAdInput(e) {
    this.setData({ interstitialAdUnitId: e.detail.value })
  },

  onRewardedAdInput(e) {
    this.setData({ rewardedAdUnitId: e.detail.value })
  },

  onAdEnabledChange(e) {
    this.setData({ adEnabled: e.detail.value })
  },

  onSave() {
    var adConfig = {
      bannerAdUnitId: this.data.bannerAdUnitId,
      interstitialAdUnitId: this.data.interstitialAdUnitId,
      rewardedAdUnitId: this.data.rewardedAdUnitId,
      adEnabled: this.data.adEnabled
    }
    wx.setStorageSync('adConfig', adConfig)

    var app = getApp()
    app.globalData.adConfig = adConfig

    wx.showToast({ title: '保存成功', icon: 'success' })

    setTimeout(function() {
      wx.navigateBack()
    }, 1500)
  }
})
