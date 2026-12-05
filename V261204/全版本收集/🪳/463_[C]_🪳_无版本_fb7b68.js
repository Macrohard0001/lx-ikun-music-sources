/*
 * @name 🪳
 */
const { EVENT_NAMES, request, on, send } = globalThis.lx;

const CONFIG = {
  kw: {
    name: '酷我音乐',
    apis: [{
      api: 'http://mobi.kuwo.cn/mobi.s?f=web&user=0&source=__8_tianbao_T1A_qirui.apk&type=convert_url_with_sign&rid={id}&br={quality}',
      idField: ['rid', 'songmid', 'id'],
      urlField: 'data.url',
      quality: { '128k': '128kmp3', '320k': '320kmp3', flac: '2000kflac', flac24bit: '4000kflac', hires: '4000kflac', atmos: '20201kmflac', atmos_plus: '20501kmflac', master: '20900kmflac' },
      headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android) AppleWebKit/537.36' }
    }]
  },
  mg: {
    name: '咪咕音乐',
    apis: [{
      api: 'https://app.c.nf.migu.cn/MIGUM2.0/strategy/listen-url/v2.4?netType=01&resourceType=E&songId={id}&toneFlag=PQ',
      idField: ['songmid', 'id'],
      urlField: 'data.url',
      quality: { '128k': 'PQ', '320k': 'PQ', flac: 'PQ', flac24bit: 'PQ', hires: 'PQ', atmos: 'PQ', atmos_plus: 'PQ', master: 'PQ' },
      headers: { channel: '014000D', token: '', aversionid: '', 'User-Agent': 'Mozilla/5.0' },
      after: (url, quality) => {
        if (quality === '128k' || !/MP3_128_16_Stero/i.test(url)) return url;
        const target = '标清高清/MP3_128_16_Stero';
        const map = { '320k': ['标清高清/MP3_320_16_Stero', '.mp3'], flac: ['歌曲下载/flac', '.flac'], flac24bit: ['歌曲下载/flac_24bit', '.flac'], hires: ['歌曲下载/flac_24bit', '.flac'], atmos: ['歌曲下载/wav_3d', '.wav'], master: ['歌曲下载/wav_32bit', '.wav'] };
        const [rep, ext] = map[quality] || [];
        if (!rep) return url;
        
        let path = url.split('?')[0];
        try { path = decodeURIComponent(path); } catch(e){}
        return encodeURI(path.replace(target, rep).replace(/\.mp3$/i, ext));
      }
    }]
  }
};

const sources = {};
for (const key in CONFIG) {
  const apis = CONFIG[key].apis;
  const qs = [...new Set(apis.flatMap(a => Object.keys(a.quality || {})))];
  sources[key] = { name: CONFIG[key].name, type: 'music', actions: ['musicUrl'], qualitys: qs };
}
send(EVENT_NAMES.inited, { openDevTools: false, sources });

const httpGet = (url, headers) => new Promise((resolve, reject) => {
  request(url, { headers: { 'User-Agent': 'Mozilla/5.0', ...headers } }, (err, resp) => {
    if (err) return reject(err);
    let body = resp.body;
    if (typeof body === 'string' && body.trim().startsWith('{')) {
      try { body = JSON.parse(body); } catch (e) {}
    }
    resolve(body);
  });
});

on(EVENT_NAMES.request, async ({ action, source, info }) => {
  if (action !== 'musicUrl') throw new Error('不支持');

  const { musicInfo, type } = info;
  const cfg = CONFIG[source];
  const fails = [];

  for (const api of cfg.apis) {
    const id = api.idField.map(f => musicInfo[f]).find(Boolean);
    if (!id) continue;

    const url = api.api.replace('{id}', id).replace('{quality}', api.quality[type] || type);
    try {
      const data = await httpGet(url, api.headers);
      let outUrl = data?.data?.url || data?.url || (typeof data === 'string' && data.startsWith('http') ? data : null);
      
      if (outUrl && api.after) outUrl = api.after(outUrl, type);
      
      if (outUrl) return outUrl;
    } catch (e) {
      fails.push(e.message);
    }
  }
  throw new Error(`获取失败: ${fails.join('; ')}`);
});