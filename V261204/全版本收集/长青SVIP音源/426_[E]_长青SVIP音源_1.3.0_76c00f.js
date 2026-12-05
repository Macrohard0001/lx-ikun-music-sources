/**
 * @name 长青SVIP音源
 * @description 音源更新，关注微信公众号: 元力菌
 * @version 1.3.0
 * @author SVIP
 * @mail 微信公众号: 元力菌
 * @homepage 微信公众号: 元力菌
 * @update_url https://13413.kstore.vip/lxmusic/changqing.json
 */
const {
    EVENT_NAMES: _pVHY,
    request: _Upx,
    on: _ej,
    send: _MBDf,
  } = globalThis.lx,
  _jd = "1.3.0",
  _qw = "https://13413.kstore.vip/lxmusic/changqing.json",
  _dab = {
    kg: { "128k": "standard", "320k": "exhigh", flac: "lossless" },
    tx: { "128k": "standard", "320k": "exhigh", flac: "lossless" },
    wy: { "128k": "standard", "320k": "exhigh", flac: "lossless" },
    kw: { "128k": "standard", "320k": "exhigh", flac: "lossless" },
    mg: { "128k": "standard", "320k": "exhigh", flac: "lossless" },
  },
  _ru = {
    kg: {
      musicUrl(r, e) {
        let t = "";
        const n = r.hash;
        return (
          console.log(e, n),
          (t = `http://yinyue.haitangw.net/kg/kg_song_kw.php?type=mp3&id=${n}&level=${e}`),
          new Promise((r) => {
            r(t);
          })
        );
      },
    },
    tx: {
      musicUrl(r, e) {
        let t = "";
        const n = r.songmid;
        return (
          console.log(e, n),
          (t = `http://yinyue.haitangw.net/qq/qq_kw.php?type=mp3&id=${n}&level=${e}`),
          new Promise((r) => {
            r(t);
          })
        );
      },
    },
    wy: {
      musicUrl(r, e) {
        let t = "";
        const n = r.songmid;
        return (
          console.log(e, n),
          (t = `http://yinyue.haitangw.net/wy/wy.php?type=mp3&id=${n}&level=${e}`),
          new Promise((r) => {
            r(t);
          })
        );
      },
    },
    kw: {
      musicUrl(r, e) {
        let t = "";
        const n = r.songmid;
        return (
          console.log(e, n),
          (t = `http://yinyue.haitangw.net/kw/kw.php?type=mp3&id=${n}&level=${e}`),
          new Promise((r) => {
            r(t);
          })
        );
      },
    },
    mg: {
      musicUrl(r, e) {
        let t = "";
        const n = r.songmid;
        return (
          console.log(e, n),
          (t = `http://yinyue.haitangw.net/mg/migu.php?type=mp3&id=${n}&level=${e}`),
          new Promise((r) => {
            r(t);
          })
        );
      },
    },
  },
  _nzi = (r, e) => {
    const t = r.split(".").map(Number),
      n = e.split(".").map(Number);
    for (let r = 0; r < Math.max(t.length, n.length); r++) {
      const e = t[r] || 0,
        l = n[r] || 0;
      if (e > l) return 1;
      if (e < l) return -1;
    }
    return 0;
  },
  _ui = async () =>
    new Promise((r, e) => {
      var t, n;
      _Upx(_qw, { method: "GET", timeout: 3e3 }, (e, t) => {
        if (e || t.statusCode !== 99924 + 99724 - 99724)
          return (
            console.log("检查更新失败:", e || t.statusMessage),
            void r(null)
          );
        var n, l, o, g;
        try {
          const e = t.body;
          _nzi(_jd, e.version) < 0
            ? r({
                version: e.version,
                updateUrl: e.updateUrl,
                description: e.description || "",
              })
            : r(null);
        } catch (e) {
          (console.log("解析版本信息失败:", e), r(null));
        }
      });
    });
(_ej(_pVHY.request, ({ source: r, action: e, info: t }) => {
  if (e === "musicUrl")
    return (
      console.log(_ru[r].musicUrl(t.musicInfo, _dab[r][t.type]), r),
      _ru[r].musicUrl(t.musicInfo, _dab[r][t.type])
    );
}),
  _ui()
    .then((r) => {
      if (r) {
        const e = `发现新版本 v${r.version}\n${r.description ? "更新内容: " + r.description + "\n" : ""}请更新后使用`;
        return (
          _MBDf(_pVHY.updateAlert, { log: e, updateUrl: r.updateUrl }),
          void console.log("发现新版本,需要更新,脚本将不会初始化:", r)
        );
      }
      var e,
        t,
        n,
        l,
        o,
        g,
        h,
        C,
        i,
        u,
        p,
        d,
        f,
        a,
        m,
        c,
        S,
        s,
        y,
        _,
        w,
        k,
        q,
        v,
        U,
        j,
        $,
        x,
        b,
        M,
        D,
        P,
        V,
        H,
        Y,
        B,
        N,
        T,
        E,
        z;
      (console.log("当前已是最新版本,正常初始化"),
        _MBDf(_pVHY.inited, {
          openDevTools: !1,
          sources: {
            kg: {
              name: "kg音乐",
              type: "music",
              actions: ["musicUrl"],
              qualitys: ["128k", "320k", "flac"],
            },
            tx: {
              name: "tx音乐",
              type: "music",
              actions: ["musicUrl"],
              qualitys: ["128k", "320k", "flac"],
            },
            wy: {
              name: "wy音乐",
              type: "music",
              actions: ["musicUrl"],
              qualitys: ["128k", "320k", "flac"],
            },
            kw: {
              name: "kw音乐",
              type: "music",
              actions: ["musicUrl"],
              qualitys: ["128k", "320k", "flac"],
            },
            mg: {
              name: "mg音乐",
              type: "music",
              actions: ["musicUrl"],
              qualitys: ["128k", "320k", "flac"],
            },
          },
        }));
    })
    .catch((r) => {
      var e,
        t,
        n,
        l,
        o,
        g,
        h,
        C,
        i,
        u,
        p,
        d,
        f,
        a,
        m,
        c,
        S,
        s,
        y,
        _,
        w,
        k,
        q,
        v,
        U,
        j,
        $,
        x,
        b,
        M,
        D,
        P,
        V,
        H,
        Y,
        B,
        N,
        T,
        E,
        z,
        A,
        I,
        F,
        G,
        J,
        K,
        L,
        O;
      (console.log("检查更新出错,正常初始化:", r),
        _MBDf(_pVHY.inited, {
          openDevTools: !1,
          sources: {
            kg: {
              name: "kg音乐",
              type: "music",
              actions: ["musicUrl"],
              qualitys: ["128k", "320k", "flac"],
            },
            tx: {
              name: "tx音乐",
              type: "music",
              actions: ["musicUrl"],
              qualitys: ["128k", "320k", "flac"],
            },
            wy: {
              name: "wy音乐",
              type: "music",
              actions: ["musicUrl"],
              qualitys: ["128k", "320k", "flac"],
            },
            kw: {
              name: "kw音乐",
              type: "music",
              actions: ["musicUrl"],
              qualitys: ["128k", "320k", "flac"],
            },
            mg: {
              name: "mg音乐",
              type: "music",
              actions: ["musicUrl"],
              qualitys: ["128k", "320k", "flac"],
            },
          },
        }));
    }));
