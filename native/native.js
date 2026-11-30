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
  const { Filesystem, Share } = C.Plugins;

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
})();
