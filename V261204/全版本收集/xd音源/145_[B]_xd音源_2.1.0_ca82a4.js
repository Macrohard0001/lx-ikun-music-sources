/*!
 * @name xd音源
 * @description xd音源，畅听七方平台旋律，多音质随心选
 * @version 2.1.0
 * @author xd
 */
const SCRIPT_VERSION = "2.1.0-get";

const DEV_ENABLE = false
const UPDATE_ENABLE = true
const API_URL = "https://xd.xm5201314.top/v1/index.php"
const API_KEY = "de0749e5867c771a8c4ed02da88b17af"
const SCRIPT_MD5 = "1109a36bbaca7770bec0cd79531d5af3";
const MUSIC_QUALITY = JSON.parse('{"kg":["128k","320k","flac","flac24bit","hires","atmos","master"],"kw":["128k","320k","flac","flac24bit","hires"],"mg":["128k","320k","flac","flac24bit","hires"],"wy":["128k","320k","flac","flac24bit","hires","atmos","master"],"tx":["128k","320k","flac","flac24bit","hires","atmos","atmos_plus","master"],"bilibili":["128k","320k","flac"],"qishui":["128k","320k","flac"]}');

const MUSIC_SOURCE = Object.keys(MUSIC_QUALITY);
const {EVENT_NAMES, request, on, send, utils, env, version} = globalThis.lx;

const httpFetch = (url, options = {method: "GET"}) => {
    return new Promise((resolve, reject) => {
        request(url, options, (err, resp) => {
            if (err) return reject(err);
            resolve(resp);
        });
    });
};

// 从响应对象里抠出数据（不同引擎字段名不一：body / data / text，Buffer / 字符串 / 对象都兜住）
const extractBody = (resp) => {
    if (resp == null) return null;
    let b = resp.body ?? resp.data ?? resp.text ?? resp.response ?? null;
    if (b == null) return null;
    if (typeof b === "object" && !Array.isArray(b)) {
        // 已是对象（或 Buffer/ArrayBuffer）
        if (typeof b.toString === "function" && (b.type === "Buffer" || b instanceof Uint8Array)) {
            try { b = b.toString("utf-8"); } catch (e) { /* ignore */ }
        }
        return b;
    }
    return b;
};

const handleGetMusicUrl = async (source, musicInfo, quality) => {
    const songId = musicInfo.hash ?? musicInfo.songmid;
    // 全部参数走 GET URL（部分PC端引擎 POST body 会被二次序列化，GET 彻底绕开）
    const reqUrl =
        `${API_URL}/music/url` +
        `?key=${encodeURIComponent(API_KEY)}` +
        `&source=${encodeURIComponent(source)}` +
        `&musicId=${encodeURIComponent(String(songId))}` +
        `&quality=${encodeURIComponent(quality)}`;
    const resp = await httpFetch(reqUrl, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "User-Agent": `${
                env ? `lx-music-${env}/${version}` : `lx-music-request/${version}`
            }`,
            "X-Api-Key": API_KEY,
        },
    });
    let body = extractBody(resp);
    // 字符串响应手动解析
    if (typeof body === "string") {
        try { body = JSON.parse(body); } catch (e) { body = null; }
    }
    if (!body || typeof body !== "object" || isNaN(Number(body.code))) {
        // 把真实响应暴露出来，不再笼统 unknow error
        const raw = resp ? (resp.body ?? resp.data ?? resp.text) : null;
        const st = resp ? (resp.statusCode ?? resp.status ?? "?") : "?";
        const prev = typeof raw === "object" ? JSON.stringify(raw) : String(raw ?? "");
        throw new Error(`xd响应异常 http=${st} body=${prev.slice(0, 120)}`);
    }
    if (env !== "mobile") console.groupEnd();
    switch (Number(body.code)) {
        case 200:
            return body.url;
        case 403:
            throw new Error("鉴权失败");
        case 429:
            throw new Error("请求过速");
        case 500:
            throw new Error(`获取URL失败, ${body.message ?? "未知错误"}`);
        default:
            throw new Error(body.message ?? "未知错误");
    }
};

const checkUpdate = async () => {
    const request = await httpFetch(
        `${API_URL}/script/lxmusic?checkUpdate=${SCRIPT_MD5}&key=${API_KEY}`,
        {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "User-Agent": `${
                    env ? `lx-music-${env}/${version}` : `lx-music-request/${version}`
                }`,
            },
        }
    );
    const {body} = request;

    if (!body || body.code !== 200) console.log("checkUpdate failed");
    else {
        if (body.data != null) {
            globalThis.lx.send(lx.EVENT_NAMES.updateAlert, {
                log: body.data.updateMsg,
                updateUrl: body.data.updateUrl,
            });
        }
    }
};

const musicSources = {};
MUSIC_SOURCE.forEach((item) => {
    musicSources[item] = {
        name: item,
        type: "music",
        actions: ["musicUrl"],
        qualitys: MUSIC_QUALITY[item],
    };
});

on(EVENT_NAMES.request, ({action, source, info}) => {
    switch (action) {
        case "musicUrl":
            return handleGetMusicUrl(source, info.musicInfo, info.type)
                .then((data) => Promise.resolve(data))
                .catch((err) => Promise.reject(err));
        default:
            return Promise.reject("action not support");
    }
});

if (UPDATE_ENABLE) checkUpdate();

send(EVENT_NAMES.inited, {
    status: true,
    openDevTools: DEV_ENABLE,
    sources: musicSources,
});