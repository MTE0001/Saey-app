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
