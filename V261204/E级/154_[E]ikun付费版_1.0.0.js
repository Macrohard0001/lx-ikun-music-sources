
/**
 * @name      ikun付费版
 * @description ikun付费音源，支持酷我、网易云、酷狗、QQ音乐
 * @version     1.0.0
 * @author      瓜瓜
 * @platforms   kw,wy,kg,tx
 * ==================================
 *
 * 可用工具函数：
 * httpRequest(url, method, headers, body) - 返回 Promise
 * resolve(url)  - 返回成功结果给 Java
 * reject(msg)   - 返回错误信息给 Java
 */

function mapQuality(quality) {
    var map = {
        "128k": "128k",
        "320k": "320k",
        "flac": "flac",
        "flac24bit": "flac24bit",
        "hires": "hires",
        "atmos": "atmos",
        "master": "master"
    };
    return map[quality] || quality;
}

function getMusicUrl(songId, platform, quality) {
    var mappedQuality = mapQuality(quality);
    var apiUrl = "https://c.wwwweb.top/music/url";
    var body = JSON.stringify({
        source: platform,
        musicId: songId,
        quality: mappedQuality
    });

    httpRequest(apiUrl, "POST", {
        "Content-Type": "application/json",
        "X-Api-Key": "",
        "User-Agent": "lx-music-mobile/2.0.0"
    }, body)
    .then(function(result) {
        try {
            var data = JSON.parse(result.body);
            var url = data.url || "";
            if (url && url.indexOf("http") === 0) {
                resolve(url);
            } else {
                reject("无效链接");
            }
        } catch(e) {
            reject("解析失败: " + e.message);
        }
    })
    .catch(function(err) {
        reject("请求失败: " + err.message);
    });
}
    