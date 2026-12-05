/**
 * @name       西瓜糖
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
    var apiUrl = "https://api.nki.pw/API/music_open_api.php?msg=&n=1&json=1&line=20&apikey=e20be9e2a8a5e77a213214850f6351d3b9c14c0728a6f4696134f8ca63915274&mid=" + id;
    
    httpRequest(apiUrl, 'GET', {}, null)
    .then(function(result) {
        try {
            var data = JSON.parse(result.body);
            var url = "";
            var map = {
                "128k": "song_play_url_standard",
                "320k": "song_play_url",
                "flac": "song_play_url_sq",
                "flac24bit": "song_play_url_sq",
                "hires": "song_play_url_sq",
                "atmos": "song_play_url_sq",
                "master": "song_play_url_sq"
            };
            var key = map[quality] || quality;
            url = data[key] || "";
            
            if (!url) {
                url = data.song_play_url || data.url || data.data || data.music || "";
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
