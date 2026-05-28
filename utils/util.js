function formatTime(date) {
  var year = date.getFullYear()
  var month = date.getMonth() + 1
  var day = date.getDate()
  var hour = date.getHours()
  var minute = date.getMinutes()
  var second = date.getSeconds()
  return [year, month, day].map(formatNumber).join('/') + ' ' + [hour, minute, second].map(formatNumber).join(':')
}

function formatNumber(n) {
  n = n.toString()
  return n[1] ? n : '0' + n
}

function buildVCard(data) {
  var vcard = 'BEGIN:VCARD\nVERSION:3.0\n'
  if (data.name) vcard += 'FN:' + data.name + '\n'
  if (data.phone) vcard += 'TEL;TYPE=CELL:' + data.phone + '\n'
  if (data.tel) vcard += 'TEL;TYPE=WORK:' + data.tel + '\n'
  if (data.email) vcard += 'EMAIL:' + data.email + '\n'
  if (data.company) vcard += 'ORG:' + data.company + '\n'
  if (data.address) vcard += 'ADR;TYPE=WORK:;;' + data.address + ';;;;\n'
  if (data.title) vcard += 'TITLE:' + data.title + '\n'
  if (data.url) vcard += 'URL:' + data.url + '\n'
  if (data.note) vcard += 'NOTE:' + data.note + '\n'
  vcard += 'END:VCARD'
  return vcard
}

function buildGeoUrl(data) {
  var url = 'geo:' + data.latitude + ',' + data.longitude
  if (data.name) url += '?q=' + encodeURIComponent(data.name)
  return url
}

function saveQRRecord(type, data) {
  var records = wx.getStorageSync('qrRecords') || []
  records.unshift({
    type: type,
    data: data,
    createTime: formatTime(new Date())
  })
  if (records.length > 100) records = records.slice(0, 100)
  wx.setStorageSync('qrRecords', records)
}

function getQRRecords() {
  return wx.getStorageSync('qrRecords') || []
}

function getStatistics() {
  var records = getQRRecords()
  var stats = {
    total: records.length,
    textCount: 0,
    urlCount: 0,
    mapCount: 0,
    cardCount: 0,
    todayCount: 0,
    weekCount: 0,
    monthCount: 0
  }
  var now = new Date()
  var today = formatTime(now).split(' ')[0]
  var weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
  var monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

  for (var i = 0; i < records.length; i++) {
    var r = records[i]
    if (r.type === 'text') stats.textCount++
    else if (r.type === 'url') stats.urlCount++
    else if (r.type === 'map') stats.mapCount++
    else if (r.type === 'card') stats.cardCount++

    var createDate = new Date(r.createTime.replace(/\//g, '-'))
    if (r.createTime && r.createTime.indexOf(today) >= 0) stats.todayCount++
    if (createDate >= weekAgo) stats.weekCount++
    if (createDate >= monthAgo) stats.monthCount++
  }
  return stats
}

module.exports = {
  formatTime: formatTime,
  buildVCard: buildVCard,
  buildGeoUrl: buildGeoUrl,
  saveQRRecord: saveQRRecord,
  getQRRecords: getQRRecords,
  getStatistics: getStatistics
}
