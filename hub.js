/* Curiox Ai™ — company pages, support / inquiry, attach menu and camera. */
(function () {
  'use strict';
  var EMAIL = 'vishalofficial1070@gmail.com';
  var LINKEDIN = 'https://www.linkedin.com/in/vishal-sharma-0b2820430';
  var $ = function (id) { return document.getElementById(id); };
  var App = function () { return window.CuriouxApp; };
  var toast = function (m) { App().toast(m); };

  /* ---------- Pages dialog ---------- */
  var TABS = [['about', 'About'], ['ventures', 'Our ventures'], ['support', 'Support'],['contact', 'Contact'], ['inquiry', 'Send inquiry'], ['join', 'Join us'], ['legal', 'Privacy & terms']];
  var topicPreset = '';

  var PAGES = {
    about: function () {
      return '<h3>Curiox Ai™</h3><p>A free, friendly AI assistant that chats, writes, codes, translates and even builds websites and apps from a description. Made by <b>Curiox &amp; Co</b>, the umbrella platform behind a growing family of ventures.</p>' +
        '<h3>What you can do here</h3><ul><li>Chat and get answers, drafts, summaries and explanations</li><li>Build websites and apps with the App &amp; website builder</li><li>Attach photos, take a picture with your camera, or upload files</li><li>Use your own assistants, slash commands and voice</li></ul>' +
        '<p class="note">Founder: Vishal Sharma. <a href="' + LINKEDIN + '" target="_blank" rel="noopener noreferrer">LinkedIn</a> · <a href="mailto:' + EMAIL + '">' + EMAIL + '</a></p>';
    },
    ventures: function () {
      return '<h3>Under Curiox &amp; Co</h3><div class="cards">' +
        card('✨', 'Curiox Ai™', 'This app: an AI assistant and vibe-coding builder.') +
        card('📈', 'MV Bubble', 'NSE stock research and paper trading web app.') +
        card('🏙', 'CivicHelp', 'AI civic-grievance reporting that connects citizens to Indian government departments.') +
        card('🎤', 'Moonlight', 'Sponsorships, artists and bands for events.') +
        card('🎁', 'Birthday gifting', 'Gifting services for birthdays and celebrations.') +
        '</div><p class="note">More ventures are on the way. Want to partner or sponsor? Use <a href="#" data-go="inquiry">Send inquiry</a>.</p>';
    },
    support: function () {
      return '<h3>Help &amp; support</h3>' +
        faq('Is Curiox Ai™ free?', 'Yes. The default needs no key and no signup: it uses a free public AI service plus free web search. You can also run a small AI fully inside your browser, or add a free Groq key for faster, smarter answers (Settings → Quick setup).') +
        faq('The answers are weak or wrong.', 'The free on-device model is small. Connect a stronger AI in Settings, and always double-check important facts.') +
        faq('It will not start on my phone.', 'The on-device model needs a laptop with recent Chrome or Edge. On a phone, use Settings → Quick setup → Groq (free).') +
        faq('Where are my chats saved?', 'Only in this browser on this device. Use Export all in the menu to keep a backup.') +
        faq('My camera does not open.', 'Allow camera access in your browser, or choose Photo or image to pick a picture instead.') +
        '<div class="btnrow"><button class="primary" data-go="inquiry" data-topic="Support">Contact support</button><button class="ghost" id="hub-open-settings">Open Settings</button></div>' +
        '<p class="note">We aim to reply within 30 minutes. Email: <a href="mailto:' + EMAIL + '">' + EMAIL + '</a></p>';
    },
    contact: function () {
      return '<h3>Contact Curiox &amp; Co</h3><div class="cards">' +
        '<a class="vcard clink" href="mailto:' + EMAIL + '"><span class="vi">✉️</span><div><b>Email</b><p>' + EMAIL + '</p></div></a>' +
        '<a class="vcard clink" href="' + LINKEDIN + '" target="_blank" rel="noopener noreferrer"><span class="vi li">in</span><div><b>LinkedIn</b><p>Vishal Sharma</p></div></a></div>' +
        '<p>We aim to reply within 30 minutes.</p><div class="btnrow"><button class="primary" data-go="inquiry">Send inquiry</button><button class="ghost" data-go="support">Get support</button></div>';
    },
    inquiry: function () {
      return '<h3>Send us a message</h3><form id="inq-form" novalidate>' +
        '<label>Your name<input type="text" id="inq-name" autocomplete="name" /></label>' +
        '<label>Your email<input type="email" id="inq-email" autocomplete="email" /></label>' +
        '<label>Topic<select id="inq-topic"><option>Support</option><option>General inquiry</option><option>Sponsorship</option><option>Partnership</option><option>Artist or band booking</option><option>Join us</option><option>Feedback or bug report</option></select></label>' +
        '<label>Message<textarea id="inq-msg" rows="5"></textarea></label>' +
        '<p class="err-msg" id="inq-err" role="alert"></p>' +
        '<div class="btnrow"><button type="submit" class="primary">Send inquiry</button><button type="button" class="ghost" id="inq-copy">Copy message</button></div>' +
        '<p class="note">This opens your email app with the message ready to send to ' + EMAIL + '. Press send there. We aim to reply within 30 minutes.</p></form>';
    },
    join: function () {
      return '<h3>Team up with us</h3><p>Curiox &amp; Co is growing. If you are a developer, designer, artist, band, sponsor or a student who wants to build something real, we would love to hear from you.</p>' +
        '<ul><li>Tell us what you can do and what you want to build</li><li>Share links to your work if you have them</li><li>We reply to every message</li></ul>' +
        '<div class="btnrow"><button class="primary" data-go="inquiry" data-topic="Join us">Join us</button><a class="ghost linkbtn" href="' + LINKEDIN + '" target="_blank" rel="noopener noreferrer">Message on LinkedIn</a></div>';
    },
    legal: function () {
      return '<h3>Privacy</h3><ul><li>Chats, settings and your API key (if you add one) are stored only in this browser.</li><li>Your messages go to the AI connection you choose. In the on-device mode they stay on your device. In Free mode that is a public AI service (Pollinations), so do not type private information. Web search sends your question to Wikipedia and DuckDuckGo. /image sends your description to Pollinations. Voice input uses your browser\'s speech service.</li><li>Inquiries are sent by your own email app. We do not collect them in the app.</li></ul>' +
        '<h3>Terms</h3><ul><li>AI can be wrong. Check important facts, and do not rely on it for medical, legal or financial decisions.</li><li>You are responsible for what you build and publish with it.</li></ul>' +
        '<p class="note">© 2026 Curiox Ai™. All rights reserved.</p>';
    }
  };
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function card(i, t, d) { return '<div class="vcard"><span class="vi">' + i + '</span><div><b>' + esc(t) + '</b><p>' + esc(d) + '</p></div></div>'; }
  function faq(q, a) { return '<details class="faq"><summary>' + esc(q) + '</summary><p>' + esc(a) + '</p></details>'; }

  var curTab = 'about';
  function show(tab) {
    curTab = PAGES[tab] ? tab : 'about';
    var tabs = $('hub-tabs'); tabs.innerHTML = '';
    TABS.forEach(function (t) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = t[1]; b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', t[0] === curTab ? 'true' : 'false');
      if (t[0] === curTab) b.className = 'on';
      b.onclick = function () { topicPreset = ''; show(t[0]); };
      tabs.appendChild(b);
    });
    var body = $('hub-body'); body.innerHTML = PAGES[curTab](); body.scrollTop = 0;
    body.querySelectorAll('[data-go]').forEach(function (el) {
      el.onclick = function (e) { e.preventDefault(); topicPreset = el.dataset.topic || ''; show(el.dataset.go); };
    });
    var st = $('hub-open-settings'); if (st) st.onclick = function () { $('hub').close(); App().openSettings(); };
    if (curTab === 'inquiry') wireInquiry();
  }
  function wireInquiry() {
    if (topicPreset) $('inq-topic').value = topicPreset;
    function build() {
      var name = $('inq-name').value.trim(), email = $('inq-email').value.trim(), msg = $('inq-msg').value.trim(), topic = $('inq-topic').value;
      var err = '';
      if (!name) err = 'Please enter your name.';
      else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) err = 'Please enter a valid email so we can reply.';
      else if (msg.length < 5) err = 'Please write your message.';
      $('inq-err').textContent = err;
      if (err) return null;
      return { subject: '[Curiox Ai™] ' + topic + ' — ' + name, body: msg + '\n\n—\nName: ' + name + '\nEmail: ' + email + '\nTopic: ' + topic + '\nSent from Curiox Ai™' };
    }
    $('inq-form').onsubmit = function (e) {
      e.preventDefault(); var m = build(); if (!m) return;
      var a = document.createElement('a');
      a.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(m.subject) + '&body=' + encodeURIComponent(m.body);
      document.body.appendChild(a); a.click(); a.remove();
      toast('Your email app should open. Press send there.');
    };
    $('inq-copy').onclick = function () {
      var m = build(); if (!m) return;
      var text = 'To: ' + EMAIL + '\nSubject: ' + m.subject + '\n\n' + m.body;
      (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { toast('Copied. Paste it into any email.'); }, function () { toast('Could not copy. Please email ' + EMAIL); });
    };
  }
  function openHub(tab) {
    show(tab || 'about'); var d = $('hub'); if (!d.open) d.showModal();
    if (innerWidth <= 760) $('sidebar').classList.add('collapsed');
  }
  var sb = $('btn-support'); if (sb) sb.onclick = function () { topicPreset = ''; openHub('support'); };
  $('hub-close').onclick = function () { $('hub').close(); };
  $('hub').addEventListener('click', function (e) { if (e.target === $('hub')) $('hub').close(); });
  document.querySelectorAll('[data-hub]').forEach(function (b) { b.onclick = function () { topicPreset = ''; openHub(b.dataset.hub); }; });
  var logo = document.querySelector('.brandwrap'); if (logo) { logo.style.cursor = 'pointer'; logo.onclick = function () { openHub('about'); }; }

  /* ---------- Attach menu + camera ---------- */
  var menu = $('attach-menu'), attachBtn = $('btn-attach');
  function closeMenu() { menu.hidden = true; attachBtn.setAttribute('aria-expanded', 'false'); }
  attachBtn.onclick = function (e) {
    e.stopPropagation(); var open = menu.hidden; menu.hidden = !open; attachBtn.setAttribute('aria-expanded', String(open));
  };
  document.addEventListener('click', function (e) { if (!menu.hidden && !menu.contains(e.target)) closeMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  $('photo-input').onchange = function (e) { App().addFiles([].slice.call(e.target.files)); e.target.value = ''; };
  $('cam-input').onchange = function (e) { App().addFiles([].slice.call(e.target.files)); e.target.value = ''; };
  menu.querySelectorAll('[data-att]').forEach(function (b) {
    b.onclick = function () {
      closeMenu(); var k = b.dataset.att;
      if (k === 'camera') openCamera(); else if (k === 'photo') $('photo-input').click(); else $('file-input').click();
    };
  });

  var stream = null, facing = 'environment';
  function stopCam() { if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; } $('cam-video').srcObject = null; }
  function startCam() {
    stopCam();
    return navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: facing } }, audio: false }).then(function (s) {
      stream = s; $('cam-video').srcObject = s;
    });
  }
  function openCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { $('cam-input').click(); return; }
    startCam().then(function () { $('camera').showModal(); }).catch(function () {
      toast('Camera is blocked or unavailable. Pick a photo instead.'); $('cam-input').click();
    });
  }
  $('cam-flip').onclick = function () { facing = facing === 'environment' ? 'user' : 'environment'; startCam().catch(function () { toast('Could not switch camera'); }); };
  $('cam-close').onclick = function () { $('camera').close(); };
  $('camera').addEventListener('close', stopCam);
  $('cam-shot').onclick = function () {
    var v = $('cam-video'); if (!v.videoWidth) { toast('Camera is not ready yet'); return; }
    var cv = document.createElement('canvas'); cv.width = v.videoWidth; cv.height = v.videoHeight;
    cv.getContext('2d').drawImage(v, 0, 0);
    cv.toBlob(function (blob) {
      if (!blob) { toast('Could not capture'); return; }
      var f = new File([blob], 'photo-' + Date.now() + '.jpg', { type: 'image/jpeg' });
      $('camera').close(); App().addFiles([f]); toast('Photo added. Ask a question about it.');
    }, 'image/jpeg', 0.9);
  };

  window.Hub = { open: openHub };
})();
