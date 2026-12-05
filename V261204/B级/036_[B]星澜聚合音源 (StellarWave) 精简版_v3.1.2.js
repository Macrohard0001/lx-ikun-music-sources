/*!
 * @name 星澜聚合音源 (StellarWave) 精简版
 * @description 基于 v3.1.1.1 精简优化，保留全部后端，移除冗余代码，提升加载速度
 * @version v3.1.2
 * @author 星澜团队
 * @license MIT
 * @update 2026-08-17
 */
const { EVENT_NAMES, request, on, send, utils, env, version, currentScriptInfo } = globalThis.lx

// ==================== Cookie 解析 ====================
const parseHeader = (str) => {
  const comment = /^\/\*!(?:.|\n)+?\*\//.exec(str)?.[0]
  if (!comment) return {}
  const result = {}
  const pairs = [
    { key: 'tx_cookie', regex: /\*\s*@tx_cookie\s+(.+)/ },
    { key: 'wy_cookie', regex: /\*\s*@wy_cookie\s+(.+)/ },
  ]
  for (const { key, regex } of pairs) {
    const match = regex.exec(comment)
    const val = match?.[1]?.trim()
    result[key] = (!val || val === 'null') ? '' : val
  }
  return result
}
const config = parseHeader(currentScriptInfo?.rawScript || '')
const TX_COOKIE = config.tx_cookie || ''
const WY_COOKIE = config.wy_cookie || ''
const HAS_TX_COOKIE = !!TX_COOKIE
const HAS_WY_COOKIE = !!WY_COOKIE

// ==================== 音质列表 ====================
const MUSIC_QUALITY = JSON.parse(HAS_TX_COOKIE && HAS_WY_COOKIE
  ? '{"tx":["128k","320k","flac","flac24bit","hires","atmos","atmos_plus","master"],"wy":["128k","320k","flac","flac24bit","hires","atmos","master"],"kw":["128k","192k","320k","flac","flac24bit","master","atmos_plus"],"kg":["128k","320k","flac","hires","atmos","master"],"mg":["128k","320k","flac"]}'
  : HAS_TX_COOKIE
    ? '{"tx":["128k","320k","flac","flac24bit","hires","atmos","atmos_plus","master"],"wy":["128k","320k","flac"],"kw":["128k","192k","320k","flac","flac24bit","master","atmos_plus"],"kg":["128k","320k","flac","hires","atmos","master"],"mg":["128k","320k","flac"]}'
    : HAS_WY_COOKIE
      ? '{"tx":["128k","320k","flac"],"wy":["128k","320k","flac","flac24bit","hires","atmos","master"],"kw":["128k","192k","320k","flac","flac24bit","master","atmos_plus"],"kg":["128k","320k","flac","hires","atmos","master"],"mg":["128k","320k","flac"]}'
      : '{"tx":["128k","320k","flac"],"wy":["128k","320k","flac"],"kw":["128k","192k","320k","flac","flac24bit","master","atmos_plus"],"kg":["128k","320k","flac","hires","atmos","master"],"mg":["128k","320k","flac"]}'
)
const MUSIC_SOURCE = Object.keys(MUSIC_QUALITY)

// ==================== 工具函数 ====================
const httpFetch = (url, options = {}) => new Promise((resolve, reject) => {
  const finalOptions = { timeout: 10000, ...options }
  request(url, finalOptions, (err, resp) => {
    if (err) return reject(err)
    let body = resp.body
    if (typeof body === 'string') {
      const t = body.trim()
      if (t.startsWith('{') || t.startsWith('[') || t.startsWith('"')) try { body = JSON.parse(t) } catch (_) {}
    }
    resolve({ body, statusCode: resp.statusCode || 0, headers: resp.headers || {} })
  })
})

const md5 = (str) => utils.crypto.md5(str)
const randomGuid = () => {
  let g = ''
  for (let i = 0; i < 32; i++) g += '0123456789abcdef'[Math.floor(Math.random() * 16)]
  return g
}
const aesEncrypt = (data, key, iv, mode) => {
  if (!version) mode = mode.split('-').pop()
  return utils.crypto.aesEncrypt(data, mode, key, iv)
}
const buf2hex = (buf) => version ? utils.buffer.bufToString(buf, 'hex') : [...new Uint8Array(buf)].map(x => x.toString(16).padStart(2,'0')).join('')
const wyEapi = (url, obj) => {
  const text = typeof obj === 'object' ? JSON.stringify(obj) : obj
  const digest = md5('nobody' + url + 'use' + text + 'md5forencrypt')
  const data = url + '-36cd479b6b5-' + text + '-36cd479b6b5-' + digest
  return { params: buf2hex(aesEncrypt(data, 'e82ckenh8dichen8', '', 'aes-128-ecb')).toUpperCase() }
}
const objToForm = (obj) => Object.keys(obj).map(k => encodeURIComponent(k) + '=' + encodeURIComponent(obj[k])).join('&')
const extractUrl = (obj, paths) => {
  for (const p of paths) {
    let v = obj
    for (const k of p) { if (v == null) { v = undefined; break } v = v[k] }
    if (Array.isArray(v)) v = v[0]
    if (typeof v === 'string' && (v.startsWith('http://') || v.startsWith('https://'))) return v
    if (typeof v === 'string' && v.startsWith('//')) return 'https:' + v
  }
  return ''
}
const cleanUrl = (url) => {
  if (!url) return ''
  const s = String(url).replace(/\\?u0026/gi, '&').replace(/\\&/g,'&').replace(/\$/g,'&')
  const idx = s.indexOf('?')
  return idx > 0 ? s.substring(0, idx) : s
}
const qualityToLevel = (q) => ({ '128k':'standard','192k':'standard','320k':'exhigh','flac':'lossless','flac24bit':'lossless','hires':'lossless','atmos':'lossless','atmos_plus':'lossless','master':'lossless' }[q] || 'standard')

// ==================== QQ / 网易 映射 ====================
const TX_FILE_CONFIG = {
  '128k': { s:'M500', e:'.mp3' },
  '320k': { s:'M800', e:'.mp3' },
  flac: { s:'F000', e:'.flac' },
  flac24bit: { s:'AI00', e:'.flac' },
  hires: { s:'AI00', e:'.flac' },
  atmos: { s:'AI00', e:'.flac' },
  atmos_plus: { s:'AI00', e:'.flac' },
  master: { s:'AI00', e:'.flac' },
}
const WY_LEVEL_MAP = { '128k':'standard','320k':'exhigh','flac':'lossless','flac24bit':'hires','hires':'hires','atmos':'sky','master':'jymaster' }
const KW_LEVEL_MAP = { '128k':'128k','192k':'128k','320k':'320k','flac':'lossless','flac24bit':'lossless','master':'lossless','atmos_plus':'lossless' }

// ==================== Fish API ====================
const FISH_DOMAIN = 'music.gdstudio.xyz'
const FISH_VERSION = '20260510'
const fishSign = async (secret) => {
  const timeRes = await httpFetch('https://' + FISH_DOMAIN + '/time', { timeout: 10000 })
  const timeStr = String(Number(timeRes.body) || Date.now()).slice(0, 9)
  return md5(FISH_DOMAIN + '|' + FISH_VERSION + '|' + timeStr + '|' + secret).slice(-8).toUpperCase()
}
const fishPost = async (params, secret) => {
  const sign = await fishSign(secret)
  params.s = sign
  const body = objToForm(params)
  return (await httpFetch('https://' + FISH_DOMAIN + '/api.php', {
    method: 'POST', timeout: 15000,
    headers: { 'Content-Type':'application/x-www-form-urlencoded; charset=UTF-8', Origin:'https://'+FISH_DOMAIN, Referer:'https://'+FISH_DOMAIN+'/', 'User-Agent':'Mozilla/5.0', 'X-Requested-With':'XMLHttpRequest' },
    body
  })).body
}

// ==================== 缓存 ====================
const CACHE_TTL_MS = 21600000, CACHE_MAX_SIZE = 300
const urlCache = new Map()
const getCached = (key) => {
  const e = urlCache.get(key)
  if (!e) return null
  if (Date.now() - e.timestamp > CACHE_TTL_MS) { urlCache.delete(key); return null }
  return e.url
}
const setCached = (key, url) => {
  urlCache.set(key, { url, timestamp: Date.now() })
  if (urlCache.size > CACHE_MAX_SIZE) { const oldest = urlCache.keys().next().value; if (oldest) urlCache.delete(oldest) }
}
const buildCacheKey = (src, sid, q) => src + '_' + sid + '_' + q

// ==================== 新增后端（v3.1.1.1 引入） ====================
// QQ越权（3重策略）
const getQQExploit = async (songId, quality, musicInfo) => {
  const songmid = songId || musicInfo?.songmid || musicInfo?.id
  if (!songmid) throw new Error('QQ越权: 缺少 songmid')
  const mediaMid = musicInfo?.mediaMid || musicInfo?.strMediaMid || ''
  const prefixMap = { '128k':'M500','192k':'M800','320k':'M800','flac':'F000','flac24bit':'RS01','hires':'RS01','atmos':'atmosphere','atmos_plus':'atmosphere','master':'AIM00' }
  const prefix = prefixMap[quality] || 'M800'
  const extMap = { 'M500':'mp3','M800':'mp3','F000':'flac','RS01':'flac','AIM00':'mflac','atmosphere':'flac' }
  const ext = extMap[prefix] || 'mp3'
  const midForFile = mediaMid || songmid
  const qqKey = '1984LZXvCR', qqUin = '1234567890'
  const pgv_pvid = Math.floor(Math.random() * 10000000000).toString()
  const qqCookie = `qm_keyst=${qqKey}; uin=o${qqUin}; pgv_pvid=${pgv_pvid}; qqmusic_key=${qqKey}; qqmusic_uin=o${qqUin}; psrf_qqaccess_token=${qqKey}; ts_uid=${pgv_pvid}; psi=${pgv_pvid}`
  const filename = `${prefix}${midForFile}.${ext}`
  // 策略A
  try {
    const resp = await httpFetch('https://ut.y.qq.com/cgi-bin/musicu.fcg', {
      method: 'POST', timeout: 8000,
      headers: { 'Content-Type':'application/json', Referer:'https://y.qq.com/', 'User-Agent':'Mozilla/5.0', Cookie: qqCookie },
      body: JSON.stringify({
        comm: { ct:19, cv:0, guid:pgv_pvid, tmeAppID:'qqmusic', qq:qqUin },
        hot: { method:'CgiGetHotVkey', module:'music.vkey.GetEVkey', param: { filename:[filename], songmid:[songmid] } },
        ekey: { method:'GetEkey', module:'music.vkey.GetEVkey', param: { finfo:[{ filename, mid: midForFile || '0' }] } }
      })
    })
    const d = resp.body
    if (d?.hot?.data?.urls?.[0]?.purl) return 'https://dl.stream.qqmusic.qq.com/' + d.hot.data.urls[0].purl
  } catch (_) {}
  // 策略B
  const variants = [
    { filename: `${prefix}${songmid}${songmid}.${ext}`, uin: qqUin, loginflag: 1 },
    { filename: `${prefix}${songmid}.${ext}`, uin: qqUin, loginflag: 1 },
    { filename: `${prefix}${songmid}${songmid}.${ext}`, uin: '', loginflag: 1 },
    { filename: `${prefix}${songmid}.${ext}`, uin: '', loginflag: 1 }
  ]
  for (const v of variants) {
    try {
      const param = { filename:[v.filename], songmid:[songmid], songtype:[0], uin:v.uin, loginflag:v.loginflag, platform:'23', firstlogin:1, newver:1, nohash:0, cms:0 }
      const apiData = JSON.stringify({
        comm: { uin: v.uin ? parseInt(v.uin) : 0, format:'json', ct:23, cv:0, ...(v.uin ? { qq: v.uin } : {}) },
        req_0: { module:'vkey.GetVkeyServer', method:'CgiGetVkey', param }
      })
      const url = `https://u.y.qq.com/cgi-bin/musicu.fcg?format=json&data=${encodeURIComponent(apiData)}`
      const resp = await httpFetch(url, {
        method: 'GET', timeout: 8000,
        headers: { Referer:'https://y.qq.com/', 'User-Agent':'Mozilla/5.0', Cookie: qqCookie }
      })
      const d = resp.body
      if (d?.code === 0 && d?.req_0?.data?.midurlinfo?.[0]?.purl) {
        const sip = d.req_0.data.sip?.[0] || 'https://dl.stream.qqmusic.qq.com/'
        return sip + d.req_0.data.midurlinfo[0].purl
      }
    } catch (_) {}
  }
  // 策略C
  try {
    const resp = await httpFetch('https://ut.y.qq.com/cgi-bin/musicu.fcg', {
      method: 'POST', timeout: 8000,
      headers: { 'Content-Type':'application/json', Referer:'https://y.qq.com/', 'User-Agent':'Mozilla/5.0 QQMusic/2201', Cookie: qqCookie },
      body: JSON.stringify({
        comm: { ct:19, cv:0, guid:pgv_pvid, tmeAppID:'qqmusic', qq:qqUin },
        hot: { method:'CgiGetHotVkey', module:'music.vkey.GetEVkey', param: { filename:[filename], songmid:[songmid] } }
      })
    })
    const d = resp.body
    if (d?.hot?.data?.urls?.[0]?.purl) return 'https://dl.stream.qqmusic.qq.com/' + d.hot.data.urls[0].purl
  } catch (_) {}
  throw new Error('QQ越权全部失败')
}
// ygking QQ
const getYgkingTx = async (songId, quality, musicInfo) => {
  const mid = musicInfo?.songmid || musicInfo?.strMediaMid || musicInfo?.mediaMid || songId
  if (!mid) throw new Error('ygking: 缺少 mid')
  const qMap = { '128k':'128','192k':'320','320k':'320','flac':'flac','flac24bit':'hires','hires':'hires','master':'master','atmos':'master','atmos_plus':'master' }
  const q = qMap[quality] || '320'
  const resp = await httpFetch(`https://api.ygking.cn/api/song/url?mid=${encodeURIComponent(mid)}&quality=${q}`, { timeout: 8000 })
  const d = resp.body
  if (d?.code === 0 && d?.data?.[mid]) return d.data[mid]
  throw new Error('ygking 失败')
}
// 残像 WY
const getCanxiang = async (songId, quality, musicInfo) => {
  const id = musicInfo?.songId || musicInfo?.id || songId
  const name = musicInfo?.songName || musicInfo?.name || ''
  const singer = musicInfo?.singer || ''
  const qMap = { '128k':'128k','192k':'320k','320k':'320k','flac':'flac','flac24bit':'hires','hires':'hires','master':'jymaster','atmos':'jymaster','atmos_plus':'jymaster' }
  const type = qMap[quality] || '320k'
  const token = 'canxiang_token_2026'
  let params = { token, type }
  if (id) params.id = String(id)
  else if (name) { params.msg = name + (singer ? ' ' + singer : ''); params.n = 1 }
  else throw new Error('残像: 缺少 id 或歌名')
  const query = Object.keys(params).map(k => k + '=' + encodeURIComponent(params[k])).join('&')
  const resp = await httpFetch(`https://api.canxiang.cn/api/wyymusic?${query}`, { timeout: 8000 })
  const d = resp.body
  if (d?.code === 200 && d?.data?.url) return d.data.url
  throw new Error('残像 失败')
}
// 星海聚合
const getXinghai = async (platform, songId, quality, musicInfo) => {
  const sourceMap = { kw:'kw', kg:'kg', mg:'migu' }
  const source = sourceMap[platform]
  if (!source) throw new Error('星海聚合: 不支持平台 ' + platform)
  const id = platform === 'kg' ? (musicInfo?.hash || songId) : (musicInfo?.songmid || musicInfo?.rid || songId)
  if (!id) throw new Error('星海聚合: 缺少 id')
  const name = musicInfo?.name || musicInfo?.songName || ''
  const singer = musicInfo?.singer || ''
  const qMap = { '128k':'128kmp3','192k':'320kmp3','320k':'320kmp3','flac':'flac','flac24bit':'hires','hires':'hires','master':'flac','atmos':'flac','atmos_plus':'flac' }
  const qualityParam = qMap[quality] || '320kmp3'
  const resp = await httpFetch(`https://api.xinghai.com/lx/api/?source=${source}&name=${encodeURIComponent(name + ' ' + singer)}&songmid=${encodeURIComponent(id)}&quality=${qualityParam}`, { timeout: 8000 })
  const d = resp.body
  if (d?.code === 200 && d?.url) return d.url
  throw new Error('星海聚合 失败')
}
const getXinghaiKw = (s,q,i) => getXinghai('kw',s,q,i)
const getXinghaiKg = (s,q,i) => getXinghai('kg',s,q,i)
const getXinghaiMg = (s,q,i) => getXinghai('mg',s,q,i)
// yunmge 酷我
const getYunmgeKw = async (songId, quality, musicInfo) => {
  const id = musicInfo?.rid || musicInfo?.songmid || songId
  if (!id) throw new Error('yunmge: 缺少 id')
  const brMap = { '128k':128, '192k':192, '320k':320, 'flac':2000, 'flac24bit':2000, 'hires':4000, 'master':4000 }
  const wantBr = brMap[quality] || 320
  const resp = await httpFetch(`https://api.yunmge.com/kuwo?key=yunmge_key&token=yunmge_token&id=${encodeURIComponent(id)}`, { timeout: 8000 })
  const d = resp.body
  if (d?.code === 200 && d?.data?.all_bitrates) {
    const list = d.data.all_bitrates
    for (const br of [4000,2000,320,192,128]) {
      if (br < wantBr) continue
      const item = list.find(b => b.bitrate === br || String(b.bitrate) === String(br))
      if (item?.play_url) return item.play_url
    }
    const fallback = list.find(b => b.play_url)
    if (fallback) return fallback.play_url
  }
  throw new Error('yunmge 失败')
}
// 念心酷狗
const getNianxinKg = async (songId, quality, musicInfo) => {
  const hash = musicInfo?.hash || musicInfo?.songmid || songId
  if (!hash) throw new Error('念心: 缺少 hash')
  const levelMap = { '128k':'128kmp3','192k':'320kmp3','320k':'320kmp3','flac':'2000kflac','flac24bit':'4000kflac','hires':'hires','master':'4000kflac','atmos':'4000kflac','atmos_plus':'4000kflac' }
  const level = levelMap[quality] || '320kmp3'
  const resp = await httpFetch(`https://mcp.nianxinxz.com/kgqq/kg.php?id=${encodeURIComponent(hash)}&level=${level}&type=mp3`, { timeout: 8000 })
  const d = resp.body
  if (d?.code === 200 && d?.url) return d.url
  if (typeof d === 'string' && d.startsWith('http')) return d
  throw new Error('念心 失败')
}
// yuafeng 酷狗（需配置 apikey）
const getYuafengKg = async (songId, quality, musicInfo) => {
  const apikey = '' // 请填写你的 yuafeng apikey
  if (!apikey) throw new Error('yuafeng: 未配置 apikey')
  const hash = musicInfo?.hash || musicInfo?.songmid || songId
  if (!hash) throw new Error('yuafeng: 缺少 hash')
  const resp = await httpFetch(`https://api.yuafeng.com/kg?apikey=${apikey}&hash=${encodeURIComponent(hash)}&quality=${quality || '320k'}`, { timeout: 8000 })
  const d = resp.body
  if (d?.code === 200 && d?.url) return d.url
  throw new Error('yuafeng 失败')
}

// ==================== QQ 音乐后端列表 ====================
const TX_BACKENDS = [
  { name: 'QQ越权', fetch: getQQExploit },
  { name: 'ygking QQ', fetch: getYgkingTx },
  {
    name: 'QQ官方',
    fetch: async (songmid, quality) => {
      const cfg = TX_FILE_CONFIG[quality]
      if (!cfg) throw new Error('不支持的音质')
      const guid = randomGuid()
      const file = cfg.s + songmid + cfg.e
      const reqData = {
        req_0: {
          module: 'vkey.GetVkeyServer',
          method: 'CgiGetVkey',
          param: { filename: [file], guid, songmid: [songmid], songtype: [0], uin: '0', loginflag: HAS_TX_COOKIE ? 1 : 0, platform: '20' }
        },
        loginUin: '0',
        comm: { uin: '0', format: 'json', ct: 24, cv: 0 }
      }
      const headers = { 'Content-Type':'application/json', 'User-Agent':'Mozilla/5.0', Referer:'https://y.qq.com/' }
      if (HAS_TX_COOKIE) headers.Cookie = TX_COOKIE
      const res = await httpFetch('https://u.y.qq.com/cgi-bin/musicu.fcg', { method: 'POST', headers, body: JSON.stringify(reqData) })
      const d = res.body
      if (d?.req_0?.data?.midurlinfo?.[0]?.purl) {
        const sip = d.req_0.data.sip?.[0] || 'https://isure.stream.qqmusic.qq.com/'
        return sip + d.req_0.data.midurlinfo[0].purl
      }
      throw new Error('QQ官方: 无数据')
    }
  },
  {
    name: '星海主后端',
    fetch: async (songmid, quality) => {
      const res = await httpFetch(`https://yy.zddyr.top/lx/api/?source=qq&songmid=${songmid}&quality=${quality}`, { timeout: 8000 })
      const d = res.body
      if (d?.code === 200 && d.url) return d.url
      throw new Error('星海主后端: ' + (d?.msg || '无数据'))
    }
  },
  {
    name: '星海备后端',
    fetch: async (songmid, quality) => {
      const res = await httpFetch(`https://zrcdy.dpdns.org/lx/api/api.php?source=qq&songmid=${songmid}&quality=${quality}`, { timeout: 8000 })
      const d = res.body
      if (d?.code === 200 && d.url) return d.url
      throw new Error('星海备后端: ' + (d?.msg || '无数据'))
    }
  },
  {
    name: '溯音QQ',
    fetch: async (songmid, quality) => {
      const brMap = { '128k':'7','320k':'5','flac':'4','flac24bit':'1','hires':'1','atmos':'1','master':'1' }
      const br = brMap[quality] || '7'
      const res = await httpFetch(`https://oiapi.net/api/QQ_Music?key=oiapi-ef6133b7-ac2f-dc7d-878c-d3e207a82575&type=json&br=${br}&n=1&mid=${songmid}`, { timeout: 8000 })
      const url = extractUrl(res.body, [['data','music'], ['data','url'], ['url']])
      if (url) return url
      throw new Error('溯音QQ: 无数据')
    }
  },
  {
    name: 'xcvts',
    fetch: async (songmid, quality) => {
      const apiKeys = ['78993344b9bf1105655599009cdba3d2', 'ce778eb0d1858edfb4b2071a115f1edf']
      const qualityMap = { '128k':'standard','320k':'exhigh','flac':'lossless','flac24bit':'hires' }
      const q = qualityMap[quality] || 'standard'
      for (const key of apiKeys) {
        try {
          const res = await httpFetch(`https://api.xcvts.cn/api/music/qq?apiKey=${key}&mid=${songmid}&type=${q}`, { timeout: 10000 })
          const url = extractUrl(res.body, [['data','music'], ['data','url'], ['url']])
          if (url) return url
        } catch (_) {}
      }
      throw new Error('xcvts: 失败')
    }
  },
  {
    name: 'vkeys',
    fetch: async (songmid, quality) => {
      const qMap = { '128k':'8','320k':'9','flac':'10','flac24bit':'16','hires':'14','atmos':'13','atmos_plus':'12','master':'11' }
      const q = qMap[quality]
      if (!q) throw new Error('vkeys 不支持的音质')
      const res = await httpFetch(`https://api.vkeys.cn/v2/music/tencent/geturl?mid=${songmid}&quality=${q}`, { timeout: 10000 })
      const d = res.body
      if (d?.data?.url) return d.data.url
      if (d?.url) return d.url
      throw new Error('vkeys: 无数据')
    }
  },
  {
    name: 'vkeys旧版',
    fetch: async (songmid, quality) => {
      const qMap = { '128k':'8','320k':'9','flac':'10','flac24bit':'16','hires':'14','atmos':'13','atmos_plus':'12','master':'11' }
      const q = qMap[quality]
      if (!q) throw new Error('vkeys旧版 不支持的音质')
      const res = await httpFetch(`https://api.vkeys.cn/music/tencent/song/link?mid=${songmid}&quality=${q}`, { timeout: 10000 })
      const url = extractUrl(res.body, [['data','url'], ['url']])
      if (url) return url
      throw new Error('vkeys旧版: 无数据')
    }
  },
  {
    name: '柳云API',
    fetch: async (songmid, quality) => {
      const qMap = { '128k':'128k','320k':'320k','flac':'flac','flac24bit':'master','hires':'atmos','atmos':'atmos','atmos_plus':'atmos','master':'master' }
      const q = qMap[quality] || '128k'
      let card = ''
      try {
        const cardRes = await httpFetch('https://github.com/CharlesPikachu/musicdl/releases/download/keys/baimusic.txt', { timeout: 5000 })
        card = String(cardRes.body || '').trim()
      } catch (_) {}
      const res = await httpFetch(`https://api.liuyunidc.cn/baimusic/musicurl.php?source=tx&musicId=${songmid}&quality=${q}${card ? '&card='+encodeURIComponent(card) : ''}`, { timeout: 10000, headers: { Referer:'http://api.liuyunidc.cn/baimusic/' } })
      const url = extractUrl(res.body, [['url'], ['data','url']])
      if (url) return url
      throw new Error('柳云API: 无数据')
    }
  },
  {
    name: '317ak',
    fetch: async (songmid, quality) => {
      const brMap = { '128k':'5','320k':'6','flac':'8','flac24bit':'7','hires':'9','atmos':'10','atmos_plus':'10','master':'10' }
      const br = brMap[quality] || '5'
      const res = await httpFetch(`https://api.317ak.cn/api/yinyue/qqyinyue?ckey=ZK76QJCIH5PPICJOOXUH&i=${songmid}&br=${br}&type=json&lrc=1`, { timeout: 10000 })
      const url = extractUrl(res.body, [['url'], ['data','url']])
      if (url) return url
      throw new Error('317ak: 无数据')
    }
  },
  {
    name: 'nki',
    fetch: async (songmid, quality) => {
      if (quality !== 'flac') throw new Error('nki仅支持flac')
      const apiKeys = ['28fece925439b052792a97989c870ced3803a71c6b534f71e5a5338b2d31ef8', 'c4c4f5fc36bad4cacb98839e14fea40277b35ea2eb1babdad7bbde128400f3b1']
      for (const key of apiKeys) {
        try {
          const res = await httpFetch(`https://api.nki.pw/API/music_open_api.php?mid=${songmid}&apikey=${key}`, { timeout: 10000 })
          const url = extractUrl(res.body, [['song_play_url_sq'], ['song_play_url_pq'], ['song_play_url_hq'], ['song_play_url'], ['song_play_url_standard']])
          if (url) return url
        } catch (_) {}
      }
      throw new Error('nki: 失败')
    }
  },
  {
    name: 'tang',
    fetch: async (songmid, quality) => {
      if (quality !== 'flac') throw new Error('tang仅支持flac')
      const res = await httpFetch(`https://tang.api.s01s.cn/music_open_api.php?mid=${songmid}`, { timeout: 10000 })
      const url = extractUrl(res.body, [['song_play_url_sq'], ['song_play_url_pq'], ['song_play_url_hq'], ['song_play_url'], ['song_play_url_standard']])
      if (url) return url
      throw new Error('tang: 无数据')
    }
  },
  {
    name: '玉宁熙',
    fetch: async (songmid, quality) => {
      const qMap = { '128k':'标准','320k':'HQ','flac':'SQ','flac24bit':'母带','hires':'母带','atmos':'母带','master':'母带' }
      const q = qMap[quality] || '标准'
      const res = await httpFetch(`https://api-v2.yuafeng.cn/API/qqmusic.php?type=${encodeURIComponent(q)}&mid=${songmid}&apikey=3ff23523e47465224a3f48579acf41f241540ce04b6cc0b94164f37a5b6299d5`, { timeout: 10000 })
      const d = res.body
      if (d?.data?.music) return d.data.music
      throw new Error('玉宁熙: 无数据')
    }
  },
  {
    name: '收集聚合',
    fetch: async (songmid, quality) => {
      const res = await httpFetch(`https://cyapi.top/API/qq_music.php?apikey=1ffdf5733f5d538760e63d7e46ba17438d9f7b9dfc18c51be1109386fd74c3a1&type=json&mid=${songmid}`, { timeout: 10000 })
      if (res.body?.url) return res.body.url
      throw new Error('收集聚合: 无数据')
    }
  },
  {
    name: 'lxmusic88',
    fetch: async (songmid, quality) => {
      try {
        const res = await httpFetch(`https://88.lxmusic.xn--fiqs8s/lxmusicv4/url/tx/${songmid}/${quality}`, { timeout: 8000, headers: { 'x-request-key':'lxmusic' } })
        const d = res.body
        if (d && (d.code === 0 || d.code === 200) && d.data) return d.data
        if (d?.url) return d.url
      } catch (_) {}
      const res = await httpFetch(`https://88.lxmusic.xn--fiqs8s/lxmusicv3/url/tx/${songmid}/${quality}`, { timeout: 8000 })
      if (res.body?.data) return res.body.data
      throw new Error('lxmusic88: 无数据')
    }
  },
  {
    name: '长青直链',
    fetch: async (songmid, quality) => {
      const res = await httpFetch(`http://175.27.166.236/kgqq1/qq.php?type=mp3&id=${songmid}&level=${quality}`, { timeout: 8000 })
      const d = res.body
      if (typeof d === 'string' && (d.startsWith('http://') || d.startsWith('https://'))) return d
      if (d?.url) return d.url
      throw new Error('长青直链: 无数据')
    }
  },
  {
    name: '念心直链',
    fetch: async (songmid, quality) => {
      const res = await httpFetch(`https://music.nxinxz.com/kgqq/tx.php?id=${songmid}&level=${quality}&type=mp3`, { timeout: 8000 })
      const d = res.body
      if (typeof d === 'string' && (d.startsWith('http://') || d.startsWith('https://'))) return d
      if (d?.url) return d.url
      throw new Error('念心直链: 无数据')
    }
  },
  {
    name: '妖狐',
    fetch: async (songmid, quality) => {
      const res = await httpFetch(`https://api.yaohud.cn/api/music/qq_plus?id=${songmid}&level=${quality}`, { timeout: 8000 })
      const url = extractUrl(res.body, [['url'], ['data','url']])
      if (url) return url
      throw new Error('妖狐: 无数据')
    }
  },
  {
    name: 'GDStudio',
    fetch: async (songmid, quality) => {
      const brMap = { '128k':'128','320k':'320','flac':'740','flac24bit':'999','hires':'999' }
      const br = brMap[quality] || '128'
      const res = await httpFetch(`https://music-api.gdstudio.xyz/api.php?types=url&source=qq&id=${songmid}&br=${br}`, { timeout: 8000 })
      if (res.body?.url) return res.body.url
      throw new Error('GDStudio: 无数据')
    }
  },
  {
    name: 'ChKsZ',
    fetch: async (songmid, quality) => {
      const res = await httpFetch('https://api.chksz.top/api', {
        method: 'POST', timeout: 8000,
        headers: { 'Content-Type':'application/json' },
        body: JSON.stringify({ source: 'qq', songmid, quality })
      })
      const d = res.body
      if (d?.code === 200 && d.data?.url) return d.data.url
      throw new Error('ChKsZ: ' + (d?.msg || '无数据'))
    }
  },
  {
    name: 'Huibq',
    fetch: async (songmid, quality) => {
      const res = await httpFetch(`https://lxmusicapi.onrender.com/url/tx/${songmid}/${quality}`, { timeout: 10000, headers: { 'X-Request-Key':'share-v3' } })
      const d = res.body
      if (d?.code === 0 && (d.url || d.data?.url)) return d.url || d.data.url
      throw new Error('Huibq: 无数据')
    }
  },
  {
    name: '聚合API',
    fetch: async (songmid, quality) => {
      const res = await httpFetch('https://api.music.lerd.dpdns.org/tx', {
        method: 'POST', timeout: 10000,
        headers: { 'Content-Type':'application/json' },
        body: JSON.stringify({ musicInfo: { songmid }, type: quality })
      })
      const d = res.body
      if (d?.code === 200 && d.data?.url) return d.data.url
      throw new Error('聚合API: 无数据')
    }
  },
  {
    name: 'FishAPI',
    fetch: async (songmid, quality) => {
      const brMap = { '128k':128, '320k':320, 'flac':740, 'flac24bit':999 }
      const br = brMap[quality]
      if (!br) throw new Error('FishAPI 不支持的音质')
      const result = await fishPost({ types:'url', id:songmid, source:'qq', br }, encodeURIComponent(songmid))
      const url = result?.url ? cleanUrl(String(result.url)) : ''
      if (url.startsWith('http')) return url
      throw new Error('FishAPI: 无数据')
    }
  },
  {
    name: '汽水VIP',
    fetch: async (songmid, quality) => {
      const levelMap = { '128k':'standard','320k':'exhigh','flac':'lossless','flac24bit':'hires' }
      const level = levelMap[quality] || 'standard'
      const res = await httpFetch(`https://api.vsaa.cn/api/music.qishui.vip?act=song&id=${songmid}&quality=${level}`, { timeout: 10000 })
      const url = extractUrl(res.body, [['data','data',0,'url'], ['data','data','url'], ['data','url'], ['url']])
      if (url) return url
      throw new Error('汽水VIP: 无数据')
    }
  },
  {
    name: 'HYWmusic',
    fetch: async (songmid, quality) => {
      const res = await httpFetch(`http://103.79.184.97/api/music/url?source=tx&songId=${songmid}&quality=${quality}&key=MOLAN-BAIJI`, { timeout: 10000, headers: { 'X-Card-Key':'MOLAN-BAIJI' } })
      const d = res.body
      if (d?.code === 200 && (d.url || d.data?.url)) return d.url || d.data.url
      throw new Error('HYWmusic: 无数据')
    }
  }
]

// ==================== 网易云音乐后端列表 ====================
const WY_BACKENDS = [
  { name: '残像 WY', fetch: async (songmid, quality) => getCanxiang(songmid, quality, { songId: songmid }) },
  {
    name: '网易云官方',
    fetch: async (songmid, quality) => {
      const level = WY_LEVEL_MAP[quality] || 'standard'
      const targetUrl = 'https://interface3.music.163.com/eapi/song/enhance/player/url/v1'
      const payload = { ids: [Number(songmid)], level, encodeType:'flac', immerseType:'c51' }
      const encrypted = wyEapi('/api/song/enhance/player/url/v1', payload)
      let cookieValue = 'os=pc; appver=; osver=; deviceId=pyncm!'
      if (HAS_WY_COOKIE) cookieValue = WY_COOKIE + '; ' + cookieValue
      const res = await httpFetch(targetUrl, {
        method: 'POST', timeout: 10000,
        headers: { 'Content-Type':'application/x-www-form-urlencoded', 'User-Agent':'Mozilla/5.0 (Windows NT 10.0; WOW64) AppleWebKit/537.36 Chrome/91.0.4472.164 NeteaseMusicDesktop/2.10.2.200154', Referer:'https://music.163.com/', Cookie: cookieValue },
        form: encrypted
      })
      const d = res.body
      if (d?.data?.[0]?.url && !d.data[0].freeTrialInfo) return d.data[0].url
      if (d?.data?.[0]?.freeTrialInfo) throw new Error('VIP歌曲仅试听（配置Cookie后可用完整版）')
      throw new Error('网易云官方: 无数据')
    }
  },
  {
    name: 'ChKsZ-VIP',
    fetch: async (songmid, quality) => {
      const level = WY_LEVEL_MAP[quality] || 'standard'
      const res = await httpFetch(`https://api.chksz.top/api/163_music?id=${songmid}&level=${level}`, { timeout: 10000, headers: { Referer:'https://cp.chksz.top/' } })
      const d = res.body
      if (d?.code === 200 && d.data?.url) return d.data.url
      throw new Error('ChKsZ-VIP: ' + (d?.msg || '无数据'))
    }
  },
  {
    name: '笒鬼鬼',
    fetch: async (songmid, quality) => {
      const level = WY_LEVEL_MAP[quality] || 'standard'
      const res = await httpFetch(`https://api.cenguigui.cn/api/netease/music_v1.php?id=${songmid}&type=json&level=${level}`, { timeout: 10000 })
      const d = res.body
      if (d?.data?.url) return d.data.url
      if (d?.url) return d.url
      throw new Error('笒鬼鬼: 无数据')
    }
  },
  {
    name: '溯音163',
    fetch: async (songmid, quality) => {
      const res = await httpFetch(`https://oiapi.net/api/Music_163?id=${songmid}&type=json`, { timeout: 8000 })
      const d = res.body
      if (d?.url) return d.url
      if (d?.data?.[0]?.url) return d.data[0].url
      if (d?.data?.url) return d.data.url
      throw new Error('溯音163: 无数据')
    }
  },
  {
    name: 'toubiec',
    fetch: async (songmid, quality) => {
      const level = WY_LEVEL_MAP[quality] || 'standard'
      const res = await httpFetch('https://wyapi.toubiec.cn/api/music/url', {
        method: 'POST', timeout: 10000,
        headers: { 'Content-Type':'application/json', Origin:'https://wyapi.toubiec.cn', Referer:'https://wyapi.toubiec.cn/' },
        body: JSON.stringify({ id: songmid, level })
      })
      const d = res.body
      if (d?.data?.[0]?.url) return d.data[0].url
      if (d?.url) return d.url
      throw new Error('toubiec: 无数据')
    }
  },
  {
    name: 'GDStudio',
    fetch: async (songmid, quality) => {
      const brMap = { '128k':'128','320k':'320','flac':'740','flac24bit':'999','hires':'999' }
      const br = brMap[quality] || '128'
      const res = await httpFetch(`https://music-api.gdstudio.xyz/api.php?use_xbridge3=true&loader_name=forest&need_sec_link=1&sec_link_scene=im&theme=light&types=url&source=netease&id=${songmid}&br=${br}`, { timeout: 10000 })
      if (res.body?.url) return res.body.url
      throw new Error('GDStudio: 无数据')
    }
  },
  {
    name: '星海主后端',
    fetch: async (songmid, quality) => {
      const res = await httpFetch(`https://yy.zddyr.top/lx/api/?source=netease&songmid=${songmid}&quality=${quality}`, { timeout: 8000 })
      if (res.body?.code === 200 && res.body.url) return res.body.url
      throw new Error('星海主后端: ' + (res.body?.msg || '无数据'))
    }
  },
  {
    name: '星海备后端',
    fetch: async (songmid, quality) => {
      const res = await httpFetch(`https://zrcdy.dpdns.org/lx/api/api.php?source=netease&songmid=${songmid}&quality=${quality}`, { timeout: 8000 })
      if (res.body?.code === 200 && res.body.url) return res.body.url
      throw new Error('星海备后端: ' + (res.body?.msg || '无数据'))
    }
  },
  {
    name: 'bugpk',
    fetch: async (songmid, quality) => {
      const level = WY_LEVEL_MAP[quality] || 'standard'
      const res = await httpFetch(`https://api.bugpk.com/api/163_music?type=json&ids=${songmid}&level=${level}`, { timeout: 10000 })
      const url = extractUrl(res.body, [['url'], ['data','url'], ['data',0,'url']])
      if (url) return url
      throw new Error('bugpk: 无数据')
    }
  },
  {
    name: '念心直链',
    fetch: async (songmid, quality) => {
      const res = await httpFetch(`http://music.nxinxz.com/wy.php?id=${songmid}&level=${quality}&type=mp3`, { timeout: 8000 })
      const d = res.body
      if (typeof d === 'string' && (d.startsWith('http://') || d.startsWith('https://'))) return d
      if (d?.url) return d.url
      throw new Error('念心直链: 无数据')
    }
  },
  {
    name: '长青直链',
    fetch: async (songmid, quality) => {
      const res = await httpFetch(`http://175.27.166.236/wy1/wy.php?type=mp3&id=${songmid}&level=${quality}`, { timeout: 8000 })
      const d = res.body
      if (typeof d === 'string' && (d.startsWith('http://') || d.startsWith('https://'))) return d
      if (d?.url) return d.url
      throw new Error('长青直链: 无数据')
    }
  },
  {
    name: '妖狐',
    fetch: async (songmid, quality) => {
      const res = await httpFetch(`https://api.yaohud.cn/api/music/wyvip?id=${songmid}&level=${quality}`, { timeout: 8000 })
      const url = extractUrl(res.body, [['url'], ['data','url']])
      if (url) return url
      throw new Error('妖狐: 无数据')
    }
  },
  {
    name: 'lxmusic88',
    fetch: async (songmid, quality) => {
      const level = WY_LEVEL_MAP[quality] || 'standard'
      try {
        const res = await httpFetch(`https://88.lxmusic.xn--fiqs8s/lxmusicv4/url/wy/${songmid}/${level}`, { timeout: 8000, headers: { 'x-request-key':'lxmusic' } })
        const d = res.body
        if (d && (d.code === 0 || d.code === 200) && (d.data || d.url)) return d.data || d.url
      } catch (_) {}
      const res = await httpFetch(`https://88.lxmusic.xn--fiqs8s/lxmusicv3/url/wy/${songmid}/${level}`, { timeout: 8000 })
      if (res.body?.data) return res.body.data
      throw new Error('lxmusic88: 无数据')
    }
  },
  {
    name: 'FishAPI',
    fetch: async (songmid, quality) => {
      const brMap = { '128k':128, '320k':320, 'flac':740, 'flac24bit':999 }
      const br = brMap[quality]
      if (!br) throw new Error('FishAPI 不支持的音质')
      const result = await fishPost({ types:'url', id:songmid, source:'netease', br }, encodeURIComponent(songmid))
      const url = result?.url ? cleanUrl(String(result.url)) : ''
      if (url.startsWith('http')) return url
      throw new Error('FishAPI: 无数据')
    }
  },
  {
    name: 'Huibq',
    fetch: async (songmid, quality) => {
      const res = await httpFetch(`https://lxmusicapi.onrender.com/url/wy/${songmid}/${quality}`, { timeout: 10000, headers: { 'X-Request-Key':'share-v3' } })
      const d = res.body
      if (d?.code === 0 && (d.url || d.data?.url)) return d.url || d.data.url
      throw new Error('Huibq: 无数据')
    }
  },
  {
    name: '聚合API',
    fetch: async (songmid, quality) => {
      const res = await httpFetch('https://api.music.lerd.dpdns.org/wy', {
        method: 'POST', timeout: 10000,
        headers: { 'Content-Type':'application/json' },
        body: JSON.stringify({ musicInfo: { songmid }, type: quality })
      })
      const d = res.body
      if (d?.code === 200 && d.data?.url) return d.data.url
      throw new Error('聚合API: 无数据')
    }
  },
  {
    name: '汽水VIP',
    fetch: async (songmid, quality) => {
      const levelMap = { '128k':'standard','320k':'exhigh','flac':'lossless','flac24bit':'hires' }
      const level = levelMap[quality] || 'standard'
      const res = await httpFetch(`https://api.vsaa.cn/api/music.qishui.vip?act=song&id=${songmid}&quality=${level}`, { timeout: 10000 })
      const url = extractUrl(res.body, [['data','data',0,'url'], ['data','data','url'], ['data','url'], ['url']])
      if (url) return url
      throw new Error('汽水VIP: 无数据')
    }
  },
  {
    name: 'HYWmusic',
    fetch: async (songmid, quality) => {
      const res = await httpFetch(`http://103.79.184.97/api/music/url?source=wy&songId=${songmid}&quality=${quality}&key=MOLAN-BAIJI`, { timeout: 10000, headers: { 'X-Card-Key':'MOLAN-BAIJI' } })
      const d = res.body
      if (d?.code === 200 && (d.url || d.data?.url)) return d.url || d.data.url
      throw new Error('HYWmusic: 无数据')
    }
  }
]

// ==================== 酷我音乐后端列表（保留全部，含yunmge、星海） ====================
const KW_BACKENDS = [
  { name: 'yunmge酷我', fetch: getYunmgeKw },
  { name: '星海酷我', fetch: getXinghaiKw },
  {
    name: '星海主后端',
    fetch: async (songmid, quality, musicInfo) => {
      const name = musicInfo?.name || ''
      const singer = musicInfo?.singer || ''
      const interval = musicInfo?.interval || ''
      const albumName = musicInfo?.albumName || musicInfo?.album || ''
      const res = await httpFetch(`https://yy.zddyr.top/lx/api/?source=kw&name=${encodeURIComponent(name)}&singer=${encodeURIComponent(singer)}&songmid=${encodeURIComponent(songmid)}&interval=${encodeURIComponent(interval)}&albumName=${encodeURIComponent(albumName)}&quality=${quality}`, { timeout: 10000 })
      if (res.body?.code === 200 && res.body.url) return res.body.url
      throw new Error('星海主后端: ' + (res.body?.msg || '无数据'))
    }
  },
  {
    name: '星海备后端',
    fetch: async (songmid, quality, musicInfo) => {
      const name = musicInfo?.name || ''
      const singer = musicInfo?.singer || ''
      const interval = musicInfo?.interval || ''
      const albumName = musicInfo?.albumName || musicInfo?.album || ''
      const res = await httpFetch(`https://zrcdy.dpdns.org/lx/api/api.php?source=kw&name=${encodeURIComponent(name)}&singer=${encodeURIComponent(singer)}&songmid=${encodeURIComponent(songmid)}&interval=${encodeURIComponent(interval)}&albumName=${encodeURIComponent(albumName)}&quality=${quality}`, { timeout: 10000 })
      if (res.body?.code === 200 && res.body.url) return res.body.url
      throw new Error('星海备后端: ' + (res.body?.msg || '无数据'))
    }
  },
  {
    name: '笒鬼鬼',
    fetch: async (songmid, quality) => {
      const level = KW_LEVEL_MAP[quality] || '128k'
      const res = await httpFetch(`https://api.cenguigui.cn/api/kuwo/music_v1.php?id=${songmid}&type=song&format=json&level=${level}`, { timeout: 10000 })
      const url = extractUrl(res.body, [['data','url'], ['url']])
      if (url) return url
      throw new Error('笒鬼鬼: 无数据')
    }
  },
  {
    name: '聚合API',
    fetch: async (songmid, quality) => {
      const res = await httpFetch('https://api.music.lerd.dpdns.org/kw', {
        method: 'POST', timeout: 10000,
        headers: { 'Content-Type':'application/json' },
        body: JSON.stringify({ musicInfo: { songmid }, type: quality })
      })
      const d = res.body
      if (d?.code === 200 && d.data?.url) return d.data.url
      throw new Error('聚合API: 无数据')
    }
  },
  {
    name: '妖狐',
    fetch: async (songmid, quality) => {
      const res = await httpFetch(`https://api.yaohud.cn/api/music/kwvip?id=${songmid}&level=${quality}`, { timeout: 8000 })
      const url = extractUrl(res.body, [['url'], ['data','url']])
      if (url) return url
      throw new Error('妖狐: 无数据')
    }
  },
  {
    name: '长青直链',
    fetch: async (songmid, quality) => {
      const level = qualityToLevel(quality)
      const res = await httpFetch(`http://175.27.166.236/kgqq1/kw.php?type=mp3&id=${songmid}&level=${level}`, { timeout: 8000 })
      const d = res.body
      if (typeof d === 'string' && (d.startsWith('http://') || d.startsWith('https://'))) return d
      if (d?.url) return d.url
      throw new Error('长青直链: 无数据')
    }
  },
  {
    name: '念心直链',
    fetch: async (songmid, quality) => {
      const level = qualityToLevel(quality)
      const res = await httpFetch(`https://music.nxinxz.com/kgqq/kw.php?id=${songmid}&level=${level}&type=mp3`, { timeout: 8000 })
      const d = res.body
      if (typeof d === 'string' && (d.startsWith('http://') || d.startsWith('https://'))) return d
      if (d?.url) return d.url
      throw new Error('念心直链: 无数据')
    }
  },
  {
    name: '酷我官方',
    fetch: async (songmid, quality, musicInfo) => {
      const brMap = { '128k':'128kmp3','192k':'128kmp3','320k':'320kmp3','flac':'2000kflac','flac24bit':'4000kflac','master':'4000kflac','atmos_plus':'4000kflac' }
      const br = brMap[quality]
      if (!br) throw new Error('酷我官方 不支持的音质')
      let rid = musicInfo?.rid || ''
      if (!rid && musicInfo?.musicrid) rid = String(musicInfo.musicrid).replace(/^MUSIC_/, '')
      if (!rid) rid = songmid
      const res = await httpFetch(`https://mobi.kuwo.cn/mobi.s?f=web&rid=${rid}&br=${br}&source=jiakong&type=convert_url_with_sign&surl=1`, { timeout: 10000, headers: { 'User-Agent':'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36' } })
      const d = res.body
      if (d?.code === 200 && (d.data?.surl || d.data?.url)) return d.data.surl || d.data.url
      throw new Error('酷我官方: 无数据')
    }
  },
  {
    name: '酷我手机版',
    fetch: async (songmid, quality) => {
      const brMap = { '128k':'128kmp3','192k':'128kmp3','320k':'320kmp3','flac':'2000kflac','flac24bit':'4000kflac','master':'4000kflac','atmos_plus':'4000kflac' }
      const br = brMap[quality]
      if (!br) throw new Error('酷我手机版 不支持的音质')
      const res = await httpFetch(`https://nmobi.kuwo.cn/mobi.s?f=web&user=0&source=kwplayerhd_ar_4.3.0.8_tianbao_T1A_qirui.apk&type=convert_url_with_sign&rid=${songmid}&br=${br}`, { timeout: 10000 })
      const d = res.body
      if (d?.code === 200 && (d.data?.url || d.data?.surl)) return d.data.url || d.data.surl
      throw new Error('酷我手机版: 无数据')
    }
  },
  {
    name: '酷我车机版',
    fetch: async (songmid, quality) => {
      const brMap = { '128k':'128kmp3','192k':'128kmp3','320k':'320kmp3','flac':'2000kflac','flac24bit':'4000kflac','master':'4000kflac','atmos_plus':'4000kflac' }
      const br = brMap[quality]
      if (!br) throw new Error('酷我车机版 不支持的音质')
      const res = await httpFetch(`https://mobi.kuwo.cn/mobi.s?f=web&user=0&source=kwplayercar_ar_6.0.0.9_B_jiakong_vh.apk&type=convert_url_with_sign&br=${br}&sig=0&rid=${songmid}`, { timeout: 10000 })
      const d = res.body
      if (d?.code === 200 && (d.data?.url || d.data?.surl)) return d.data.url || d.data.surl
      throw new Error('酷我车机版: 无数据')
    }
  },
  {
    name: '聆澜',
    fetch: async (songmid, quality) => {
      const res = await httpFetch(`https://source.shiqianjiang.cn/api/music/url?source=kw&songId=${songmid}&quality=${quality}`, { timeout: 10000 })
      const d = res.body
      if (d?.code === 200 && (d.url || d.data?.url)) return d.url || d.data.url
      throw new Error('聆澜: 无数据')
    }
  },
  {
    name: 'HYWmusic',
    fetch: async (songmid, quality) => {
      const res = await httpFetch(`http://103.79.184.97/api/music/url?source=kw&songId=${songmid}&quality=${quality}&key=MOLAN-BAIJI`, { timeout: 10000, headers: { 'X-Card-Key':'MOLAN-BAIJI' } })
      const d = res.body
      if (d?.code === 200 && (d.url || d.data?.url)) return d.url || d.data.url
      throw new Error('HYWmusic: 无数据')
    }
  },
  {
    name: '溯音酷我',
    fetch: async (songmid, quality, musicInfo) => {
      const brMap = { '128k':'7','192k':'5','320k':'5','flac':'1','flac24bit':'1','master':'1','atmos_plus':'1' }
      const br = brMap[quality] || '7'
      const name = musicInfo?.name || ''
      const singer = musicInfo?.singer || ''
      const keyword = name + (singer ? ' ' + singer : '')
      if (!keyword) throw new Error('溯音酷我: 缺少歌曲名')
      const res = await httpFetch(`https://oiapi.net/api/Kuwo?msg=${encodeURIComponent(keyword)}&n=1&br=${br}`, { timeout: 10000 })
      const d = res.body
      if (d?.data?.url) return d.data.url
      if (d?.url) return d.url
      throw new Error('溯音酷我: 无数据')
    }
  },
  {
    name: 'HelloWorld KW',
    fetch: async (songmid, quality, musicInfo) => {
      const songId = musicInfo?.rid || musicInfo?.hash || musicInfo?.songmid || musicInfo?.id || songmid
      if (!songId) throw new Error('HelloWorld: 找不到歌曲ID')
      const requestPath = '/lxmusicv4/url/kw/' + songId + '/' + quality
      const sign = sha256(requestPath + '1888f9865338afe6d5534b35171c61a4' + 'JaJ?a7Nwk_Fgj?2o:znAkst')
      const url = 'https://88.lxmusic.xn--fiqs8s' + requestPath + '?sign=' + sign
      const res = await httpFetch(url, { timeout: 10000, headers: { 'x-request-key':'lxmusic' } })
      const d = res.body
      if (d && (d.code === 0 || d.code === 200) && (d.data || d.url)) return d.data || d.url
      throw new Error('HelloWorld: ' + (d?.msg || '无数据'))
    }
  },
  {
    name: '玉宁熙KW',
    fetch: async (songmid, quality, musicInfo) => {
      const songName = musicInfo?.songName || musicInfo?.name || ''
      const singer = musicInfo?.singer || ''
      if (!songName) throw new Error('玉宁熙KW: 缺少歌曲名')
      const typeMap = { '128k':'1','192k':'2','320k':'2','flac':'4','flac24bit':'4','master':'4','atmos_plus':'4' }
      const type = typeMap[quality] || '2'
      const keyword = songName + (singer ? ' ' + singer : '')
      const res = await httpFetch(`https://api-v2.yuafeng.cn/API/kwmusic.php?msg=${encodeURIComponent(keyword)}&n=1&type=${type}&apikey=3ff23523e47465224a3f48579acf41f241540ce04b6cc0b94164f37a5b6299d5`, { timeout: 10000 })
      const d = res.body
      if (d?.code === 0 && d.data?.music) return d.data.music
      throw new Error('玉宁熙KW: 无数据')
    }
  }
]

// ==================== 酷狗音乐后端列表 ====================
const KG_BACKENDS = [
  { name: '星海酷狗', fetch: getXinghaiKg },
  { name: '念心酷狗', fetch: getNianxinKg },
  { name: 'yuafeng酷狗', fetch: getYuafengKg },
  {
    name: '星海主后端',
    fetch: async (songmid, quality, musicInfo) => {
      const hash = musicInfo?.hash || (musicInfo?._types?.[quality]?.hash) || songmid
      const albumId = musicInfo?.albumId || ''
      const res = await httpFetch(`https://yy.zddyr.top/lx/api/?source=kg&quality=${quality}&songmid=${musicInfo?.songmid || songmid}&albumId=${albumId}&mainHash=${hash}&hash=${hash}`, { timeout: 8000 })
      if (res.body?.code === 200 && res.body.url) return res.body.url
      throw new Error('星海主后端: ' + (res.body?.msg || '无数据'))
    }
  },
  {
    name: '星海备后端',
    fetch: async (songmid, quality) => {
      const res = await httpFetch(`https://zrcdy.dpdns.org/lx/api/api.php?source=kg&songmid=${songmid}&quality=${quality}`, { timeout: 8000 })
      if (res.body?.code === 200 && res.body.url) return res.body.url
      throw new Error('星海备后端: ' + (res.body?.msg || '无数据'))
    }
  },
  {
    name: '聚合API',
    fetch: async (songmid, quality) => {
      const res = await httpFetch('https://api.music.lerd.dpdns.org/kg', {
        method: 'POST', timeout: 10000,
        headers: { 'Content-Type':'application/json' },
        body: JSON.stringify({ musicInfo: { songmid }, type: quality })
      })
      const d = res.body
      if (d?.code === 200 && d.data?.url) return d.data.url
      throw new Error('聚合API: 无数据')
    }
  },
  {
    name: '妖狐',
    fetch: async (songmid, quality) => {
      const res = await httpFetch(`https://api.yaohud.cn/api/music/kgvip?id=${songmid}&level=${quality}`, { timeout: 8000 })
      const url = extractUrl(res.body, [['url'], ['data','url']])
      if (url) return url
      throw new Error('妖狐: 无数据')
    }
  },
  {
    name: '长青直链',
    fetch: async (songmid, quality) => {
      const level = qualityToLevel(quality)
      const res = await httpFetch(`http://175.27.166.236/kgqq1/kg.php?type=mp3&id=${songmid}&level=${level}`, { timeout: 8000 })
      const d = res.body
      if (typeof d === 'string' && (d.startsWith('http://') || d.startsWith('https://'))) return d
      if (d?.url) return d.url
      throw new Error('长青直链: 无数据')
    }
  },
  {
    name: '念心KG',
    fetch: async (songmid, quality) => {
      const level = qualityToLevel(quality)
      const res = await httpFetch(`https://music.nxinxz.com/kgqq/kg.php?id=${songmid}&level=${level}&type=mp3`, { timeout: 8000 })
      const d = res.body
      if (d?.code === 200 && d.url) return d.url
      if (typeof d === 'string' && (d.startsWith('http://') || d.startsWith('https://'))) return d
      throw new Error('念心KG: 无数据')
    }
  },
  {
    name: 'ChKsZ',
    fetch: async (songmid, quality) => {
      const res = await httpFetch('https://api.chksz.top/api', {
        method: 'POST', timeout: 8000,
        headers: { 'Content-Type':'application/json' },
        body: JSON.stringify({ source: 'kg', songmid, quality })
      })
      const d = res.body
      if (d?.code === 200 && d.data?.url) return d.data.url
      throw new Error('ChKsZ: ' + (d?.msg || '无数据'))
    }
  },
  {
    name: '海棠API',
    fetch: async (songmid, quality, musicInfo) => {
      const levelMap = { '128k':'standard','320k':'exhigh','flac':'lossless','flac24bit':'hires','hires':'hires','atmos':'hires','master':'hires' }
      const level = levelMap[quality] || 'standard'
      const hash = musicInfo?.hash || (musicInfo?._types?.[quality]?.hash) || songmid
      const res = await httpFetch(`https://musicapi.haitangw.net/kgqq/kg.php?type=json&id=${hash}&level=${level}`, { timeout: 8000 })
      const url = extractUrl(res.body, [['url'], ['data','url']])
      if (url) return url
      throw new Error('海棠API: 无数据')
    }
  },
  {
    name: '酷狗官方',
    fetch: async (songmid, quality, musicInfo) => {
      const hash = musicInfo?.hash || songmid
      const albumId = musicInfo?.albumId || ''
      const res = await httpFetch(`https://wwwapi.kugou.com/yy/index.php?r=play/getdata&hash=${hash}&platid=4&album_id=${albumId}&mid=00000000000000000000000000000000`, { timeout: 10000, headers: { Referer:'https://www.kugou.com/' } })
      const d = res.body
      if (d?.status === 1 && (d.data?.play_backup_url || d.data?.play_url)) return d.data.play_backup_url || d.data.play_url
      throw new Error('酷狗官方: 无数据')
    }
  },
  {
    name: '聆澜',
    fetch: async (songmid, quality) => {
      const res = await httpFetch(`https://source.shiqianjiang.cn/api/music/url?source=kg&songId=${songmid}&quality=${quality}`, { timeout: 10000 })
      const d = res.body
      if (d?.code === 200 && (d.url || d.data?.url)) return d.url || d.data.url
      throw new Error('聆澜: 无数据')
    }
  },
  {
    name: 'HYWmusic',
    fetch: async (songmid, quality) => {
      const res = await httpFetch(`http://103.79.184.97/api/music/url?source=kg&songId=${songmid}&quality=${quality}&key=MOLAN-BAIJI`, { timeout: 10000, headers: { 'X-Card-Key':'MOLAN-BAIJI' } })
      const d = res.body
      if (d?.code === 200 && (d.url || d.data?.url)) return d.url || d.data.url
      throw new Error('HYWmusic: 无数据')
    }
  },
  {
    name: 'GDStudio',
    fetch: async (songmid, quality) => {
      const brMap = { '128k':'128','320k':'320','flac':'740','flac24bit':'999','hires':'999' }
      const br = brMap[quality] || '128'
      const res = await httpFetch(`https://music-api.gdstudio.xyz/api.php?types=url&source=kg&id=${songmid}&br=${br}`, { timeout: 8000 })
      if (res.body?.url) return res.body.url
      throw new Error('GDStudio: 无数据')
    }
  }
]

// ==================== 咪咕音乐后端列表 ====================
const MG_BACKENDS = [
  { name: '星海咪咕', fetch: getXinghaiMg },
  {
    name: '星海主后端',
    fetch: async (songmid, quality) => {
      const res = await httpFetch(`https://yy.zddyr.top/lx/api/?source=migu&songmid=${songmid}&quality=${quality}`, { timeout: 8000 })
      if (res.body?.code === 200 && res.body.url) return res.body.url
      throw new Error('星海主后端: ' + (res.body?.msg || '无数据'))
    }
  },
  {
    name: '星海备后端',
    fetch: async (songmid, quality) => {
      const res = await httpFetch(`https://zrcdy.dpdns.org/lx/api/api.php?source=migu&songmid=${songmid}&quality=${quality}`, { timeout: 8000 })
      if (res.body?.code === 200 && res.body.url) return res.body.url
      throw new Error('星海备后端: ' + (res.body?.msg || '无数据'))
    }
  },
  {
    name: '聚合API',
    fetch: async (songmid, quality) => {
      const res = await httpFetch('https://api.music.lerd.dpdns.org/mg', {
        method: 'POST', timeout: 10000,
        headers: { 'Content-Type':'application/json' },
        body: JSON.stringify({ musicInfo: { songmid }, type: quality })
      })
      const d = res.body
      if (d?.code === 200 && d.data?.url) return d.data.url
      throw new Error('聚合API: 无数据')
    }
  },
  {
    name: 'GDStudio',
    fetch: async (songmid, quality) => {
      const brMap = { '128k':'128','320k':'320','flac':'1000' }
      const br = brMap[quality] || '128'
      const res = await httpFetch(`https://music-api.gdstudio.xyz/api.php?types=url&source=migu&id=${songmid}&br=${br}`, { timeout: 8000 })
      if (res.body?.url) return res.body.url
      throw new Error('GDStudio: 无数据')
    }
  },
  {
    name: 'Migu直接源',
    fetch: async (songmid, quality) => {
      const level = qualityToLevel(quality)
      const res = await httpFetch(`https://music.migu.cn/v3/api/music/audioPlayer/getPlayInfo?copyrightId=${encodeURIComponent(String(songmid))}&level=${level}`, { timeout: 8000, headers: { Referer:'https://music.migu.cn/' } })
      const d = res.body
      if (d?.data?.playUrl) return d.data.playUrl
      if (d?.url) return d.url
      if (d?.playUrl) return d.playUrl
      throw new Error('Migu直接源: 无数据')
    }
  },
  {
    name: 'Migu API',
    fetch: async (songmid, quality) => {
      const levelMap = { '128k':'PQ','320k':'HQ','flac':'SQ','flac24bit':'ZQ' }
      const level = levelMap[quality] || 'HQ'
      const res = await httpFetch(`https://app.c.nf.migu.cn/MIGUM2.0/strategy/listen-url/v2.2?copyrightId=${encodeURIComponent(String(songmid))}&quality=${level}`, { timeout: 8000, headers: { Referer:'https://app.c.nf.migu.cn/' } })
      const d = res.body
      if (d?.data?.url) return d.data.url
      if (d?.url) return d.url
      if (d?.data?.playUrl) return d.data.playUrl
      throw new Error('Migu API: 无数据')
    }
  },
  {
    name: '星海后端',
    fetch: async (songmid, quality) => {
      const level = qualityToLevel(quality)
      const res = await httpFetch(`https://api.xinghai-backend.cn/migu?id=${encodeURIComponent(String(songmid))}&quality=${level}`, { timeout: 8000 })
      if (res.body?.code === 200 && (res.body.url || res.body.data?.url)) return res.body.url || res.body.data.url
      throw new Error('星海后端: 无数据')
    }
  },
  {
    name: '长青直链',
    fetch: async (songmid, quality) => {
      const level = qualityToLevel(quality)
      const res = await httpFetch(`https://music.haitangw.cc/musicapi/mg.php?type=mp3&id=${encodeURIComponent(String(songmid))}&level=${level}`, { timeout: 8000 })
      const d = res.body
      if (typeof d === 'string' && (d.startsWith('http://') || d.startsWith('https://'))) return d
      if (d?.url) return d.url
      throw new Error('长青直链: 无数据')
    }
  },
  {
    name: '念心直链',
    fetch: async (songmid, quality) => {
      const level = qualityToLevel(quality)
      const res = await httpFetch(`http://music.nxinxz.com/mg.php?id=${encodeURIComponent(String(songmid))}&level=${level}&type=mp3`, { timeout: 8000 })
      const d = res.body
      if (typeof d === 'string' && (d.startsWith('http://') || d.startsWith('https://'))) return d
      if (d?.url) return d.url
      throw new Error('念心直链: 无数据')
    }
  },
  {
    name: '聆澜',
    fetch: async (songmid, quality) => {
      const res = await httpFetch(`https://source.shiqianjiang.cn/api/music/url?source=mg&songId=${songmid}&quality=${quality}`, { timeout: 10000 })
      const d = res.body
      if (d?.code === 200 && (d.url || d.data?.url)) return d.url || d.data.url
      throw new Error('聆澜: 无数据')
    }
  },
  {
    name: 'HYWmusic',
    fetch: async (songmid, quality) => {
      const res = await httpFetch(`http://103.79.184.97/api/music/url?source=mg&songId=${songmid}&quality=${quality}&key=MOLAN-BAIJI`, { timeout: 10000, headers: { 'X-Card-Key':'MOLAN-BAIJI' } })
      const d = res.body
      if (d?.code === 200 && (d.url || d.data?.url)) return d.url || d.data.url
      throw new Error('HYWmusic: 无数据')
    }
  }
]

// ==================== 核心请求函数 ====================
const handleGetMusicUrl = async (source, musicInfo, quality) => {
  const songId = musicInfo.hash ?? musicInfo.songmid ?? musicInfo.id
  if (!songId) throw new Error('无法获取歌曲ID')
  const supported = MUSIC_QUALITY[source] || ['128k']
  const targetQuality = supported.includes(quality) ? quality : supported[supported.length - 1] || '128k'
  const cacheKey = buildCacheKey(source, songId, targetQuality)
  const cached = getCached(cacheKey)
  if (cached) return cached

  const backends = { tx: TX_BACKENDS, wy: WY_BACKENDS, kw: KW_BACKENDS, kg: KG_BACKENDS, mg: MG_BACKENDS }[source]
  if (!backends) throw new Error('未知音源: ' + source)

  const errors = []
  const total = backends.length
  // 并发尝试前3个
  try {
    const result = await Promise.any(backends.slice(0, 3).map(async (bk) => {
      const url = await bk.fetch(songId, targetQuality, musicInfo)
      if (url && typeof url === 'string' && (url.startsWith('http://') || url.startsWith('https://'))) return url
      throw new Error(bk.name + ' 返回无效URL')
    }))
    setCached(cacheKey, result)
    return result
  } catch (err) {
    if (err.errors) err.errors.forEach(e => errors.push(e.message || e))
    else errors.push(err.message)
  }
  // 顺序尝试剩余
  for (const bk of backends.slice(3)) {
    try {
      const url = await bk.fetch(songId, targetQuality, musicInfo)
      if (url && typeof url === 'string' && (url.startsWith('http://') || url.startsWith('https://'))) {
        setCached(cacheKey, url)
        return url
      }
      errors.push(bk.name + ': 返回无效URL')
    } catch (e) {
      errors.push(bk.name + ': ' + e.message)
    }
  }
  throw new Error(`所有后端均失败（共 ${total} 个）\n${errors.join('\n')}`)
}

// ==================== 事件注册 ====================
on(EVENT_NAMES.request, ({ action, source, info }) => {
  if (action === 'musicUrl') {
    return handleGetMusicUrl(source, info.musicInfo, info.type)
  }
  return Promise.reject('action not support: ' + action)
})

// ==================== 初始化 ====================
const sources = {}
MUSIC_SOURCE.forEach(p => {
  const nameMap = { tx:'QQ音乐', wy:'网易云音乐', kw:'酷我音乐', kg:'酷狗音乐', mg:'咪咕音乐' }
  sources[p] = { name: nameMap[p] || p, type: 'music', actions: ['musicUrl'], qualitys: MUSIC_QUALITY[p] }
})
send(EVENT_NAMES.inited, { status: true, openDevTools: false, sources })

console.log('[星澜] v3.1.1.1-lite 精简版已加载')
console.log('[星澜] 平台: ' + MUSIC_SOURCE.join(', '))
console.log('[星澜] QQ后端数: ' + TX_BACKENDS.length + ' | 网易: ' + WY_BACKENDS.length + ' | 酷我: ' + KW_BACKENDS.length + ' | 酷狗: ' + KG_BACKENDS.length + ' | 咪咕: ' + MG_BACKENDS.length)