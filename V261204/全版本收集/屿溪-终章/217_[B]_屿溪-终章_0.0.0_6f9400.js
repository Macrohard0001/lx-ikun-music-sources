/*!
 * @name 屿溪-终章
 * @description 山水两相离，此篇至终章
 * @version 0.0.0
 * @author 屿溪
 * 公益音源 接口别拿了
 * 支持4平台母带+咪咕24bit
 * 咪咕接口来自@星海音乐源
 * 本来是付费音源的 结果垄断的酷我母带接口漏了 干脆免费发了 有缘再见
 */

//---别拿接口了吧
//---低调使用
//---如果真的需要用接口 私聊我 然后加密url谢谢

(function (_0x4e642b, _0x448f04) {
  const _0x4e81ab = _0x4e642b();
  while (true) {
    try {
      const _0xcc56d = parseInt(_0x58b4(404, 'q[a2')) / 1 * (-parseInt(_0x58b4(240, '%hAG')) / 2) + parseInt(_0x58b4(641, 'g[u5')) / 3 + parseInt(_0x3c40(619, '0x2b')) / 4 + parseInt(_0x3c40(450, -146)) / 5 + parseInt(_0x58b4(677, '5Bn0')) / 6 * (parseInt(_0x3c40(179, 0x2f7)) / 7) + parseInt(_0x3c40(223, -383)) / 8 + -parseInt(_0x3c40(618, 0x11)) / 9;
      if (_0xcc56d === _0x448f04) {
        break;
      } else {
        _0x4e81ab.push(_0x4e81ab.shift());
      }
    } catch (_0x42a063) {
      _0x4e81ab.push(_0x4e81ab.shift());
    }
  }
})(_0x1f85, 962073);
const {
  EVENT_NAMES,
  request,
  on,
  send
} = globalThis.lx;
const _0xf24bc9 = {
  api: "https://musicserver.haitangw.cc/v1/music/resolve-url"
};
const devLog = (..._0x127a42) => console.log("[音源日志]", ..._0x127a42);
function _0x331660(_0x2c6f71, _0x22b399, _0xae5774, _0x2cd379, _0x3c943f, _0x1b4ff1, _0x53b4cb) {
  return _0x3c40(_0xae5774 - 0x193, _0x3c943f);
}
const isValidUrl = _0x1a99e8 => {
  if (!_0x1a99e8 || typeof _0x1a99e8 !== "string") {
    return false;
  }
  return /^https?:\/\/.+/.test(_0x1a99e8);
};
const getMgUrl = async (_0xa1ae5e, _0xff508b) => {
  const _0x5cf4dd = _0xa1ae5e.songmid;
  const _0x30b90b = _0xa1ae5e.name || _0xa1ae5e.songName || '';
  if (!_0x5cf4dd) {
    throw new Error("咪咕歌曲ID不存在");
  }
  const _0x5d2fe1 = {
    "128k": "128k"
  };
  _0x5d2fe1["320k"] = "320k";
  _0x5d2fe1.flac = "flac";
  _0x5d2fe1.flac24bit = "flac24bit";
  _0x5d2fe1.hires = "flac24bit";
  const _0x2cbe93 = _0x5d2fe1[_0xff508b] || "128k";
  const _0x3061d6 = "https://yy.zddyr.top/lx/api/?source=migu&name=" + encodeURIComponent(_0x30b90b) + "&songmid=" + _0x5cf4dd + "&quality=" + _0x2cbe93;
  const _0x521d01 = {
    timeout: 0x1f40,
    retry: 0x1
  };
  const _0x39f604 = await httpFetch(_0x3061d6, _0x521d01);
  devLog("咪咕第三方接口响应", _0x39f604?.["body"]);
  const _0x2610b7 = _0x39f604?.["body"]?.["url"];
  if (_0x39f604?.["body"]?.["code"] === 200 && isValidUrl(_0x2610b7)) {
    return _0x2610b7.trim();
  }
  throw new Error("第三方接口无" + _0xff508b + '资源');
};
const _0xb5c3ce = {
  "128k": "standard",
  "320k": "exhigh",
  flac: "lossless",
  flac24bit: "hires",
  hires: "hires",
  atmos: "atmos",
  master: "clear"
};
const _0x2403e0 = {
  "128k": "standard",
  "320k": "exhigh",
  flac: "lossless",
  flac24bit: "2599",
  atmos: "2599",
  atmos_plus: "2999",
  master: "jymaster"
};
function _0x58f574(_0x438a91, _0x317a55, _0x41d754, _0x37a7c0, _0x1d3ba8, _0xc80c9c, _0x30860f) {
  return _0x3c40(_0x37a7c0 - 0x27a, _0x30860f);
}
function _0x581861(_0x46d1c6, _0x874d7a, _0x5b29c7, _0x3b38ef, _0x139a3e, _0x2b4638, _0x35d6f5) {
  return _0x58b4(_0x46d1c6 + 346, _0x35d6f5);
}
const _0x4f8a89 = {
  "128k": "standard",
  "320k": "exhigh",
  flac: "lossless",
  flac24bit: "hires",
  hires: "hires",
  atmos: "jyeffect",
  master: "jymaster"
};
const _0x19a3cc = {
  "128k": "standard",
  "320k": "exhigh",
  flac: "lossless",
  flac24bit: "atmos",
  atmos: "atmos"
};
function _0x2e0abb(_0x203ae2, _0x4be5cc, _0x436f24, _0x146424, _0x35bb07, _0x557702, _0x249df2) {
  return _0x3c40(_0x436f24 - '0x24e', _0x557702);
}
_0x19a3cc.atmos_plus = "atmos_plus";
_0x19a3cc.master = "master";
const _0x100d14 = {
  "128k": "128k",
  "320k": "320k",
  flac: "flac",
  flac24bit: "flac24bit",
  hires: "flac24bit"
};
const _0x480d3d = {};
function _0x14b394(_0x24afbc, _0xe83cb5, _0x25a48a, _0x1d2459, _0x3dc552, _0x39ec58, _0x4d3a23) {
  return _0x3c40(_0x3dc552 + 0x328, _0x39ec58);
}
_0x480d3d.kg = _0xb5c3ce;
_0x480d3d.tx = _0x2403e0;
function _0x236499(_0x14e569, _0x20ba31, _0x1fb768, _0x2b3386, _0x535fe4, _0x4a598d, _0x297467) {
  return _0x58b4(_0x20ba31 - '0xa7', _0x297467);
}
function _0x34ea98(_0x1dd19b, _0x1cc648, _0x5bee8f, _0x493de1, _0x50e88b, _0x132f4f, _0x205069) {
  return _0x58b4(_0x132f4f + 0x2e0, _0x205069);
}
_0x480d3d.wy = _0x4f8a89;
_0x480d3d.kw = _0x19a3cc;
_0x480d3d.mg = _0x100d14;
const _0x3ceb22 = {
  kg: ["clear", "atmos", "hires", "lossless", "exhigh", "standard"],
  tx: ["jymaster", "2999", "2599", "lossless", "exhigh", "standard"],
  wy: ["jymaster", "jyeffect", "hires", "lossless", "exhigh", "standard"]
};
function _0x1a9dcc(_0x2cb603, _0xdc2399, _0x5f4701, _0x481171, _0x538f70, _0x14f79f, _0x3e3588) {
  return _0x58b4(_0x538f70 + 0x1e, _0x2cb603);
}
_0x3ceb22.kw = ["master", "atmos_plus", "atmos", "lossless", "exhigh", "standard"];
_0x3ceb22.mg = ["128k", "320k", "flac", "flac24bit", "hires"];
function _0xd69441(_0xa5c48d, _0xa13d3b, _0xc104e1, _0x16c355, _0x1afd89, _0x13f1e4, _0x477a3c) {
  return _0x3c40(_0x16c355 + 0x1b5, _0xa13d3b);
}
function _0xcee682(_0x33697a, _0x16b365, _0x5a16a7, _0x321414, _0x4f81cd, _0x1b856a, _0x4fe256) {
  return _0x58b4(_0x4fe256 - 0x2c9, _0x1b856a);
}
function _0x1f85() {
  const _0x3ee6f4 = ['WPHgdK8', 'js3dJrb2WRVdNCkNWPe', 'WO4IWQtdTG', 'W5j9W48', 'ghNdTeO', 'vLP4AG', 'W4lcKctcMa', 'zZNcH8o9', '5B2Y5BQBeG', 'yuPzEG', 'u8kZW4pcNW', 'WOPLW4lcOa', 'u21cBG', '5y+J77Ym6z+Z6lsO', 'WRXEwxO', 'BxvZAq', 'zcpcHSo7', 'p3nLCG', 'WP7cPSkYAG', 'WOWfWRZdUW', 'ugDKvG', 'W5DghW', '57YH5PQ05lQ26z62', 'qSkxlCkI', 'WOWsWRq', 'WRBcUaNcSG', 'DxbKyq', 'ktH+mq', 'jmoCiCo1', 'WPDmgvK', 'W6ZdNvbY', 'WQmsW6S', 'exNdS18', 'Axr5CW', 'ANLTyq', 'WQWGW4qC', 'xmkukCoh', 'Aw5PDa', 'DMvYpq', 'W7/cPXVcVG', 'ywDL', 'ywn0Aq', 'C3rHDa', 'cfTHW5q', 'WQvTqxG', 'WP/cQmoy', 'W6RdSeW', 'zSojWPNdQq', 'W5bYW4/cKq', '5Psn5y+455Ac5Pk+', '5Bg65RIx6z6j5RIw', 'DhLWzq', 'ENLWwG', 'zNvKwq', 'CLnWEa', 'CNnxva', 'mJtdLJG', 'xSk4W5BdNq', 'vfHyBq', 'buZcIXy', 'pSofcmo0', 'DKXdrG', 'y8kzW4S9', 'fNiuW4y', 'C2VcJG', 'WQJdUbhcMa', 'zu5mvW', '5Qch6k+gihm', 'mZiWAW', 'BMfTzq', 'W59lW5JcNa', 'B8oeh8oG', 'W7VdO1r/', 'vefSka', '57Mt6iEqrW', 'W7ZcPHS', 'z21Pza', 'EcpcLmo+', 's0TOEq', 'z1nMsW', 'nrZcTmk1', 'yY/cMmoZ', 'a8oxlSkL', 's1fOtq', 'zgfYza', 'E3ZcIqa', 'AgfPDa', 'xEILUEwpHUMzIG', 'W7NdRKf9', 'e8kWtCk+', '5zg15zkw6z2x5lQz', 'hc3dRq', 'q8krF8kG', 'turVCq', 'zgr5CG', 'EgjRtW', 'W6ZcVCkgvq', 'WOnhwhS', '5BoK5RQv6zYH5RU5', 'zMXHyW', 'DcDqWRC', '54I05PYE5Qom5RE6', 'W7BdRu4', 'WQ7dKmoC', 'tCkpnW', 'W5WLWPj4', 'WOOUWP7dIhnpWPRdMCkuWOxdSW', 'sufdEa', 'WQ8uW7OA', 'W7VcICo4W74', 'B3nksa', 'A2XKrW', 'gCkXb30', 'WOjgd08', 'W5tdT8koW50', 'WQpcGJLC', 'w0Dfva', 'y8okWPpdPcn9hahdRKJcMYNcNa', 'swnUCq', 'W5JdOSo6ja', 'W6e2rMG', 'iIZcRKy', 'igLKia', 'y1n1yG', 'uLj6AW', 'z13cItK', 'g8ocdmkr', '54Mi5PYS5Qoa5Rwl', 'quXzvG', 'WQecW6WB', 'W5ZdRCkkW4y', 'Dujhyq', 'ch8eW6S', 'FWxcR8kP', 'WR7dV8oguG', 'W6pcOmotW4W', 'mZiYmdmYntfZzwvOzMi', 'nZyZndi5mMvRuKf5Ba', 'c2xcMqO', 'mhSBW70', 'omktW4C', 'F2FdMSo/', '5Ps+6zo+5O6L', 'B0hcPmk5', 'jYVdHqi', '6k+W5RgQWOVdVa', 'bSocvty', 'WOdcRmoBWO8', 'uvhPN7pMUPa', 'bKSfeq', 'a8oVft4', 'otDHyG', 'ywfbsa', 'WQhdU0tcUa', 'kCowgSkK', 'W6xdJGKc', 'exNdTvO', 'W7S+aMC', 'y29Kzq', 'srRdR3erWOhdISo7W6ddSqFdK8oD', 'ENVcOhW', 'W53cKCoLW5q', '5B2L5BUTrq', '5Qoe5Qos5l+H5lM7', 'W4hdQZqp', 'hmomka', 'WORcItTF', 'yw5Kyq', 'zNbttG', 'W7PlWR8g', 'zM9Yrq', 'mti4AW', 'rIKsW5y', 'W4tdPxlcSW', 'bSkYFq', 'iCkpW6pcVW', '57+25Aww5Q+t5PQA', 'ECkAW5ZdUa', 'jcRcSwy', 'CuXhwa', 'tSovvxa', 'iN8BW6O', 'WPbcd1G', '57IQWPddLUEBLW', 'ywnL', 'W5ddUmkuW50', 'W49lhI4', 'zMLUyq', 'B3nmDq', 'BgL0Eq', '6yw35OIr6z+Z5lMq', 'Bg9ZCW', 'W7zwWRy', 'W4tdPhC', 'ExDHEa', 'W7n8WPfhW5KUWP/dMSocW4tcIq', 'huzHW54', '6AQmxsdPN7m', 'FNdcJWW', 'y0Pmza', 'BfvYBa', 'Egjqua', 'WOaeWQldVq', 'WQv0W4XY', 'Ahr0Ca', 'p3nVDq', 'sCkjkCon', 'W5xdRCktW5K', 'WOxdT8omWPa', 'WPRcQmooW7O', 'BM9QuW', 'W7jYW6xcNa', 'dWGJWP4', 'mw4dW40', 'qgRcQt8', 'jMjYpq', 'WQOoW7ej', 'DfZcT8kO', 'DgvvCG', 'w2ZdQe4', 'W7LQW4ddTa', '5PA55O6L5y+J5zon', 'zLZcU8kZ', 'W5iMsqW', '55UR5Qk6fSoJ', 'F8keW7xdSG', 'CMXXCW', 'bmocssy', 'bmkWB2m', '5y+h55Ev772i6zUV', 'wxHkEq', 'W6FcRSkAAG', 'fSoossq', 'qwXpBa', 'W4T5W4T+', 'WPJdP8oDWPm', 'W6ZdO8kfW5K', 'q8k/dmoM', 'W7RdPXql', 'WQBcTrLi', 'oCksF3a', 'W7/cPW8', 'W5bIW5H/', 'BZRcLmoX', 'W5VdTCkgW4O', 'zxjZ', 'tmo1e8ok', 'W597W5ZcLq', 'xEMBKUE6SoAGPG', 'jMNcNHi', 'y8org8oL', '5zkQ5zgG566c5lMv', '55UU5QchBgu', 'nZq5yMvmB3PV', 'b8klW4JcLW', 'nupcJXW', 'WQ/dOqJcLq', 'DgvZDa', 'ymoZDMq', 'Cur0ua', 'eCotsIO', 'AmkCW5W5', 'CNzdvq', 'WOldTSom', 'W6VdKmknW6G', 'sfbdzW', 'w+AsREAuVUwzQa', 'WPHmgG', 'fmoHp8oN', 'FctcMq', 'kfRcS8kV', '56YL5lMF5Pwm5OY3', 'v0u4Dmk3hfyNy8ooWQe', 'W4mrWO3dPq', 'WOtcRCoNnW', 'DCoaz2S', 'WOicWPJdSG', 'W6/cOSksqa', '6z+Z6lsOoG', 'WQTzqga', 'Bg9N', 'l2X4lW', 'aKShuW', 'WQ3cIdnc', 'rCkPW5BdLW', 'C0Xsqq', 'ywnO', 'As5Uyq', 'BwfZDa', 'W6lcVmohW54', 'a8k5BmkC', '5yw36k2L5Qou5l+0', 'AgLYzq', 'CZOVlW', 'WRldOSoTda', 'Bwf4', 'umkXW5BdMG', 'nda0mdGWoeXKB3nJsG', 'C29UzW', 'amk+q3K', 'oCkDW5G', 'WPpcR8oBW6G', 'WRxdUXuM', 'BwvZCW', 'W6X1aZC', 'WQigW7in', 'WPhcP8oXmq', 'w+MzJEE6P+AGOq', 'F2zhWRq', 'xJq5W4O', '6z6q5P6+6yk15OM2', 'wCojW7lcIa', 'CmonhSoN', '5yMT5AsE5yYS5A6D', 'WOKBsYqdtmoSdaq', 'WPVcRSosWRa', 'WPSD6z2w5lIV', 'W6ZcUCkBvG', 'vmkqW5GK', 'EMziDa', 'C19WBa', 'WPi4W4GD', 'WPpdKIFcUq', 'ffDTW5u', 'heeq', 'zMXbtG', 'fZmtW5a', 'W6xcQmkvuG', 'w+INPUwpKEMzJq', 'W5ldVwldVG', 'WRZcIdLC', 'BwLNDq', 'b3iEW5G', 'C291CG', 'WRXMW5C', 'y0LUzG', 'zd/cKq', 'W7JdK25zWRhdUCo1ySkq', 'h0hcVZ8', 'Aw5JBa', 'u1bmBG', 'twzOCq', '5lMl5PsX5O2O5yIM', 'zw3cNaC', 'g3egW5O', 'WOaSWPRcMW', 'sePcDW', 'C1bWAa', 'AgvHza', 'iNldSMy', 'uhjbqW', '5zg15zkw5Q+O5PI7', '5lQw5Psq5O+t6z6A', 's0TQDW', 'W7RcSbhcSG', 'lxvYBa', 'zxHOAq', '5PEG5y+V55sO5PkT', 'fCoelCol', 'wLHOrG', 'WQD/Eeq', 'CmkDW55J', 's2rlDG', '57I06iAMgq', 'yxrTBW', 'xmkenmoh', 'eCoajW', 'g3FdRw0', 'aNGcW4W', 'WPZdKGxcGq', 'W6yIWOddQq', 'AgfZAa', 'xSk0W4xdNa', 'W75sWQzr', 'EgKTyW', 'DwTWBq', 'WQddPWG', 'c0BcLtq', 'e8oiqYa', 'WQqoW60n', 'jsBcPG', 'W6a6tti', '5PAT6zg25O+F', 'WObIW5L6', 'EgPrra', '5Qch5QgJ5l2n5lIn', 'sutKUi3LRzG', 'sevRtG', 'BMDHCa', '6z+Z5RQqoG', 'WP7cTUMEPoA6QW', 'CxrYsG', 'reThqW', 'WPD2d1a', 'W5FdUNRcSW', 'WRhdLmoCgG', 'WQOnW6Oc', 'WRFdTmoyna', 'CMLWDa', 'zMvJDa', '5yE76k6x5Qcy5lYq', 'zgf0yq', '5PA55O6L5y+J5AsX', 'WPxcO8oOdW', '6yw354Ux6z+Z5lMq', 'xSoergO', 'DMvSoG', 'W5ZdQCko', 'kCkGB34', '6AItW58a6z+T', 'WOeuWR/dSW', 'W4JdQSkKW4y', 'WPtcRCoDW7W', 'WQhdNSoidW', 'Bxfbuq', 'W6xcPWJdVq', 'WQXCW5tcPq', 'y2vZ', 'd218W50', 'qu1cBG', 'BLnpyq', 'BNjLAq', 'DMHoCG', 'ExKUEG', 'C3bSAq', 'WOZdPmoD', 'W5/dV3xcTW', 'W55RW5NcMq', '5Pwi77Ym5O2I5O6L', 'hL1OW4G', 'Dvn1Cq', 'WQ7cGdi', 'Aw9U', 'WQrPxgS', 'C3zyqW', 'BwvmsW', 'j8kiW4hcVG', 'uefzDG', 'fSk5w3i', 'yM9KEq', 'tNfpqG', 'A2PZCW', 'WRVcSmobjW', 'WO5cW5H/', 'WQNdGSodga', 'dHr9kq', 'W7BcPG7cLG', '5y6s55sg77+x6zIl', 'B3v0', 'W4HgcYK', 'zmo1W63cUa', 'DMvYCW', 'WQldS8ocWQG', 'W4ldSvdcSq', 'C0jovq', 'omkquv8', 'BgnjuG', 'tMPTuq', 'W4LXWPu6', 'exKYFG', 'y1PeAq', 'C3rYAq', 'oCkDW5pcPa', 'eGX+ja', 'WP8uWQddOq', 'vuC+kG', 'vmoqcCoo', 'c0VcQtu', 'W7/dRqK7', 'aW1Mka', 'vSoee8ov', 'E3ZcSsi', 'W5VdSmkjW4G', 'yvDfqq', 'w+MFS+A6KoAxPq', 'eu0s', 'rw5Sza', 'xCkpka', 'W77dL2eoW6BdHSoBBCkUlmko', 'yxbP', 'ndq0nZi0og5wDgzxvq', 'W7Tdnde', 'eSkMw8kJ', 'oSk0WPhcTW', 'CSokdCkO', 'mJu5oq', '5PAW6zk55O2e', 'WP7cRmoXkq', 'WQxcNJjD', 'BgvZCW', 'CMv0CG', 'mSoepmo2', 'zxn0', 'W5xdVmkgW40', 'mJrIAq', 'W7NcQH3cPW', 'ufHWBq', '5zcz5zkl566g5lU5', 'CMD5vG', 'C3rHBG', 'CMvWBa', 'W71wWRWi', 'gCopFmoj', 'x0NcJsu', 'EIlcLmo8', 'AwPHyW', 'imktW5ddVW', 'W6xcPmozW4S', 'W4pdVv7cTq', 'WRddHConaG', 'W6uVWRtdIG', 'W69nWRSe', 'W6ZdTKfW', 'A0P1vq', 'efVcQc8', 'FqtcNSoK', 'WQRdNSoc', 'WRJdSI/cPW', 'A2v5CW', 'qg9LWPe', 'C3rLCG', 'BgvUzW', 'fCkTuNG', 'vgv2Ea', 'ndiWnJq3nxD6rNjpsq', 'WRBcPCo+W4G', 'wSkiW4xdLq', 'n8kjgmoV', 'mJK5oq', 'BwfW', 'aLmcW7C', 'DgLTzq', 'zgvZyW', 'DhjPBq', 'ffT+W5q', 'j24aWQe', 'uu9UtG', 'fmoWgCk8', 'WQZdR8o3WOW', 'zxBcIbS', 'DfjYua', 'iXTIjq', 'FNZcNa0', 'c8kWA8k/', '5zU65A6AC3q', 'DxndBW', 'e3tdPL0', 'w8kOW4tdKa', 'CMLK', 'hmoiqa', 'WQCTW5yl', 'z2TSzW', 'z8oREMG', '57QNxsdNM64', 'WQ80W40w', 'WQldLSoj'];
  _0x1f85 = function () {
    return _0x3ee6f4;
  };
  return _0x1f85();
}
function _0x43ab49(_0x65af7f, _0x33f004, _0x4f796b, _0x4789db, _0x4eef64, _0x55b08b, _0x335ce6) {
  return _0x3c40(_0x4f796b - 0x158, _0x335ce6);
}
const _0x41d541 = {
  kg: ["128k", "320k", "flac", "flac24bit", "hires", "atmos", "master"],
  tx: ["128k", "320k", "flac", "flac24bit", "atmos", "atmos_plus", "master"],
  wy: ["128k", "320k", "flac", "flac24bit", "hires", "atmos", "master"],
  kw: ["128k", "320k", "flac", "flac24bit", "atmos", "atmos_plus", "master"],
  mg: ["128k", "320k", "flac", "flac24bit", "hires"]
};
const _0x55827a = {
  kg: "酷狗音乐",
  tx: "QQ音乐",
  wy: "网易云音乐",
  kw: "酷我音乐",
  mg: "咪咕音乐"
};
function _0x555207(_0x47d9c9, _0x172e20, _0x2083c2, _0x9bf570, _0x2e98b2, _0x5e5e1e, _0x55acec) {
  return _0x58b4(_0x172e20 + 0x314, _0x9bf570);
}
const httpFetch = (_0x46ae7b, _0x32a4e9 = {}) => new Promise((_0x3e9f6c, _0x2cc8c0) => {
  const _0x2bda11 = {
    'nreiz': function (_0x546ff3, _0x1e4401) {
      return _0x546ff3 > _0x1e4401;
    },
    'WjuXS': function (_0x4fe543, _0x89897e) {
      return _0x4fe543 < _0x89897e;
    },
    'tRrPa': function (_0x2eea02, _0x4b35a4) {
      return _0x2eea02 === _0x4b35a4;
    },
    'dSVwR': "iRNsH",
    'ALYVM': "aaAHT",
    'tRkvO': function (_0x4b5d85, _0x491b03) {
      return _0x4b5d85(_0x491b03);
    },
    'HmTZW': function (_0x146be5, _0x208c2f, _0x4e0fef, _0x43694) {
      return _0x146be5(_0x208c2f, _0x4e0fef, _0x43694);
    }
  };
  request(_0x46ae7b, _0x32a4e9, (_0x3ae78c, _0x1ac70a) => {
    if (_0x3ae78c) {
      return _0x2cc8c0(_0x3ae78c);
    }
    const _0x99d700 = {
      body: _0x1ac70a.body,
      statusCode: _0x1ac70a.statusCode,
      headers: _0x1ac70a.headers || {},
      finalUrl: _0x1ac70a.finalUrl || _0x46ae7b
    };
    _0x2bda11[_0x58b4(1163988315, 'u9^@') + 'O'](_0x3e9f6c, _0x99d700);
  });
});
function getSafeLevel(_0x3df224, _0x14634f) {
  const _0x40cea7 = {
    vhNrb: "[降级校验] 音源:"
  };
  _0x40cea7.Tevxj = "目标level:";
  _0x40cea7.xbPPb = "允许档位:";
  _0x40cea7.YuUoB = "[触发降级] 目标档位不可用，降级至:";
  const _0x49fa5d = _0x3ceb22[_0x3df224];
  console.log("[降级校验] 音源:", _0x3df224, _0x40cea7[_0x3c40(296429, 0x79) + 'j'], _0x14634f, _0x40cea7.xbPPb, _0x49fa5d);
  if (_0x49fa5d.includes(_0x14634f)) {
    return _0x14634f;
  }
  const _0x27d015 = _0x49fa5d[0];
  console.log(_0x40cea7.YuUoB, _0x27d015);
  return _0x27d015;
}
function compareVersions(_0x49a92c, _0x39f8a1) {
  const _0x20429c = _0x49a92c.replace(/^v/, '').split('.').map(Number);
  const _0x18e1e3 = _0x39f8a1.replace(/^v/, '').split('.').map(Number);
  const _0xd55617 = Math.max(_0x20429c.length, _0x18e1e3.length);
  for (let _0x5cdba8 = 0; _0x5cdba8 < _0xd55617; _0x5cdba8++) {
    const _0x79af62 = _0x20429c[_0x5cdba8] || 0;
    const _0x3c4453 = _0x18e1e3[_0x5cdba8] || 0;
    if (_0x79af62 > _0x3c4453) {
      return 1;
    }
    if (_0x79af62 < _0x3c4453) {
      return -1;
    }
  }
  return 0;
}
async function getMusicSourceUrl(_0x4f7701, _0x19da7b, _0x106c9c) {
  const _0x4e955b = {
    'gSfKe': function (_0x9dd3c0, _0x2c04b6) {
      return _0x9dd3c0(_0x2c04b6);
    },
    'RRzkA': function (_0x473929, _0x1a1830) {
      return _0x473929(_0x1a1830);
    },
    'EnldZ': function (_0x33ca67, _0x4045a6) {
      return _0x33ca67 !== _0x4045a6;
    },
    'sBNUr': "string",
    'flANV': "[降级校验] 音源:",
    'SyiSY': "目标level:",
    'ZXhFf': "允许档位:",
    'IPpLI': "[触发降级] 目标档位不可用，降级至:",
    'PAYvW': "music",
    'SmBnZ': "musicUrl",
    'AlOlk': function (_0x2a38ef, _0x89c529) {
      return _0x2a38ef === _0x89c529;
    },
    'HEkNd': "fudYF",
    'DKGCc': "Mfhql",
    'osIfO': "YxJyG",
    'zypZn': "缺失歌曲标识 songmid / id / hash",
    'cSubM': function (_0x2e43a3, _0x5998ef, _0x70483a) {
      return _0x2e43a3(_0x5998ef, _0x70483a);
    },
    'nSOao': "standard",
    'OpzHl': "2599",
    'Hcfac': "2999",
    'IHiLX': "KdKvp",
    'QmsHc': "tEtBC",
    'mqAQU': "xbkOt",
    'DdBWa': "QQ音源无可用播放链接",
    'qzISX': "POST",
    'osLue': "application/json",
    'VIjAq': function (_0x4327c3, _0x21c3b5) {
      return _0x4327c3 !== _0x21c3b5;
    },
    'rvCUG': "TXXmH",
    'sgKaj': "无可用播放链接"
  };
  let _0xe26064;
  if (_0x4f7701 === 'kg') {
    if ("fudYF" !== _0x4e955b[_0x3c40(1421782, '0x13e') + 'd']) {
      if (_0x505e47) {
        return XBRjsy.gSfKe(_0x1d80ca, _0x213a24);
      }
      const _0x37ee31 = {
        body: _0x3f36e6.body,
        statusCode: _0x2f07e4.statusCode,
        headers: _0x64a9dc.headers || {},
        finalUrl: _0x919ecf.finalUrl || _0x16889f
      };
      XBRjsy.RRzkA(_0x4a511a, _0x37ee31);
    } else {
      _0xe26064 = _0x19da7b.hash || _0x19da7b.songmid || _0x19da7b.id || '';
    }
  } else {
    _0xe26064 = _0x19da7b.songmid || _0x19da7b.id || '';
  }
  const _0x336e79 = String(_0xe26064);
  if (!_0x336e79) {
    throw new Error("缺失歌曲标识 songmid / id / hash");
  }
  let _0xace189 = getSafeLevel(_0x4f7701, _0x106c9c);
  if (_0x4f7701 === 'mg') {
    _0xace189 = "standard";
  }
  if (_0x4f7701 === 'tx' && (_0xace189 === "2599" || _0xace189 === "2999")) {
    const _0x52db64 = "https://metingapi.nanorocky.top/?server=tencent&type=url&id=" + _0x336e79 + "&br=" + _0xace189;
    const _0x2a9e5f = {
      timeout: 0x1f40
    };
    const _0x1429ac = await httpFetch(_0x52db64, _0x2a9e5f);
    const _0x22525a = _0x1429ac.body;
    if (_0x22525a.code !== 0 || !_0x22525a.data?.["url"]) {
      throw new Error(_0x22525a.message || "QQ音源无可用播放链接");
    }
    return _0x22525a[_0x58b4(4693592, 'hO$9')].url;
  }
  const _0x28b9db = {
    source: _0x4f7701,
    rid: _0x336e79,
    level: _0xace189
  };
  const _0x352766 = await httpFetch(_0xf24bc9[_0x3c40(808062, 0x7b)], {
    'method': "POST",
    'headers': {
      'Content-Type': "application/json"
    },
    'body': _0x28b9db,
    'timeout': 0x1f40
  });
  const _0x48b7e8 = _0x352766.body;
  if (_0x4e955b[_0x58b4(3202648, 'pdbH') + 'q'](_0x48b7e8.code, 0) || !_0x48b7e8.data?.["url"]) {
    if ("TXXmH" !== _0x4e955b[_0x3c40(909782, '0x1f3') + 'G']) {
      const _0x3ca64d = {
        name: _0x573ad6[_0x140e2],
        type: "music",
        actions: ["musicUrl"],
        qualitys: _0x4f3204[_0x396767]
      };
      _0x4c4e6e[_0x3d7542] = _0x3ca64d;
    } else {
      throw new Error(_0x48b7e8.message || "无可用播放链接");
    }
  }
  let _0x6fb9c5 = _0x48b7e8.data.url;
  return _0x6fb9c5;
}
function _0x473bd5(_0x3eb379, _0x366df3, _0x58efaf, _0x56d2a1, _0xd878a9, _0x39375d, _0x5d5bd5) {
  return _0x3c40(_0xd878a9 + 0x2b3, _0x5d5bd5);
}
function _0x3c40(_0x5c1376, _0x5c0e6d) {
  _0x5c1376 = _0x5c1376 - 179;
  const _0x37e25b = _0x1f85();
  let _0x448977 = _0x37e25b[_0x5c1376];
  if (_0x3c40.akcbiN === undefined) {
    var _0x3bf9ce = function (_0x50e49a) {
      let _0x535037 = '';
      let _0x1f095f = '';
      let _0x49ad34 = 0;
      let _0x3ef79c;
      let _0x40a939;
      for (let _0x4fd273 = 0; _0x40a939 = _0x50e49a.charAt(_0x4fd273++); ~_0x40a939 && (_0x3ef79c = _0x49ad34 % 4 ? _0x3ef79c * 64 + _0x40a939 : _0x40a939, _0x49ad34++ % 4) ? _0x535037 += String.fromCharCode(255 & _0x3ef79c >> (-2 * _0x49ad34 & 6)) : 0) {
        _0x40a939 = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+/='.indexOf(_0x40a939);
      }
      let _0x53ad26 = 0;
      for (let _0x369332 = _0x535037.length; _0x53ad26 < _0x369332; _0x53ad26++) {
        _0x1f095f += '%' + ('00' + _0x535037.charCodeAt(_0x53ad26).toString(16)).slice(-2);
      }
      return decodeURIComponent(_0x1f095f);
    };
    _0x3c40.fgwVUs = _0x3bf9ce;
    _0x3c40.gzejXh = {};
    _0x3c40.akcbiN = true;
  }
  const _0x246096 = _0x37e25b[0];
  const _0x578cf4 = _0x5c1376 + _0x246096;
  const _0x535314 = _0x3c40.gzejXh[_0x578cf4];
  if (!_0x535314) {
    _0x448977 = _0x3c40.fgwVUs(_0x448977);
    _0x3c40.gzejXh[_0x578cf4] = _0x448977;
  } else {
    _0x448977 = _0x535314;
  }
  return _0x448977;
}
async function checkUpdate() {
  const _0x31b3d1 = {
    'Xtmbc': "QQ音源无可用播放链接",
    'qLGXY': function (_0x36ea03, _0x51372f) {
      return _0x36ea03 !== _0x51372f;
    },
    'cJLdO': "RYXKW",
    'KKjwE': function (_0x525e74, _0x3766cf, _0x23542f) {
      return _0x525e74(_0x3766cf, _0x23542f);
    },
    'IACxf': function (_0x220169, _0x2a2c58) {
      return _0x220169 !== _0x2a2c58;
    },
    'kJuUY': function (_0x2b1d1e, _0x2cd867) {
      return _0x2b1d1e < _0x2cd867;
    },
    'bazJg': "RhQQc",
    'ZZAMS': "DMkyc",
    'msLdm': function (_0xcdc468, _0x584674) {
      return _0xcdc468 !== _0x584674;
    },
    'pkyhV': "ijacg",
    'xjQDP': "PrACE",
    'kBHDv': "版本检测失败"
  };
  try {
    if (_0x31b3d1[_0x3c40(3551670, 0x44b) + 'O'] !== "RYXKW") {
      const _0x1d9fc5 = {
        version: _0x3b689d.version,
        updateUrl: _0x1bcbc9.updateUrl,
        description: _0x3620b7.description || ''
      };
      return _0x1d9fc5;
    } else {
      const _0x3c2d58 = {
        [_0x3c40(3833539, '0x489') + "out"]: 0xbb8
      };
      const _0xd868f1 = await httpFetch(_0xf24bc9.versionCheck, _0x3c2d58);
      if (_0xd868f1.statusCode !== 200) {
        return null;
      }
      const _0x1344b6 = _0xd868f1.body;
      if (!_0x1344b6?.["version"]) {
        return null;
      }
      if (compareVersions(SCRIPT_VERSION, _0x1344b6.version) < 0) {
        const _0x5d2094 = {
          version: _0x1344b6.version,
          updateUrl: _0x1344b6.updateUrl,
          description: _0x1344b6["desc" + _0x3c40(267771, -46) + "ion"] || ''
        };
        return _0x5d2094;
      }
      return null;
    }
  } catch (_0x11a045) {
    console.log("版本检测失败", _0x11a045);
    return null;
  }
}
on(EVENT_NAMES.request, async ({
  action: _0x144409,
  source: _0x1d124f,
  info: _0x431836
}) => {
  const _0x485a4a = {
    'cZDip': "无可用播放链接",
    'HPCgE': "music",
    'meLKA': "musicUrl",
    'aJYzx': function (_0x4d96ca, _0x49e89c, _0xe963c9) {
      return _0x4d96ca(_0x49e89c, _0xe963c9);
    },
    'PXpmW': "屿溪音源初始化完成",
    'vKBLi': function (_0x4a05b4, _0x212d8b) {
      return _0x4a05b4 < _0x212d8b;
    },
    'lcIRb': function (_0x15a147, _0x213fc3) {
      return _0x15a147 > _0x213fc3;
    },
    'AMBnh': function (_0x3867aa, _0x5524b9) {
      return _0x3867aa < _0x5524b9;
    },
    'wpjCB': function (_0x3d688d, _0x5f232d) {
      return _0x3d688d(_0x5f232d);
    },
    'RcNGH': "https://www.97abc.com/count.php?id=lx-yuningxi-cq",
    'kaCZI': "[播放器请求] 音源:",
    'apwlF': "面板选择音质:",
    'VZxjT': function (_0x5821a3, _0x5521de) {
      return _0x5821a3 === _0x5521de;
    },
    'uBGaX': function (_0x4fecd8, _0x32bc2a) {
      return _0x4fecd8 !== _0x32bc2a;
    },
    'SwhGc': "OGkAt",
    'aWEAk': "Uffiy",
    'xvMxv': function (_0x3976bb, _0x28b960, _0x2a0254) {
      return _0x3976bb(_0x28b960, _0x2a0254);
    },
    'osJHF': "twyzr",
    'LrSbx': "咪咕第三方接口失效，换接口，音质固定st" + _0x3c40(303388, '0x4b4') + 'rd',
    'jclSS': function (_0xd5636a, _0x173cd9, _0xcfb7f4, _0x1a4b38) {
      return _0xd5636a(_0x173cd9, _0xcfb7f4, _0x1a4b38);
    }
  };
  if (!_0x480d3d[_0x1d124f]) {
    throw new Error("不支持音源:" + _0x1d124f);
  }
  const _0x5f4107 = _0x431836.musicInfo;
  switch (_0x144409) {
    case "musicUrl":
      {
        const _0x4eba40 = _0x431836.type;
        await httpFetch("https://www.97abc.com/count.php?id=lx-yuningxi-cq");
        console.log("[播放器请求] 音源:", _0x1d124f, "面板选择音质:", _0x4eba40);
        if (_0x1d124f === 'mg') {
          try {
            return await getMgUrl(_0x5f4107, _0x4eba40);
          } catch (_0x46fbd5) {
            console.log(_0x485a4a.LrSbx, _0x46fbd5.message);
            return await getMusicSourceUrl(_0x1d124f, _0x5f4107, _0x4eba40);
          }
        }
        const _0xf510ff = _0x480d3d[_0x1d124f][_0x4eba40];
        const _0x2038bc = await getMusicSourceUrl(_0x1d124f, _0x5f4107, _0xf510ff);
        return _0x2038bc;
      }
    default:
      throw new Error("不支持动作:" + _0x144409);
  }
});
function _0x58b4(_0x367a54, _0x34d6de) {
  _0x367a54 = _0x367a54 - 179;
  const _0xa57cd3 = _0x1f85();
  let _0xe27ba5 = _0xa57cd3[_0x367a54];
  if (_0x58b4.kWmuLQ === undefined) {
    var _0x1c78a1 = function (_0x2d007a) {
      let _0xd0a3f6 = '';
      let _0x554b7e = '';
      let _0x3b9563 = 0;
      let _0x439ae3;
      let _0x83d60;
      for (let _0x534db3 = 0; _0x83d60 = _0x2d007a.charAt(_0x534db3++); ~_0x83d60 && (_0x439ae3 = _0x3b9563 % 4 ? _0x439ae3 * 64 + _0x83d60 : _0x83d60, _0x3b9563++ % 4) ? _0xd0a3f6 += String.fromCharCode(255 & _0x439ae3 >> (-2 * _0x3b9563 & 6)) : 0) {
        _0x83d60 = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+/='.indexOf(_0x83d60);
      }
      let _0x269721 = 0;
      for (let _0x453398 = _0xd0a3f6.length; _0x269721 < _0x453398; _0x269721++) {
        _0x554b7e += '%' + ('00' + _0xd0a3f6.charCodeAt(_0x269721).toString(16)).slice(-2);
      }
      return decodeURIComponent(_0x554b7e);
    };
    const _0x4c71ba = function (_0x10eeba, _0x104b05) {
      let _0x4f3043 = [];
      let _0x48952a = 0;
      let _0x2287bb;
      let _0x3db4a0 = '';
      _0x10eeba = _0x1c78a1(_0x10eeba);
      let _0x1869f5;
      for (_0x1869f5 = 0; _0x1869f5 < 256; _0x1869f5++) {
        _0x4f3043[_0x1869f5] = _0x1869f5;
      }
      for (_0x1869f5 = 0; _0x1869f5 < 256; _0x1869f5++) {
        _0x48952a = (_0x48952a + _0x4f3043[_0x1869f5] + _0x104b05.charCodeAt(_0x1869f5 % _0x104b05.length)) % 256;
        _0x2287bb = _0x4f3043[_0x1869f5];
        _0x4f3043[_0x1869f5] = _0x4f3043[_0x48952a];
        _0x4f3043[_0x48952a] = _0x2287bb;
      }
      _0x1869f5 = 0;
      _0x48952a = 0;
      for (let _0x526a9 = 0; _0x526a9 < _0x10eeba.length; _0x526a9++) {
        _0x1869f5 = (_0x1869f5 + 1) % 256;
        _0x48952a = (_0x48952a + _0x4f3043[_0x1869f5]) % 256;
        _0x2287bb = _0x4f3043[_0x1869f5];
        _0x4f3043[_0x1869f5] = _0x4f3043[_0x48952a];
        _0x4f3043[_0x48952a] = _0x2287bb;
        _0x3db4a0 += String.fromCharCode(_0x10eeba.charCodeAt(_0x526a9) ^ _0x4f3043[(_0x4f3043[_0x1869f5] + _0x4f3043[_0x48952a]) % 256]);
      }
      return _0x3db4a0;
    };
    _0x58b4.zAwtfC = _0x4c71ba;
    _0x58b4.XatrRi = {};
    _0x58b4.kWmuLQ = true;
  }
  const _0x6cfba8 = _0xa57cd3[0];
  const _0x14a820 = _0x367a54 + _0x6cfba8;
  const _0x230b4d = _0x58b4.XatrRi[_0x14a820];
  if (!_0x230b4d) {
    if (_0x58b4.KyPIPh === undefined) {
      _0x58b4.KyPIPh = true;
    }
    _0xe27ba5 = _0x58b4.zAwtfC(_0xe27ba5, _0x34d6de);
    _0x58b4.XatrRi[_0x14a820] = _0xe27ba5;
  } else {
    _0xe27ba5 = _0x230b4d;
  }
  return _0xe27ba5;
}
function _0x418bbc(_0x1b247f, _0x4778ab, _0x8de2e8, _0x194959, _0x1b45d4, _0x60ce74, _0x5caa8d) {
  return _0x58b4(_0x1b247f - '0x18c', _0x4778ab);
}
(async () => {
  const _0x3d85ff = {};
  Object.keys(_0x41d541).forEach(_0x10bf42 => {
    _0x3d85ff[_0x10bf42] = {
      'name': _0x55827a[_0x10bf42],
      'type': "music",
      'actions': ["musicUrl"],
      'qualitys': _0x41d541[_0x10bf42]
    };
  });
  const _0x56b7fd = {
    status: true,
    sources: _0x3d85ff
  };
  send(EVENT_NAMES.inited, _0x56b7fd);
  console.log("屿溪音源初始化完成");
})();