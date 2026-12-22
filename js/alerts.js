// =====================================================
// alerts.js — alerts, alert history and the toast message
// Everything is kept in this browser (localStorage), no login needed.
// =====================================================

const WATCH_KEY = 'teewang_watches';      // alerts we wait for (a seat or a zone)
const LOG_KEY = 'teewang_log';            // alert history: { m: text, t: time }
const UNREAD_KEY = 'teewang_unread';      // alerts not read yet (red dot on the bell)
const REPORT_KEY = 'teewang_reports';     // problem reports

// Reads a value from localStorage (the fallback if there is nothing or storage is blocked)
function readData(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (error) {
    // storage is blocked: use the fallback
  }
  return fallback;
}

// Writes a value to localStorage
function writeData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    // storage is blocked: nothing to do
  }
}

let watches = readData(WATCH_KEY, []);    // [{ t:'seat', id }, { t:'zone', z, n, fired }]
let logs = readData(LOG_KEY, []);
let unread = readData(UNREAD_KEY, 0);

// Which page we are on (each page sets <body data-page="...">)
const PAGE = document.body.dataset.page;

// Saves all the lists
function persist() {
  writeData(WATCH_KEY, watches);
  writeData(LOG_KEY, logs);
  writeData(UNREAD_KEY, unread);
}

// Opening the alerts page marks everything as read
if (PAGE === 'alerts') {
  unread = 0;
  persist();
}

// Shows a message at the bottom of the screen for 8 seconds
let toastTimer = null;
function showToast(message, href) {
  const box = document.getElementById('toast');
  let html = '<div class="toast-in"><span>' + message + '</span>';
  if (href) {
    html = html + '<a href="' + href + '">ดู</a>';
  }
  html = html + '<button type="button" data-act="toast-close" aria-label="ปิดข้อความ">ปิด</button></div>';
  box.innerHTML = html;

  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    box.innerHTML = '';
  }, 8000);
}

// The "close" button of the toast
document.addEventListener('click', function (event) {
  const button = event.target.closest('[data-act="toast-close"]');
  if (button) {
    document.getElementById('toast').innerHTML = '';
  }
});

// Writes the message to the history (newest first, keeps 20) and shows it
function notify(message, href) {
  logs.unshift({ m: message, t: Date.now() });
  logs = logs.slice(0, 20);
  if (PAGE !== 'alerts') {
    unread = unread + 1;
  }
  persist();
  showToast(message, href);
  drawNav();   // from ui.js: updates the red dot
}

// Checks every waiting alert against the current seats
function checkWatches() {
  let changed = false;

  // Go through a copy of the list, because we may remove items while looping
  const list = watches.slice();
  for (let i = 0; i < list.length; i++) {
    const w = list[i];

    if (w.t === 'seat') {
      // A seat alert: tell once when the seat is free, then remove it
      const x = find(w.id);
      if (x && eff(x) === 'free') {
        notify(seatName(x) + ' ว่างแล้ว', 'seat.html?id=' + x.id);
        watches.splice(watches.indexOf(w), 1);
        changed = true;
      }
    } else {
      // A zone alert: tell when the zone has enough free seats.
      // It tells again only after the zone dropped below the number once.
      const freeCount = count(inZone(w.z)).free;
      if (freeCount >= w.n) {
        if (!w.fired) {
          w.fired = true;
          changed = true;
          notify('โซน ' + w.z + ' มีที่ว่าง ' + freeCount + ' ที่นั่งแล้ว', 'map.html?zone=' + w.z);
        }
      } else if (w.fired) {
        w.fired = false;
        changed = true;
      }
    }
  }

  if (changed) {
    persist();
  }
}

// Tells you when a seat you are waiting for stops sending data (its node went offline).
// shownBefore remembers the last shown status of each watched seat.
const shownBefore = {};

function checkNodes() {
  for (let i = 0; i < watches.length; i++) {
    if (watches[i].t !== 'seat') {
      continue;
    }
    const x = find(watches[i].id);
    if (!x) {
      continue;
    }
    const now = eff(x);
    const before = shownBefore[x.id];

    // Only a change from "known" to "unknown" counts (not the first time we see it)
    if (before !== undefined && before !== 'unk' && now === 'unk') {
      notify(seatName(x) + ' ไม่ส่งข้อมูล โหนดอาจหลุดการเชื่อมต่อ', 'seat.html?id=' + x.id);
    }
    shownBefore[x.id] = now;
  }
}
