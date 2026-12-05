/*!
 * @name         👖裤佬SVIP音源(二改整合版)
 * @description  基于安妮独家音源v4 + 星海音乐源v3.2.12 重构，v3.1.0 起按墨澜聚合音源 + 星海音乐源架构重写代码组织
 * @description  官网 https://Jsnzkpg.github.io
 * @version      v3.1.0
 * @author       裤佬 | 安妮 | 星海 | 墨澜
 * @homepage     https://Jsnzkpg.github.io
 * @license      仅供学习交流，请支持正版
 * @update       2026-12-01
 * @changelog
 *    1. 按墨澜 + 星海架构重写：用户配置区 / URL_CONFIG / 集中消息表 / 工具层 / 缓存层 / 网络层 / 核心层 / 事件层 / 启动层
 *    2. 引入 buildUrl、requestWithFallback、safeParseBody、processKwEncryptedUrl、extraCache 等公共能力
 *    3. 事件分发改为 switch(action)，启动改为 IIFE 并输出诊断日志
 *    4. 完整保留五平台覆盖、全部取流回退链、QSVIP 搜索与 SVIP 高音质能力
 */

const { EVENT_NAMES, request, on, send, env, version } = globalThis.lx;

// ==================== 用户配置区域 ====================
// 若需使用 ChKSz 接口（网易 SVIP / QQ 高音质），填入 apikey；留空则自动跳过该通道
const CHKSZ_CONFIG = {
    apikey: '',
    enableNetease: true,
    enableQQ: true,
};

// 酷我加密无损链接代理解密配置
const KW_DECRYPT_PROXY = {
    url: '',
    allowEncryptedLossless: false,
    urlParamName: 'url',
    ekeyParamName: 'ekey',
};

// ==================== URL 配置（星海式域名 / 路径分离） ====================
const URL_CONFIG = {
    domains: {
        kgAnnie: 'https://api.music.lerd.dpdns.org',
        txVkeys: 'https://api.vkeys.cn',
        kwMobi: 'http://nmobi.kuwo.cn',
        wyWeb: 'https://c.wwwweb.top',
        xhPrimary: 'https://yy.zddyr.top',
        xhFallback: 'https://zrcdy.dpdns.org',
        gdStudio: 'https://music-api.gdstudio.xyz',
        chksz: 'https://api.chksz.com',
        qsVip: 'https://api.qs.vip',
        qsVipFallback: 'https://api.qs.la',
    },
    paths: {
        kgAnnie: '/kg',
        txVkeys: '/v2/music/tencent/geturl',
        kwMobi: '/mobi.s',
        wyWeb: '/music/url',
        backend: '/lx/api/',
        gdApi: '/api.php',
        chkszWy: '/api/163_music',
        chkszTx: '/api/qq_music',
        qsVip: '/music/',
    },
    gdParams: 'use_xbridge3=true&loader_name=forest&need_sec_link=1&sec_link_scene=im&theme=light',
};

const buildUrl = (domainKey, pathKey, extraQuery = '') => {
    const domain = URL_CONFIG.domains[domainKey];
    const path = URL_CONFIG.paths[pathKey] || '';
    if (!domain) throw new Error(`URL配置错误: ${domainKey}`);
    let url = domain + path;
    if (extraQuery) url += (url.includes('?') ? '&' : '?') + extraQuery.replace(/^[?&]/, '');
    return url;
};

// 主域名被 DNS 污染 / 5xx 时按序回退（仅用于搜索接口，取流链仍显式列出各后端）
const fallbackChain = (urls) => [...new Set(urls.filter(Boolean))];

const requestWithFallback = (urls, options, callback) => {
    const chain = fallbackChain(urls);
    if (chain.length <= 1) return request(chain[0] || '', options, callback);
    const tryAt = (i) => {
        request(chain[i], options, (err, resp) => {
            const failed = !!err || !resp ||
                (typeof resp.statusCode === 'number' && resp.statusCode >= 500);
            if (!failed || i + 1 >= chain.length) return callback(err, resp);
            tryAt(i + 1);
        });
    };
    tryAt(0);
};

// ==================== 常量定义 ====================
const SCRIPT_VERSION = 'v3.1.0';
const SCRIPT_NAME = 'KuLaoSVIPSource';

const PLATFORMS = ['wy', 'tx', 'kw', 'kg', 'mg'];
const PLATFORM_NAMES = {
    wy: '网易云音乐', tx: 'QQ音乐', kw: '酷我音乐', kg: '酷狗音乐', mg: '咪咕音乐',
};
const SOURCE_MAP = { wy: 'netease', tx: 'qq', kw: 'kw', kg: 'kg', mg: 'migu' };

const MUSIC_QUALITIES = {
    wy: ['128k', '192k', '320k', 'flac', 'flac24bit', 'hires', 'jyeffect', 'sky', 'jymaster'],
    tx: ['128k', '192k', '320k', 'flac', 'flac24bit', 'hires', 'atmos', 'master'],
    kw: ['128k', '320k', 'flac', 'flac24bit', 'hires'],
    kg: ['128k', '320k', 'flac', 'flac24bit', 'hires'],
    mg: ['128k', '320k', 'flac', 'flac24bit'],
};

const QUALITY_ORDER = ['jymaster', 'sky', 'jyeffect', 'master', 'hires', 'flac24bit', 'atmos', 'flac', '320k', '192k', '128k'];

const QUALITY_MAP = {
    kg: { '128k': '128k', '320k': '320k', 'flac': 'flac', 'flac24bit': 'flac24bit', 'hires': 'flac24bit' },
    tx: { '128k': '6', '192k': '7', '320k': '8', 'flac': '10', 'flac24bit': '11', 'hires': '11', 'atmos': '13', 'master': '14' },
    kw: { '128k': '128kmp3', '320k': '320kmp3', 'flac': '2000kflac', 'flac24bit': '4000kflac', 'hires': '4000kflac' },
    wy: { '128k': '128k', '192k': '128k', '320k': '320k', 'flac': 'flac', 'flac24bit': 'flac24bit', 'hires': 'hires', 'jyeffect': 'hires', 'sky': 'atmos', 'jymaster': 'master' },
    mg: { '128k': '128k', '320k': '320k', 'flac': 'flac', 'flac24bit': 'flac24bit' },
};
const GD_BR_MAP = { '128k': '128', '192k': '192', '320k': '320', 'flac': '740', 'flac24bit': '999', 'hires': '999' };
const CHKSZ_WY_LEVEL = { '128k': 'standard', '192k': 'exhigh', '320k': 'exhigh', 'flac': 'lossless', 'flac24bit': 'hires', 'hires': 'hires', 'jyeffect': 'jyeffect', 'sky': 'sky', 'jymaster': 'jymaster' };
const CHKSZ_TX_SIZE = { '128k': '128k', '192k': '320k', '320k': '320k', 'flac': 'flac', 'flac24bit': 'hires', 'hires': 'hires', 'atmos': 'master', 'master': 'master' };

// ==================== 集中消息表（墨澜式字符串集中管理） ====================
const MSG = {
    unsupportedSource: (s) => `不支持的音乐源: ${s}`,
    unsupportedPlatform: (p) => `不支持的平台: ${p}`,
    unsupportedAction: (a) => `不支持的操作: ${a}`,
    incompleteParams: '参数不完整',
    missingKgHash: '缺少酷狗歌曲hash',
    missingTxMid: '缺少QQ songmid',
    missingKwId: '缺少酷我歌曲ID',
    missingWyId: '缺少网易歌曲ID',
    missingSongId: '缺少歌曲标识符',
    missingQqMid: '缺少QQ mid',
    noKwQuality: '不支持的酷我音质',
    chkszNoKey: 'ChKSz未配置apikey',
    chkszWyNoQuality: (q) => `ChKSz不支持网易音质:${q}`,
    chkszTxNoQuality: (q) => `ChKSz不支持QQ音质:${q}`,
    allFailed: (e) => `所有接口均失败: ${e}`,
    searchFailed: 'QSVIP搜索全部失败',
    searchError: 'QSVIP搜索异常',
    invalidUrl: '返回无效URL',
    inited: '音源初始化完成',
};

// ==================== 工具函数层 ====================
function isBuffer(obj) {
    return obj && typeof obj === 'object' &&
        ((typeof Buffer !== 'undefined' && Buffer.isBuffer(obj)) ||
        (typeof obj.constructor === 'function' && obj.constructor.name === 'Buffer'));
}

function safeParseBody(body) {
    if (typeof body === 'string') {
        const t = body.trim();
        if (/^[{["]/.test(t)) { try { return JSON.parse(t); } catch (e) {} }
        return body;
    }
    if (typeof body === 'object' && body !== null) {
        try { if (typeof body.toString === 'function' && body.toString() !== '[object Object]') body = body.toString('utf-8'); } catch (e) {}
        if (typeof body === 'object' && !isBuffer(body)) return body;
    }
    try {
        if (isBuffer(body)) {
            if (globalThis.lx?.utils?.buffer?.bufToString) body = globalThis.lx.utils.buffer.bufToString(body, 'utf-8');
            else if (typeof Buffer !== 'undefined') body = Buffer.from(body).toString('utf-8');
            else body = String(body);
        }
    } catch (e) {}
    if (typeof body === 'string') {
        const t = body.trim();
        if (/^[{["]/.test(t)) { try { return JSON.parse(t); } catch (e) {} }
    }
    return body;
}

const httpFetch = (url, options = {}) => new Promise((resolve, reject) => {
    request(url, { timeout: 5000, ...options }, (err, resp) => {
        if (err) return reject(err);
        resolve({ statusCode: resp.statusCode, headers: resp.headers || {}, body: safeParseBody(resp.body) });
    });
});

function buildQuery(params) {
    return Object.keys(params)
        .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`)
        .join('&');
}

function mapQuality(quality, avail) {
    if (avail.includes(quality)) return quality;
    for (const q of QUALITY_ORDER) if (avail.includes(q)) return q;
    return avail[0] || '128k';
}

function getSongId(info) {
    return info?.hash || info?.songmid || info?.id || info?.rid || '';
}

function simpleGetQueryParam(url, key) {
    if (typeof url !== 'string' || !url) return null;
    const qIdx = url.indexOf('?');
    if (qIdx < 0) return null;
    let query = url.substring(qIdx + 1);
    const hashIdx = query.indexOf('#');
    if (hashIdx >= 0) query = query.substring(0, hashIdx);
    for (const p of query.split('&')) {
        const eq = p.indexOf('=');
        if (eq < 0) continue;
        if (p.substring(0, eq) === key) {
            try { return decodeURIComponent(p.substring(eq + 1)); } catch (e) { return p.substring(eq + 1); }
        }
    }
    return null;
}

// 酷我加密无损链接处理（星海式独立工具）
function processKwEncryptedUrl(data, source) {
    if (source !== 'kw' || !KW_DECRYPT_PROXY.allowEncryptedLossless) return data?.url || '';
    let ekey = null;
    if (data?.ekey) ekey = (typeof data.ekey === 'string' ? data.ekey : String(data.ekey)).trim();
    if (!ekey && typeof data?.url === 'string') ekey = simpleGetQueryParam(data.url, 'ekey');
    if (!ekey || !KW_DECRYPT_PROXY.url) return data?.url || '';
    const rawUrl = typeof data.url === 'string' ? data.url : String(data.url);
    try {
        return `${KW_DECRYPT_PROXY.url}?${KW_DECRYPT_PROXY.urlParamName}=${encodeURIComponent(rawUrl)}&${KW_DECRYPT_PROXY.ekeyParamName}=${encodeURIComponent(ekey)}`;
    } catch (e) {
        return rawUrl;
    }
}

// ==================== 缓存层 ====================
const cache = new Map();
const extraCache = new Map();
const CACHE_TTL = 6 * 60 * 60 * 1000;
const MAX_CACHE_SIZE = 500;

function getCache(key) {
    const entry = cache.get(key);
    if (!entry) return null;
    if (Date.now() - entry.time > CACHE_TTL) { cache.delete(key); return null; }
    return entry.data;
}

function setCache(key, data) {
    cache.set(key, { data, time: Date.now() });
    if (cache.size > MAX_CACHE_SIZE) {
        const first = cache.keys().next().value;
        if (first) cache.delete(first);
    }
}

// ==================== 网络接口层：各平台 URL 解析器 ====================

/* ---- 酷狗（安妮代理） ---- */
async function resolveKgAnnie(info, quality) {
    const hash = info.SQFileHash || info.HQFileHash || info.FileHash || info.hash || info.songmid;
    if (!hash) throw new Error(MSG.missingKgHash);
    const type = QUALITY_MAP.kg[quality] || '128k';
    const resp = await httpFetch(buildUrl('kgAnnie', 'kgAnnie'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, musicInfo: { source: 'kg', hash } }),
    });
    if (resp.body?.code === 200 && resp.body?.data?.url) return resp.body.data.url;
    throw new Error(resp.body?.message || `酷狗安妮获取失败(code:${resp.body?.code})`);
}

/* ---- QQ（安妮 vkeys） ---- */
async function resolveTxVkeys(info, quality) {
    const mid = info.songmid;
    if (!mid) throw new Error(MSG.missingTxMid);
    const qc = QUALITY_MAP.tx[quality] || '6';
    const resp = await httpFetch(`${buildUrl('txVkeys', 'txVkeys')}?mid=${mid}&quality=${qc}`);
    if (resp.body?.code === 200 && resp.body?.data?.url) return resp.body.data.url;
    throw new Error(resp.body?.message || `QQ vkeys获取失败(code:${resp.body?.code})`);
}

/* ---- 酷我（安妮 mobi） ---- */
async function resolveKwMobi(info, quality) {
    const rid = info.rid || info.hash || info.songmid || info.id;
    if (!rid) throw new Error(MSG.missingKwId);
    const br = QUALITY_MAP.kw[quality];
    if (!br) throw new Error(MSG.noKwQuality);
    const params = {
        f: 'web', user: '0',
        source: 'kwplayerhd_ar_4.3.0.8_tianbao_T1A_qirui.apk',
        type: 'convert_url_with_sign', rid, br,
    };
    const resp = await httpFetch(`${buildUrl('kwMobi', 'kwMobi')}?${buildQuery(params)}`);
    if (resp.body?.code === 200 && resp.body?.data?.url) return resp.body.data.url;
    throw new Error(resp.body?.msg || `酷我mobi获取失败(code:${resp.body?.code})`);
}

/* ---- 网易（安妮 c.wwwweb.top） ---- */
async function resolveWyWeb(info, quality) {
    const id = info.songmid || info.id || info.hash;
    if (!id) throw new Error(MSG.missingWyId);
    const level = QUALITY_MAP.wy[quality] || 'flac';
    const resp = await httpFetch(buildUrl('wyWeb', 'wyWeb'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: { source: 'wy', musicId: id, quality: level },
    });
    const b = resp.body;
    if (b?.code === 200 && b?.url) return b.url;
    throw new Error(b?.message || `网易web获取失败(code:${b?.code})`);
}

/* ---- 星海后端接口（多平台通用） ---- */
async function resolveXhBackend(platform, info, quality, baseUrl) {
    const source = SOURCE_MAP[platform] || platform;
    const params = { source, quality: quality || '' };
    params.songmid = info.songmid || info.id || '';
    params.name = info.name || '';
    params.singer = info.singer || '';
    params.albumName = info.albumName || info.album || '';
    params.interval = info.interval || '';

    if (platform === 'kg') {
        const types = info._types || {};
        params.mainHash = info.hash || '';
        if (types[quality]?.hash) params.hash = types[quality].hash;
        params.albumId = info.albumId || '';
    }

    const resp = await httpFetch(`${baseUrl}?${buildQuery(params)}`);
    const data = resp.body;
    if (data?.code === 200 && data?.url) {
        if (platform === 'kw') return processKwEncryptedUrl(data, 'kw');
        return data.url;
    }
    throw new Error(data?.msg || `星海后端获取失败(code:${data?.code})`);
}

/* ---- 星海 GD Studio（网易高音质） ---- */
async function resolveWyGdStudio(info, quality) {
    const id = info.songmid || info.id || info.hash;
    if (!id) throw new Error(MSG.missingWyId);
    const br = GD_BR_MAP[quality] || '320';
    const base = buildUrl('gdStudio', 'gdApi');
    const url = `${base}?${URL_CONFIG.gdParams}&types=url&source=netease&id=${id}&br=${br}`;
    const resp = await httpFetch(url);
    if (resp.body?.url) return resp.body.url;
    if (quality === 'hires' || quality === 'flac24bit') {
        const fallbackUrl = `${base}?${URL_CONFIG.gdParams}&types=url&source=netease&id=${id}&br=740`;
        const resp2 = await httpFetch(fallbackUrl);
        if (resp2.body?.url) return resp2.body.url;
    }
    throw new Error(resp.body?.msg || 'GD Studio获取失败');
}

/* ---- 星海 ChKSz（网易 SVIP / QQ 高音质） ---- */
async function resolveWyChksz(info, quality) {
    const apikey = CHKSZ_CONFIG.apikey;
    if (!apikey) throw new Error(MSG.chkszNoKey);
    const id = info.songmid || info.id || info.hash;
    if (!id) throw new Error(MSG.missingWyId);
    const level = CHKSZ_WY_LEVEL[quality];
    if (!level) throw new Error(MSG.chkszWyNoQuality(quality));
    const resp = await httpFetch(`${buildUrl('chksz', 'chkszWy')}?id=${id}&level=${level}&apikey=${encodeURIComponent(apikey)}`);
    if (resp.body?.code === 200 && resp.body?.data?.url) return resp.body.data.url;
    throw new Error(resp.body?.msg || 'ChKSz网易获取失败');
}

async function resolveTxChksz(info, quality) {
    const apikey = CHKSZ_CONFIG.apikey;
    if (!apikey) throw new Error(MSG.chkszNoKey);
    const mid = info.songmid || info.id;
    if (!mid) throw new Error(MSG.missingQqMid);
    const size = CHKSZ_TX_SIZE[quality];
    if (!size) throw new Error(MSG.chkszTxNoQuality(quality));
    const resp = await httpFetch(`${buildUrl('chksz', 'chkszTx')}?mid=${mid}&size=${size}&type=json&apikey=${encodeURIComponent(apikey)}`);
    if (resp.body?.code === 200 && resp.body?.url) return resp.body.url;
    throw new Error(resp.body?.msg || 'ChKSz QQ获取失败');
}

/* ---- 裤佬 QSVIP 搜索（主备域名自动回退） ---- */
async function searchQsVip(keywords, page = 1, pageSize = 30) {
    if (!keywords) return { isEnd: true, list: [] };
    const urls = [
        `${buildUrl('qsVip', 'qsVip')}?act=search&keywords=${encodeURIComponent(keywords)}&page=${page}&pagesize=${pageSize}&type=music`,
        `${buildUrl('qsVipFallback', 'qsVip')}?act=search&keywords=${encodeURIComponent(keywords)}&page=${page}&pagesize=${pageSize}&type=music`,
    ];
    let lastErr = null;
    for (const url of urls) {
        try {
            const resp = await httpFetch(url);
            const data = resp.body;
            if (data?.code === 200 && Array.isArray(data?.data?.list)) {
                const list = data.data.list.map((item) => ({
                    id: item.id || '',
                    songmid: item.id || '',
                    hash: item.id || '',
                    name: item.name || '',
                    singer: item.singer || item.artist || '',
                    albumName: item.albumName || item.album || '',
                    duration: item.duration || 0,
                    pic: item.pic || item.cover || '',
                }));
                const total = Number(data.data.total) || list.length;
                return { isEnd: list.length < pageSize, list, total };
            }
            lastErr = new Error(data?.msg || MSG.searchError);
        } catch (e) {
            lastErr = e;
        }
    }
    throw lastErr || new Error(MSG.searchFailed);
}

// ==================== 核心层：获取音乐 URL（按平台回退链） ====================
const BACKEND_PRIMARY = buildUrl('xhPrimary', 'backend');
const BACKEND_FALLBACK = buildUrl('xhFallback', 'backend');

const FALLBACK_CHAINS = {
    wy: [
        { name: 'ChKSz网易', fn: (info, q) => resolveWyChksz(info, q) },
        { name: 'GD Studio', fn: (info, q) => resolveWyGdStudio(info, q) },
        { name: 'c.wwwweb.top', fn: (info, q) => resolveWyWeb(info, q) },
        { name: '星海后端', fn: (info, q) => resolveXhBackend('wy', info, q, BACKEND_PRIMARY) },
        { name: '星海后端(备)', fn: (info, q) => resolveXhBackend('wy', info, q, BACKEND_FALLBACK) },
    ],
    tx: [
        { name: 'ChKSz QQ', fn: (info, q) => resolveTxChksz(info, q) },
        { name: 'vkeys QQ', fn: (info, q) => resolveTxVkeys(info, q) },
        { name: '星海后端', fn: (info, q) => resolveXhBackend('tx', info, q, BACKEND_PRIMARY) },
        { name: '星海后端(备)', fn: (info, q) => resolveXhBackend('tx', info, q, BACKEND_FALLBACK) },
    ],
    kw: [
        { name: '星海后端', fn: (info, q) => resolveXhBackend('kw', info, q, BACKEND_PRIMARY) },
        { name: '酷我mobi', fn: (info, q) => resolveKwMobi(info, q) },
        { name: '星海后端(备)', fn: (info, q) => resolveXhBackend('kw', info, q, BACKEND_FALLBACK) },
    ],
    kg: [
        { name: '酷狗安妮', fn: (info, q) => resolveKgAnnie(info, q) },
        { name: '星海后端', fn: (info, q) => resolveXhBackend('kg', info, q, BACKEND_PRIMARY) },
        { name: '星海后端(备)', fn: (info, q) => resolveXhBackend('kg', info, q, BACKEND_FALLBACK) },
    ],
    mg: [
        { name: '星海后端', fn: (info, q) => resolveXhBackend('mg', info, q, BACKEND_PRIMARY) },
        { name: '星海后端(备)', fn: (info, q) => resolveXhBackend('mg', info, q, BACKEND_FALLBACK) },
    ],
};

async function fetchMusicUrl(platform, info, quality) {
    const actualQuality = mapQuality(quality, MUSIC_QUALITIES[platform] || ['128k', '320k', 'flac']);
    const id = info.hash || info.songmid || info.id;
    if (!id) throw new Error(MSG.missingSongId);

    const chain = FALLBACK_CHAINS[platform];
    if (!chain) throw new Error(MSG.unsupportedPlatform(platform));

    const errors = [];
    for (const provider of chain) {
        try {
            const url = await provider.fn(info, actualQuality);
            if (typeof url === 'string' && /^https?:\/\//i.test(url.trim())) {
                setCache(id, { provider: provider.name });
                extraCache.set(id, { provider: provider.name });
                return url.trim();
            }
            errors.push(`${provider.name}: ${MSG.invalidUrl}`);
        } catch (e) {
            errors.push(`${provider.name}: ${e.message}`);
        }
    }
    throw new Error(MSG.allFailed(errors.join('; ')));
}

// ==================== 事件层：请求分发 ====================
on(EVENT_NAMES.request, async ({ action, source, info }) => {
    if (!source || !PLATFORMS.includes(source)) throw new Error(MSG.unsupportedSource(source));

    switch (action) {
        case 'search': {
            const keywords = info?.text || '';
            const page = info?.page || 1;
            const pageSize = info?.limit || 30;
            return searchQsVip(keywords, page, pageSize);
        }
        case 'musicUrl': {
            if (!info?.musicInfo || !info?.type) throw new Error(MSG.incompleteParams);
            return fetchMusicUrl(source, info.musicInfo, info.type);
        }
        case 'lyric':
            return { lyric: '', tlyric: '' };
        case 'pic':
            return null;
        default:
            throw new Error(MSG.unsupportedAction(action));
    }
});

// ==================== 启动层（IIFE + 诊断日志） ====================
(async () => {
    const sources = {};
    PLATFORMS.forEach((p) => {
        sources[p] = {
            name: PLATFORM_NAMES[p],
            type: 'music',
            actions: ['search', 'musicUrl', 'lyric', 'pic'],
            qualitys: MUSIC_QUALITIES[p],
        };
    });
    send(EVENT_NAMES.inited, { status: true, openDevTools: false, sources });

    try {
        console.log(`[${SCRIPT_NAME} ${SCRIPT_VERSION}] ${MSG.inited}`);
        console.log(`[${SCRIPT_NAME}] 平台 ${PLATFORMS.length} 个: ${PLATFORMS.join(', ')}`);
        console.log(`[${SCRIPT_NAME}] 动作 4 种: search / musicUrl / lyric / pic`);
        console.log(`[${SCRIPT_NAME}] 回退链 ${Object.keys(FALLBACK_CHAINS).length} 组，接口合计 ${Object.values(FALLBACK_CHAINS).reduce((n, c) => n + c.length, 0)} 条`);
        console.log(`[${SCRIPT_NAME}] ChKSz ${CHKSZ_CONFIG.apikey ? '已配置' : '未配置'}，酷我解密代理 ${KW_DECRYPT_PROXY.allowEncryptedLossless ? '已开启' : '未开启'}`);
    } catch (e) {}
})();
