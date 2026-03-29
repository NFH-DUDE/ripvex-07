/**
 * RIPVEX — All-in-one Cloudflare Worker
 * by @cryovex · Telegram @NFH_DUDE
 *
 * Ye SINGLE file ripvex.hasansaqibul949.workers.dev pe paste karo
 * Ye sab kuch karta hai:
 *   GET  /        → RIPVEX website serve karta hai
 *   POST /api     → Cobalt API proxy (download links)
 *
 * STEPS:
 * 1. Cloudflare → ripvex worker → Edit Code
 * 2. Sab delete karo
 * 3. Ye poora code paste karo
 * 4. Deploy karo ✅
 */

const COBALT_INSTANCES = [
  'https://api.cobalt.tools',
  'https://cobalt.api.onrender.com',
  'https://co.wuk.sh',
  'https://cobalt.rlwy.net',
];

const CORS = {
  'Access-Control-Allow-Origin':  '*',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

addEventListener('fetch', e => e.respondWith(handle(e.request)));

async function handle(req) {
  const url = new URL(req.url);

  // OPTIONS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS });
  }

  // POST /api → Cobalt proxy
  if (req.method === 'POST' && url.pathname === '/api') {
    return handleProxy(req);
  }

  // GET anything → serve HTML
  return new Response(getHTML(), {
    headers: { 'Content-Type': 'text/html;charset=UTF-8' }
  });
}

async function handleProxy(req) {
  let body;
  try { body = await req.json(); }
  catch { return jsonRes({ status:'error', error:{ code:'invalid_json' } }, 400); }

  if (!body.url) return jsonRes({ status:'error', error:{ code:'missing_url' } }, 400);

  // Validate YouTube
  let parsed;
  try { parsed = new URL(body.url); } catch {
    return jsonRes({ status:'error', error:{ code:'invalid_url' } }, 400);
  }
  const host = parsed.hostname.replace('www.','');
  if (!['youtube.com','youtu.be','m.youtube.com'].includes(host)) {
    return jsonRes({ status:'error', error:{ code:'not_youtube' } }, 400);
  }

  const payload = {
    url:               body.url,
    videoQuality:      body.videoQuality || '1080',
    downloadMode:      body.downloadMode || 'auto',
    audioFormat:       'mp3',
    filenameStyle:     'pretty',
    youtubeVideoCodec: 'h264',
  };

  const errors = [];
  for (const base of COBALT_INSTANCES) {
    try {
      const res = await fetch(base + '/', {
        method:  'POST',
        headers: { 'Content-Type':'application/json', 'Accept':'application/json', 'User-Agent':'RIPVEX/2.1' },
        body:    JSON.stringify(payload),
      });
      const text = await res.text();
      let data;
      try { data = JSON.parse(text); } catch { errors.push(`${base}: non-JSON`); continue; }
      if (res.ok || data.status === 'error') return jsonRes(data, 200);
      errors.push(`${base}: HTTP ${res.status}`);
    } catch(err) {
      errors.push(`${base}: ${err.message}`);
    }
  }

  return jsonRes({ status:'error', error:{ code:'all_instances_down', details: errors } }, 503);
}

function jsonRes(data, status=200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...CORS, 'Content-Type':'application/json' }
  });
}

function getHTML() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1.0"/>
<title>RIPVEX — YouTube Downloader</title>
<link href="https://fonts.googleapis.com/css2?family=Syne:wght@400;700;800&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet"/>
<style>
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{
  --bg:#080810;--bg2:#0f0f1a;--bg3:#14141f;
  --border:rgba(255,255,255,0.07);--border2:rgba(245,200,66,0.25);
  --accent:#f5c842;--accent2:#e04040;--text:#e8e8f4;--muted:#555570;--green:#3ddc84;
  --font:'Syne',sans-serif;--mono:'JetBrains Mono',monospace;
}
body{background:var(--bg);color:var(--text);font-family:var(--font);min-height:100vh;overflow-x:hidden}
body::before{content:'';position:fixed;inset:0;z-index:0;pointer-events:none;
  background-image:linear-gradient(rgba(245,200,66,.025) 1px,transparent 1px),linear-gradient(90deg,rgba(245,200,66,.025) 1px,transparent 1px);
  background-size:48px 48px}
.glow{position:fixed;width:700px;height:700px;border-radius:50%;z-index:0;pointer-events:none;
  background:radial-gradient(circle,rgba(245,200,66,.055) 0%,transparent 70%);
  top:-160px;left:50%;transform:translateX(-50%)}
nav{position:relative;z-index:10;display:flex;align-items:center;justify-content:space-between;
  padding:22px 24px 0;max-width:760px;margin:0 auto}
.nav-logo{font-size:22px;font-weight:800;letter-spacing:-.04em}
.nav-logo em{color:var(--accent);font-style:normal}
.dots-btn{background:rgba(255,255,255,.04);border:1px solid var(--border);border-radius:50%;
  width:42px;height:42px;display:flex;align-items:center;justify-content:center;
  cursor:pointer;color:var(--muted);font-size:22px;letter-spacing:1px;padding-bottom:4px;
  transition:all .2s;user-select:none;line-height:1}
.dots-btn:hover{background:rgba(245,200,66,.1);border-color:rgba(245,200,66,.35);color:var(--accent)}
.wrap{position:relative;z-index:1;max-width:760px;margin:0 auto;padding:0 20px 80px}
header{padding:40px 0 36px;animation:fadeUp .5s ease both}
.logo-tag{display:inline-flex;align-items:center;gap:8px;background:rgba(245,200,66,.08);
  border:1px solid var(--border2);border-radius:40px;padding:5px 14px 5px 10px;margin-bottom:20px}
.logo-dot{width:8px;height:8px;background:var(--accent);border-radius:50%;animation:pulse 2s infinite}
.logo-tag span{font-family:var(--mono);font-size:11px;color:var(--accent);letter-spacing:.1em;text-transform:uppercase}
h1{font-size:clamp(40px,9vw,72px);font-weight:800;line-height:.95;letter-spacing:-.04em;margin-bottom:12px}
h1 em{color:var(--accent);font-style:normal}
.tagline{font-family:var(--mono);font-size:13px;color:var(--muted);letter-spacing:.04em}
.tagline b{color:var(--green);font-weight:400}
.card{background:var(--bg2);border:1px solid var(--border);border-radius:14px;padding:22px 24px;margin-bottom:12px;transition:border-color .2s}
.card:focus-within{border-color:rgba(245,200,66,.2)}
.card-label{font-family:var(--mono);font-size:10px;letter-spacing:.15em;text-transform:uppercase;
  color:var(--muted);margin-bottom:12px;display:flex;align-items:center;gap:8px}
.card-label::after{content:'';flex:1;height:1px;background:var(--border)}
.input-wrap{display:flex;align-items:center;gap:8px}
#urlInput{flex:1;background:var(--bg3);border:1px solid var(--border);border-radius:10px;
  color:var(--text);font-family:var(--mono);font-size:13px;padding:13px 14px;
  outline:none;width:100%;transition:border-color .2s,box-shadow .2s}
#urlInput:focus{border-color:rgba(245,200,66,.35);box-shadow:0 0 0 3px rgba(245,200,66,.06)}
#urlInput::placeholder{color:var(--muted)}
.url-valid #urlInput{border-color:rgba(61,220,132,.35)}
.btn-paste{background:rgba(245,200,66,.1);border:1px solid rgba(245,200,66,.22);border-radius:8px;
  color:var(--accent);cursor:pointer;font-family:var(--mono);font-size:11px;
  padding:10px 14px;white-space:nowrap;transition:all .15s;flex-shrink:0}
.btn-paste:hover{background:rgba(245,200,66,.18)}
.quality-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
@media(max-width:400px){.quality-grid{grid-template-columns:repeat(4,1fr);gap:5px}}
.q-btn{background:var(--bg3);border:1px solid var(--border);border-radius:10px;color:var(--muted);
  cursor:pointer;padding:12px 6px;text-align:center;transition:all .15s;
  display:flex;flex-direction:column;align-items:center;gap:3px;position:relative;overflow:hidden}
.q-btn::before{content:'';position:absolute;inset:0;background:linear-gradient(135deg,rgba(245,200,66,.06),transparent);opacity:0;transition:opacity .15s}
.q-btn:hover::before{opacity:1}
.q-btn:hover{border-color:rgba(245,200,66,.25);color:var(--text)}
.q-btn.active{border-color:var(--accent);background:rgba(245,200,66,.08);color:var(--accent)}
.q-btn.active::before{opacity:1}
.q-icon{font-size:16px;line-height:1}
.q-label{font-size:12px;font-weight:700}
.q-sub{font-family:var(--mono);font-size:8px;text-transform:uppercase;opacity:.6}
.q-btn.active .q-sub{opacity:.85}
.q-badge{position:absolute;top:4px;right:4px;background:var(--accent2);color:#fff;
  font-family:var(--mono);font-size:7px;padding:1px 4px;border-radius:3px;text-transform:uppercase}
.q-badge.new{background:var(--green);color:#000}
#downloadBtn{width:100%;background:var(--accent);border:none;border-radius:12px;color:#000;
  cursor:pointer;font-family:var(--font);font-size:16px;font-weight:800;
  padding:17px 24px;margin-bottom:12px;position:relative;overflow:hidden;transition:all .2s;
  display:flex;align-items:center;justify-content:center;gap:10px}
#downloadBtn::before{content:'';position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.15),transparent);transform:translateX(-100%);transition:transform .45s}
#downloadBtn:hover::before{transform:translateX(100%)}
#downloadBtn:hover{box-shadow:0 8px 32px rgba(245,200,66,.3);transform:translateY(-1px)}
#downloadBtn:disabled{opacity:.55;cursor:not-allowed;transform:none;box-shadow:none}
#statusBox{display:none;background:var(--bg2);border:1px solid var(--border);border-radius:14px;padding:20px 24px;margin-bottom:12px}
#statusBox.show{display:block;animation:fadeUp .3s ease}
#statusBox.loading{border-color:rgba(245,200,66,.22)}
#statusBox.success{border-color:rgba(61,220,132,.3)}
#statusBox.error{border-color:rgba(224,64,64,.35)}
.st-row{display:flex;align-items:flex-start;gap:14px}
.st-ico{width:40px;height:40px;border-radius:50%;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:18px}
.loading .st-ico{background:rgba(245,200,66,.1)}
.success .st-ico{background:rgba(61,220,132,.1)}
.error .st-ico{background:rgba(224,64,64,.1)}
.spinner{width:20px;height:20px;border-radius:50%;border:2px solid rgba(245,200,66,.2);border-top-color:var(--accent);animation:spin .7s linear infinite}
.st-body{flex:1;min-width:0}
.st-title{font-size:14px;font-weight:700;margin-bottom:4px}
.loading .st-title{color:var(--accent)}
.success .st-title{color:var(--green)}
.error .st-title{color:var(--accent2)}
.st-msg{font-family:var(--mono);font-size:11px;color:var(--muted);line-height:1.65;word-break:break-word}
#fallbackBar{display:none;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;
  background:rgba(245,200,66,.07);border:1px solid rgba(245,200,66,.2);
  border-radius:12px;padding:14px 18px;margin-bottom:12px}
.fb-text{font-family:var(--mono);font-size:11px;color:var(--muted)}
.fb-text b{color:var(--accent)}
#fallbackLink{background:rgba(245,200,66,.15);border:1px solid rgba(245,200,66,.35);
  border-radius:8px;color:var(--accent);font-family:var(--mono);font-size:11px;
  padding:8px 14px;text-decoration:none;white-space:nowrap;transition:all .15s}
#fallbackLink:hover{background:rgba(245,200,66,.25)}
#resultCard{display:none;background:var(--bg2);border:1px solid rgba(61,220,132,.22);border-radius:14px;padding:20px 24px;margin-bottom:12px}
#resultCard.show{display:block;animation:fadeUp .3s ease}
.res-info{display:flex;align-items:center;gap:12px;margin-bottom:16px}
.res-thumb{width:76px;height:54px;background:var(--bg3);border-radius:8px;overflow:hidden;flex-shrink:0}
.res-thumb img{width:100%;height:100%;object-fit:cover;display:block}
.res-meta{flex:1;min-width:0}
.res-name{font-size:13px;font-weight:700;margin-bottom:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.res-detail{font-family:var(--mono);font-size:11px;color:var(--muted)}
.res-detail span{color:var(--accent)}
.btn-dl{display:flex;align-items:center;justify-content:center;gap:10px;
  background:var(--green);border:none;border-radius:10px;color:#000;
  font-family:var(--font);font-size:14px;font-weight:800;
  padding:13px 20px;width:100%;text-decoration:none;cursor:pointer;transition:all .2s}
.btn-dl:hover{box-shadow:0 6px 24px rgba(61,220,132,.3);transform:translateY(-1px)}
.features{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:28px}
@media(max-width:480px){.features{grid-template-columns:1fr 1fr}}
.feat{background:var(--bg2);border:1px solid var(--border);border-radius:12px;padding:16px 14px}
.feat-icon{font-size:20px;margin-bottom:7px}
.feat-title{font-size:12px;font-weight:700;margin-bottom:4px}
.feat-desc{font-family:var(--mono);font-size:9px;color:var(--muted);line-height:1.5}
footer{margin-top:40px;text-align:center;font-family:var(--mono);font-size:11px;color:var(--muted);line-height:2.4}
footer a{color:var(--muted);text-decoration:none;border-bottom:1px solid var(--border)}
footer a:hover{color:var(--accent)}
.footer-creator{color:var(--accent);cursor:pointer;font-weight:600}
#toast{position:fixed;bottom:24px;left:50%;transform:translateX(-50%) translateY(60px);
  background:var(--bg2);border:1px solid var(--border2);border-radius:40px;
  padding:10px 20px;font-family:var(--mono);font-size:12px;color:var(--accent);
  z-index:999;white-space:nowrap;transition:transform .3s cubic-bezier(.34,1.56,.64,1)}
#toast.show{transform:translateX(-50%) translateY(0)}
.m-overlay{position:fixed;inset:0;z-index:200;background:rgba(5,5,14,.92);backdrop-filter:blur(14px);
  display:flex;align-items:center;justify-content:center;padding:20px;
  opacity:0;pointer-events:none;transition:opacity .25s ease}
.m-overlay.open{opacity:1;pointer-events:all}
.modal{background:var(--bg2);border:1px solid rgba(245,200,66,.18);border-radius:22px;
  padding:36px 28px 28px;max-width:340px;width:100%;position:relative;
  box-shadow:0 40px 100px rgba(0,0,0,.7);transform:translateY(24px) scale(.96);
  transition:transform .35s cubic-bezier(.34,1.3,.64,1)}
.m-overlay.open .modal{transform:translateY(0) scale(1)}
.m-close{position:absolute;top:14px;right:14px;background:rgba(255,255,255,.05);
  border:1px solid var(--border);border-radius:50%;width:30px;height:30px;
  display:flex;align-items:center;justify-content:center;cursor:pointer;
  color:var(--muted);font-size:12px;transition:all .15s}
.m-close:hover{background:rgba(224,64,64,.15);color:#e04040}
.m-avatar{width:72px;height:72px;border-radius:50%;margin:0 auto 16px;
  background:linear-gradient(135deg,#f5c842,#e04040);display:flex;align-items:center;
  justify-content:center;font-size:30px;
  box-shadow:0 0 0 5px rgba(245,200,66,.1),0 0 40px rgba(245,200,66,.12)}
.m-name{text-align:center;font-size:22px;font-weight:800;letter-spacing:-.03em;margin-bottom:4px}
.m-name em{color:var(--accent);font-style:normal}
.m-sub{text-align:center;font-family:var(--mono);font-size:10px;color:var(--muted);
  letter-spacing:.1em;text-transform:uppercase;margin-bottom:22px}
.m-divider{height:1px;background:var(--border);margin-bottom:18px}
.socials{display:flex;flex-direction:column;gap:9px}
.s-link{display:flex;align-items:center;gap:12px;background:rgba(255,255,255,.02);
  border:1px solid var(--border);border-radius:12px;padding:12px 14px;
  text-decoration:none;color:var(--text);cursor:pointer;transition:all .2s}
.s-link:not(.disabled):hover{border-color:var(--sc,rgba(245,200,66,.4));background:rgba(255,255,255,.04);transform:translateX(4px)}
.s-link.disabled{opacity:.5;cursor:default;pointer-events:none}
.s-ico{width:38px;height:38px;border-radius:10px;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:18px;background:var(--sb,rgba(245,200,66,.1))}
.s-info{flex:1;min-width:0}
.s-name{font-size:13px;font-weight:700;margin-bottom:2px}
.s-handle{font-family:var(--mono);font-size:10px;color:var(--muted)}
.s-arr{color:var(--muted);font-size:14px;transition:transform .2s}
.s-link:not(.disabled):hover .s-arr{transform:translateX(3px);color:var(--text)}
.s-badge{font-family:var(--mono);font-size:9px;background:rgba(245,200,66,.1);
  border:1px solid rgba(245,200,66,.25);border-radius:5px;padding:2px 7px;
  color:var(--accent);letter-spacing:.08em;text-transform:uppercase}
@keyframes fadeUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.5;transform:scale(.8)}}
</style>
</head>
<body>
<div class="glow"></div>
<nav>
  <div class="nav-logo">RIP<em>VEX</em></div>
  <button class="dots-btn" id="dotsBtn">⋯</button>
</nav>
<div class="wrap">
  <header>
    <div class="logo-tag"><div class="logo-dot"></div><span>RIPVEX · v2.2 ✅</span></div>
    <h1>Download<br/><em>Anything.</em></h1>
    <p class="tagline">360p → 4K · MP3 · Live VODs · <b>100% free</b></p>
  </header>

  <div class="card" id="urlCard">
    <div class="card-label">Step 1 — Paste URL</div>
    <div class="input-wrap">
      <input id="urlInput" type="url" placeholder="https://youtube.com/watch?v=..." autocomplete="off" spellcheck="false"/>
      <button class="btn-paste" id="pasteBtn">⌘ Paste</button>
    </div>
  </div>

  <div class="card">
    <div class="card-label">Step 2 — Choose Quality</div>
    <div class="quality-grid" id="qualityGrid"></div>
  </div>

  <button id="downloadBtn"><span>⬇</span><span id="btnText">Get Download Link</span></button>

  <div id="statusBox">
    <div class="st-row">
      <div class="st-ico" id="statusIcon"></div>
      <div class="st-body">
        <div class="st-title" id="statusTitle"></div>
        <div class="st-msg" id="statusMsg"></div>
      </div>
    </div>
  </div>

  <div id="fallbackBar">
    <div class="fb-text">Try on <b>cobalt.tools</b> directly.</div>
    <a id="fallbackLink" href="#" target="_blank" rel="noopener">Open →</a>
  </div>

  <div id="resultCard">
    <div class="card-label">Ready to Download</div>
    <div class="res-info">
      <div class="res-thumb"><img id="thumbImg" src="" alt="" onerror="this.parentElement.style.display='none'"/></div>
      <div class="res-meta">
        <div class="res-name" id="resultTitle">—</div>
        <div class="res-detail">Quality: <span id="resultQuality">—</span></div>
      </div>
    </div>
    <a id="dlLink" class="btn-dl" href="#" target="_blank" rel="noopener">↓ &nbsp;Download Now</a>
  </div>

  <div class="features">
    <div class="feat"><div class="feat-icon">🎬</div><div class="feat-title">All Qualities</div><div class="feat-desc">360p · 480p · 720p · 1080p · 4K</div></div>
    <div class="feat"><div class="feat-icon">🎵</div><div class="feat-title">MP3 Audio</div><div class="feat-desc">Audio-only extraction.</div></div>
    <div class="feat"><div class="feat-icon">📡</div><div class="feat-title">Live VODs</div><div class="feat-desc">Ended streams too.</div></div>
    <div class="feat"><div class="feat-icon">☁️</div><div class="feat-title">CF Worker</div><div class="feat-desc">No CORS. No blocks.</div></div>
    <div class="feat"><div class="feat-icon">🔒</div><div class="feat-title">Private</div><div class="feat-desc">Zero tracking.</div></div>
    <div class="feat"><div class="feat-icon">📱</div><div class="feat-title">Mobile</div><div class="feat-desc">Any device.</div></div>
  </div>

  <footer>
    <div>Powered by <a href="https://cobalt.tools" target="_blank">Cobalt API</a> · <a href="https://workers.cloudflare.com" target="_blank">Cloudflare Workers</a></div>
    <div>Made with ♥ by <span class="footer-creator" id="footerCreator">@cryovex</span> · Personal use only</div>
  </footer>
</div>

<div id="toast"></div>

<div class="m-overlay" id="creatorModal">
  <div class="modal">
    <button class="m-close" id="modalClose">✕</button>
    <div class="m-avatar">🧊</div>
    <div class="m-name">CRYO<em>VEX</em></div>
    <div class="m-sub">Creator of RIPVEX</div>
    <div class="m-divider"></div>
    <div class="socials">
      <a class="s-link" href="https://www.instagram.com/cryovex._.07?igsh=Y2ZhdmlxNm14YWtu" target="_blank" rel="noopener" style="--sc:rgba(225,48,108,.55);--sb:rgba(225,48,108,.1)">
        <div class="s-ico">📸</div><div class="s-info"><div class="s-name">Instagram</div><div class="s-handle">@cryovex._.07</div></div><span class="s-arr">→</span>
      </a>
      <a class="s-link" href="https://t.me/NFH_DUDE" target="_blank" rel="noopener" style="--sc:rgba(38,166,209,.55);--sb:rgba(38,166,209,.1)">
        <div class="s-ico">✈️</div><div class="s-info"><div class="s-name">Telegram</div><div class="s-handle">@NFH_DUDE</div></div><span class="s-arr">→</span>
      </a>
      <div class="s-link disabled" style="--sb:rgba(255,80,80,.07)">
        <div class="s-ico">▶️</div><div class="s-info"><div class="s-name">YouTube</div><div class="s-handle">Coming soon…</div></div><span class="s-badge">soon</span>
      </div>
    </div>
  </div>
</div>

<script>
'use strict';

// ⚡ Same-origin API — no CORS needed!
const WORKER_URL = '/api';

const QUALITIES = [
  {id:'360', label:'360p',  sub:'SD',      icon:'📱', mode:'auto',  vq:'360'},
  {id:'480', label:'480p',  sub:'SD+',     icon:'💻', mode:'auto',  vq:'480'},
  {id:'720', label:'720p',  sub:'HD',      icon:'🖥', mode:'auto',  vq:'720'},
  {id:'1080',label:'1080p', sub:'Full HD', icon:'✨', mode:'auto',  vq:'1080', badge:'pop'},
  {id:'1440',label:'1440p', sub:'QHD',     icon:'🔥', mode:'auto',  vq:'1440'},
  {id:'2160',label:'4K',    sub:'Ultra',   icon:'💎', mode:'auto',  vq:'2160', badge:'uhd'},
  {id:'mp3', label:'MP3',   sub:'Audio',   icon:'🎵', mode:'audio', vq:'max'},
];

let sel = '1080', loading = false;
const $ = id => document.getElementById(id);

function buildGrid() {
  const g = $('qualityGrid');
  g.innerHTML = '';
  QUALITIES.forEach(q => {
    const b = document.createElement('button');
    b.className = 'q-btn' + (q.id === sel ? ' active' : '');
    b.dataset.id = q.id;
    const badge = q.badge==='pop' ? '<span class="q-badge">★</span>'
                : q.badge==='uhd' ? '<span class="q-badge new">4K</span>' : '';
    b.innerHTML = badge + '<span class="q-icon">'+q.icon+'</span><span class="q-label">'+q.label+'</span><span class="q-sub">'+q.sub+'</span>';
    b.onclick = () => {
      sel = q.id;
      document.querySelectorAll('.q-btn').forEach(x => x.classList.toggle('active', x.dataset.id===q.id));
      hideResult(); hideStatus(); hideFallback();
    };
    g.appendChild(b);
  });
}

function isYT(url) {
  try { const h=new URL(url.trim()).hostname.replace('www.',''); return ['youtube.com','youtu.be','m.youtube.com'].includes(h); }
  catch{return false;}
}

function getVid(url) {
  try {
    const u=new URL(url.trim());
    if(u.hostname==='youtu.be') return u.pathname.slice(1).split('?')[0];
    const v=u.searchParams.get('v'); if(v) return v;
    const s=u.pathname.match(/\\/shorts\\/([^/?&]+)/); if(s) return s[1];
    const l=u.pathname.match(/\\/live\\/([^/?&]+)/); if(l) return l[1];
  } catch{}
  return null;
}

async function callAPI(url, q) {
  const r = await fetch(WORKER_URL, {
    method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({url:url.trim(), videoQuality:q.vq, downloadMode:q.mode})
  });
  let d; try{d=await r.json();}catch{throw new Error('Server error ('+r.status+'). Try again.');}
  return d;
}

function showStatus(type,title,msg) {
  const b=$('statusBox'); b.className='show '+type;
  $('statusIcon').innerHTML = type==='loading'?'<div class="spinner"></div>':type==='success'?'✅':'❌';
  $('statusTitle').textContent=title; $('statusMsg').textContent=msg;
}
function hideStatus(){$('statusBox').className='';}
function hideResult(){$('resultCard').className='';}
function hideFallback(){const f=$('fallbackBar');if(f)f.style.display='none';}

function showResult(dlUrl,filename,q) {
  const vid=getVid($('urlInput').value.trim());
  if(vid){$('thumbImg').src='https://i.ytimg.com/vi/'+vid+'/mqdefault.jpg';$('thumbImg').style.display='block';}
  $('resultTitle').textContent=filename?filename.replace(/\\.(mp4|webm|mp3|m4a|ogg)$/i,''):'YouTube Video';
  $('resultQuality').textContent=q.label+(q.id==='mp3'?' · MP3':' · MP4');
  $('dlLink').href=dlUrl;
  $('dlLink').setAttribute('download',filename||'ripvex_download');
  $('resultCard').className='show';
}

function showFallback(url) {
  const f=$('fallbackBar'); if(!f)return;
  $('fallbackLink').href='https://cobalt.tools/?url='+encodeURIComponent(url);
  f.style.display='flex';
}

const ERR={
  'error.api.fetch.short':'Could not resolve URL. Use full youtube.com/watch?v= link.',
  'error.api.link.unsupported':'URL not supported. Must be a public YouTube video.',
  'error.api.link.unavailable':'Video unavailable or deleted.',
  'error.api.content.video.unavailable':'Not available in this quality. Try lower.',
  'error.api.content.age.restriction':'Age-restricted video — cannot download.',
  'error.api.content.region':'Region-locked — cannot download.',
  'error.api.youtube.decipher':'YouTube changed something. Try again.',
  'error.api.rate.exceeded':'Too many requests. Wait and retry.',
  'all_instances_down':'All Cobalt servers down. Try in 1 min.',
  'not_youtube':'Not a YouTube URL.',
};
const friendly = c => ERR[c]||'Error ('+c+'). Try different quality or retry.';

let toastTimer;
function toast(msg){const e=$('toast');e.textContent=msg;e.className='show';clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.className='',2800);}
function flash(){const i=$('urlInput');i.style.borderColor='rgba(224,64,64,.6)';setTimeout(()=>i.style.borderColor='',2000);}

async function handleDownload() {
  if(loading) return;
  const url=$('urlInput').value.trim();
  if(!url){$('urlInput').focus();toast('⚠  Paste a YouTube URL first');flash();return;}
  if(!isYT(url)){toast('⚠  Not a YouTube URL');flash();return;}
  const q=QUALITIES.find(x=>x.id===sel); if(!q)return;

  loading=true; $('downloadBtn').disabled=true; $('btnText').textContent='Processing…';
  hideResult(); hideFallback();
  showStatus('loading','Fetching '+q.label+(q.id==='mp3'?' audio':' video')+'…','Processing through Cloudflare — takes 3–10 seconds');

  try {
    const data=await callAPI(url,q);
    console.log('[RIPVEX]',data);
    if(data.status==='tunnel'||data.status==='redirect'){
      showStatus('success','✅ Link ready!','Click below to download.');
      showResult(data.url,data.filename,q);
    } else if(data.status==='picker'){
      const item=Array.isArray(data.picker)&&data.picker[0];
      if(item?.url){showStatus('success','✅ Ready!','Best stream selected.');showResult(item.url,data.filename,q);}
      else throw new Error('No streams. Try different quality.');
    } else if(data.status==='error'){
      showStatus('error','Download failed',friendly(data.error?.code||'unknown'));
      showFallback(url);
    } else {
      throw new Error('Unexpected response. Try again.');
    }
  } catch(err){
    console.error('[RIPVEX]',err);
    showStatus('error','Download failed',err.message);
    showFallback(url);
  } finally {
    loading=false; $('downloadBtn').disabled=false; $('btnText').textContent='Get Download Link';
  }
}

async function handlePaste(){
  try{const t=await navigator.clipboard.readText();if(t?.trim()){$('urlInput').value=t.trim();$('urlCard').classList.toggle('url-valid',isYT(t.trim()));toast('✓  Pasted!');}}
  catch{$('urlInput').focus();toast('Press Ctrl+V to paste');}
}

const openModal=()=>{$('creatorModal').classList.add('open');document.body.style.overflow='hidden';};
const closeModal=()=>{$('creatorModal').classList.remove('open');document.body.style.overflow='';};
$('dotsBtn').onclick=openModal;
$('footerCreator').onclick=openModal;
$('modalClose').onclick=closeModal;
$('creatorModal').onclick=e=>{if(e.target===$('creatorModal'))closeModal();};
document.onkeydown=e=>{if(e.key==='Escape')closeModal();};

$('urlInput').addEventListener('input',()=>{
  const v=$('urlInput').value.trim();
  $('urlCard').classList.toggle('url-valid',isYT(v));
  $('urlInput').style.borderColor='';
  if(!v){hideStatus();hideResult();hideFallback();}
});
$('urlInput').addEventListener('paste',()=>setTimeout(()=>$('urlCard').classList.toggle('url-valid',isYT($('urlInput').value.trim())),60));
$('urlInput').addEventListener('keydown',e=>{if(e.key==='Enter')handleDownload();});
$('pasteBtn').onclick=handlePaste;
$('downloadBtn').onclick=handleDownload;
$('dlLink').onclick=()=>toast('⬇  Download starting!');

buildGrid();
console.log('%c RIPVEX ✅ All-in-one Worker ready!','color:#f5c842;font-weight:bold;font-size:13px');
</script>
</body>
</html>`;
}
