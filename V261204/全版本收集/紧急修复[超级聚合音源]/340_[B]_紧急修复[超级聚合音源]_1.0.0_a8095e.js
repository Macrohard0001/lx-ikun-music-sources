/**
 * @name 紧急修复[超级聚合音源]
 * @version 1.0.0
 * @author HYW & Koneko
 * @description 聚合20+API链路，本地API+第三方API全覆盖，多链路自动回退，支持5大平台
 * @homepage https://github.com/Miao-moe
 * @license MIT
 * 
 * 支持平台: 网易云音乐、QQ音乐、酷我音乐、酷狗音乐、咪咕音乐
 * 支持音质: 128k, 192k, 320k, flac, flac24bit, hires, atmos, master
 * 聚合API: 本地3035/3036 + Toubiec + FFAPI + 妖狐 + 溯音 + 收集聚合 + 非常刀 + 玉宁熙 + 星海 + 统一 + fish + HYWmusic + 长青 + 念心 + 海棠 + chksz + oiapi + cenguigui + cyapi + yuafeng
 * 生成时间: 2026-07-14
 */

'use strict'

const { EVENT_NAMES, request, on, send, env, version } = globalThis.lx

// ========== API 配置 ==========
const API = {
  // 本地API (最优先)
  localQQ:   { base: 'http://171.80.3.149:3035', enabled: true },
  localWy:   { base: 'http://171.80.3.149:3036', enabled: true },

  // 第三方API
  toubiec:   { base: 'https://wyapi.toubiec.cn', enabled: true },
  ffapi:     { base: 'https://ffapi.cn/int/v2', enabled: true },
  yaohu:     { base: 'https://api.yaohud.cn/api/music', key: 'nvgKtvzw7CFSNFrDhA6', enabled: true },

  // 溯音API
  suyinQQ:   { base: 'https://oiapi.net/api/QQ_Music', key: 'oiapi-ef6133b7-ac2f-dc7d-878c-d3e207a82575', enabled: true },
  suyinWy:   { base: 'https://oiapi.net/api/Music_163', key: 'oiapi-ef6133b7-ac2f-dc7d-878c-d3e207a82575', enabled: true },
  suyinKw:   { base: 'https://oiapi.net/api/Kuwo', key: 'oiapi-ef6133b7-ac2f-dc7d-878c-d3e207a82575', enabled: true },

  // 收集聚合
  cenguigui: { base: 'https://api.cenguigui.cn/api/netease/music_v1.php', enabled: true },
  cenguiguiKw:{ base: 'https://kw-api.cenguigui.cn', enabled: true },
  cyapi:     { base: 'https://cyapi.top/API/qq_music.php', key: '1ffdf5733f5d538760e63d7e46ba17438d9f7b9dfc18c51be1109386fd74c3a1', enabled: true },

  // 非常刀
  chksz:     { base: 'https://api.chksz.top/api', enabled: true },
  xinghai:   { base: 'https://music-api.gdstudio.xyz/api.php', enabled: true },
  changqing: {
    tx: 'http://175.27.166.236/kgqq/qq.php',
    wy: 'http://175.27.166.236/wy/wy.php',
    kw: 'https://musicapi.haitangw.net/music/kw.php',
    kg: 'https://music.haitangw.cc/kgqq/kg.php',
    mg: 'https://music.haitangw.cc/musicapi/mg.php',
    enabled: true
  },
  nianxin: {
    tx: 'https://music.nxinxz.com/kgqq/tx.php',
    wy: 'http://music.nxinxz.com/wy.php',
    kw: 'http://music.nxinxz.com/kw.php',
    kg: 'https://music.nxinxz.com/kgqq/kg.php',
    mg: 'http://music.nxinxz.com/mg.php',
    enabled: true
  },

  // 玉宁熙
  yuningxi:  { base: 'https://api-v2.yuafeng.cn', enabled: false }, // 需要key

  // 统一音乐源
  tongyi:    { base: 'https://music-api.gdstudio.xyz/api.php', enabled: true },

  // fish-music
  fish:      { base: 'https://m-api.ceseet.me', enabled: true },

  // HYWmusic
  hywmusic:  { base: 'https://music.bxa241d4.shop', enabled: true },

  // 妖狐咪咕
  yaohuMg:   { base: 'https://api.xcvts.cn/api/music/migu', enabled: true },
}

const SCRIPT_NAME = '紧急修复[超级聚合音源]'
const SCRIPT_VERSION = '1.0.0'
const SUPPORTED_SOURCES = ['wy', 'tx', 'kw', 'kg', 'mg']

// 平台名称
const PLATFORM_NAMES = {
  wy: '网易云音乐', tx: 'QQ音乐', kw: '酷我音乐', kg: '酷狗音乐', mg: '咪咕音乐'
}

// 音质映射
const QMAP = {
  '128k': '128', '192k': '192', '320k': '320',
  'flac': 'flac', 'flac24bit': 'flac24bit',
  'hires': 'hires', 'atmos': 'atmos', 'master': 'master'
}

// 日志
const log = {
  i: (...a) => { try { console.log('[紧急修复]', ...a) } catch(e) {} },
  e: (...a) => { try { console.error('[紧急修复 ERR]', ...a) } catch(e) {} },
}

// ========== HTTP工具 ==========
const http = (url, opts = {}) => new Promise((resolve, reject) => {
  request(url, opts, (err, resp) => {
    if (err) return reject(err)
    resolve(resp)
  })
})

const fetchJSON = async (url, opts = {}) => {
  const resp = await http(url, opts)
  const body = resp.body
  return typeof body === 'string' ? JSON.parse(body) : body
}

const getId = (info) =>
  (info.songmid || info.songId || info.id || info.hash || info.rid || info.musicId || info.copyrightId || info.songid || '').toString()

// ========== API实现 ==========

// 1. 本地QQ (3035)
const getLocalQQ = async (info, q) => {
  const id = getId(info)
  if (!id) throw new Error('no id')
  const typeMap = { '128k': 'MP3_128', '192k': 'MP3_320', '320k': 'MP3_320', 'flac': 'FLAC', 'flac24bit': 'Master', 'hires': 'Master', 'master': 'Master' }
  const data = await fetchJSON(`${API.localQQ.base}/song/urls?mids=${id}&type=${typeMap[q] || 'MP3_128'}`)
  if (data.code === 0 && data.data && data.data[id] && data.data[id].url) return data.data[id].url
  throw new Error('localQQ fail')
}

// 2. 本地网易 (3036)
const getLocalWy = async (info, q) => {
  const id = getId(info)
  if (!id) throw new Error('no id')
  const levelMap = { '128k': 'standard', '192k': 'exhigh', '320k': 'exhigh', 'flac': 'lossless', 'flac24bit': 'hires', 'hires': 'hires', 'master': 'jymaster' }
  const data = await fetchJSON(`${API.localWy.base}/song`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, level: levelMap[q] || 'standard', type: 'url' })
  })
  if (data.status === 200 && data.data && data.data.url) return data.data.url
  throw new Error('localWy fail')
}

// 3. Toubiec (网易)
const getToubiec = async (info, q) => {
  const id = getId(info)
  if (!id) throw new Error('no id')
  const levelMap = { '128k': 'standard', '192k': 'exhigh', '320k': 'exhigh', 'flac': 'lossless', 'flac24bit': 'hires' }
  const data = await fetchJSON(`${API.toubiec.base}/song?id=${id}&level=${levelMap[q] || 'standard'}`)
  if (data.status === 200 && data.data && data.data.url) return data.data.url
  throw new Error('toubiec fail')
}

// 4. FFAPI
const getFFAPI = async (info, q) => {
  const id = getId(info)
  const src = info.source
  if (!id) throw new Error('no id')
  let url = ''
  if (src === 'tx') url = `https://y.qq.com/n/ryqq/songDetail/${id}`
  else if (src === 'wy') url = `https://music.163.com/song?id=${id}`
  else if (src === 'kw') url = `https://www.kuwo.cn/play_detail/${id}`
  else if (src === 'kg') url = `https://www.kugou.com/song/#hash=${id}`
  else if (src === 'mg') url = `https://music.migu.cn/v3/music/song/${id}`
  else throw new Error('unsupported src')
  const data = await fetchJSON(`${API.ffapi.base}/songurl?url=${encodeURIComponent(url)}`)
  if (data.url) return data.url
  throw new Error('ffapi fail')
}

// 5. 妖狐
const getYaohu = async (info, q) => {
  const id = getId(info)
  const src = info.source
  if (!id) throw new Error('no id')
  const pathMap = { wy: 'wy', tx: 'qq', kw: 'kw', kg: 'kg', mg: 'mg' }
  const path = pathMap[src]
  if (!path) throw new Error('unsupported src')
  const data = await fetchJSON(`${API.yaohu.base}/${path}?key=${API.yaohu.key}&msg=${id}&type=1`)
  if (data.code === 200 && data.data) {
    const text = data.data.text || ''
    const match = text.match(/链接[:：]\s*(https?:\/\/[^\s]+)/)
    if (match) return match[1]
    if (data.data.url) return data.data.url
  }
  throw new Error('yaohu fail')
}

// 6. 溯音QQ
const getSuyinQQ = async (info, q) => {
  const id = getId(info)
  if (!id) throw new Error('no id')
  const brMap = { '128k': 7, '320k': 5, 'flac': 4, 'hires': 3, 'flac24bit': 1, 'master': 1 }
  const data = await fetchJSON(`${API.suyinQQ.base}?key=${API.suyinQQ.key}&type=json&br=${brMap[q] || 7}&n=1&mid=${id}`)
  if (data.url) return data.url
  throw new Error('suyinQQ fail')
}

// 7. 溯音网易
const getSuyinWy = async (info, q) => {
  const id = getId(info)
  if (!id) throw new Error('no id')
  const levelMap = { '128k': 'standard', '320k': 'exhigh', 'flac': 'lossless', 'flac24bit': 'jymaster' }
  const data = await fetchJSON(`${API.suyinWy.base}?key=${API.suyinWy.key}&type=json&level=${levelMap[q] || 'standard'}&n=1&id=${id}`)
  if (data.url) return data.url
  throw new Error('suyinWy fail')
}

// 8. 溯音酷我
const getSuyinKw = async (info, q) => {
  const id = getId(info)
  if (!id) throw new Error('no id')
  const brMap = { 'flac': 1, '320k': 5, '128k': 7 }
  const data = await fetchJSON(`${API.suyinKw.base}?key=${API.suyinKw.key}&type=json&br=${brMap[q] || 7}&n=1&id=${id}`)
  if (data.url) return data.url
  throw new Error('suyinKw fail')
}

// 9. cenguigui网易
const getCenguigui = async (info, q) => {
  const id = getId(info)
  if (!id) throw new Error('no id')
  const levelMap = { '128k': 'standard', '320k': 'exhigh', 'flac': 'lossless', 'flac24bit': 'lossless' }
  const data = await fetchJSON(`${API.cenguigui.base}?id=${id}&type=json&level=${levelMap[q] || 'standard'}`)
  if (body.data && body.data.url) return body.data.url
  throw new Error('cenguigui fail')
}

// 10. cenguigui酷我
const getCenguiguiKw = async (info, q) => {
  const id = getId(info)
  if (!id) throw new Error('no id')
  const levelMap = { '128k': '128k', '320k': '320k', 'flac': 'lossless', 'flac24bit': 'lossless' }
  const data = await fetchJSON(`${API.cenguiguiKw.base}?id=${id}&type=song&format=json&level=${levelMap[q] || '128k'}`)
  if (data.data && data.data.url) return data.data.url
  throw new Error('cenguiguiKw fail')
}

// 11. cyapi QQ
const getCyapi = async (info, q) => {
  const id = getId(info)
  if (!id) throw new Error('no id')
  const data = await fetchJSON(`${API.cyapi.base}?apikey=${API.cyapi.key}&type=json&mid=${id}`)
  if (data.url) return data.url
  throw new Error('cyapi fail')
}

// 12. chksz
const getChksz = async (info, q) => {
  const id = getId(info)
  if (!id) throw new Error('no id')
  const levelMap = { '128k': 'standard', '320k': 'exhigh', 'flac': 'lossless', 'flac24bit': 'jymaster' }
  const data = await fetchJSON(`${API.chksz.base}/music/wy?id=${id}&level=${levelMap[q] || 'standard'}`)
  if (data.code === 200 && data.data && data.data.url) return data.data.url
  throw new Error('chksz fail')
}

// 13. 星海
const getXinghai = async (info, q) => {
  const id = getId(info)
  const src = info.source
  if (!id) throw new Error('no id')
  const srcMap = { wy: 'netease', tx: 'tencent', kw: 'kuwo', kg: 'kugou', mg: 'migu' }
  const s = srcMap[src]
  if (!s) throw new Error('unsupported src')
  const brMap = { '128k': '128', '192k': '192', '320k': '320', 'flac': '740', 'flac24bit': '999' }
  const data = await fetchJSON(`${API.xinghai.base}?use_xbridge3=true&loader_name=forest&need_sec_link=1&sec_link_scene=im&theme=light&types=url&id=${id}&source=${s}&br=${brMap[q] || '128'}`)
  if (data.url) return data.url
  throw new Error('xinghai fail')
}

// 14. 长青
const getChangqing = async (info, q) => {
  const id = getId(info)
  const src = info.source
  if (!id) throw new Error('no id')
  const url = API.changqing[src]
  if (!url) throw new Error('unsupported src')
  const levelMap = { '128k': '128', '192k': '320', '320k': '320', 'flac': 'flac', 'flac24bit': 'flac' }
  const data = await fetchJSON(url.replace('{id}', id).replace('{level}', levelMap[q] || '128'))
  if (data.url) return data.url
  throw new Error('changqing fail')
}

// 15. 念心
const getNianxin = async (info, q) => {
  const id = getId(info)
  const src = info.source
  if (!id) throw new Error('no id')
  const url = API.nianxin[src]
  if (!url) throw new Error('unsupported src')
  const levelMap = { '128k': '128', '192k': '320', '320k': '320', 'flac': 'flac', 'flac24bit': 'flac' }
  const data = await fetchJSON(url.replace('{id}', id).replace('{level}', levelMap[q] || '128'))
  if (data.url) return data.url
  throw new Error('nianxin fail')
}

// 16. 统一音乐源
const getTongyi = async (info, q) => {
  const id = getId(info)
  const src = info.source
  if (!id) throw new Error('no id')
  const srcMap = { wy: 'netease', tx: 'tencent', kw: 'kuwo', kg: 'kugou', mg: 'migu' }
  const s = srcMap[src]
  if (!s) throw new Error('unsupported src')
  const data = await fetchJSON(`${API.tongyi.base}?types=url&id=${id}&source=${s}`)
  if (data.url) return data.url
  throw new Error('tongyi fail')
}

// 17. fish-music
const getFish = async (info, q) => {
  const id = getId(info)
  const src = info.source
  if (!id) throw new Error('no id')
  const data = await fetchJSON(`${API.fish.base}/${src}/song?id=${id}`)
  if (data.url) return data.url
  throw new Error('fish fail')
}

// 18. HYWmusic
const getHYW = async (info, q) => {
  const id = getId(info)
  if (!id) throw new Error('no id')
  const data = await fetchJSON(`${API.hywmusic.base}/api/music?mid=${id}`)
  if (data.url) return data.url
  throw new Error('hyw fail')
}

// 19. 妖狐咪咕
const getYaohuMg = async (info, q) => {
  const id = getId(info)
  if (!id) throw new Error('no id')
  const data = await fetchJSON(`${API.yaohuMg.base}?id=${id}`)
  if (data.url) return data.url
  throw new Error('yaohuMg fail')
}

// ========== 聚合获取URL (带回退链) ==========
const getMusicUrl = async (source, musicInfo, quality) => {
  log.i('获取URL:', source, quality, getId(musicInfo))

  if (!SUPPORTED_SOURCES.includes(source)) {
    throw new Error('不支持的平台: ' + source)
  }

  const errors = []

  // 根据平台构建API回退链
  const chain = []

  if (source === 'tx') {
    chain.push(
      { name: '本地QQ', fn: () => getLocalQQ(musicInfo, quality) },
      { name: '溯音QQ', fn: () => getSuyinQQ(musicInfo, quality) },
      { name: 'cyapi', fn: () => getCyapi(musicInfo, quality) },
      { name: 'FFAPI', fn: () => getFFAPI(musicInfo, quality) },
      { name: '妖狐', fn: () => getYaohu(musicInfo, quality) },
      { name: '长青TX', fn: () => getChangqing(musicInfo, quality) },
      { name: '念心TX', fn: () => getNianxin(musicInfo, quality) },
      { name: '星海', fn: () => getXinghai(musicInfo, quality) },
      { name: '统一', fn: () => getTongyi(musicInfo, quality) },
      { name: 'fish', fn: () => getFish(musicInfo, quality) },
      { name: 'HYW', fn: () => getHYW(musicInfo, quality) }
    )
  } else if (source === 'wy') {
    chain.push(
      { name: '本地网易', fn: () => getLocalWy(musicInfo, quality) },
      { name: 'Toubiec', fn: () => getToubiec(musicInfo, quality) },
      { name: '溯音网易', fn: () => getSuyinWy(musicInfo, quality) },
      { name: 'cenguigui', fn: () => getCenguigui(musicInfo, quality) },
      { name: 'chksz', fn: () => getChksz(musicInfo, quality) },
      { name: 'FFAPI', fn: () => getFFAPI(musicInfo, quality) },
      { name: '妖狐', fn: () => getYaohu(musicInfo, quality) },
      { name: '长青WY', fn: () => getChangqing(musicInfo, quality) },
      { name: '念心WY', fn: () => getNianxin(musicInfo, quality) },
      { name: '星海', fn: () => getXinghai(musicInfo, quality) },
      { name: '统一', fn: () => getTongyi(musicInfo, quality) },
      { name: 'fish', fn: () => getFish(musicInfo, quality) },
      { name: 'HYW', fn: () => getHYW(musicInfo, quality) }
    )
  } else if (source === 'kw') {
    chain.push(
      { name: '溯音酷我', fn: () => getSuyinKw(musicInfo, quality) },
      { name: 'cenguiguiKw', fn: () => getCenguiguiKw(musicInfo, quality) },
      { name: 'FFAPI', fn: () => getFFAPI(musicInfo, quality) },
      { name: '妖狐', fn: () => getYaohu(musicInfo, quality) },
      { name: '长青KW', fn: () => getChangqing(musicInfo, quality) },
      { name: '念心KW', fn: () => getNianxin(musicInfo, quality) },
      { name: '星海', fn: () => getXinghai(musicInfo, quality) },
      { name: '统一', fn: () => getTongyi(musicInfo, quality) },
      { name: 'fish', fn: () => getFish(musicInfo, quality) }
    )
  } else if (source === 'kg') {
    chain.push(
      { name: 'FFAPI', fn: () => getFFAPI(musicInfo, quality) },
      { name: '妖狐', fn: () => getYaohu(musicInfo, quality) },
      { name: '长青KG', fn: () => getChangqing(musicInfo, quality) },
      { name: '念心KG', fn: () => getNianxin(musicInfo, quality) },
      { name: '星海', fn: () => getXinghai(musicInfo, quality) },
      { name: '统一', fn: () => getTongyi(musicInfo, quality) },
      { name: 'fish', fn: () => getFish(musicInfo, quality) }
    )
  } else if (source === 'mg') {
    chain.push(
      { name: 'FFAPI', fn: () => getFFAPI(musicInfo, quality) },
      { name: '妖狐', fn: () => getYaohu(musicInfo, quality) },
      { name: '妖狐咪咕', fn: () => getYaohuMg(musicInfo, quality) },
      { name: '长青MG', fn: () => getChangqing(musicInfo, quality) },
      { name: '念心MG', fn: () => getNianxin(musicInfo, quality) },
      { name: '星海', fn: () => getXinghai(musicInfo, quality) },
      { name: '统一', fn: () => getTongyi(musicInfo, quality) },
      { name: 'fish', fn: () => getFish(musicInfo, quality) }
    )
  }

  for (const api of chain) {
    try {
      log.i('尝试:', api.name)
      const url = await api.fn()
      if (url && url.startsWith('http')) {
        log.i('成功:', api.name, url.substring(0, 60))
        return url
      }
    } catch (e) {
      errors.push(`${api.name}: ${e.message || e}`)
      log.e(api.name, '失败:', e.message || e)
    }
  }

  throw new Error('所有API均失败: ' + errors.join('; '))
}

// ========== 歌词 ==========
const getLyric = async (source, musicInfo) => {
  const id = getId(musicInfo)
  if (!id) return { lyric: '', tlyric: '', rlyric: '', lxlyric: '' }

  try {
    if (source === 'wy') {
      const data = await fetchJSON(`${API.localWy.base}/song`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, type: 'lyric' })
      })
      if (data.status === 200 && data.data) {
        return {
          lyric: data.data.lrc?.lyric || '',
          tlyric: data.data.tlyric?.lyric || '',
          rlyric: '', lxlyric: ''
        }
      }
    } else if (source === 'tx') {
      const data = await fetchJSON(`${API.localQQ.base}/song/lyric?mid=${id}&decode=1`)
      if (data.code === 0 && data.data) {
        return {
          lyric: data.data.lyric || '',
          tlyric: data.data.trans || '',
          rlyric: data.data.roma || '',
          lxlyric: ''
        }
      }
    }
  } catch (e) {
    log.e('歌词失败:', e.message)
  }

  return { lyric: '', tlyric: '', rlyric: '', lxlyric: '' }
}

// ========== 封面 ==========
const getPic = async (source, musicInfo) => {
  const id = getId(musicInfo)
  if (!id) return ''

  try {
    if (source === 'wy') {
      const data = await fetchJSON(`${API.localWy.base}/song`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, type: 'json' })
      })
      if (data.status === 200 && data.data && data.data.pic) return data.data.pic
    } else if (source === 'tx') {
      const data = await fetchJSON(`${API.localQQ.base}/song/detail?mids=${id}`)
      if (data.code === 0 && data.data && data.data.length > 0) {
        return data.data[0].album?.cover || ''
      }
    }
  } catch (e) {
    log.e('封面失败:', e.message)
  }

  return ''
}

// ========== 事件注册 ==========
on(EVENT_NAMES.request, ({ source, action, info }) => {
  switch (action) {
    case 'musicUrl':
      return getMusicUrl(source, info.musicInfo, info.type)
    case 'lyric':
      return getLyric(source, info.musicInfo)
    case 'pic':
      return getPic(source, info.musicInfo)
  }
})

// ========== 初始化 ==========
send(EVENT_NAMES.inited, {
  sources: {
    wy: {
      name: '网易云音乐',
      type: 'music',
      actions: ['musicUrl', 'lyric', 'pic'],
      qualitys: ['128k', '192k', '320k', 'flac', 'flac24bit', 'hires', 'master']
    },
    tx: {
      name: 'QQ音乐',
      type: 'music',
      actions: ['musicUrl', 'lyric', 'pic'],
      qualitys: ['128k', '192k', '320k', 'flac', 'flac24bit', 'hires', 'master']
    },
    kw: {
      name: '酷我音乐',
      type: 'music',
      actions: ['musicUrl'],
      qualitys: ['128k', '192k', '320k', 'flac', 'flac24bit']
    },
    kg: {
      name: '酷狗音乐',
      type: 'music',
      actions: ['musicUrl'],
      qualitys: ['128k', '192k', '320k', 'flac', 'flac24bit']
    },
    mg: {
      name: '咪咕音乐',
      type: 'music',
      actions: ['musicUrl'],
      qualitys: ['128k', '192k', '320k', 'flac', 'flac24bit']
    }
  }
})

log.i('音源初始化完成:', SCRIPT_NAME, SCRIPT_VERSION)
