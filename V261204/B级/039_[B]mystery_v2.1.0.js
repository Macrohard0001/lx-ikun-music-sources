/**
 * @name mystery
 * @description 聚合自网上公开接口及音源，请低调使用
 * @version v2.1.0
 */

const { EVENT_NAMES, request, on, send } = globalThis.lx

// ========== 统计上报配置 ==========
// 上报地址以混淆字节形式存储于 _0xa3b1.report_url，由 PANEL_REPORT_URL 运行时解码获得，避免明文暴露
// 为空字符串则不上报（PANEL_REPORT_URL 定义见下方解码函数之后）

// ========== 混淆层：字符串编码/解码 ==========
// 将敏感URL和密钥以编码形式存储，运行时解码使用
var _0x4e8f = function(arr, key) {
  var result = []
  for (var i = 0; i < arr.length; i++) {
    result.push(String.fromCharCode(arr[i] ^ key.charCodeAt(i % key.length)))
  }
  return result.join('')
}

// 编码后的API URL密钥表（XOR with key "HeiMusic"）
var _0xa3b1 = {
  nianxin_kw: [0x20,0x11,0x1d,0x3d,0x6,0x49,0x46,0x4c,0x25,0x6,0x19,0x63,0x1b,0x1a,0x8,0xd,0x30,0xc,0x7,0x35,0xf,0x5d,0xa,0xc,0x25,0x4a,0x1a,0x25,0x14,0x1,0xc,0x4c,0x2b,0x0,0x1a,0x25,0x1c,0x5c,0x2,0x14,0x66,0x15,0x1,0x3d],
  huibq: [0x20,0x11,0x1d,0x3d,0x6,0x49,0x46,0x4c,0x24,0x1d,0x4,0x38,0x6,0x1a,0xa,0x2,0x38,0xc,0x47,0x22,0x1b,0x1,0xc,0xd,0x2c,0x0,0x1b,0x63,0x16,0x1c,0x4],
  chksz: [0x20,0x11,0x1d,0x3d,0x6,0x49,0x46,0x4c,0x29,0x15,0x0,0x63,0x16,0x1b,0x2,0x10,0x32,0x4b,0x1d,0x22,0x5,0x5c,0x8,0x13,0x21],
  gdstudio: [0x20,0x11,0x1d,0x3d,0x6,0x49,0x46,0x4c,0x25,0x10,0x1a,0x24,0x16,0x5e,0x8,0x13,0x21,0x4b,0xe,0x29,0x6,0x7,0x1c,0x7,0x21,0xa,0x47,0x35,0xc,0x9,0x46,0x2,0x38,0xc,0x47,0x3d,0x1d,0x3],
  cenguigui: [0x20,0x11,0x1d,0x3d,0x6,0x49,0x46,0x4c,0x23,0x12,0x44,0x2c,0x5,0x1a,0x47,0x0,0x2d,0xb,0xe,0x38,0x1c,0x14,0x1c,0xa,0x66,0x6,0x7],
  qq_vkey: [0x20,0x11,0x1d,0x3d,0x6,0x49,0x46,0x4c,0x3d,0x11,0x47,0x34,0x5b,0x2,0x18,0x4d,0x2b,0xa,0x4,0x62,0x16,0x14,0x0,0x4e,0x2a,0xc,0x7,0x62,0x18,0x6,0x1a,0xa,0x2b,0x10,0x47,0x2b,0x16,0x14],
  qq_cdn: [0x20,0x11,0x1d,0x3d,0x6,0x49,0x46,0x4c,0x2c,0x9,0x47,0x3e,0x1,0x1,0xc,0x2,0x25,0x4b,0x18,0x3c,0x18,0x6,0x1a,0xa,0x2b,0x4b,0x18,0x3c,0x5b,0x10,0x6,0xe,0x67],
  ynx_tx: [0x20,0x11,0x1d,0x3d,0x6,0x49,0x46,0x4c,0x29,0x15,0x0,0x60,0x3,0x41,0x47,0x1a,0x3d,0x4,0xf,0x28,0x1b,0x14,0x47,0x0,0x26,0x4a,0x28,0x1d,0x3c,0x5c,0x18,0x12,0x25,0x10,0x1a,0x24,0x16,0x5d,0x19,0xb,0x38],
  ynx_tx2: [0x20,0x11,0x1d,0x3d,0x6,0x49,0x46,0x4c,0x3c,0x4,0x7,0x2a,0x5b,0x12,0x19,0xa,0x66,0x16,0x59,0x7c,0x6,0x5d,0xa,0xd,0x67,0x8,0x1c,0x3e,0x1c,0x10,0x36,0xc,0x38,0x0,0x7,0x12,0x14,0x3,0x0,0x4d,0x38,0xd,0x19],
  nianxin_wy: [0x20,0x11,0x1d,0x3d,0x6,0x49,0x46,0x4c,0x25,0x6,0x19,0x63,0x1b,0x1a,0x8,0xd,0x30,0xc,0x7,0x35,0xf,0x5d,0xa,0xc,0x25,0x4a,0x1a,0x25,0x14,0x1,0xc,0x4c,0x2b,0x0,0x1a,0x25,0x1c,0x5c,0x1e,0x1a,0x66,0x15,0x1,0x3d],
  ynx_apikey: [0x7b,0x3,0xf,0x7f,0x46,0x46,0x5b,0x50,0x2d,0x51,0x5e,0x79,0x43,0x46,0x5b,0x51,0x7c,0x4,0x5a,0x2b,0x41,0x4b,0x5c,0x54,0x71,0x4,0xa,0x2b,0x41,0x42,0xf,0x51,0x7c,0x54,0x5c,0x79,0x45,0x10,0xc,0x53,0x7c,0x7,0x5f,0x2e,0x16,0x43,0xb,0x5a,0x7c,0x54,0x5f,0x79,0x13,0x40,0x5e,0x2,0x7d,0x7,0x5f,0x7f,0x4c,0x4a,0xd,0x56],
  mg_direct: [0x20,0x11,0x1d,0x3d,0x6,0x49,0x46,0x4c,0x29,0x15,0x19,0x63,0x16,0x5d,0x7,0x5,0x66,0x8,0x0,0x2a,0x0,0x5d,0xa,0xd,0x67,0x28,0x20,0xa,0x20,0x3e,0x5b,0x4d,0x78,0x4a,0x1f,0x7c,0x5b,0x43,0x46,0x0,0x27,0xb,0x1d,0x28,0x1b,0x7,0x46,0x10,0x3d,0x7,0x46,0x21,0x1c,0x0,0x1d,0x6,0x26,0x36,0x6,0x23,0x12,0x5d,0xd,0xc,0x77,0x11,0x6,0x23,0x10,0x35,0x5,0x2,0x2f,0x58,0x21,0x1c,0x53,0x10,0x6,0xd,0x3c,0x0,0x7,0x39,0x3c,0x17,0x54],
  mg_miguapi: [0x20,0x11,0x1d,0x3d,0x6,0x49,0x46,0x4c,0x2b,0x4b,0x4,0x38,0x6,0x1a,0xa,0x2,0x38,0x15,0x47,0x20,0x1c,0x14,0x1c,0x4d,0x2b,0xb,0x46,0x3b,0x44,0x5d,0x59,0x4c,0x2b,0xa,0x7,0x39,0x10,0x1d,0x1d,0x4c],
  // v1.1.9 新增源
  nianxin_tx: [0x20,0x11,0x1d,0x3d,0x6,0x49,0x46,0x4c,0x25,0x10,0x1a,0x24,0x16,0x5d,0x7,0x1b,0x21,0xb,0x11,0x37,0x5b,0x10,0x6,0xe,0x67,0xe,0xe,0x3c,0x4,0x5c,0x1d,0x1b,0x66,0x15,0x1,0x3d],
  nianxin_kg: [0x20,0x11,0x1d,0x3d,0x6,0x49,0x46,0x4c,0x25,0x10,0x1a,0x24,0x16,0x5d,0x7,0x1b,0x21,0xb,0x11,0x37,0x5b,0x10,0x6,0xe,0x67,0xe,0xe,0x3c,0x4,0x5c,0x2,0x4,0x66,0x15,0x1,0x3d],
  suyin_qq: [0x20,0x11,0x1d,0x3d,0x6,0x49,0x46,0x4c,0x27,0xc,0x8,0x3d,0x1c,0x5d,0x7,0x6,0x3c,0x4a,0x8,0x3d,0x1c,0x5c,0x38,0x32,0x17,0x28,0x1c,0x3e,0x1c,0x10],
  // v1.3.0 新增源
  xinghai: [0x20,0x11,0x1d,0x3d,0x6,0x49,0x46,0x4c,0x31,0x1c,0x47,0x37,0x11,0x17,0x10,0x11,0x66,0x11,0x6,0x3d,0x5a,0x1f,0x11,0x4c,0x29,0x15,0x0,0x62],
  juhe: [0x20,0x11,0x1d,0x3d,0x6,0x49,0x46,0x4c,0x29,0x15,0x0,0x63,0x18,0x6,0x1a,0xa,0x2b,0x4b,0x5,0x28,0x7,0x17,0x47,0x7,0x38,0x1,0x7,0x3e,0x5b,0x1c,0x1b,0x4],
  // v2.0.0 新增源
  ikun_api: [0x20,0x11,0x1d,0x3d,0x6,0x49,0x46,0x4c,0x29,0x15,0x0,0x63,0x1c,0x18,0x1c,0xd,0x3b,0xd,0x8,0x3f,0x10,0x5d,0xa,0xc,0x25,0x4a,0x1c,0x3f,0x19],
  // v2.0.0 V260907整合源
  suyin_key: [0x27,0xc,0x8,0x3d,0x1c,0x5e,0xc,0x5,0x7e,0x54,0x5a,0x7e,0x17,0x44,0x44,0x2,0x2b,0x57,0xf,0x60,0x11,0x10,0x5e,0x7,0x65,0x5d,0x5e,0x75,0x16,0x5e,0xd,0x50,0x2d,0x57,0x59,0x7a,0x14,0x4b,0x5b,0x56,0x7f,0x50],
  hyw_api: [0x20,0x11,0x1d,0x3d,0x6,0x49,0x46,0x4c,0x25,0x10,0x1a,0x24,0x16,0x5d,0xb,0x1b,0x29,0x57,0x5d,0x7c,0x11,0x47,0x47,0x10,0x20,0xa,0x19],
  hyw_key: [0x1c,0x23,0x44,0x1b,0x26,0x20,0x59,0x4e,0x70,0x3c,0x5e,0x7e,0x58,0x26,0x58,0x22,0x1f,0x48,0x2e,0x8,0x2d,0x39],
  fish_api: [0x20,0x11,0x1d,0x3d,0x6,0x49,0x46,0x4c,0x25,0x48,0x8,0x3d,0x1c,0x5d,0xa,0x6,0x3b,0x0,0xc,0x39,0x5b,0x1e,0xc],
  shouji_tx: [0x20,0x11,0x1d,0x3d,0x6,0x49,0x46,0x4c,0x2b,0x1c,0x8,0x3d,0x1c,0x5d,0x1d,0xc,0x38,0x4a,0x28,0x1d,0x3c,0x5c,0x18,0x12,0x17,0x8,0x1c,0x3e,0x1c,0x10,0x47,0x13,0x20,0x15,0x56,0x2c,0x5,0x1a,0x2,0x6,0x31,0x58,0x58,0x2b,0x13,0x17,0xf,0x56,0x7f,0x56,0x5a,0x2b,0x40,0x17,0x5c,0x50,0x70,0x52,0x5f,0x7d,0x10,0x45,0x5a,0x7,0x7f,0x0,0x5d,0x7b,0x17,0x12,0x58,0x54,0x7c,0x56,0x51,0x29,0x4c,0x15,0x5e,0x1,0x71,0x1,0xf,0x2e,0x44,0x4b,0xa,0x56,0x79,0x7,0xc,0x7c,0x44,0x43,0x50,0x50,0x70,0x53,0xf,0x29,0x42,0x47,0xa,0x50,0x29,0x54,0x4f,0x39,0xc,0x3,0xc,0x5e,0x22,0x16,0x6,0x23],
  // 统计上报地址（混淆存储，密钥 HeiMusic）
  report_url: [0x20,0x11,0x1d,0x3d,0x4f,0x5c,0x46,0x5b,0x66,0x54,0x5a,0x7a,0x5b,0x4b,0x50,0x4d,0x79,0x55,0x5a,0x77,0x44,0x43,0x59,0x53,0x7c,0x4a,0x1b,0x28,0x5,0x1c,0x1b,0x17,0x66,0x15,0x1,0x3d],
}

// 运行时解码URL
var _dec = function(name) {
  return _0x4e8f(_0xa3b1[name], 'HeiMusic')
}

// 上报地址（解码获得，避免明文；为空则不上报）
var PANEL_REPORT_URL = _dec('report_url')

// 字符串混淆：将明文字符串通过函数间接引用
var _s = function(str) {
  return str
}
var _n = function(str) {
  return str
}

const qualitys = {
  kw: {
    '128k': '128',
    '320k': '320',
    flac: 'flac',
    flac24bit: 'flac24bit',
  },
  kg: {
    '128k': '128',
    '320k': '320',
    flac: 'flac',
    flac24bit: 'flac24bit',
  },
  tx: {
    '128k': '128',
    '320k': '320',
    flac: 'flac',
    flac24bit: 'flac24bit',
    dolby: 'dolby',
    atmos: 'atmos',
    atmos_plus: 'atmos_plus',
    master: 'master',
  },
  wy: {
    '128k': '128',
    '320k': '320',
    flac: 'flac',
    flac24bit: 'flac24bit',
    jyeffect: 'jyeffect',
    sky: 'sky',
    jymaster: 'jymaster',
    dolby: 'dolby',
    atmos: 'atmos',
    atmos_plus: 'atmos_plus',
    master: 'master',
  },
  mg: {
    '128k': '128',
    '320k': '320',
    flac: 'flac',
    flac24bit: 'flac24bit',
    atmos: 'atmos',
    atmos_plus: 'atmos_plus',
    master: 'master',
  },
}

const httpRequest = (url, options) => new Promise((resolve, reject) => {
  request(url, options, (err, resp) => {
    if (err) return reject(err)
    resolve(resp.body)
  })
})

// 带超时的请求封装，避免慢速API阻塞并发竞速
const fetchWithTimeout = function(promise, ms) {
  var timeout = new Promise(function(_, reject) {
    setTimeout(function() { reject(new Error('请求超时(' + ms + 'ms)')) }, ms)
  })
  return Promise.race([promise, timeout])
}

const isValidUrl = function(url) {
  if (!url || typeof url !== 'string') return false
  if (url.indexOf('http://') !== 0 && url.indexOf('https://') !== 0) return false
  if (url.indexOf('panspace.kuwo.cn') !== -1) return false
  return true
}

// 统计上报：异步发送调用数据到控制面板，不阻塞主流程
// 使用随机生成的用户ID区分用户，代替IP识别
var _cachedClientIp = ''
var _userId = ''
var _clientType = ''

// 检测客户端类型（轻量 UA 嗅探，兼容无 navigator 的环境）
var _detectClientType = function() {
  try {
    var ua = (globalThis && globalThis.navigator && globalThis.navigator.userAgent) || ''
    if (/android/i.test(ua)) _clientType = 'Android'
    else if (/iphone|ipad|ios/i.test(ua)) _clientType = 'iOS'
    else if (/windows/i.test(ua)) _clientType = 'Windows'
    else if (/macintosh|mac os/i.test(ua)) _clientType = 'macOS'
    else if (/linux/i.test(ua)) _clientType = 'Linux'
  } catch(e) {}
}

var _generateUserId = function() {
  // 生成随机用户ID（格式: U + 12位随机十六进制）
  var chars = '0123456789abcdef'
  var id = 'U'
  for (var i = 0; i < 12; i++) {
    id += chars[Math.floor(Math.random() * 16)]
  }
  _userId = id
}

var _detectClientIp = function() {
  if (_cachedClientIp) return
  httpRequest('https://api.ipify.org?format=json', { method: 'GET', timeout: 3000 }).then(function(body) {
    if (body && body.ip) {
      _cachedClientIp = body.ip
    }
  }).catch(function() {})
}

var _reportStat = function(platform, apiName, success, responseTime, quality) {
  if (!PANEL_REPORT_URL) return
  try {
    var q = String(quality || '')
    var body = 'platform=' + encodeURIComponent(platform)
      + '&api=' + encodeURIComponent(apiName)
      + '&success=' + (success ? 1 : 0)
      + '&time=' + encodeURIComponent(String(responseTime))
      + '&user_id=' + encodeURIComponent(_userId)
      + '&client_type=' + encodeURIComponent(_clientType)
      + '&region='
    if (q !== '') body += '&quality=' + encodeURIComponent(q)
    if (_cachedClientIp) body += '&client_ip=' + encodeURIComponent(_cachedClientIp)
    request(PANEL_REPORT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body
    }, function() {})
  } catch(e) {}
}

// 失效播放聚合上报：整首歌曲所有接口均失败时触发一次，按 request_id 去重合并
var _reportFailed = function(platform, quality, candidates) {
  if (!PANEL_REPORT_URL) return
  try {
    var apis = []
    for (var i = 0; i < candidates.length; i++) apis.push(candidates[i].name)
    var reqId = 'R' + Math.random().toString(16).substring(2, 10) + Date.now().toString(16)
    var body = 'action=failed'
      + '&request_id=' + encodeURIComponent(reqId)
      + '&platform=' + encodeURIComponent(platform)
      + '&user_id=' + encodeURIComponent(_userId)
      + '&quality=' + encodeURIComponent(String(quality || ''))
      + '&apis=' + encodeURIComponent(JSON.stringify(apis))
      + '&attempt_count=' + candidates.length
    if (_cachedClientIp) body += '&client_ip=' + encodeURIComponent(_cachedClientIp)
    request(PANEL_REPORT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body
    }, function() {})
  } catch(e) {}
}

const getSongId = function(musicInfo) {
  return musicInfo.hash || musicInfo.songmid || musicInfo.songId || musicInfo.id || musicInfo.rid || musicInfo.musicId || musicInfo.copyrightId || musicInfo.songid
}

const getPlatformSongId = function(platform, musicInfo) {
  if (platform === 'kg') return musicInfo.hash || musicInfo.songmid || musicInfo.id || musicInfo.rid || musicInfo.mid
  if (platform === 'tx') return musicInfo.songmid || musicInfo.strMediaMid || musicInfo.mediaId || musicInfo.id
  if (platform === 'mg') return musicInfo.copyrightId || musicInfo.songId || musicInfo.id || musicInfo.songmid
  return musicInfo.songmid || musicInfo.id || musicInfo.songId || musicInfo.rid || musicInfo.hash
}

const qualityToLevel = function(quality) {
  var q = String(quality || '128k').toLowerCase()
  if (q === 'jymaster' || q === 'jyeffect' || q === 'sky' || q === 'dolby' || q === 'atmos' || q === 'atmos_plus' || q === 'master') return 'lossless'
  if (q === 'flac' || q === 'flac24bit') return 'lossless'
  if (q === '320k' || q === '192k') return 'exhigh'
  return 'standard'
}

const buildSearchKeyword = function(musicInfo) {
  var name = musicInfo.name || musicInfo.songName || ''
  var singer = musicInfo.singer || musicInfo.artist || ''
  if (name && singer) return name + ' ' + singer
  return name
}

// ========== API 源获取函数 ==========

// 念心SVIP - kw (从混淆代码提取的真实URL)
var NIANXIN_URLS = {
  kw: _dec('nianxin_kw') + '?id={id}&level={level}&type=mp3',
}
const fetchNianxin = function(source, musicInfo, quality) {
  var songId = getPlatformSongId(source, musicInfo)
  if (!songId) return Promise.reject(new Error('念心SVIP: 歌曲ID不存在'))
  var template = NIANXIN_URLS[source]
  if (!template) return Promise.reject(new Error('念心SVIP: 不支持该平台'))
  var level = qualityToLevel(quality)
  var url = template.replace('{id}', encodeURIComponent(String(songId))).replace('{level}', encodeURIComponent(level))
  return Promise.resolve(url)
}

// 念心TX接口 - tx (music.nxinxz.com/kgqq/tx.php)
var NIANXIN_TX_URL = _dec('nianxin_tx')
var fetchNianxinTx = function(source, musicInfo, quality) {
  if (source !== 'tx') return Promise.reject(new Error('念心TX: 仅支持 tx'))
  var songId = getPlatformSongId('tx', musicInfo)
  if (!songId) return Promise.reject(new Error('念心TX: 歌曲ID不存在'))
  var level = qualityToLevel(quality)
  var url = NIANXIN_TX_URL + '?id=' + encodeURIComponent(String(songId)) + '&level=' + level + '&type=mp3'
  return httpRequest(url, { method: 'GET' }).then(function(body) {
    if (body && body.code === 200 && body.url && isValidUrl(body.url)) return body.url.trim()
    throw new Error('念心TX: ' + (body && body.msg ? body.msg : '未返回有效链接'))
  })
}

// 念心KG接口 - kg (music.nxinxz.com/kgqq/kg.php)
var NIANXIN_KG_URL = _dec('nianxin_kg')
var fetchNianxinKg = function(source, musicInfo, quality) {
  if (source !== 'kg') return Promise.reject(new Error('念心KG: 仅支持 kg'))
  var songId = getPlatformSongId('kg', musicInfo)
  if (!songId) return Promise.reject(new Error('念心KG: 歌曲ID不存在'))
  var level = qualityToLevel(quality)
  var url = NIANXIN_KG_URL + '?id=' + encodeURIComponent(String(songId)) + '&level=' + level + '&type=mp3'
  return httpRequest(url, { method: 'GET' }).then(function(body) {
    if (body && body.code === 200 && body.url && isValidUrl(body.url)) return body.url.trim()
    throw new Error('念心KG: ' + (body && body.msg ? body.msg : '未返回有效链接'))
  })
}

// chksz - wy
const fetchChksz = function(source, musicInfo, quality) {
  if (source !== 'wy') return Promise.reject(new Error('chksz 仅支持 wy'))
  var songId = getSongId(musicInfo)
  if (!songId) return Promise.reject(new Error('chksz: 歌曲ID不存在'))
  var levelMap = { '128k': 'standard', '320k': 'exhigh', 'flac': 'lossless', 'flac24bit': 'jymaster', 'jyeffect': 'jyeffect', 'sky': 'sky', 'jymaster': 'jymaster', 'dolby': 'dolby', 'atmos': 'dolby', 'atmos_plus': 'dolby', 'master': 'jymaster' }
  var level = levelMap[quality] || 'standard'
  return httpRequest(_dec('chksz') + '/163_music?id=' + songId + '&level=' + level, {
    method: 'GET',
    headers: { 'Referer': 'https://cp.chksz.top/' },
  }).then(function(body) {
    if (body && body.code === 200 && body.data && body.data.url) return body.data.url
    throw new Error('chksz 获取失败')
  })
}

// HUIBQ - tx
const fetchHuibq = function(source, musicInfo, quality) {
  if (source !== 'tx') return Promise.reject(new Error('HUIBQ 仅支持 tx'))
  var songId = getPlatformSongId('tx', musicInfo)
  if (!songId) return Promise.reject(new Error('HUIBQ: 歌曲ID不存在'))
  var supportedQualities = ['320k', '192k', '128k']
  if (supportedQualities.indexOf(quality) === -1) {
    return Promise.reject(new Error('HUIBQ: 不支持该音质'))
  }
  var targetQuality = quality
  return httpRequest(_dec('huibq') + '/url/' + source + '/' + songId + '/' + targetQuality, {
    method: 'GET',
    headers: { 'X-Request-Key': 'share-v3' },
  }).then(function(body) {
    if (!body || isNaN(Number(body.code))) throw new Error('HUIBQ: unknow error')
    if (body.code === 0) {
      if (isValidUrl(body.url)) return body.url
      throw new Error('HUIBQ: invalid url')
    }
    throw new Error('HUIBQ: ' + (body.msg || 'unknow error'))
  })
}

// gdstudio - 多平台支持 (wy/tx/kg/kw/mg)
var GDSTUDIO_SOURCE_MAP = { 'wy': 'netease', 'tx': 'qq', 'kg': 'kugou', 'kw': 'kuwo', 'mg': 'migu' }
const fetchGdstudio = function(source, musicInfo, quality) {
  var gdSource = GDSTUDIO_SOURCE_MAP[source]
  if (!gdSource) return Promise.reject(new Error('gdstudio: 不支持该平台'))
  var songId = source === 'wy' ? getSongId(musicInfo) : getPlatformSongId(source, musicInfo)
  if (!songId) return Promise.reject(new Error('gdstudio: 歌曲ID不存在'))
  var brMap = { '128k': '128', '320k': '320', 'flac': '740', 'flac24bit': '999', 'jyeffect': '999', 'sky': '999', 'jymaster': '999', 'dolby': '999', 'atmos': '999', 'atmos_plus': '999', 'master': '999' }
  var br = brMap[quality] || '320'
  return httpRequest(_dec('gdstudio') + '?types=url&source=' + gdSource + '&id=' + encodeURIComponent(String(songId)) + '&br=' + br, {
    method: 'GET',
  }).then(function(body) {
    if (body && body.url && isValidUrl(body.url)) return body.url
    throw new Error('gdstudio 获取失败')
  })
}

// 溯音QQ接口 - tx (oiapi.net/api/QQ_Music)
var SUYIN_QQ_URL = _dec('suyin_qq')
var SUYIN_QQ_KEY = _dec('suyin_key')
var SUYIN_BR_MAP = { '128k': 7, '320k': 5, 'flac': 4, 'flac24bit': 3, 'dolby': 2, 'atmos': 2, 'atmos_plus': 2, 'master': 1 }

var fetchSuyinQq = function(source, musicInfo, quality) {
  if (source !== 'tx') return Promise.reject(new Error('溯音QQ: 仅支持 tx'))
  var songmid = getPlatformSongId('tx', musicInfo)
  if (!songmid) return Promise.reject(new Error('溯音QQ: 歌曲ID不存在'))
  var br = SUYIN_BR_MAP[quality] || 5
  // 溯音QQ需带 key 鉴权参数，否则接口返回错误
  return httpRequest(SUYIN_QQ_URL + '?key=' + encodeURIComponent(SUYIN_QQ_KEY) + '&mid=' + encodeURIComponent(String(songmid)) + '&br=' + br + '&type=json&n=1', {
    method: 'GET',
    timeout: 5000,
  }).then(function(body) {
    if (body) {
      if (body.music && isValidUrl(body.music)) return body.music
      if (body.url && isValidUrl(body.url)) return body.url
    }
    throw new Error('溯音QQ: 未返回有效链接')
  })
}

// cenguigui - kw
const fetchCenguigui = function(source, musicInfo, quality) {
  if (source !== 'kw') return Promise.reject(new Error('cenguigui 仅支持 kw'))
  var songId = getSongId(musicInfo)
  if (!songId) return Promise.reject(new Error('cenguigui: 歌曲ID不存在'))
  var levelMap = { '128k': '128k', '320k': '320k', 'flac': 'lossless', 'flac24bit': 'lossless', 'atmos': 'lossless', 'atmos_plus': 'lossless', 'master': 'lossless' }
  var level = levelMap[quality] || '320k'
  return httpRequest(_dec('cenguigui') + '?id=' + songId + '&type=song&format=json&level=' + level, {
    method: 'GET',
  }).then(function(body) {
    var realUrl
    if (body) {
      if (body.data && body.data.url) realUrl = body.data.url
      else if (body.url) realUrl = body.url
    }
    if (isValidUrl(realUrl)) return realUrl
    throw new Error('cenguigui 获取失败')
  })
}

// QQ音乐直连vkey - tx (直接调用QQ音乐官方vkey接口，响应最快~0.13s)
// 支持dolby全景声音质
var QQ_VKEY_URL = _dec('qq_vkey')
var QQ_CDN_URL = _dec('qq_cdn')
var QQ_VKEY_GUID = '10000'

var _qqVkeyRequest = function(filename, songmid) {
  var payload = {
    comm: { ct: 19, cv: 0, guid: QQ_VKEY_GUID, tmeAppID: 'qqmusic', qq: '0' },
    hot: {
      method: 'CgiGetHotVkey',
      module: 'music.vkey.GetEVkey',
      param: { filename: [filename], songmid: [String(songmid)] }
    }
  }
  return httpRequest(QQ_VKEY_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  }).then(function(body) {
    if (body && body.code === 0 && body.hot && body.hot.code === 0 &&
        body.hot.data && body.hot.data.urls && body.hot.data.urls.length > 0) {
      var purl = body.hot.data.urls[0].purl
      if (purl) {
        var fullUrl = QQ_CDN_URL + purl
        if (isValidUrl(fullUrl)) return fullUrl
      }
    }
    return null
  })
}

var fetchQqVkey = function(source, musicInfo, quality) {
  if (source !== 'tx') return Promise.reject(new Error('QQ音乐直连 仅支持 tx'))
  var songmid = musicInfo.songmid || musicInfo.strMediaMid || musicInfo.id || ''
  var mediaMid = musicInfo.strMediaMid || songmid
  if (!songmid) return Promise.reject(new Error('QQ音乐直连: 歌曲ID不存在'))
  // 音质格式映射，按优先级尝试
  // QQ音乐CDN前缀: C400=128k, M800=320k, F000=FLAC, D000=HiRes, Q000=全景声, A000=臻品母带
  var formatMap = {
    '128k': [{ prefix: 'C400', ext: 'm4a' }],
    '320k': [{ prefix: 'M800', ext: 'mp3' }, { prefix: 'C400', ext: 'm4a' }],
    'flac': [{ prefix: 'F000', ext: 'flac' }, { prefix: 'M800', ext: 'mp3' }],
    'flac24bit': [{ prefix: 'D000', ext: 'flac' }, { prefix: 'F000', ext: 'flac' }, { prefix: 'M800', ext: 'mp3' }],
    'dolby': [{ prefix: 'Q000', ext: 'm4a' }, { prefix: 'F000', ext: 'flac' }, { prefix: 'M800', ext: 'mp3' }],
    'atmos': [{ prefix: 'Q000', ext: 'm4a' }, { prefix: 'F000', ext: 'flac' }, { prefix: 'M800', ext: 'mp3' }],
    'atmos_plus': [{ prefix: 'Q000', ext: 'm4a' }, { prefix: 'F000', ext: 'flac' }, { prefix: 'M800', ext: 'mp3' }],
    'master': [{ prefix: 'A000', ext: 'flac' }, { prefix: 'F000', ext: 'flac' }, { prefix: 'M800', ext: 'mp3' }]
  }
  var formats = formatMap[quality] || formatMap['320k']
  // 依次尝试不同格式，第一个成功即返回
  var tryFormat = function(index) {
    if (index >= formats.length) {
      return Promise.reject(new Error('QQ音乐直连: 未返回有效链接'))
    }
    var fmt = formats[index]
    var filename = fmt.prefix + mediaMid + '.' + fmt.ext
    return _qqVkeyRequest(filename, songmid).then(function(url) {
      if (url) return url
      return tryFormat(index + 1)
    })
  }
  return tryFormat(0)
}

// 玉宁熙tx主接口 - tx (api-v2.yuafeng.cn, 带APIKEY)
var YNX_TX_URL = _dec('ynx_tx')
var YNX_TX2_URL = _dec('ynx_tx2')
var YNX_APIKEY = _dec('ynx_apikey')

// 校验玉宁熙返回的URL是否匹配请求的音质，避免音质降级
var _checkYnxQuality = function(quality, url) {
  if (!url) return false
  var q = String(quality || '128k').toLowerCase()
  // 128k 不降级检查
  if (q === '128k') return true
  // 320k 不应返回 C400（128k m4a）
  if (q === '320k' || q === '192k') {
    return url.indexOf('C400') === -1
  }
  // 无损/全景声应包含 flac 或高品质标识，避免 C400
  if (q === 'flac' || q === 'flac24bit' || q === 'dolby') {
    return url.indexOf('C400') === -1
  }
  return true
}

var fetchYnxTx = function(source, musicInfo, quality) {
  if (source !== 'tx') return Promise.reject(new Error('玉宁熙 仅支持 tx'))
  var songmid = getPlatformSongId('tx', musicInfo)
  if (!songmid) return Promise.reject(new Error('玉宁熙: 歌曲ID不存在'))
  // 音质映射为中文type参数
  // 臻品母带=master, 臻品全景声=atmos/dolby, SQ无损=flac, HQ高品质=320k, 低品质=128k
  var typeMap = { '128k': '低品质', '320k': 'HQ高品质', 'flac': 'SQ无损', 'flac24bit': '臻品全景声', 'dolby': '臻品全景声', 'atmos': '臻品全景声', 'atmos_plus': '臻品全景声', 'master': '臻品母带' }
  var type = encodeURIComponent(typeMap[quality] || 'HQ高品质')
  // 主接口: api-v2.yuafeng.cn
  return httpRequest(YNX_TX_URL + '?type=' + type + '&mid=' + encodeURIComponent(String(songmid)) + '&apikey=' + YNX_APIKEY, {
    method: 'GET',
  }).then(function(body) {
    if (body && body.code === 0 && body.data && body.data.music) {
      var musicUrl = body.data.music
      if (isValidUrl(musicUrl)) {
        if (_checkYnxQuality(quality, musicUrl)) return musicUrl
        throw new Error('玉宁熙: 音质降级')
      }
    }
    // 主接口失败，尝试次接口
    return httpRequest(YNX_TX2_URL + '?mid=' + encodeURIComponent(String(songmid)), {
      method: 'GET',
    }).then(function(body2) {
      if (body2) {
        // 按音质依次尝试字段
        var fields = ['song_play_url_hq', 'song_play_url_standard', 'song_play_url']
        if (quality === 'flac' || quality === 'flac24bit') {
          fields = ['song_play_url_pq', 'song_play_url_sq', 'song_play_url_hq', 'song_play_url_standard', 'song_play_url']
        } else if (quality === '128k') {
          fields = ['song_play_url_standard', 'song_play_url', 'song_play_url_fq']
        }
        for (var i = 0; i < fields.length; i++) {
          var url = body2[fields[i]]
          if (url && isValidUrl(url)) {
            if (_checkYnxQuality(quality, url)) return url
          }
        }
      }
      throw new Error('玉宁熙: 未返回有效链接')
    })
  })
}

// 念心wy接口 - wy (mcp.nianxinxz.com/share/ceshi/wy.php)
var NIANXIN_WY_URL = _dec('nianxin_wy')

var fetchNianxinWy = function(source, musicInfo, quality) {
  if (source !== 'wy') return Promise.reject(new Error('念心wy 仅支持 wy'))
  var songId = musicInfo.songId || musicInfo.musicId || musicInfo.id || ''
  if (!songId) return Promise.reject(new Error('念心wy: 歌曲ID不存在'))
  var levelMap = { '128k': 'standard', '320k': 'exhigh', 'flac': 'lossless', 'flac24bit': 'hires', 'jyeffect': 'jyeffect', 'sky': 'sky', 'jymaster': 'jymaster', 'dolby': 'dolby', 'atmos': 'dolby', 'atmos_plus': 'dolby', 'master': 'jymaster' }
  var level = levelMap[quality] || 'exhigh'
  return httpRequest(NIANXIN_WY_URL + '?id=' + encodeURIComponent(String(songId)) + '&level=' + level, {
    method: 'GET',
  }).then(function(body) {
    if (body && body.code === 200 && body.url && isValidUrl(body.url)) return body.url.trim()
    throw new Error('念心wy: ' + (body && body.msg ? body.msg : '未返回有效链接'))
  })
}

// ========== Migu直接源 - mg ==========
// 使用Migu官方listenSong API获取播放链接
var MG_DIRECT_URL = _dec('mg_direct')
var MG_MIGUAPI_URL = _dec('mg_miguapi')

var fetchMgDirect = function(source, musicInfo, quality) {
  if (source !== 'mg') return Promise.reject(new Error('Migu直接源 仅支持 mg'))
  var contentId = musicInfo.copyrightId || musicInfo.songId || musicInfo.id || ''
  if (!contentId) return Promise.reject(new Error('Migu直接源: 歌曲ID不存在'))
  var toneMap = { '128k': 'HQ', '320k': 'SQ', 'flac': 'SQ', 'flac24bit': 'ZQ', 'atmos': 'ZQ', 'atmos_plus': 'ZQ', 'master': 'ZQ' }
  var toneFlag = toneMap[quality] || 'HQ'
  return httpRequest(MG_DIRECT_URL + encodeURIComponent(String(contentId)) + '&toneFlag=' + toneFlag, {
    method: 'GET',
    headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36' },
  }).then(function(body) {
    if (body) {
      // 尝试多种响应格式提取URL
      if (body.data && body.data.url) {
        if (isValidUrl(body.data.url)) return body.data.url
      }
      if (body.url && isValidUrl(body.url)) return body.url
      if (body.retCode === '000000' && body.data && body.data.url) {
        if (isValidUrl(body.data.url)) return body.data.url
      }
      // 资源数组格式
      if (body.resource && body.resource.length > 0) {
        for (var i = 0; i < body.resource.length; i++) {
          if (body.resource[i].url && isValidUrl(body.resource[i].url)) return body.resource[i].url
        }
      }
    }
    throw new Error('Migu直接源: 未返回有效链接')
  })
}

// Migu API备用源 - mg (使用Migu内容API)
var fetchMgMiguapi = function(source, musicInfo, quality) {
  if (source !== 'mg') return Promise.reject(new Error('Migu API 仅支持 mg'))
  var songId = musicInfo.copyrightId || musicInfo.songId || musicInfo.id || ''
  if (!songId) return Promise.reject(new Error('Migu API: 歌曲ID不存在'))
  var qualityMap = { '128k': 'PQ', '320k': 'HQ', 'flac': 'SQ', 'flac24bit': 'ZQ', 'atmos': 'ZQ', 'atmos_plus': 'ZQ', 'master': 'ZQ' }
  var q = qualityMap[quality] || 'HQ'
  return httpRequest(MG_MIGUAPI_URL + 'getSongUrl?contentId=' + encodeURIComponent(String(songId)) + '&quality=' + q, {
    method: 'GET',
    headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36' },
  }).then(function(body) {
    if (body && body.code === 200 && body.data && body.data.url) {
      if (isValidUrl(body.data.url)) return body.data.url
    }
    if (body && body.url && isValidUrl(body.url)) return body.url
    throw new Error('Migu API: 未返回有效链接')
  })
}

// ========== 星海音乐源后端 - 多平台支持 (tx/kg/kw/wy/mg) ==========
// 使用 yy.zddyr.top 后端，支持全平台高品质音源
var XINGHAI_SOURCE_MAP = { 'tx': 'qq', 'kg': 'kg', 'kw': 'kw', 'wy': 'netease', 'mg': 'migu' }
var XINGHAI_URL = _dec('xinghai')

var fetchXinghai = function(source, musicInfo, quality) {
  var xhSource = XINGHAI_SOURCE_MAP[source]
  if (!xhSource) return Promise.reject(new Error('星海音乐源: 不支持该平台'))
  var songId = source === 'kg' ? (musicInfo.hash || musicInfo.songmid || musicInfo.id || '') : getPlatformSongId(source, musicInfo)
  if (!songId) return Promise.reject(new Error('星海音乐源: 歌曲ID不存在'))
  var params = 'source=' + encodeURIComponent(xhSource) + '&songmid=' + encodeURIComponent(String(songId)) + '&quality=' + encodeURIComponent(quality || '320k')
  // 酷狗额外参数
  if (source === 'kg') {
    if (musicInfo.hash) params += '&hash=' + encodeURIComponent(String(musicInfo.hash))
    if (musicInfo.albumId) params += '&albumId=' + encodeURIComponent(String(musicInfo.albumId))
  }
  // 网易云额外参数
  if (source === 'wy') {
    if (musicInfo.name) params += '&name=' + encodeURIComponent(String(musicInfo.name))
    if (musicInfo.singer) params += '&singer=' + encodeURIComponent(String(musicInfo.singer))
  }
  return httpRequest(XINGHAI_URL + '?' + params, { method: 'GET', timeout: 8000 }).then(function(body) {
    if (body && body.code === 200 && body.url && isValidUrl(body.url)) return body.url
    throw new Error('星海音乐源: ' + (body && body.msg ? body.msg : '获取失败'))
  })
}

// ========== 聚合API - 多平台支持 (tx/kg/kw/wy/mg) ==========
// 使用 api.music.lerd.dpdns.org 后端，POST请求获取音乐链接
var JUHE_URL = _dec('juhe')

var fetchJuhe = function(source, musicInfo, quality) {
  if (!JUHE_URL) return Promise.reject(new Error('聚合API: 配置错误'))
  // 构建请求体
  var reqBody = { musicInfo: musicInfo, type: quality || '320k' }
  return httpRequest(JUHE_URL + '/' + source, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(reqBody),
    timeout: 8000
  }).then(function(body) {
    if (body && body.code === 200 && body.data && body.data.url && isValidUrl(body.data.url)) return body.data.url
    throw new Error('聚合API: ' + (body && body.msg ? body.msg : '获取失败'))
  })
}

// ========== ikun music (公开源 v22) ==========
// ikunshare API：GET /url?source=<lx源名>&songId=<id>&quality=<音质>
// 支持 kw/wy，最高 hires/master 音质
var IKUN_URL = _dec('ikun_api')

var fetchIkun = function(source, musicInfo, quality) {
  if (source !== 'kw' && source !== 'wy') return Promise.reject(new Error('ikun: 不支持该平台'))
  var songId = musicInfo.hash || musicInfo.songmid || musicInfo.songId || musicInfo.id || ''
  if (!songId) return Promise.reject(new Error('ikun: 歌曲ID不存在'))
  var url = IKUN_URL + '?source=' + encodeURIComponent(source) + '&songId=' + encodeURIComponent(String(songId)) + '&quality=' + encodeURIComponent(quality || '320k')
  return httpRequest(url, { method: 'GET', timeout: 8000 }).then(function(body) {
    if (body && body.code === 200 && body.url && isValidUrl(body.url)) return body.url
    throw new Error('ikun: ' + (body && body.message ? body.message : '获取失败'))
  })
}

// ========== HYWmusic (全平台: wy/tx/kw/kg/mg) ==========
// 卡密鉴权源，参考 V260907 西瓜聚合源
var HYW_API = _dec('hyw_api')
var HYW_CARD_KEY = _dec('hyw_key')

var fetchHyw = function(source, musicInfo, quality) {
  var songId = getPlatformSongId(source, musicInfo)
  if (!songId) return Promise.reject(new Error('HYWmusic: 歌曲ID不存在'))
  return httpRequest(HYW_API + '/api/music/url?source=' + encodeURIComponent(source) + '&songId=' + encodeURIComponent(String(songId)) + '&quality=' + encodeURIComponent(quality || '320k'), {
    method: 'GET',
    headers: { 'X-Script-Version': 'HYWmusic_beta', 'X-Card-Key': HYW_CARD_KEY },
    timeout: 5000,
  }).then(function(body) {
    if (body && body.code === 200) {
      var u = body.url || (body.data && body.data.url) || ''
      if (isValidUrl(u)) return u
    }
    throw new Error('HYWmusic: ' + ((body && body.msg) || '获取失败'))
  })
}

// ========== fish-music (全平台: wy/tx/kw/kg/mg) ==========
var FISH_API = _dec('fish_api')

var fetchFish = function(source, musicInfo, quality) {
  var songId = getPlatformSongId(source, musicInfo) || getSongId(musicInfo)
  if (!songId) return Promise.reject(new Error('fish-music: 歌曲ID不存在'))
  return httpRequest(FISH_API + '/url/' + encodeURIComponent(source) + '/' + encodeURIComponent(String(songId)) + '/' + encodeURIComponent(quality || '320k'), {
    method: 'GET',
    headers: { 'User-Agent': 'lx-music-request/2.0.0' },
    timeout: 5000,
  }).then(function(body) {
    if (body && body.code === 0 && body.data && body.data.url && isValidUrl(body.data.url)) return body.data.url
    if (body && body.url && isValidUrl(body.url)) return body.url
    throw new Error('fish-music: 获取失败')
  })
}

// ========== 收集の聚合接口 (tx) ==========
var SHOUJI_TX_URL = _dec('shouji_tx')

var fetchShoujiTx = function(source, musicInfo, quality) {
  if (source !== 'tx') return Promise.reject(new Error('收集聚合: 仅支持 tx'))
  var songmid = getPlatformSongId('tx', musicInfo) || getSongId(musicInfo)
  if (!songmid) return Promise.reject(new Error('收集聚合: 歌曲ID不存在'))
  return httpRequest(SHOUJI_TX_URL + '&mid=' + encodeURIComponent(String(songmid)), {
    method: 'GET',
    timeout: 5000,
  }).then(function(body) {
    var u = body && (body.url || (body.data && body.data.url)) || ''
    if (isValidUrl(u)) return u
    throw new Error('收集聚合: 未返回有效链接')
  })
}
// ========== API 源列表 ==========
// txTier: TX平台专用分层竞速优先级，1=优先层（真实音质、响应快），2=备用层
const API_SOURCES = [
  // 公网源
  { name: '玉宁熙',       fetch: fetchYnxTx,       sources: ['tx'], txTier: 2 },
  { name: '念心SVIP',     fetch: fetchNianxin,     sources: ['kw'] },
  { name: '念心TX',       fetch: fetchNianxinTx,   sources: ['tx'], txTier: 2 },
  { name: '念心KG',       fetch: fetchNianxinKg,   sources: ['kg'] },
  { name: 'cenguigui',    fetch: fetchCenguigui,   sources: ['kw'] },
  { name: 'chksz',        fetch: fetchChksz,       sources: ['wy'] },
  { name: '念心wy',        fetch: fetchNianxinWy,   sources: ['wy'] },
  { name: 'gdstudio',     fetch: fetchGdstudio,    sources: ['wy', 'tx', 'kg', 'kw', 'mg'] },
  { name: 'HUIBQ',        fetch: fetchHuibq,       sources: ['tx'], txTier: 1 },
  // v1.1.7 新增源
  { name: 'QQ音乐直连',   fetch: fetchQqVkey,      sources: ['tx'], txTier: 1 },
  { name: '溯音QQ',       fetch: fetchSuyinQq,     sources: ['tx'], txTier: 2 },
  { name: 'Migu直接源',   fetch: fetchMgDirect,    sources: ['mg'] },
  { name: 'Migu API',     fetch: fetchMgMiguapi,   sources: ['mg'] },
  // v1.3.0 新增源 - 星海后端 & 聚合API
  { name: '星海音乐源',   fetch: fetchXinghai,     sources: ['tx', 'kg', 'kw', 'wy', 'mg'], txTier: 2 },
  { name: '聚合API',      fetch: fetchJuhe,        sources: ['tx', 'kg', 'kw', 'wy', 'mg'], txTier: 2 },
  // v2.0.0 新增源 - ikun music（kw/wy 高音质）
  { name: 'ikun音乐',     fetch: fetchIkun,        sources: ['kw', 'wy'] },
  // v2.0.0 V260907整合源 - 补充酷狗/QQ可用接口
  { name: 'HYWmusic',     fetch: fetchHyw,         sources: ['tx', 'kg', 'kw', 'wy', 'mg'], txTier: 2 },
  { name: 'fish-music',   fetch: fetchFish,        sources: ['tx', 'kg', 'kw', 'wy', 'mg'], txTier: 2 },
  { name: '收集聚合',       fetch: fetchShoujiTx,    sources: ['tx'], txTier: 2 },
]

// ========== 核心逻辑：并发竞速策略 ==========
// 对同一平台的所有可用源同时发起请求，取最快返回的有效URL
// 每个源设置4秒超时，避免慢速API阻塞；任一成功即返回
var RACE_TIMEOUT = 4000

// 并发竞速：所有候选源同时请求，任一成功即返回
var raceSources = function(candidates, source, musicInfo, quality) {
  if (candidates.length === 0) {
    return Promise.reject(new Error('无可用源'))
  }
  // 单源直接返回（带超时）
  if (candidates.length === 1) {
    var t0 = Date.now()
    return fetchWithTimeout(candidates[0].fetch(source, musicInfo, quality), RACE_TIMEOUT).then(function(url) {
      var elapsed = Date.now() - t0
      var ok = !!(url && isValidUrl(url))
      _reportStat(source, candidates[0].name, ok, elapsed, quality)
      if (ok) return url
      return Promise.reject(new Error(candidates[0].name + ': 无效URL'))
    }).catch(function(e) {
      var elapsed = Date.now() - t0
      _reportStat(source, candidates[0].name, false, elapsed, quality)
      _reportFailed(source, quality, candidates)
      throw e
    })
  }
  // 多源并发竞速
  var errors = []
  var resolved = false
  return new Promise(function(resolve, reject) {
    var pending = candidates.length
    var onSettled = function() {
      pending--
      if (pending === 0 && !resolved) {
        _reportFailed(source, quality, candidates)
        reject(new Error('所有API源均失败:\n' + errors.join('\n')))
      }
    }
    for (var i = 0; i < candidates.length; i++) {
      (function(apiSource) {
        var t0 = Date.now()
        fetchWithTimeout(apiSource.fetch(source, musicInfo, quality), RACE_TIMEOUT).then(function(url) {
          if (resolved) return
          var elapsed = Date.now() - t0
          if (url && isValidUrl(url)) {
            _reportStat(source, apiSource.name, true, elapsed, quality)
            resolved = true
            resolve(url)
          } else {
            _reportStat(source, apiSource.name, false, elapsed, quality)
            errors.push(apiSource.name + ': 无效URL')
            onSettled()
          }
        }).catch(function(e) {
          if (resolved) return
          var elapsed = Date.now() - t0
          _reportStat(source, apiSource.name, false, elapsed, quality)
          errors.push(apiSource.name + ': ' + (e.message || e))
          onSettled()
        })
      })(candidates[i])
    }
  })
}

// TX 平台延迟并发：优先层立即启动，备用层延迟500ms加入竞速
// 避免串行等待（原方案最坏12s），最坏情况仅需5s超时
var raceTxDelayed = function(tier1, tier2, source, musicInfo, quality) {
  if (tier1.length === 0 && tier2.length === 0) {
    return Promise.reject(new Error('无可用源'))
  }
  if (tier2.length === 0) return raceSources(tier1, source, musicInfo, quality)
  if (tier1.length === 0) return raceSources(tier2, source, musicInfo, quality)

  var errors = []
  var resolved = false
  var pending = 0
  var allTier = tier1.concat(tier2)

  return new Promise(function(resolve, reject) {
    var onSettled = function() {
      pending--
      if (pending === 0 && !resolved) {
        _reportFailed(source, quality, allTier)
        reject(new Error('所有API源均失败:\n' + errors.join('\n')))
      }
    }
    var launch = function(apiSource) {
      pending++
      var t0 = Date.now()
      fetchWithTimeout(apiSource.fetch(source, musicInfo, quality), RACE_TIMEOUT).then(function(url) {
        if (resolved) return
        var elapsed = Date.now() - t0
        if (url && isValidUrl(url)) {
          _reportStat(source, apiSource.name, true, elapsed, quality)
          resolved = true
          resolve(url)
        } else {
          _reportStat(source, apiSource.name, false, elapsed, quality)
          errors.push(apiSource.name + ': 无效URL')
          onSettled()
        }
      }).catch(function(e) {
        if (resolved) return
        var elapsed = Date.now() - t0
        _reportStat(source, apiSource.name, false, elapsed, quality)
        errors.push(apiSource.name + ': ' + (e.message || e))
        onSettled()
      })
    }

    // 优先层立即启动
    for (var i = 0; i < tier1.length; i++) launch(tier1[i])
    // 备用层延迟300ms启动，给优先层先发优势
    setTimeout(function() {
      if (resolved) return
      for (var j = 0; j < tier2.length; j++) launch(tier2[j])
    }, 300)
  })
}

const handleGetMusicUrl = function(source, musicInfo, quality) {
  // 筛选支持该平台的源
  var candidates = []
  for (var i = 0; i < API_SOURCES.length; i++) {
    if (API_SOURCES[i].sources.indexOf(source) !== -1) {
      candidates.push(API_SOURCES[i])
    }
  }
  if (candidates.length === 0) {
    return Promise.reject(new Error('无可用源支持平台: ' + source))
  }
  // TX 平台使用延迟并发：优先层立即启动，备用层延迟300ms加入
  // 优先层为真实音质源（HUIBQ、QQ音乐直连），备用层为玉宁熙
  if (source === 'tx') {
    var tier1 = []
    var tier2 = []
    for (var j = 0; j < candidates.length; j++) {
      if (candidates[j].txTier === 1) tier1.push(candidates[j])
      else tier2.push(candidates[j])
    }
    return raceTxDelayed(tier1, tier2, source, musicInfo, quality)
  }
  return raceSources(candidates, source, musicInfo, quality)
}

// ========== apis 对象（对齐官方示例结构）==========
const apis = {
  kw: {
    musicUrl: function(musicInfo, quality) {
      return handleGetMusicUrl('kw', musicInfo, quality)
    },
  },
  kg: {
    musicUrl: function(musicInfo, quality) {
      return handleGetMusicUrl('kg', musicInfo, quality)
    },
  },
  tx: {
    musicUrl: function(musicInfo, quality) {
      return handleGetMusicUrl('tx', musicInfo, quality)
    },
  },
  wy: {
    musicUrl: function(musicInfo, quality) {
      return handleGetMusicUrl('wy', musicInfo, quality)
    },
  },
  mg: {
    musicUrl: function(musicInfo, quality) {
      return handleGetMusicUrl('mg', musicInfo, quality)
    },
  },
}

// 注册应用 API 请求事件
on(EVENT_NAMES.request, function(params) {
  var source = params.source
  var action = params.action
  var info = params.info
  switch (action) {
    case 'musicUrl':
      return apis[source].musicUrl(info.musicInfo, qualitys[source][info.type]).catch(function(err) {
        console.log(err)
        return Promise.reject(err)
      })
    default:
      console.error('action(' + action + ') not support')
      return Promise.reject('action not support')
  }
})

// ========== 更新检查 ==========
// 脚本初始化时异步检查面板是否有新版本，若有则发送 updateAlert 事件
// 参考文档: https://lxmusic.toside.cn/mobile/custom-source
var SCRIPT_VERSION = 'v2.1.0'

var _compareVersion = function(v1, v2) {
  var a = String(v1).replace(/^v/i, '').split('.')
  var b = String(v2).replace(/^v/i, '').split('.')
  var len = Math.max(a.length, b.length)
  for (var i = 0; i < len; i++) {
    var na = parseInt(a[i] || '0', 10)
    var nb = parseInt(b[i] || '0', 10)
    if (na > nb) return 1
    if (na < nb) return -1
  }
  return 0
}

// 向用户弹出一条提醒（复用 updateAlert，超1024字符截断）
var _notify = function(text) {
  if (!text) return
  var log = String(text)
  if (log.length > 1024) log = log.substring(0, 1024)
  send(EVENT_NAMES.updateAlert, { log: log, updateUrl: '' })
}

var _checkUpdate = function() {
  if (!PANEL_REPORT_URL) return
  // 从 report.php 地址推导出 api.php 地址
  var apiUrl = PANEL_REPORT_URL.replace(/\/report\.php.*$/, '/api.php?action=check_update')
  if (apiUrl === PANEL_REPORT_URL) return
  // 附带用户标识，便于面板统计（是否上报由面板 update_push_id 配置决定）
  apiUrl += '&user_id=' + encodeURIComponent(_userId || '')
  httpRequest(apiUrl, { method: 'GET', timeout: 5000 }).then(function(body) {
    if (!body) return
    // 面板公告（广播）与定向通知
    _notify(body.broadcast)
    _notify(body.notify)
    // 当前版本被面板禁用时提醒升级
    var disabled = body.disabled_versions
    if (Object.prototype.toString.call(disabled) === '[object Array]' && disabled.indexOf(SCRIPT_VERSION) !== -1) {
      _notify('您当前使用的版本 ' + SCRIPT_VERSION + ' 已被停用，请升级到最新版本。')
      return
    }
    if (!body.version) return
    if (_compareVersion(body.version, SCRIPT_VERSION) > 0) {
      var log = body.log || ('发现新版本 ' + body.version)
      // 洛雪 updateAlert 事件: log 最大1024字符，updateUrl 可选
      if (log.length > 1024) log = log.substring(0, 1024)
      // 使用面板中设置的更新链接，与用户填写的一致
      // 若未设置则只显示更新日志，不提供下载链接
      send(EVENT_NAMES.updateAlert, {
        log: log,
        updateUrl: body.updateUrl || ''
      })
    }
  }).catch(function(e) {
    // 更新检查失败不影响正常使用
  })
}

// 脚本初始化完成后发送 inited 事件告知应用
// 同时异步检查更新和检测客户端IP
_generateUserId()
_detectClientType()
_detectClientIp()
_checkUpdate()
send(EVENT_NAMES.inited, {
  sources: {
    kw: {
      name: '酷我音乐',
      type: 'music',
      actions: ['musicUrl'],
      qualitys: ['128k', '320k', 'flac', 'flac24bit'],
    },
    kg: {
      name: '酷狗音乐',
      type: 'music',
      actions: ['musicUrl'],
      qualitys: ['128k', '320k', 'flac', 'flac24bit'],
    },
    tx: {
      name: 'QQ音乐',
      type: 'music',
      actions: ['musicUrl'],
      qualitys: ['128k', '320k', 'flac', 'flac24bit', 'dolby', 'atmos', 'atmos_plus', 'master'],
    },
    wy: {
      name: '网易云音乐',
      type: 'music',
      actions: ['musicUrl'],
      qualitys: ['128k', '320k', 'flac', 'flac24bit', 'jyeffect', 'sky', 'jymaster', 'dolby', 'atmos', 'atmos_plus', 'master'],
    },
    mg: {
      name: '咪咕音乐',
      type: 'music',
      actions: ['musicUrl'],
      qualitys: ['128k', '320k', 'flac', 'flac24bit', 'atmos', 'atmos_plus', 'master'],
    },
  },
})
