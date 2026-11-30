// Saey usage reports: receiver.
// Paste this into the Apps Script editor of a Google Sheet (Extensions > Apps Script) and deploy it as a web app
// (Deploy > New deployment > Web app; Execute as: Me; Who has access: Anyone). The deployment URL goes into
// USAGE_URL in native/native.js.
//
// Each app install has a random report id (rid). The sheet keeps one row per rid, overwritten by its newest report,
// so a tester who opens the app for 14 days is still one row. Nothing personal arrives here: the report holds only
// which days (by order) the app was opened and how often each feature was used.

const SHEET = 'reports';
const HEAD = ['rid', 'first_seen', 'last_seen', 'version', 'lang', 'days_since_start', 'days_opened', 'opened_days', 'features', 'report'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const body = e && e.postData && e.postData.contents || '';
    if (body.length > 30000) return reply('too large');
    const r = JSON.parse(body);
    // accept only what the app sends: anything else is dropped
    if (r.app !== 'saey' || r.format !== 1 || !/^[a-z0-9]{4,16}$/.test(r.rid || '')) return reply('rejected');
    if (!Array.isArray(r.openDays) || typeof r.features !== 'object') return reply('rejected');
    const days = r.openDays.filter(d => Number.isInteger(d) && d >= 0 && d < 5000).slice(-400);

    lock.waitLock(10000);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(SHEET) || ss.insertSheet(SHEET);
    if (sh.getLastRow() === 0) { sh.appendRow(HEAD); sh.setFrozenRows(1); }

    const now = new Date();
    const n = sh.getLastRow();
    const ids = n > 1 ? sh.getRange(2, 1, n - 1, 1).getValues().map(x => String(x[0])) : [];
    const i = ids.indexOf(r.rid);
    const first = i >= 0 ? sh.getRange(i + 2, 2).getValue() : now;
    const row = [r.rid, first, now, String(r.version || '').slice(0, 12), String(r.lang || '').slice(0, 4),
      Number(r.spanDays) || 0, days.length, days.join(' '), Object.keys(r.features).length, body];
    if (i >= 0) sh.getRange(i + 2, 1, 1, row.length).setValues([row]);
    else sh.appendRow(row);
    return reply('ok');
  } catch (err) {
    return reply('error');
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}

function reply(s) {
  return ContentService.createTextOutput(JSON.stringify({ status: s })).setMimeType(ContentService.MimeType.JSON);
}
