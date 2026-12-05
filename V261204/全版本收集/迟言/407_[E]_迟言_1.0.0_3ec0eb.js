/**
 * @name       迟言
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
    var apiUrl = "https://cyapi.top/API/qq_music.php?apikey=2baf39266d8ef0580aba937245d5bb569fe376f230ff508f1faa0922dc320fe4&msg=&num=20&type=json&n=1&mid=" + id;
    
    httpRequest(apiUrl, 'GET', {}, null)
    .then(function(result) {
        try {
            var data = JSON.parse(result.body);
            var url = data.url || data.data || data.music || "";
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
