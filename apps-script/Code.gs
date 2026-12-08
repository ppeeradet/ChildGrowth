/**
 * BamBam backend — ผูกกับ Google Sheet (Extensions > Apps Script)
 * ตั้งรหัสที่ Project Settings > Script properties: APP_KEY (ยาวอย่างน้อย 12 ตัว)
 */
var KINDS = {
  growth:  { tab: 'การเจริญเติบโต', cols: ['date', 'weight', 'height', 'head', 'note'] },
  vaccine: { tab: 'วัคซีน', cols: ['date', 'vaccine', 'place', 'brand', 'next', 'note'] },
  medical: { tab: 'การแพทย์', cols: ['date', 'type', 'title', 'place', 'treatment', 'cost', 'next', 'note'] },
  size:    { tab: 'ขนาด', cols: ['date', 'category', 'size', 'brand', 'note'] },
  note:    { tab: 'บันทึกอื่นๆ', cols: ['date', 'category', 'title', 'detail'] }
};
var DATE_COLS = { date: true, next: true };
var NUM_COLS = { weight: true, height: true, head: true, cost: true };
var PROFILE_TAB = 'ข้อมูลส่วนตัว', TRASH_TAB = 'ถังขยะ';

function doPost(e) {
  var out;
  try {
    var req = JSON.parse(e.postData.contents);
    var key = PropertiesService.getScriptProperties().getProperty('APP_KEY');
    if (!key || key.length < 12) throw new Error('ยังไม่ได้ตั้ง APP_KEY (อย่างน้อย 12 ตัว) ใน Script properties');
    if (req.key !== key) { Utilities.sleep(1500); throw new Error('รหัสไม่ถูกต้อง'); }
    var actions = { load: null, save: save_, remove: remove_, saveProfile: saveProfile_ };
    if (!(req.action in actions)) throw new Error('ไม่รู้จักคำสั่ง');
    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      if (actions[req.action]) { actions[req.action](req); SpreadsheetApp.flush(); }
      out = { ok: true, data: load_() };
    } finally { lock.releaseLock(); }
  } catch (err) {
    out = { ok: false, error: String(err.message || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function ss_() { return SpreadsheetApp.getActiveSpreadsheet(); }
function sheet_(name) { var s = ss_().getSheetByName(name); if (!s) throw new Error('ไม่พบแท็บ ' + name); return s; }
function tz_() { return ss_().getSpreadsheetTimeZone(); }
function iso_(v) { return v instanceof Date ? Utilities.formatDate(v, tz_(), 'yyyy-MM-dd') : String(v || ''); }
/** กันข้อความถูกตีความเป็นสูตร */
function text_(v) { var s = String(v == null ? '' : v).slice(0, 1000); return /^[=+\-@]/.test(s) ? "'" + s : s; }

function cell_(col, v) {
  if (v === '' || v == null) return '';
  if (DATE_COLS[col]) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || v.slice(0, 4) > '2100') throw new Error('วันที่ไม่ถูกต้อง (ใช้ปี ค.ศ.)');
    return Utilities.parseDate(v, tz_(), 'yyyy-MM-dd');
  }
  if (NUM_COLS[col]) {
    var n = Number(v);
    if (!isFinite(n) || n < 0) throw new Error('ตัวเลขไม่ถูกต้อง');
    return n;
  }
  return text_(v);
}

/** คอลัมน์สุดท้ายของทุกแท็บคือ ID */
function rows_(kind) {
  var k = KINDS[kind], s = sheet_(k.tab), n = s.getLastRow() - 1, w = k.cols.length + 1;
  if (n < 1) return [];
  var values = s.getRange(2, 1, n, w).getValues(), out = [];
  values.forEach(function (r, i) {
    if (r.slice(0, w - 1).join('') === '') return;
    // แถวที่พิมพ์ใน Sheet เองยังไม่มี ID ให้เติม
    if (!r[w - 1]) { r[w - 1] = Utilities.getUuid(); s.getRange(i + 2, w).setValue(r[w - 1]); }
    var o = { id: String(r[w - 1]) };
    k.cols.forEach(function (c, j) { o[c] = DATE_COLS[c] ? iso_(r[j]) : NUM_COLS[c] ? (r[j] === '' ? '' : Number(r[j])) : String(r[j]); });
    out.push(o);
  });
  return out;
}

function load_() {
  var data = { profile: {} };
  Object.keys(KINDS).forEach(function (k) { data[k] = rows_(k); });
  var s = sheet_(PROFILE_TAB), n = s.getLastRow() - 1;
  if (n > 0) s.getRange(2, 1, n, 2).getValues().forEach(function (r) { if (r[0]) data.profile[r[0]] = iso_(r[1]); });
  return data;
}

function find_(s, w, id) {
  var n = s.getLastRow() - 1;
  if (n < 1) return 0;
  var ids = s.getRange(2, w, n, 1).getValues();
  for (var i = 0; i < ids.length; i++) if (ids[i][0] === id) return i + 2;
  return 0;
}

/** เพิ่มหรือแก้ตาม ID — กดซ้ำตอนเน็ตหลุดจะไม่บันทึกซ้อน */
function save_(req) {
  var k = KINDS[req.kind];
  if (!k) throw new Error('ไม่รู้จักประเภท');
  var row = req.row || {}, id = String(row.id || '');
  if (!/^[\w-]{6,60}$/.test(id)) throw new Error('ID ไม่ถูกต้อง');
  var values = k.cols.map(function (c) { return cell_(c, row[c]); });
  values.push(id);
  var s = sheet_(k.tab), at = find_(s, values.length, id) || s.getLastRow() + 1;
  if (at > s.getMaxRows()) s.insertRowsAfter(s.getMaxRows(), 20);
  s.getRange(at, 1, 1, values.length).setValues([values]);
  k.cols.forEach(function (c, j) { if (DATE_COLS[c]) s.getRange(at, j + 1).setNumberFormat('dd/mm/yyyy'); });
}

/** ลบ = ย้ายไปแท็บถังขยะ กู้คืนได้จาก Sheet */
function remove_(req) {
  var k = KINDS[req.kind];
  if (!k) throw new Error('ไม่รู้จักประเภท');
  var s = sheet_(k.tab), w = k.cols.length + 1, at = find_(s, w, String(req.id));
  if (!at) return;
  var trash = ss_().getSheetByName(TRASH_TAB) || ss_().insertSheet(TRASH_TAB);
  trash.appendRow([new Date(), k.tab].concat(s.getRange(at, 1, 1, w).getValues()[0]));
  s.deleteRow(at);
}

function saveProfile_(req) {
  var s = sheet_(PROFILE_TAB), p = req.profile || {};
  var n = s.getLastRow() - 1;
  var keys = n > 0 ? s.getRange(2, 1, n, 1).getValues().map(function (r) { return r[0]; }) : [];
  Object.keys(p).forEach(function (key) {
    if (key === 'avatar') return;
    var i = keys.indexOf(key), v = text_(p[key]);
    if (i < 0) { s.appendRow([text_(key), v]); keys.push(key); }
    else s.getRange(i + 2, 2).setNumberFormat('@').setValue(v);
  });
}
