/**
 * @name       巡回寺
 * @version     1.0.0
 * @author      瓜瓜
 * @platforms   tx
  ==================================
  可用工具函数：
 httpRequest(url, method, headers, body) - 返回 Promise
 resolve(url)  - 返回成功结果给 Java
 reject(msg)   - 返回错误信息给 Java
*/

function getMusicUrl(id, platform, quality) {
    var apiUrl = "http://api.xunhuisi.store/API/QQMusic/Song.php?id=" + id;
    
    httpRequest(apiUrl, 'GET', {}, null)
    .then(function(result) {
        try {
            var data = JSON.parse(result.body);
            var url = "";
            var map = {
                "128k": "standard",
                "320k": "hq",
                "flac": "hq",
                "flac24bit": "hq",
                "hires": "hq",
                "atmos": "hq",
                "master": "hq"
            };
            var key = map[quality] || quality;
            
            if (data.quality_urls) {
                for (var i = 0; i < data.quality_urls.length; i++) {
                    if (data.quality_urls[i].key === key) {
                        url = data.quality_urls[i].url;
                        break;
                    }
                }
            }
            
            if (!url) {
                url = data.music_url || data.url || data.data || "";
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
