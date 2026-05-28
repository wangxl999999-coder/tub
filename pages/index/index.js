Page({
  data: {
    funcList: [
      {
        id: 'text',
        title: '文本二维码',
        desc: '输入文字生成二维码',
        icon: '📝',
        color: '#4A90D9',
        url: '/pages/text/text'
      },
      {
        id: 'url',
        title: '网址二维码',
        desc: '输入网址生成二维码',
        icon: '🔗',
        color: '#52C41A',
        url: '/pages/url/url'
      },
      {
        id: 'map',
        title: '地图二维码',
        desc: '选择位置生成二维码',
        icon: '📍',
        color: '#FA8C16',
        url: '/pages/map/map'
      },
      {
        id: 'card',
        title: '名片二维码',
        desc: '填写名片信息生成二维码',
        icon: '👤',
        color: '#722ED1',
        url: '/pages/card/card'
      },
      {
        id: 'scan',
        title: '扫一扫',
        desc: '扫描识别二维码',
        icon: '📷',
        color: '#EB2F96',
        url: '/pages/scan/scan'
      }
    ]
  },

  onNavigateTap(e) {
    var url = e.currentTarget.dataset.url
    var id = e.currentTarget.dataset.id
    if (id === 'scan') {
      wx.switchTab({ url: url })
    } else {
      wx.navigateTo({ url: url })
    }
  },

  onShareAppMessage() {
    return {
      title: '二维码生成神器 - 轻松生成各种二维码',
      path: '/pages/index/index'
    }
  }
})
