/*!
 * @name 安妮独家音源
 * @description 公益api收集整理by电狗，QQ群912385038
 * @version v3
 * @author 
 */

const KUGOU_API = "https://music.haitangw.cc/kgqq1/kg.php"
const KUGOU_QUALITY_MAP = {
    "128k": "standard",
    "320k": "exhigh",
    "flac": "lossless",
    "flac24bit": "hires",
    "hires": "hires"
}

const QQ_API_URL = "https://api.vkeys.cn/v2/music/tencent/geturl"
const QQ_QUALITY_MAP = {
    "128k": "6",
    "320k": "8",
    "flac": "10",
    "flac24bit": "11",
    "hires": "11"
}

const QUALITY_MAP_KW = {
    "128k": "128kmp3",
    "320k": "320kmp3",
    "flac": "2000kflac",
    "flac24bit": "4000kflac"
}
const API_CONFIG_KW = {
    baseUrl: "http://nmobi.kuwo.cn/mobi.s",
    source: "kwplayerhd_ar_4.3.0.8_tianbao_T1A_qirui.apk"
}

const NETEASE_VIP_API = "https://api.chksz.top/api/163_music"
const NETEASE_LEVEL_MAP = {
    "128k": "standard",
    "192k": "standard",
    "320k": "exhigh",
    "flac": "lossless",
    "flac24bit": "hires",
    "hires": "hires",
    "jyeffect": "jyeffect",
    "sky": "sky",
    "jymaster": "jymaster"
}
const NETEASE_VIP_QUALITY_SET = new Set(['hires', 'jyeffect', 'sky', 'jymaster', 'flac24bit'])

const MUSIC_QUALITY = {
    "kg": ["128k", "320k", "flac", "flac24bit"],
    "tx": ["128k", "320k", "flac", "flac24bit", "hires"],
    "kw": ["128k", "320k", "flac", "flac24bit"],
    "wy": ["128k", "192k", "320k", "flac", "flac24bit", "hires", "jyeffect", "sky", "jymaster"]
}

const {EVENT_NAMES, request, on, send} = globalThis.lx

const httpFetch = (url, options) => {
    return new Promise((resolve, reject) => {
        request(url, options, (err, resp, body) => {
            if (err) return reject(err)
            resp.body = body
            resolve(resp)
        })
    })
}

const getKugouUrl = async (musicInfo, quality) => {
    const hash = musicInfo.SQFileHash || musicInfo.HQFileHash || musicInfo.FileHash || musicInfo.hash || musicInfo.songmid
    if (!hash) throw new Error("无法找到歌曲标识符")
    const level = KUGOU_QUALITY_MAP[quality] || "standard"
    return `${KUGOU_API}?type=mp3&id=${hash}&level=${level}`
}

const getQQUrl = async (musicInfo, quality) => {
    const songMid = musicInfo.songmid
    if (!songMid) throw new Error("缺少songmid")
    const qualityCode = QQ_QUALITY_MAP[quality] || "6"
    const url = `${QQ_API_URL}?mid=${songMid}&quality=${qualityCode}`
    const resp = await httpFetch(url, {
        method: "GET",
        headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; WOW64) AppleWebKit/537.36",
            "Accept": "application/json"
        }
    })
    const body = typeof resp.body === 'string' ? JSON.parse(resp.body) : resp.body
    if (body.code === 200 && body.data?.url) {
        return body.data.url
    }
    throw new Error(body.message || `获取失败 (code: ${body.code})`)
}

const getKWUrl = async (musicInfo, quality) => {
    const rid = musicInfo.rid || musicInfo.hash || musicInfo.songId || musicInfo.id || musicInfo.songmid
    if (!rid) throw new Error("缺少歌曲ID")
    const br = QUALITY_MAP_KW[quality]
    if (!br) throw new Error("不支持的音质")
    const params = {
        f: "web",
        user: "0",
        source: API_CONFIG_KW.source,
        type: "convert_url_with_sign",
        rid: rid,
        br: br
    }
    const queryString = Object.keys(params).map(k => `${k}=${encodeURIComponent(params[k])}`).join("&")
    const url = `${API_CONFIG_KW.baseUrl}?${queryString}`
    const resp = await httpFetch(url, {
        method: "GET",
        timeout: 15000,
        headers: { "User-Agent": "Mozilla/5.0 (Linux; Android) AppleWebKit/537.36" }
    })
    const body = typeof resp.body === 'string' ? JSON.parse(resp.body) : resp.body
    if (body.code === 200 && body.data?.url) {
        return body.data.url
    }
    throw new Error(body.msg || `获取失败 (code: ${body.code})`)
}

const getWyUrl = async (musicInfo, quality) => {
    const songId = musicInfo.songmid || musicInfo.id || musicInfo.hash
    if (!songId) throw new Error("缺少歌曲ID")
    let level = NETEASE_LEVEL_MAP[quality] || "jymaster"
    if (NETEASE_VIP_QUALITY_SET.has(quality)) {
        level = quality
    }
    const url = `${NETEASE_VIP_API}?id=${songId}&level=${level}`
    const resp = await httpFetch(url, {
        method: "GET",
        headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; WOW64) AppleWebKit/537.36",
            "Accept": "application/json"
        }
    })
    const body = typeof resp.body === 'string' ? JSON.parse(resp.body) : resp.body
    if (body.code === 200 && body.data?.url) {
        return body.data.url
    }
    throw new Error(body.msg || `网易获取失败 (code: ${body.code})`)
}

const handleRequest = async (source, musicInfo, quality) => {
    if (source === "kg" || source === "kugou") {
        return await getKugouUrl(musicInfo, quality)
    }
    if (source === "tx") {
        return await getQQUrl(musicInfo, quality)
    }
    if (source === "kw") {
        return await getKWUrl(musicInfo, quality)
    }
    if (source === "wy") {
        return await getWyUrl(musicInfo, quality)
    }
    throw new Error("不支持的音源")
}

const sources = {}
Object.keys(MUSIC_QUALITY).forEach(key => {
    sources[key] = {
        name: key,
        type: "music",
        actions: ["musicUrl"],
        qualitys: MUSIC_QUALITY[key]
    }
})

on(EVENT_NAMES.request, ({action, source, info}) => {
    if (action === "musicUrl") {
        return handleRequest(source, info.musicInfo, info.type)
            .then(data => Promise.resolve(data))
            .catch(err => {
                console.error("[音源错误]", err.message)
                return Promise.reject(err)
            })
    }
    return Promise.reject("不支持的操作")
})

send(EVENT_NAMES.inited, {
    status: true,
    openDevTools: false,
    sources: sources
})