// =====================================================
// lang.js — Thai / English switch (the globe button in the header)
//
// How it works (simple idea):
//  - All pages are written in Thai.
//  - When the language is English, this file looks at every piece of text that
//    appears on the page and replaces the Thai text with the English text from
//    the lists below.
//  - To change an English sentence, or to translate a new Thai sentence,
//    edit the lists in this file. No other file needs to change.
// =====================================================

const LANG_KEY = 'teewang_lang';   // saved choice: 'th' or 'en'
let lang = readData(LANG_KEY, 'th');
if (lang !== 'en') {
  lang = 'th';
}

const THAI_TITLE = document.title;  // the page title in Thai (to switch back)

// The four seat statuses (Thai -> English)
const STATUS_EN = {
  'ว่าง': 'free',
  'มีผู้ใช้งาน': 'occupied',
  'มีสิ่งของวางอยู่': 'items on the desk',
  'ไม่ทราบสถานะ': 'unknown'
};

// Makes the first letter big: "free" -> "Free"
function capital(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// ---------- List 1: whole texts (the full text of one piece of the page) ----------
const EXACT = {
  // status names
  'ว่าง': 'Free',
  'มีผู้ใช้งาน': 'Occupied',
  'มีสิ่งของวางอยู่': 'Items on the desk',
  'ไม่ทราบสถานะ': 'Unknown',

  // menu and header
  'หน้าแรก': 'Home',
  'แผนผัง': 'Map',
  'แจ้งเตือน': 'Alerts',
  'แจ้งปัญหา': 'Report',
  'TeeWang หน้าแรก': 'TeeWang home',
  'เมนูหลัก': 'Main menu',
  'คำอธิบายสี': 'Color legend',
  'เชื่อมต่อไม่ได้': 'Cannot connect',

  // toast
  'ดู': 'View',
  'ปิด': 'Close',
  'ปิดข้อความ': 'Close the message',

  // page titles
  'TeeWang · ที่นั่งว่างห้องสมุด': 'TeeWang · Library seat availability',
  'แผนผังที่นั่ง · TeeWang': 'Seat map · TeeWang',
  'แจ้งเตือน · TeeWang': 'Alerts · TeeWang',
  'แจ้งปัญหา · TeeWang': 'Report a problem · TeeWang',
  'รายละเอียดที่นั่ง · TeeWang': 'Seat details · TeeWang',

  // home
  'เช็กที่นั่งว่าง': 'Check for free seats',
  'ก่อนเดินไป': 'before you walk over',
  'ห้องสมุด ชั้น 1': 'Library, floor 1',
  'ที่นั่งว่าง': 'Free seats',
  'สรุปที่นั่งว่าง': 'Free seats summary',
  'อัปเดตล่าสุด': 'Last updated',
  'ข้อมูลเมื่อ': 'Data from',
  'ดูตำแหน่ง': 'Show on map',
  'ดูที่นั่งตามโซน': 'Browse seats by zone',
  'ตอนนี้ไม่มีที่นั่งว่าง ตั้ง': 'No free seats right now. Turn on',
  'ไว้ แล้วระบบจะบอกเมื่อมีที่ว่าง': 'and we will tell you when one opens',

  // map
  'แผนผังที่นั่ง': 'Seat map',
  'เลือกโซน': 'Choose a zone',
  'แสดงเฉพาะที่นั่งว่าง': 'Show free seats only',
  'แตะที่นั่งเพื่อดูรายละเอียด': 'Tap a seat for details',

  // seat page
  'กลับไปแผนผัง': 'Back to the map',
  'ไม่พบที่นั่งนี้': 'Seat not found',
  'ดูแผนผัง': 'View the map',
  'ที่นั่งนี้ว่าง นั่งได้เลย': 'This seat is free. Sit down!',
  'ตรวจพบผู้ใช้งานที่ที่นั่งนี้': 'A user is detected at this seat',
  'ไม่พบผู้ใช้งาน แต่มีสิ่งของวางอยู่บนโต๊ะ': 'No user, but there are items on the desk',
  'ที่นั่งนี้ไม่ส่งข้อมูลเกิน 90 วินาที จึงยังบอกสถานะไม่ได้ ลองไปดูที่โต๊ะ หรือเลือกที่นั่งอื่น': 'This seat has sent no data for over 90 seconds, so we cannot tell its status. Go and look at the desk, or pick another seat',
  'โซน': 'Zone',
  'โต๊ะ': 'Desk',
  'ที่นั่ง': 'Seat',
  'แจ้งเมื่อว่าง': 'Notify me when free',
  'ปิดการแจ้งเตือน': 'Turn off the alert',
  'ดูบนแผนผัง': 'Show on the map',
  'เปิดแจ้งเตือนที่นั่งนี้แล้ว จะแจ้งเมื่อว่าง (ต้องเปิดเว็บ TeeWang ค้างไว้)': 'Alert is on for this seat. We will tell you when it is free (keep the TeeWang website open)',
  'ดูค่าจากเซนเซอร์': 'See sensor values',
  'เรดาร์ตรวจคน': 'Radar: person detected',
  'ระยะเซนเซอร์ถึงผิวโต๊ะ': 'Sensor distance to the desk',
  'ผิวโต๊ะเปล่า': 'Empty desk surface',
  'ข้อมูลล่าสุด': 'Latest data',
  'ไม่พบ': 'None',
  'พบคน': 'Person found',
  'นานกว่า 3 นาทีที่แล้ว': 'More than 3 minutes ago',
  'แจ้งว่าสถานะที่นั่งนี้ไม่ตรง': 'Report that this status is wrong',
  'แจ้งปัญหาสถานะที่นั่ง': 'Report a seat status problem',
  'รายละเอียดที่นั่ง': 'Seat details',
  'ที่นั่งนี้': 'This seat',
  'ยังไม่มีข้อมูลจากเซนเซอร์': 'No sensor data available',
  'ไม่สามารถรับข้อมูลจากเซนเซอร์ได้': 'Unable to retrieve sensor information',

  // notifications
  'แจ้งเตือนเมื่อมีที่นั่งว่าง': 'Alerts for free seats',
  'ตั้งค่าเพื่อรับการแจ้งเตือนเมื่อมีที่นั่งว่างตามเงื่อนไขที่ต้องการ': 'Set up alerts for free seats with the conditions you want',
  'ตั้งค่าการแจ้งเตือน': 'Alert settings',
  'แจ้งเมื่อมีที่นั่งว่างอย่างน้อย': 'Notify me when at least this many seats are free',
  'เปิดใช้งานการแจ้งเตือน': 'Turn on the alert',
  'แจ้งเตือนได้เฉพาะตอนเปิดเว็บ TeeWang ค้างไว้ ถ้าปิดเว็บ จะไม่มีการแจ้งเตือน': 'Alerts work only while the TeeWang website stays open. If you close it, there will be no alert.',
  'การแจ้งเตือนที่เปิดใช้งาน': 'Active alerts',
  'ยังไม่มีการแจ้งเตือนที่เปิดใช้งาน': 'No active alerts yet',
  'เปิดอยู่': 'On',
  'แจ้งเมื่อที่นั่งนี้ว่าง': 'Notify when this seat is free',
  'ที่นั่งนี้ไม่มีในระบบแล้ว กดยกเลิกได้เลย': 'This seat is no longer in the system. You can cancel it.',
  'ยกเลิก': 'Cancel',
  'ยกเลิกการแจ้งเตือนนี้': 'Cancel this alert',
  'อยากรอที่นั่งเฉพาะที่ เปิดที่นั่งนั้นแล้วกด "แจ้งเมื่อว่าง"': 'To wait for one specific seat, open that seat and tap "Notify me when free"',
  'ประวัติการแจ้งเตือน': 'Alert history',
  'ยังไม่มีประวัติการแจ้งเตือน': 'No alert history yet',
  'ล้างประวัติ': 'Clear history',
  'เปิดการแจ้งเตือนนี้ไว้แล้ว': 'This alert is already on',

  // report
  'กลับ': 'Back',
  'แจ้งปัญหาที่นั่ง': 'Report a seat problem',
  'บันทึกเรื่องแล้ว': 'Report saved',
  'ในหน้าตัวอย่างนี้ ข้อความยังไม่ถูกส่งไปที่ใด เมื่อระบบจริงพร้อม เรื่องที่แจ้งจะไปถึงผู้ดูแลห้องสมุด': 'In this sample page the message is not sent anywhere yet. When the real system is ready, your report will reach the library staff.',
  'กลับหน้าแรก': 'Back to home',
  'ที่นั่งที่มีปัญหา': 'Seat with a problem',
  'เกิดอะไรขึ้น': 'What happened?',
  'สถานะไม่ตรงกับความจริง': 'The status is wrong',
  'เช่น ที่นั่งว่างแต่ขึ้นว่ามีคนนั่ง': 'For example: the seat is free but shows occupied',
  'โหนดไม่ทำงาน': 'The node is not working',
  'ไฟดับ หรือขึ้นว่าไม่ทราบอยู่นาน': 'No power, or it shows unknown for a long time',
  'อุปกรณ์หลุดหรือเสียหาย': 'The device came loose or is damaged',
  'เซนเซอร์หลุด สายหลวม': 'A sensor fell off or a wire is loose',
  'เรื่องอื่น': 'Something else',
  'เล่าในช่องข้อความ': 'Tell us in the message box',
  'รายละเอียดเพิ่มเติม (ไม่บังคับ)': 'More details (optional)',
  'เช่น นั่งอยู่แต่ขึ้นว่าว่าง': 'For example: I am sitting here but it says free',
  'ส่งเรื่อง': 'Send report'
};

// ---------- List 2: texts that contain numbers or names ----------
// Each item is [pattern, English]. $1 $2 are the parts that were found in the Thai text.
// A function can be used instead of the English text when we need more work.
const STATUS_RE = '(ว่าง|มีผู้ใช้งาน|มีสิ่งของวางอยู่|ไม่ทราบสถานะ)';
const PATTERNS = [
  // "ว่าง 5" -> "Free 5"
  [new RegExp('^' + STATUS_RE + ' (\\d+)$'), function (m, a, n) { return capital(STATUS_EN[a]) + ' ' + n; }],
  [/^ว่าง (\d+) มีผู้ใช้งาน (\d+) มีสิ่งของวางอยู่ (\d+) ไม่ทราบสถานะ (\d+)$/, 'Free $1, occupied $2, items on the desk $3, unknown $4'],
  [/^ว่าง (\d+)\/(\d+)$/, 'Free $1/$2'],
  [/^ทั้งหมด (\d+) ที่นั่ง$/, '$1 seats in total'],
  [/^(\d+) ที่นั่ง$/, function (m, n) { return n + (n === '1' ? ' seat' : ' seats'); }],

  // seat, zone and desk names
  [/^โซน ([A-Z]) · ชั้น 1$/, 'Zone $1 · Floor 1'],
  [/^โซน ([A-Z])$/, 'Zone $1'],
  [/^โต๊ะ T(\d+) ที่นั่ง (\d+)$/, 'Desk T$1 seat $2'],
  [/^โต๊ะ T(\d+) · ที่นั่ง (\d+)$/, 'Desk T$1 · Seat $2'],
  [new RegExp('^โต๊ะ T(\\d+) ที่นั่ง (\\d+) ' + STATUS_RE + '$'), function (m, d, s, a) { return 'Desk T' + d + ' seat ' + s + ' ' + STATUS_EN[a]; }],
  [new RegExp('^ที่นั่ง (\\d+) ' + STATUS_RE + '$'), function (m, s, a) { return 'Seat ' + s + ' ' + STATUS_EN[a]; }],
  [/^ที่นั่งอื่นบนโต๊ะ T(\d+)$/, 'Other seats on desk T$1'],
  [/^ที่นั่งบนโต๊ะ T(\d+)$/, 'Seats at desk T$1'],
  [/^(F1-T\d+-S\d+) · ชั้น 1$/, '$1 · Floor 1'],
  [/^แผนผังโซน ([A-Z])$/, 'Map, Zone $1'],
  [/^ที่นั่งที่เลือก: (.+)$/, function (m, name) { return 'Selected seat: ' + translateText(name); }],
  [/^(F1-T\d+-S\d+) · ชั้น 1 · ข้อมูลตัวอย่าง$/, '$1 · Floor 1 · Sample data'],
  [/^(F1-T\d+-S\d+) · ชั้น 1 · ข้อมูลจริงจากโหนด$/, '$1 · Floor 1 · Live data from the node'],

  // times
  [/^(\d+) วินาทีที่แล้ว$/, '$1 seconds ago'],
  [/^(\d+) นาทีที่แล้ว$/, '$1 minutes ago'],
  [/^ยังไม่ได้อ่าน (\d+)$/, '$1 unread'],

  // seat page: items only
  [/^ไม่มีผู้ใช้งานกลับมา (\d+) นาทีแล้ว อีก (-?\d+) นาทีระบบจะปล่อยเป็นที่นั่งว่าง$/, 'Nobody has come back for $1 min. In $2 min the seat will be released as free'],
  [/^ไม่มีผู้ใช้งานกลับมา (\d+) จาก (\d+) นาที$/, 'Nobody came back for $1 of $2 minutes'],

  // home
  [/^กำลังแสดงข้อมูลล่าสุดเมื่อ (\S+) สถานะที่เห็นอาจไม่ตรงความจริง หน้านี้จะลองใหม่เองเมื่อต่อเน็ตได้$/, 'Showing the latest data from $1. What you see may be wrong. This page will try again by itself when the internet is back.'],

  // alerts and toast messages (also kept in the history)
  [/^โต๊ะ T(\d+) ที่นั่ง (\d+) ว่างแล้ว$/, 'Desk T$1 seat $2 is free now'],
  [/^โซน ([A-Z]) มีที่ว่าง (\d+) ที่นั่งแล้ว$/, 'Zone $1 now has $2 free seats'],
  [/^โต๊ะ T(\d+) ที่นั่ง (\d+) ไม่ส่งข้อมูล โหนดอาจหลุดการเชื่อมต่อ$/, 'Desk T$1 seat $2 sends no data. Its node may have lost the connection'],
  [/^แจ้งเมื่อว่างอย่างน้อย (\d+) ที่นั่ง$/, 'Notify when at least $1 seats are free'],
  [/^ตอนนี้โซน ([A-Z]) ว่างถึง (\d+) ที่แล้ว ดูแผนผังได้เลย$/, 'Zone $1 already has $2 free seats. Check the map.'],
  [/^เปิดการแจ้งเตือนโซน ([A-Z]) แล้ว$/, 'Alert turned on for Zone $1']
];

// Turns one piece of Thai text into English (or returns it unchanged if it is unknown)
function translateText(text) {
  const core = text.trim();
  if (core === '' || !/[\u0E00-\u0E7F]/.test(core)) {
    return text;                       // nothing Thai in it
  }
  const start = text.slice(0, text.indexOf(core));
  const end = text.slice(text.indexOf(core) + core.length);

  let result = core;
  if (EXACT[core] !== undefined) {
    result = EXACT[core];
  } else {
    for (let i = 0; i < PATTERNS.length; i++) {
      if (PATTERNS[i][0].test(core)) {
        result = core.replace(PATTERNS[i][0], PATTERNS[i][1]);
        break;
      }
    }
  }
  return start + result + end;
}

// The attributes that people can read or hear
const TEXT_ATTRIBUTES = ['aria-label', 'placeholder', 'title', 'label'];

// Translates all text and attributes inside one part of the page
function translateTree(root) {
  if (lang !== 'en') {
    return;
  }
  if (root.nodeType === Node.TEXT_NODE) {
    const changed = translateText(root.nodeValue);
    if (changed !== root.nodeValue) {
      root.nodeValue = changed;
    }
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE || root.closest('[data-keep-lang]')) {
    return;
  }

  // text pieces
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  while (node) {
    if (!node.parentElement.closest('script,style,[data-keep-lang]')) {
      const changed = translateText(node.nodeValue);
      if (changed !== node.nodeValue) {
        node.nodeValue = changed;
      }
    }
    node = walker.nextNode();
  }

  // attributes (the element itself and everything inside)
  const all = root.querySelectorAll('*');
  const elements = [root].concat(Array.prototype.slice.call(all));
  for (let i = 0; i < elements.length; i++) {
    const el = elements[i];
    if (el.closest('[data-keep-lang]')) {
      continue;
    }
    for (let j = 0; j < TEXT_ATTRIBUTES.length; j++) {
      const value = el.getAttribute(TEXT_ATTRIBUTES[j]);
      if (value) {
        const changed = translateText(value);
        if (changed !== value) {
          el.setAttribute(TEXT_ATTRIBUTES[j], changed);
        }
      }
    }
  }
}

// Page title
function translateTitle() {
  if (lang === 'en') {
    document.title = translateText(THAI_TITLE);
  } else {
    document.title = THAI_TITLE;
  }
  document.documentElement.lang = lang;
}

// Whenever the page puts new content in place, translate it
const watcher = new MutationObserver(function (changes) {
  if (lang !== 'en') {
    return;
  }
  for (let i = 0; i < changes.length; i++) {
    const added = changes[i].addedNodes;
    for (let j = 0; j < added.length; j++) {
      translateTree(added[j]);
    }
    if (changes[i].type === 'characterData') {
      translateTree(changes[i].target);
    }
  }
});
watcher.observe(document.body, { childList: true, subtree: true, characterData: true });
translateTitle();

// The globe button: switch the language and draw the page again
document.addEventListener('click', function (event) {
  const button = event.target.closest('[data-act="lang"]');
  if (!button) {
    return;
  }
  if (lang === 'th') {
    lang = 'en';
  } else {
    lang = 'th';
  }
  writeData(LANG_KEY, lang);
  translateTitle();
  document.getElementById('toast').innerHTML = '';
  drawHeader();
  render();
  translateTree(document.body);
});
