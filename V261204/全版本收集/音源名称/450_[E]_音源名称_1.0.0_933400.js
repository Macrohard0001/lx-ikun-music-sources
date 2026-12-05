
/**
 * @name      音源名称
 * @description 音源描述
 * @version     1.0.0
 * @author      作者名
 * @homepage    https://example.com
 * @platforms   kw,wy,tx,kg
 * ==================================
 *
 * 须知：
 * platforms  - 支持平台（kw,kg,tx,wy）用","分隔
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
    var apiUrl = "https://your.api.com/music/url";
    var body = JSON.stringify({
        source: platform,
        musicId: songId,
        quality: mappedQuality
    });
    
    httpRequest(apiUrl, "POST", {
        "Content-Type": "application/json"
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
    