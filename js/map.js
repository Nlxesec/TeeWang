// =====================================================
// map.js — the seat map page
// Addresses: map.html?zone=B  (open a zone)
//            map.html?seat=F1-T4-S1  (open the zone of that seat and mark the seat)
// =====================================================

// A seat to mark on the map (from the "ดูตำแหน่ง" button), if the address has a real one
let markedId = getParam('seat');
const markedSeat = find(markedId);
if (!markedSeat) {
  markedId = null;
}

// Which zone is shown: the zone of the marked seat, else the zone in the address, else A
let zone = getParam('zone');
if (markedSeat) {
  zone = markedSeat.zone;
}
if (!ZONES[zone]) {
  zone = 'A';
}

// "Show free seats only": fade every seat that is not free
let onlyFree = false;

// The marked seat is scrolled into view only once (not at every refresh)
let scrolled = false;

// One seat button: number, or "?" when the status is unknown
function seatCell(x) {
  const e = eff(x);
  let label = x.seat;
  if (e === 'unk') {
    label = '?';
  }
  let marked = '';
  if (x.id === markedId) {
    marked = ' cur';
  }
  return '<a class="seat ' + e + marked + '" href="seat.html?id=' + x.id + '" data-fk="' + x.id + '" ' +
    'aria-label="' + seatName(x) + ' ' + NAME[e] + '">' + label + '</a>';
}

// One desk: two rows of seats with the table bar (T7) between them
function drawDesk(desk, zoneSeats) {
  const deskSeats = [];
  for (let i = 0; i < zoneSeats.length; i++) {
    if (zoneSeats[i].desk === desk) {
      deskSeats.push(zoneSeats[i]);
    }
  }

  // The desk that holds the marked seat gets a ring, so it is easy to find
  let deskClass = 'desk';
  for (let i = 0; i < deskSeats.length; i++) {
    if (deskSeats[i].id === markedId) {
      deskClass = 'desk cur';
    }
  }

  const half = deskSeats.length / 2;
  let firstRow = '';
  let secondRow = '';
  for (let i = 0; i < deskSeats.length; i++) {
    if (i < half) {
      firstRow = firstRow + seatCell(deskSeats[i]);
    } else {
      secondRow = secondRow + seatCell(deskSeats[i]);
    }
  }

  // Two rows of seats with a grey "table" bar between them
  return '<div class="' + deskClass + '">' +
    '<div class="srow" style="--c:' + half + '">' + firstRow + '</div>' +
    '<div class="tbl"><b>T' + desk + '</b></div>' +
    '<div class="srow" style="--c:' + half + '">' + secondRow + '</div>' +
  '</div>';
}

function render() {
  const zoneSeats = inZone(zone);
  let h = '<h1>แผนผังที่นั่ง</h1>';

  // Zone tabs (pills): the open zone is filled
  h = h + '<div class="pills" aria-label="เลือกโซน">';
  for (const z in ZONES) {
    let current = '';
    if (z === zone) {
      current = ' aria-current="page"';
    }
    h = h + '<a href="map.html?zone=' + z + '" data-fk="s-' + z + '"' + current + '>' +
      '<b>โซน ' + z + '</b></a>';
  }
  h = h + '</div>';

  // Legend: the four statuses, without counts
  h = h + legend();

  // Switch: show free seats only
  h = h + '<button type="button" class="switch" role="switch" data-fk="sw" data-act="only-free" aria-checked="' + onlyFree + '">' +
    '<span>แสดงเฉพาะที่นั่งว่าง</span><i class="track"></i></button>';

  // The seat that was opened from "ดูตำแหน่ง", and the one hint of this page
  if (markedSeat) {
    h = h + '<p class="small mark">' + svg(ICON.pin, 16) + 'ที่นั่งที่เลือก: ' + seatName(markedSeat) + '</p>';
  }
  h = h + '<p class="muted xs hint">' + svg(ICON.info, 16) + 'แตะที่นั่งเพื่อดูรายละเอียด</p>';

  // Desks of this zone
  let dimClass = '';
  if (onlyFree) {
    dimClass = ' dim';
  }
  h = h + '<div class="desks' + dimClass + '">';
  const desks = ZONES[zone].desks;
  for (let i = 0; i < desks.length; i++) {
    h = h + drawDesk(desks[i], zoneSeats);
  }
  h = h + '</div>';

  showView(h);

  // Bring the marked seat to the middle of the screen (first time only)
  if (markedId && !scrolled) {
    const el = document.querySelector('.seat.cur');
    if (el) {
      scrolled = true;
      el.scrollIntoView({ block: 'center' });
    }
  }
}

// The "show free seats only" switch
document.addEventListener('click', function (event) {
  const button = event.target.closest('[data-act="only-free"]');
  if (button) {
    onlyFree = !onlyFree;
    render();
  }
});

render();
startTimer();
