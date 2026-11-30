// start-up: load the saved state from this device, apply theme and language, draw the first screen.
// All data stays on the device; the app makes no network calls of its own.
lsLoad();applyTheme(themePref());applyLang();render();
// redraw the home screen every minute so prayer-time reminders and the clock-based texts stay current
setInterval(()=>{if(tab==='today'&&cat<0&&!sheetCtx&&$('#cele').hidden&&!(document.activeElement&&document.activeElement.matches('input')))render()},60000);
