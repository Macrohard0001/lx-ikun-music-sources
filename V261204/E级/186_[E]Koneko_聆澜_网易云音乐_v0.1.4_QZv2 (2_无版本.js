
var env = global.env || {};
var WY_COOKIE = env.cookie || '';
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

// ===== weapi加密（简化版，用于歌词等） =====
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

// ===== 搜索实现（老式API，无需加密） =====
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
    var album = s.album ? s.album.name : '';
    var albumId = s.album ? String(s.album.id) : '';
    // 封面：picId 拼接 URL（老式API不返回picUrl）
    var pic = '';
    if (s.album && s.album.picId) {
      var picIdStr = String(s.album.picId);
      var picIdB64 = Buffer.from(picIdStr).toString('base64').replace(/=/g, '');
      pic = 'https://p2.music.126.net/' + picIdB64 + '/' + picIdStr + '.jpg';
    }
    list.push({
      id: s.id ? String(s.id) : '',
      name: s.name || '',
      artists: artists.join('、'),      pic: pic, mPic: pic, sPic: pic,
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
      return { list: [], allPage: 1, limit: limit, total: 0, source: 'wy' };
    }
    var list = handleSearchResult(res.result.songs);
    var total = res.result.songCount || 0;
    return { list: list, allPage: Math.ceil(total / limit), limit: limit, total: total, source: 'wy' };
  }).catch(function() {
    return { list: [], allPage: 1, limit: limit, total: 0, source: 'wy' };
  });
}

// ===== 播放链接 =====
function getUrl(songId, quality) {
  songId = String(songId || '');
  quality = String(quality || '128k');
  // Read env FRESH each call (dynamic refresh)
  var envNow = global.env || {};
  var ceruKey = envNow.ceru_key || '';
  var wyCookie = envNow.cookie || '';
  var headers = { 'User-Agent': 'QZMusic/2.0' };
  if (ceruKey) headers['X-API-Key'] = ceruKey;
  if (wyCookie) headers['Cookie'] = wyCookie;
  return requestUrl('https://source.shiqianjiang.cn/api/music/url?source=wy&songId=' + encodeURIComponent(songId) + '&quality=' + encodeURIComponent(quality), 'GET', headers)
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
        var picUrl = s.al && s.al.picUrl ? s.al.picUrl : '';
        return {
          id: String(s.id),
          name: s.name,
          artists: formatSingerName(s.ar, 'name'),          pic: picUrl,
          mPic: picUrl,
          sPic: picUrl,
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
      return { source: 'wy', list: list };
    })
    .catch(function() { return { source: 'wy', list: [] }; });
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
        if (r.songs) { result.order.push('songs'); result.songs = r.songs.map(function(s) { return { name: s.name, id: s.id, source: 'wy' }; }); }
        if (r.artists) { result.order.push('artists'); result.artists = r.artists.map(function(a) { return { name: a.name, id: a.id, source: 'wy' }; }); }
      }
      return result;
    })
    .catch(function() { return { order: [], songs: [], artists: [], albums: [], playlists: [] }; });
}

// ===== 榜单 =====
var BOARD_LIST = [
  { id: '19723756', name: '飙升榜', source: 'wy' },
  { id: '3779629', name: '新歌榜', source: 'wy' },
  { id: '2884035', name: '原创榜', source: 'wy' },
  { id: '3778678', name: '热歌榜', source: 'wy' },
  { id: '1978921795', name: '云音乐电音榜', source: 'wy' },
  { id: '991319590', name: '云音乐说唱榜', source: 'wy' },
  { id: '5059633707', name: '云音乐摇滚榜', source: 'wy' },
  { id: '5059642708', name: '云音乐古风榜', source: 'wy' },
  { id: '5059644681', name: '云音乐民谣榜', source: 'wy' },
  { id: '180106', name: 'UK排行榜周榜', source: 'wy' },
  { id: '60198', name: '美国Billboard周榜', source: 'wy' },
  { id: '11641212', name: 'KTV唛榜', source: 'wy' },
  { id: '112463', name: 'iTunes榜', source: 'wy' },
  { id: '112504', name: '日本Oricon周榜', source: 'wy' },
  { id: '250341', name: '云音乐MV榜', source: 'wy' }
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
    if (!res.body || !res.body.playlist) return { list: [], total: 0, source: 'wy' };
    var tracks = res.body.playlist.tracks || [];
    var list = [];
    for (var i = 0; i < tracks.length; i++) {
      var item = tracks[i];
      var picUrl = item.al && item.al.picUrl ? item.al.picUrl : '';
      list.push({
        id: String(item.id),
        name: item.name,
        artists: formatSingerName(item.ar, 'name'),        pic: picUrl,
        mPic: picUrl,
        sPic: picUrl,
        albumName: item.al && item.al.name ? item.al.name : '',
        albumId: String(item.al && item.al.id ? item.al.id : ''),
        interval: String(formatPlayTime((item.dt || 0) / 1000) || '--/--'),
        qualities: {}
      });
    }
    return { list: list, total: list.length, source: 'wy', limit: limit, page: page };
  }).catch(function() { return { list: [], total: 0, source: 'wy' }; });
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
      if (!res.body || res.body.code !== 200) return { tags: [], hotTag: [], source: 'wy' };
      var categories = res.body.categories || {};
      var sub = res.body.sub || [];
      var subList = {};
      for (var i = 0; i < sub.length; i++) {
        var item = sub[i];
        if (!subList[item.category]) subList[item.category] = [];
        subList[item.category].push({ parent_name: categories[item.category], name: item.name, id: item.name, source: 'wy' });
      }
      var tags = [];
      var keys = Object.keys(categories);
      for (var j = 0; j < keys.length; j++) {
        tags.push({ name: categories[keys[j]], list: subList[keys[j]] || [], source: 'wy' });
      }
      return { tags: tags, hotTag: [], source: 'wy' };
    }).catch(function() { return { tags: [], hotTag: [], source: 'wy' }; });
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
      if (!res.body || res.body.code !== 200) return { list: [], total: 0, page: page, limit: limit, source: 'wy' };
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
          desc: p.description || '',        });
      }
      return { list: list, total: res.body.total || 0, page: page, limit: limit, source: 'wy' };
    }).catch(function() { return { list: [], total: 0, page: page, limit: limit, source: 'wy' }; });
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
      if (!res.body || !res.body.playlist) return { list: [], total: 0, source: 'wy' };
      var playlist = res.body.playlist;
      var tracks = playlist.tracks || [];
      var list = [];
      for (var i = 0; i < tracks.length; i++) {
        var item = tracks[i];
        var picUrl = item.al && item.al.picUrl ? item.al.picUrl : '';
        list.push({
          id: String(item.id),
          name: item.name,
          artists: formatSingerName(item.ar, 'name'),          pic: picUrl, mPic: picUrl, sPic: picUrl,
          albumName: item.al && item.al.name ? item.al.name : '',
          albumId: String(item.al && item.al.id ? item.al.id : ''),
          interval: String(formatPlayTime((item.dt || 0) / 1000) || '--/--'),
          qualities: {}
        });
      }
      return {
        list: list, page: page, limit: limit,
        total: playlist.trackIds ? playlist.trackIds.length : list.length,        info: { name: playlist.name, img: playlist.coverImgUrl, desc: playlist.description, author: playlist.creator && playlist.creator.nickname ? playlist.creator.nickname : '' }
      };
    }).catch(function() { return { list: [], total: 0, source: 'wy' }; });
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
      if (!res.body || res.body.code !== 200) return { list: [], total: 0, source: 'wy' };
      var playlists = res.body.result && res.body.result.playlists ? res.body.result.playlists : [];
      var list = [];
      for (var i = 0; i < playlists.length; i++) {
        var p = playlists[i];
        list.push({ id: String(p.id), name: p.name, author: p.creator && p.creator.nickname ? p.creator.nickname : '', img: p.coverImgUrl || '', play_count: formatPlayCount(p.playCount), total: p.trackCount || 0, source: 'wy' });
      }
      return { list: list, total: res.body.result.playlistCount || 0, page: page, limit: limit, source: 'wy' };
    }).catch(function() { return { list: [], total: 0, source: 'wy' }; });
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
        source: 'wy', id: res.body.artist.id,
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
      if (!res.body || !res.body.songs) return { list: [], total: 0, source: 'wy' };
      var list = [];
      for (var i = 0; i < res.body.songs.length; i++) {
        var item = res.body.songs[i];
        var picUrl = item.al && item.al.picUrl ? item.al.picUrl : '';
        list.push({
          id: String(item.id), name: item.name, artists: formatSingerName(item.artists, 'name'),
          source: 'wy', pic: picUrl, mPic: picUrl, sPic: picUrl,
          albumName: item.album && item.album.name ? item.album.name : '',
          albumId: String(item.album && item.album.id ? item.album.id : ''),
          interval: String(formatPlayTime((item.duration || 0) / 1000) || '--/--'), qualities: {}
        });
      }
      return { list: list, total: res.body.total || 0, page: page, limit: limit, source: 'wy' };
    }).catch(function() { return { list: [], total: 0, source: 'wy' }; });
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
      if (!res.body || !res.body.hotAlbums) return { list: [], total: 0, source: 'wy' };
      var list = [];
      for (var i = 0; i < res.body.hotAlbums.length; i++) {
        var item = res.body.hotAlbums[i];
        list.push({ id: item.id, count: item.size, info: { name: item.name, author: formatSingerName(item.artists), img: item.picUrl, desc: null } });
      }
      return { list: list, total: res.body.artist && res.body.artist.albumSize ? res.body.artist.albumSize : 0, page: page, limit: limit, source: 'wy' };
    }).catch(function() { return { list: [], total: 0, source: 'wy' }; });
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
      return { source: 'wy', id: a.id, info: { name: a.name, author: formatSingerName(a.artists), img: a.picUrl, desc: a.description || '' }, count: { song: a.size } };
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
      if (!res.body || !res.body.songs) return { list: [], total: 0, source: 'wy' };
      var list = [];
      for (var i = 0; i < res.body.songs.length; i++) {
        var item = res.body.songs[i];
        var picUrl = item.al && item.al.picUrl ? item.al.picUrl : '';
        list.push({
          id: String(item.id), name: item.name, artists: formatSingerName(item.ar, 'name'),
          source: 'wy', pic: picUrl, mPic: picUrl, sPic: picUrl,
          albumName: item.al && item.al.name ? item.al.name : '',
          albumId: String(item.al && item.al.id ? item.al.id : ''),
          interval: String(formatPlayTime((item.dt || 0) / 1000) || '--/--'), qualities: {}
        });
      }
      return { list: list, total: list.length, page: page, limit: limit, source: 'wy' };
    }).catch(function() { return { list: [], total: 0, source: 'wy' }; });
  }
};

// ===== 插件信息 =====
var pluginInfo = {
  info: {
    id: 'koneko_ceru_wy',
    name: '网易云音乐 - Koneko 聆澜',
    description: '网易云音乐音源，基于 CeruMusic musicSdk 搜索 + Ceru 播放接口',
    version: '0.1.5'
  },
  ext: [],
  env: [
    { key: 'ceru_key', name: 'Ceru API Key', description: '聆澜付费密钥。留空=公益模式(仅128k)；填写=付费模式(高音质)。修改后下次播放自动生效，也可点扩展按钮激活' },
    { key: 'cookie', name: '网易云Cookie', description: '网易云音乐登录Cookie，格式: MUSIC_U=xxx; MUSIC_U 值从浏览器登录网易云后 F12→Application→Cookies 复制。用于个人歌单、收藏等功能' }
  ],
  quality: [
    { name: '标准音质', ui: '标', id: '128k' },
    { name: '高品音质', ui: 'HQ', id: '320k' },
    { name: '无损音质', ui: 'SQ', id: 'flac' },
    { name: '高解析度无损(Hi-Res)', ui: 'HR', id: 'hires' },
    { name: '至臻母带', ui: 'MT', id: 'master' }
  ],
  supportFunc: ['search_song', 'search_playlist', 'playlist', 'album', 'lyric']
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
  pluginInfo: pluginInfo
};
