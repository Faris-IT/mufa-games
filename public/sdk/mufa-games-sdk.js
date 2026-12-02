/*! Mufa Games SDK v0.1.0 — dipasang di dalam game; berkomunikasi dengan platform lewat postMessage. */
(function (global) {
  "use strict";

  var TIMEOUT_MS = 8000;

  function referrerOrigin() {
    try { return new URL(document.referrer).origin; } catch (e) { return null; }
  }

  function init(options) {
    var gameId = options && options.gameId;
    if (!gameId) return Promise.reject(new Error("MufaGames.init: gameId wajib diisi"));

    var embedded = global.parent && global.parent !== global;
    var platformOrigin = (options && options.platformOrigin) || referrerOrigin() || "*";
    var pending = {};
    var seq = 0;

    if (embedded) {
      global.addEventListener("message", function (e) {
        if (e.source !== global.parent) return;
        if (platformOrigin !== "*" && e.origin !== platformOrigin) return;
        var m = e.data;
        if (!m || m.mufa !== 1 || !pending[m.id]) return;
        var p = pending[m.id];
        delete pending[m.id];
        clearTimeout(p.timer);
        if (m.ok) p.resolve(m.data);
        else {
          var err = new Error((m.data && m.data.error) || "request_failed");
          err.data = m.data;
          p.reject(err);
        }
      });
    }

    function request(action, payload) {
      if (!embedded) return Promise.reject(new Error("offline"));
      return new Promise(function (resolve, reject) {
        var id = "r" + (++seq) + "-" + Math.random().toString(36).slice(2);
        var timer = setTimeout(function () { delete pending[id]; reject(new Error("timeout")); }, TIMEOUT_MS);
        pending[id] = { resolve: resolve, reject: reject, timer: timer };
        global.parent.postMessage({ mufa: 1, id: id, action: action, payload: payload || {} }, platformOrigin);
      });
    }

    // Skor dan achievement tidak melempar error: hasilnya selalu { accepted, ... }
    function soft(promise) {
      return promise.catch(function (e) { return { accepted: false, reason: (e && e.message) || "error" }; });
    }

    var lsKey = function (k) { return "mufa:" + gameId + ":" + k; };
    var offline = !embedded;

    var api = {
      gameId: gameId,
      offline: offline,
      player: {
        getProfile: function () {
          return offline ? Promise.resolve({ authenticated: false, offline: true }) : request("profile");
        },
      },
      scores: {
        // submit({ score: 1200, metadata?: {...} }) -> { accepted, verified?, reason? }
        submit: function (o) {
          if (offline) return Promise.resolve({ accepted: false, reason: "offline" });
          return soft(request("score.submit", { score: o && o.score, metadata: o && o.metadata }));
        },
      },
      save: {
        set: function (key, value) {
          if (offline) {
            try { localStorage.setItem(lsKey(key), JSON.stringify(value)); return Promise.resolve({ ok: true, local: true }); }
            catch (e) { return Promise.reject(e); }
          }
          return request("save.set", { key: key, value: value });
        },
        get: function (key) {
          if (offline) {
            try { var raw = localStorage.getItem(lsKey(key)); return Promise.resolve(raw === null ? null : JSON.parse(raw)); }
            catch (e) { return Promise.resolve(null); }
          }
          return request("save.get", { key: key }).then(function (d) { return d.value; });
        },
      },
      achievements: {
        unlock: function (slug) {
          if (offline) return Promise.resolve({ accepted: false, reason: "offline" });
          return soft(request("achievement.unlock", { slug: slug }));
        },
      },
      leaderboards: {
        // get({ period: "all_time" | "weekly" | "monthly", limit: 10 }) -> { entries: [...], me }
        get: function (o) {
          if (offline) return Promise.resolve({ entries: [], me: null, offline: true });
          return request("leaderboard.get", { period: (o && o.period) || "all_time", limit: (o && o.limit) || 10 });
        },
      },
    };

    if (offline) return Promise.resolve(api);
    return request("init", { gameId: gameId }).then(function () { return api; });
  }

  global.MufaGames = { init: init, version: "0.1.0" };
})(window);
