/**
 * @name       酷我音乐·手机版
 * @description 基于酷我音乐手机版API
 * @version     1.0.0
 * @author      瓜瓜
 * @platforms   kw
 * ==================================
 *
 * 可用工具函数：
 * httpRequest(url, method, headers, body) - 返回 Promise
 * resolve(url)  - 返回成功结果给 Java
 * reject(msg)   - 返回错误信息给 Java
 */

function mapQuality(quality) {
    var map = {
        "128k": "128kmp3",
        "320k": "320kmp3",
        "flac": "2000kflac",
        "flac24bit": "4000kflac",
        "hires": "2000kflac",
        "atmos": "2000kflac",
        "master": "2000kflac"
    };
    return map[quality] || quality;
}

function getMusicUrl(songId, platform, quality) {
    var rid = songId;
    if (!rid) {
        reject("缺少歌曲ID");
        return;
    }
    
    var br = mapQuality(quality);
    var source = "kwplayerhd_ar_4.3.0.8_tianbao_T1A_qirui.apk";
    var apiUrl = "http://nmobi.kuwo.cn/mobi.s?f=web&user=0&source=" + encodeURIComponent(source) + 
                 "&type=convert_url_with_sign&rid=" + encodeURIComponent(rid) + 
                 "&br=" + encodeURIComponent(br);
    
    httpRequest(apiUrl, 'GET', {
        "User-Agent": "Mozilla/5.0 (Linux; Android) AppleWebKit/537.36"
    }, null)
    .then(function(result) {
        try {
            var data = typeof result.body === "string" ? JSON.parse(result.body) : result.body;
            if (data.code === 200 && data.data && data.data.url) {
                resolve(data.data.url);
            } else {
                reject(data.msg || "获取失败 (code: " + (data.code || "unknown") + ")");
            }
        } catch(e) {
            reject("解析失败: " + e.message);
        }
    })
    .catch(function(err) {
        reject("请求失败: " + (err.message || err));
    });
}
