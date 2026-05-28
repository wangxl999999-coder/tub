App({
  onLaunch() {
    const logs = wx.getStorageSync('logs') || []
    logs.unshift(Date.now())
    wx.setStorageSync('logs', logs)
    this.checkAdConfig()
  },

  checkAdConfig() {
    const adConfig = wx.getStorageSync('adConfig') || {
      bannerAdUnitId: '',
      interstitialAdUnitId: '',
      rewardedAdUnitId: '',
      adEnabled: false
    }
    this.globalData.adConfig = adConfig
  },

  globalData: {
    adConfig: null,
    apiBaseUrl: 'https://your-api-domain.com/api',
    userInfo: null
  }
})
