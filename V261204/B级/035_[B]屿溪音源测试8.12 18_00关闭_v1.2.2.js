/**
 * @name 屿溪音源测试8.12 18:00关闭
 * @description 返回慢的和狗屎一样 酷狗可能会死
 * @version v1.2.2
 * @author YnX
 */
const { EVENT_NAMES, request, on, send } = globalThis.lx;

const CONFIG = {
    apiUrl: "http://ynx.de5.net/Shop/api.php", // 替换成你的php接口地址
    apiKey: "YNX_2363768762_m61h4jhz9o1o6h6mg" // 和php里一致的32位x-api-key
};

const SOURCE_QUALITY_LIST = {
    kg: ["128k", "320k", "flac", "flac24bit", "hires", "atmos", "master"],
    tx: ["128k", "320k", "flac", "flac24bit", "atmos", "atmos_plus", "master"],
    wy: ["128k", "320k", "flac", "flac24bit", "hires", "atmos", "master"],
    kw: ["128k", "320k", "flac", "flac24bit", "atmos", "atmos_plus", "master"],
    mg: ["128k"]
};
const PLATFORM_NAME = {
    kg: "酷狗音乐",
    tx: "QQ音乐",
    wy: "网易云音乐",
    kw: "酷我音乐",
    mg: "咪咕音乐"
};

// 请求封装
const httpFetch = (url, opt = {}) => new Promise((resolve, reject) => {
    try {
        const headers = {
            "x-api-key": CONFIG.apiKey,
            "Content-Type": "application/json",
            ...opt.headers
        };
        request(url, { ...opt, headers, timeout: 8000 }, (err, resp) => {
            if (err) return reject(`网络请求失败：${err}`);
            try {
                const body = typeof resp.body === "string" ? JSON.parse(resp.body) : resp.body;
                resolve({ body, rawText: resp.body });
            } catch (parseErr) {
                reject(`JSON解析失败，原始返回：${resp.body}`);
            }
        });
    } catch (e) {
        reject(`请求初始化异常: ${e.message}`);
    }
});

async function getUrl(source, musicInfo, lxQuality) {
    try {
        console.log("[完整歌曲信息]", source, musicInfo);
        let rid = "";
        switch(source) {
            case "kg":
                rid = musicInfo.hash || musicInfo.songmid || musicInfo.id || "";
                break;
            case "kw":
                rid = musicInfo.songmid || musicInfo.id || musicInfo.mediaId || "";
                break;
            case "tx":
                rid = musicInfo.songmid || musicInfo.id || "";
                break;
            case "wy":
                rid = musicInfo.id || musicInfo.songmid || "";
                break;
            case "mg":
                rid = musicInfo.id || musicInfo.songmid || "";
                break;
        }
        rid = String(rid).trim();
        console.log("[提取到歌曲ID]", rid);

        if (!rid) throw new Error(`【${source}】未获取到歌曲唯一标识`);

        // 手动拼接参数，抛弃不兼容的 URLSearchParams
        const paramsArr = [
            `source=${encodeURIComponent(source)}`,
            `rid=${encodeURIComponent(rid)}`,
            `quality=${encodeURIComponent(lxQuality)}`
        ];
        const reqUrl = `${CONFIG.apiUrl}?${paramsArr.join("&")}`;
        console.log("[请求接口地址]", reqUrl);
        
        const res = await httpFetch(reqUrl);
        const data = res.body;
        console.log("[后端返回数据]", data);

        if (data.code !== 0 || !data.data?.url) {
            throw new Error(`后端解析失败 code:${data.code} msg:${data.msg || "无可用播放链接"}`);
        }
        return data.data.url;
    } catch (innerErr) {
        // 打印函数内部所有层级错误
        console.error("[getUrl内部详细错误]", innerErr.stack || innerErr.toString());
        throw innerErr;
    }
}

on(EVENT_NAMES.request, async ({ action, source, info }) => {
    try {
        if (!SOURCE_QUALITY_LIST[source]) throw new Error(`不支持音源:${source}`);
        if (action !== "musicUrl") throw new Error("仅支持获取播放链接");
        return await getUrl(source, info.musicInfo, info.type);
    } catch (err) {
        console.error("[MXPY-YNX-ERROR]", source, err.stack || err.toString());
        throw err;
    }
});

(async () => {
    const sources = {};
    Object.keys(SOURCE_QUALITY_LIST).forEach(key => {
        sources[key] = {
            name: PLATFORM_NAME[key],
            type: "music",
            actions: ["musicUrl"],
            qualitys: SOURCE_QUALITY_LIST[key]
        };
    });
    send(EVENT_NAMES.inited, { status: true, sources });
    console.log("音源初始化完成");
})();
