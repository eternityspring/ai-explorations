// 每个 demo 页面角落里的小导航：回到「AI 探索笔记」首页，旁边一个 GitHub 图标（链到仓库首页）。
// 由 tools/publish.mjs 发布时自动注入：<script src="../assets/nav.js" async data-pos="top-right"></script>
// data-pos：top-right（默认）/ top-left / bottom-right / bottom-left。用 Shadow DOM，样式和 demo 页面互不影响。
// 语言跟首页同一套规则：网址参数 ?lang=zh / ?lang=en > 首页切换过的选择（localStorage 的 aie-lang）> 浏览器语言；回首页的链接带上 ?lang=。
// 双语页面在 <html> 上加 data-aie-i18n：导航最左边多一个地球图标下拉（中文 / English）。选了之后记进 aie-lang、改网址的 ?lang=，
// 并在 window 上发 aie:lang 事件（detail.lang 是 'zh' 或 'en'），页面自己监听它重绘。
(() => {
  const REPO = 'https://github.com/eternityspring/ai-explorations';
  const me = document.currentScript;
  if (!me || document.querySelector('[data-ai-explorations-nav]')) return;
  const [v, h] = (me.dataset.pos || 'top-right').split('-');
  const home = new URL('../', me.src);   // assets/ 的上一级就是首页
  const norm = (x) => { x = String(x || '').toLowerCase(); return x.startsWith('zh') || x === 'cn' ? 'zh' : x.startsWith('en') ? 'en' : null; };
  let lang = norm(new URLSearchParams(location.search).get('lang'));
  if (!lang) try { lang = norm(localStorage.getItem('aie-lang')); } catch {}
  if (!lang) lang = norm(navigator.languages?.[0] || navigator.language) || 'en';
  home.searchParams.set('lang', lang);
  const TEXT = {
    zh: { home: 'AI 探索笔记', homeTip: '回到 AI 探索笔记首页', gh: '在 GitHub 上查看仓库', lang: '切换语言' },
    en: { home: 'AI Explorations', homeTip: 'Back to all demos', gh: 'View the repository on GitHub', lang: 'Change language' },
  };
  let T = TEXT[lang];
  const i18n = document.documentElement.hasAttribute('data-aie-i18n');

  const ICON_HOME = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2h5v5H2zM9 2h5v5H9zM2 9h5v5H2zM9 9h5v5H9z" fill="currentColor"/></svg>';
  const ICON_GLOBE = '<svg viewBox="0 0 16 16" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="8" cy="8" r="6.3"/><path d="M1.7 8h12.6M8 1.7c1.8 1.9 2.7 4 2.7 6.3S9.8 12.4 8 14.3C6.2 12.4 5.3 10.3 5.3 8S6.2 3.6 8 1.7z"/></g></svg>';
  const ICON_CHEV = '<svg class="chev" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const ICON_CHECK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const ICON_GH = '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>';

  const host = document.createElement('div');
  host.setAttribute('data-ai-explorations-nav', '');
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>
    nav { position:fixed; ${v === 'top' ? 'top' : 'bottom'}:12px; ${h === 'right' ? 'right' : 'left'}:12px; z-index:2147483000;
      display:flex; gap:2px; padding:4px; border-radius:999px; background:rgba(18,16,14,.74); color:#fff;
      -webkit-backdrop-filter:blur(8px); backdrop-filter:blur(8px); box-shadow:0 6px 20px rgba(0,0,0,.3);
      font:500 12.5px/1.2 "PingFang SC","Hiragino Sans GB","Noto Sans SC",-apple-system,"Segoe UI",sans-serif; }
    a { display:flex; align-items:center; gap:7px; padding:6px 12px; border-radius:999px; color:inherit; text-decoration:none; white-space:nowrap; }
    a:hover { background:rgba(255,255,255,.14); }
    a.gh { padding:6px 9px; }
    a.gh svg { width:16px; height:16px; }
    a:focus-visible { outline:2px solid #ff6a4d; outline-offset:1px; }
    svg { width:14px; height:14px; flex:none; opacity:.9; }
    .lang { position:relative; display:flex; }
    .lang > button { all:unset; cursor:pointer; display:flex; align-items:center; gap:5px; padding:6px 9px 6px 10px; border-radius:999px; }
    .lang > button:hover, .lang > button[aria-expanded="true"] { background:rgba(255,255,255,.14); }
    .lang > button:focus-visible { outline:2px solid #ff6a4d; outline-offset:1px; }
    .lang .code { font-size:11.5px; font-weight:600; letter-spacing:.02em; opacity:.85; }
    .lang .chev { width:9px; height:9px; opacity:.7; transition:transform .15s; }
    .lang > button[aria-expanded="true"] .chev { transform:rotate(180deg); }
    .sep { width:1px; margin:6px 2px; background:rgba(255,255,255,.18); }
    .menu { position:absolute; ${v === 'top' ? 'top' : 'bottom'}:calc(100% + 10px); left:-4px; min-width:156px; padding:5px;
      border-radius:12px; background:rgba(18,16,14,.92); -webkit-backdrop-filter:blur(10px); backdrop-filter:blur(10px);
      box-shadow:0 10px 30px rgba(0,0,0,.35), 0 0 0 1px rgba(255,255,255,.08); }
    .menu[hidden] { display:none; }
    .menu button { all:unset; box-sizing:border-box; cursor:pointer; display:flex; align-items:center; justify-content:space-between; gap:16px; width:100%; padding:8px 10px; border-radius:8px; font-size:13px; }
    .menu button:hover, .menu button:focus-visible { background:rgba(255,255,255,.12); }
    .menu button small { opacity:.55; font-size:11px; margin-left:8px; }
    .menu button svg { opacity:0; }
    .menu button[aria-checked="true"] svg { opacity:1; color:#ff6a4d; }
    @media (max-width: 640px) { a { padding:8px; } span { display:none; } .lang .code { display:none; } }
    @media print { nav { display:none; } }
  </style>
  <nav aria-label="${T.home}" lang="${lang === 'zh' ? 'zh-CN' : 'en'}">
    ${i18n ? `<div class="lang">
      <button type="button" aria-haspopup="menu" aria-expanded="false" title="${T.lang}" aria-label="${T.lang}">${ICON_GLOBE}<b class="code"></b>${ICON_CHEV}</button>
      <div class="menu" role="menu" hidden>
        <button type="button" role="menuitemradio" data-lang="zh" lang="zh-CN">中文${ICON_CHECK}</button>
        <button type="button" role="menuitemradio" data-lang="en" lang="en">English${ICON_CHECK}</button>
      </div>
    </div><i class="sep"></i>` : ''}
    <a class="home" href="${home.href}" title="${T.homeTip}">${ICON_HOME}<span>${T.home}</span></a>
    <a class="gh" href="${REPO}" target="_blank" rel="noopener" title="${T.gh}" aria-label="GitHub">${ICON_GH}</a>
  </nav>`;
  (document.body || document.documentElement).append(host);

  if (!i18n) return;
  const $ = (s) => root.querySelector(s);
  const btn = $('.lang > button'), menu = $('.menu');
  function paint() {
    T = TEXT[lang];
    home.searchParams.set('lang', lang);
    $('nav').setAttribute('lang', lang === 'zh' ? 'zh-CN' : 'en');
    $('nav').setAttribute('aria-label', T.home);
    const a = $('a.home'); a.href = home.href; a.title = T.homeTip; a.querySelector('span').textContent = T.home;
    $('a.gh').title = T.gh;
    btn.title = T.lang; btn.setAttribute('aria-label', T.lang);
    $('.code').textContent = lang === 'zh' ? '中' : 'EN';
    root.querySelectorAll('.menu button').forEach((b) => b.setAttribute('aria-checked', b.dataset.lang === lang));
  }
  // 键盘打开（click 的 detail 为 0）才把焦点移进菜单，鼠标操作不留焦点框
  const toggle = (open, kb) => { menu.hidden = !open; btn.setAttribute('aria-expanded', open); if (open && kb) root.querySelector('.menu [aria-checked="true"]').focus(); };
  btn.addEventListener('click', (e) => toggle(menu.hidden, e.detail === 0));
  menu.addEventListener('click', (e) => {
    const b = e.target.closest('[data-lang]'); if (!b) return;
    toggle(false); if (e.detail === 0) btn.focus();
    if (b.dataset.lang === lang) return;
    lang = b.dataset.lang;
    try { localStorage.setItem('aie-lang', lang); } catch {}
    const u = new URL(location.href); u.searchParams.set('lang', lang); history.replaceState(history.state, '', u);
    document.documentElement.dataset.lang = lang;
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    paint();
    window.dispatchEvent(new CustomEvent('aie:lang', { detail: { lang } }));
  });
  menu.addEventListener('keydown', (e) => {
    const items = [...root.querySelectorAll('.menu button')], i = items.indexOf(root.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); items[(i + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length].focus(); }
  });
  document.addEventListener('click', (e) => { if (!e.composedPath().includes(host)) toggle(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { toggle(false); btn.focus(); } });
  paint();
})();
