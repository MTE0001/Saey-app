// Native bridge for «سعي» inside the Android and iOS apps.
//
// The web app saves files (backup, usage report, weekly harvest image) through
// window.claude.use('downloads').save({filename, data}), the API the Claude artifact page provides.
// Inside the native app there is no Claude page, so this file provides the same API:
// the file is written to the app's cache with the Filesystem plugin, then the system share sheet
// opens so the user chooses where it goes (Files, Drive, WhatsApp, email...).
// The web app's own code does not change.
(() => {
  const C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  const { Filesystem, Share, App } = C.Plugins;

  const toBase64 = async data => {
    if (typeof data === 'string') {
      const bytes = new TextEncoder().encode(data);
      let s = '';
      for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
      return btoa(s);
    }
    const bytes = new Uint8Array(await data.arrayBuffer());
    let s = '';
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s);
  };

  const downloads = {
    async save({ filename, data }) {
      const written = await Filesystem.writeFile({ path: filename, data: await toBase64(data), directory: 'CACHE' });
      try {
        await Share.share({ title: filename, files: [written.uri], dialogTitle: filename });
      } catch (e) {
        // the user closed the share sheet without choosing anything: report it as the web API does
        if (/cancel/i.test(String((e && e.message) || e))) { const err = new Error('declined'); err.code = 'declined'; throw err; }
        throw e;
      }
    }
  };

  window.claude = window.claude || {};
  const previous = window.claude.use;
  window.claude.use = async name => (name === 'downloads' ? downloads : previous ? previous(name) : null);
  document.documentElement.classList.add('native-app');

  // Automatic usage report. USAGE_URL is the Google Apps Script web app that receives it (see analytics/README.md).
  // While it is empty, sendUsage is not defined, so the app never asks and never sends.
  // The request goes through Capacitor's native HTTP (no browser CORS rules) as plain text, which Apps Script
  // reads from e.postData.contents. The web app decides when to send and only sends after the user agreed.
  const USAGE_URL = 'https://script.google.com/macros/s/AKfycbyiURNqpkRNyPC-iKJVR7DOKQaYNdF1os7EqlrWFhMiLO8nSEkyqZGzA3j1aO0h4ij7Ng/exec';
  const Http = C.Plugins.CapacitorHttp;
  window.saeyNative = window.saeyNative || {};
  if (USAGE_URL && Http) {
    Object.assign(window.saeyNative, {
      async sendUsage(body) {
        const r = await Http.request({ method: 'POST', url: USAGE_URL, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, data: body });
        return !!r && r.status >= 200 && r.status < 400;
      }
    });
  }


  // Phone notifications for prayer times and task reminders. The web app (js/notify.js) builds the list and asks
  // for permission only after the user chooses to turn reminders on; this just hands it to the OS scheduler.
  // Each call replaces every pending Saey notification, so the list on the phone always matches the app.
  const LN = C.Plugins.LocalNotifications;
  if (LN) {
    let channelReady = false;
    const channel = async () => {
      if (channelReady || C.getPlatform() !== 'android') return;
      try { await LN.createChannel({ id: 'saey', name: 'سعي', description: 'Prayer times and task reminders', importance: 4, visibility: 1 }); } catch (e) {}
      channelReady = true;
    };
    window.saeyNative.notify = {
      async ask() {
        let p = await LN.checkPermissions();
        if (p.display !== 'granted') p = await LN.requestPermissions();
        return p.display === 'granted';
      },
      async set(list) {
        const pending = await LN.getPending();
        if (pending.notifications.length) await LN.cancel({ notifications: pending.notifications.map(n => ({ id: n.id })) });
        if (!list.length) return true;
        if ((await LN.checkPermissions()).display !== 'granted') return false;
        await channel();
        await LN.schedule({ notifications: list.map(n => ({
          id: n.id, title: n.title, body: n.body, channelId: 'saey',
          schedule: { at: new Date(n.at), allowWhileIdle: true },
          smallIcon: 'ic_stat_saey', iconColor: '#2747B0'
        })) });
        return true;
      }
    };
  }

  // Second copy of the saved state, as a file in the app's private folder (js/state.js, "second copy inside the phone app").
  // Two files are written in turn, so a write that is cut short never damages the previous one; load() returns the newest good one.
  // iOS uses Library/NoCloud, which is not sent to iCloud; Android's folder is private to the app and allowBackup is off.
  if (Filesystem) {
    const dir = C.getPlatform() === 'ios' ? 'LIBRARY_NO_CLOUD' : 'DATA', files = ['saey-state-a.json', 'saey-state-b.json'];
    let turn = 0, queue = Promise.resolve();
    const inOrder = fn => (queue = queue.then(fn, fn));
    const read = async path => {
      try { const o = JSON.parse((await Filesystem.readFile({ path, directory: dir, encoding: 'utf8' })).data); return o && o.ls ? o : null; } catch (e) { return null; }
    };
    window.saeyNative.mirror = {
      save: text => inOrder(async () => {
        await Filesystem.writeFile({ path: files[turn], data: text, directory: dir, encoding: 'utf8', recursive: true });
        turn = 1 - turn;
      }),
      load: () => inOrder(async () => (await Promise.all(files.map(read))).filter(Boolean).sort((a, b) => b.at - a.at)[0] || null),
      clear: () => inOrder(async () => { for (const path of files) { try { await Filesystem.deleteFile({ path, directory: dir }); } catch (e) {} } })
    };
  }

  // Backup to the user's own Google Drive (1.5.0). The file lives in Drive's hidden app folder (appDataFolder):
  // only this app can see it, it does not appear in the user's Drive file list, and it never passes through any
  // server of ours. Permission asked: drive.appdata only (Google rates it non-sensitive), not the user's other files.
  // Sign-in uses the SocialLogin plugin (Google's Credential Manager on Android). The Drive calls are plain fetch
  // requests to googleapis.com, which accepts browser requests with a bearer token.
  // While GOOGLE_WEB_CLIENT_ID is empty, saeyNative.gdrive is not defined and the app shows nothing about it.
  // iOS also needs GOOGLE_IOS_CLIENT_ID and its reversed form as a URL scheme in Info.plist.
  const GOOGLE_WEB_CLIENT_ID = '331551671521-b9n2o9re3cgeasg40rovr5ujj43o0bet.apps.googleusercontent.com';
  const GOOGLE_IOS_CLIENT_ID = '';
  const SL = C.Plugins.SocialLogin, PLAT = C.getPlatform();
  if (SL && GOOGLE_WEB_CLIENT_ID && (PLAT === 'android' || GOOGLE_IOS_CLIENT_ID)) {
    const SCOPE = 'https://www.googleapis.com/auth/drive.appdata', NAME = 'saey-backup.json', API = 'https://www.googleapis.com';
    let ready = null, tok = null;
    const init = () => ready || (ready = SL.initialize({ google: Object.assign({ webClientId: GOOGLE_WEB_CLIENT_ID, mode: 'online' },
      GOOGLE_IOS_CLIENT_ID ? { iOSClientId: GOOGLE_IOS_CLIENT_ID, iOSServerClientId: GOOGLE_WEB_CLIENT_ID } : {}) }).catch(e => { ready = null; throw e; }));
    // silent: reuse the account already chosen, without the account picker (used by the daily automatic backup)
    const login = async silent => {
      await init();
      const r = await SL.login({ provider: 'google', options: Object.assign({ scopes: [SCOPE] }, silent ? { filterByAuthorizedAccounts: true, autoSelectEnabled: true } : { forcePrompt: true }) });
      const g = (r && r.result) || {};
      tok = (g.accessToken && g.accessToken.token) || null;
      if (!tok) throw new Error('no-token');
      return { email: (g.profile && g.profile.email) || '' };
    };
    const token = async () => {
      if (tok) return tok;
      await init();
      try { const a = await SL.getAuthorizationCode({ provider: 'google' }); if (a && a.accessToken) { tok = a.accessToken; return tok; } } catch (e) {}
      await login(true);
      return tok;
    };
    // one Drive request; on an expired token, get a fresh one once and retry
    const call = async (path, opt, again) => {
      const t = await token();
      const r = await fetch(API + path, Object.assign({}, opt, { headers: Object.assign({ Authorization: 'Bearer ' + t }, (opt && opt.headers) || {}) }));
      if (r.status === 401 && !again) { tok = null; return call(path, opt, true); }
      if (!r.ok) { const e = new Error('drive ' + r.status); e.status = r.status; throw e; }
      return r;
    };
    const find = async () => {
      const q = encodeURIComponent("name='" + NAME + "' and trashed=false");
      const d = await (await call('/drive/v3/files?spaces=appDataFolder&orderBy=modifiedTime%20desc&fields=files(id,modifiedTime,size)&q=' + q)).json();
      return (d.files || [])[0] || null;
    };
    window.saeyNative.gdrive = {
      async signIn() { return login(false); },
      async signOut() { tok = null; try { await init(); await SL.logout({ provider: 'google' }); } catch (e) {} return true; },
      // date of the copy in Drive, or null when there is none
      async info() { const f = await find(); return f ? { modified: f.modifiedTime, size: +f.size || 0 } : null; },
      async save(text) {
        const f = await find();
        if (f) {
          const r = await call('/upload/drive/v3/files/' + f.id + '?uploadType=media&fields=modifiedTime', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: text });
          return { modified: (await r.json()).modifiedTime };
        }
        const b = 'saey' + Date.now();
        const body = '--' + b + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + JSON.stringify({ name: NAME, parents: ['appDataFolder'] }) +
          '\r\n--' + b + '\r\nContent-Type: application/json\r\n\r\n' + text + '\r\n--' + b + '--';
        const r = await call('/upload/drive/v3/files?uploadType=multipart&fields=modifiedTime', { method: 'POST', headers: { 'Content-Type': 'multipart/related; boundary=' + b }, body });
        return { modified: (await r.json()).modifiedTime };
      },
      async load() { const f = await find(); if (!f) return null; return (await call('/drive/v3/files/' + f.id + '?alt=media')).text(); },
      async remove() { const f = await find(); if (f) await call('/drive/v3/files/' + f.id, { method: 'DELETE' }); return true; }
    };
  }

  // Android hardware/gesture back button: step back inside the app (close a popup,
  // leave a track's detail view, return to the "اليوم" tab) before it ever minimizes
  // the app. This listener is registered immediately, but its body only runs later
  // (when the user actually presses back), by which point the app's own script tags
  // (state.js, sheets.js, render.js...) have already run and defined the globals
  // below in the shared top-level scope of this page's classic scripts.
  if (App && App.addListener) {
    App.addListener('backButton', () => {
      try {
        const cele = document.getElementById('cele');
        if (typeof sheetCtx !== 'undefined' && sheetCtx) { closeSheet(); return; }
        if (cele && !cele.hidden) { cele.hidden = true; return; }
        // editing the profile (and the first-time setup screens) run through "onb",
        // not a tab change, so they need the same reset the app's own "إلغاء" button
        // uses: restore the held profile (a no-op for a brand-new sign-up, where
        // there is none yet), drop the edit state, and land back on its starting tab.
        if (typeof onb !== 'undefined' && onb) {
          const fr = onb && onb.from;
          if (typeof S !== 'undefined' && S._held) { S.profile = S._held; delete S._held; }
          onb = null; tab = fr || 'plan'; render(); window.scrollTo(0, 0); return;
        }
        if (typeof cat !== 'undefined' && cat >= 0) { cat = -1; render(); window.scrollTo(0, 0); return; }
        if (typeof tab !== 'undefined' && tab !== 'today') { tab = 'today'; cat = -1; render(); window.scrollTo(0, 0); return; }
      } catch (e) { /* fall through to minimizing */ }
      App.minimizeApp();
    });
  }
})();
