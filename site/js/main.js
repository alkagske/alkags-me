/* alkags.me: live East Africa time and the date of the next Monday essay. */
(function () {
  var TZ = 'Africa/Nairobi';
  function eat(d) {
    return d.toLocaleTimeString('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
  }
  function nextMonday(d) {
    var days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    var wd = days.indexOf(d.toLocaleDateString('en-GB', { timeZone: TZ, weekday: 'short' }));
    var add = wd === 1 ? 7 : (8 - wd) % 7;
    var m = new Date(d.getTime() + add * 86400000);
    return m.toLocaleDateString('en-GB', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
  }
  function tick() {
    var now = new Date();
    document.querySelectorAll('[data-eat]').forEach(function (el) {
      el.textContent = eat(now);
      el.setAttribute('datetime', now.toISOString());
    });
    document.querySelectorAll('[data-next-monday]').forEach(function (el) { el.textContent = nextMonday(now); });
  }
  tick();
  document.querySelectorAll('.clock[hidden]').forEach(function (el) { el.removeAttribute('hidden'); });
  setInterval(tick, 30000);
  /* Close the mobile menu after a link is chosen. */
  document.querySelectorAll('.navmenu a').forEach(function (a) {
    a.addEventListener('click', function () { var d = a.closest('details'); if (d) d.removeAttribute('open'); });
  });
  /* Booking form: send without leaving the page, and show the reply in place of the form. */
  var form = document.querySelector('form[data-book]');
  if (form && window.fetch && window.FormData) {
    var msg = form.querySelector('.form-msg');
    var btn = form.querySelector('button[type="submit"]');
    var key = form.getAttribute('data-turnstile-sitekey');
    var box = form.querySelector('[data-turnstile]');
    var done = function (text) {
      var p = document.createElement('p');
      p.className = 'form-done';
      p.setAttribute('role', 'status');
      p.setAttribute('tabindex', '-1');
      p.textContent = text;
      form.parentNode.replaceChild(p, form);
      p.focus();
    };
    var say = function (text) { msg.textContent = text; msg.hidden = !text; };
    if (key && box) {
      window.onTurnstileLoad = function () { window.turnstile.render(box, { sitekey: key, size: 'flexible', appearance: 'interaction-only' }); };
      var ts = document.createElement('script');
      ts.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onTurnstileLoad';
      ts.async = true; ts.defer = true;
      document.head.appendChild(ts);
    }
    var q = /[?&]booking=(\w+)/.exec(location.search);
    var back = { sent: 'Thank you. Al will reply within two working days.', invalid: 'Please add your name, a valid email address and a message, then send again.', spam: 'We could not confirm that this came from a person. Please reload the page and try again.', failed: 'Your message could not be sent just now. Please try again in a few minutes.' };
    if (q && back[q[1]]) { if (q[1] === 'sent') done(back.sent); else say(back[q[1]]); }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      say('');
      btn.disabled = true;
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (r) { return r.json().catch(function () { return { ok: false, message: back.failed }; }); })
        .then(function (out) {
          if (out.ok) { done(out.message); return; }
          say(out.message || back.failed);
          if (out.fields && out.fields.length) { var f = form.querySelector('[name="' + out.fields[0] + '"]'); if (f) f.focus(); }
          if (window.turnstile && box && box.firstChild) window.turnstile.reset(box);
        })
        .catch(function () { say(back.failed); })
        .then(function () { btn.disabled = false; });
    });
  }
})();
