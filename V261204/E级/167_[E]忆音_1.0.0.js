/**
 * @name       忆音
 * @version     1.0.0
 * @author      瓜瓜
 * @platforms   wy
  ==================================
  可用工具函数：
 httpRequest(url, method, headers, body) - 返回 Promise
 resolve(url)  - 返回成功结果给 Java
 reject(msg)   - 返回错误信息给 Java
*/

function getMusicUrl(id, platform, quality) {
    var apiUrl = "https://music.3e0.cn/?type=song&id=" + id;
    
    httpRequest(apiUrl, 'GET', {}, null)
    .then(function(result) {
        try {
            var data = JSON.parse(result.body);
            var url = "";
            if (Array.isArray(data) && data.length > 0) {
                url = data[0].url || "";
            } else {
                url = data.url || data.data || data.music || "";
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
