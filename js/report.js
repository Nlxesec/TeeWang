// =====================================================
// report.js — report a problem
// (in this demo the report is only saved in this browser)
// =====================================================

const reportSeat = getParam('id');   // set when we come from a seat page
let reportDone = null;               // the report number after sending

// The problems the visitor can choose: [value, title, example]
const ISSUES = [
  ['wrong', 'สถานะไม่ตรงกับความจริง', 'เช่น ที่นั่งว่างแต่ขึ้นว่ามีคนนั่ง'],
  ['dead', 'โหนดไม่ทำงาน', 'ไฟดับ หรือขึ้นว่าไม่ทราบอยู่นาน'],
  ['broken', 'อุปกรณ์หลุดหรือเสียหาย', 'เซนเซอร์หลุด สายหลวม'],
  ['other', 'เรื่องอื่น', 'เล่าในช่องข้อความ']
];

function render() {
  // The "back" link goes to the seat we came from, or to the home page
  let backHref = 'index.html';
  if (reportSeat) {
    backHref = 'seat.html?id=' + reportSeat;
  }
  let h = '<a class="back" href="' + backHref + '">' + svg(ICON.back, 18) + 'กลับ</a><h1>แจ้งปัญหาที่นั่ง</h1>';

  // After sending: thank-you box
  if (reportDone) {
    h = h + '<div class="card empty"><b>บันทึกเรื่องแล้ว</b><p class="mono">' + reportDone + '</p>' +
      '<p class="muted small">ในหน้าตัวอย่างนี้ ข้อความยังไม่ถูกส่งไปที่ใด เมื่อระบบจริงพร้อม เรื่องที่แจ้งจะไปถึงผู้ดูแลห้องสมุด</p>' +
      '<a class="btn sm" href="index.html">กลับหน้าแรก</a></div>';
    showView(h);
    return;
  }

  // Seat list grouped by zone (the seat from the address is pre-selected)
  let selectedId = seats[0].id;
  if (reportSeat && find(reportSeat)) {
    selectedId = reportSeat;
  }
  let seatOptions = '';
  for (const z in ZONES) {
    seatOptions = seatOptions + '<optgroup label="โซน ' + z + '">';
    const list = inZone(z);
    for (let i = 0; i < list.length; i++) {
      let selected = '';
      if (list[i].id === selectedId) {
        selected = ' selected';
      }
      seatOptions = seatOptions + '<option value="' + list[i].id + '"' + selected + '>' + seatName(list[i]) + '</option>';
    }
    seatOptions = seatOptions + '</optgroup>';
  }

  // Radio buttons: what happened
  let radios = '';
  for (let i = 0; i < ISSUES.length; i++) {
    let checked = '';
    if (i === 0) {
      checked = ' checked';
    }
    radios = radios + '<label class="opt" for="ri' + i + '"><input type="radio" name="issue" id="ri' + i + '" value="' + ISSUES[i][0] + '"' + checked + '>' +
      '<span><b style="font-weight:600">' + ISSUES[i][1] + '</b><br><span class="muted xs">' + ISSUES[i][2] + '</span></span></label>';
  }

  h = h + '<form class="sec" id="rform">' +
    '<div class="field"><label for="rseat">ที่นั่งที่มีปัญหา</label><select id="rseat">' + seatOptions + '</select></div>' +
    '<fieldset class="radios"><legend>เกิดอะไรขึ้น</legend>' + radios + '</fieldset>' +
    '<div class="field"><label for="rnote">รายละเอียดเพิ่มเติม (ไม่บังคับ)</label><textarea id="rnote" placeholder="เช่น นั่งอยู่แต่ขึ้นว่าว่าง"></textarea></div>' +
    '<button type="submit" class="btn">ส่งเรื่อง</button></form>';

  showView(h);
}

// Only the banner is refreshed every 5 seconds (so the form keeps what you typed)
function refresh() {
  drawBanner();
}

// Sending the form: save the report in this browser and show a report number
document.addEventListener('submit', function (event) {
  event.preventDefault();   // do not reload the page
  if (event.target.id !== 'rform') {
    return;
  }

  const reports = readData(REPORT_KEY, []);
  reports.push({
    seat: document.getElementById('rseat').value,
    issue: document.querySelector('input[name="issue"]:checked').value,
    note: document.getElementById('rnote').value,
    time: Date.now()
  });
  writeData(REPORT_KEY, reports);

  reportDone = 'RPT-' + (1000 + Math.floor(Math.random() * 9000));
  render();
  window.scrollTo(0, 0);
});

render();
startTimer();
