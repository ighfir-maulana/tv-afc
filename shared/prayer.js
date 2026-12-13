// Perhitungan jadwal sholat offline (metode Kemenag RI).
// Subuh 20°, Isya 18°, Ashar Syafi'i (bayangan 1x), ihtiyat +2 menit.
(function (global) {
  const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
  const sin = d => Math.sin(rad(d)), cos = d => Math.cos(rad(d)), tan = d => Math.tan(rad(d));
  const asin = x => deg(Math.asin(x)), acos = x => deg(Math.acos(x)), atan2 = (y, x) => deg(Math.atan2(y, x));
  const fix = (a, b) => { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; };

  function julian(y, m, d) {
    if (m <= 2) { y--; m += 12; }
    const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }
  function sun(jd) {
    const D = jd - 2451545.0;
    const g = fix(357.529 + 0.98560028 * D, 360);
    const q = fix(280.459 + 0.98564736 * D, 360);
    const L = fix(q + 1.915 * sin(g) + 0.020 * sin(2 * g), 360);
    const e = 23.439 - 0.00000036 * D;
    const RA = atan2(cos(e) * sin(L), cos(L)) / 15;
    return { decl: asin(sin(e) * sin(L)), eqt: q / 15 - fix(RA, 24) };
  }

  // date: {y,m,d}; opts: {lat,lng,tz,fajr,isha,ihtiyat,koreksi:{nama:menit}}
  function compute(date, opts) {
    const o = Object.assign({ fajr: 20, isha: 18, ihtiyat: 2, imsak: 10, koreksi: {} }, opts);
    const jd = julian(date.y, date.m, date.d) - o.lng / (15 * 24);
    const s = t => sun(jd + t / 24);
    const noon = t => fix(12 - s(t).eqt, 24);
    const angleTime = (angle, t, before) => {
      const { decl } = s(t);
      const T = acos((-sin(angle) - sin(decl) * sin(o.lat)) / (cos(decl) * cos(o.lat))) / 15;
      return noon(t) + (before ? -T : T);
    };
    const asrTime = t => {
      const { decl } = s(t);
      const a = -deg(Math.atan(1 / (1 + tan(Math.abs(o.lat - decl)))));
      return angleTime(a, t, false);
    };
    // dua iterasi untuk presisi
    let t = { subuh: 5, terbit: 6, dzuhur: 12, ashar: 13, maghrib: 18, isya: 18 };
    for (let i = 0; i < 2; i++) {
      t = {
        subuh: angleTime(o.fajr, t.subuh, true),
        terbit: angleTime(0.833, t.terbit, true),
        dzuhur: noon(t.dzuhur),
        ashar: asrTime(t.ashar),
        maghrib: angleTime(0.833, t.maghrib, false),
        isya: angleTime(o.isha, t.isya, false),
      };
    }
    const adj = o.tz - o.lng / 15;
    const out = {};
    for (const k in t) {
      let h = t[k] + adj;
      const ih = k === 'terbit' ? -o.ihtiyat : o.ihtiyat;
      let min = Math.ceil(h * 60 + ih) + (o.koreksi[k] || 0);
      if (k === 'terbit') min = Math.floor(h * 60 + ih) + (o.koreksi[k] || 0);
      out[k] = min; // menit sejak 00:00
    }
    out.imsak = out.subuh - o.imsak + (o.koreksi.imsak || 0);
    out.dhuha = out.terbit + 15 + (o.koreksi.dhuha || 0);
    return out;
  }

  const fmt = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  global.Prayer = { compute, fmt };
  if (typeof module !== 'undefined') module.exports = global.Prayer;
})(typeof window !== 'undefined' ? window : globalThis);
