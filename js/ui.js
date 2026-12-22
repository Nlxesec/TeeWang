// =====================================================
// ui.js — pieces shared by every page
// (icons, header, menu, status bar, legend, timer)
// =====================================================

// Lucide icon names (the Lucide script is loaded in every HTML page)
const ICON = {
  home: 'house',
  map: 'map',
  alerts: 'bell',
  bellOff: 'bell-off',
  down: 'chevron-down',
  ok: 'circle-check',
  globe: 'globe',
  warn: 'triangle-alert',
  info: 'info',
  pin: 'map-pin',
  back: 'arrow-left',
  next: 'chevron-right'
};

// Builds a placeholder for a Lucide icon (refreshIcons() turns it into an <svg>)
function svg(name, size) {
  return '<i data-lucide="' + name + '" style="width:' + size + 'px;height:' + size +
    'px;flex:none" aria-hidden="true"></i>';
}

// Turns every Lucide placeholder on the page into a real icon
function refreshIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

// ---------- Header, menu and banner ----------

// Which menu item is highlighted on each page
const NAV_OF_PAGE = { home: 'home', report: 'home', map: 'map', seat: 'map', alerts: 'alerts' };

// The menu: 3 links of equal width. The bell shows a red dot when there are unread alerts.
function drawNav() {
  const current = NAV_OF_PAGE[PAGE];
  const items = [
    { icon: 'home', text: 'หน้าแรก', href: 'index.html' },
    { icon: 'map', text: 'แผนผัง', href: 'map.html' },
    { icon: 'alerts', text: 'แจ้งเตือน', href: 'notifications.html' }
  ];

  let html = '<div class="nav-in">';
  for (let i = 0; i < items.length; i++) {
    const item = items[i];

    html = html + '<a href="' + item.href + '"';
    if (item.icon === current) {
      html = html + ' aria-current="page"';
    }
    html = html + '><span class="ico">' + svg(ICON[item.icon], 25);

    // The bell gets a red dot when there are unread alerts
    if (item.icon === 'alerts' && unread > 0) {
      html = html + '<span class="badge" aria-label="ยังไม่ได้อ่าน ' + unread + '"></span>';
    }
    html = html + '</span><span>' + item.text + '</span></a>';
  }
  html = html + '</div>';
  document.getElementById('nav').innerHTML = html;
  refreshIcons();
}

// The language button shows the language you can switch TO ("EN" or "ไทย")
function langButton() {
  let text = 'EN';
  let label = 'Switch to English';
  if (lang === 'en') {
    text = 'ไทย';
    label = 'เปลี่ยนเป็นภาษาไทย';
  }
  return '<button type="button" class="lang" data-act="lang" data-keep-lang aria-label="' + label + '">' +
    svg(ICON.globe, 20) + '<span>' + text + '</span></button>';
}

// The top bar: name, language button and the "report a problem" link
function drawHeader() {
  document.getElementById('top').innerHTML =
    '<div class="topin">' +
      '<a class="brand" href="index.html" aria-label="TeeWang หน้าแรก">TeeWang</a>' +
      '<nav class="nav" id="nav" aria-label="เมนูหลัก"></nav>' +
      langButton() +
      '<a class="cta" href="report.html">' + svg(ICON.warn, 18) + 'แจ้งปัญหา</a>' +
    '</div>';
  drawNav();
}

// Shows a warning when the website cannot reach the data
function drawBanner() {
  const box = document.getElementById('banner');
  if (netDown()) {
    box.innerHTML = '<div class="banner"><b>เชื่อมต่อไม่ได้</b> กำลังแสดงข้อมูลล่าสุดเมื่อ ' + clock(lastSync) +
      ' สถานะที่เห็นอาจไม่ตรงความจริง หน้านี้จะลองใหม่เองเมื่อต่อเน็ตได้</div>';
  } else {
    box.innerHTML = '';
  }
}

// Puts the page content in place and refreshes the banner and menu.
// It also gives the keyboard focus back to the same item (so tab users are not thrown out).
function showView(html) {
  const active = document.activeElement;
  let focusKey = null;
  if (active && active.dataset) {
    focusKey = active.dataset.fk;
  }

  document.getElementById('view').innerHTML = html;
  drawBanner();
  drawNav();
  refreshIcons();

  if (focusKey) {
    const again = document.querySelector('[data-fk="' + focusKey + '"]');
    if (again) {
      again.focus({ preventScroll: true });
    }
  }
}

// ---------- Pieces used on several pages ----------

// The colored bar: one segment per status, width = its share of the seats
function statusBar(list) {
  const c = count(list);
  const total = list.length;
  const keys = ['free', 'person', 'items', 'unk'];

  let label = '';
  for (let i = 0; i < keys.length; i++) {
    label = label + NAME[keys[i]] + ' ' + c[keys[i]] + ' ';
  }
  let html = '<div class="bar" role="img" aria-label="' + label.trim() + '">';
  for (let i = 0; i < keys.length; i++) {
    html = html + '<span class="b-' + keys[i] + '" style="width:' + (c[keys[i]] / total * 100) + '%"></span>';
  }
  return html + '</div>';
}

// The color legend. With a list it also shows the counts.
function legend(list) {
  const keys = ['free', 'person', 'items', 'unk'];
  let c = null;
  if (list) {
    c = count(list);
  }

  let html = '<div class="legend" aria-label="คำอธิบายสี">';
  for (let i = 0; i < keys.length; i++) {
    let text = NAME[keys[i]];
    if (c) {
      text = text + ' ' + c[keys[i]];
    }
    html = html + '<span><i class="sw ' + keys[i] + '"></i>' + text + '</span>';
  }
  return html + '</div>';
}

// Reads one value from the address, for example ?id=F1-T4-S1
function getParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

// After new data arrived: check the alerts, then redraw.
// A page can define refresh() to redraw only a part; otherwise the whole page is redrawn.
function afterLoad() {
  // Do not send alerts from old data when we cannot reach the data
  if (!netDown()) {
    checkWatches();
    checkNodes();
  }
  if (typeof refresh === 'function') {
    refresh();
  } else {
    render();
  }
}

// Gets real data once right away, then every 5 seconds makes sample data and gets real data again.
function startTimer() {
  loadReal().then(afterLoad);

  setInterval(function () {
    tick();
    loadReal().then(afterLoad);
  }, 5000);
}

drawHeader();
