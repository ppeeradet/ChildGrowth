// คำนวณอายุ BMI และเปอร์เซ็นไทล์ (วิธี LMS)
const Calc = (() => {
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  const days = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
  const months = (birth, d) => days(birth, d) / 30.4375;
  function age(birth, d) {
    const [y1, m1, d1] = birth.split('-').map(Number), [y2, m2, d2] = d.split('-').map(Number);
    let y = y2 - y1, m = m2 - m1, x = d2 - d1;
    if (x < 0) { m--; x += new Date(Date.UTC(y2, m2 - 1, 0)).getUTCDate(); }
    if (m < 0) { y--; m += 12; }
    return { y, m, d: Math.max(x, 0) };
  }
  const bmi = (w, h) => w > 0 && h > 0 ? w / (h / 100) ** 2 : null;
  function lms(metric, mo) {
    const t = WHO[metric];
    if (mo < t[0][0] || mo > t[t.length - 1][0]) return null;
    let i = 1;
    while (i < t.length - 1 && t[i][0] < mo) i++;
    const a = t[i - 1], b = t[i], f = (mo - a[0]) / (b[0] - a[0]);
    return [1, 2, 3].map(k => a[k] + (b[k] - a[k]) * f);
  }
  const atZ = ([L, M, S], z) => L === 0 ? M * Math.exp(S * z) : M * (1 + L * S * z) ** (1 / L);
  const zOf = ([L, M, S], x) => L === 0 ? Math.log(x / M) / S : ((x / M) ** L - 1) / (L * S);
  function cdf(z) {
    const t = 1 / (1 + 0.2316419 * Math.abs(z));
    const p = 0.3989423 * Math.exp(-z * z / 2) * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return z > 0 ? 1 - p : p;
  }
  function percentile(metric, mo, x) {
    const p = lms(metric, mo);
    return p && x > 0 ? cdf(zOf(p, x)) * 100 : null;
  }
  // อัตราเพิ่มความสูงต่อปี: เส้นแนวโน้มจากทุกค่าใน 24 เดือนล่าสุด (ลดผลของการวัดคลาด)
  function velocity(rows) {
    const h = rows.filter(r => r.height > 0);
    if (h.length < 3) return null;
    const last = h[h.length - 1];
    const use = h.filter(r => days(r.date, last.date) <= 730);
    if (use.length < 3 || days(use[0].date, last.date) < 270) return null;
    const pts = use.map(r => [days(use[0].date, r.date) / 365.25, r.height]);
    const mx = pts.reduce((a, p) => a + p[0], 0) / pts.length, my = pts.reduce((a, p) => a + p[1], 0) / pts.length;
    const cm = pts.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0) / pts.reduce((a, p) => a + (p[0] - mx) ** 2, 0);
    return { cm, from: use[0].date, to: last.date, n: use.length };
  }
  return { days, months, age, bmi, lms, atZ, percentile, velocity };
})();
if (typeof module !== 'undefined') module.exports = Calc;
