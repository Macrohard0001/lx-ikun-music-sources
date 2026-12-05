/**
 * @name       念心音源
 * @description 念心测试音源
 * @version     1.0.1
 * @author      瓜瓜
 * @homepage    https://mcp.nianxinxz.com
 * @platforms   kw,wy,tx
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
        "atmos": "lossless",
        "master": "lossless"
    };
    return map[quality] || quality;
}

function getMusicUrl(songId, platform, quality) {
    var mappedQuality = mapQuality(quality);
    var apiUrl = "https://mcp.nianxinxz.com/share/ceshi/" + platform + ".php?id=" + songId + "&level=" + mappedQuality + "&type=json";
    
    httpRequest(apiUrl, 'GET', {}, null)
    .then(function(result) {
        try {
            var data = JSON.parse(result.body);
            var url = "";
            if (data.url) {
                url = data.url;
            } else if (data.data && data.data.url) {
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
