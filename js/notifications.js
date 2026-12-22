// =====================================================
// notifications.js — set up alerts, see the active alerts and the history
// An alert works only while a TeeWang page stays open in the browser
// (there is no push message for a closed website yet).
// =====================================================

// The list of alerts that are turned on
function watchListHtml() {
  if (watches.length === 0) {
    return '<p class="muted small">ยังไม่มีการแจ้งเตือนที่เปิดใช้งาน</p>';
  }

  let html = '<div class="card list">';
  for (let i = 0; i < watches.length; i++) {
    const w = watches[i];
    let text = '';

    if (w.t === 'seat') {
      const x = find(w.id);
      if (x) {
        text = '<b>' + seatName(x) + '</b><span class="muted xs">แจ้งเมื่อที่นั่งนี้ว่าง</span>';
      } else {
        // The seat is not on the map any more (for example after the number of seats was reduced)
        text = '<b>' + w.id + '</b><span class="muted xs">ที่นั่งนี้ไม่มีในระบบแล้ว กดยกเลิกได้เลย</span>';
      }
    } else {
      text = '<b>โซน ' + w.z + '</b><span class="muted xs">แจ้งเมื่อว่างอย่างน้อย ' + w.n + ' ที่นั่ง</span>';
    }

    html = html + '<div class="rowwrap"><div class="rowlink"><span class="t">' + text + '</span>' +
      '<span class="pill free">เปิดอยู่</span></div>' +
      '<button type="button" class="btn alt sm" data-act="rm-watch" data-i="' + i + '" aria-label="ยกเลิกการแจ้งเตือนนี้">ยกเลิก</button></div>';
  }
  return html + '</div>';
}

// The alert history (newest first)
function logHtml() {
  if (logs.length === 0) {
    return '<p class="muted small">ยังไม่มีประวัติการแจ้งเตือน</p>';
  }

  let html = '<ul class="log card">';
  for (let i = 0; i < logs.length; i++) {
    html = html + '<li><time>' + clock(logs[i].t).slice(0, 5) + '</time><span>' + logs[i].m + '</span></li>';
  }
  return html + '</ul>';
}

// Zone choice: one row of connected segments (a radio group, so the keyboard still works)
function segmentHtml(name, legendText, choices) {
  let html = '<fieldset class="field"><legend>' + legendText + '</legend><div class="segctl">';
  for (let i = 0; i < choices.length; i++) {
    let checked = '';
    if (choices[i].on) {
      checked = ' checked';
    }
    html = html + '<label><input type="radio" name="' + name + '" value="' + choices[i].value + '"' + checked + '>' +
      '<span>' + choices[i].text + '</span></label>';
  }
  return html + '</div></fieldset>';
}

// Number of seats: a dropdown
function selectHtml(id, labelText, choices) {
  let html = '<div class="field"><label for="' + id + '">' + labelText + '</label><select id="' + id + '" name="' + id + '">';
  for (let i = 0; i < choices.length; i++) {
    let selected = '';
    if (choices[i].on) {
      selected = ' selected';
    }
    html = html + '<option value="' + choices[i].value + '"' + selected + '>' + choices[i].text + '</option>';
  }
  return html + '</select></div>';
}

// Draws the whole page
function render() {
  let h = '<div><h1>แจ้งเตือนเมื่อมีที่นั่งว่าง</h1>' +
    '<p class="small muted" style="margin-top:6px">ตั้งค่าเพื่อรับการแจ้งเตือนเมื่อมีที่นั่งว่างตามเงื่อนไขที่ต้องการ</p></div>';

  // The form: zone, minimum free seats, button
  const zoneChoices = [];
  for (const z in ZONES) {
    zoneChoices.push({ value: z, text: 'โซน ' + z, on: zoneChoices.length === 0 });
  }
  const numberChoices = [];
  for (let n = 1; n <= 4; n++) {
    numberChoices.push({ value: n, text: n + ' ที่นั่ง', on: n === 2 });
  }
  h = h + '<form class="card form" id="zform"><h2>ตั้งค่าการแจ้งเตือน</h2>' +
    segmentHtml('wz', 'โซน', zoneChoices) +
    selectHtml('wn', 'แจ้งเมื่อมีที่นั่งว่างอย่างน้อย', numberChoices) +
    '<button type="submit" class="btn block">เปิดใช้งานการแจ้งเตือน</button>' +
    '<p class="muted xs">แจ้งเตือนได้เฉพาะตอนเปิดเว็บ TeeWang ค้างไว้ ถ้าปิดเว็บ จะไม่มีการแจ้งเตือน</p></form>';

  // Active alerts and history
  h = h + '<section class="sec"><h2>การแจ้งเตือนที่เปิดใช้งาน</h2><div id="watchlist">' + watchListHtml() + '</div>' +
    '<p class="muted xs">อยากรอที่นั่งเฉพาะที่ เปิดที่นั่งนั้นแล้วกด "แจ้งเมื่อว่าง"</p></section>';

  let clearButton = '';
  if (logs.length > 0) {
    clearButton = '<button type="button" class="linkbtn" data-act="clear-log">ล้างประวัติ</button>';
  }
  h = h + '<section class="sec"><div class="head"><h2>ประวัติการแจ้งเตือน</h2>' + clearButton + '</div>' +
    '<div id="loglist">' + logHtml() + '</div></section>';

  showView(h);
}

// Every 5 seconds only the two lists are redrawn (so the form keeps what you chose)
function refresh() {
  document.getElementById('watchlist').innerHTML = watchListHtml();
  document.getElementById('loglist').innerHTML = logHtml();
  drawBanner();
}

// Buttons: cancel one alert, clear the history
document.addEventListener('click', function (event) {
  const button = event.target.closest('[data-act]');
  if (!button) {
    return;
  }

  if (button.dataset.act === 'rm-watch') {
    watches.splice(Number(button.dataset.i), 1);
    persist();
    document.getElementById('watchlist').innerHTML = watchListHtml();
  } else if (button.dataset.act === 'clear-log') {
    logs = [];
    persist();
    render();
  }
});

// The form: turn on a zone alert
document.addEventListener('submit', function (event) {
  event.preventDefault();   // do not reload the page
  if (event.target.id !== 'zform') {
    return;
  }

  const z = document.querySelector('input[name="wz"]:checked').value;
  const n = Number(document.getElementById('wn').value);

  // The same alert is already on: do not add it twice
  for (let i = 0; i < watches.length; i++) {
    if (watches[i].t === 'zone' && watches[i].z === z && watches[i].n === n) {
      showToast('เปิดการแจ้งเตือนนี้ไว้แล้ว');
      return;
    }
  }

  const alreadyEnough = count(inZone(z)).free >= n;

  // If the zone already has enough free seats, the alert is marked as "told" already
  watches.push({ t: 'zone', z: z, n: n, fired: alreadyEnough });
  persist();
  document.getElementById('watchlist').innerHTML = watchListHtml();

  if (alreadyEnough) {
    showToast('ตอนนี้โซน ' + z + ' ว่างถึง ' + n + ' ที่แล้ว ดูแผนผังได้เลย', 'map.html?zone=' + z);
  } else {
    showToast('เปิดการแจ้งเตือนโซน ' + z + ' แล้ว');
  }
});

render();
startTimer();
