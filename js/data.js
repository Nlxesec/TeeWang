// =====================================================
// data.js — seat data shared by every page
// (random sample data for now; later this file is the only one
//  that changes when we connect to Firebase)
// =====================================================

// The address of your Firebase Realtime Database, for example
// 'https://teewang-12345-default-rtdb.asia-southeast1.firebasedatabase.app'
// Leave it empty ('') to use only the random sample data.
const FIREBASE_URL = '';

// Zones and the desks that belong to each zone.
// Every desk has 4 seats, so 8 desks = 32 seats in total.
// To change the number of seats, add or remove desk numbers in this list.
const ZONES = {
  A: { desks: [1, 4, 7] },
  B: { desks: [2, 5, 8] },
  C: { desks: [3, 6] }
};
const SEATS_PER_DESK = 4;

const OFFLINE_AFTER = 90000;   // node silent for more than 90 s -> show "unknown"
const RELEASE_MIN = 20;        // items only for 20 min -> release the seat as free
const EMPTY_MM = 300;          // distance from the sensor to an empty desk (mm)
const FETCH_TIMEOUT = 4000;    // give up waiting for Firebase after 4 s
const MIN_TOF = 20;            // a ToF value outside this range is a sensor error (mm)
const MAX_TOF = 4000;

// Seats whose node is "dead" in this demo (they always show "unknown")
const OFFLINE_IDS = ['F1-T2-S3'];

// Keys used to keep data while you move between pages (cleared when the tab is closed)
const DATA_KEY = 'teewang_data';
const DEMO_KEY = 'teewang_demo_down';

// Thai label of each status (free / person / items / unk)
const NAME = {
  free: 'ว่าง',
  person: 'มีผู้ใช้งาน',
  items: 'มีสิ่งของวางอยู่',
  unk: 'ไม่ทราบสถานะ'
};

let seats = [];
let lastSync = Date.now();   // when the data was last updated
let demoDown = false;        // "simulate offline" switch on the home page
let realDown = false;        // the browser really has no internet
let fetchFailed = false;     // the last request to Firebase failed
let isLoading = false;       // a request to Firebase is running right now

// Sets the sensor distance of a seat (items on the desk = shorter distance)
function setTof(seat) {
  if (seat.state === 'items') {
    seat.tof = 150 + ((seat.desk * 7 + seat.seat * 13) % 70);
  } else {
    seat.tof = EMPTY_MM - ((seat.desk + seat.seat) % 4);
  }
}

// Creates all the seats with random statuses
function makeSeats() {
  const list = [];
  const now = Date.now();

  for (const zone in ZONES) {
    const desks = ZONES[zone].desks;
    for (let i = 0; i < desks.length; i++) {
      const desk = desks[i];

      for (let n = 1; n <= SEATS_PER_DESK; n++) {
        const id = 'F1-T' + desk + '-S' + n;
        const r = Math.random();

        let state = 'items';
        if (r < 0.42) {
          state = 'empty';
        } else if (r < 0.8) {
          state = 'person';
        }

        let mins = 0;
        if (state === 'items') {
          mins = 2 + Math.floor(Math.random() * 14);
        }

        // One fixed example so the "items only" page can always be tried
        if (id === 'F1-T3-S1') {
          state = 'items';
          mins = 12;
        }

        const off = OFFLINE_IDS.includes(id);
        let updated = now;
        if (off) {
          updated = now - 200000;
        }

        const seat = { id: id, zone: zone, desk: desk, seat: n, state: state, mins: mins, updated: updated, off: off, tof: 0, real: false, radar: false, serverUpdated: 0 };
        setTof(seat);
        list.push(seat);
      }
    }
  }
  return list;
}

// Takes the seats saved by the previous page (if they are fresh), or makes new ones
function loadSeats() {
  try {
    const raw = sessionStorage.getItem(DATA_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      if (Date.now() - data.lastSync < 60000) {
        lastSync = data.lastSync;
        return data.seats;
      }
    }
  } catch (error) {
    // storage is blocked: make new seats below
  }
  return makeSeats();
}

// Saves the seats so the next page shows the same data
function saveSeats() {
  try {
    sessionStorage.setItem(DATA_KEY, JSON.stringify({ seats: seats, lastSync: lastSync }));
  } catch (error) {
    // storage is blocked: nothing to do
  }
}

// Turns the "simulate offline" switch on or off
function setDemoDown(value) {
  demoDown = value;
  try {
    sessionStorage.setItem(DEMO_KEY, value ? '1' : '0');
  } catch (error) {
    // storage is blocked: nothing to do
  }
}

try {
  demoDown = sessionStorage.getItem(DEMO_KEY) === '1';
} catch (error) {
  demoDown = false;
}
seats = loadSeats();
saveSeats();

// True when we cannot reach the data (real or simulated)
function netDown() {
  return demoDown || realDown || fetchFailed;
}

window.addEventListener('offline', function () { realDown = true; render(); });
window.addEventListener('online', function () { realDown = false; render(); });

// Finds one seat by its id (for example 'F1-T4-S1'), or returns undefined
function find(id) {
  for (let i = 0; i < seats.length; i++) {
    if (seats[i].id === id) {
      return seats[i];
    }
  }
  return undefined;
}

// All seats of one zone
function inZone(zone) {
  const list = [];
  for (let i = 0; i < seats.length; i++) {
    if (seats[i].zone === zone) {
      list.push(seats[i]);
    }
  }
  return list;
}

// The status we SHOW for a seat: free / person / items / unk
function eff(seat) {
  if (seat.off) {
    return 'unk';
  }
  if (!netDown() && Date.now() - seat.updated > OFFLINE_AFTER) {
    return 'unk';
  }
  if (seat.state === 'empty') {
    return 'free';
  }
  if (seat.state === 'items' && seat.mins >= RELEASE_MIN) {
    return 'free';   // nobody came back for too long: release the seat
  }
  return seat.state;
}

// Counts seats by shown status
function count(list) {
  const c = { free: 0, person: 0, items: 0, unk: 0 };
  for (let i = 0; i < list.length; i++) {
    c[eff(list[i])] = c[eff(list[i])] + 1;
  }
  return c;
}

// Simulates the nodes sending new data. Every 5 s counts as 1 minute.
// (later: remove this and fetch from Firebase instead)
function tick() {
  if (netDown()) {
    return;
  }
  const now = Date.now();
  lastSync = now;

  for (let i = 0; i < seats.length; i++) {
    const x = seats[i];
    if (x.off || x.real) {
      continue;   // a node that is off, or a real node: do not make up data for it
    }
    x.updated = now;

    if (x.state === 'items') {
      x.mins = x.mins + 1;       // (the 20 minute release is done in eff(), not here)
      if (Math.random() < 0.05) {
        x.state = 'person';      // the owner came back
        x.mins = 0;
      }
    } else if (x.state === 'empty') {
      if (Math.random() < 0.03) {
        x.state = 'person';
      }
    } else if (Math.random() < 0.07) {
      if (Math.random() < 0.45) {
        x.state = 'items';       // left, but left their things
        x.mins = 1;
      } else {
        x.state = 'empty';
      }
    }
    setTof(x);
  }
  saveSeats();
}

// ---------- Real data from Firebase ----------

// Checks one record from Firebase. Returns true only when we can trust it.
function recordIsGood(record) {
  if (record === null || typeof record !== 'object') {
    return false;
  }
  if (record.state !== 'empty' && record.state !== 'person' && record.state !== 'items') {
    return false;
  }
  if (typeof record.updated !== 'number' || typeof record.since !== 'number') {
    return false;
  }
  // The ToF value is optional (a node without the ToF sensor does not send it)
  if (record.tof !== undefined) {
    if (typeof record.tof !== 'number' || record.tof < MIN_TOF || record.tof > MAX_TOF) {
      return false;   // sensor error (for example "out of range")
    }
  }
  return true;
}

// Puts the data of the real nodes onto the seats that have one.
// Firebase gives an object like { "F1-T1-S1": { state, since, updated, radar, tof }, ... }
//
// About time: "updated" and "since" are written by the Firebase server, but the browser
// clock can be different. So we NEVER compare them with the browser clock:
//  - node alive?  We only watch whether "updated" changed, and remember WHEN WE SAW it change.
//  - how long are the items there?  updated - since (both from the server clock).
function applyReal(data) {
  if (data === null || typeof data !== 'object') {
    data = {};   // the database is still empty
  }

  for (const id in data) {
    const x = find(id);
    if (!x) {
      console.warn('Firebase has a seat that is not on our map:', id);
      continue;
    }
    const record = data[id];
    x.real = true;

    if (!recordIsGood(record)) {
      x.off = true;   // show "unknown" instead of a wrong status
      continue;
    }
    x.off = false;

    // A new heartbeat: the node is alive right now (by our own clock)
    if (record.updated !== x.serverUpdated) {
      x.serverUpdated = record.updated;
      x.updated = Date.now();
    }

    x.state = record.state;
    x.tof = typeof record.tof === 'number' ? record.tof : 0;   // 0 = no ToF value
    x.radar = record.radar === true;

    // Minutes with only items on the desk
    x.mins = 0;
    if (record.state === 'items') {
      let ms = record.updated - record.since;
      if (ms < 0) {
        ms = 0;
      }
      x.mins = Math.floor(ms / 60000);
    }
  }

  // A real seat whose record was deleted from Firebase: show "unknown"
  for (let i = 0; i < seats.length; i++) {
    if (seats[i].real && !(seats[i].id in data)) {
      seats[i].off = true;
    }
  }

  lastSync = Date.now();
  saveSeats();
}

// Asks Firebase for the latest data. The returned Promise always finishes without an error.
function loadReal() {
  if (FIREBASE_URL === '') {
    return Promise.resolve();   // no Firebase address: only sample data
  }
  if (isLoading) {
    return Promise.resolve();   // the last request has not finished yet: do not start another
  }
  isLoading = true;

  // Stop waiting after FETCH_TIMEOUT milliseconds
  const controller = new AbortController();
  const timer = setTimeout(function () { controller.abort(); }, FETCH_TIMEOUT);

  return fetch(FIREBASE_URL + '/seats.json', { signal: controller.signal })
    .then(function (response) {
      if (!response.ok) {
        throw new Error('HTTP ' + response.status);   // for example: rules do not allow reading
      }
      return response.json();
    })
    .then(function (data) {
      fetchFailed = false;
      applyReal(data);
    })
    .catch(function (error) {
      fetchFailed = true;   // the page shows the yellow "cannot connect" bar
      console.warn('Cannot load seats:', error.message);
    })
    .then(function () {
      clearTimeout(timer);
      isLoading = false;
    });
}

// ---------- Small helpers ----------

// Two digits: 5 -> "05"
function pad(n) {
  return String(n).padStart(2, '0');
}

// Time of day such as "14:05:09"
function clock(time) {
  const d = new Date(time || Date.now());
  return pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
}

// "12 วินาทีที่แล้ว" for the last update of one seat
function ago(seat) {
  if (seat.off) {
    return 'นานกว่า 3 นาทีที่แล้ว';
  }
  let s = Math.round((lastSync - seat.updated) / 1000);
  if (s < 0) {
    s = 0;
  }
  if (s < 60) {
    return s + ' วินาทีที่แล้ว';
  }
  return Math.round(s / 60) + ' นาทีที่แล้ว';
}

// "โต๊ะ T4 ที่นั่ง 1"
function seatName(seat) {
  return 'โต๊ะ T' + seat.desk + ' ที่นั่ง ' + seat.seat;
}

// "โซน A · ชั้น 1"
function seatSub(seat) {
  return 'โซน ' + seat.zone + ' · ชั้น 1';
}
