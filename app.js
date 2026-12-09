(() => {
const VERSION = '31';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = (n, d = 0) => Number.isFinite(n) ? n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }) : '–';
const num = v => v === '' || v == null ? NaN : Number(v);
const short = n => Number.isFinite(num(n)) ? String(+num(n).toFixed(2)) : '–';
const MON = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const th = iso => { if (!iso) return '–'; const [y, m, d] = iso.split('-').map(Number); return `${d} ${MON[m - 1]} ${y + 543}`; };
const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem('bambam.' + k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem('bambam.' + k, JSON.stringify(v)); } catch {} }
};
const newId = () => crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
const uniq = a => [...new Set(a.filter(Boolean))];
const OTHER = 'อื่นๆ';
const STALE_DAYS = 180, MEASURE_DAYS = 90, SOON_DAYS = 45;

const SIZE_CATS = ['รองเท้า', 'ความยาวเท้า (ซม.)', 'เสื้อ', 'กางเกง', 'กระโปรง / ชุด', 'ชุดนักเรียน', 'ชุดว่ายน้ำ', 'ถุงเท้า', 'ชุดชั้นใน', 'หมวก'];
const MED_TYPES = ['เจ็บป่วย', 'ตรวจสุขภาพ', 'ทันตกรรม', 'สายตา', 'แพ้ยา / แพ้อาหาร', 'อุบัติเหตุ', 'ผ่าตัด / นอน รพ.', 'นัดหมอ'];
// วัคซีนพื้นฐานของเด็กไทย — เป็นรายการช่วยจำ ให้เทียบกับสมุดวัคซีนจริง
const PLAN = [
  ['BCG', 'แรกเกิด'], ['ตับอักเสบบี (HB) เข็มแรกเกิด', 'แรกเกิด'],
  ['DTP-HB เข็ม 1', '2 เดือน'], ['โปลิโอ (OPV) ครั้ง 1', '2 เดือน'],
  ['DTP-HB เข็ม 2', '4 เดือน'], ['โปลิโอ (OPV) ครั้ง 2', '4 เดือน'], ['โปลิโอชนิดฉีด (IPV)', '4 เดือน'],
  ['DTP-HB เข็ม 3', '6 เดือน'], ['โปลิโอ (OPV) ครั้ง 3', '6 เดือน'],
  ['หัด-คางทูม-หัดเยอรมัน (MMR) เข็ม 1', '9–12 เดือน'], ['ไข้สมองอักเสบเจอี (JE) เข็ม 1', '1 ปี'],
  ['DTP กระตุ้น เข็ม 4', '1 ปี 6 เดือน'], ['โปลิโอ (OPV) ครั้ง 4', '1 ปี 6 เดือน'],
  ['MMR เข็ม 2', '2 ปี 6 เดือน'], ['JE เข็ม 2', '2 ปี 6 เดือน'],
  ['DTP กระตุ้น เข็ม 5', '4 ปี'], ['โปลิโอ (OPV) ครั้ง 5', '4 ปี'],
  ['HPV เข็ม 1', 'ป.5', true], ['HPV เข็ม 2', 'หลังเข็ม 1 อย่างน้อย 6 เดือน', true], ['คอตีบ-บาดทะยัก (dT)', 'ป.6', true]
];
// วัคซีนรวมเข็มเดียว นับเป็นหลายรายการในเช็กลิสต์
const COVERS = {
  'รวม 6 โรค (DTaP-IPV-Hib-HB) เข็ม 1': ['DTP-HB เข็ม 1', 'โปลิโอ (OPV) ครั้ง 1'],
  'รวม 6 โรค (DTaP-IPV-Hib-HB) เข็ม 2': ['DTP-HB เข็ม 2', 'โปลิโอ (OPV) ครั้ง 2', 'โปลิโอชนิดฉีด (IPV)'],
  'รวม 6 โรค (DTaP-IPV-Hib-HB) เข็ม 3': ['DTP-HB เข็ม 3', 'โปลิโอ (OPV) ครั้ง 3'],
  'รวม DTaP-โปลิโอ-Hib เข็ม 4': ['DTP กระตุ้น เข็ม 4', 'โปลิโอ (OPV) ครั้ง 4'],
  'รวม DTaP-โปลิโอ กระตุ้น เข็ม 5': ['DTP กระตุ้น เข็ม 5', 'โปลิโอ (OPV) ครั้ง 5'],
  'Tdap (คอตีบ-บาดทะยัก-ไอกรน)': ['คอตีบ-บาดทะยัก (dT)']
};
const FLU = 'ไข้หวัดใหญ่ (ประจำปี)';
// ชื่อภาษาอังกฤษใช้แสดงผลเท่านั้น ข้อมูลใน Sheet เก็บชื่อไทยตามเดิม
const nums = (th, en, list) => list.map(n => [`${th} ${n}`, `${en}, dose ${n}`]);
const VACCINE_EN = Object.fromEntries([
  ['BCG', 'Tuberculosis (BCG)'], ['ตับอักเสบบี (HB) เข็มแรกเกิด', 'Hepatitis B, birth dose'], ['ตับอักเสบบี (HB)', 'Hepatitis B'],
  ...nums('DTP-HB เข็ม', 'DTP-Hepatitis B', [1, 2, 3]), ...nums('โปลิโอ (OPV) ครั้ง', 'Oral Polio Vaccine (OPV)', [1, 2, 3, 4, 5]),
  ['โปลิโอชนิดฉีด (IPV)', 'Inactivated Polio Vaccine (IPV)'],
  ['หัด-คางทูม-หัดเยอรมัน (MMR) เข็ม 1', 'Measles, Mumps, Rubella, dose 1'], ['MMR เข็ม 2', 'Measles, Mumps, Rubella, dose 2'],
  ['ไข้สมองอักเสบเจอี (JE) เข็ม 1', 'Japanese Encephalitis, dose 1'], ['JE เข็ม 2', 'Japanese Encephalitis, dose 2'],
  ...nums('DTP กระตุ้น เข็ม', 'DTP booster', [4, 5]), ...nums('HPV เข็ม', 'Human Papillomavirus (HPV)', [1, 2]),
  ['คอตีบ-บาดทะยัก (dT)', 'Tetanus-Diphtheria (Td)'],
  ...nums('รวม 6 โรค (DTaP-IPV-Hib-HB) เข็ม', 'Hexavalent (6-in-1)', [1, 2, 3]),
  ['รวม DTaP-โปลิโอ-Hib เข็ม 4', 'DTaP-IPV-Hib (5-in-1), dose 4'], ['รวม DTaP-โปลิโอ กระตุ้น เข็ม 5', 'DTaP-IPV booster, dose 5'],
  ['Tdap (คอตีบ-บาดทะยัก-ไอกรน)', 'Tetanus, Diphtheria, Pertussis'],
  [FLU, 'Influenza (annual)'], ['อีสุกอีใส', 'Varicella (Chickenpox)'], ['ตับอักเสบเอ', 'Hepatitis A'],
  ['นิวโมคอคคัส (PCV)', 'Pneumococcal Conjugate (PCV)'], ['โรต้า', 'Rotavirus'], ['ไข้เลือดออก', 'Dengue'], ['โควิด-19', 'COVID-19']
]);
const EXTRA_VACCINES = [...Object.keys(COVERS), 'ไข้หวัดใหญ่ (ประจำปี)', 'อีสุกอีใส', 'ตับอักเสบเอ', 'นิวโมคอคคัส (PCV)', 'โรต้า', 'ไข้เลือดออก', 'โควิด-19'];
const PROFILE = [['fullName', 'ชื่อ-นามสกุล'], ['nickname', 'ชื่อเล่น'], ['birth', 'วันเกิด', 'date'], ['bloodType', 'หมู่เลือด'], ['drugAllergy', 'แพ้ยา'], ['foodAllergy', 'แพ้อาหาร / อื่นๆ'], ['disease', 'โรคประจำตัว'], ['hospital', 'โรงพยาบาลประจำ'], ['hn', 'เลขประจำตัวผู้ป่วย (HN)'], ...[1, 2].flatMap(n => [[`contact${n}Name`, `ผู้ติดต่อฉุกเฉิน ${n} — ชื่อ`], [`contact${n}Rel`, 'ความสัมพันธ์', 'rel'], [`contact${n}`, 'เบอร์โทร', 'tel']])];
const RELATIONS = ['พ่อ', 'แม่', 'ปู่', 'ย่า', 'ตา', 'ยาย', 'ลุง', 'ป้า', 'น้า', 'อา', 'พี่', 'ครู'];

const S = { cfg: store.get('cfg'), data: store.get('data'), tab: 'home', metric: 'height', range: 'recent', view: 'chart', medType: '', log: 'size', group: 'รวม', test: '', dirty: false, synced: null, editing: null, prefill: null, busy: false, shown: 10, trows: 5 };
const theme = () => store.get('theme') === 'blue' ? 'blue' : 'pink';
function applyTheme() {
  document.documentElement.dataset.theme = theme();
  document.querySelector('meta[name=theme-color]').content = theme() === 'blue' ? '#2f8fff' : '#ff5fa2';
}

async function api(action, body = {}) {
  const res = await fetch(S.cfg.url, { method: 'POST', body: JSON.stringify({ key: S.cfg.key, action, ...body }) });
  const out = await res.json();
  if (!out.ok) throw new Error(out.error);
  // แอปอื่นของเจ้าของ (เช่น Car Log) อยู่โดเมนเดียวกันและตอบรูปแบบคล้ายกัน ต้องไม่รับข้อมูลผิดแอป
  if (!out.data?.profile || !Array.isArray(out.data.growth)) throw new Error('ลิงก์นี้ไม่ใช่ Web app ของ BamBam (อาจเป็นลิงก์ของแอปอื่น)');
  S.data = out.data; store.set('data', out.data); S.synced = new Date();
  return out;
}
const rows = kind => [...(S.data[kind] || [])].sort((a, b) => (a.date || '').localeCompare(b.date || ''));
const birth = () => S.data.profile.birth;

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.hidden = false;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => { t.hidden = true; }, 4000);
}
const BACK = '<button type="button" class="back" data-back>‹ ย้อนกลับ</button>';
function goBack() {
  if (S.tab === 'settings') S.tab = S.from || 'home';
  S.editing = null; S.ins = null; S.dr = null; S.cat = null; S.prefill = null;
  render(); scrollTo(0, S.backY || 0);
}
function go(tab) { if (tab === 'settings' && S.tab !== 'settings') { S.from = S.tab; S.backY = scrollY; } S.test = ''; S.cat = null; S.ins = null; S.dr = null; S.tab = tab; S.editing = null; S.prefill = null; S.shown = 10; S.trows = 5; render(); scrollTo(0, 0); }

/* ---------- ฟอร์มกลาง: เพิ่ม/แก้/ลบ ใช้ร่วมกันทุกประเภท ---------- */
function field(f, v) {
  const [name, label, type = 'text', list] = f, id = 'f_' + name;
  const lab = `<label for="${id}">${label}</label>`;
  if (type === 'select') {
    const opts = uniq([...list, v]);
    return `${lab}<select id="${id}">${v ? '' : '<option value="">— เลือก —</option>'}${opts.map(o => `<option value="${esc(o)}"${o === v ? ' selected' : ''}>${esc(VACCINE_EN[o] ? `${o} — ${VACCINE_EN[o]}` : o)}</option>`).join('')}<option>${OTHER}</option></select><input id="${id}_o" hidden placeholder="พิมพ์เอง" maxlength="100" style="margin-top:6px">`;
  }
  if (type === 'textarea') return `${lab}<textarea id="${id}" rows="${Math.min(10, Math.max(2, String(v).split('\n').length))}">${esc(v)}</textarea>`;
  if (type === 'tel') return `${lab}<input type="tel" id="${id}" value="${esc(v)}">`;
  if (type === 'rel') return `${lab}<input id="${id}" list="relations" value="${esc(v)}" placeholder="เลือกหรือพิมพ์เอง"><datalist id="relations">${RELATIONS.map(r => `<option value="${r}">`).join('')}</datalist>`;
  if (type === 'combo') return `${lab}<input id="${id}" list="dl_${name}" value="${esc(v)}" placeholder="เลือกหรือพิมพ์เอง" maxlength="100"><datalist id="dl_${name}">${list.map(o => `<option value="${esc(o)}">`).join('')}</datalist>`;
  if (type === 'date') return `${lab}<input type="date" id="${id}" value="${esc(v)}">`;
  return `${lab}<input id="${id}" ${type === 'number' ? 'inputmode="decimal" class="big"' : ''} value="${esc(v)}">`;
}
const FORMS = {
  growth: () => [['date', 'วันที่วัด', 'date'], ['weight', 'น้ำหนัก (กก.)', 'number'], ['height', 'ส่วนสูง (ซม.)', 'number'], ['note', 'หมายเหตุ']],
  vaccine: () => [['vaccine', 'วัคซีน', 'select', [...PLAN.map(p => p[0]), ...EXTRA_VACCINES, ...rows('vaccine').map(r => r.vaccine)]], ['date', 'วันที่ฉีด', 'date'], ['place', 'สถานที่ฉีด'], ['brand', 'ยี่ห้อ / ล็อต'], ['next', 'นัดครั้งหน้า (ถ้ามี)', 'date'], ['note', 'อาการหลังฉีด / หมายเหตุ']],
  medical: () => [['type', 'ประเภท', 'select', [...MED_TYPES, ...rows('medical').map(r => r.type)]], ['date', 'วันที่', 'date'], ['title', 'เรื่อง / อาการ'], ['place', 'โรงพยาบาล / คลินิก / หมอ'], ['treatment', 'ยา / การรักษา', 'textarea'], ['cost', 'ค่าใช้จ่าย (บาท)'], ['next', 'นัดครั้งหน้า (ถ้ามี)', 'date'], ['note', 'หมายเหตุ']],
  size: () => [['category', 'ของอะไร (เช่น รองเท้า, กางเกงพละ)'], ['size', 'ขนาด (เช่น 33 EU, 21 ซม., เบอร์ 10)'], ['brand', 'ยี่ห้อ / รุ่น'], ['date', 'วันที่วัดหรือซื้อ', 'date'], ['note', 'หมายเหตุ (เช่น เผื่อโต, คับ)']],
  note: () => [['date', 'วันที่', 'date'], ['title', 'หัวข้อ'], ['detail', 'รายละเอียด', 'textarea']],
  lab: () => [['date', 'วันที่ตรวจ', 'date'], ['test', 'รายการ', 'select', uniq([...TESTS.map(t => t[0]), ...rows('lab').map(r => r.test)])], ['value', 'ค่า', 'number'], ['unit', 'หน่วย'], ['low', 'ช่วงอ้างอิง ต่ำสุด (จากใบผล)', 'number'], ['high', 'ช่วงอ้างอิง สูงสุด (จากใบผล)', 'number'], ['place', 'แล็บ / รพ.', 'combo', labPlaces()], ['note', 'หมายเหตุ']]
};
const filled = (r, keys) => keys.some(k => r[k] !== '' && r[k] != null) ? '' : 'กรอกอย่างน้อย 1 ช่อง';
const REQUIRED = {
  growth: r => (r.weight || r.height || r.head) ? '' : 'ใส่น้ำหนักหรือส่วนสูงอย่างน้อย 1 อย่าง',
  vaccine: r => r.vaccine ? '' : 'เลือกวัคซีน',
  medical: r => filled(r, ['type', 'title', 'place', 'treatment', 'cost', 'next', 'note']),
  size: r => filled(r, ['category', 'size', 'brand', 'note']),
  note: r => filled(r, ['title', 'detail']),
  lab: r => !r.test || r.value === '' ? 'เลือกรายการและใส่ค่า' : r.low !== '' && r.high !== '' && r.low > r.high ? 'ต่ำสุดมากกว่าสูงสุด' : ''
};
const TITLES = { growth: 'น้ำหนัก / ส่วนสูง', vaccine: 'วัคซีน', medical: 'ประวัติการแพทย์', size: 'ขนาด', note: 'บันทึกอื่นๆ', lab: 'ผลแล็บ' };

function formHtml(kind) {
  const old = S.editing?.kind === kind ? S.editing.row : null;
  const base = old || { date: today(), ...(S.prefill?.kind === kind ? S.prefill.row : {}) };
  return `<form class="card" id="form" data-kind="${kind}" novalidate>${old ? BACK : ''}<h2>${old ? '✏️ แก้ไข' : '➕ เพิ่ม'}${TITLES[kind]}</h2>
    ${kind === 'growth' ? '<div class="hint">กรอกเฉพาะที่วัด เช่น น้ำหนักอย่างเดียวก็ได้ ช่องที่เว้นว่างไม่บังคับ</div>' : ''}
    ${FORMS[kind]().map(f => field(f, base[f[0]] ?? '')).join('')}
    <button class="primary">${old ? 'บันทึกการแก้ไข' : 'บันทึก'}</button>
    ${old ? '<div class="row" style="margin-top:10px"><button type="button" id="cancel">ยกเลิก</button><button type="button" id="remove" class="danger">ลบรายการนี้</button></div>' : ''}</form>`;
}
function bindForm() {
  const form = $('#form');
  if (!form) return;
  const kind = form.dataset.kind, old = S.editing?.row;
  let rid = old?.id || newId();
  form.querySelectorAll('select').forEach(s => s.onchange = () => { $('#' + s.id + '_o').hidden = s.value !== OTHER; });
  // เลือกรายการแล็บแล้วเติมหน่วยให้ (ไม่เติมช่วงอ้างอิง)
  if (kind === 'lab') $('#f_test').addEventListener('change', () => { $('#f_unit').value = unitFor($('#f_test').value); });
  const done = msg => { S.editing = null; S.prefill = null; render(); scrollTo(0, 0); toast(msg); };
  const send = async (action, body, msg) => {
    if (S.busy) return;
    S.busy = true; form.querySelector('.primary').disabled = true;
    try { await api(action, body); done(msg); }
    catch (e) { toast('บันทึกไม่สำเร็จ: ' + e.message); form.querySelector('.primary').disabled = false; }
    S.busy = false;
  };
  form.onsubmit = e => {
    e.preventDefault();
    const long = tooLong(FORMS[kind]());
    if (long) return toast(long);
    const row = { id: rid };
    if (kind === 'growth') row.head = old?.head ?? '';
    if (kind === 'note') row.category = old?.category ?? '';
    for (const [name, , type] of FORMS[kind]()) {
      let v = $('#f_' + name).value.trim();
      if (type === 'select' && v === OTHER) v = $('#f_' + name + '_o').value.trim();
      if (['weight', 'height', 'head', 'cost', 'value', 'low', 'high'].includes(name) && v) {
        v = v.replace(/,/g, '');
        if (!(Number(v) >= 0)) return toast('ตัวเลขไม่ถูกต้อง');
        v = Number(v);
      }
      row[name] = v;
    }
    const miss = REQUIRED[kind](row);
    if (miss) return toast(miss);
    if (!row.date && ['growth', 'vaccine', 'lab'].includes(kind)) return toast('ใส่วันที่');
    if (row.date > today()) return toast('วันที่อยู่ในอนาคต (ใช้ปี ค.ศ. ในช่องวันที่)');
    send('save', { kind, row }, 'บันทึกแล้ว');
  };
  if ($('#cancel')) $('#cancel').onclick = () => done('ยกเลิกการแก้ไข');
  if ($('#remove')) $('#remove').onclick = e => {
    if (!e.target.dataset.sure) { e.target.dataset.sure = '1'; e.target.textContent = 'แตะอีกครั้งเพื่อลบ'; return; }
    send('remove', { kind, id: old.id }, 'ลบแล้ว (กู้ได้จากแท็บถังขยะใน Sheet)');
  };
}
function history(kind, list, line) {
  if (!list.length) return '<div class="card"><h2>ประวัติ</h2><div class="hint">ยังไม่มีรายการ</div></div>';
  const items = [...list].reverse().slice(0, S.shown);
  return `<div class="card"><h2>ประวัติ (${list.length})</h2><div class="hint">แตะเพื่อแก้ไขหรือลบ</div><ul>${items.map(r => { const [a, b] = line(r); return `<li class="tap" tabindex="0" role="button" data-edit="${kind}" data-id="${esc(r.id)}"><span>${a}</span><span>${b}</span></li>`; }).join('')}</ul>${list.length > S.shown ? '<button type="button" class="link" id="more">ดูเพิ่ม</button>' : ''}</div>`;
}

const MAX_TEXT = 1000;
function tooLong(fields) {
  for (const [name, label] of fields) {
    const n = $('#f_' + name)?.value.trim().length || 0;
    if (n > MAX_TEXT) return `ยังไม่บันทึก: "${label}" ยาว ${nf(n)} ตัวอักษร เกิน ${nf(MAX_TEXT)}`;
  }
  return '';
}
document.addEventListener('input', e => {
  const el = e.target;
  if (!el.matches('input[id^=f_]:not([type=date]),textarea[id^=f_]')) return;
  const n = el.value.trim().length;
  let c = el.nextElementSibling?.classList.contains('count') ? el.nextElementSibling : null;
  if (n <= MAX_TEXT - 100) return c?.remove();
  if (!c) { c = document.createElement('div'); el.after(c); }
  c.className = `count${n > MAX_TEXT ? ' over' : ''}`;
  c.textContent = `${nf(n)} / ${nf(MAX_TEXT)} ตัวอักษร`;
});

/* ---------- เตือน ---------- */
function reminders() {
  const t = today(), out = [];
  for (const [kind, label] of [['vaccine', r => r.vaccine], ['medical', r => r.title || r.place || r.type || 'นัดหมอ']]) {
    for (const r of rows(kind)) {
      if (!r.next || r.vaccine === FLU) continue;
      const left = Calc.days(t, r.next);
      // นัดที่เลยแล้วจะหายเมื่อมีรายการใหม่หลังวันนัด
      const done = rows(kind).some(x => x.id !== r.id && x.date >= r.next && (kind === 'vaccine' || x.type === r.type));
      if (done || left < -60 || left > SOON_DAYS) continue;
      out.push({ cls: left < 0 ? 'over' : 'soon', text: label(r), tag: left < 0 ? `เลยนัด ${-left} วัน` : left === 0 ? 'วันนี้' : `อีก ${left} วัน`, tab: kind === 'vaccine' ? 'vaccine' : 'health' });
    }
  }
  for (const x of policies()) {
    for (const [date, what] of [[x.due, 'จ่ายเบี้ยประกัน'], [x.end, 'ประกันหมดอายุ']]) {
      if (!date || Calc.days(t, date) > (date === x.due && x.freq === 'รายเดือน' ? 7 : SOON_DAYS)) continue;
      const [cls, tag] = dueTag(date);
      out.push({ cls, tag, text: `${what} ${x.company}`, tab: 'ins' });
    }
  }
  for (const u of upcoming()) {
    if (!u.due) continue;
    const left = Calc.days(t, u.due);
    if (left > SOON_DAYS) continue;
    out.push({ cls: left < 0 && u.name === FLU ? 'over' : 'soon', text: `💉 ${u.title}`, tag: left > 0 ? `อีก ${left} วัน` : u.name === FLU ? 'ถึงรอบแล้ว' : 'ถึงช่วงอายุแล้ว', tab: 'vaccine' });
  }
  const g = rows('growth').filter(r => r.height || r.weight).pop();
  if (!g || Calc.days(g.date, t) > MEASURE_DAYS) out.push({ cls: 'soon', text: 'ถึงเวลาวัดน้ำหนักส่วนสูง', tag: g ? `${Calc.days(g.date, t)} วันแล้ว` : 'ยังไม่มี', tab: 'growth' });
  const [y, m, d] = birth().split('-');
  let next = `${t.slice(0, 4)}-${m}-${d}`;
  if (next < t) next = `${+t.slice(0, 4) + 1}-${m}-${d}`;
  const left = Calc.days(t, next);
  if (left <= SOON_DAYS) out.push({ cls: 'ok', text: `🎂 วันเกิดครบ ${next.slice(0, 4) - y} ขวบ`, tag: left ? `อีก ${left} วัน` : 'วันนี้!', tab: 'home' });
  return out;
}
const addMonths = (iso, n) => { const [y, m, d] = iso.split('-').map(Number); return new Date(Date.UTC(y, m - 1 + n, d)).toISOString().slice(0, 10); };
// วัคซีนที่ควรฉีดต่อไป คิดจากวันเกิดและประวัติที่บันทึก (ช่วงอายุเป็นเกณฑ์ทั่วไป ให้หมอยืนยัน)
function upcoming() {
  const list = rows('vaccine'), b = birth();
  const last = test => list.filter(test).pop();
  const out = [];
  const flu = last(r => r.vaccine === FLU);
  out.push({ name: FLU, title: 'ไข้หวัดใหญ่', due: flu ? addMonths(flu.date, 12) : today(), hint: `ปีละ 1 ครั้ง${flu ? ' · ล่าสุด ' + th(flu.date) : ''}` });
  const hpv1 = last(r => r.vaccine === 'HPV เข็ม 1');
  if (!hpv1) out.push({ name: 'HPV เข็ม 1', title: 'HPV เข็ม 1', due: addMonths(b, 9 * 12), hint: 'อายุ 9–14 ปี ปกติ 2 เข็ม ห่างกัน 6–12 เดือน' });
  else if (!last(r => r.vaccine === 'HPV เข็ม 2')) out.push({ name: 'HPV เข็ม 2', title: 'HPV เข็ม 2', due: addMonths(hpv1.date, 6), hint: 'หลังเข็ม 1 ประมาณ 6–12 เดือน' });
  const booster = last(r => /^Tdap|\(dT\)/.test(r.vaccine) && r.date >= addMonths(b, 10 * 12));
  if (!booster) out.push({ name: 'Tdap (คอตีบ-บาดทะยัก-ไอกรน)', title: 'Tdap หรือ Td กระตุ้น', due: addMonths(b, 11 * 12), hint: 'อายุ 11–12 ปี จากนั้นทุก 10 ปี' });
  if (!last(r => r.vaccine === 'ไข้เลือดออก')) out.push({ name: 'ไข้เลือดออก', title: 'ไข้เลือดออก (วัคซีนเสริม)', due: null, hint: 'ปรึกษาหมอว่าเหมาะกับน้องหรือไม่' });
  return out.sort((x, y) => (x.due || '9999').localeCompare(y.due || '9999'));
}
const enLine = name => VACCINE_EN[name] ? `<small class="en">${VACCINE_EN[name]}</small>` : '';
function upcomingCard() {
  const t = today();
  return `<div class="card"><h2>📅 ควรฉีดต่อไป</h2><ul>${upcoming().map(u => {
    const left = u.due && Calc.days(t, u.due);
    const [cls, tag] = !u.due ? ['none', 'ถามหมอ'] : left <= 0 ? ['soon', 'ถึงช่วงแล้ว'] : left <= SOON_DAYS ? ['soon', `อีก ${left} วัน`] : ['none', th(u.due)];
    return `<li class="tap" tabindex="0" role="button" data-plan="${esc(u.name)}"><span>${esc(u.title)}${enLine(u.name)}<small>${esc(u.hint)}</small></span><span><span class="tag ${cls}">${tag}</span></span></li>`;
  }).join('')}</ul><div class="hint">แตะรายการเมื่อฉีดแล้วเพื่อบันทึก · ช่วงอายุเป็นเกณฑ์ทั่วไป ให้หมอยืนยันก่อนฉีด</div></div>`;
}
function latestSizes() {
  const map = new Map();
  for (const r of rows('size')) if (r.category && r.size) map.set(r.category, r);
  const order = c => { const i = SIZE_CATS.indexOf(c); return i < 0 ? 99 : i; };
  return [...map.values()].sort((a, b) => order(a.category) - order(b.category));
}
function sizeGrid(list) {
  return `<div class="sizes">${list.map(r => {
    const old = r.date && Calc.days(r.date, today()) > STALE_DAYS;
    return `<button type="button" class="${old ? 'old' : ''}" data-size="${esc(r.category)}"><span>${esc(r.category)}</span><b>${esc(r.size)}</b><span>${esc([r.brand, r.note].filter(Boolean).join(' · '))}</span><span>${th(r.date)}${old ? ' · วัดใหม่ก่อนซื้อ' : ''}</span></button>`;
  }).join('')}</div>`;
}
const ordinal = p => p === null ? '' : p < 1 ? 'P<1' : p > 99 ? 'P>99' : 'P' + Math.round(p);
function stats() {
  const g = rows('growth');
  const last = k => g.filter(r => r[k] > 0).pop();
  const w = last('weight'), h = last('height'), both = g.filter(r => r.weight > 0 && r.height > 0).pop();
  const p = (metric, r, v) => r ? Calc.percentile(metric, Calc.months(birth(), r.date), v) : null;
  const bmi = both ? Calc.bmi(both.weight, both.height) : null;
  return {
    w, h, both, bmi,
    pw: p('weight', w, w?.weight), ph: p('height', h, h?.height), pb: p('bmi', both, bmi),
    vel: Calc.velocity(g)
  };
}
function bmiLabel() {
  const { both, bmi } = stats();
  if (!both) return '';
  const mo = Calc.months(birth(), both.date), p = Calc.lms('bmi', mo);
  if (!p || mo <= 60) return '';
  // เกณฑ์ WHO อายุ 5–19 ปี: >+1SD น้ำหนักเกิน, >+2SD อ้วน, <-2SD ผอม
  return bmi > Calc.atZ(p, 2) ? 'อ้วน' : bmi > Calc.atZ(p, 1) ? 'น้ำหนักเกิน' : bmi < Calc.atZ(p, -2) ? 'ผอม' : 'สมส่วน';
}
function tiles() {
  const s = stats();
  return `<div class="tiles">
    <div class="tile tap" tabindex="0" role="button" data-add="height" aria-label="เพิ่มส่วนสูง"><span>ส่วนสูง (ซม.) ＋</span><b>${s.h ? short(s.h.height) : '–'}</b><span>${ordinal(s.ph)}</span></div>
    <div class="tile tap" tabindex="0" role="button" data-add="weight" aria-label="เพิ่มน้ำหนัก"><span>น้ำหนัก (กก.) ＋</span><b>${s.w ? short(s.w.weight) : '–'}</b><span>${ordinal(s.pw) || (s.w ? th(s.w.date) : '')}</span></div>
    <div class="tile"><span>BMI</span><b>${s.bmi ? nf(s.bmi, 1) : '–'}</b><span>${[ordinal(s.pb), bmiLabel()].filter(Boolean).join(' · ')}</span></div></div>`;
}

/* ---------- หน้าต่างๆ ---------- */
function viewHome() {
  const al = reminders(), s = stats(), sizes = latestSizes();
  $('#view').innerHTML = `${tiles()}
    ${s.h ? `<div class="hint" style="margin:-4px 4px 10px">วัดส่วนสูงล่าสุด ${th(s.h.date)}${s.vel ? ` · แนวโน้มสูงขึ้น ${nf(s.vel.cm, 1)} ซม./ปี (จาก ${s.vel.n} ครั้งตั้งแต่ ${th(s.vel.from)})` : ''}</div>` : ''}
    ${al.length ? `<div class="card"><h2>⏰ เตือน</h2><ul>${al.map(a => `<li class="tap" tabindex="0" role="button" data-go="${a.tab}"><span>${esc(a.text)}</span><span><span class="tag ${a.cls}">${esc(a.tag)}</span></span></li>`).join('')}</ul></div>` : ''}
    <div class="card"><h2>👕 ขนาดปัจจุบัน</h2>${sizes.length ? sizeGrid(sizes) : '<div class="hint">ยังไม่มีขนาด — เพิ่มครั้งแรกแล้วจะเห็นตรงนี้ทันที</div>'}<button type="button" class="link" data-go="size" data-log-to="size">＋ เพิ่มขนาด</button></div>`;
}

const UNITS = { height: 'ซม.', weight: 'กก.', bmi: 'BMI', head: 'ซม.' };
// เส้นเกณฑ์จับคู่สีแบบเดียวกับแอปเดิม: [ป้าย, สี, ค่า z]
const BANDS = [['3/97%', '#c2185b', [-1.881, 1.881]], ['5/95%', '#f4511e', [-1.645, 1.645]], ['10/90%', '#f9a825', [-1.282, 1.282]], ['25/75%', '#66bb6a', [-0.674, 0.674]], ['50%', '#1b7f3b', [0]]];
const points = metric => rows('growth').map(r => ({ date: r.date, mo: Calc.months(birth(), r.date), v: metric === 'bmi' ? Calc.bmi(num(r.weight), num(r.height)) : num(r[metric]) })).filter(p => p.v > 0);
const pct = (metric, p) => { const x = Calc.percentile(metric, p.mo, p.v); return x === null ? '–' : x < 1 ? '<1%' : x > 99 ? '>99%' : Math.round(x) + '%'; };
// สีในตาราง = ตำแหน่งเปอร์เซ็นไทล์เทียบเส้นกราฟ (ใช้สีชุดเดียวกับ BANDS) จากกลางเกณฑ์ออกไปหาปลาย: [ระยะจาก P50, ลำดับสีใน BANDS, ฝั่งต่ำ, ฝั่งสูง, ตัวอักษร]
const ZONES = [[25, 4, 'P25–75', 'P25–75', '#fff'], [40, 3, 'P10–25', 'P75–90', '#12301a'], [45, 2, 'P5–10', 'P90–95', '#3a2800'], [47, 1, 'P3–5', 'P95–97', '#000'], [50, 0, 'ต่ำกว่า P3', 'สูงกว่า P97', '#fff']];
const zoneStyle = z => `background:${BANDS[z[1]][1]};color:${z[4]}`;
// เกณฑ์ตัดสินของ WHO ใช้ค่า SD (คนละเรื่องกับสี)
function whoLabel(metric, mo, v, p) {
  const below = z => v < Calc.atZ(p, z), above = z => v > Calc.atZ(p, z);
  if (metric === 'height') return below(-3) ? 'เตี้ยมาก' : below(-2) ? 'เตี้ย' : '';
  if (metric === 'weight') return below(-3) ? 'น้ำหนักน้อยมาก' : below(-2) ? 'น้ำหนักน้อย' : '';
  if (metric === 'bmi' && mo > 60) return below(-3) ? 'ผอมมาก' : below(-2) ? 'ผอม' : above(2) ? 'อ้วน' : above(1) ? 'น้ำหนักเกิน' : 'สมส่วน';
  return below(-2) ? 'ต่ำกว่า −2SD' : above(2) ? 'สูงกว่า +2SD' : '';
}
function criteria(metric, point) {
  const p = Calc.lms(metric, point.mo);
  if (!p) return '';
  const at = z => nf(Calc.atZ(p, z), 1), unit = metric === 'bmi' ? '' : ' ' + UNITS[metric];
  const lines = metric === 'height' ? [['เตี้ยมาก', `ต่ำกว่า ${at(-3)}`], ['เตี้ย', `ต่ำกว่า ${at(-2)}`], ['ค่ากลาง (P50)', at(0)]]
    : metric === 'weight' ? [['น้ำหนักน้อยมาก', `ต่ำกว่า ${at(-3)}`], ['น้ำหนักน้อย', `ต่ำกว่า ${at(-2)}`], ['ค่ากลาง (P50)', at(0)]]
    : metric === 'bmi' && point.mo > 60 ? [['ผอมมาก', `ต่ำกว่า ${at(-3)}`], ['ผอม', `ต่ำกว่า ${at(-2)}`], ['สมส่วน', `${at(-2)}–${at(1)}`], ['น้ำหนักเกิน', `มากกว่า ${at(1)}`], ['อ้วน', `มากกว่า ${at(2)}`]]
    : [['ต่ำกว่า −2SD', `ต่ำกว่า ${at(-2)}`], ['ค่ากลาง (P50)', at(0)], ['สูงกว่า +2SD', `มากกว่า ${at(2)}`]];
  const a = Calc.age(birth(), point.date);
  return `<div class="crit"><b>เกณฑ์ WHO ที่อายุ ${a.y} ปี ${a.m} ด. (วัดล่าสุด)</b>${lines.map(([n, v]) => `<div><span>${n}</span><span>${v}${unit}</span></div>`).join('')}</div>`;
}
function pctTable() {
  const metric = S.metric, pts = points(metric).reverse();
  if (!pts.length) return '<div class="hint">ยังไม่มีข้อมูล</div>';
  const body = pts.slice(0, S.trows).map(point => {
    const a = Calc.age(birth(), point.date), p = Calc.lms(metric, point.mo);
    const first = `<td>${a.y} ปี ${a.m} ด.${a.y || a.m ? '' : ` ${a.d} วัน`}<small>${th(point.date)}</small></td>`;
    if (!p) return `<tr>${first}<td><b>${short(point.v.toFixed(2))}</b></td><td>–</td><td>–<small>ไม่มีเกณฑ์อายุนี้</small></td></tr>`;
    const x = Calc.percentile(metric, point.mo, point.v), r = Math.round(x);
    const zone = ZONES.find(z => Math.abs(r - 50) <= z[0]);
    const diff = point.v - Calc.atZ(p, 0), label = whoLabel(metric, point.mo, point.v, p);
    return `<tr>${first}<td><b>${short(point.v.toFixed(2))}</b><small>${diff >= 0 ? '+' : '−'}${nf(Math.abs(diff), 1)}</small></td>
      <td>${nf(Calc.atZ(p, 0), 1)}<small>${nf(Calc.atZ(p, -1.881), 1)}–${nf(Calc.atZ(p, 1.881), 1)}</small></td>
      <td><span class="val" style="${zoneStyle(zone)}">${pct(metric, point)}</span><small>${zone[r < 50 ? 2 : 3]}</small>${label ? `<small class="${label === 'สมส่วน' ? 'lbl-ok' : 'lbl-bad'}">${label}</small>` : ''}</td></tr>`;
  }).join('');
  const legend = ZONES.map(z => `<span class="val" style="${zoneStyle(z)}">${z[2] === z[3] ? z[2] : z[0] === 50 ? '&lt;P3 · &gt;P97' : `${z[2]} · ${z[3].slice(1)}`}</span>`).join('');
  return `<table class="gt"><thead><tr><th>อายุ / วันที่</th><th>${UNITS[metric]}<small>ต่างจาก P50</small></th><th>P50<small>P3–P97</small></th><th>เปอร์เซ็นไทล์</th></tr></thead><tbody>${body}</tbody></table>${pts.length > S.trows ? `<button type="button" class="link" data-trows>ดูเพิ่ม (เหลือ ${pts.length - S.trows})</button>` : ''}
    <div class="legend2" style="margin-top:8px">${legend}</div>
    ${criteria(metric, pts[0])}
    <div class="hint">สีบอกตำแหน่งเทียบเส้นกราฟ · คำประเมินใช้เกณฑ์ SD ของ WHO เด็กหญิง (ไม่ใช่เกณฑ์กรมอนามัยไทย) · ไม่ใช่การวินิจฉัย</div>`;
}
function chart() {
  const metric = S.metric, unit = UNITS[metric];
  const pts = points(metric);
  if (!pts.length) return '<div class="hint">ยังไม่มีข้อมูล</div>';
  const end = Math.max(pts[pts.length - 1].mo + 3, 12);
  const start = S.range === 'recent' ? Math.max(0, end - 42) : 0;
  const shown = pts.filter(p => p.mo >= start);
  const ref = BANDS.flatMap(([name, color, zs]) => zs.map(z => {
    const line = [];
    for (let i = 0; i <= 60; i++) {
      const mo = start + (end - start) * i / 60, p = Calc.lms(metric, mo);
      if (p) line.push([mo, Calc.atZ(p, z)]);
    }
    return { name, color, line };
  }));
  const all = [...shown.map(p => p.v), ...ref.flatMap(r => r.line.map(x => x[1]))];
  const lo = Math.floor(Math.min(...all) * 0.97), hi = Math.ceil(Math.max(...all) * 1.02);
  const W = 360, H = 260, L = 30, R = 8, T = 8, B = 22;
  const x = mo => L + (mo - start) / (end - start) * (W - L - R), y = v => T + (hi - v) / (hi - lo) * (H - T - B);
  const path = a => a.map((q, i) => (i ? 'L' : 'M') + x(q[0]).toFixed(1) + ' ' + y(q[1]).toFixed(1)).join('');
  const step = Math.max(1, Math.round((hi - lo) / 5 / (hi - lo > 40 ? 10 : 1)) * (hi - lo > 40 ? 10 : 1));
  let grid = '';
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) grid += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${L - 4}" y="${y(v) + 4}" text-anchor="end">${v}</text>`;
  const ystep = end - start > 72 ? 24 : 12;
  for (let m = Math.ceil(start / ystep) * ystep; m <= end; m += ystep) grid += `<text x="${x(m)}" y="${H - 6}" text-anchor="middle">${m / 12} ปี</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="กราฟ ${unit} ตามอายุ">${grid}
    ${ref.map(r => r.line.length ? `<path d="${path(r.line)}" fill="none" stroke="${r.color}" stroke-width="${r.name === '50%' ? 1.8 : 1.1}"/>` : '').join('')}
    <path d="${path(shown.map(p => [p.mo, p.v]))}" fill="none" stroke="var(--ink)" stroke-width="2.5" stroke-linejoin="round"/>
    ${shown.map(p => `<circle cx="${x(p.mo).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="3.5" fill="var(--ink)"/><circle cx="${x(p.mo).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="9" fill="transparent" data-tip="${esc(`${th(p.date)} · ${short(p.v.toFixed(1))} ${unit} ${ordinal(Calc.percentile(metric, p.mo, p.v))}`)}"/>`).join('')}
  </svg><div class="legend">${BANDS.map(([n, c]) => `<span><i style="background:${c}"></i>${n}</span>`).join('')}</div><div class="hint" id="tip">เส้นเข้มคือน้อง แตะจุดเพื่อดูค่า · เกณฑ์ WHO เด็กหญิง (ไม่ใช่เกณฑ์กรมอนามัยไทย)</div>`;
}
function viewGrowth() {
  const seg = (key, list) => `<div class="seg">${list.map(([v, n]) => `<button type="button" data-${key}="${v}" aria-pressed="${S[key] === v}">${n}</button>`).join('')}</div>`;
  const form = formHtml('growth');
  const graph = `<div class="card"><h2>📈 การเติบโตเทียบเกณฑ์</h2>${seg('metric', [['height', 'ส่วนสูง'], ['weight', 'น้ำหนัก'], ['bmi', 'BMI'], ...(S.data.growth.some(r => r.head > 0) ? [['head', 'รอบศีรษะ']] : [])])}${seg('view', [['chart', '📈 กราฟ'], ['table', '📋 ตาราง']])}${S.view === 'chart' ? seg('range', [['recent', '3 ปีล่าสุด'], ['all', 'ตั้งแต่เกิด']]) + chart() : pctTable()}${S.metric === 'weight' ? '<div class="hint">WHO มีเกณฑ์น้ำหนักตามอายุถึง 10 ปี หลังจากนั้นให้ดู BMI</div>' : ''}</div>`;
  const hist = history('growth', rows('growth'), r => {
    const a = Calc.age(birth(), r.date), b = Calc.bmi(num(r.weight), num(r.height));
    return [`${th(r.date)}<small>${a.y} ปี ${a.m} เดือน${r.note ? ' · ' + esc(r.note) : ''}</small>`, `${r.height ? short(r.height) + ' ซม.' : ''} ${r.weight ? short(r.weight) + ' กก.' : ''}<small>${b ? 'BMI ' + nf(b, 1) : ''}${r.head ? ' รอบศีรษะ ' + short(r.head) : ''}</small>`];
  });
  $('#view').innerHTML = S.editing ? form : tiles() + form + graph + hist;
}

// รูปเอกสารเก็บใน Sheet ส่วนตัว: img{n}_name และชิ้นส่วน img{n}_00, _01, ... (ขึ้นต้นด้วย ':')
function docImages() {
  const p = S.data.profile;
  return Object.keys(p).map(k => /^img(\d+)_name$/.exec(k)?.[1]).filter(Boolean).sort((a, b) => a - b).map(n => {
    const parts = Object.keys(p).filter(k => new RegExp(`^img${n}_\\d+$`).test(k)).sort();
    const src = parts.map(k => String(p[k]).replace(/^:/, '')).join('');
    return { n, name: String(p[`img${n}_name`]).replace(/^:/, ''), tab: String(p[`img${n}_tab`] || 'vaccine').replace(/^:/, ''), src };
  }).filter(d => /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/]+=*$/.test(d.src));
}

function docsCard(tab = 'vaccine', title = '📖 สมุดวัคซีน') {
  const docs = docImages().filter(d => d.tab === tab);
  if (!docs.length) return '';
  const open = docs.find(d => d.n === S.doc);
  return `<div class="card"><h2>${title}</h2><div class="chips">${docs.map(d => `<button type="button" data-doc="${d.n}" aria-pressed="${S.doc === d.n}">${esc(d.name)}</button>`).join('')}</div>
    ${open ? `<div class="docbox"><img src="${open.src}" alt="${esc(open.name)}" data-zoom="1" class="${S.zoom ? 'zoom' : ''}"></div><div class="hint">แตะรูปเพื่อ${S.zoom ? 'ย่อ' : 'ขยาย'} · แตะชื่อปุ่มอีกครั้งเพื่อปิด</div>` : ''}</div>`;
}

function viewVaccine() {
  const list = rows('vaccine'), form = formHtml('vaccine');
  const got = name => list.filter(r => r.vaccine === name || COVERS[r.vaccine]?.includes(name)).pop();
  const done = PLAN.filter(p => got(p[0])).length;
  const plan = `<div class="card"><details><summary>รายการวัคซีนพื้นฐาน — บันทึกแล้ว ${done}/${PLAN.length}</summary>
    <div class="hint">"ยังไม่บันทึก" ไม่ได้แปลว่ายังไม่ฉีด ให้เทียบกับสมุดวัคซีน แล้วแตะเพื่อบันทึก</div>
    <ul>${PLAN.map(([name, when, future]) => { const r = got(name); return `<li class="tap" tabindex="0" role="button" data-plan="${esc(name)}"><span>${esc(name)}${enLine(name)}<small>${when}</small></span><span><span class="tag ${r ? 'ok' : future ? 'soon' : 'none'}">${r ? '✓ ' + th(r.date) : future ? 'ยังไม่ถึง / รอบันทึก' : 'ยังไม่บันทึก'}</span></span></li>`; }).join('')}</ul></details></div>`;
  const hist = history('vaccine', list, r => [`${esc(r.vaccine)}${enLine(r.vaccine)}<small>${esc([r.place, r.brand, r.note].filter(Boolean).join(' · '))}</small>`, `${th(r.date)}<small>${r.next ? 'นัด ' + th(r.next) : ''}</small>`]);
  $('#view').innerHTML = S.editing ? form : docsCard() + upcomingCard() + plan + form + hist;
}

function sos() {
  const p = S.data.profile;
  const tel = s => esc(s).replace(/0\d{1,2}[- ]?\d{3}[- ]?\d{3,4}/g, m => `<a href="tel:${m.replace(/[- ]/g, '')}">${m}</a>`);
  const none = '<span style="font-weight:400;color:var(--mute)">ยังไม่ได้ใส่</span>';
  const item = (label, html) => `<dt>${label}</dt><dd>${html || none}</dd>`;
  const basic = PROFILE.filter(([k]) => !k.startsWith('contact')).map(([k, n]) => item(n, k === 'birth' ? th(p[k]) : p[k] ? tel(p[k]) : ''));
  const contacts = [1, 2].map(n => {
    const name = p[`contact${n}Name`], rel = p[`contact${n}Rel`], phone = p[`contact${n}`];
    const who = [name ? esc(name) : '', rel ? `(${esc(rel)})` : ''].filter(Boolean).join(' ');
    return item(`ติดต่อฉุกเฉิน ${n}`, [who, phone ? tel(phone) : ''].filter(Boolean).join('<br>'));
  });
  const insured = policies().map(x => item(`ประกัน ${esc(x.company)}`, [x.policy && `กรมธรรม์ ${esc(x.policy)}`, x.hotline && `สายด่วน ${phone(x.hotline)}`].filter(Boolean).join('<br>')));
  return `<div class="card sos"><h2>🆘 ข้อมูลฉุกเฉิน</h2><dl>${[...basic, ...contacts, ...insured].join('')}</dl><button type="button" class="link" data-go="settings">แก้ไขข้อมูล</button></div>`;
}
/* ---------- บันทึกแพทย์ ---------- */
// เก็บในแท็บ ข้อมูลส่วนตัว เป็น key dr{n}_{ช่อง} แบบเดียวกับประกัน จึงไม่ต้องแก้ Apps Script
const DR_FIELDS = [['name', 'ชื่อแพทย์'], ['dept', 'แผนก / สาขา'], ['hospital', 'โรงพยาบาล / คลินิก'], ['tel', 'เบอร์โทร', 'tel'], ['schedule', 'ตารางออกตรวจ', 'textarea'], ['note', 'อื่นๆ', 'textarea']];
// ชื่อ id ขึ้นต้น dr_ กันชนกับช่องของฟอร์มประวัติการแพทย์ในหน้าเดียวกัน
const drInputs = () => DR_FIELDS.map(([k, n, type]) => ['dr_' + k, n, type]);
function doctors() {
  const p = S.data.profile;
  return uniq(Object.keys(p).map(k => /^dr(\d+)_/.exec(k)?.[1])).sort((a, b) => a - b)
    .map(n => ({ n, ...Object.fromEntries(DR_FIELDS.map(([k]) => [k, p[`dr${n}_${k}`] || ''])) }))
    .filter(x => DR_FIELDS.some(([k]) => x[k]));
}
function doctorForm(old) {
  return `<form class="${old ? 'card' : ''}" id="drf" novalidate>${old ? BACK + '<h2>✏️ แก้ไขบันทึกแพทย์</h2>' : ''}
    ${drInputs().map((f, i) => field(f, old?.[DR_FIELDS[i][0]] ?? '')).join('')}<button class="primary">${old ? 'บันทึกการแก้ไข' : 'บันทึก'}</button>
    ${old ? '<div class="row" style="margin-top:10px"><button type="button" id="drCancel">ยกเลิก</button><button type="button" id="drRemove" class="danger">ลบแพทย์คนนี้</button></div>' : ''}</form>`;
}
function doctorCards() {
  const item = (label, html) => html ? `<dt>${label}</dt><dd>${html}</dd>` : '';
  const lines = v => esc(v).replace(/\n/g, '<br>');
  const list = doctors();
  // ลิงก์ (เฉพาะ http/https) และเบอร์โทรในข้อความ แตะได้ — ลิงก์แสดงเป็นชื่อสั้นๆ แทน URL ยาว
  const site = u => /facebook\.com|fb\.com|fb\.me/.test(u) ? 'เปิด Facebook' : /lin\.ee|line\.me/.test(u) ? 'เปิด LINE' : /maps\.|\/maps/.test(u) ? 'เปิดแผนที่' : 'เปิดลิงก์';
  const tels = t => t.replace(/(?<![\d-])0\d{1,2}[- ]?\d{3}[- ]?\d{3,4}(?![\d-])/g, n => `<a href="tel:${n.replace(/[- ]/g, '')}">${n}</a>`);
  // split แบบมีวงเล็บ: ชิ้นเลขคี่คือ URL จึงไม่ไปจับตัวเลขข้างใน URL เป็นเบอร์โทร
  const linked = v => lines(v).split(/(https?:\/\/[^\s<]+)/).map((t, i) => i % 2 ? `<a href="${t}" target="_blank" rel="noopener">${site(t)} ↗</a>` : tels(t)).join('');
  // รูปแพทย์ใช้ที่เก็บเดียวกับรูปเอกสาร โดย img{n}_tab = dr{เลขแพทย์}
  const photos = docImages();
  const photo = x => { const d = photos.find(i => i.tab === 'dr' + x.n); return d ? `<img class="drphoto" src="${d.src}" alt="รูป ${esc(x.name || 'แพทย์')}">` : ''; };
  return list.map(x => `<div class="card ins">${photo(x)}<h2>👩‍⚕️ ${esc(x.name || 'แพทย์')}</h2><div class="hint">${esc([x.dept, x.hospital].filter(Boolean).join(' · '))}</div>
    <dl>${item('โทร', x.tel && phone(x.tel))}${item('ออกตรวจ', linked(x.schedule))}${item('อื่นๆ', linked(x.note))}</dl>
    <button type="button" class="link" data-dr="${x.n}">✏️ แก้ไข</button></div>`).join('')
    + `<div class="card"><details><summary>➕ เพิ่มบันทึกแพทย์</summary>${doctorForm()}</details></div>`;
}
function bindDoctor(old) {
  const f = $('#drf');
  if (!f) return;
  const send = async (work, msg) => {
    if (S.busy) return;
    S.busy = true; f.querySelector('.primary').disabled = true;
    try { await work(); S.dr = null; render(); scrollTo(0, 0); toast(msg); }
    catch (e) { toast('บันทึกไม่สำเร็จ: ' + e.message); f.querySelector('.primary').disabled = false; }
    S.busy = false;
  };
  let slot = old?.n;
  f.onsubmit = e => {
    e.preventDefault();
    const long = tooLong(drInputs());
    if (long) return toast(long);
    const row = Object.fromEntries(DR_FIELDS.map(([k]) => [k, $('#f_dr_' + k).value.trim()]));
    if (!Object.values(row).some(Boolean)) return toast('กรอกอย่างน้อย 1 ช่อง');
    send(async () => {
      if (!slot) {
        // โหลดใหม่ก่อนเลือกช่อง กันทับรายการที่เพิ่มจากเครื่องอื่น
        await api('load');
        const used = doctors().map(x => Number(x.n));
        for (slot = 1; used.includes(slot); slot++);
      }
      await saveKeys(Object.fromEntries(Object.entries(row).map(([k, v]) => [`dr${slot}_${k}`, v])));
    }, 'บันทึกแล้ว');
  };
  if ($('#drCancel')) $('#drCancel').onclick = () => { S.dr = null; render(); scrollTo(0, 0); };
  if ($('#drRemove')) $('#drRemove').onclick = e => {
    if (!e.target.dataset.sure) { e.target.dataset.sure = '1'; e.target.textContent = 'แตะอีกครั้งเพื่อลบ (กู้ไม่ได้)'; return; }
    // ถอดรูปออกจากช่องนี้ด้วย ไม่ให้ไปโผล่กับแพทย์คนใหม่ที่ใช้เลขเดิม
    const unlink = docImages().filter(d => d.tab === 'dr' + old.n).map(d => [`img${d.n}_tab`, 'removed']);
    send(() => saveKeys(Object.fromEntries([...DR_FIELDS.map(([k]) => [`dr${old.n}_${k}`, '']), ...unlink])), 'ลบแล้ว');
  };
}

function viewHealth() {
  const doc = doctors().find(x => x.n === S.dr);
  if (doc) { $('#view').innerHTML = doctorForm(doc); return bindDoctor(doc); }
  const all = rows('medical'), types = uniq(all.map(r => r.type));
  const list = S.medType ? all.filter(r => r.type === S.medType) : all;
  const form = formHtml('medical');
  const filter = types.length > 1 ? `<div class="chips">${['', ...types].map(t => `<button type="button" data-med="${esc(t)}" aria-pressed="${S.medType === t}">${t ? esc(t) : 'ทั้งหมด'}</button>`).join('')}</div>` : '';
  const hist = history('medical', list, r => { const x = [r.title, r.type, r.place, r.treatment, r.note].filter(Boolean); return [`${esc(x[0] || 'บันทึก')}<small>${esc(x.slice(1).join(' · '))}</small>`, `${th(r.date)}<small>${r.cost !== '' && r.cost != null ? nf(num(r.cost)) + ' บาท' : ''}${r.next ? '<br>นัด ' + th(r.next) : ''}</small>`]; });
  $('#view').innerHTML = S.editing ? form : sos() + doctorCards() + form + filter + hist;
  bindDoctor();
}

function noteCards(list) {
  if (!list.length) return '<div class="card"><h2>ประวัติ</h2><div class="hint">ยังไม่มีรายการ</div></div>';
  const items = [...list].reverse().slice(0, S.shown);
  return `<div class="hint" style="margin:0 4px 8px">บันทึกทั้งหมด ${list.length} รายการ · ใหม่สุดอยู่บน</div>` + items.map(r => `<div class="card note"><h2>📝 ${esc(r.title || 'บันทึก')}</h2>${r.date ? `<div class="hint" style="margin:0 0 6px">${th(r.date)}</div>` : ''}${r.detail ? `<div class="nbody">${esc(r.detail)}</div>` : ''}<button type="button" class="editbtn" data-edit="note" data-id="${esc(r.id)}">✏️ แก้ไข</button></div>`).join('')
    + (list.length > S.shown ? '<button type="button" class="link" id="more">ดูเพิ่ม</button>' : '');
}

function viewSize() {
  if (S.editing) { $('#view').innerHTML = formHtml(S.editing.kind); return; }
  if (S.prefill) S.log = S.prefill.kind;
  const sizes = latestSizes(), notes = rows('note');
  const seg = `<div class="seg">${[['size', '👕 ขนาด'], ['note', '📝 เรื่องอื่นๆ']].map(([v, n]) => `<button type="button" data-log="${v}" aria-pressed="${S.log === v}">${n} (${rows(v).length})</button>`).join('')}</div>`;
  const body = S.log === 'size'
    ? `${sizes.length ? `<div class="card"><h2>👕 ขนาดปัจจุบัน</h2>${sizeGrid(sizes)}<div class="hint">สีเหลือง = บันทึกเกิน 6 เดือนแล้ว</div></div>` : ''}
      ${formHtml('size')}${history('size', rows('size'), r => [`${esc(r.category || 'ของ')}: <b>${esc(r.size || '–')}</b><small>${esc([r.brand, r.note].filter(Boolean).join(' · '))}</small>`, th(r.date)])}`
    : `${formHtml('note')}${noteCards(notes)}`;
  $('#view').innerHTML = seg + body;
}

/* ---------- แล็บ: 1 ค่า = 1 แถว ---------- */
// [ชื่อรายการ, หน่วย, หมวดตั้งต้น] — ไม่ฝังช่วงอ้างอิงในโค้ด: ของเด็กต่างตามอายุและแล็บ ต้องกรอกจากใบผลจริง
// หมวดตั้งต้นมีแค่ ไขมัน น้ำตาล ที่เหลืออยู่ "อื่นๆ" จนกว่าผู้ใช้จะสร้างหมวดเอง
const FIXED_GROUPS = ['ไขมัน', 'น้ำตาล'];
const TESTS = [
  ['Cholesterol', 'mg/dL', 'ไขมัน'], ['LDL-c', 'mg/dL', 'ไขมัน'], ['HDL-c', 'mg/dL', 'ไขมัน'], ['Triglyceride', 'mg/dL', 'ไขมัน'], ['VLDL-c', 'mg/dL', 'ไขมัน'],
  ['Glucose', 'mg/dL', 'น้ำตาล'], ['HbA1c', '%', 'น้ำตาล'],
  ['Hb', 'g/dL'], ['Hct', '%'], ['RBC', '10^6/µL'], ['MCV', 'fL'], ['MCH', 'pg'], ['MCHC', 'g/dL'], ['RDW-CV', '%'], ['WBC', '/µL'], ['PLT', '10^3/µL'],
  ['Ferritin', 'ng/mL'], ['Serum iron', 'µg/dL'], ['TIBC', 'µg/dL'], ['Transferrin sat', '%'],
  ['AST', 'U/L'], ['ALT', 'U/L'], ['ALP', 'U/L'], ['Albumin', 'g/dL'], ['Total bilirubin', 'mg/dL'], ['BUN', 'mg/dL'], ['Creatinine', 'mg/dL'], ['eGFR', 'mL/min'], ['Uric acid', 'mg/dL']
];
const ALL = 'รวม';
// เว็บใหม่กว่า Apps Script ที่ Deploy ไว้: ข้อมูลจะไม่มี lab
const labReady = () => Array.isArray(S.data.lab);
const has = v => v !== '' && v != null;
const groupOf = test => TESTS.find(t => t[0] === test)?.[2] || labGroups().find(g => g.tests.includes(test))?.name || OTHER;
// หมวดที่สร้างเอง: แท็บข้อมูลส่วนตัว key labg{n}_name และ labg{n}_tests (บรรทัดละรายการ)
const labGroups = () => Object.keys(S.data.profile)
  .map(k => k.match(/^labg(\d+)_name$/)?.[1]).filter(n => n && S.data.profile[`labg${n}_name`])
  .sort((a, b) => a - b)
  .map(n => ({ n, name: String(S.data.profile[`labg${n}_name`]), tests: String(S.data.profile[`labg${n}_tests`] || '').split('\n').filter(Boolean) }));
const allTests = () => uniq([...TESTS.map(t => t[0]), ...labGroups().flatMap(g => g.tests), ...rows('lab').map(r => r.test)]);
const testsIn = group => allTests().filter(n => groupOf(n) === group);

function groupForm(old) {
  // เลือกได้เฉพาะรายการที่ยังอยู่ "อื่นๆ" และของหมวดนี้เอง
  const pick = allTests().filter(n => groupOf(n) === OTHER || old?.tests.includes(n));
  return `<form class="card" id="catf" novalidate>${BACK}<h2>${old ? '✏️ แก้หมวด' : '➕ เพิ่มหมวด'}</h2>
    ${field(['catname', 'ชื่อหมวด'], old?.name || '')}
    <div class="hint">ติ๊กรายการที่จะอยู่ในหมวดนี้</div>
    <div class="picks">${pick.map(n => `<label><input type="checkbox" value="${esc(n)}"${old?.tests.includes(n) ? ' checked' : ''}> ${esc(n)}</label>`).join('')}</div>
    ${field(['catnew', 'รายการใหม่ (คั่นด้วย , )'], '')}
    <button class="primary">${old ? 'บันทึกการแก้ไข' : 'บันทึกหมวด'}</button>
    ${old ? '<div class="row" style="margin-top:10px"><button type="button" id="catRemove" class="danger">ลบหมวดนี้</button></div><div class="hint">ลบหมวดแล้วผลตรวจไม่หาย รายการจะกลับไปอยู่ "อื่นๆ"</div>' : ''}</form>`;
}
function bindGroup(old) {
  const f = $('#catf');
  const send = async (profile, group, msg) => {
    if (S.busy) return;
    S.busy = true;
    try { await saveKeys(profile); S.cat = null; S.group = group; S.test = ''; render(); scrollTo(0, 0); toast(msg); }
    catch (err) { toast('บันทึกไม่สำเร็จ: ' + err.message); }
    S.busy = false;
  };
  f.onsubmit = e => {
    e.preventDefault();
    const name = $('#f_catname').value.trim().slice(0, 30);
    if (!name) return toast('ใส่ชื่อหมวด');
    if ([ALL, 'รวมทุกค่า', OTHER, ...FIXED_GROUPS, ...labGroups().filter(g => g.n !== old?.n).map(g => g.name)].includes(name)) return toast('มีหมวดชื่อนี้แล้ว');
    const added = $('#f_catnew').value.split(',').map(x => x.trim().slice(0, 60)).filter(Boolean);
    const taken = added.find(x => ![OTHER, old?.name].includes(groupOf(x)));
    if (taken) return toast(`${taken} อยู่หมวด ${groupOf(taken)} แล้ว`);
    const tests = uniq([...[...f.querySelectorAll('.picks input:checked')].map(i => i.value), ...added]).join('\n');
    if (!tests) return toast('เลือกหรือพิมพ์รายการอย่างน้อย 1 รายการ');
    if (tests.length > 1000) return toast('รายการในหมวดนี้ยาวเกินไป แบ่งเป็นหลายหมวด');
    let n = old?.n;
    if (!n) for (n = 1; S.data.profile[`labg${n}_name`]; n++);
    send({ [`labg${n}_name`]: name, [`labg${n}_tests`]: tests }, name, 'บันทึกหมวดแล้ว');
  };
  const remove = $('#catRemove');
  if (remove) remove.onclick = () => {
    if (!remove.dataset.sure) { remove.dataset.sure = 1; remove.textContent = 'แตะอีกครั้งเพื่อลบ'; return; }
    send({ [`labg${old.n}_name`]: '', [`labg${old.n}_tests`]: '' }, ALL, 'ลบหมวดแล้ว');
  };
}
const hasRef = r => has(r.low) || has(r.high);
// ช่วงของใบผลนั้น ถ้าว่างใช้ของครั้งล่าสุดจากแล็บเดียวกัน (และหน่วยเดียวกัน) — ไม่ระบุแล็บ = ไม่ยืม
const refOf = r => hasRef(r) ? r : r.place ? rows('lab').filter(x => x.test === r.test && x.place === r.place && x.unit === r.unit && hasRef(x)).pop() : undefined;
const refText = r => !r || !hasRef(r) ? '' : has(r.low) && has(r.high) ? `${r.low}–${r.high}` : has(r.high) ? `≤${r.high}` : `≥${r.low}`;
const val = (level, text) => `<span class="val ${level || 'none'}">${text}</span>`;
// ค่าแล็บแสดงตามที่กรอก ไม่ปัดทศนิยม
const labNum = v => has(v) ? String(v) : '–';
function labValue(r) {
  const ref = refOf(r);
  const fl = !ref || !has(r.value) ? 0 : has(ref.low) && r.value < ref.low ? -1 : has(ref.high) && r.value > ref.high ? 1 : 0;
  return val(ref && has(r.value) ? (fl ? 'over' : 'ok') : '', labNum(r.value) + (fl < 0 ? '↓' : fl > 0 ? '↑' : ''));
}
const dm = iso => { if (!iso) return '–'; const [y, m, d] = iso.split('-').map(Number); return `${d} ${MON[m - 1]} ${String(y + 543).slice(2)}`; };

// ตารางเทียบ: คอลัมน์ละวัน ล่าสุดอยู่ซ้าย แสดง 3 วัน กดขยายแล้วเลื่อนแนวนอนได้ คอลัมน์รายการอยู่กับที่
const SHOWN_COLS = 3;
const wide = new Set();
function matrix(title, lines) {
  const all = lines.flatMap(l => l.list);
  const cols = uniq(all.map(r => r.date)).sort().reverse();
  if (!cols.length) return `<div class="card"><h2>${esc(title)}</h2><div class="hint">ยังไม่มีผลบันทึก</div></div>`;
  const open = wide.has(title), shown = open ? cols : cols.slice(0, SHOWN_COLS);
  const head = shown.map(d => `<th>${dm(d)}${uniq(all.filter(r => r.date === d).map(r => r.place)).map(p => `<small>${esc(p)}</small>`).join('')}</th>`).join('');
  const cells = l => {
    // รายการที่ไม่ได้ตรวจในวันที่แสดง ยังต้องเห็นค่าล่าสุด
    const last = l.list.at(-1);
    if (!shown.some(d => l.list.some(r => r.date === d))) return `<td class="older" colspan="${shown.length}">${labValue(last)}<small>ตรวจล่าสุด ${dm(last.date)}</small></td>`;
    return shown.map(d => `<td>${l.list.filter(r => r.date === d).map(labValue).join('<br>') || '–'}</td>`).join('');
  };
  const body = lines.map(l => `<tr class="tap" tabindex="0" data-test="${esc(l.name)}"><td>${esc(l.name)}<small>${esc(l.range || '–')}</small>${l.unit ? `<small>${esc(l.unit)}</small>` : ''}</td>${cells(l)}</tr>`).join('');
  const more = cols.length > SHOWN_COLS ? `<button type="button" class="link" data-wide="${esc(title)}" aria-expanded="${open}">${open ? 'ย่อ' : `ดูทั้งหมด ${cols.length} ครั้ง`}</button>${open ? '<div class="hint">ปัดตารางไปทางซ้ายเพื่อดูค่าเก่า</div>' : ''}` : '';
  return `<div class="card"><h2>${esc(title)}</h2><div class="mx"><table><tr><th>รายการ</th>${head}</tr>${body}</table></div>${more}</div>`;
}
function labLines(list) {
  return uniq([...TESTS.map(t => t[0]), ...list.map(r => r.test)]).map(name => {
    const one = list.filter(r => r.test === name);
    return one.length && { name, unit: one.at(-1).unit, list: one, range: refText(refOf(one.at(-1))) };
  }).filter(Boolean);
}

// กราฟแนวโน้ม: แยกเส้นตามแล็บ เส้นประคือช่วงอ้างอิงของผลล่าสุด
const LAB_COLORS = ['#087a68', '#d6246e', '#0b6fd0', '#b26a00', '#6a3fb5', '#546e7a'];
function labChart(list, unit, ref) {
  const pts = list.filter(r => has(r.value) && r.date);
  if (!pts.length) return '<div class="hint">ยังไม่มีข้อมูล</div>';
  const t = d => Calc.days('2000-01-01', d);
  let x0 = Math.min(...pts.map(p => t(p.date))), x1 = Math.max(...pts.map(p => t(p.date)));
  if (x0 === x1) { x0 -= 15; x1 += 15; }
  const band = ref ? [ref.low, ref.high].filter(has) : [];
  const vals = [...pts.map(p => p.value), ...band];
  let lo = Math.min(...vals), hi = Math.max(...vals);
  const pad = (hi - lo) * 0.12 || Math.abs(hi) * 0.05 || 1;
  lo -= pad; hi += pad;
  const W = 360, H = 220, L = 46, R = 10, T = 8, B = 22;
  const x = d => L + (t(d) - x0) / (x1 - x0) * (W - L - R), y = v => T + (hi - v) / (hi - lo) * (H - T - B);
  const dec = hi - lo < 5 ? 1 : 0;
  let g = '';
  for (let i = 0; i <= 4; i++) { const v = lo + (hi - lo) * i / 4; g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${L - 4}" y="${y(v) + 4}" text-anchor="end">${v.toFixed(dec)}</text>`; }
  band.forEach(v => { g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#c2185b" stroke-dasharray="5 4"/>`; });
  const first = pts[0].date, last = pts.at(-1).date;
  g += `<text x="${L}" y="${H - 6}">${th(first)}</text>${first !== last ? `<text x="${W - R}" y="${H - 6}" text-anchor="end">${th(last)}</text>` : ''}`;
  const places = uniq(pts.map(p => p.place || 'ไม่ระบุ'));
  const lines = places.map((name, i) => {
    const c = LAB_COLORS[i % LAB_COLORS.length], mine = pts.filter(p => (p.place || 'ไม่ระบุ') === name);
    return `<path d="${mine.map((p, j) => (j ? 'L' : 'M') + x(p.date).toFixed(1) + ' ' + y(p.value).toFixed(1)).join('')}" fill="none" stroke="${c}" stroke-width="2.2"/>` +
      mine.map(p => `<circle cx="${x(p.date).toFixed(1)}" cy="${y(p.value).toFixed(1)}" r="3.5" fill="${c}"/><circle cx="${x(p.date).toFixed(1)}" cy="${y(p.value).toFixed(1)}" r="9" fill="transparent" data-tip="${esc(`${th(p.date)} · ${p.value} ${unit} · ${name}`)}"/>`).join('');
  }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="กราฟแนวโน้ม">${g}${lines}</svg>
    <div class="legend">${places.map((n, i) => `<span><i style="background:${LAB_COLORS[i % LAB_COLORS.length]}"></i>${esc(n)}</span>`).join('')}</div>
    <div class="hint" id="tip">แตะจุดเพื่อดูค่า${band.length ? ' · เส้นประคือช่วงอ้างอิงของผลล่าสุด' : ''}</div>`;
}

const labPlaces = () => uniq([...rows('lab').map(r => r.place), S.data.profile.hospital]);
const unitFor = test => rows('lab').filter(r => r.test === test).pop()?.unit ?? TESTS.find(t => t[0] === test)?.[1] ?? '';

// กรอกทั้งใบ: เลือกวันที่และแล็บครั้งเดียว ช่วงที่เว้นว่างจะไม่ถูกเติมลงข้อมูล
const panelRow = (name, unit) => `<div class="prow">${name === null ? '<input data-p="test" placeholder="ชื่อรายการ" aria-label="ชื่อรายการ" maxlength="60">' : `<b data-name="${esc(name)}">${esc(name)}</b>`}
  <div class="grid4"><input data-p="value" inputmode="decimal" placeholder="ค่า" aria-label="ค่า ${esc(name || '')}"><input data-p="unit" value="${esc(unit)}" placeholder="หน่วย" aria-label="หน่วย ${esc(name || '')}" autocapitalize="none" maxlength="20"><input data-p="low" inputmode="decimal" placeholder="ต่ำสุด" aria-label="ต่ำสุด ${esc(name || '')}"><input data-p="high" inputmode="decimal" placeholder="สูงสุด" aria-label="สูงสุด ${esc(name || '')}"></div></div>`;
function labPanel() {
  const groups = S.group === ALL ? [...FIXED_GROUPS, ...labGroups().map(g => g.name), OTHER] : [S.group];
  const block = (title, names, open) => `<details class="pgroup"${open ? ' open' : ''}><summary>${esc(title)}</summary>${names.map(n => panelRow(n, unitFor(n))).join('')}</details>`;
  return `<div class="card"><details id="panelBox"><summary>📋 กรอกทั้งใบ</summary><form id="panel" novalidate>
    ${field(['pdate', 'วันที่ตรวจ', 'date'], today())}${field(['pplace', 'แล็บ / รพ.', 'combo', labPlaces()], '')}
    <div class="hint">กรอกเฉพาะรายการที่มีผล · ช่วงอ้างอิงให้ลอกจากใบผล ถ้าเว้นว่างจะใช้ของครั้งล่าสุดจากแล็บเดียวกัน</div>
    ${groups.map(g => block(g, testsIn(g), groups.length === 1)).join('')}
    <div id="pmore">${panelRow(null, '')}</div><button type="button" class="link" id="addRow">＋ เพิ่มรายการอื่น</button>
    <button class="primary">บันทึกทั้งใบ</button></form></details></div>`;
}
function bindPanel() {
  const f = $('#panel');
  if (!f) return;
  $('#addRow').onclick = () => $('#pmore').insertAdjacentHTML('beforeend', panelRow(null, ''));
  f.onsubmit = async e => {
    e.preventDefault();
    const date = $('#f_pdate').value, place = $('#f_pplace').value.trim();
    if (!date || date > today()) return toast('ตรวจสอบวันที่ (ใช้ปี ค.ศ.)');
    const list = [];
    for (const row of f.querySelectorAll('.prow')) {
      const get = k => row.querySelector(`[data-p=${k}]`)?.value.trim() || '';
      const test = row.querySelector('[data-name]')?.dataset.name || get('test');
      if (!get('value')) {
        if (get('low') || get('high')) return toast(`${test || 'รายการ'}: ใส่ช่วงแล้วแต่ยังไม่ใส่ค่า`);
        continue;
      }
      if (!test) return toast('ใส่ชื่อรายการ');
      const nums = {};
      for (const k of ['value', 'low', 'high']) {
        const v = get(k).replace(/,/g, '');
        if (v && !(Number(v) >= 0)) return toast(`${test}: ตัวเลขไม่ถูกต้อง`);
        nums[k] = v ? Number(v) : '';
      }
      if (has(nums.low) && has(nums.high) && nums.low > nums.high) return toast(`${test}: ต่ำสุดมากกว่าสูงสุด`);
      row.dataset.id ||= newId();
      list.push({ id: row.dataset.id, date, test, unit: get('unit'), ...nums, place, note: '' });
    }
    if (!list.length) return toast('ยังไม่ได้กรอกค่า');
    if (S.busy) return;
    S.busy = true; f.querySelector('.primary').disabled = true;
    try { await api('saveMany', { kind: 'lab', rows: list }); render(); scrollTo(0, 0); toast(`บันทึก ${list.length} รายการ`); }
    catch (err) { toast('บันทึกไม่สำเร็จ: ' + err.message); f.querySelector('.primary').disabled = false; }
    S.busy = false;
  };
}

function viewLab() {
  if (S.editing) { $('#view').innerHTML = formHtml(S.editing.kind); return; }
  if (!labReady()) {
    $('#view').innerHTML = '<div class="card"><h2>🧪 แล็บ</h2><div>ต้องอัปเดต Apps Script แล้ว <b>Deploy ใหม่</b> ก่อนจึงจะบันทึกผลแล็บได้</div><div class="hint">ถ้า Deploy แล้ว ให้กด ⚙️ > โหลดใหม่</div></div>';
    return;
  }
  const cat = S.cat && labGroups().find(g => g.n === S.cat);
  if (S.cat === 'new' || cat) { $('#view').innerHTML = groupForm(cat || null); return bindGroup(cat || null); }
  const all = rows('lab');
  const mine = labGroups();
  const groups = [...FIXED_GROUPS, ...mine.map(g => g.name), OTHER];
  if (!groups.includes(S.group)) S.group = ALL;
  const chips = `<div class="chips">${[ALL, ...groups].map(g => `<button type="button" data-group="${esc(g)}" aria-pressed="${S.group === g}">${esc(g === ALL ? 'รวมทุกค่า' : g)}</button>`).join('')}<button type="button" data-cat="new">＋ หมวด</button></div>`;
  const legend = `<div class="card"><div class="legend2">${val('ok', 'อยู่ในช่วง')} ${val('over', 'นอกช่วง ↑↓')} ${val('none', 'ไม่มีช่วง')}</div>
    <div class="hint">ล่าสุดอยู่ซ้าย · แตะแถวเพื่อดูแนวโน้มและประวัติ · ช่วงอ้างอิงตามใบผล ไม่ใช่การวินิจฉัย</div></div>`;
  let body;
  if (S.group === ALL) {
    const cards = groups.map(g => [g, labLines(all.filter(r => groupOf(r.test) === g))]).filter(([, l]) => l.length).map(([g, l]) => matrix(g, l)).join('');
    body = cards || '<div class="card"><div class="hint">ยังไม่มีผลแล็บ — เพิ่มได้จาก "กรอกทั้งใบ" หรือ "เพิ่มผลแล็บ" ด้านล่าง</div></div>';
  } else {
    const list = all.filter(r => groupOf(r.test) === S.group);
    const one = list.filter(r => r.test === S.test), last = one.at(-1);
    const own = mine.find(g => g.name === S.group);
    body = matrix(S.group, labLines(list)) + (own ? `<button type="button" class="link" data-cat="${own.n}">✏️ แก้หมวด ${esc(own.name)}</button>` : '') + (last ? `<div class="card" id="detail"><h2>📈 ${esc(S.test)}${last.unit ? ` (${esc(last.unit)})` : ''}</h2>${labChart(one, last.unit, refOf(last))}</div>
      ${history('lab', one, r => [`${th(r.date)}<small>${esc([r.place, r.note].filter(Boolean).join(' · '))}</small>`, `${labValue(r)} ${esc(r.unit)}<small>${esc(refText(refOf(r)) || '–')}</small>`])}` : '');
  }
  $('#view').innerHTML = chips + body + labPanel() + formHtml('lab') + legend;
  bindPanel();
}

function csv() {
  const q = v => `"${String(v ?? '').replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`;
  const blocks = Object.keys(FORMS).map(kind => {
    const cols = uniq(['date', ...FORMS[kind]().map(f => f[0]), ...(kind === 'growth' ? ['head'] : kind === 'note' ? ['category'] : [])]);
    return [q(TITLES[kind]), cols.map(q).join(','), ...rows(kind).map(r => cols.map(c => q(r[c])).join(','))].join('\n');
  });
  const table = (title, lines) => lines.length ? [[q(title), ...lines.map(l => l.map(q).join(','))].join('\n')] : [];
  const p = S.data.profile;
  blocks.unshift(...table('ข้อมูลของน้อง', PROFILE.map(([k, n]) => [n, p[k]])));
  for (const x of policies()) blocks.push(...table(`ประกัน ${x.company}`, INS_FIELDS().map(([k, n]) => [n, x[k]])));
  for (const x of doctors()) blocks.push(...table(`แพทย์ ${x.name}`, DR_FIELDS.map(([k, n]) => [n, x[k]])));
  blocks.push(...table('หมวดแล็บที่สร้างเอง', labGroups().map(g => [g.name, g.tests.join(', ')])));
  blocks.push(...table('สรุปผลประโยชน์ประกัน', String(p.insCompare || '').split('\n').filter(Boolean).map(l => l.split('|'))));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + blocks.join('\n\n')], { type: 'text/csv' }));
  a.download = `BamBam_${today()}.csv`;
  a.click();
}
function viewSettings() {
  const p = S.data.profile;
  $('#view').innerHTML = `${birth() ? BACK : ''}<div class="card"><h2>🎨 ธีม</h2><div class="seg"><button type="button" data-theme-set="pink" aria-pressed="${theme() === 'pink'}">🌸 ชมพู</button><button type="button" data-theme-set="blue" aria-pressed="${theme() === 'blue'}">🐬 ฟ้า</button></div></div>
    <form class="card" id="pf"><h2>ข้อมูลของน้อง</h2>${PROFILE.map(([k, n, type]) => field([k, n, type], p[k] ?? '')).join('')}<button class="primary">บันทึก</button></form>
    <div class="card"><h2>ข้อมูล</h2><div class="row"><button type="button" id="reload">โหลดใหม่</button><button type="button" id="export">สำรองเป็น CSV</button></div>
    <div class="hint">CSV มีข้อมูลฉุกเฉินและเลขกรมธรรม์ เก็บในที่ส่วนตัว · ไม่รวมรูปภาพ</div>
    <button type="button" class="link" id="logout">ตัดการเชื่อมต่อเครื่องนี้</button><div class="hint">${S.synced ? `ซิงก์ล่าสุด ${S.synced.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })} น. · ` : ''}เวอร์ชัน ${VERSION}</div></div>`;
  $$('[data-theme-set]').forEach(b => b.onclick = () => { store.set('theme', b.dataset.themeSet); applyTheme(); viewSettings(); });
  $('#pf').onsubmit = async e => {
    e.preventDefault();
    const long = tooLong(PROFILE);
    if (long) return toast(long);
    const profile = {};
    for (const [k] of PROFILE) profile[k] = $('#f_' + k).value.trim();
    if (!profile.birth) return toast('ใส่วันเกิด');
    try { await api('saveProfile', { profile }); render(); toast('บันทึกแล้ว'); } catch (err) { toast(err.message); }
  };
  $('#reload').onclick = () => refresh(true);
  $('#export').onclick = csv;
  $('#logout').onclick = e => {
    if (!e.target.dataset.sure) { e.target.dataset.sure = '1'; e.target.textContent = 'แตะอีกครั้งเพื่อยืนยัน'; return; }
    store.set('cfg', null); store.set('data', null); S.cfg = S.data = null; go('home');
  };
}

/* ---------- ประกันสุขภาพ ---------- */
// เก็บในแท็บ ข้อมูลส่วนตัว เป็น key ins{n}_{ช่อง} จึงไม่ต้องแก้ Apps Script / Deploy ใหม่
const INS_LIMITS = [['total', 'วงเงินคุ้มครองรวม'], ['room', 'ค่าห้อง + อาหาร ต่อวัน'], ['ipd', 'ผู้ป่วยใน (IPD)'], ['opd', 'ผู้ป่วยนอก (OPD)'], ['surgery', 'ค่าผ่าตัด'], ['accident', 'อุบัติเหตุ'], ['critical', 'โรคร้ายแรง'], ['dental', 'ทันตกรรม']];
const INS_OTHER = 'ชดเชยรายวัน / อื่นๆ';
const FREQ = { 'รายปี': 12, 'ราย 6 เดือน': 6, 'ราย 3 เดือน': 3, 'รายเดือน': 1 };
const INS_FIELDS = () => [['company', 'บริษัทประกัน'], ['plan', 'แผน / ชื่อกรมธรรม์'], ['policy', 'เลขกรมธรรม์'],
  ...INS_LIMITS.map(([k, n]) => [k, `${n} (บาท)`, 'textarea']), ['limitOther', INS_OTHER, 'textarea'],
  ['premium', 'เบี้ยประกันต่องวด (บาท)'], ['freq', 'งวดการจ่าย', 'select', Object.keys(FREQ)], ['due', 'กำหนดจ่ายครั้งถัดไป', 'date'], ['end', 'วันสิ้นสุดความคุ้มครอง', 'date'],
  ['agent', 'ตัวแทน (ชื่อ)'], ['agentTel', 'เบอร์ตัวแทน', 'tel'], ['hotline', 'เบอร์บริษัท / สายด่วน', 'tel'], ['note', 'อื่นๆ (ข้อยกเว้น, ระยะรอคอย, วิธีเคลม)', 'textarea']];

function policies() {
  const p = S.data.profile;
  return Object.keys(p).map(k => /^ins(\d+)_company$/.exec(k)?.[1]).filter(n => n && p[`ins${n}_company`]).sort((a, b) => a - b)
    .map(n => ({ n, ...Object.fromEntries(INS_FIELDS().map(([k]) => [k, p[`ins${n}_${k}`] || ''])) }));
}
const money = v => /^\d[\d,]*(\.\d+)?$/.test(v) ? Number(v.replace(/,/g, '')).toLocaleString('en-US', { minimumFractionDigits: v.includes('.') ? 2 : 0 }) : esc(v);
const phone = v => /^[\d\- ]{4,}$/.test(v) ? `<a href="tel:${v.replace(/[- ]/g, '')}">${esc(v)}</a>` : esc(v);
// บวกเดือนแบบไม่ล้นไปเดือนถัดไป (31 ม.ค. + 1 เดือน = สิ้นเดือน ก.พ.)
function nextDue(iso, months) {
  const [y, m, d] = iso.split('-').map(Number);
  const last = new Date(Date.UTC(y, m - 1 + months + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + months, Math.min(d, last))).toISOString().slice(0, 10);
}
function dueTag(date) {
  const left = Calc.days(today(), date);
  return left < 0 ? ['over', `เลยกำหนด ${-left} วัน`] : left <= SOON_DAYS ? ['soon', left ? `อีก ${left} วัน` : 'วันนี้'] : ['ok', `อีก ${left} วัน`];
}

// ช่องวงเงิน: บรรทัดละรายการ "ชื่อ = จำนวน"; บรรทัดที่ไม่มี = เป็นหมายเหตุ
function limitBlock(label, v) {
  if (!v) return '';
  const lines = String(v).split('\n').map(l => l.trim()).filter(Boolean);
  const kv = (n, a) => `<div class="kv"><span>${n}</span><b>${a}</b></div>`;
  if (lines.length === 1 && !lines[0].includes(' = ')) return `<div class="lim">${kv(`<em>${label}</em>`, money(lines[0]))}</div>`;
  return `<div class="lim"><em>${label}</em>${lines.map(l => { const i = l.indexOf(' = '); return i < 0 ? `<small>${esc(l)}</small>` : kv(esc(l.slice(0, i)), money(l.slice(i + 3))); }).join('')}</div>`;
}

function policyCard(x) {
  const item = (label, html) => html ? `<dt>${label}</dt><dd>${html}</dd>` : '';
  const tag = d => d ? ` <span class="tag ${dueTag(d)[0]}">${dueTag(d)[1]}</span>` : '';
  const limits = INS_LIMITS.filter(([k]) => k !== 'total').map(([k, n]) => limitBlock(n, x[k])).join('') + limitBlock(INS_OTHER, x.limitOther);
  const pay = item('เบี้ยต่องวด', x.premium && `${money(x.premium)}${x.freq ? ' · ' + esc(x.freq) : ''}`) + item('จ่ายครั้งถัดไป', x.due && th(x.due) + tag(x.due)) + item('คุ้มครองถึง', x.end && th(x.end) + tag(x.end));
  const other = item('เลขกรมธรรม์', esc(x.policy)) + item('ตัวแทน', [esc(x.agent), x.agentTel && phone(x.agentTel)].filter(Boolean).join('<br>')) + item('สายด่วน', x.hotline && phone(x.hotline)) + item('หมายเหตุ', esc(x.note).replace(/\n/g, '<br>'));
  const block = (title, body) => body ? `<h3>${title}</h3><dl>${body}</dl>` : '';
  return `<div class="card ins"><h2>🛡️ ${esc(x.company)}</h2>${x.plan ? `<div class="hint">${esc(x.plan)}</div>` : ''}
    ${limitBlock(INS_LIMITS[0][1], x.total)}${block('การจ่ายเบี้ย', pay)}
    <details><summary>รายละเอียด</summary>${limits ? `<h3>วงเงิน (บาท)</h3>${limits}` : ''}${block('ข้อมูลอื่น', other)}
    <div class="row" style="margin-top:10px"><button type="button" data-ins="${x.n}">✏️ แก้ไข</button>${x.due && FREQ[x.freq] ? `<button type="button" data-paid="${x.n}">✓ จ่ายงวดนี้แล้ว</button>` : ''}</div></details></div>`;
}

async function saveKeys(profile) {
  const fresh = Object.keys(profile).some(k => !(k in S.data.profile));
  await api('saveProfile', { profile });
  // key ใหม่ถูก Sheet แปลงชนิดได้ (เลข 0 นำหน้าหาย) บันทึกซ้ำจะเขียนเป็นข้อความตรงตัว
  if (fresh) await api('saveProfile', { profile });
}

// ตารางเปรียบเทียบ: key insCompare ใน Sheet บรรทัดละ 1 แถว คั่นช่องด้วย | แถวแรกเป็นหัวตาราง
function compareCard() {
  const lines = String(S.data.profile.insCompare || '').split('\n').filter(l => l.includes('|')).map(l => l.split('|'));
  if (lines.length < 2) return '';
  const row = (cells, tag) => `<tr>${cells.map(c => `<${tag}>${esc(c)}</${tag}>`).join('')}</tr>`;
  return `<div class="card"><details><summary>⚖️ สรุปผลประโยชน์ (บาท)</summary><div class="cmp"><table>${row(lines[0], 'th')}${lines.slice(1).map(l => row(l, 'td')).join('')}</table></div><div class="hint">++ = ยังมีวงเงินหมวดอื่นแยกต่างหาก · ค่ารักษาเบิกรวมกันได้ไม่เกินที่จ่ายจริง</div></details></div>`;
}

function viewIns() {
  const list = policies(), old = list.find(x => x.n === S.ins);
  const form = `<form class="${old ? 'card' : ''}" id="insf" novalidate>${old ? BACK : ''}${old ? '<h2>✏️ แก้ไขกรมธรรม์</h2>' : ''}<div class="hint">ช่องวงเงินใส่ตัวเลขอย่างเดียว หรือหลายบรรทัดแบบ "ชื่อ = จำนวน"</div>
    ${INS_FIELDS().map(f => field(f, old?.[f[0]] ?? '')).join('')}<button class="primary">${old ? 'บันทึกการแก้ไข' : 'บันทึก'}</button>
    ${old ? '<div class="row" style="margin-top:10px"><button type="button" id="insCancel">ยกเลิก</button><button type="button" id="insRemove" class="danger">ลบกรมธรรม์นี้</button></div>' : ''}</form>`;
  $('#view').innerHTML = old ? form : docsCard('ins', '🪪 บัตรและเอกสารประกัน') + compareCard() + list.map(policyCard).join('') + `<div class="card"><details${list.length ? '' : ' open'}><summary>➕ เพิ่มกรมธรรม์</summary>${form}</details></div>`;
  const f = $('#insf');
  f.querySelectorAll('select').forEach(sel => sel.onchange = () => { $('#' + sel.id + '_o').hidden = sel.value !== OTHER; });
  const send = async (work, msg) => {
    if (S.busy) return;
    S.busy = true; f.querySelector('.primary').disabled = true;
    try { await work(); S.ins = null; render(); scrollTo(0, 0); toast(msg); }
    catch (e) { toast('บันทึกไม่สำเร็จ: ' + e.message); f.querySelector('.primary').disabled = false; }
    S.busy = false;
  };
  let slot = old?.n;
  f.onsubmit = e => {
    e.preventDefault();
    const long = tooLong(INS_FIELDS());
    if (long) return toast(long);
    const row = {};
    for (const [name, , type] of INS_FIELDS()) {
      let v = $('#f_' + name).value.trim();
      if (type === 'select' && v === OTHER) v = $('#f_' + name + '_o').value.trim();
      row[name] = v;
    }
    if (!row.company) return toast('ใส่ชื่อบริษัทประกัน');
    send(async () => {
      if (!slot) {
        // โหลดใหม่ก่อนเลือกช่อง กันทับกรมธรรม์ที่เพิ่มจากเครื่องอื่น
        await api('load');
        for (slot = 1; S.data.profile[`ins${slot}_company`]; slot++);
      }
      await saveKeys(Object.fromEntries(Object.entries(row).map(([k, v]) => [`ins${slot}_${k}`, v])));
    }, 'บันทึกแล้ว');
  };
  if ($('#insCancel')) $('#insCancel').onclick = () => { S.ins = null; render(); scrollTo(0, 0); };
  if ($('#insRemove')) $('#insRemove').onclick = e => {
    if (!e.target.dataset.sure) { e.target.dataset.sure = '1'; e.target.textContent = 'แตะอีกครั้งเพื่อลบ (กู้ไม่ได้)'; return; }
    send(() => saveKeys(Object.fromEntries(INS_FIELDS().map(([k]) => [`ins${old.n}_${k}`, '']))), 'ลบแล้ว');
  };
}

async function markPaid(btn) {
  const x = policies().find(p => p.n === btn.dataset.paid);
  if (!x || S.busy) return;
  const next = nextDue(x.due, FREQ[x.freq]);
  if (!btn.dataset.sure) { btn.dataset.sure = '1'; btn.textContent = `ยืนยัน: งวดหน้า ${th(next)}`; return; }
  S.busy = true; btn.disabled = true;
  try { await saveKeys({ [`ins${x.n}_due`]: next }); render(); toast('เลื่อนกำหนดจ่ายแล้ว'); }
  catch (e) { toast('บันทึกไม่สำเร็จ: ' + e.message); btn.disabled = false; }
  S.busy = false;
}

function setup() {
  $('#view').innerHTML = `<form class="card" id="f"><h2>ตั้งค่าครั้งแรก</h2>
  <label for="url">ลิงก์ Web app จาก Apps Script</label><input id="url" name="username" type="text" inputmode="url" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" required placeholder="https://script.google.com/macros/s/…/exec">
  <label for="key">รหัส (APP_KEY)</label><input id="key" name="password" type="password" autocomplete="current-password" required>
  <button class="primary">เชื่อมต่อ</button><div class="hint">เก็บไว้ในเครื่องนี้ ถ้ามือถือถามให้บันทึกรหัสผ่าน กดบันทึกได้ เครื่องใหม่จะเติมให้</div></form>`;
  $('#f').onsubmit = async e => {
    e.preventDefault();
    const url = $('#url').value.trim();
    if (!/^https:\/\/script\.google\.com\//.test(url)) return toast('ลิงก์ต้องขึ้นต้นด้วย https://script.google.com/');
    S.cfg = { url, key: $('#key').value };
    try { await api('load'); store.set('cfg', S.cfg); render(); }
    catch (err) { S.cfg = null; toast('เชื่อมต่อไม่ได้: ' + err.message); }
  };
}

function header() {
  const p = S.data?.profile;
  if (p?.birth) {
    const a = Calc.age(p.birth, today());
    $('#age').textContent = `${a.y} ขวบ ${a.m} เดือน ${a.d} วัน`;
  } else $('#age').textContent = '';
  // รูปน้องเก็บใน Sheet ส่วนตัว ไม่อยู่ในโค้ดสาธารณะ
  const photo = /^data:image\//.test(p?.avatar || '') ? p.avatar : 'icon-180.png';
  if ($('#avatar').src !== photo) { $('#avatar').src = photo; $('#touch').href = photo; }
}
function render() {
  S.dirty = false;
  const ready = S.cfg && S.data;
  header();
  $('#gear').hidden = !ready;
  $('#nav').innerHTML = !ready ? '' : [['home', '🏠', 'หน้าแรก'], ['growth', '📏', 'เติบโต'], ['vaccine', '💉', 'วัคซีน'], ['health', '🏥', 'สุขภาพ'], ['lab', '🧪', 'แล็บ'], ['size', '📝', 'บันทึก'], ['ins', '🛡️', 'ประกัน']].map(([k, i, n]) => `<button type="button" data-go="${k}" aria-pressed="${S.tab === k}"><i>${i}</i>${n}</button>`).join('');
  if (!S.cfg) return setup();
  if (!S.data) { $('#view').innerHTML = '<div class="card">กำลังโหลดข้อมูล…</div>'; return; }
  if (!birth()) { viewSettings(); return; }
  ({ home: viewHome, growth: viewGrowth, vaccine: viewVaccine, health: viewHealth, lab: viewLab, size: viewSize, ins: viewIns, settings: viewSettings })[S.tab]();
  bindForm();
}

document.addEventListener('click', e => {
  const t = e.target.closest('[data-go],[data-edit],[data-metric],[data-range],[data-view],[data-med],[data-log],[data-plan],[data-size],[data-tip],[data-doc],[data-zoom],[data-ins],[data-dr],[data-paid],[data-group],[data-cat],[data-test],[data-wide],[data-add],[data-trows],[data-back],#more,#themeBtn,#gear');
  if (!t) return;
  const d = t.dataset;
  const redraw = () => { const y = scrollY; render(); scrollTo(0, y); };
  if (t.id === 'themeBtn') { store.set('theme', theme() === 'pink' ? 'blue' : 'pink'); applyTheme(); if (S.tab === 'settings') redraw(); }
  else if (!S.cfg || !S.data) return;
  else if (t.id === 'gear') go('settings');
  else if (d.go) { if (d.logTo) S.log = d.logTo; go(d.go); }
  else if ('back' in d) goBack();
  else if (d.edit) { S.backY = scrollY; S.editing = { kind: d.edit, row: S.data[d.edit].find(r => r.id === d.id) }; render(); scrollTo(0, 0); }
  else if (d.metric) { S.metric = d.metric; S.trows = 5; redraw(); }
  else if (d.range) { S.range = d.range; redraw(); }
  else if (d.view) { S.view = d.view; redraw(); }
  else if (d.med !== undefined) { S.medType = d.med; redraw(); }
  else if (d.log) { S.log = d.log; S.prefill = null; S.shown = 10; redraw(); }
  else if (d.plan) { S.prefill = { kind: 'vaccine', row: { vaccine: d.plan, date: today() } }; render(); $('#form').scrollIntoView(); }
  else if (d.size) {
    const last = latestSizes().find(r => r.category === d.size);
    S.tab = 'size'; S.editing = null; S.prefill = { kind: 'size', row: { category: last.category, brand: last.brand } }; render(); $('#form').scrollIntoView();
  }
  else if (d.tip) $('#tip').textContent = d.tip;
  else if (d.doc) { S.doc = S.doc === d.doc ? null : d.doc; S.zoom = false; redraw(); }
  else if (d.zoom) { S.zoom = !S.zoom; redraw(); }
  else if (d.ins) { S.backY = scrollY; S.ins = d.ins; render(); scrollTo(0, 0); }
  else if (d.dr) { S.backY = scrollY; S.dr = d.dr; render(); scrollTo(0, 0); }
  else if (d.paid) markPaid(t);
  else if ('trows' in d) { S.trows += 5; redraw(); }
  // แตะช่องส่วนสูง/น้ำหนัก: ไปฟอร์มเพิ่มและวางเคอร์เซอร์ที่ช่องนั้น (focus ต้องอยู่ในจังหวะแตะ iPhone จึงเปิดแป้นพิมพ์)
  else if (d.add) { go('growth'); $('#form').scrollIntoView(); $('#f_' + d.add).focus({ preventScroll: true }); }
  else if (d.cat) { S.cat = d.cat; S.backY = scrollY; render(); scrollTo(0, 0); }
  else if (d.group) { S.group = d.group; S.test = ''; S.shown = 10; redraw(); }
  else if (d.test) { S.group = groupOf(d.test); S.test = d.test; S.shown = 10; redraw(); $('#detail')?.scrollIntoView(); }
  else if (d.wide) { wide.has(d.wide) ? wide.delete(d.wide) : wide.add(d.wide); redraw(); }
  else if (t.id === 'more') { S.shown += 40; redraw(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('li.tap,tr.tap,.tile.tap')) e.target.click(); });

async function refresh(say) {
  if (!S.cfg) return;
  try {
    await api('load');
    // ไม่วาดทับฟอร์มที่พิมพ์ค้างอยู่
    if (say || !(S.dirty || document.activeElement?.matches('input,textarea,select'))) render();
    else header();
    if (say) toast('โหลดข้อมูลล่าสุดแล้ว');
  } catch (e) { toast('ออฟไลน์ — แสดงข้อมูลที่เก็บไว้ในเครื่อง'); }
}

document.addEventListener('input', () => { S.dirty = true; });
// ซิงก์ข้ามเครื่อง: ดึงข้อมูลใหม่เมื่อสลับกลับมาที่แอปหรือเน็ตกลับมา
document.addEventListener('visibilitychange', () => { if (!document.hidden && !S.busy && Date.now() - (S.synced || 0) > 10000) refresh(); });
addEventListener('online', () => refresh());

applyTheme();
render();
refresh();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
