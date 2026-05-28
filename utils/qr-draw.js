var QRCode = require('./qrcode.js')

function getQRDataByteLength(text) {
  var data = []
  for (var i = 0, l = text.length; i < l; i++) {
    var code = text.charCodeAt(i)
    if (code > 0x10000) {
      data.push(0, 0, 0, 0)
    } else if (code > 0x800) {
      data.push(0, 0, 0)
    } else if (code > 0x80) {
      data.push(0, 0)
    } else {
      data.push(0)
    }
  }
  var byteCount = data.length
  if (byteCount !== text.length) {
    byteCount += 3
  }
  return byteCount
}

function calculateTypeNumber(text, errorCorrectLevel) {
  var mode = 4
  
  for (var typeNumber = 1; typeNumber <= 40; typeNumber++) {
    try {
      var rsBlocks = QRCode.QRRSBlock.getRSBlocks(typeNumber, errorCorrectLevel)
      var totalDataCount = 0
      for (var i = 0; i < rsBlocks.length; i++) {
        totalDataCount += rsBlocks[i].dataCount
      }
      
      var lengthBits = QRCode.QRUtil.getLengthInBits(mode, typeNumber)
      var totalBits = 4 + lengthBits + getQRDataByteLength(text) * 8
      
      if (totalBits <= totalDataCount * 8) {
        return typeNumber
      }
    } catch (e) {
      continue
    }
  }
  return 10
}

function drawQRCode(options) {
  var canvasId = options.canvasId
  var canvasContext = options.canvasContext
  var text = options.text
  var size = options.size || 260
  var colorDark = options.colorDark || '#000000'
  var colorLight = options.colorLight || '#ffffff'
  var logo = options.logo
  var bottomText = options.bottomText
  var padding = options.padding || 20
  var bottomTextHeight = bottomText ? 50 : 0
  var totalHeight = size + bottomTextHeight + padding * 2
  var totalWidth = size + padding * 2
  
  var qr, moduleCount, cellSize
  try {
    var errorCorrectLevel = QRCode.ErrorCorrectLevel.H
    var typeNumber = calculateTypeNumber(text, errorCorrectLevel)
    qr = QRCode.create(typeNumber, errorCorrectLevel)
    qr.addData(text)
    qr.make()
    moduleCount = qr.getModuleCount()
    cellSize = (size - 20) / moduleCount
  } catch (e) {
    if (options.fail && typeof options.fail === 'function') {
      options.fail('二维码生成失败: ' + e.message)
    }
    return
  }
  
  var qrOffsetX = padding + 10
  var qrOffsetY = padding + 10
  var dpr = wx.getWindowInfo ? wx.getWindowInfo().pixelRatio : (wx.getSystemInfoSync().pixelRatio || 2)

  var query = wx.createSelectorQuery()
  query.select('#' + canvasId).fields({ node: true, size: true }).exec(function(res) {
    if (!res || !res[0] || !res[0].node) {
      if (options.fail && typeof options.fail === 'function') {
        options.fail('canvas node not found')
      }
      return
    }
    var canvas = res[0].node
    var ctx = canvas.getContext('2d')
    canvas.width = totalWidth * dpr
    canvas.height = totalHeight * dpr
    ctx.scale(dpr, dpr)

    ctx.fillStyle = colorLight
    ctx.fillRect(0, 0, totalWidth, totalHeight)

    for (var row = 0; row < moduleCount; row++) {
      for (var col = 0; col < moduleCount; col++) {
        if (qr.isDark(row, col)) {
          ctx.fillStyle = colorDark
          ctx.fillRect(qrOffsetX + col * cellSize, qrOffsetY + row * cellSize, cellSize, cellSize)
        } else {
          ctx.fillStyle = colorLight
          ctx.fillRect(qrOffsetX + col * cellSize, qrOffsetY + row * cellSize, cellSize, cellSize)
        }
      }
    }

    if (logo) {
      var logoSize = size * 0.22
      var logoX = qrOffsetX + (size - 20) / 2 - logoSize / 2
      var logoY = qrOffsetY + (size - 20) / 2 - logoSize / 2
      var bgSize = logoSize + 10
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(qrOffsetX + (size - 20) / 2 - bgSize / 2, qrOffsetY + (size - 20) / 2 - bgSize / 2, bgSize, bgSize)
      ctx.strokeStyle = '#ffffff'
      ctx.lineWidth = 2
      ctx.strokeRect(qrOffsetX + (size - 20) / 2 - bgSize / 2, qrOffsetY + (size - 20) / 2 - bgSize / 2, bgSize, bgSize)

      var logoImg = canvas.createImage()
      logoImg.onload = function() {
        ctx.drawImage(logoImg, logoX, logoY, logoSize, logoSize)
        drawBottomTextAndFinish()
      }
      logoImg.onerror = function() {
        drawBottomTextAndFinish()
      }
      logoImg.src = logo
    } else {
      drawBottomTextAndFinish()
    }

    function drawBottomTextAndFinish() {
      if (bottomText) {
        ctx.fillStyle = '#333333'
        ctx.font = 'bold 14px sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(bottomText, totalWidth / 2, size + padding + bottomTextHeight / 2 + 5)
      }
      if (options.complete && typeof options.complete === 'function') {
        setTimeout(function() {
          options.complete(canvas)
        }, 300)
      }
    }
  })
}

function saveQRCodeToAlbum(canvasId) {
  return new Promise(function(resolve, reject) {
    wx.getSetting({
      success: function(res) {
        if (res.authSetting['scope.writePhotosAlbum']) {
          doSave(canvasId, resolve, reject)
        } else {
          wx.authorize({
            scope: 'scope.writePhotosAlbum',
            success: function() {
              doSave(canvasId, resolve, reject)
            },
            fail: function() {
              wx.showModal({
                title: '提示',
                content: '需要您授权保存图片到相册',
                confirmText: '去授权',
                success: function(modalRes) {
                  if (modalRes.confirm) {
                    wx.openSetting({
                      success: function(settingRes) {
                        if (settingRes.authSetting['scope.writePhotosAlbum']) {
                          doSave(canvasId, resolve, reject)
                        } else {
                          reject(new Error('用户拒绝授权'))
                        }
                      }
                    })
                  } else {
                    reject(new Error('用户拒绝授权'))
                  }
                }
              })
            }
          })
        }
      },
      fail: function() {
        reject(new Error('获取设置失败'))
      }
    })
  })
}

function doSave(canvasId, resolve, reject) {
  var query = wx.createSelectorQuery()
  query.select('#' + canvasId).fields({ node: true }).exec(function(res) {
    if (!res[0]) {
      reject(new Error('canvas not found'))
      return
    }
    var canvas = res[0].node
    wx.canvasToTempFilePath({
      canvas: canvas,
      success: function(tempRes) {
        wx.saveImageToPhotosAlbum({
          filePath: tempRes.tempFilePath,
          success: function() {
            wx.showToast({ title: '已保存到相册', icon: 'success' })
            resolve(tempRes.tempFilePath)
          },
          fail: function(err) {
            wx.showToast({ title: '保存失败', icon: 'none' })
            reject(err)
          }
        })
      },
      fail: function(err) {
        reject(err)
      }
    })
  })
}

function previewQRCode(canvasId) {
  return new Promise(function(resolve, reject) {
    var query = wx.createSelectorQuery()
    query.select('#' + canvasId).fields({ node: true }).exec(function(res) {
      if (!res[0]) {
        reject(new Error('canvas not found'))
        return
      }
      var canvas = res[0].node
      wx.canvasToTempFilePath({
        canvas: canvas,
        success: function(tempRes) {
          wx.previewImage({
            current: tempRes.tempFilePath,
            urls: [tempRes.tempFilePath]
          })
          resolve(tempRes.tempFilePath)
        },
        fail: function(err) {
          reject(err)
        }
      })
    })
  })
}

function chooseLogo() {
  return new Promise(function(resolve, reject) {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      sizeType: ['compressed'],
      success: function(res) {
        var tempFilePath = res.tempFiles[0].tempFilePath
        wx.getImageInfo({
          src: tempFilePath,
          success: function(info) {
            resolve(info.path)
          },
          fail: function() {
            resolve(tempFilePath)
          }
        })
      },
      fail: function(err) {
        if (err.errMsg && err.errMsg.indexOf('cancel') === -1) {
          wx.showToast({ title: '选择图片失败', icon: 'none' })
        }
        reject(err)
      }
    })
  })
}

module.exports = {
  drawQRCode: drawQRCode,
  saveQRCodeToAlbum: saveQRCodeToAlbum,
  previewQRCode: previewQRCode,
  chooseLogo: chooseLogo
}
