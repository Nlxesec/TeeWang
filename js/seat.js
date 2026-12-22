// =====================================================
// seat.js — details of one seat (address: seat.html?id=F1-T4-S1)
// =====================================================

const seatId = getParam('id');

// Draws the whole page from the current data
function render() {
  const x = find(seatId);

  // The id in the address is not a real seat
  if (!x) {
    showView('<a class="back" href="map.html">' + svg(ICON.back, 18) + 'กลับไปแผนผัง</a>' +
      '<div class="card empty"><b>ไม่พบที่นั่งนี้</b><a class="btn sm" href="map.html">ดูแผนผัง</a></div>');
    return;
  }

  const e = eff(x);

  // Is there already a "notify me" alert for this seat?
  let watching = false;
  for (let i = 0; i < watches.length; i++) {
    if (watches[i].t === 'seat' && watches[i].id === x.id) {
      watching = true;
    }
  }

  // What the status means, in words
  const explain = {
    free: 'ที่นั่งนี้ว่าง นั่งได้เลย',
    person: 'ตรวจพบผู้ใช้งานที่ที่นั่งนี้',
    items: 'ไม่พบผู้ใช้งาน แต่มีสิ่งของวางอยู่บนโต๊ะ',
    unk: 'ที่นั่งนี้ไม่ส่งข้อมูลเกิน 90 วินาที จึงยังบอกสถานะไม่ได้ ลองไปดูที่โต๊ะ หรือเลือกที่นั่งอื่น'
  };

  let h = '<header class="phead"><a class="back" href="map.html?zone=' + x.zone + '">' + svg(ICON.back, 18) + 'แผนผังโซน ' + x.zone + '</a>' +
    '<h1>รายละเอียดที่นั่ง</h1></header>';

  // Seat info: status, name, what it means, and zone / desk / seat in three columns
  h = h + '<section class="panel sinfo" aria-label="' + seatName(x) + '">' +
    '<div class="sinfo-top"><span class="pill ' + e + '">' + NAME[e] + '</span>' +
    '<span class="mono">' + x.id + ' · ชั้น 1</span></div>' +
    '<h2>' + seatName(x) + '</h2>' +
    '<p class="small">' + explain[e] + '</p>';

  // Items only: how long nobody came back
  if (e === 'items') {
    const left = RELEASE_MIN - x.mins;
    h = h + '<div class="meter" role="img" aria-label="ไม่มีผู้ใช้งานกลับมา ' + x.mins + ' จาก ' + RELEASE_MIN + ' นาที">' +
      '<i style="width:' + (x.mins / RELEASE_MIN * 100) + '%"></i></div>' +
      '<p class="small muted">ไม่มีผู้ใช้งานกลับมา ' + x.mins + ' นาทีแล้ว อีก ' + left + ' นาทีระบบจะปล่อยเป็นที่นั่งว่าง</p>';
  }

  h = h + '<div class="facts">' +
      '<div><small>โซน</small><b>' + x.zone + '</b></div>' +
      '<div><small>โต๊ะ</small><b>T' + x.desk + '</b></div>' +
      '<div><small>ที่นั่ง</small><b>' + x.seat + '</b></div>' +
    '</div></section>';

  // Table layout: every seat of this desk in two rows with the table between them.
  // The seat you are looking at has a teal ring; the others open their own details.
  const deskSeats = [];
  for (let i = 0; i < seats.length; i++) {
    if (seats[i].desk === x.desk) {
      deskSeats.push(seats[i]);
    }
  }
  const half = deskSeats.length / 2;
  let firstRow = '';
  let secondRow = '';
  for (let i = 0; i < deskSeats.length; i++) {
    const s = deskSeats[i];
    const se = eff(s);
    let label = s.seat;
    if (se === 'unk') {
      label = '?';
    }
    let cell = '';
    if (s.id === x.id) {
      cell = '<span class="seat ' + se + ' here" aria-current="true" aria-label="ที่นั่ง ' + s.seat + ' ' + NAME[se] + '">' + label + '</span>';
    } else {
      cell = '<a class="seat ' + se + '" href="seat.html?id=' + s.id + '" data-fk="o-' + s.id + '" ' +
        'aria-label="ที่นั่ง ' + s.seat + ' ' + NAME[se] + '">' + label + '</a>';
    }
    if (i < half) {
      firstRow = firstRow + cell;
    } else {
      secondRow = secondRow + cell;
    }
  }
  let miniLegend = '';
  const keys = ['free', 'person', 'items', 'unk'];
  for (let i = 0; i < keys.length; i++) {
    miniLegend = miniLegend + '<span><i class="sw ' + keys[i] + '"></i>' + NAME[keys[i]] + '</span>';
  }
  miniLegend = miniLegend + '<span><i class="sw here"></i>ที่นั่งนี้</span>';

  h = h + '<section class="panel layout"><h3>ที่นั่งบนโต๊ะ T' + x.desk + '</h3>' +
    '<div class="srow" style="--c:' + half + '">' + firstRow + '</div>' +
    '<div class="tbl"><b>T' + x.desk + '</b></div>' +
    '<div class="srow" style="--c:' + half + '">' + secondRow + '</div>' +
    '<div class="legend mini" aria-label="คำอธิบายสี">' + miniLegend + '</div></section>';

  // Buttons: "notify me when free" (not for a free seat) and "show on the map" (outline)
  let btnClass = 'btns';
  if (e === 'free') {
    btnClass = 'btns one';
  }
  h = h + '<div class="' + btnClass + '">';
  if (e !== 'free') {
    if (watching) {
      // The alert is on: the button turns it off and looks "on"
      h = h + '<button type="button" class="btn on" data-act="unwatch-seat" aria-pressed="true">' + svg(ICON.bellOff, 18) + 'ปิดการแจ้งเตือน</button>';
    } else {
      h = h + '<button type="button" class="btn" data-act="watch-seat" aria-pressed="false">' + svg(ICON.alerts, 18) + 'แจ้งเมื่อว่าง</button>';
    }
  }
  h = h + '<a class="btn alt" href="map.html?seat=' + x.id + '">' + svg(ICON.pin, 18) + 'ดูบนแผนผัง</a></div>';

  if (watching) {
    h = h + '<p class="wnote">' + svg(ICON.ok, 18) + '<span>เปิดแจ้งเตือนที่นั่งนี้แล้ว จะแจ้งเมื่อว่าง (ต้องเปิดเว็บ TeeWang ค้างไว้)</span></p>';
  }

  // Sensor values (closed by default). Only values that a real node really sent are shown.
  // Sample data has no sensor, so we say so instead of making numbers up.
  let sensorRows = '';
  if (!x.real) {
    sensorRows = '<p class="none">ยังไม่มีข้อมูลจากเซนเซอร์</p>';
  } else if (e === 'unk') {
    sensorRows = '<p class="none">ไม่สามารถรับข้อมูลจากเซนเซอร์ได้</p>';
    if (!x.off) {
      sensorRows = sensorRows + '<div class="rows"><div class="row"><span>ข้อมูลล่าสุด</span><span>' + ago(x) + '</span></div></div>';
    }
  } else {
    let radar = 'ไม่พบ';
    if (x.radar) {
      radar = 'พบคน';
    }
    sensorRows = '<div class="rows"><div class="row"><span>เรดาร์ตรวจคน</span><span class="mono">' + radar + '</span></div>';
    // The distance rows are shown only when the node sent a ToF value (a radar-only node has none)
    if (x.tof > 0) {
      sensorRows = sensorRows + '<div class="row"><span>ระยะเซนเซอร์ถึงผิวโต๊ะ</span><span class="mono">' + x.tof + ' mm</span></div>' +
        '<div class="row"><span>ผิวโต๊ะเปล่า</span><span class="mono">' + EMPTY_MM + ' mm</span></div>';
    }
    sensorRows = sensorRows + '<div class="row"><span>ข้อมูลล่าสุด</span><span>' + ago(x) + '</span></div></div>';
  }
  h = h + '<details class="sensor"><summary><span>ดูค่าจากเซนเซอร์</span>' + svg(ICON.down, 18) + '</summary>' + sensorRows + '</details>';

  // Report a wrong status: a small link with an icon
  h = h + '<a class="reportlink" href="report.html?id=' + x.id + '">' + svg(ICON.warn, 16) + 'แจ้งปัญหาสถานะที่นั่ง</a>';

  showView(h);
}

// Buttons: notify me when this seat is free
document.addEventListener('click', function (event) {
  const button = event.target.closest('[data-act]');
  if (!button) {
    return;
  }
  const act = button.dataset.act;

  if (act === 'watch-seat') {
    watches.push({ t: 'seat', id: seatId });
    persist();
    render();
  } else if (act === 'unwatch-seat') {
    const keep = [];
    for (let i = 0; i < watches.length; i++) {
      if (!(watches[i].t === 'seat' && watches[i].id === seatId)) {
        keep.push(watches[i]);
      }
    }
    watches = keep;
    persist();
    render();
  }
});

render();
startTimer();
