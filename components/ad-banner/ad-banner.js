Component({
  properties: {
    unitId: {
      type: String,
      value: ''
    },
    adIntervals: {
      type: Number,
      value: 30
    }
  },

  data: {
    adEnabled: false,
    bannerAdUnitId: ''
  },

  lifetimes: {
    attached: function() {
      var app = getApp()
      var adConfig = app.globalData.adConfig || wx.getStorageSync('adConfig')
      if (adConfig && adConfig.adEnabled) {
        var unitId = this.properties.unitId || (adConfig.bannerAdUnitId || '')
        this.setData({
          adEnabled: true,
          bannerAdUnitId: unitId
        })
      }
    }
  },

  methods: {
    onAdError: function(e) {
      console.warn('Ad load error:', e.detail)
    },

    onAdClose: function(e) {
      console.log('Ad closed:', e.detail)
    },

    onAdLoad: function() {
      console.log('Ad loaded successfully')
    }
  }
})
