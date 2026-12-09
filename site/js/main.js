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

/* On screen: play a YouTube Short in place, and use the square-cornered cover if the tall one is not ready yet. */
Array.prototype.forEach.call(document.querySelectorAll('.reels'), function (list) {
  Array.prototype.forEach.call(list.querySelectorAll('a[data-yt] img'), function (img) {
    function check() { if (img.naturalWidth && img.naturalWidth <= 120) img.src = img.src.replace('/oar2.jpg', '/hqdefault.jpg'); }
    if (img.complete) check(); else img.addEventListener('load', check);
  });
  list.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-yt]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    var id = a.getAttribute('data-yt');
    var title = a.querySelector('.reel-t') ? a.querySelector('.reel-t').textContent : 'Video';
    var box = document.createElement('div');
    box.className = 'reel reel-on';
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&playsinline=1&rel=0';
    f.title = title;
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    box.appendChild(f);
    a.parentNode.replaceChild(box, a);
    f.focus();
  });
});


/* Speaking page: play a video in place, falling back to the standard thumbnail when no high-resolution one exists. */
(function () {
  var lists = document.querySelectorAll('.vids');
  Array.prototype.forEach.call(lists, function (list) {
    Array.prototype.forEach.call(list.querySelectorAll('a[data-yt] img'), function (img) {
      function check() { if (img.naturalWidth && img.naturalWidth <= 120) img.src = img.src.replace('/maxresdefault.jpg', '/hqdefault.jpg'); }
      if (img.complete) check(); else img.addEventListener('load', check);
      img.addEventListener('error', function () { if (img.src.indexOf('maxresdefault') > -1) img.src = img.src.replace('/maxresdefault.jpg', '/hqdefault.jpg'); });
    });
    list.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[data-yt]');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      var id = a.getAttribute('data-yt');
      var holder = a.querySelector('.vid-img');
      var box = document.createElement('span');
      box.className = 'vid-on';
      box.style.display = 'block';
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&playsinline=1&rel=0';
      f.title = a.querySelector('.vid-t').textContent;
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      box.appendChild(f);
      var wrap = document.createElement('div');
      wrap.className = a.className;
      wrap.appendChild(box);
      wrap.appendChild(a.querySelector('.vid-t').cloneNode(true));
      wrap.appendChild(a.querySelector('.vid-s').cloneNode(true));
      a.parentNode.replaceChild(wrap, a);
      f.focus();
    });
  });
})();
