// =====================================================
// home.js — the home page
// =====================================================

// One free seat: name and zone (opens the seat details) + a button that opens its place on the map
function freeRow(seat) {
  return '<div class="frow">' +
    '<a class="t" href="seat.html?id=' + seat.id + '" data-fk="r-' + seat.id + '">' +
      '<b>' + seatName(seat).replace(' ที่นั่ง', ' · ที่นั่ง') + '</b>' +
      '<span class="muted xs">' + seatSub(seat) + '</span>' +
    '</a>' +
    '<a class="btn xs" href="map.html?seat=' + seat.id + '">' + svg(ICON.pin, 14) + 'ดูตำแหน่ง</a>' +
  '</div>';
}

function render() {
  const c = count(seats);
  const total = seats.length;
  let h = '';

  // Page heading: a light first line and a bold second line
  h = h + '<div><h1><span class="lite">เช็กที่นั่งว่าง</span><br>ก่อนเดินไป</h1>' +
    '<p class="small muted" style="margin-top:6px">ห้องสมุด ชั้น 1</p></div>';

  // Summary card: free seats and last update side by side, then the status bar and legend
  let bigClass = 'big';
  if (c.free === 0) {
    bigClass = 'big none';
  }
  let timeLabel = 'อัปเดตล่าสุด';
  if (netDown()) {
    timeLabel = 'ข้อมูลเมื่อ';
  }
  h = h + '<section class="card sum" aria-label="สรุปที่นั่งว่าง">' +
    '<div class="kv">' +
      '<div><small>ที่นั่งว่าง</small><b class="' + bigClass + '">' + c.free + '</b><span class="muted"> / ' + total + '</span></div>' +
      '<div><small>' + timeLabel + '</small><b class="mono">' + clock(lastSync) + '</b></div>' +
    '</div>' +
    statusBar(seats) + legend(seats) +
  '</section>';

  // Free seats: the first free seat of each zone
  let picks = '';
  let pickCount = 0;
  for (const zone in ZONES) {
    const list = inZone(zone);
    for (let i = 0; i < list.length; i++) {
      if (eff(list[i]) === 'free') {
        picks = picks + freeRow(list[i]);
        pickCount = pickCount + 1;
        break;   // only one seat per zone
      }
    }
  }
  h = h + '<section class="sec" aria-labelledby="pick-h"><h2 id="pick-h">ที่นั่งว่าง</h2>';
  if (pickCount > 0) {
    h = h + '<div class="list">' + picks + '</div>';
  } else {
    h = h + '<p class="muted small">ตอนนี้ไม่มีที่นั่งว่าง ตั้ง <a href="notifications.html">แจ้งเตือน</a> ไว้ แล้วระบบจะบอกเมื่อมีที่ว่าง</p>';
  }
  h = h + '</section>';

  // Browse by zone: one row per zone
  h = h + '<section class="sec" aria-labelledby="zone-h"><h2 id="zone-h">ดูที่นั่งตามโซน</h2><div class="list">';
  for (const zone in ZONES) {
    const list = inZone(zone);
    h = h + '<a class="rowlink" href="map.html?zone=' + zone + '" data-fk="z-' + zone + '">' +
      '<span class="t"><b>โซน ' + zone + '</b><span class="muted xs">ทั้งหมด ' + list.length + ' ที่นั่ง</span></span>' +
      '<span class="zfree"><b>' + count(list).free + '</b><small>ว่าง</small></span>' +
      svg(ICON.next, 18) + '</a>';
  }
  h = h + '</div></section>';

  showView(h);
}

render();
startTimer();
