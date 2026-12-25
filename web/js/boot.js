// start-up: load the saved state from this device, apply theme and language, draw the first screen.
// Everything the user logs stays on the device. The only network call is the optional anonymous usage
// report in the native app (js/usage.js + native/native.js), sent once a day after the user agrees.
lsLoad();applyTheme(themePref());applyLang();render();
mrBoot();
// redraw the home screen every minute so prayer-time reminders and the clock-based texts stay current
setInterval(()=>{if(tab==='today'&&cat<0&&!sheetCtx&&$('#cele').hidden&&!(document.activeElement&&document.activeElement.matches('input')))render()},60000);
