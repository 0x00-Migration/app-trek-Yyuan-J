// Starts TREK's page once the app's backend answers.
//
// The window shows the page at once (it is a static file of the package), but the backend, started
// together with the window, needs a few seconds the first time (it loads the server and sets up the
// database), and TREK would ask it for the account before it listens. scripts/build.mjs changes the
// entry script of index.html to type "dopame-deferred-module"; this script starts it when
// /api/health answers, and says so on the page until then.
(function () {
  'use strict';

  const start = () => {
    for (const deferred of document.querySelectorAll('script[type="dopame-deferred-module"]')) {
      const script = document.createElement('script');
      script.type = 'module';
      script.crossOrigin = deferred.crossOrigin || '';
      script.src = deferred.src;
      document.head.append(script);
    }
  };

  const message = () => {
    const root = document.getElementById('root');
    if (!root || root.children.length) return;
    const note = document.createElement('p');
    note.id = 'dopame-starting';
    note.setAttribute('role', 'status');
    note.textContent = /^zh/i.test(navigator.language || '') ? 'TREK 正在启动…' : 'TREK is starting…';
    note.style.cssText = 'font: 15px system-ui, sans-serif; color: #6b7280; text-align: center; margin-top: 30vh';
    root.append(note);
  };

  let tries = 0;
  const ask = () => {
    const request = new XMLHttpRequest();
    request.open('GET', '/api/health');
    request.timeout = 3000;
    const again = () => setTimeout(ask, tries++ < 20 ? 250 : 1000);
    request.onload = () => (request.status === 200 && /"ok"/.test(request.responseText) ? start() : again());
    request.onerror = again;
    request.ontimeout = again;
    request.send();
  };

  document.addEventListener('DOMContentLoaded', () => setTimeout(message, 1200));
  ask();
})();
