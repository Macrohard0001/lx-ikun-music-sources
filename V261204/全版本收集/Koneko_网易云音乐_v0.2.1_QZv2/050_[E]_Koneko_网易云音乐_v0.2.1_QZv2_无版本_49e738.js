var env = global.env || {};
var WY_COOKIE = env.cookie || '';
var WY_API_BASE = env.wy_api_base || 'http://171.80.3.149:3036';
var https = require('https');
var http = require('http');
var crypto = require('crypto');
var querystring = require('querystring');

// ===== 通用HTTP请求 =====
function doRequest(protocol, options, postData) {
  return new Promise(function(resolve, reject) {
    var client = protocol === 'https' ? https : http;
    var req = client.request(options, function(res) {
      var chunks = [];
      res.on('data', function(chunk) { chunks.push(chunk); });
      res.on('end', function() {
        var buf = Buffer.concat(chunks);
        var body;
        try {
          body = JSON.parse(buf.toString('utf8'));
        } catch (e) {
          body = buf.toString('utf8');
        }
        resolve({ body: body, statusCode: res.statusCode, headers: res.headers });
      });
    });
    req.on('error', function(err) { reject(err); });
    req.setTimeout(15000, function() { req.destroy(); reject(new Error('timeout')); });
    if (postData) req.write(postData);
    req.end();
  });
}

function requestUrl(urlStr, method, headers, body) {
  var parsed = new URL(urlStr);
  var protocol = parsed.protocol.replace(':', '');
  var options = {
    hostname: parsed.hostname,
    port: parsed.port || (protocol === 'https' ? 443 : 80),
    path: parsed.pathname + parsed.search,
    method: method || 'GET',
    headers: headers || {}
  };
  var postData = null;
  if (body) {
    if (typeof body === 'string') {
      postData = Buffer.from(body, 'utf8');
    } else if (Buffer.isBuffer(body)) {
      postData = body;
    } else {
      postData = Buffer.from(JSON.stringify(body), 'utf8');
      if (!options.headers['Content-Type']) options.headers['Content-Type'] = 'application/json';
    }
    if (postData) options.headers['Content-Length'] = postData.length;
  }
  return doRequest(protocol, options, postData);
}

// ===== 网易云eapi加密 =====
var EAPI_KEY = 'e82ckenh8dichen8';
function aesEncryptEapi(text) {
  var cipher = crypto.createCipheriv('aes-128-ecb', EAPI_KEY, '');
  var encrypted = cipher.update(text, 'utf8', 'base64');
  encrypted += cipher.final('base64');
  return encrypted;
}
function eapi(url, params) {
  var payload = JSON.stringify({
    method: 'POST',
    url: url,
    params: params
  });
  return { params: aesEncryptEapi(payload) };
}

// ===== weapi加密 =====
var WEAPI_IV = '0102030405060708';
var WEAPI_PRESET_KEY = '0CoJUm6Qyw8W8jud';
var WEAPI_RSA_PUBKEY = '010001';
var WEAPI_RSA_MODULUS = '00e0b509f6259df8642dbc35662901477df22677ec152b5ff68ace615bb7b725152b3ab17a876aea8a5aa76d2e417629ec4ee341f56135fccf695280104e0312ecbda92557c93870114af6c9d05c4f7f0c3685b7a46bee255932575cce10b424d813cfe4875d3e82047b97ddef52741d546b8e289dc6935b3ece0462db0a22b8e7';
function aesEncryptWeapi(text, key) {
  var cipher = crypto.createCipheriv('aes-128-cbc', key, WEAPI_IV);
  var encrypted = cipher.update(text, 'utf8', 'base64');
  encrypted += cipher.final('base64');
  return encrypted;
}
function rsaEncryptWeapi(text) {
  var reversed = text.split('').reverse().join('');
  var input = Buffer.from(reversed, 'utf8').toString('hex');
  var bigInput = BigInt('0x' + input);
  var bigExp = BigInt('0x' + WEAPI_RSA_PUBKEY);
  var bigMod = BigInt('0x' + WEAPI_RSA_MODULUS);
  var bigResult = 1n;
  var e = bigExp;
  var b = bigInput;
  while (e > 0n) {
    if (e % 2n === 1n) bigResult = (bigResult * b) % bigMod;
    b = (b * b) % bigMod;
    e = e / 2n;
  }
  var result = bigResult.toString(16).padStart(256, '0');
  return result;
}
function weapi(params) {
  var text = JSON.stringify(params);
  var secretKey = '';
  for (var i = 0; i < 16; i++) secretKey += String.fromCharCode(97 + Math.floor(Math.random() * 25));
  var encrypted = aesEncryptWeapi(aesEncryptWeapi(text, WEAPI_PRESET_KEY), secretKey);
  var encSecKey = rsaEncryptWeapi(secretKey);
  return { params: encrypted, encSecKey: encSecKey };
}

// ===== 格式化辅助 =====
function formatPlayTime(time) {
  if (!time) return '--/--';
  var m = Math.floor(time / 60);
  var s = Math.floor(time % 60);
  if (m === 0 && s === 0) return '--/--';
  return (m < 10 ? '0' + m : m) + ':' + (s < 10 ? '0' + s : s);
}

function sizeFormate(bytes) {
  if (typeof bytes === 'string') bytes = parseFloat(bytes.replace(/[^0-9.]/g, ''));
  var n = parseFloat(bytes);
  if (isNaN(n) || n < 0) return '0.00MB';
  var mb = n / (1024 * 1024);
  return mb.toFixed(2) + 'MB';
}

function formatSingerName(arr, key) {
  if (!arr || !arr.length) return '';
  var names = [];
  for (var i = 0; i < arr.length; i++) names.push(arr[i][key] || arr[i]);
  return names.join('、');
}

function formatPlayCount(count) {
  if (!count && count !== 0) return '';
  if (count >= 100000000) return (count / 100000000).toFixed(1) + '亿';
  if (count >= 10000) return (count / 10000).toFixed(1) + '万';
  return String(count);
}

// ===== 统一歌曲格式化（含图片修复） =====
function formatSong(item) {
  var rawPicUrl = '';
  if (item.al && item.al.picUrl) rawPicUrl = item.al.picUrl;
  else if (item.album && item.album.picUrl) rawPicUrl = item.album.picUrl;
  else if (item.album && item.album.blurPicUrl) rawPicUrl = item.album.blurPicUrl;
  var artists = [];
  if (item.ar) {
    for (var i = 0; i < item.ar.length; i++) artists.push(item.ar[i].name || '');
  } else if (item.artists) {
    for (var i = 0; i < item.artists.length; i++) artists.push(item.artists[i].name || '');
  }
  var albumName = '';
  var albumId = '';
  if (item.al) { albumName = item.al.name || ''; albumId = String(item.al.id || ''); }
  else if (item.album) { albumName = item.album.name || ''; albumId = String(item.album.id || ''); }
  return {
    id: String(item.id || ''),
    name: item.name || '',
    artists: artists.join('、'),
    source: 'koneko_wy',
    pic: rawPicUrl ? rawPicUrl + '?param=1024y1024' : '',
    mPic: rawPicUrl ? rawPicUrl + '?param=512y512' : '',
    sPic: rawPicUrl ? rawPicUrl + '?param=128y128' : '',
    albumName: albumName,
    albumId: albumId,
    interval: String(formatPlayTime((item.dt || item.duration || 0) / 1000) || '--/--'),
    qualities: {}
  };
}

// ===== 搜索实现（修复图片） =====
function musicSearch(str, page, limit) {
  var offset = limit * (page - 1);
  var url = 'https://music.163.com/api/search/get/web?csrf_token=&hlposttag=&s=' + encodeURIComponent(str) + '&type=1&offset=' + offset + '&total=true&limit=' + limit;
  return requestUrl(url, 'GET', {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    'Referer': 'https://music.163.com',
    'Cookie': WY_COOKIE || 'os=pc; appver=2.10.0;'
  }).then(function(res) {
    if (typeof res.body === 'string') {
      try { res.body = JSON.parse(res.body); } catch (e) { return null; }
    }
    return res.body;
  });
}

function handleSearchResult(rawList) {
  if (!rawList) return [];
  var list = [];
  for (var i = 0; i < rawList.length; i++) {
    var s = rawList[i];
    var qualities = {};
    if (s.l && s.l.size) qualities['128k'] = sizeFormate(s.l.size);
    if (s.h && s.h.size) qualities['320k'] = sizeFormate(s.h.size);
    if (s.sq && s.sq.size) qualities['flac'] = sizeFormate(s.sq.size);
    if (s.hr && s.hr.size) qualities['hires'] = sizeFormate(s.hr.size);
    var artists = [];
    if (s.artists) {
      for (var j = 0; j < s.artists.length; j++) artists.push(s.artists[j].name);
    }
    var album = (s.album && s.album.name) ? s.album.name : ((s.al && s.al.name) ? s.al.name : '');
    var albumId = (s.album && s.album.id) ? String(s.album.id) : ((s.al && s.al.id) ? String(s.al.id) : '');
    // 修复：兼容 album / al 两种字段结构，并拼接尺寸参数
    var rawPicUrl = '';
    if (s.al && s.al.picUrl) {
      rawPicUrl = s.al.picUrl;
    } else if (s.album && s.album.picUrl) {
      rawPicUrl = s.album.picUrl;
    } else if (s.album && s.album.blurPicUrl) {
      rawPicUrl = s.album.blurPicUrl;
    } else if ((s.al && s.al.picId) || (s.album && s.album.picId)) {
      var picId = (s.al && s.al.picId) ? s.al.picId : s.album.picId;
      var picIdStr = String(picId);
      var picIdB64 = Buffer.from(picIdStr).toString('base64').replace(/=/g, '');
      rawPicUrl = 'https://p2.music.126.net/' + picIdB64 + '/' + picIdStr + '.jpg';
    }
    var pic = rawPicUrl ? rawPicUrl + '?param=1024y1024' : '';
    var mPic = rawPicUrl ? rawPicUrl + '?param=512y512' : '';
    var sPic = rawPicUrl ? rawPicUrl + '?param=128y128' : '';
    list.push({
      id: s.id ? String(s.id) : '',
      name: s.name || '',
      artists: artists.join('、'),
      source: 'koneko_wy',
      pic: pic,
      mPic: mPic,
      sPic: sPic,
      albumName: album,
      albumId: albumId,
      interval: formatPlayTime(s.duration),
      qualities: qualities
    });
  }
  return list;
}

function search(str, page, limit, retryNum) {
  if (retryNum === undefined) retryNum = 0;
  if (++retryNum > 3) return Promise.reject(new Error('try max num'));
  if (!limit) limit = 30;
  return musicSearch(str, page, limit).then(function(res) {
    if (!res || !res.result || !res.result.songs) {
      return { list: [], allPage: 1, limit: limit, total: 0, source: 'koneko_wy' };
    }
    var list = handleSearchResult(res.result.songs);
    var total = res.result.songCount || 0;
    return { list: list, allPage: Math.ceil(total / limit), limit: limit, total: total, source: 'koneko_wy' };
  }).catch(function() {
    return { list: [], allPage: 1, limit: limit, total: 0, source: 'koneko_wy' };
  });
}

// ===== 播放链接 =====
function getUrl(songId, quality) {
  songId = String(songId || '');
  quality = String(quality || '128k');
  // Koneko展示ID -> QZ可用API音质ID
  var qualityMap = {
    '128k': 'standard',
    '320k': 'exhigh',
    'flac': 'lossless',
    'hires': 'hires',
    'master': 'jymaster'
  };
  var qzQuality = qualityMap[quality] || quality;
  var headers = {
    'User-Agent': 'QZMusic/2.0',
    'X-API-KEY': 'testkey'
  };
  return requestUrl('https://api.qz.shiqianjiang.cn/music/url?source=wy&songId=' + encodeURIComponent(songId) + '&quality=' + encodeURIComponent(qzQuality), 'GET', headers)
    .then(function(res) {
      if (res.body && typeof res.body === 'object' && res.body.url) return res.body.url;
      if (res.body && typeof res.body === 'object' && res.body.data && res.body.data.url) return res.body.data.url;
      if (typeof res.body === 'string' && res.body.indexOf('http') === 0) return res.body;
      return '';
    })
    .catch(function() { return ''; });
}

// ===== 封面图 =====
function getPic(songInfo) {
  if (songInfo && songInfo.pic) return Promise.resolve(songInfo.pic);
  var id = songInfo && songInfo.id ? String(songInfo.id) : '';
  if (!id) return Promise.resolve('');
  return requestUrl('https://music.163.com/weapi/v3/song/detail', 'POST', {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
    'Referer': 'https://music.163.com/song?id=' + id,
    'Origin': 'https://music.163.com',
    'Content-Type': 'application/x-www-form-urlencoded',
    'Cookie': WY_COOKIE
  }, querystring.stringify(weapi({ c: '[{"id":' + id + '}]', ids: '[' + id + ']' })))
    .then(function(res) {
      if (res.body && res.body.songs && res.body.songs.length) return res.body.songs[0].al.picUrl;
      return '';
    })
    .catch(function() { return ''; });
}

// ===== 歌词 =====
function getLyric(songInfo) {
  var songmid = (songInfo && songInfo.id) || '';
  return requestUrl('https://music.163.com/api/song/lyric?id=' + encodeURIComponent(songmid) + '&lv=1&kv=1&tv=-1', 'GET', {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
    'Referer': 'https://music.163.com/song?id=' + songmid,
    'Cookie': WY_COOKIE
  }).then(function(res) {
    if (res.body && res.body.lrc && res.body.lrc.lyric) return res.body.lrc.lyric;
    return '';
  }).catch(function() { return ''; });
}

// ===== 音乐详情 =====
function musicDetail(songmid) {
  return requestUrl('https://music.163.com/weapi/v3/song/detail', 'POST', {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
    'Origin': 'https://music.163.com',
    'Content-Type': 'application/x-www-form-urlencoded',
    'Cookie': WY_COOKIE
  }, querystring.stringify(weapi({ c: '[{"id":' + songmid + '}]', ids: '[' + songmid + ']' })))
    .then(function(res) {
      if (res.body && res.body.songs && res.body.songs.length) {
        var s = res.body.songs[0];
        var rawPicUrl = s.al && s.al.picUrl ? s.al.picUrl : '';
        return {
          id: String(s.id),
          name: s.name,
          artists: formatSingerName(s.ar, 'name'),
          source: 'koneko_wy',
          pic: rawPicUrl ? rawPicUrl + '?param=1024y1024' : '',
          mPic: rawPicUrl ? rawPicUrl + '?param=512y512' : '',
          sPic: rawPicUrl ? rawPicUrl + '?param=128y128' : '',
          albumName: s.al && s.al.name ? s.al.name : '',
          albumId: String(s.al && s.al.id ? s.al.id : ''),
          interval: String(formatPlayTime((s.dt || 0) / 1000) || '--/--'),
          qualities: {}
        };
      }
      return null;
    })
    .catch(function() { return null; });
}

function musicInfo(songmid) {
  return musicDetail(songmid);
}

// ===== 热搜 =====
function hotSearch() {
  return requestUrl('https://music.163.com/weapi/search/hot', 'POST', {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
    'Origin': 'https://music.163.com',
    'Content-Type': 'application/x-www-form-urlencoded',
    'Cookie': WY_COOKIE
  }, querystring.stringify(weapi({ type: 1111 })))
    .then(function(res) {
      var list = [];
      if (res.body && res.body.result && res.body.result.hots) {
        for (var i = 0; i < res.body.result.hots.length; i++) list.push(res.body.result.hots[i].first);
      }
      return { source: 'koneko_wy', list: list };
    })
    .catch(function() { return { source: 'koneko_wy', list: [] }; });
}

// ===== 搜索建议 =====
function tipSearch(str) {
  return requestUrl('https://music.163.com/weapi/search/suggest/web', 'POST', {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
    'Origin': 'https://music.163.com',
    'Content-Type': 'application/x-www-form-urlencoded',
    'Cookie': WY_COOKIE
  }, querystring.stringify(weapi({ s: str, limit: 10 })))
    .then(function(res) {
      var result = { order: [], songs: [], artists: [], albums: [], playlists: [] };
      if (res.body && res.body.result) {
        var r = res.body.result;
        if (r.songs) { result.order.push('songs'); result.songs = r.songs.map(function(s) { return { name: s.name, id: s.id, source: 'koneko_wy' }; }); }
        if (r.artists) { result.order.push('artists'); result.artists = r.artists.map(function(a) { return { name: a.name, id: a.id, source: 'koneko_wy' }; }); }
      }
      return result;
    })
    .catch(function() { return { order: [], songs: [], artists: [], albums: [], playlists: [] }; });
}

// ===== 榜单 =====
var BOARD_LIST = [
  { id: '19723756', name: '飙升榜', source: 'koneko_wy' },
  { id: '3779629', name: '新歌榜', source: 'koneko_wy' },
  { id: '2884035', name: '原创榜', source: 'koneko_wy' },
  { id: '3778678', name: '热歌榜', source: 'koneko_wy' },
  { id: '1978921795', name: '云音乐电音榜', source: 'koneko_wy' },
  { id: '991319590', name: '云音乐说唱榜', source: 'koneko_wy' },
  { id: '5059633707', name: '云音乐摇滚榜', source: 'koneko_wy' },
  { id: '5059642708', name: '云音乐古风榜', source: 'koneko_wy' },
  { id: '5059644681', name: '云音乐民谣榜', source: 'koneko_wy' },
  { id: '180106', name: 'UK排行榜周榜', source: 'koneko_wy' },
  { id: '60198', name: '美国Billboard周榜', source: 'koneko_wy' },
  { id: '11641212', name: 'KTV唛榜', source: 'koneko_wy' },
  { id: '112463', name: 'iTunes榜', source: 'koneko_wy' },
  { id: '112504', name: '日本Oricon周榜', source: 'koneko_wy' },
  { id: '250341', name: '云音乐MV榜', source: 'koneko_wy' }
];

function leaderboardGetBoards() {
  return Promise.resolve(BOARD_LIST);
}

function leaderboardGetList(id, page) {
  if (!page) page = 1;
  var limit = 1000;
  var form = weapi({ id: id, n: limit, s: 8 });
  return requestUrl('https://music.163.com/weapi/v3/playlist/detail', 'POST', {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
    'Origin': 'https://music.163.com',
    'Content-Type': 'application/x-www-form-urlencoded',
    'Cookie': WY_COOKIE
  }, querystring.stringify(form)).then(function(res) {
    if (!res.body || !res.body.playlist) return { list: [], total: 0, source: 'koneko_wy' };
    var tracks = res.body.playlist.tracks || [];
    var list = [];
    for (var i = 0; i < tracks.length; i++) {
      list.push(formatSong(tracks[i]));
    }
    return { list: list, total: list.length, source: 'koneko_wy', limit: limit, page: page };
  }).catch(function() { return { list: [], total: 0, source: 'koneko_wy' }; });
}

function leaderboard() {
  return Promise.resolve(BOARD_LIST);
}

// ===== 歌单 =====
var songList = {
  limit_list: 30,
  sortList: [
    { name: '最热', id: 'hot' }
  ],
  getTags: function() {
    return requestUrl('https://music.163.com/weapi/playlist/catalogue', 'POST', {
      'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
      'Origin': 'https://music.163.com',
      'Content-Type': 'application/x-www-form-urlencoded',
      'Cookie': WY_COOKIE
    }, querystring.stringify(weapi({}))).then(function(res) {
      if (!res.body || res.body.code !== 200) return { tags: [], hotTag: [], source: 'koneko_wy' };
      var categories = res.body.categories || {};
      var sub = res.body.sub || [];
      var subList = {};
      for (var i = 0; i < sub.length; i++) {
        var item = sub[i];
        if (!subList[item.category]) subList[item.category] = [];
        subList[item.category].push({ parent_name: categories[item.category], name: item.name, id: item.name, source: 'koneko_wy' });
      }
      var tags = [];
      var keys = Object.keys(categories);
      for (var j = 0; j < keys.length; j++) {
        tags.push({ name: categories[keys[j]], list: subList[keys[j]] || [], source: 'koneko_wy' });
      }
      return { tags: tags, hotTag: [], source: 'koneko_wy' };
    }).catch(function() { return { tags: [], hotTag: [], source: 'koneko_wy' }; });
  },
  getList: function(sortId, tagId, page) {
    if (!page) page = 1;
    var limit = this.limit_list;
    return requestUrl('https://music.163.com/weapi/playlist/list', 'POST', {
      'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
      'Origin': 'https://music.163.com',
      'Content-Type': 'application/x-www-form-urlencoded',
      'Cookie': WY_COOKIE
    }, querystring.stringify(weapi({
      cat: tagId || '全部',
      order: sortId || 'hot',
      limit: limit,
      offset: limit * (page - 1),
      total: true
    }))).then(function(res) {
      if (!res.body || res.body.code !== 200) return { list: [], total: 0, page: page, limit: limit, source: 'koneko_wy' };
      var playlists = res.body.playlists || [];
      var list = [];
      for (var i = 0; i < playlists.length; i++) {
        var p = playlists[i];
        list.push({
          id: String(p.id),
          name: p.name,
          author: p.creator && p.creator.nickname ? p.creator.nickname : '',
          img: p.coverImgUrl || '',
          play_count: formatPlayCount(p.playCount),
          total: p.trackCount || 0,
          desc: p.description || '',
        });
      }
      return { list: list, total: res.body.total || 0, page: page, limit: limit, source: 'koneko_wy' };
    }).catch(function() { return { list: [], total: 0, page: page, limit: limit, source: 'koneko_wy' }; });
  },
  getListDetail: function(id, page) {
    if (!page) page = 1;
    var limit = 1000;
    return requestUrl('https://music.163.com/weapi/v3/playlist/detail', 'POST', {
      'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
      'Origin': 'https://music.163.com',
      'Content-Type': 'application/x-www-form-urlencoded',
      'Cookie': WY_COOKIE
    }, querystring.stringify(weapi({ id: id, n: limit, s: 8 }))).then(function(res) {
      if (!res.body || !res.body.playlist) return { list: [], total: 0, source: 'koneko_wy' };
      var playlist = res.body.playlist;
      var tracks = playlist.tracks || [];
      var list = [];
      for (var i = 0; i < tracks.length; i++) {
        list.push(formatSong(tracks[i]));
      }
      return {
        list: list, page: page, limit: limit,
        total: playlist.trackIds ? playlist.trackIds.length : list.length,
        info: { name: playlist.name, img: playlist.coverImgUrl, desc: playlist.description, author: playlist.creator && playlist.creator.nickname ? playlist.creator.nickname : '' }
      };
    }).catch(function() { return { list: [], total: 0, source: 'koneko_wy' }; });
  },
  search: function(text, page, limit) {
    if (!page) page = 1;
    if (!limit) limit = 20;
    var form = eapi('/api/cloudsearch/pc', { s: text, type: 1000, limit: limit, total: page == 1, offset: limit * (page - 1) });
    return requestUrl('http://interface3.music.163.com/eapi/cloudsearch/pc', 'POST', {
      'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
      'Origin': 'https://music.163.com',
      'Cookie': WY_COOKIE
    }, querystring.stringify(form)).then(function(res) {
      if (!res.body || res.body.code !== 200) return { list: [], total: 0, source: 'koneko_wy' };
      var playlists = res.body.result && res.body.result.playlists ? res.body.result.playlists : [];
      var list = [];
      for (var i = 0; i < playlists.length; i++) {
        var p = playlists[i];
        list.push({ id: String(p.id), name: p.name, author: p.creator && p.creator.nickname ? p.creator.nickname : '', img: p.coverImgUrl || '', play_count: formatPlayCount(p.playCount), total: p.trackCount || 0, source: 'koneko_wy' });
      }
      return { list: list, total: res.body.result.playlistCount || 0, page: page, limit: limit, source: 'koneko_wy' };
    }).catch(function() { return { list: [], total: 0, source: 'koneko_wy' }; });
  }
};

// ===== 歌手 =====
var singer = {
  getInfo: function(id) {
    var form = eapi('/api/artist/head/info/get', { id: id });
    return requestUrl('http://interface3.music.163.com/eapi/artist/head/info/get', 'POST', {
      'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
      'Cookie': WY_COOKIE
    }, querystring.stringify(form)).then(function(res) {
      if (!res.body || res.body.code !== 200) return null;
      return {
        source: 'koneko_wy', id: res.body.artist.id,
        info: { name: res.body.artist.name, desc: res.body.artist.briefDesc, avatar: res.body.user && res.body.user.avatarUrl ? res.body.user.avatarUrl : '' },
        count: { music: res.body.artist.musicSize, album: res.body.artist.albumSize }
      };
    }).catch(function() { return null; });
  },
  getSongList: function(id, page, limit) {
    if (!page) page = 1;
    if (!limit) limit = 100;
    var offset = (page - 1) * limit;
    var form = eapi('/api/v2/artist/songs', { id: id, limit: limit, offset: offset });
    return requestUrl('http://interface3.music.163.com/eapi/v2/artist/songs', 'POST', {
      'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
      'Cookie': WY_COOKIE
    }, querystring.stringify(form)).then(function(res) {
      if (!res.body || !res.body.songs) return { list: [], total: 0, source: 'koneko_wy' };
      var list = [];
      for (var i = 0; i < res.body.songs.length; i++) {
        list.push(formatSong(res.body.songs[i]));
      }
      return { list: list, total: res.body.total || 0, page: page, limit: limit, source: 'koneko_wy' };
    }).catch(function() { return { list: [], total: 0, source: 'koneko_wy' }; });
  },
  getAlbumList: function(id, page, limit) {
    if (!page) page = 1;
    if (!limit) limit = 10;
    var offset = (page - 1) * limit;
    var form = eapi('/api/artist/albums/' + id, { limit: limit, offset: offset });
    return requestUrl('http://interface3.music.163.com/eapi/artist/albums/' + id, 'POST', {
      'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
      'Cookie': WY_COOKIE
    }, querystring.stringify(form)).then(function(res) {
      if (!res.body || !res.body.hotAlbums) return { list: [], total: 0, source: 'koneko_wy' };
      var list = [];
      for (var i = 0; i < res.body.hotAlbums.length; i++) {
        var item = res.body.hotAlbums[i];
        list.push({ id: item.id, count: item.size, info: { name: item.name, author: formatSingerName(item.artists), img: item.picUrl, desc: null } });
      }
      return { list: list, total: res.body.artist && res.body.artist.albumSize ? res.body.artist.albumSize : 0, page: page, limit: limit, source: 'koneko_wy' };
    }).catch(function() { return { list: [], total: 0, source: 'koneko_wy' }; });
  }
};

// ===== 专辑 =====
var album = {
  getInfo: function(id) {
    var form = weapi({ id: id });
    return requestUrl('https://music.163.com/weapi/v1/album/' + id, 'POST', {
      'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
      'Origin': 'https://music.163.com',
      'Content-Type': 'application/x-www-form-urlencoded',
      'Cookie': WY_COOKIE
    }, querystring.stringify(form)).then(function(res) {
      if (!res.body || !res.body.album) return null;
      var a = res.body.album;
      return { source: 'koneko_wy', id: a.id, info: { name: a.name, author: formatSingerName(a.artists), img: a.picUrl, desc: a.description || '' }, count: { song: a.size } };
    }).catch(function() { return null; });
  },
  getSongList: function(id, page, limit) {
    if (!page) page = 1;
    if (!limit) limit = 100;
    var form = weapi({ id: id });
    return requestUrl('https://music.163.com/weapi/v1/album/' + id, 'POST', {
      'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
      'Origin': 'https://music.163.com',
      'Content-Type': 'application/x-www-form-urlencoded',
      'Cookie': WY_COOKIE
    }, querystring.stringify(form)).then(function(res) {
      if (!res.body || !res.body.songs) return { list: [], total: 0, source: 'koneko_wy' };
      var list = [];
      for (var i = 0; i < res.body.songs.length; i++) {
        list.push(formatSong(res.body.songs[i]));
      }
      return { list: list, total: list.length, page: page, limit: limit, source: 'koneko_wy' };
    }).catch(function() { return { list: [], total: 0, source: 'koneko_wy' }; });
  }
};

// ===== 登录与用户个性化 =====

function getApiBase() {
  var envNow = global.env || {};
  return envNow.wy_api_base || WY_API_BASE;
}

function getCookie() {
  var envNow = global.env || {};
  return envNow.cookie || WY_COOKIE || '';
}

// 登录状态
function loginStatus() {
  var base = getApiBase();
  var cookie = getCookie();
  if (!cookie) return Promise.resolve({ code: 301, message: '未配置Cookie', data: null });
  return requestUrl(base + '/login/status', 'GET', {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
    'Cookie': cookie
  }).then(function(res) {
    if (res.body && res.body.data) {
      var profile = res.body.data.profile;
      if (profile) {
        return {
          code: 200,
          data: {
            uid: profile.userId,
            nickname: profile.nickname,
            avatarUrl: profile.avatarUrl,
            signature: profile.signature,
            level: res.body.data.level || 0,
            vipType: profile.vipType
          }
        };
      }
    }
    return { code: 301, message: '未登录', data: null };
  }).catch(function(err) {
    return { code: 500, message: err.message || '请求失败', data: null };
  });
}

// 用户详情
function userDetail(uid) {
  var base = getApiBase();
  var cookie = getCookie();
  if (!cookie) return Promise.resolve(null);
  return requestUrl(base + '/user/detail?uid=' + encodeURIComponent(uid), 'GET', {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
    'Cookie': cookie
  }).then(function(res) {
    if (res.body && res.body.profile) {
      var p = res.body.profile;
      return {
        source: 'koneko_wy',
        id: p.userId,
        info: {
          name: p.nickname,
          desc: p.signature,
          avatar: p.avatarUrl
        },
        count: {
          followeds: p.followeds,
          follows: p.follows,
          eventCount: p.eventCount
        }
      };
    }
    return null;
  }).catch(function() { return null; });
}

// 用户歌单
function userPlaylist(uid, page, limit) {
  if (!page) page = 1;
  if (!limit) limit = 30;
  var base = getApiBase();
  var cookie = getCookie();
  if (!cookie) return Promise.resolve({ list: [], total: 0, source: 'koneko_wy' });
  var offset = (page - 1) * limit;
  return requestUrl(base + '/user/playlist?uid=' + encodeURIComponent(uid) + '&limit=' + limit + '&offset=' + offset, 'GET', {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
    'Cookie': cookie
  }).then(function(res) {
    if (!res.body || !res.body.playlist) return { list: [], total: 0, source: 'koneko_wy' };
    var playlists = res.body.playlist;
    var list = [];
    for (var i = 0; i < playlists.length; i++) {
      var p = playlists[i];
      list.push({
        id: String(p.id),
        name: p.name,
        author: p.creator && p.creator.nickname ? p.creator.nickname : '',
        img: p.coverImgUrl || '',
        play_count: formatPlayCount(p.playCount),
        total: p.trackCount || 0,
        desc: p.description || '',
        source: 'koneko_wy'
      });
    }
    return { list: list, total: res.body.playlist.length, page: page, limit: limit, source: 'koneko_wy' };
  }).catch(function() { return { list: [], total: 0, source: 'koneko_wy' }; });
}

// 每日推荐歌曲
function recommendSongs(page, limit) {
  if (!page) page = 1;
  if (!limit) limit = 30;
  var base = getApiBase();
  var cookie = getCookie();
  if (!cookie) return Promise.resolve({ list: [], total: 0, source: 'koneko_wy' });
  return requestUrl(base + '/recommend/songs', 'GET', {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
    'Cookie': cookie
  }).then(function(res) {
    if (!res.body || !res.body.data || !res.body.data.dailySongs) return { list: [], total: 0, source: 'koneko_wy' };
    var songs = res.body.data.dailySongs;
    var list = [];
    for (var i = 0; i < songs.length; i++) {
      list.push(formatSong(songs[i]));
    }
    return { list: list, total: list.length, page: page, limit: limit, source: 'koneko_wy' };
  }).catch(function() { return { list: [], total: 0, source: 'koneko_wy' }; });
}

// 每日推荐歌单
function recommendResource(page, limit) {
  if (!page) page = 1;
  if (!limit) limit = 30;
  var base = getApiBase();
  var cookie = getCookie();
  if (!cookie) return Promise.resolve({ list: [], total: 0, source: 'koneko_wy' });
  return requestUrl(base + '/recommend/resource', 'GET', {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
    'Cookie': cookie
  }).then(function(res) {
    if (!res.body || !res.body.recommend) return { list: [], total: 0, source: 'koneko_wy' };
    var recs = res.body.recommend;
    var list = [];
    for (var i = 0; i < recs.length; i++) {
      var p = recs[i];
      list.push({
        id: String(p.id),
        name: p.name,
        author: p.creator && p.creator.nickname ? p.creator.nickname : '',
        img: p.picUrl || '',
        play_count: formatPlayCount(p.playcount),
        total: p.trackCount || 0,
        desc: p.copywriter || '',
        source: 'koneko_wy'
      });
    }
    return { list: list, total: list.length, page: page, limit: limit, source: 'koneko_wy' };
  }).catch(function() { return { list: [], total: 0, source: 'koneko_wy' }; });
}

// 私人FM
function personalFM(page, limit) {
  if (!page) page = 1;
  if (!limit) limit = 3;
  var base = getApiBase();
  var cookie = getCookie();
  if (!cookie) return Promise.resolve({ list: [], total: 0, source: 'koneko_wy' });
  return requestUrl(base + '/personal_fm', 'GET', {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
    'Cookie': cookie
  }).then(function(res) {
    if (!res.body || !res.body.data) return { list: [], total: 0, source: 'koneko_wy' };
    var songs = Array.isArray(res.body.data) ? res.body.data : [res.body.data];
    var list = [];
    for (var i = 0; i < songs.length; i++) {
      list.push(formatSong(songs[i]));
    }
    return { list: list, total: list.length, page: page, limit: limit, source: 'koneko_wy' };
  }).catch(function() { return { list: [], total: 0, source: 'koneko_wy' }; });
}

// 我喜欢的音乐
function likelist(uid, page, limit) {
  if (!page) page = 1;
  if (!limit) limit = 1000;
  var base = getApiBase();
  var cookie = getCookie();
  if (!cookie) return Promise.resolve({ list: [], total: 0, source: 'koneko_wy' });
  return requestUrl(base + '/likelist?uid=' + encodeURIComponent(uid), 'GET', {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
    'Cookie': cookie
  }).then(function(res) {
    if (!res.body || !res.body.ids) return { list: [], total: 0, source: 'koneko_wy' };
    var ids = res.body.ids;
    var total = ids.length;
    var pageIds = ids.slice((page - 1) * limit, page * limit);
    if (pageIds.length === 0) return { list: [], total: total, page: page, limit: limit, source: 'koneko_wy' };
    var cStr = pageIds.map(function(id) { return '{"id":' + id + '}'; }).join(',');
    return requestUrl('https://music.163.com/weapi/v3/song/detail', 'POST', {
      'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
      'Origin': 'https://music.163.com',
      'Content-Type': 'application/x-www-form-urlencoded',
      'Cookie': cookie
    }, querystring.stringify(weapi({ c: '[' + cStr + ']', ids: '[' + pageIds.join(',') + ']' }))).then(function(dres) {
      if (!dres.body || !dres.body.songs) return { list: [], total: total, page: page, limit: limit, source: 'koneko_wy' };
      var list = [];
      for (var i = 0; i < dres.body.songs.length; i++) {
        list.push(formatSong(dres.body.songs[i]));
      }
      return { list: list, total: total, page: page, limit: limit, source: 'koneko_wy' };
    });
  }).catch(function() { return { list: [], total: 0, source: 'koneko_wy' }; });
}

// 签到
function dailySignin(type) {
  var base = getApiBase();
  var cookie = getCookie();
  if (!cookie) return Promise.resolve({ code: 301, message: '未登录' });
  type = type === undefined ? 0 : type;
  return requestUrl(base + '/daily_signin?type=' + type, 'GET', {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
    'Cookie': cookie
  }).then(function(res) {
    if (res.body && res.body.code === 200) return { code: 200, message: '签到成功' };
    if (res.body && res.body.msg) return { code: res.body.code || 500, message: res.body.msg };
    return { code: 500, message: '签到失败' };
  }).catch(function(err) {
    return { code: 500, message: err.message || '请求失败' };
  });
}

// 喜欢/取消喜欢音乐
function likeMusic(songId, like) {
  var base = getApiBase();
  var cookie = getCookie();
  if (!cookie) return Promise.resolve({ code: 301, message: '未登录' });
  like = like === false ? false : true;
  return requestUrl(base + '/like?id=' + encodeURIComponent(songId) + '&like=' + like, 'GET', {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
    'Cookie': cookie
  }).then(function(res) {
    if (res.body && res.body.code === 200) return { code: 200, message: like ? '已喜欢' : '已取消喜欢' };
    return { code: res.body && res.body.code ? res.body.code : 500, message: '操作失败' };
  }).catch(function(err) {
    return { code: 500, message: err.message || '请求失败' };
  });
}

// 用户等级
function userLevel() {
  var base = getApiBase();
  var cookie = getCookie();
  if (!cookie) return Promise.resolve(null);
  return requestUrl(base + '/user/level', 'GET', {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
    'Cookie': cookie
  }).then(function(res) {
    if (res.body && res.body.data) {
      return {
        level: res.body.data.level,
        nextPlayCount: res.body.data.nextPlayCount,
        nextLoginCount: res.body.data.nextLoginCount,
        nowPlayCount: res.body.data.nowPlayCount,
        nowLoginCount: res.body.data.nowLoginCount
      };
    }
    return null;
  }).catch(function() { return null; });
}

// 用户播放记录
function userRecord(uid, type) {
  type = type || 1;
  var base = getApiBase();
  var cookie = getCookie();
  if (!cookie) return Promise.resolve({ list: [], total: 0, source: 'koneko_wy' });
  return requestUrl(base + '/user/record?uid=' + encodeURIComponent(uid) + '&type=' + type, 'GET', {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
    'Cookie': cookie
  }).then(function(res) {
    var key = type === 1 ? 'weekData' : 'allData';
    if (!res.body || !res.body[key]) return { list: [], total: 0, source: 'koneko_wy' };
    var items = res.body[key];
    var list = [];
    for (var i = 0; i < items.length; i++) {
      var s = items[i].song || items[i];
      list.push(formatSong(s));
    }
    return { list: list, total: list.length, source: 'koneko_wy' };
  }).catch(function() { return { list: [], total: 0, source: 'koneko_wy' }; });
}

// ===== 插件扩展功能 =====
// ext 扩展按钮支持：发验证码、手机号/邮箱登录、二维码登录、获取个性化内容、返回可复制的cookie

function extSendCaptcha(phone, ctcode) {
  var base = getApiBase();
  ctcode = ctcode || '86';
  return requestUrl(base + '/captcha/sent?phone=' + encodeURIComponent(phone) + '&ctcode=' + ctcode, 'GET', {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36'
  }).then(function(res) {
    if (res.body && res.body.code === 200) return { code: 200, message: '验证码已发送' };
    return { code: res.body && res.body.code ? res.body.code : 500, message: res.body && res.body.message ? res.body.message : '发送失败' };
  }).catch(function(err) {
    return { code: 500, message: err.message || '请求失败' };
  });
}

function extLoginCellphone(phone, captcha, password, countrycode) {
  var base = getApiBase();
  var url = base + '/login/cellphone?phone=' + encodeURIComponent(phone);
  if (captcha) url += '&captcha=' + encodeURIComponent(captcha);
  if (password) url += '&password=' + encodeURIComponent(password);
  if (countrycode) url += '&countrycode=' + encodeURIComponent(countrycode);
  return requestUrl(url, 'GET', {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36'
  }).then(function(res) {
    if (res.body && res.body.code === 200) {
      var cookie = '';
      if (res.headers && res.headers['set-cookie']) {
        cookie = Array.isArray(res.headers['set-cookie']) ? res.headers['set-cookie'].join('; ') : String(res.headers['set-cookie']);
      }
      // 尝试从body中提取cookie
      if (!cookie && res.body.cookie) cookie = res.body.cookie;
      return {
        code: 200,
        message: '登录成功',
        data: {
          uid: res.body.account && res.body.account.id ? res.body.account.id : '',
          nickname: res.body.profile && res.body.profile.nickname ? res.body.profile.nickname : '',
          avatarUrl: res.body.profile && res.body.profile.avatarUrl ? res.body.profile.avatarUrl : '',
          cookie: cookie
        }
      };
    }
    return { code: res.body && res.body.code ? res.body.code : 500, message: res.body && res.body.msg ? res.body.msg : '登录失败' };
  }).catch(function(err) {
    return { code: 500, message: err.message || '请求失败' };
  });
}

function extLoginEmail(email, password) {
  var base = getApiBase();
  var url = base + '/login?email=' + encodeURIComponent(email);
  if (password) url += '&password=' + encodeURIComponent(password);
  return requestUrl(url, 'GET', {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36'
  }).then(function(res) {
    if (res.body && res.body.code === 200) {
      var cookie = '';
      if (res.headers && res.headers['set-cookie']) {
        cookie = Array.isArray(res.headers['set-cookie']) ? res.headers['set-cookie'].join('; ') : String(res.headers['set-cookie']);
      }
      if (!cookie && res.body.cookie) cookie = res.body.cookie;
      return {
        code: 200,
        message: '登录成功',
        data: {
          uid: res.body.account && res.body.account.id ? res.body.account.id : '',
          nickname: res.body.profile && res.body.profile.nickname ? res.body.profile.nickname : '',
          avatarUrl: res.body.profile && res.body.profile.avatarUrl ? res.body.profile.avatarUrl : '',
          cookie: cookie
        }
      };
    }
    return { code: res.body && res.body.code ? res.body.code : 500, message: res.body && res.body.msg ? res.body.msg : '登录失败' };
  }).catch(function(err) {
    return { code: 500, message: err.message || '请求失败' };
  });
}

// 二维码登录：生成key
function extQrKey() {
  var base = getApiBase();
  return requestUrl(base + '/login/qr/key', 'GET', {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36'
  }).then(function(res) {
    if (res.body && res.body.data && res.body.data.unikey) {
      return { code: 200, key: res.body.data.unikey };
    }
    return { code: 500, message: '获取二维码Key失败' };
  }).catch(function(err) {
    return { code: 500, message: err.message || '请求失败' };
  });
}

// 二维码登录：生成二维码
function extQrCreate(key) {
  var base = getApiBase();
  return requestUrl(base + '/login/qr/create?key=' + encodeURIComponent(key) + '&qrimg=true', 'GET', {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36'
  }).then(function(res) {
    if (res.body && res.body.data) {
      return {
        code: 200,
        qrurl: res.body.data.qrurl || '',
        qrimg: res.body.data.qrimg || ''
      };
    }
    return { code: 500, message: '生成二维码失败' };
  }).catch(function(err) {
    return { code: 500, message: err.message || '请求失败' };
  });
}

// 二维码登录：检测扫码状态
function extQrCheck(key) {
  var base = getApiBase();
  return requestUrl(base + '/login/qr/check?key=' + encodeURIComponent(key), 'GET', {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36'
  }).then(function(res) {
    var code = res.body && res.body.code !== undefined ? res.body.code : 500;
    var cookie = '';
    if (res.headers && res.headers['set-cookie']) {
      cookie = Array.isArray(res.headers['set-cookie']) ? res.headers['set-cookie'].join('; ') : String(res.headers['set-cookie']);
    }
    if (!cookie && res.body && res.body.cookie) cookie = res.body.cookie;
    var msgMap = { 800: '二维码已过期', 801: '等待扫码', 802: '授权中', 803: '授权登录成功' };
    return {
      code: code,
      message: msgMap[code] || (res.body && res.body.message ? res.body.message : '未知状态'),
      cookie: cookie,
      nickname: res.body && res.body.nickname ? res.body.nickname : '',
      avatarUrl: res.body && res.body.avatarUrl ? res.body.avatarUrl : ''
    };
  }).catch(function(err) {
    return { code: 500, message: err.message || '请求失败', cookie: '' };
  });
}

// 刷新登录
function extLoginRefresh() {
  var base = getApiBase();
  var cookie = getCookie();
  return requestUrl(base + '/login/refresh', 'GET', {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
    'Cookie': cookie
  }).then(function(res) {
    var newCookie = '';
    if (res.headers && res.headers['set-cookie']) {
      newCookie = Array.isArray(res.headers['set-cookie']) ? res.headers['set-cookie'].join('; ') : String(res.headers['set-cookie']);
    }
    if (!newCookie && res.body && res.body.cookie) newCookie = res.body.cookie;
    if (res.body && res.body.code === 200) {
      return { code: 200, message: '刷新成功', cookie: newCookie };
    }
    return { code: res.body && res.body.code ? res.body.code : 500, message: '刷新失败', cookie: newCookie };
  }).catch(function(err) {
    return { code: 500, message: err.message || '请求失败', cookie: '' };
  });
}

// 退出登录
function extLogout() {
  var base = getApiBase();
  var cookie = getCookie();
  return requestUrl(base + '/logout', 'GET', {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
    'Cookie': cookie
  }).then(function(res) {
    if (res.body && res.body.code === 200) return { code: 200, message: '退出成功' };
    return { code: 500, message: '退出失败' };
  }).catch(function(err) {
    return { code: 500, message: err.message || '请求失败' };
  });
}

// ===== 插件信息 =====
var pluginInfo = {
  info: {
    id: 'koneko_wy',
    name: '网易云音乐',
    description: '网易云音乐音源，支持搜索、歌单、排行榜、歌手、专辑、歌词、封面，以及登录后的个性化推荐（每日推荐、私人FM、我喜欢的音乐等）。支持手机号/邮箱/二维码登录。',
    version: '0.2.1'
  },
  ext: [
    { name: '发送验证码', description: '向手机号发送登录验证码', entry: 'sendCaptcha', params: [{ key: 'phone', name: '手机号', type: 'text' }, { key: 'ctcode', name: '国家区号(默认86)', type: 'text' }] },
    { name: '手机号登录', description: '使用手机号+验证码/密码登录', entry: 'loginCellphone', params: [{ key: 'phone', name: '手机号', type: 'text' }, { key: 'captcha', name: '验证码', type: 'text' }, { key: 'password', name: '密码(可选)', type: 'password' }] },
    { name: '邮箱登录', description: '使用邮箱+密码登录', entry: 'loginEmail', params: [{ key: 'email', name: '邮箱', type: 'text' }, { key: 'password', name: '密码', type: 'password' }] },
    { name: '二维码登录-获取Key', description: '获取二维码唯一Key', entry: 'qrKey', params: [] },
    { name: '二维码登录-生成二维码', description: '根据Key生成二维码图片', entry: 'qrCreate', params: [{ key: 'key', name: '二维码Key', type: 'text' }] },
    { name: '二维码登录-检测状态', description: '轮询扫码状态', entry: 'qrCheck', params: [{ key: 'key', name: '二维码Key', type: 'text' }] },
    { name: '刷新登录', description: '刷新登录态延长有效期', entry: 'loginRefresh', params: [] },
    { name: '退出登录', description: '清除当前登录态', entry: 'logout', params: [] },
    { name: '登录状态', description: '查看当前登录用户信息', entry: 'loginStatus', params: [] },
    { name: '每日推荐歌曲', description: '获取今日推荐歌曲列表', entry: 'recommendSongs', params: [] },
    { name: '每日推荐歌单', description: '获取今日推荐歌单列表', entry: 'recommendResource', params: [] },
    { name: '私人FM', description: '获取私人FM随机歌曲', entry: 'personalFM', params: [] },
    { name: '用户等级', description: '查看用户等级信息', entry: 'userLevel', params: [] }
  ],
  env: [
    { key: 'wy_api_base', name: '网易云API地址', description: '自定义网易云音乐API服务地址，默认 http://171.80.3.149:3036（用于登录态和个性化功能）' },
    { key: 'phone', name: '手机号/邮箱', description: '网易云账号手机号或邮箱，用于快速查看个人主页（可选）' },
    { key: 'cookie', name: '网易云Cookie', description: '网易云音乐登录Cookie。可通过扩展按钮登录获取，格式: MUSIC_U=xxx; __csrf=xxx;' }
  ],
  quality: [
    { name: '标准音质', ui: '标', id: '128k' },
    { name: '高品音质', ui: 'HQ', id: '320k' },
    { name: '无损音质', ui: 'SQ', id: 'flac' },
    { name: '高解析度无损(Hi-Res)', ui: 'HR', id: 'hires' },
    { name: '至臻母带', ui: 'MT', id: 'master' }
  ],
  supportFunc: ['search_song', 'search_playlist', 'playlist', 'album', 'lyric', 'user_playlist', 'recommend_songs', 'recommend_resource', 'personal_fm', 'likelist']
}

// ===== 扩展路由 =====
function extHandler(entry, params) {
  params = params || {};
  switch (entry) {
    case 'sendCaptcha':
      return extSendCaptcha(params.phone, params.ctcode);
    case 'loginCellphone':
      return extLoginCellphone(params.phone, params.captcha, params.password, params.countrycode);
    case 'loginEmail':
      return extLoginEmail(params.email, params.password);
    case 'qrKey':
      return extQrKey();
    case 'qrCreate':
      return extQrCreate(params.key);
    case 'qrCheck':
      return extQrCheck(params.key);
    case 'loginRefresh':
      return extLoginRefresh();
    case 'logout':
      return extLogout();
    case 'loginStatus':
      return loginStatus();
    case 'recommendSongs':
      return recommendSongs();
    case 'recommendResource':
      return recommendResource();
    case 'personalFM':
      return personalFM();
    case 'userLevel':
      return userLevel();
    default:
      return Promise.resolve({ code: 404, message: '未知操作' });
  }
}

module.exports = {
  musicSearch: { search: search },
  tipSearch: { search: tipSearch },
  hotSearch: { getList: hotSearch },
  leaderboard: { getBoards: leaderboardGetBoards, getList: leaderboardGetList },
  songList: songList,
  singer: singer,
  album: album,
  getLyric: getLyric,
  getPic: getPic,
  getUrl: getUrl,
  musicDetail: musicDetail,
  musicInfo: musicInfo,
  loginStatus: loginStatus,
  userDetail: userDetail,
  userPlaylist: userPlaylist,
  recommendSongs: recommendSongs,
  recommendResource: recommendResource,
  personalFM: personalFM,
  likelist: likelist,
  dailySignin: dailySignin,
  likeMusic: likeMusic,
  userLevel: userLevel,
  userRecord: userRecord,
  extHandler: extHandler,
  pluginInfo: pluginInfo
};
