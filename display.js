(() => {
  const C = window.APP_CONFIG;
  const $ = id => document.getElementById(id);
  const LS_DATA = 'signage.data', LS_OFFSET = 'signage.clockOffset';
  const NAMA = { imsak: 'Imsak', subuh: 'Subuh', terbit: 'Terbit', dhuha: 'Dhuha', dzuhur: 'Dzuhur', ashar: 'Ashar', maghrib: 'Maghrib', isya: 'Isya' };
  const WAJIB = ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya'];
  const HARI = ['Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const HBULAN = ['Muharram', 'Safar', 'Rabiul Awal', 'Rabiul Akhir', 'Jumadil Awal', 'Jumadil Akhir', 'Rajab', "Sya'ban", 'Ramadhan', 'Syawal', "Dzulqa'dah", 'Dzulhijjah'];

  let data = siapkan(JSON.parse(localStorage.getItem(LS_DATA) || 'null'));
  let offset = Number(localStorage.getItem(LS_OFFSET) || 0); // koreksi jam dari server
  let lastSync = 0, today = null, times = null;

  function merge(a, b) { if (!b) return JSON.parse(JSON.stringify(a)); const o = Array.isArray(a) ? [] : {}; for (const k in a) o[k] = a[k]; for (const k in b) o[k] = (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k]) ? merge(a[k], b[k]) : b[k]; return o; }
  function siapkan(d) { return window.KelompokSlide.siapkan(merge(window.DEFAULT_DATA, d)); }
  const now = () => new Date(Date.now() + offset);
  // Jam lokal masjid, terlepas dari zona waktu perangkat
  const local = () => { const d = new Date(now().getTime() + data.lokasi.tz * 3600e3); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), dow: d.getUTCDay(), min: d.getUTCHours() * 60 + d.getUTCMinutes(), sec: d.getUTCSeconds(), date: d }; };
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const p2 = n => String(n).padStart(2, '0');
  const rupiah = n => 'Rp ' + Number(n || 0).toLocaleString('id-ID');

  // ---------- Sinkronisasi ----------
  async function sync() {
    if (!C.SUPABASE_URL || C.SUPABASE_URL.includes('XXXX')) return;
    const h = { apikey: C.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + C.SUPABASE_ANON_KEY, 'Content-Type': 'application/json' };
    try {
      const t0 = Date.now();
      const tr = await fetch(C.SUPABASE_URL + '/rest/v1/rpc/server_time', { method: 'POST', headers: h, body: '{}' });
      if (tr.ok) { const srv = new Date(await tr.json()).getTime(); offset = srv + (Date.now() - t0) / 2 - Date.now(); localStorage.setItem(LS_OFFSET, offset); }
      const r = await fetch(C.SUPABASE_URL + '/rest/v1/config?id=eq.1&select=data', { headers: h, cache: 'no-store' });
      if (!r.ok) throw new Error(r.status);
      const [row] = await r.json();
      if (row && row.data) {
        const raw = JSON.stringify(row.data);
        if (raw !== localStorage.getItem(LS_DATA)) { localStorage.setItem(LS_DATA, raw); data = siapkan(row.data); applyStatic(); buildSlides(); today = null; }
      }
      lastSync = Date.now();
      precache();
    } catch (e) { console.warn('sync gagal, memakai data offline', e); }
  }
  function precache() { // simpan semua media agar tetap tampil tanpa internet
    if (!('caches' in window)) return;
    const urls = [data.masjid.logo, ...data.slides.filter(s => s.url).map(s => s.url)].filter(Boolean);
    caches.open('media').then(c => urls.forEach(u => c.match(u).then(m => m || c.add(u).catch(() => {}))));
  }
  async function mediaUrl(u) { // video lewat blob agar bisa diputar offline
    try { const c = await caches.open('media'); const m = await c.match(u); if (m) return URL.createObjectURL(await m.blob()); } catch (e) {}
    return u;
  }

  // ---------- Tampilan statis ----------
  function applyStatic() {
    const r = document.documentElement.style;
    r.setProperty('--primer', data.tema.primer); r.setProperty('--aksen', data.tema.aksen); r.setProperty('--latar', data.tema.latar);
    $('nama').textContent = data.masjid.nama; $('alamat').textContent = data.masjid.alamat;
    const logo = $('logo'); if (data.masjid.logo) { logo.src = data.masjid.logo; logo.hidden = false; } else logo.hidden = true;
    const items = (data.runningText || []).filter(Boolean);
    $('ticker').innerHTML = items.map(t => `<span>${esc(t)}</span>`).join('').repeat(2);
    tickerX = 0;
  }

  // ---------- Slide ----------
  let slideEls = [], slideIdx = -1, slideTimer = null;
  function slideList() {
    const l = local(), tgl = `${l.y}-${p2(l.m)}-${p2(l.d)}`;
    const tampil = x => x.aktif !== false && (!x.mulai || x.mulai <= tgl) && (!x.selesai || x.selesai >= tgl);
    const ada = data.kelompok.map(k => k.id);
    // slide umum dulu, lalu per kelompok yang sedang aktif
    const list = data.slides.filter(s => ada.indexOf(s.kelompok) < 0 && tampil(s));
    data.kelompok.filter(tampil).forEach(k => data.slides.forEach(s => { if (s.kelompok === k.id && tampil(s)) list.push(Object.assign({ label: k.nama }, s)); }));
    if (data.jumat.khatib) list.push({ jenis: 'jumat', durasi: 12 });
    if (data.kajian && data.kajian.length) list.push({ jenis: 'kajian', durasi: 15 });
    if (data.kas.tampil) list.push({ jenis: 'kas', durasi: 12 });
    if (data.hadits && data.hadits.length) list.push({ jenis: 'hadits', durasi: 12 });
    return list;
  }
  const dalil = s => s.jenis === 'teks' && (s.arab || s.sumber);
  function slideHtml(s) {
    if (dalil(s)) return `<div class="k">${esc(s.label || 'Dalil')}</div><h2>${esc(s.judul)}</h2>${s.arab ? `<div class="arab" lang="ar">${esc(s.arab)}</div>` : ''}<p>${esc(s.isi)}</p><div class="sumber">${esc(s.sumber)}</div>`;
    if (s.jenis === 'teks') return `<div class="k">${esc(s.label || 'Pengumuman')}</div><h2>${esc(s.judul)}</h2><p>${esc(s.isi)}</p>`;
    if (s.jenis === 'jumat') { const j = data.jumat; return `<div class="k">Petugas Jumat ${esc(j.tanggal)}</div><h2>Sholat Jumat</h2><table>
      <tr><td>Khatib</td><td>${esc(j.khatib)}</td></tr><tr><td>Imam</td><td>${esc(j.imam)}</td></tr><tr><td>Muadzin</td><td>${esc(j.muadzin)}</td></tr></table>`; }
    if (s.jenis === 'kajian') return `<div class="k">Jadwal Kajian Rutin</div><h2>Mari menuntut ilmu</h2><table>${data.kajian.map(k => `<tr><td>${esc(k.hari)}, ${esc(k.jam)}</td><td>${esc(k.judul)}${k.pemateri ? ' — ' + esc(k.pemateri) : ''}</td></tr>`).join('')}</table>`;
    if (s.jenis === 'kas') { const k = data.kas; return `<div class="k">Laporan Kas ${esc(k.periode)}</div><h2>Infaq & Shodaqoh</h2><table>
      <tr><td>Pemasukan</td><td>${rupiah(k.masuk)}</td></tr><tr><td>Pengeluaran</td><td>${rupiah(k.keluar)}</td></tr><tr><td>Saldo</td><td>${rupiah(k.saldo)}</td></tr></table>`; }
    if (s.jenis === 'hadits') { const h = data.hadits[Math.floor(Math.random() * data.hadits.length)]; return `<div class="k">Mutiara Hadits</div><h2>“${esc(h.teks)}”</h2><p>${esc(h.sumber)}</p>`; }
    return '';
  }
  function buildSlides() {
    clearTimeout(slideTimer);
    const st = $('stage'); slideEls.forEach(e => muat(e, false)); st.innerHTML = '';
    slideEls = slideList().map(s => {
      const el = document.createElement('div');
      el.className = 'slide ' + (s.jenis === 'gambar' || s.jenis === 'video' ? 'media' + (s.utuh ? ' utuh' : '') : 'teks' + (dalil(s) ? ' dalil' : ''));
      el._s = s;
      if (s.jenis === 'gambar') { el.appendChild(document.createElement('img')); }
      else if (s.jenis === 'video') { const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; el.appendChild(v); }
      else el.innerHTML = slideHtml(s);
      if (el.classList.contains('media') && (s.judul || s.isi)) el.insertAdjacentHTML('beforeend', `<div class="cap">${s.judul ? `<b>${esc(s.judul)}</b>` : ''}${s.isi ? `<span>${esc(s.isi)}</span>` : ''}</div>`);
      st.appendChild(el); return el;
    });
    slideIdx = -1; nextSlide();
  }
  // Hanya slide aktif & berikutnya yang dimuat, agar memori STB tidak penuh oleh puluhan foto.
  function muat(el, ya) {
    const m = el.querySelector('img, video');
    if (!m || !!el._muat === ya) return;
    el._muat = ya;
    if (ya) mediaUrl(el._s.url).then(u => { if (el._muat && !m.getAttribute('src')) m.src = u; else if (u.startsWith('blob:')) URL.revokeObjectURL(u); });
    else { const u = m.getAttribute('src'); m.removeAttribute('src'); if (m.load) m.load(); if (u && u.startsWith('blob:')) URL.revokeObjectURL(u); }
  }
  function nextSlide() {
    clearTimeout(slideTimer);
    if (!slideEls.length) return;
    slideEls.forEach(e => { e.classList.remove('on'); const v = e.querySelector('video'); if (v) { v.autoplay = false; v.pause(); } });
    const lama = slideEls[slideIdx];
    slideIdx = (slideIdx + 1) % slideEls.length;
    const depan = slideEls[(slideIdx + 1) % slideEls.length];
    slideEls.forEach((e, i) => { if (i === slideIdx || e === depan) muat(e, true); else if (e !== lama) muat(e, false); });
    const el = slideEls[slideIdx], s = el._s;
    if (s.jenis === 'hadits') el.innerHTML = slideHtml(s);
    if (dalil(s)) for (let k = 1; k >= .55; k -= .05) { el.style.setProperty('--skala', k); if (el.scrollHeight <= el.clientHeight) break; } // teks panjang mengecil agar muat
    el.classList.add('on');
    const v = el.querySelector('video');
    if (v) { if (v.readyState) v.currentTime = 0; v.autoplay = true; v.play().catch(() => {}); v.onended = nextSlide; slideTimer = setTimeout(nextSlide, Math.max(15, s.durasi || 120) * 1000); }
    else slideTimer = setTimeout(nextSlide, (s.durasi || 10) * 1000);
  }

  // ---------- Jadwal ----------
  function recompute(l) {
    times = Prayer.compute(l, { lat: +data.lokasi.lat, lng: +data.lokasi.lng, tz: +data.lokasi.tz, koreksi: data.koreksi });
    today = `${l.y}-${l.m}-${l.d}`;
    const jumat = l.dow === 5;
    const show = data.ramadhan.aktif ? ['imsak', 'subuh', 'terbit', 'dzuhur', 'ashar', 'maghrib', 'isya'] : ['imsak', 'subuh', 'terbit', 'dhuha', 'dzuhur', 'ashar', 'maghrib', 'isya'].filter(k => k !== 'imsak');
    $('prayers').style.gridTemplateColumns = `repeat(${show.length}, 1fr)`;
    $('prayers').innerHTML = show.map(k => `<div class="p ${WAJIB.includes(k) ? '' : 'minor'}" data-k="${k}"><div class="n">${k === 'dzuhur' && jumat ? 'Jumat' : (k === 'maghrib' && data.ramadhan.aktif ? 'Maghrib · Buka' : NAMA[k])}</div><div class="t">${Prayer.fmt(times[k])}</div></div>`).join('');
    // tanggal
    const d = l.date;
    $('tgl-masehi').textContent = `${HARI[l.dow]}, ${l.d} ${BULAN[l.m - 1]} ${l.y}`;
    $('tgl-hijri').textContent = hijri(d);
  }
  function hijri(d) {
    try {
      const h = new Date(d.getTime() + (data.hijriOffset || 0) * 864e5);
      const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { timeZone: 'UTC', day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(h);
      const g = t => +parts.find(p => p.type === t).value.replace(/\D/g, '');
      return `${g('day')} ${HBULAN[g('month') - 1]} ${g('year')} H`;
    } catch (e) { return ''; }
  }

  // ---------- Fase: normal / adzan / iqamah / sholat ----------
  function phase(l) {
    const t = l.min + l.sec / 60, jumat = l.dow === 5;
    for (const k of WAJIB) {
      const a = times[k];
      const isJumat = jumat && k === 'dzuhur';
      const iq = isJumat ? 0 : (data.iqamah[k] ?? 10);
      const adzanEnd = a + data.durasiAdzan, iqEnd = Math.max(adzanEnd, a + iq), sholatEnd = iqEnd + (isJumat ? data.durasiJumat : data.durasiSholat);
      const nama = isJumat ? 'Jumat' : NAMA[k];
      if (t >= a && t < adzanEnd) return { kind: 'adzan', nama, key: k };
      if (t >= adzanEnd && t < iqEnd) return { kind: 'iqamah', nama, key: k, sisa: (iqEnd - t) * 60, total: (iqEnd - adzanEnd) * 60 };
      if (t >= iqEnd && t < sholatEnd) return { kind: 'sholat', nama, key: k, isJumat };
    }
    return { kind: 'normal' };
  }
  const hms = s => { s = Math.max(0, Math.ceil(s)); return `${p2(Math.floor(s / 3600))}:${p2(Math.floor(s % 3600 / 60))}:${p2(s % 60)}`; };
  const ms = s => { s = Math.max(0, Math.ceil(s)); return `${p2(Math.floor(s / 60))}:${p2(s % 60)}`; };

  function tick() {
    const l = local();
    const key = `${l.y}-${l.m}-${l.d}`;
    if (key !== today) { recompute(l); buildSlides(); }
    $('jam').textContent = `${p2(Math.floor(l.min / 60))}:${p2(l.min % 60)}`;
    $('detik').textContent = p2(l.sec);

    // berikutnya
    const t = l.min + l.sec / 60;
    const order = ['imsak', 'subuh', 'terbit', 'dzuhur', 'ashar', 'maghrib', 'isya'].filter(k => k !== 'imsak' || data.ramadhan.aktif);
    let nk = order.find(k => times[k] > t), nt;
    if (nk) nt = times[nk]; else { nk = order[0]; nt = times[nk] + 1440; }
    const nama = nk === 'dzuhur' && l.dow === 5 ? 'Jumat' : NAMA[nk];
    $('next-name').textContent = nama;
    $('next-count').textContent = hms((nt - t) * 60);
    document.querySelectorAll('.p').forEach(e => { const k = e.dataset.k; e.classList.toggle('next', k === nk); e.classList.toggle('past', times[k] <= t && k !== nk); });

    // banner menjelang adzan
    const stage = $('stage'); let pre = stage.querySelector('.pre');
    const menuju = (nt - t);
    if (WAJIB.includes(nk) && menuju <= data.peringatanMenit) {
      if (!pre) { pre = document.createElement('div'); pre.className = 'pre'; stage.appendChild(pre); }
      pre.textContent = `${Math.ceil(menuju)} menit menuju adzan ${nama}`;
    } else if (pre) { pre.remove(); pre = null; }
    stage.classList.toggle('ada-pre', !!pre);

    // overlay
    const ph = data.modeAcara.aktif ? { kind: 'acara' } : phase(l), ov = $('overlay');
    if (ph.kind === 'normal') { ov.hidden = true; }
    else {
      ov.hidden = false; ov.className = ph.kind;
      $('ov-nama').textContent = data.masjid.nama; $('ov-clock').textContent = $('jam').textContent;
      const lg = $('ov-logo'); lg.hidden = !data.masjid.logo; if (data.masjid.logo && lg.getAttribute('src') !== data.masjid.logo) lg.src = data.masjid.logo;
      if (ph.kind === 'acara') set('Selamat datang', data.modeAcara.judul, '', data.modeAcara.subjudul ? [data.modeAcara.subjudul] : []);
      if (ph.kind === 'adzan') { set('Telah masuk waktu sholat', ph.nama, '', ['Jawab adzan', 'Bersiap untuk sholat']); }
      if (ph.kind === 'iqamah') { set('Menuju iqamah', 'Sholat ' + ph.nama, ms(ph.sisa), ['Luruskan & rapatkan shaf', 'Matikan HP'], 1 - ph.sisa / ph.total); }
      if (ph.kind === 'sholat') set(ph.isJumat ? 'Khutbah & sholat Jumat' : 'Sholat ' + ph.nama + ' berlangsung', 'Harap tenang', '', ph.isJumat ? ['Dilarang berbicara saat khutbah'] : []);
    }
    // info samping
    const j = data.jumat;
    const rows = (judul, list) => `<div class="k">${judul}</div><div class="rows">${list.map(([a, b, cls]) => `<div class="r${cls ? ' ' + cls : ''}"><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;
    const html = data.ramadhan.aktif
      ? rows('Ramadhan', [['Imsak', Prayer.fmt(times.imsak)], ['Berbuka', Prayer.fmt(times.maghrib)]])
      : j.khatib && l.dow >= 4 && l.dow <= 5
        ? rows('Petugas Jumat', [['Khatib', esc(j.khatib)], ['Imam', esc(j.imam)], ['Muadzin', esc(j.muadzin)]])
        : `<div class="k">Jeda iqamah <small>(menit)</small></div><div class="cols">${WAJIB.map(k => `<div class="c${k === nk ? ' on' : ''}"><b>${data.iqamah[k]}</b><span>${NAMA[k]}</span></div>`).join('')}</div>`;
    if ($('info')._h !== html) { $('info').innerHTML = html; $('info')._h = html; }

    // peringatan jam (STB tanpa baterai jam bisa kembali ke tahun lama)
    const w = $('warn');
    if (l.y < 2025) { w.hidden = false; w.textContent = 'Jam perangkat belum benar — sambungkan WiFi atau atur tanggal & jam di Pengaturan'; }
    else if (!navigator.onLine && Date.now() - lastSync > 864e5) { w.hidden = false; w.textContent = 'Offline'; w.style.background = 'rgba(0,0,0,.5)'; }
    else w.hidden = true;
  }
  function set(k, t, c, tips, prog) {
    $('ov-kicker').textContent = k; $('ov-title').textContent = t; $('ov-count').textContent = c;
    $('ov-sub').innerHTML = (tips || []).map(x => `<span>${esc(x)}</span>`).join('');
    $('ov-bar').hidden = prog == null; if (prog != null) $('ov-fill').style.width = Math.min(100, prog * 100) + '%';
  }

  // ---------- Running text (JS agar mulus di STB lambat) ----------
  let tickerX = 0, lastF = 0;
  function frame(ts) {
    const tr = $('ticker'), dt = lastF ? Math.min(100, ts - lastF) : 16; lastF = ts;
    tickerX -= dt * 0.09; const half = tr.scrollWidth / 2;
    if (half && -tickerX >= half) tickerX += half;
    tr.style.transform = `translate3d(${tickerX}px,0,0)`;
    requestAnimationFrame(frame);
  }

  // ---------- Mulai ----------
  applyStatic();
  tick(); setInterval(tick, 1000);
  requestAnimationFrame(frame);
  sync(); setInterval(sync, (C.SYNC_INTERVAL_MIN || 5) * 60e3);
  window.addEventListener('online', sync);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  // muat ulang tiap jam 02:00 agar memori STB tetap segar
  setInterval(() => { const l = local(); if (l.min === 120 && l.sec < 2) location.reload(); }, 1000);
  // tombol keyboard: R = sinkron ulang, N = slide berikut
  document.addEventListener('keydown', e => { if (e.key === 'r') sync(); if (e.key === 'n') nextSlide(); });
})();
