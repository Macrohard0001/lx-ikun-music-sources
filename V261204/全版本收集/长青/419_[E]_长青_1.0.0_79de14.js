/**
 * @name       长青
 * @description 长青音源（支持酷我、酷狗）
 * @version     1.0.0
 * @author      瓜瓜
 * @platforms   kw,kg
 * ==================================
 *
 * 可用工具函数：
 * httpRequest(url, method, headers, body) - 返回 Promise
 * resolve(url)  - 返回成功结果给 Java
 * reject(msg)   - 返回错误信息给 Java
 */

function mapQuality(quality) {
    var map = {
        "128k": "standard",
        "320k": "exhigh",
        "flac": "lossless",
        "flac24bit": "lossless",
        "hires": "lossless",
        "atmos": "lossless",
        "master": "lossless"
    };
    return map[quality] || "lossless";
}

function getMusicUrl(songId, platform, quality) {
    var mappedQuality = mapQuality(quality);
    var apiUrl = "";

    if (platform === "kw") {
        apiUrl = "https://musicapi.haitangw.net/music/kw.php?type=json&id=" + songId + "&level=" + mappedQuality;
    } else if (platform === "kg") {
        apiUrl = "https://music.haitangw.cc/kgqq/kg.php?type=url&id=" + songId + "&level=" + mappedQuality;
    } else {
        reject("不支持的平台: " + platform);
        return;
    }

    httpRequest(apiUrl, 'GET', {}, null)
    .then(function(result) {
        try {
            var data = JSON.parse(result.body);
            var url = "";
            if (data && data.data && data.data.url) {
                url = data.data.url;
            }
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
