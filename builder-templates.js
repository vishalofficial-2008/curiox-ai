/* Curiox Ai™ Builder — ready-made starting points. Plain HTML/CSS/JS, no external files. */
(function () {
  'use strict';
  var T = {};

  /* ---------------------------------------------------------------- Portfolio */
  T.portfolio = {
    name: 'Portfolio website',
    desc: 'Personal site with projects, about and a contact form',
    files: {
      'index.html': String.raw`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Alex Morgan — Product Designer</title>
<meta name="description" content="Portfolio of Alex Morgan, a product designer who makes complicated things feel simple.">
<link rel="stylesheet" href="style.css">
</head>
<body>
<header class="top">
  <a class="logo" href="#home">Alex Morgan</a>
  <nav aria-label="Main">
    <a href="#work">Work</a>
    <a href="#about">About</a>
    <a href="#contact">Contact</a>
  </nav>
  <button id="theme" class="icon" aria-label="Switch between light and dark theme">◐</button>
</header>

<main id="home">
  <section class="hero">
    <p class="kicker">Product designer · Open for new projects</p>
    <h1>I design calm, useful software for people who are in a hurry.</h1>
    <p class="lead">Seven years of turning messy ideas into products that feel obvious. I work with early-stage teams on research, interface design and the details that make people trust an app.</p>
    <div class="cta">
      <a class="btn" href="#work">See my work</a>
      <a class="btn ghost" href="#contact">Say hello</a>
    </div>
  </section>

  <section id="work">
    <h2>Selected work</h2>
    <div class="grid">
      <article class="card reveal">
        <div class="thumb" style="--a:#f6a35c;--b:#c2551d"></div>
        <div class="body">
          <h3>Pocketbook</h3>
          <p>A budgeting app that cut sign-up drop-off by a third with a two-minute setup.</p>
          <ul class="tags"><li>Mobile</li><li>Research</li><li>Branding</li></ul>
        </div>
      </article>
      <article class="card reveal">
        <div class="thumb" style="--a:#6fb7a8;--b:#2d6a62"></div>
        <div class="body">
          <h3>Fieldnote</h3>
          <p>Offline-first note taking for researchers who work far from a signal.</p>
          <ul class="tags"><li>Web app</li><li>Design system</li></ul>
        </div>
      </article>
      <article class="card reveal">
        <div class="thumb" style="--a:#8e9dea;--b:#46479e"></div>
        <div class="body">
          <h3>Clinic Compass</h3>
          <p>Appointment booking that older patients can finish without calling the front desk.</p>
          <ul class="tags"><li>Accessibility</li><li>Web</li></ul>
        </div>
      </article>
    </div>
  </section>

  <section id="about" class="split">
    <div>
      <h2>About</h2>
      <p>I started as a front-end developer, which is why my designs usually survive contact with real code. I care about plain language, generous spacing and testing with real people early.</p>
      <p>Away from the screen I cook, cycle and collect old maps.</p>
    </div>
    <div>
      <h2>What I do</h2>
      <ul class="skills">
        <li>User research</li><li>Interface design</li><li>Prototyping</li><li>Design systems</li><li>Accessibility</li><li>HTML &amp; CSS</li>
      </ul>
    </div>
  </section>

  <section id="contact">
    <h2>Let's work together</h2>
    <form id="contact-form" novalidate>
      <label for="f-name">Your name</label>
      <input id="f-name" type="text" autocomplete="name" required>
      <label for="f-email">Email</label>
      <input id="f-email" type="email" autocomplete="email" required>
      <label for="f-message">How can I help?</label>
      <textarea id="f-message" rows="5" required></textarea>
      <button class="btn" type="submit">Send message</button>
      <p id="note" class="note" role="status"></p>
    </form>
  </section>
</main>

<footer>
  <p>© 2026 Alex Morgan. Built with Curiox Ai™.</p>
</footer>
<script src="script.js"></script>
</body>
</html>
`,
      'style.css': String.raw`:root{--bg:#fbfaf7;--text:#1d1b18;--muted:#6b665e;--card:#ffffff;--line:#e6e1d8;--accent:#c2551d;--accent-ink:#ffffff;--radius:16px;--max:1060px}
[data-theme="dark"]{--bg:#141210;--text:#f0ebe3;--muted:#a39b8f;--card:#1d1a17;--line:#2e2a25;--accent:#f08a4b;--accent-ink:#1a0e05}
*{box-sizing:border-box}
html{scroll-behavior:smooth;scroll-padding-top:76px}
body{margin:0;font-family:"Segoe UI",system-ui,-apple-system,Roboto,sans-serif;background:var(--bg);color:var(--text);line-height:1.65;transition:background .25s,color .25s}
a{color:inherit}
:focus-visible{outline:3px solid var(--accent);outline-offset:3px;border-radius:6px}

.top{position:sticky;top:0;z-index:10;display:flex;align-items:center;gap:20px;padding:14px max(20px,calc((100% - var(--max)) / 2));background:color-mix(in srgb,var(--bg) 88%,transparent);backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}
.logo{font-weight:700;text-decoration:none;letter-spacing:-.01em;margin-right:auto}
nav{display:flex;gap:22px}
nav a{text-decoration:none;color:var(--muted);font-size:15px}
nav a:hover{color:var(--text)}
.icon{border:1px solid var(--line);background:var(--card);color:var(--text);width:38px;height:38px;border-radius:50%;cursor:pointer;font-size:16px}

main section,footer{max-width:var(--max);margin:0 auto;padding:0 20px}
section{margin-bottom:96px}
h1{font-size:clamp(2.2rem,6vw,4.1rem);line-height:1.08;letter-spacing:-.03em;margin:0 0 20px;max-width:18ch}
h2{font-size:clamp(1.5rem,3vw,2rem);letter-spacing:-.02em;margin:0 0 24px}
h3{margin:0 0 6px;font-size:1.15rem}
.hero{padding-top:min(14vh,120px);padding-bottom:20px}
.kicker{color:var(--accent);font-weight:600;margin:0 0 14px}
.lead{max-width:58ch;color:var(--muted);font-size:1.12rem;margin:0 0 28px}
.cta{display:flex;gap:12px;flex-wrap:wrap}
.btn{display:inline-block;background:var(--accent);color:var(--accent-ink);padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:600;border:2px solid var(--accent);cursor:pointer;font-size:1rem;transition:transform .15s}
.btn:hover{transform:translateY(-2px)}
.btn.ghost{background:transparent;color:var(--text);border-color:var(--line)}

.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:22px}
.card{background:var(--card);border:1px solid var(--line);border-radius:var(--radius);overflow:hidden;transition:transform .2s,box-shadow .2s}
.card:hover{transform:translateY(-4px);box-shadow:0 14px 30px rgba(0,0,0,.12)}
.thumb{height:170px;background:linear-gradient(135deg,var(--a),var(--b));position:relative}
.thumb::after{content:"";position:absolute;right:-30px;bottom:-40px;width:150px;height:150px;border-radius:50%;background:rgba(255,255,255,.22)}
.body{padding:18px 20px 20px}
.body p{margin:0 0 12px;color:var(--muted)}
.tags{display:flex;flex-wrap:wrap;gap:6px;list-style:none;margin:0;padding:0}
.tags li,.skills li{border:1px solid var(--line);border-radius:999px;padding:3px 12px;font-size:.85rem;color:var(--muted)}

.split{display:grid;grid-template-columns:1.2fr 1fr;gap:48px}
.skills{display:flex;flex-wrap:wrap;gap:8px;list-style:none;margin:0;padding:0}
.skills li{font-size:.95rem;color:var(--text)}

form{max-width:560px;display:grid;gap:8px}
label{font-weight:600;font-size:.95rem;margin-top:8px}
input,textarea{font:inherit;color:var(--text);background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;width:100%}
input:focus,textarea:focus{border-color:var(--accent);outline:none;box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 25%,transparent)}
form .btn{justify-self:start;margin-top:12px}
.note{min-height:1.6em;margin:6px 0 0}
.note.ok{color:#2f8a5b}.note.bad{color:#c0392b}

footer{padding-bottom:40px;color:var(--muted);font-size:.9rem;border-top:1px solid var(--line);padding-top:24px}
.reveal.pre{opacity:0;transform:translateY(16px)}
.reveal.pre.in{opacity:1;transform:none;transition:opacity .6s ease,transform .6s ease}

@media (max-width:760px){
  .split{grid-template-columns:1fr;gap:32px}
  nav{gap:14px}
  .top{gap:12px}
}
`,
      'script.js': String.raw`(function () {
  var root = document.documentElement;
  var btn = document.getElementById('theme');

  // Theme: remembers the choice, otherwise follows the device setting.
  var saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  var dark = saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  function apply(isDark) {
    root.setAttribute('data-theme', isDark ? 'dark' : 'light');
    btn.setAttribute('aria-pressed', String(isDark));
    try { localStorage.setItem('theme', isDark ? 'dark' : 'light'); } catch (e) {}
  }
  apply(dark);
  btn.addEventListener('click', function () { dark = !dark; apply(dark); });

  // Gentle reveal on scroll (skipped when the visitor prefers reduced motion).
  var items = document.querySelectorAll('.reveal');
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !calm) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.15 });
    items.forEach(function (el) { el.classList.add('pre'); io.observe(el); });
  }

  // Contact form: checks the fields and shows a friendly message.
  var form = document.getElementById('contact-form');
  var note = document.getElementById('note');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = document.getElementById('f-name').value.trim();
    var email = document.getElementById('f-email').value.trim();
    var msg = document.getElementById('f-message').value.trim();
    if (!name || !/^\S+@\S+\.\S+$/.test(email) || msg.length < 5) {
      note.textContent = 'Please add your name, a valid email and a short message.';
      note.className = 'note bad';
      return;
    }
    note.textContent = 'Thanks, ' + name + '! Your message is ready. (To receive messages, connect this form to a service such as Formspree.)';
    note.className = 'note ok';
    form.reset();
  });
})();
`
    }
  };

  /* ------------------------------------------------------------ Landing page */
  T.landing = {
    name: 'Business landing page',
    desc: 'Coffee roastery site with menu, order basket, FAQ and newsletter',
    files: {
      'index.html': String.raw`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ember &amp; Oak — Small-batch Coffee Roasters</title>
<meta name="description" content="Small-batch coffee, roasted every week and delivered fresh.">
<link rel="stylesheet" href="style.css">
</head>
<body>
<header class="top">
  <a class="logo" href="#top">Ember <span>&amp;</span> Oak</a>
  <nav aria-label="Main">
    <a href="#menu">Beans</a>
    <a href="#story">Our story</a>
    <a href="#faq">FAQ</a>
  </nav>
  <button id="open-cart" class="pill">Basket (<span id="cart-count">0</span>)</button>
</header>

<main id="top">
  <section class="hero">
    <div class="hero-text">
      <p class="eyebrow">Roasted weekly in small batches</p>
      <h1>Coffee that tastes like the morning you wanted.</h1>
      <p class="lead">We buy directly from farms we know, roast every Tuesday, and ship the same week so your first cup is the best one.</p>
      <div class="cta"><a class="btn" href="#menu">Shop the beans</a><a class="btn ghost" href="#story">Our story</a></div>
    </div>
    <svg class="cup" viewBox="0 0 220 200" role="img" aria-label="A steaming cup of coffee">
      <ellipse cx="105" cy="178" rx="84" ry="12" fill="rgba(0,0,0,.18)"/>
      <path d="M30 70h150v60a58 58 0 0 1-58 58h-34a58 58 0 0 1-58-58z" fill="#f3e6d3"/>
      <path d="M180 82h14a24 24 0 0 1 0 48h-18" fill="none" stroke="#f3e6d3" stroke-width="14" stroke-linecap="round"/>
      <ellipse cx="105" cy="70" rx="75" ry="14" fill="#6b3b1e"/>
      <path class="steam" d="M78 44c-10-14 10-20 0-34M108 44c-10-14 10-20 0-34M138 44c-10-14 10-20 0-34" fill="none" stroke="#e8c9a0" stroke-width="5" stroke-linecap="round"/>
    </svg>
  </section>

  <section class="features">
    <div class="feat"><h3>Roasted this week</h3><p>Every bag is roasted on Tuesday and dispatched within two days.</p></div>
    <div class="feat"><h3>Fair to farmers</h3><p>We pay well above the market price and share where every bean comes from.</p></div>
    <div class="feat"><h3>Your grind, your way</h3><p>Whole bean, espresso, filter or press. Pick at checkout and we grind it for you.</p></div>
  </section>

  <section id="menu">
    <h2>This week's beans</h2>
    <div class="menu">
      <article class="item" data-name="Sunrise Blend" data-price="450"><h3>Sunrise Blend</h3><p class="notes">Caramel, toasted almond, soft cocoa</p><p class="price">₹450 <small>/ 250 g</small></p><button class="btn small add">Add to basket</button></article>
      <article class="item" data-name="Hill Station Single Origin" data-price="620"><h3>Hill Station Single Origin</h3><p class="notes">Jasmine, stone fruit, honey</p><p class="price">₹620 <small>/ 250 g</small></p><button class="btn small add">Add to basket</button></article>
      <article class="item" data-name="Midnight Espresso" data-price="520"><h3>Midnight Espresso</h3><p class="notes">Dark chocolate, molasses, spice</p><p class="price">₹520 <small>/ 250 g</small></p><button class="btn small add">Add to basket</button></article>
      <article class="item" data-name="Monsoon Malabar" data-price="480"><h3>Monsoon Malabar</h3><p class="notes">Earthy, full body, low acidity</p><p class="price">₹480 <small>/ 250 g</small></p><button class="btn small add">Add to basket</button></article>
      <article class="item" data-name="Decaf Mountain Water" data-price="540"><h3>Decaf Mountain Water</h3><p class="notes">Sweet, nutty, gentle finish</p><p class="price">₹540 <small>/ 250 g</small></p><button class="btn small add">Add to basket</button></article>
      <article class="item" data-name="Tasting Trio" data-price="1290"><h3>Tasting Trio</h3><p class="notes">Three 100 g bags to compare</p><p class="price">₹1,290 <small>/ set</small></p><button class="btn small add">Add to basket</button></article>
    </div>
  </section>

  <section id="story" class="story">
    <div>
      <h2>Two friends, one old roaster</h2>
      <p>Ember &amp; Oak started in a garage with a second-hand roaster and a stubborn idea: great coffee should not need a long explanation. Today we still roast in small batches and taste every one before it ships.</p>
      <p>Replace this story with your own. Tell visitors who you are and why you do it.</p>
    </div>
    <ul class="stats">
      <li><b>12</b><span>partner farms</span></li>
      <li><b>48h</b><span>roast to dispatch</span></li>
      <li><b>4.9</b><span>average rating</span></li>
    </ul>
  </section>

  <section id="faq">
    <h2>Questions</h2>
    <details><summary>How fast do you deliver?</summary><p>Orders placed before Tuesday noon ship that week. Most addresses receive their coffee in 2–4 days.</p></details>
    <details><summary>Can I change the grind?</summary><p>Yes. Choose whole bean, espresso, filter or press when you order.</p></details>
    <details><summary>How should I store the beans?</summary><p>In an airtight container, away from sunlight and heat. Not in the fridge.</p></details>
    <details><summary>Do you offer subscriptions?</summary><p>Not yet, but you can join the list below to hear first when they open.</p></details>
  </section>

  <section class="news">
    <h2>Be first to hear about new roasts</h2>
    <form id="news-form" novalidate>
      <label class="sr" for="news-email">Email address</label>
      <input id="news-email" type="email" placeholder="you@example.com" autocomplete="email" required>
      <button class="btn" type="submit">Notify me</button>
    </form>
    <p id="news-note" class="note" role="status"></p>
  </section>
</main>

<footer>
  <div><b>Ember &amp; Oak</b><p>12 Mill Lane, Your City</p></div>
  <div><b>Hours</b><p>Mon–Sat 8:00–18:00<br>Sun 9:00–14:00</p></div>
  <div><b>Contact</b><p>hello@emberandoak.example</p></div>
</footer>

<dialog id="cart">
  <h2>Your basket</h2>
  <ul id="cart-list"></ul>
  <p class="total">Total: <b id="cart-total">₹0</b></p>
  <div class="row"><button class="btn ghost small" id="cart-clear">Empty basket</button><button class="btn small" id="cart-close">Keep shopping</button></div>
</dialog>
<div id="toast" role="status"></div>
<script src="script.js"></script>
</body>
</html>
`,
      'style.css': String.raw`:root{--bg:#fbf6ef;--text:#2a1d14;--muted:#7a6656;--card:#fffdf9;--line:#eadfce;--brand:#6b3b1e;--brand-ink:#fff;--accent:#d98b3a;--max:1080px}
*{box-sizing:border-box}
html{scroll-behavior:smooth;scroll-padding-top:70px}
body{margin:0;font-family:Georgia,"Times New Roman",serif;background:var(--bg);color:var(--text);line-height:1.65}
h1,h2,h3,.btn,.pill,nav,.eyebrow,.price,.stats,summary,label,input,footer b{font-family:"Segoe UI",system-ui,-apple-system,Roboto,sans-serif}
:focus-visible{outline:3px solid var(--accent);outline-offset:3px;border-radius:6px}
a{color:inherit}
.top{position:sticky;top:0;z-index:10;display:flex;align-items:center;gap:20px;padding:12px max(20px,calc((100% - var(--max)) / 2));background:rgba(251,246,239,.92);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
.logo{font-weight:700;font-size:1.25rem;text-decoration:none;margin-right:auto;font-family:Georgia,serif}
.logo span{color:var(--accent)}
nav{display:flex;gap:22px}
nav a{text-decoration:none;color:var(--muted);font-size:.95rem}
nav a:hover{color:var(--text)}
.pill{border:1px solid var(--brand);background:transparent;color:var(--brand);border-radius:999px;padding:7px 16px;cursor:pointer;font-weight:600}
.pill:hover{background:var(--brand);color:var(--brand-ink)}

main>section,footer{max-width:var(--max);margin:0 auto;padding-left:20px;padding-right:20px}
main>section{margin-bottom:90px}
h1{font-size:clamp(2.1rem,5.4vw,3.8rem);line-height:1.08;letter-spacing:-.025em;margin:0 0 18px}
h2{font-size:clamp(1.5rem,3vw,2.1rem);letter-spacing:-.02em;margin:0 0 26px}
h3{margin:0 0 6px}
.hero{display:grid;grid-template-columns:1.2fr 1fr;align-items:center;gap:30px;padding-top:min(10vh,90px)}
.eyebrow{color:var(--accent);font-weight:700;margin:0 0 12px}
.lead{font-size:1.15rem;color:var(--muted);max-width:50ch;margin:0 0 26px}
.cta{display:flex;gap:12px;flex-wrap:wrap}
.btn{display:inline-block;background:var(--brand);color:var(--brand-ink);border:2px solid var(--brand);padding:12px 24px;border-radius:999px;font-weight:600;font-size:1rem;text-decoration:none;cursor:pointer;transition:transform .15s,background .15s}
.btn:hover{transform:translateY(-2px)}
.btn.ghost{background:transparent;color:var(--brand)}
.btn.small{padding:8px 16px;font-size:.9rem}
.cup{width:100%;max-width:380px;justify-self:center;background:radial-gradient(circle at 50% 55%,#f2d9b6,transparent 68%)}
.steam{animation:rise 3.2s ease-in-out infinite}
@keyframes rise{0%,100%{transform:translateY(0);opacity:.9}50%{transform:translateY(-6px);opacity:.5}}

.features{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:20px}
.feat{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:22px}
.feat p{color:var(--muted);margin:0}
.menu{display:grid;grid-template-columns:repeat(auto-fill,minmax(285px,1fr));gap:20px}
.item{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:22px;display:flex;flex-direction:column;gap:4px;transition:box-shadow .2s,transform .2s}
.item:hover{box-shadow:0 12px 26px rgba(70,40,10,.14);transform:translateY(-3px)}
.notes{color:var(--muted);margin:0;font-style:italic}
.price{font-weight:700;font-size:1.25rem;margin:10px 0}
.price small{font-weight:400;color:var(--muted);font-size:.8rem}
.item .btn{margin-top:auto;align-self:flex-start}

.story{display:grid;grid-template-columns:1.3fr 1fr;gap:44px;align-items:center}
.stats{list-style:none;padding:0;margin:0;display:grid;gap:14px}
.stats li{background:var(--brand);color:var(--brand-ink);border-radius:16px;padding:16px 22px;display:flex;align-items:baseline;gap:14px}
.stats b{font-size:2rem}
details{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px 18px;margin-bottom:10px}
summary{cursor:pointer;font-weight:600}
details p{margin:10px 0 0;color:var(--muted)}
.news{background:var(--brand);color:var(--brand-ink);border-radius:22px;padding:42px 28px!important;text-align:center}
.news h2{margin-bottom:18px}
.news form{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
.news input{padding:12px 16px;border-radius:999px;border:none;min-width:min(320px,100%);font-size:1rem}
.news .btn{background:var(--accent);border-color:var(--accent);color:#2a1d14}
.sr{position:absolute;left:-9999px}
.note{min-height:1.5em;margin:12px 0 0}
footer{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:20px;padding-top:30px;padding-bottom:40px;border-top:1px solid var(--line);color:var(--muted)}
footer b{color:var(--text)}footer p{margin:4px 0 0}

dialog{border:1px solid var(--line);border-radius:18px;background:var(--card);color:var(--text);padding:24px;width:min(440px,92vw)}
dialog::backdrop{background:rgba(30,15,5,.5)}
dialog ul{list-style:none;padding:0;margin:0 0 12px;display:grid;gap:8px}
dialog li{display:flex;justify-content:space-between;gap:10px;border-bottom:1px dashed var(--line);padding-bottom:6px}
dialog .row{display:flex;gap:10px;justify-content:flex-end}
.total{font-size:1.1rem}
.empty{color:var(--muted)}
#toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%) translateY(30px);background:var(--text);color:var(--bg);padding:10px 18px;border-radius:999px;opacity:0;transition:.25s;font-family:"Segoe UI",sans-serif;pointer-events:none}
#toast.show{opacity:1;transform:translateX(-50%) translateY(0)}

@media (max-width:760px){
  .hero,.story{grid-template-columns:1fr}
  .cup{max-width:240px;order:-1}
  nav{display:none}
}
@media (prefers-reduced-motion:reduce){.steam{animation:none}*{transition:none!important}}
`,
      'script.js': String.raw`(function () {
  var KEY = 'ember-basket-v1';
  var basket = [];
  try { basket = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { basket = []; }
  if (!Array.isArray(basket)) basket = [];

  var countEl = document.getElementById('cart-count');
  var listEl = document.getElementById('cart-list');
  var totalEl = document.getElementById('cart-total');
  var dlg = document.getElementById('cart');
  var toast = document.getElementById('toast');

  function money(n) { return '₹' + n.toLocaleString('en-IN'); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(basket)); } catch (e) {} }
  function say(text) {
    toast.textContent = text; toast.classList.add('show');
    clearTimeout(say.t); say.t = setTimeout(function () { toast.classList.remove('show'); }, 1800);
  }

  function render() {
    var qty = 0, total = 0;
    listEl.innerHTML = '';
    basket.forEach(function (it) {
      qty += it.qty; total += it.qty * it.price;
      var li = document.createElement('li');
      var left = document.createElement('span'); left.textContent = it.name + ' × ' + it.qty;
      var right = document.createElement('span'); right.textContent = money(it.qty * it.price);
      li.appendChild(left); li.appendChild(right); listEl.appendChild(li);
    });
    if (!basket.length) {
      var li2 = document.createElement('li'); li2.className = 'empty'; li2.textContent = 'Your basket is empty.'; listEl.appendChild(li2);
    }
    countEl.textContent = qty; totalEl.textContent = money(total);
  }

  document.querySelectorAll('.add').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var card = btn.closest('.item');
      var name = card.getAttribute('data-name'), price = Number(card.getAttribute('data-price'));
      var found = basket.filter(function (b) { return b.name === name; })[0];
      if (found) found.qty++; else basket.push({ name: name, price: price, qty: 1 });
      save(); render(); say('Added ' + name);
    });
  });

  document.getElementById('open-cart').addEventListener('click', function () { render(); dlg.showModal(); });
  document.getElementById('cart-close').addEventListener('click', function () { dlg.close(); });
  document.getElementById('cart-clear').addEventListener('click', function () { basket = []; save(); render(); });

  var form = document.getElementById('news-form');
  var note = document.getElementById('news-note');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = document.getElementById('news-email').value.trim();
    if (!/^\S+@\S+\.\S+$/.test(v)) { note.textContent = 'Please enter a valid email address.'; return; }
    note.textContent = 'Thank you! We will let you know about the next roast.';
    form.reset();
  });

  render();
})();
`
    }
  };

  /* ------------------------------------------------------------------ To-do */
  T.todo = {
    name: 'To-do app',
    desc: 'Tasks with due dates, filters and saved list',
    files: {
      'index.html': String.raw`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Tasks</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<main class="app">
  <header>
    <h1>My tasks</h1>
    <p id="count" class="sub" aria-live="polite">No tasks yet</p>
  </header>

  <form id="new-form" autocomplete="off">
    <input id="new-text" type="text" placeholder="What needs doing?" aria-label="New task" maxlength="120" required>
    <input id="new-due" type="date" aria-label="Due date (optional)">
    <button type="submit">Add</button>
  </form>

  <div class="filters" role="group" aria-label="Show">
    <button data-f="all" class="on">All</button>
    <button data-f="active">To do</button>
    <button data-f="done">Done</button>
  </div>

  <ul id="list"></ul>
  <p id="empty" class="empty" hidden>Nothing here. Add a task above.</p>

  <footer>
    <button id="clear-done" class="link">Clear completed</button>
  </footer>
</main>
<script src="script.js"></script>
</body>
</html>
`,
      'style.css': String.raw`:root{--bg:#f4f1ec;--card:#fff;--text:#24201b;--muted:#7b746a;--line:#e5dfd5;--accent:#2f7d6d;--danger:#c0473a}
@media (prefers-color-scheme:dark){:root{--bg:#161412;--card:#201d1a;--text:#efe9df;--muted:#9b9387;--line:#322e29;--accent:#5bc0a8;--danger:#ef7d70}}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;background:var(--bg);color:var(--text);font-family:"Segoe UI",system-ui,-apple-system,Roboto,sans-serif;display:flex;justify-content:center;padding:clamp(16px,6vh,64px) 16px}
:focus-visible{outline:3px solid var(--accent);outline-offset:2px;border-radius:8px}
.app{width:min(560px,100%)}
h1{margin:0;font-size:2rem;letter-spacing:-.02em}
.sub{margin:4px 0 22px;color:var(--muted)}
#new-form{display:grid;grid-template-columns:1fr auto auto;gap:8px;margin-bottom:14px}
input[type=text],input[type=date]{font:inherit;color:var(--text);background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;min-width:0}
input[type=text]:focus,input[type=date]:focus{border-color:var(--accent);outline:none}
#new-form button{background:var(--accent);color:#fff;border:none;border-radius:12px;padding:0 20px;font:inherit;font-weight:600;cursor:pointer}
.filters{display:flex;gap:6px;margin-bottom:12px}
.filters button{background:none;border:1px solid var(--line);color:var(--muted);border-radius:999px;padding:6px 14px;font:inherit;font-size:.9rem;cursor:pointer}
.filters button.on{background:var(--text);color:var(--bg);border-color:var(--text)}
ul{list-style:none;margin:0;padding:0;display:grid;gap:8px}
li{display:flex;align-items:center;gap:12px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 14px}
li input[type=checkbox]{width:22px;height:22px;accent-color:var(--accent);flex:none;cursor:pointer}
.txt{flex:1;min-width:0;overflow-wrap:anywhere;cursor:text}
li.done .txt{text-decoration:line-through;color:var(--muted)}
.due{font-size:.78rem;color:var(--muted);border:1px solid var(--line);border-radius:999px;padding:2px 9px;white-space:nowrap}
.due.late{color:var(--danger);border-color:var(--danger)}
.edit{flex:1;font:inherit;color:var(--text);background:var(--bg);border:1px solid var(--accent);border-radius:8px;padding:6px 8px;min-width:0}
.del{background:none;border:none;color:var(--muted);font-size:1.1rem;cursor:pointer;border-radius:8px;padding:2px 8px}
.del:hover{color:var(--danger)}
.empty{text-align:center;color:var(--muted);padding:26px 0}
footer{margin-top:16px;text-align:right}
.link{background:none;border:none;color:var(--muted);text-decoration:underline;cursor:pointer;font:inherit;font-size:.9rem}
.link:hover{color:var(--danger)}
@media (max-width:480px){#new-form{grid-template-columns:1fr auto}#new-due{grid-column:1 / -1;grid-row:2}}
`,
      'script.js': String.raw`(function () {
  var KEY = 'tasks-v1';
  var todos = [];
  try { todos = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { todos = []; }
  if (!Array.isArray(todos)) todos = [];
  var filter = 'all';

  var form = document.getElementById('new-form');
  var text = document.getElementById('new-text');
  var due = document.getElementById('new-due');
  var list = document.getElementById('list');
  var count = document.getElementById('count');
  var empty = document.getElementById('empty');

  function save() { try { localStorage.setItem(KEY, JSON.stringify(todos)); } catch (e) {} }
  function today() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function nice(iso) { var p = iso.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }); }

  function render() {
    list.innerHTML = '';
    var shown = todos.filter(function (t) { return filter === 'all' || (filter === 'active' ? !t.done : t.done); });
    shown.forEach(function (t) {
      var li = document.createElement('li');
      if (t.done) li.className = 'done';

      var box = document.createElement('input');
      box.type = 'checkbox'; box.checked = t.done; box.setAttribute('aria-label', 'Mark "' + t.text + '" as done');
      box.addEventListener('change', function () { t.done = box.checked; save(); render(); });

      var span = document.createElement('span');
      span.className = 'txt'; span.textContent = t.text; span.title = 'Double-click to edit';
      span.addEventListener('dblclick', function () { startEdit(t, li, span); });

      li.appendChild(box); li.appendChild(span);

      if (t.due) {
        var d = document.createElement('span');
        d.className = 'due' + (!t.done && t.due < today() ? ' late' : '');
        d.textContent = (d.className.indexOf('late') > -1 ? 'Overdue · ' : '') + nice(t.due);
        li.appendChild(d);
      }

      var del = document.createElement('button');
      del.className = 'del'; del.textContent = '✕'; del.setAttribute('aria-label', 'Delete "' + t.text + '"');
      del.addEventListener('click', function () { todos = todos.filter(function (x) { return x !== t; }); save(); render(); });
      li.appendChild(del);
      list.appendChild(li);
    });

    var left = todos.filter(function (t) { return !t.done; }).length;
    count.textContent = !todos.length ? 'No tasks yet' : (left === 0 ? 'All done. Nice work!' : left + (left === 1 ? ' task left' : ' tasks left'));
    empty.hidden = shown.length > 0;
  }

  function startEdit(t, li, span) {
    var input = document.createElement('input');
    input.className = 'edit'; input.value = t.text; input.maxLength = 120;
    li.replaceChild(input, span); input.focus(); input.select();
    var finished = false;
    function finish(commit) {
      if (finished) return; finished = true;
      var v = input.value.trim();
      if (commit && v) { t.text = v; save(); }
      render();
    }
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') finish(true); if (e.key === 'Escape') finish(false); });
    input.addEventListener('blur', function () { finish(true); });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = text.value.trim();
    if (!v) return;
    todos.unshift({ id: Date.now(), text: v, done: false, due: due.value || '' });
    text.value = ''; due.value = '';
    save(); render(); text.focus();
  });

  document.querySelectorAll('.filters button').forEach(function (b) {
    b.addEventListener('click', function () {
      filter = b.getAttribute('data-f');
      document.querySelectorAll('.filters button').forEach(function (x) { x.classList.toggle('on', x === b); });
      render();
    });
  });

  document.getElementById('clear-done').addEventListener('click', function () {
    todos = todos.filter(function (t) { return !t.done; }); save(); render();
  });

  render();
})();
`
    }
  };

  /* ------------------------------------------------------------- Calculator */
  T.calculator = {
    name: 'Calculator',
    desc: 'Keyboard-friendly calculator with history',
    files: {
      'index.html': String.raw`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Calculator</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<main class="wrap">
  <section class="calc" aria-label="Calculator">
    <div class="screen" aria-live="polite">
      <div id="expr" class="expr"></div>
      <div id="out" class="out">0</div>
    </div>
    <div class="keys">
      <button data-k="AC" class="fn">AC</button>
      <button data-k="sign" class="fn" aria-label="Change sign">±</button>
      <button data-k="%" class="fn" aria-label="Percent">%</button>
      <button data-k="÷" class="op" aria-label="Divide">÷</button>
      <button data-k="7">7</button><button data-k="8">8</button><button data-k="9">9</button>
      <button data-k="×" class="op" aria-label="Multiply">×</button>
      <button data-k="4">4</button><button data-k="5">5</button><button data-k="6">6</button>
      <button data-k="−" class="op" aria-label="Subtract">−</button>
      <button data-k="1">1</button><button data-k="2">2</button><button data-k="3">3</button>
      <button data-k="+" class="op" aria-label="Add">+</button>
      <button data-k="0" class="zero">0</button><button data-k=".">.</button>
      <button data-k="=" class="eq" aria-label="Equals">=</button>
    </div>
  </section>

  <aside class="history" aria-label="History">
    <div class="h-head"><h2>History</h2><button id="h-clear" class="link">Clear</button></div>
    <ol id="h-list"></ol>
    <p id="h-empty" class="muted">Your calculations will appear here.</p>
  </aside>
</main>
<script src="script.js"></script>
</body>
</html>
`,
      'style.css': String.raw`:root{--bg:#14161a;--panel:#1d2026;--key:#2a2e36;--key-hover:#363b45;--text:#f2f3f5;--muted:#8c93a0;--op:#e8913a;--fn:#4b525e;--eq:#3fb68b}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;background:var(--bg);color:var(--text);font-family:"Segoe UI",system-ui,-apple-system,Roboto,sans-serif;display:grid;place-items:center;padding:16px}
:focus-visible{outline:3px solid #7cc4ff;outline-offset:2px}
.wrap{display:flex;gap:20px;align-items:flex-start;flex-wrap:wrap;justify-content:center}
.calc{width:min(340px,100%);background:var(--panel);border-radius:26px;padding:18px;box-shadow:0 20px 50px rgba(0,0,0,.45)}
.screen{text-align:right;padding:10px 8px 16px;min-height:104px;display:flex;flex-direction:column;justify-content:flex-end}
.expr{color:var(--muted);min-height:1.4em;font-size:1rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.out{font-size:clamp(2rem,9vw,3.2rem);font-weight:300;line-height:1.1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.keys{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
.keys button{font:inherit;font-size:1.35rem;color:var(--text);background:var(--key);border:none;border-radius:18px;height:62px;cursor:pointer;transition:background .12s,transform .08s}
.keys button:hover{background:var(--key-hover)}
.keys button:active{transform:scale(.95)}
.keys .fn{background:var(--fn)}
.keys .op{background:var(--op);color:#1a1005}
.keys .op.on{background:#fff;color:var(--op)}
.keys .eq{background:var(--eq);color:#06241a}
.keys .zero{grid-column:span 2}
.history{width:min(260px,100%);background:var(--panel);border-radius:20px;padding:16px;max-height:470px;overflow:auto}
.h-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}
h2{margin:0;font-size:1rem}
.link{background:none;border:none;color:var(--muted);text-decoration:underline;cursor:pointer;font:inherit;font-size:.85rem}
ol{list-style:none;margin:0;padding:0;display:grid;gap:8px}
ol li{background:var(--key);border-radius:12px;padding:8px 12px;text-align:right;cursor:pointer}
ol li small{display:block;color:var(--muted)}
.muted{color:var(--muted);font-size:.9rem;margin:6px 0 0}
`,
      'script.js': String.raw`(function () {
  var out = document.getElementById('out');
  var exprEl = document.getElementById('expr');
  var hList = document.getElementById('h-list');
  var hEmpty = document.getElementById('h-empty');

  var cur = '0';        // what is on the screen
  var prev = null;      // left-hand number
  var op = null;        // pending operator
  var fresh = true;     // next digit starts a new number
  var history = [];
  try { history = JSON.parse(localStorage.getItem('calc-history') || '[]'); } catch (e) { history = []; }
  if (!Array.isArray(history)) history = [];

  function fmt(n) {
    if (!isFinite(n)) return 'Error';
    var s = String(parseFloat(n.toPrecision(12)));
    return s.indexOf('e') > -1 ? n.toExponential(6) : s;
  }
  function compute(a, b, o) {
    a = parseFloat(a); b = parseFloat(b);
    if (o === '+') return a + b;
    if (o === '−') return a - b;
    if (o === '×') return a * b;
    if (o === '÷') return b === 0 ? NaN : a / b;
    return b;
  }
  function show() {
    out.textContent = cur;
    document.querySelectorAll('.op').forEach(function (b) { b.classList.toggle('on', fresh && op === b.getAttribute('data-k')); });
  }
  function renderHistory() {
    hList.innerHTML = '';
    history.slice(0, 12).forEach(function (h) {
      var li = document.createElement('li');
      var s = document.createElement('small'); s.textContent = h.expr;
      li.appendChild(s); li.appendChild(document.createTextNode(h.result));
      li.title = 'Click to reuse this result';
      li.addEventListener('click', function () { cur = h.result; fresh = true; show(); });
      hList.appendChild(li);
    });
    hEmpty.hidden = history.length > 0;
  }
  function pushHistory(expr, result) {
    history.unshift({ expr: expr, result: result });
    history = history.slice(0, 30);
    try { localStorage.setItem('calc-history', JSON.stringify(history)); } catch (e) {}
    renderHistory();
  }
  function reset() { cur = '0'; prev = null; op = null; fresh = true; exprEl.textContent = ''; }

  function press(k) {
    if (cur === 'Error' && k !== 'AC') reset();
    if (/^[0-9]$/.test(k)) {
      if (fresh) { cur = k; fresh = false; }
      else if (cur.replace('-', '').replace('.', '').length < 14) cur = cur === '0' ? k : cur + k;
    } else if (k === '.') {
      if (fresh) { cur = '0.'; fresh = false; }
      else if (cur.indexOf('.') === -1) cur += '.';
    } else if (k === 'AC') {
      reset();
    } else if (k === 'sign') {
      if (cur !== '0') cur = cur.charAt(0) === '-' ? cur.slice(1) : '-' + cur;
    } else if (k === '%') {
      cur = fmt(parseFloat(cur) / 100); fresh = true;
    } else if (k === 'back') {
      if (!fresh && cur.length > 1) cur = cur.slice(0, -1); else { cur = '0'; fresh = true; }
      if (cur === '-') cur = '0';
    } else if (k === '=') {
      if (op !== null) {
        var r = compute(prev, cur, op);
        var shown = fmt(r);
        exprEl.textContent = fmt(parseFloat(prev)) + ' ' + op + ' ' + cur + ' =';
        if (shown !== 'Error') pushHistory(fmt(parseFloat(prev)) + ' ' + op + ' ' + cur, shown);
        cur = shown; prev = null; op = null; fresh = true;
      }
    } else {
      // + − × ÷
      if (op !== null && !fresh) { prev = compute(prev, cur, op); cur = fmt(prev); }
      else prev = parseFloat(cur);
      op = k; fresh = true;
      exprEl.textContent = fmt(parseFloat(prev)) + ' ' + k;
    }
    show();
  }

  document.querySelectorAll('.keys button').forEach(function (b) {
    b.addEventListener('click', function () { press(b.getAttribute('data-k')); });
  });
  document.getElementById('h-clear').addEventListener('click', function () {
    history = []; try { localStorage.setItem('calc-history', '[]'); } catch (e) {} renderHistory();
  });

  var KEYMAP = { '*': '×', '/': '÷', '-': '−', '+': '+', 'Enter': '=', '=': '=', 'Escape': 'AC', 'Backspace': 'back', '.': '.', ',': '.', '%': '%' };
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var k = e.key;
    if (/^[0-9]$/.test(k)) { press(k); e.preventDefault(); }
    else if (KEYMAP[k]) { press(KEYMAP[k]); e.preventDefault(); }
  });

  renderHistory(); show();
})();
`
    }
  };

  /* ------------------------------------------------------------------ Snake */
  T.snake = {
    name: 'Snake game',
    desc: 'Arrow keys, swipe or on-screen pad, with a saved high score',
    files: {
      'index.html': String.raw`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no">
<title>Snake</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<main class="game">
  <header>
    <h1>Snake</h1>
    <div class="scores"><span>Score <b id="score">0</b></span><span>Best <b id="best">0</b></span></div>
  </header>
  <canvas id="board" aria-label="Snake game board"></canvas>
  <p id="status" class="status" aria-live="polite">Press Enter or tap Start to play</p>
  <div class="controls">
    <button id="start" class="primary">Start</button>
    <button id="pause">Pause</button>
  </div>
  <div class="pad" aria-label="On-screen controls">
    <button data-d="up" aria-label="Up">▲</button>
    <button data-d="left" aria-label="Left">◀</button>
    <button data-d="down" aria-label="Down">▼</button>
    <button data-d="right" aria-label="Right">▶</button>
  </div>
  <p class="help">Arrow keys or WASD to steer. Space pauses. Swipe on the board on a phone.</p>
</main>
<script src="script.js"></script>
</body>
</html>
`,
      'style.css': String.raw`:root{--bg:#0f1a14;--panel:#16251c;--text:#e9f5ec;--muted:#86a393;--accent:#7be08f;--danger:#ff7a6b}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;background:radial-gradient(circle at 50% 0%,#1a3325,var(--bg) 60%);color:var(--text);font-family:"Segoe UI",system-ui,-apple-system,Roboto,sans-serif;display:grid;place-items:center;padding:14px}
:focus-visible{outline:3px solid var(--accent);outline-offset:2px;border-radius:8px}
.game{width:min(440px,100%);text-align:center}
header{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:10px}
h1{margin:0;font-size:1.8rem;letter-spacing:-.02em}
.scores{display:flex;gap:16px;color:var(--muted)}
.scores b{color:var(--text);font-variant-numeric:tabular-nums}
canvas{width:100%;aspect-ratio:1;display:block;border-radius:16px;border:2px solid #29412f;background:var(--panel);touch-action:none}
.status{min-height:1.5em;color:var(--muted);margin:10px 0}
.status.over{color:var(--danger)}
.controls{display:flex;gap:10px;justify-content:center;margin-bottom:12px}
button{font:inherit;color:var(--text);background:#223a2a;border:1px solid #2f5139;border-radius:12px;padding:9px 20px;cursor:pointer}
button:hover{background:#2b4a35}
.primary{background:var(--accent);color:#07210f;border-color:var(--accent);font-weight:600}
.primary:hover{background:#95eaa5}
.pad{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;max-width:300px;margin:0 auto}
.pad button{padding:12px 0;font-size:1.1rem}
.help{color:var(--muted);font-size:.85rem;margin:14px 0 0}
@media (min-width:700px) and (hover:hover){.pad{display:none}}
`,
      'script.js': String.raw`(function () {
  var N = 21, S = 20;                      // 21 x 21 cells, 20 px each
  var cv = document.getElementById('board');
  var ctx = cv.getContext('2d');
  cv.width = cv.height = N * S;

  var scoreEl = document.getElementById('score');
  var bestEl = document.getElementById('best');
  var statusEl = document.getElementById('status');

  var snake, dir, queue, food, score, delay, timer;
  var state = 'ready';                     // ready | play | pause | over
  var best = 0;
  try { best = Number(localStorage.getItem('snake-best')) || 0; } catch (e) {}
  bestEl.textContent = best;

  function rand(n) { return Math.floor(Math.random() * n); }
  function say(t, over) { statusEl.textContent = t; statusEl.className = 'status' + (over ? ' over' : ''); }

  function reset() {
    snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
    dir = { x: 1, y: 0 }; queue = []; score = 0; delay = 140;
    placeFood(); scoreEl.textContent = 0;
  }
  function placeFood() {
    do { food = { x: rand(N), y: rand(N) }; }
    while (snake.some(function (s) { return s.x === food.x && s.y === food.y; }));
  }

  function turn(dx, dy) {
    var last = queue.length ? queue[queue.length - 1] : dir;
    if ((last.x === -dx && last.y === -dy) || (last.x === dx && last.y === dy)) return;
    if (queue.length < 3) queue.push({ x: dx, y: dy });
  }

  function loop() { clearInterval(timer); timer = setInterval(tick, delay); }

  function start() {
    reset(); state = 'play'; say('Go!'); loop(); draw();
  }
  function togglePause() {
    if (state === 'play') { state = 'pause'; clearInterval(timer); say('Paused. Press Space to continue'); }
    else if (state === 'pause') { state = 'play'; say('Go!'); loop(); }
    draw();
  }

  function tick() {
    if (queue.length) dir = queue.shift();
    var head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
    var eats = head.x === food.x && head.y === food.y;
    var body = eats ? snake : snake.slice(0, -1);       // the tail moves away unless we grow
    var hit = head.x < 0 || head.y < 0 || head.x >= N || head.y >= N ||
      body.some(function (s) { return s.x === head.x && s.y === head.y; });
    if (hit) return gameOver();
    snake.unshift(head);
    if (eats) {
      score++; scoreEl.textContent = score;
      delay = Math.max(70, delay - 3);
      placeFood(); loop();
    } else {
      snake.pop();
    }
    draw();
  }

  function gameOver() {
    clearInterval(timer); state = 'over';
    if (score > best) { best = score; bestEl.textContent = best; try { localStorage.setItem('snake-best', String(best)); } catch (e) {} }
    say('Game over. Score ' + score + '. Press Enter to play again', true);
    draw();
  }

  function cell(x, y, color, r) {
    ctx.fillStyle = color;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x * S + 1, y * S + 1, S - 2, S - 2, r); else ctx.rect(x * S + 1, y * S + 1, S - 2, S - 2);
    ctx.fill();
  }

  function draw() {
    ctx.fillStyle = '#16251c'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = 'rgba(255,255,255,.035)';
    for (var i = 0; i < N; i++) for (var j = 0; j < N; j++) if ((i + j) % 2 === 0) ctx.fillRect(i * S, j * S, S, S);
    if (!snake) { reset(); }
    ctx.fillStyle = '#ff7a6b'; ctx.beginPath(); ctx.arc(food.x * S + S / 2, food.y * S + S / 2, S / 2 - 3, 0, Math.PI * 2); ctx.fill();
    snake.forEach(function (s, i) { cell(s.x, s.y, i === 0 ? '#b8f5c2' : '#5fcf78', 6); });
    if (state !== 'play') {
      ctx.fillStyle = 'rgba(8,20,12,.62)'; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.fillStyle = '#e9f5ec'; ctx.textAlign = 'center'; ctx.font = '600 22px Segoe UI, system-ui, sans-serif';
      ctx.fillText(state === 'over' ? 'Game over' : state === 'pause' ? 'Paused' : 'Press Enter to start', cv.width / 2, cv.height / 2);
    }
  }

  var KEYS = { ArrowUp: [0, -1], w: [0, -1], W: [0, -1], ArrowDown: [0, 1], s: [0, 1], S: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0], ArrowRight: [1, 0], d: [1, 0], D: [1, 0] };
  document.addEventListener('keydown', function (e) {
    if (KEYS[e.key]) { e.preventDefault(); if (state === 'play') turn(KEYS[e.key][0], KEYS[e.key][1]); }
    else if (e.key === ' ') { e.preventDefault(); if (state === 'play' || state === 'pause') togglePause(); else start(); }
    else if (e.key === 'Enter') { e.preventDefault(); if (state !== 'play') start(); }
  });

  document.getElementById('start').addEventListener('click', start);
  document.getElementById('pause').addEventListener('click', function () { if (state === 'play' || state === 'pause') togglePause(); });
  var DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  document.querySelectorAll('.pad button').forEach(function (b) {
    b.addEventListener('click', function () { var d = DIRS[b.getAttribute('data-d')]; if (state === 'play') turn(d[0], d[1]); });
  });

  // Swipe on the board.
  var sx = 0, sy = 0;
  cv.addEventListener('touchstart', function (e) { var t = e.changedTouches[0]; sx = t.clientX; sy = t.clientY; }, { passive: true });
  cv.addEventListener('touchend', function (e) {
    var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) { if (state !== 'play') start(); return; }
    if (state !== 'play') return;
    if (Math.abs(dx) > Math.abs(dy)) turn(dx > 0 ? 1 : -1, 0); else turn(0, dy > 0 ? 1 : -1);
  }, { passive: true });

  reset(); draw();
})();
`
    }
  };

  window.BuilderTemplates = T;
})();
