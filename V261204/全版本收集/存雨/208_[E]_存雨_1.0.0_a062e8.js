/**
 * @name       存雨
 * @description 存雨音源（支持酷我、酷狗）
 * @version     1.0.0
 * @author      瓜瓜
 * @platforms   wy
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
        "hires": "hires",
        "atmos": "jyeffect",
        "master": "jymaster"
    };
    return map[quality] || "lossless";
}

function getMusicUrl(songId, platform, quality) {
    var mappedQuality = mapQuality(quality);
    var apiUrl = "https://www.cunyuapi.top/163music_play?id=" + songId + "&quality=" + mappedQuality;

    httpRequest(apiUrl, 'GET', {}, null)
    .then(function(result) {
        try {
            var data = JSON.parse(result.body);
            var url = data.song_file_url || "";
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
