/* SASANDO Lapangan v4.70 – Kamera STA, Mode Jelajah, offline. Data dari SASANDO (Google Apps Script) setelah login; tidak ada data di GitHub.
   Izin kamera, lokasi & kompas hanya diminta saat Kamera atau Jelajah dibuka. */
(function () {
'use strict';
var API = window.SASANDO_URL || '', LS = window.localStorage, JENIS = ['Kontraktor', 'Konsultan supervisi', 'Konsultan perencana', 'Pemerintah daerah', 'Balai / BPJN', 'Satker / PPK', 'Lainnya'];
var S = { t: '', prof: null, data: null, idx: null, pos: null, head: null, kompas: null, watch: null, stream: null, wake: null, mode: 'menu', opsi: { letak: 'kiri', ukuran: 'sedang', sta: 'tepat', peta: true, jbt: true, arah: true, kirim: true }, antreN: 0 };
try { S.opsi = Object.assign(S.opsi, JSON.parse(LS.getItem('lapOpsi') || '{}')); } catch (e) { }
var $ = function (id) { return document.getElementById(id); }, app = $('app');
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function toast(m, ms) { var t = $('toast'); t.innerHTML = m; t.style.display = 'block'; clearTimeout(toast._t); toast._t = setTimeout(function () { t.style.display = 'none'; }, ms || 3000); }
function pad(n, w) { n = String(n); while (n.length < w) n = '0' + n; return n; }
function id3() { return '<div class="id3"><b>Sistem Analisis &amp; Sandingan Data Operasional</b><span>Satker Pelaksanaan Jalan Nasional</span><span>Wilayah II Provinsi NTT</span></div>'; }

/* ---------- penyimpanan lokal (IndexedDB) */
var DB = null;
function db() { return DB ? Promise.resolve(DB) : new Promise(function (ok, no) { var r = indexedDB.open('sasandoLap', 1); r.onupgradeneeded = function () { r.result.createObjectStore('kv'); r.result.createObjectStore('antre', { keyPath: 'uid' }); }; r.onsuccess = function () { DB = r.result; ok(DB); }; r.onerror = function () { no(r.error); }; }); }
function idb(store, mode, fn) { return db().then(function (d) { return new Promise(function (ok, no) { var tx = d.transaction(store, mode), st = tx.objectStore(store), q = fn(st); tx.oncomplete = function () { ok(q && q.result); }; tx.onerror = function () { no(tx.error); }; }); }); }
function kvGet(k) { return idb('kv', 'readonly', function (s) { return s.get(k); }); }
function kvSet(k, v) { return idb('kv', 'readwrite', function (s) { return s.put(v, k); }); }

/* ---------- API */
function api(q) { var u = API + (API.indexOf('?') < 0 ? '?' : '&') + Object.keys(q).map(function (k) { return k + '=' + encodeURIComponent(q[k]); }).join('&');
  return fetch(u, { redirect: 'follow' }).then(function (r) { return r.json(); }).then(function (o) { if (o.err) throw new Error(o.err); return o; }); }
function apiPost(o) { return fetch(API, { method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(o) }).then(function (r) { return r.json(); }).then(function (x) { if (x.err) throw new Error(x.err); return x; }); }

/* ---------- geometri STA */
var R0 = 6371008.8, LAT0 = -9.6, KX = Math.cos(LAT0 * Math.PI / 180) * Math.PI / 180 * R0, KY = Math.PI / 180 * R0;
function xy(lat, lon) { return [lon * KX, lat * KY]; }
function dekode(s) { var i = 0, la = 0, lo = 0, o = []; while (i < s.length) { var b, sh = 0, r = 0; do { b = s.charCodeAt(i++) - 63; r |= (b & 31) << sh; sh += 5; } while (b >= 32); la += (r & 1) ? ~(r >> 1) : (r >> 1); sh = 0; r = 0; do { b = s.charCodeAt(i++) - 63; r |= (b & 31) << sh; sh += 5; } while (b >= 32); lo += (r & 1) ? ~(r >> 1) : (r >> 1); o.push([la / 1e5, lo / 1e5]); } return o; }
function bangunIdx(D) {
  var I = { ruas: {}, seg: [], jbt: [], lsr: D.lsr || [], posko: D.posko || [] };
  (D.ruas || []).forEach(function (r) { if (r.w2 == null) r.w2 = 1; I.ruas[r.id] = r; });
  var adaSta = {};
  Object.keys(D.sta || {}).forEach(function (id) { var x = D.sta[id], P = dekode(x.g), s = x.s; if (P.length < 2 || P.length !== s.length) return; adaSta[id] = 1;
    var Q = P.map(function (p) { return xy(p[0], p[1]); });
    for (var i = 1; i < Q.length; i++) I.seg.push({ id: id, a: Q[i - 1], b: Q[i], sa: s[i - 1] * 100, sb: s[i] * 100, la: P[i - 1], lb: P[i] }); });
  (D.ruas || []).forEach(function (r) { if (adaSta[r.id]) return; (r.g || []).forEach(function (gs) { var P = dekode(gs), Q = P.map(function (p) { return xy(p[0], p[1]); });   /* ruas tanpa STA: garis saja */
    for (var i = 1; i < Q.length; i++) I.seg.push({ id: r.id, a: Q[i - 1], b: Q[i], sa: null, sb: null, la: P[i - 1], lb: P[i] }); }); });
  (D.jbt || []).forEach(function (j) { var p = proyeksi(I, j.lat, j.lon, j.r); if (p && p.d < 300 && p.sta != null) I.jbt.push(Object.assign({ sta: p.sta, rid: p.id }, j)); });
  I.jbt.sort(function (a, b) { return a.sta - b.sta; });
  I.lsr.forEach(function (t) { var p = proyeksi(I, t.lat, t.lon, t.rid); t._sta = p && p.d < 300 ? p.sta : null; t._rid = p ? p.id : t.rid; });
  /* v4.76 J14: IJD ber-STA – terpisah dari ruas nasional (proyeksi nasional tidak berubah), ikut jaringan rute */
  I.ijd = D.ijd || []; I.ijdSeg = []; I.ijdLewat = [];   /* v6.63: jalur yang dilewati tidak lagi diam-diam */
  I.ijd.forEach(function (u, k) { var P = dekode(u.g || ''), s = u.s || []; if (P.length < 2 || P.length !== s.length) { I.ijdLewat.push(u.n || ('#' + k)); return; } var Q = P.map(function (p) { return xy(p[0], p[1]); });
    for (var i = 1; i < Q.length; i++) I.ijdSeg.push({ id: 'IJD:' + k, ijd: k, a: Q[i - 1], b: Q[i], sa: s[i - 1], sb: s[i], la: P[i - 1], lb: P[i] }); });
  I.segG = I.seg.concat(I.ijdSeg);
  return I;
}
function proyeksi(I, lat, lon, hanyaId) {
  var P = xy(lat, lon), best = null;
  for (var i = 0; i < I.seg.length; i++) { var g = I.seg[i]; if (hanyaId && g.id !== hanyaId) continue;
    var ax = g.a[0], ay = g.a[1], dx = g.b[0] - ax, dy = g.b[1] - ay, L2 = dx * dx + dy * dy, t = L2 ? ((P[0] - ax) * dx + (P[1] - ay) * dy) / L2 : 0; t = Math.max(0, Math.min(1, t));
    var qx = ax + t * dx, qy = ay + t * dy, d = Math.hypot(P[0] - qx, P[1] - qy);
    if (!best || d < best.d) best = { d: d, id: g.id, sta: g.sa == null ? null : g.sa + t * (g.sb - g.sa), arah: (Math.atan2(dx, dy) * 180 / Math.PI + 360) % 360, seg: g, q: [qx, qy] }; }
  if (!best && hanyaId) return proyeksi(I, lat, lon);
  return best;
}
function fmtSta(m, mode) { if (m == null) return '–'; var step = +mode; var v = step > 1 ? Math.round(m / step) * step : Math.round(m); return Math.floor(v / 1000) + '+' + pad(v % 1000, 3); }
function staMode() { return S.mode === 'kamera' && ivl() > 0 ? String(ivl()) : (S.opsi && S.opsi.sta) || 'tepat'; }
function selisihSudut(a, b) { var d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; }
function arahTeks(h, segArah) { if (h == null || segArah == null) return ''; var d = selisihSudut(h, segArah); return d <= 60 ? 'Normal' : d >= 120 ? 'Opposite' : 'Menyamping'; }
function iri(rid, sta) { var K = S.data && S.data.kond; if (!K || !K.v[rid]) return null; var v = K.v[rid][Math.floor(sta / 100)]; return v == null || v < 0 ? null : v / 10; }
function iriWarna(v) { return v == null ? '#9CA3AF' : v < 4 ? '#16A34A' : v < 8 ? '#EAB308' : v < 12 ? '#F97316' : '#DC2626'; }
function iriKelas(v) { return v == null ? 'tanpa data' : v < 4 ? 'Baik' : v < 8 ? 'Sedang' : v < 12 ? 'Rusak ringan' : 'Rusak berat'; }

/* ---------- posisi saat ini */
function hitung() {
  var p = S.pos; if (!p || !S.idx) return null;
  var pr = proyeksi(S.idx, p.lat, p.lon), o = { lat: p.lat, lon: p.lon, acc: p.acc, spd: p.spd, d: pr ? pr.d : null };
  if (!pr) { o.luar = true; return o; } var r = S.idx.ruas[pr.id] || { id: pr.id, n: '' };
  o.dekat = pr.d <= 50; o.w2 = !!r.w2; o.luar = !o.dekat || !o.w2; o.sat = r.sat || ''; o.staAda = pr.sta != null;
  o.rid = pr.id; o.ruas = r.n; o.ppk = r.ppk; o.sta = pr.sta; o.segArah = pr.arah; o.titik = pr.q;
  if (!o.dekat) { o.ke = arahMataAngin(p.lat, p.lon, pr.q); }
  var minV = S.tanpaKompas ? 0.8 : 2, h = p.spd > minV && p.head != null ? p.head : (S.mode === 'kamera' && !S.tanpaKompas ? S.kompas : (S.lastHead != null && Date.now() - S.lastHeadT < 120e3 ? S.lastHead : S.kompas));
  if (p.spd > minV && p.head != null) { S.lastHead = p.head; S.lastHeadT = Date.now(); }
  o.head = h; o.sumberArah = h != null && (S.tanpaKompas || (p.spd > 2 && p.head != null)) ? 'GPS' : h != null ? 'kompas' : '';
  o.arah = o.dekat ? arahTeks(h, pr.arah) : ''; o.naik = o.arah === 'Normal' ? true : o.arah === 'Opposite' ? false : null;
  o.lsr = []; o.paket = []; o.diAtas = null; o.jNaik = null; o.jTurun = null;
  o.posko = S.idx.posko.filter(function (t) { var a = xy(t.lat, t.lon), b = xy(p.lat, p.lon); return Math.hypot(a[0] - b[0], a[1] - b[1]) <= 3000; })[0] || null;
  var pj = S.idx.ijdSeg && S.idx.ijdSeg.length ? proyeksi({ seg: S.idx.ijdSeg }, p.lat, p.lon) : null; if (pj && pj.d > 60) { var uj = S.idx.ijd[pj.seg.ijd]; o.ijdJauh = { sub: uj.sub, d: pj.d }; }   /* v6.63: untuk pesan alasan */
  if (pj && pj.d <= 60) { var u = S.idx.ijd[pj.seg.ijd]; o.ijd = { k: pj.seg.ijd, n: u.n, sub: u.sub, kab: u.kab, sta: pj.sta, d: pj.d, perk: u.perk, pk: u.pk || [], len: u.len }; }   /* v4.76 J14 */
  o.lsrDekat = S.idx.lsr.filter(function (t) { var a = xy(t.lat, t.lon), b = xy(p.lat, p.lon); return Math.hypot(a[0] - b[0], a[1] - b[1]) <= 50; })[0] || null;
  if (pr.sta == null) return o;
  var J = S.idx.jbt.filter(function (j) { return j.rid === pr.id; });   /* v4.75 K20: jembatan juga di ruas satker lain */
  o.diAtas = o.dekat ? J.filter(function (j) { return Math.abs(j.sta - pr.sta) <= (j.p || 10) / 2 + 10; })[0] || null : null;
  o.jNaik = J.filter(function (j) { return j.sta > pr.sta + 5; })[0] || null; o.jTurun = J.filter(function (j) { return j.sta < pr.sta - 5; }).pop() || null;
  if (!o.w2) return o;   /* ruas satker lain: identitas, STA & jembatan */
  o.iri = iri(pr.id, pr.sta);
  o.lsr = S.idx.lsr.filter(function (t) { return t._rid === pr.id && t._sta != null && Math.abs(t._sta - pr.sta) <= 1000; }).sort(function (a, b) { return Math.abs(a._sta - pr.sta) - Math.abs(b._sta - pr.sta); });
  o.paket = (S.data.paket || []).filter(function (k) { return (k.ruas || []).indexOf(pr.id) >= 0; });
  var K = S.data.kond; if (K && K.prog && K.prog.d[pr.id]) { var x = K.prog.d[pr.id][Math.floor(pr.sta / 100)]; if (x) o.prog = { th: K.prog.th || '', t: penTeks(x) }; }
  if (K && K.prop && K.prop.d[pr.id]) { var y = K.prop.d[pr.id][Math.floor(pr.sta / 100)]; if (y) o.prop = { th: K.prop.th || '', t: penTeks(y) }; }
  return o;
}
function arahMataAngin(lat, lon, q) { if (!q) return ''; var a = xy(lat, lon), b = (Math.atan2(q[0] - a[0], q[1] - a[1]) * 180 / Math.PI + 360) % 360; return ['utara', 'timur laut', 'timur', 'tenggara', 'selatan', 'barat daya', 'barat', 'barat laut'][Math.round(b / 45) % 8]; }
function jarakTeks(d) { return d == null ? '' : d >= 1000 ? (d / 1000).toFixed(1).replace('.', ',') + ' km' : Math.round(d) + ' m'; }
function satPendek(o) { var s = o.sat || '', m; if (!s && (m = String(o.ppk || '').match(/^PPK\s*(\d)\./))) s = 'Wilayah ' + m[1];   /* v4.74 K7: satker dari nomor PPK */
  m = s.match(/^Wilayah\s*(\d)/i); if (m) return 'PJN ' + (['', 'I', 'II', 'III', 'IV', 'V'][+m[1]] || m[1]); return s ? s.replace(/^Satker\s+/i, '') : 'satker lain'; }
function satTeks(o) { return satPendek(o) + (o.ppk ? ' · ' + o.ppk : ''); }
function pendek(t, n) { t = String(t || ''); return t.length > n ? t.slice(0, n - 1).trim() + '…' : t; }
/* v6.31: jarak dari as hanya ditulis bila > 15 m */
function jarakAs(d) { return d > 15 ? ' · ' + jarakTeks(d) + ' dari as' : ''; }
/* baris status lokasi untuk layar & cap */
function lokasiTeks(o) { if (!o || !o.lat) return { sta: 'STA –', ruas: 'GPS belum terkunci', warna: 'luar' };
  if (o.ijd && (!o.dekat || o.ijd.d + 5 < (o.d == null ? 1e9 : o.d))) return { sta: 'STA ' + fmtSta(o.ijd.sta, staMode()) + (o.ijd.perk ? ' (perk.)' : ''), ruas: 'IJD ' + o.ijd.sub + (o.ijd.kab ? ' · ' + o.ijd.kab : '') + (o.ijd.pk.length ? ' · paket ' + o.ijd.pk.join(', ') : '') + jarakAs(o.ijd.d), warna: 'ok', ijd: 1 };   /* v4.76 J14 */
  if (!o.rid) return { sta: 'STA –', ruas: 'Di luar ruas nasional', warna: 'luar' };
  /* v6.66 butir 7: IJD hanya disebut bila IJD LEBIH DEKAT dari jalan nasional; bila jalan nasional lebih dekat → teks ruas nasional (baris berikut) */
  if (!o.dekat && o.d > 500 && o.ijdJauh && o.ijdJauh.d < o.d) return { sta: 'STA –', ruas: 'Di luar ruas nasional (' + jarakTeks(o.d) + ') · ' + (o.ijdJauh ? 'IJD terdekat ' + o.ijdJauh.sub + ' ' + jarakTeks(o.ijdJauh.d) + ' (di luar 60 m)' : (S.idx && S.idx.ijd && S.idx.ijd.length ? 'tidak ada IJD dalam 60 m' : 'data IJD belum ada di HP – perbarui data offline')), warna: 'luar' };   /* v6.63: STA jalan nasional yang jauh menyesatkan */
  if (!o.dekat) return { sta: o.staAda ? 'STA ' + fmtSta(o.sta, staMode()) : 'STA –', ruas: 'Di luar ruas nasional · ' + (o.staAda ? 'STA ⊥ ' : 'terdekat ') + pendek(o.ruas, 30) + ' (' + satPendek(o) + ') · ' + jarakTeks(o.d) + (o.ke ? ' ke ' + o.ke : ''), warna: 'luar' };   /* v4.75 K18: STA titik tegak lurus terdekat */
  var st = o.staAda ? 'STA ' + fmtSta(o.sta, staMode()) : 'STA –';
  if (!o.w2) return { sta: st, ruas: pendek(o.ruas || o.rid, 40) + jarakAs(o.d) + ' · ' + satTeks(o) + ' (di luar PJN II)', warna: 'luar' };
  return { sta: st, ruas: (o.ruas || o.rid) + jarakAs(o.d), warna: 'ok' }; }
function mulaiGps() { if (S.watch != null) return; if (!navigator.geolocation) { toast('HP ini tidak mendukung GPS di browser.'); return; }
  S.watch = navigator.geolocation.watchPosition(function (g) { var c = g.coords; S.pos = { lat: c.latitude, lon: c.longitude, acc: c.accuracy, spd: c.speed || 0, head: c.heading != null && !isNaN(c.heading) ? c.heading : null, t: g.timestamp, diterima: Date.now() }; S._jejak = (S._jejak || []).slice(-9); S._jejak.push({ lat: c.latitude, lon: c.longitude, w: Date.now() }); perbarui(); },
    function (e) { toast(e.code === 1 ? 'Izin lokasi ditolak. Buka Setelan browser › Izin situs › Lokasi.' : 'GPS belum terkunci: ' + e.message, 5000); }, { enableHighAccuracy: true, maximumAge: 1000, timeout: 20000 }); }
function hentiGps() { if (S.watch != null) navigator.geolocation.clearWatch(S.watch); S.watch = null; }
/* v4.71: izin sensor (iPhone) diminta LANGSUNG di ketukan tombol Kamera/Jelajah; kompas untuk arah, gravitasi untuk orientasi foto */
/* v4.75 K23: pilih wilayah data offline + perkiraan ukuran */
function pilihUnduhan() { if (!navigator.onLine) return toast('Perlu sinyal untuk mengunduh data.', 3000);
  var t = document.createElement('div'); t.id = 'tj'; t.innerHTML = '<div class="tjK"><div class="tjH"><b>⬇ Data offline</b><button id="udX">✕</button></div><div class="muat">Menghitung ukuran…</div></div>'; document.body.appendChild(t); $('udX').onclick = function () { t.remove(); };
  api({ api: 'pilihan', t: S.t }).then(function (P) { var sr = saringData() || { f: '', v: '' }, NM = { pulau: 'Pulau', sat: 'Satker', ppk: 'PPK', kab: 'Kabupaten/kota' };
    var opsi = function (f) { var G = P.pilihan[f] || {}; return Object.keys(G).sort().map(function (v) { return '<option value="' + esc(v) + '"' + (sr.f === f && sr.v === v ? ' selected' : '') + '>' + esc(v) + ' – ' + G[v].ruas + ' ruas · ± ' + G[v].kb + ' kB</option>'; }).join(''); };
    t.querySelector('.tjK').innerHTML = '<div class="tjH"><b>⬇ Data offline</b><button id="udX">✕</button></div><div class="note">Seluruh NTT: ' + P.ruas + ' ruas · ' + P.jbt + ' jembatan · ' + P.lsr + ' longsoran · ± <b>' + P.total + ' kB</b> (data balai lengkap). Pilih wilayah agar lebih ringkas:</div>' +
      '<label><input type="radio" name="udF" value=""' + (!sr.f ? ' checked' : '') + '> Seluruh NTT (± ' + P.total + ' kB)</label>' +
      ['pulau', 'sat', 'ppk', 'kab'].map(function (f) { return '<label><input type="radio" name="udF" value="' + f + '"' + (sr.f === f ? ' checked' : '') + '> ' + NM[f] + '</label><select data-f="' + f + '">' + opsi(f) + '</select>'; }).join('') +
      '<div class="note">Peta dasar (gambar jalan & kota) tidak ikut diunduh – tampil untuk area yang pernah dibuka saat online.</div><button class="btn lebar" id="udOk">⬇ Unduh</button>';
    $('udX').onclick = function () { t.remove(); };
    $('udOk').onclick = function () { var f = (t.querySelector('input[name=udF]:checked') || {}).value || '', v = f ? t.querySelector('select[data-f=' + f + ']').value : '';
      if (f && v) LS.setItem('lapSaring', JSON.stringify({ f: f, v: v })); else LS.removeItem('lapSaring'); t.remove(); unduhData(true).then(function () { if (S.mode === 'menu') lMenu(); }); }; })
    .catch(function (e) { t.remove(); toast('Gagal: ' + esc(e.message), 5000); }); }
/* v4.75 K17: penjelasan metode STA */
function infoSta() { alert('Cara SASANDO menentukan STA\n\n1. Posisi GPS HP diproyeksikan TEGAK LURUS ke garis as ruas nasional terdekat (data RNI/KMZ).\n2. STA dihitung dari titik STA RNI tiap 100 m di ruas itu, lalu dibagi rata per meter di antara dua titik STA.\n3. Bila posisi > 50 m dari as, cap menulis "Di luar ruas nasional" beserta STA titik tegak lurus terdekat dan jaraknya.\n\nKetelitian bergantung pada akurasi GPS (±m tertera di cap) dan ketepatan geometri ruas; di ruas satker lain STA memakai data RNI yang sama. STA ini perkiraan lapangan, bukan hasil ukur.'); }
/* v4.75 K22: izin cukup sekali – periksa dulu, minta semuanya dalam satu ketukan */
function izinStatus() { var q = function (n) { try { return navigator.permissions && navigator.permissions.query ? navigator.permissions.query({ name: n }).then(function (r) { return r.state; }, function () { return '?'; }) : Promise.resolve('?'); } catch (e) { return Promise.resolve('?'); } };
  return Promise.all([q('camera'), q('geolocation')]).then(function (r) { return { kam: r[0], gps: r[1], sensor: !(window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') || (S.izinKompas && S.izinGerak) ? 'granted' : 'prompt' }; }); }
function izinTampil() { var d = $('mIzin'); if (!d) return;
  d.innerHTML = '<div style="display:flex;gap:6px;margin-top:8px"><button class="btn o" id="mIz" style="flex:1;min-width:0;padding:10px 4px;font-size:13px">✓ Periksa izin & sensor</button><button class="btn o" id="mDg" style="flex:1;min-width:0;padding:10px 4px;font-size:13px">🩺 Diagnosis sensor</button></div>';
  $('mIz').onclick = function () { periksaIzin(true); }; $('mDg').onclick = diagSensor;
  if (!S._periksaBuka) { S._periksaBuka = 1; periksaIzin(); } }
/* v6.21: periksa satu per satu – kompas & gerak dinilai dari DATA yang benar-benar masuk, bukan status izin */
var HP = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function cekSensor(ms) { return new Promise(function (ok) { var r = { o: 0, oa: 0, m: 0, h: null, abs: null, a: null, b: null, g: null, gen: 'tidak tersedia' }, gs = null;
  var on = function (e) { if (e.type === 'deviceorientationabsolute') r.oa++; else r.o++; if (e.alpha != null) { r.abs = !!(e.absolute || e.type === 'deviceorientationabsolute'); r.a = Math.round(e.alpha); r.b = Math.round(e.beta); r.g = Math.round(e.gamma); } var h = arahSensor(e, 0); if (h != null) r.h = Math.round(h); };
  var gr = function (e) { var g = e.accelerationIncludingGravity; if (g && g.x != null) r.m++; };
  window.addEventListener('deviceorientationabsolute', on); window.addEventListener('deviceorientation', on); window.addEventListener('devicemotion', gr);
  try { if (window.AbsoluteOrientationSensor) { r.gen = 'menunggu'; gs = new AbsoluteOrientationSensor({ frequency: 10 }); gs.onreading = function () { r.gen = 'ada data'; }; gs.onerror = function (e) { r.gen = 'gagal: ' + e.error.name; }; gs.start(); } } catch (e) { r.gen = 'gagal: ' + e.name; }
  setTimeout(function () { window.removeEventListener('deviceorientationabsolute', on); window.removeEventListener('deviceorientation', on); window.removeEventListener('devicemotion', gr); try { if (gs) gs.stop(); } catch (e) { } ok(r); }, ms || 2500); }); }
function periksaIzin(tampilkanSelalu) { if (!HP && !tampilkanSelalu) return;
  Promise.all([izinStatus(), cekSensor()]).then(function (x) { var z = x[0], s = x[1], bl = function (v) { return v === 'granted' || (v === '?') || false; };
    if (s.m > 0 && s.h == null && s.a == null && /NotReadableError/.test(s.gen)) { S.tanpaKompas = true; if (!S._tkToast) { S._tkToast = 1; toast('HP ini tanpa kompas – arah diambil dari gerak GPS saat berjalan.', 5000); } }   /* v6.22 */
    else if (s.h != null) S.tanpaKompas = false;
    var L = [['kam', 'Kamera', bl(z.kam) || !!S.okKam, z.kam], ['gps', 'Lokasi (GPS)', bl(z.gps) || !!S.pos, z.gps], ['gerak', 'Sensor gerak', s.m > 0, ''], ['kompas', 'Kompas (arah)', s.h != null || !!S.tanpaKompas || (S.kompas != null && Date.now() - S.kompasT < 4000), '']];
    var kurang = L.filter(function (k) { return !k[2]; }); var lama = $('izinM'); if (lama) lama.remove();
    if (!kurang.length) { if (tampilkanSelalu) toast(S.tanpaKompas ? '✓ Kamera, lokasi & sensor gerak berjalan. ➖ Kompas: tidak ada di HP ini.' : '✓ Kamera, lokasi, sensor gerak & kompas berjalan.', S.tanpaKompas ? 6000 : 3000); return; }
    var sensorKurang = kurang.some(function (k) { return k[0] === 'gerak' || k[0] === 'kompas'; }), adaReq = window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function';
    var d = document.createElement('div'); d.id = 'izinM';
    d.innerHTML = '<div class="kartu"><h2>SASANDO perlu izin / sensor</h2>' + L.map(function (k) { return '<div class="izB">' + (k[0] === 'kompas' && S.tanpaKompas ? '➖ Kompas: tidak ada di HP ini' : (k[2] ? '✅ ' : '❌ ') + k[1]) + (k[3] === 'denied' ? ' – <b>diblokir</b>' : k[2] ? '' : ' – belum') + '</div>'; }).join('') +
      (sensorKurang && !adaReq ? '<div class="note">Chrome di HP ini tidak menyediakan jendela izin sensor. Buka Chrome › Setelan › Setelan situs › Sensor gerak, pilih <b>Sites can use motion sensors</b>, lalu ketuk Coba lagi. Bila tetap gagal, ketuk Diagnosis dan kirim hasilnya ke admin.</div>' : '') +
      (kurang.some(function (k) { return k[3] === 'denied'; }) ? '<div class="note">Yang diblokir dibuka lewat ikon 🔒 di bilah alamat atau Setelan situs.</div>' : '') +
      '<button class="btn lebar" id="izOk">Izinkan</button><button class="btn o lebar" id="izUl">Coba lagi</button><button class="btn o lebar" id="izDg">🩺 Diagnosis sensor</button><button class="btn o lebar" id="izX">Nanti</button></div>';
    document.body.appendChild(d);
    var ada = function (n) { return kurang.some(function (k) { return k[0] === n; }); };
    $('izOk').onclick = function () { var p = [];
      if (sensorKurang) { S.izinKompas = null; S.izinGerak = null; izinSensor(); }   /* harus pertama: wajib di dalam ketukan */
      if (ada('kam') && navigator.mediaDevices) p.push(navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(function (st) { S.okKam = 1; st.getTracks().forEach(function (t) { t.stop(); }); }).catch(function () { }));
      if (ada('gps') && navigator.geolocation) p.push(new Promise(function (ok) { navigator.geolocation.getCurrentPosition(function () { ok(); }, function () { ok(); }, { timeout: 15000 }); }));
      Promise.all(p).then(function () { d.remove(); setTimeout(function () { if (S.mode === 'kamera') kompasMulai(); periksaIzin(true); }, 600); }); };
    $('izUl').onclick = function () { d.remove(); if (S.mode === 'kamera') kompasMulai(); periksaIzin(true); };
    $('izDg').onclick = function () { d.remove(); diagSensor(); }; $('izX').onclick = function () { d.remove(); }; }); }
function diagSensor() { var lama = $('izinM'); if (lama) lama.remove(); izinSensor(); toast('Memeriksa sensor 4 detik – putar HP pelan-pelan…', 4000);
  setTimeout(function () { Promise.all([izinStatus(), cekSensor(4000)]).then(function (x) { var z = x[0], s = x[1], m = navigator.userAgent.match(/(Chrome|CriOS|Version)\/([\d.]+)/);
    var t = ['Diagnosis sensor SASANDO', 'Browser: ' + (m ? m[1] + ' ' + m[2] : '?'), 'Kamera: ' + z.kam + ' · Lokasi: ' + z.gps, 'requestPermission: ' + (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission ? 'ada (' + (S.izinKompas == null ? 'belum dijawab' : S.izinKompas ? 'granted' : 'denied') + ')' : 'tidak ada'), 'event orientation: ' + s.o + ' · absolute: ' + s.oa + ' · motion: ' + s.m, 'absolute=' + s.abs + ' alpha=' + s.a + ' beta=' + s.b + ' gamma=' + s.g, 'AbsoluteOrientationSensor: ' + s.gen, 'Arah terbaca: ' + (s.h == null ? 'TIDAK' : s.h + '°'), 'Layar: ' + screen.width + '×' + screen.height + ' · jendela ' + window.innerWidth + '×' + window.innerHeight + ' · dokumen ' + document.documentElement.clientHeight + ' · terpasang ' + (terpasang() ? 'ya' : 'tidak'), navigator.userAgent];
    var d = document.createElement('div'); d.id = 'izinM'; d.innerHTML = '<div class="kartu"><h2>🩺 Diagnosis sensor</h2><pre>' + esc(t.join('\n')) + '</pre><button class="btn o lebar" id="dgX">Tutup</button></div>'; document.body.appendChild(d); $('dgX').onclick = function () { d.remove(); }; }); }, 300); }
function izinSensor() { S.izinSensor = S.izinSensor || []; if (S.izinKompas === true && S.izinGerak === true) return;   /* v4.75 K22: sudah diizinkan di sesi ini */
  try { if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') DeviceOrientationEvent.requestPermission().then(function (r) { S.izinKompas = r === 'granted'; if (S.mode === 'kamera' || S.mode === 'jelajah') kompasMulai(); }).catch(function () { S.izinKompas = false; }); } catch (e) { }
  try { if (window.DeviceMotionEvent && typeof DeviceMotionEvent.requestPermission === 'function') DeviceMotionEvent.requestPermission().then(function (r) { S.izinGerak = r === 'granted'; if (S.mode === 'kamera') kompasMulai(); }).catch(function () { }); } catch (e) { } }
/* v6.19: arah hadap. HP ditegakkan (>30°) = arah kamera belakang (dari alpha/beta/gamma); HP mendatar = arah ujung atas HP + putaran layar. iOS memakai webkitCompassHeading. */
function arahSensor(e, so) {
  if (e.webkitCompassHeading != null) return (e.webkitCompassHeading + so + 360) % 360;
  if (!(e.absolute || e.type === 'deviceorientationabsolute') || e.alpha == null) return null;
  if (e.beta != null && e.gamma != null) { var r = Math.PI / 180, a = e.alpha * r, b = e.beta * r, g = e.gamma * r,
      vx = -Math.cos(a) * Math.sin(g) - Math.sin(a) * Math.sin(b) * Math.cos(g), vy = -Math.sin(a) * Math.sin(g) + Math.cos(a) * Math.sin(b) * Math.cos(g);
    if (Math.hypot(vx, vy) > 0.5) return (Math.atan2(vx, vy) / r + 360) % 360; }
  return (360 - e.alpha + so + 360) % 360; }
function kompasMulai() { kompasHenti();
  var on = function (e) { var h = arahSensor(e, screen.orientation && screen.orientation.angle != null ? screen.orientation.angle : (window.orientation || 0));
    if (h != null) { S.kompas = S.kompas == null ? h : (S.kompas + 0.3 * (((h - S.kompas + 540) % 360) - 180) + 360) % 360; S.kompasT = Date.now();
      if (S.mode === 'jelajah' && (!S.pos || !(S.pos.spd > 2))) jelArahSaja();
      if (S.mode === 'kamera' && (S._kompasG == null || selisihSudut(S.kompas, S._kompasG) >= 3) && Date.now() - (S._kompasGT || 0) > 90) { S._kompasG = S.kompas; S._kompasGT = Date.now(); lapisan(); } } };
  var gr = function (e) { var g0 = e.accelerationIncludingGravity; if (!g0 || g0.x == null) return; var kb = (IOS ? -1 : 1) * (S.opsi.balikSensor ? -1 : 1), g = { x: g0.x * kb, y: g0.y * kb }, ax = Math.abs(g.x), ay = Math.abs(g.y);   /* v4.76 K24: tanda gravitasi iOS terbalik dibanding Android; opsi 'Balik arah sensor' */
    if (ax > 2) { var sisi = g.x > 0 ? 90 : 270; if (sisi !== S.rotSisi) { S.rotSisi = sisi; if (S.opsi.rotMan === 'datar') putarInfo(); } }   /* v4.75 K15 */
    if (ax < 3 && ay < 3) return;   /* HP mendatar di meja: orientasi tidak diubah */
    var r = ay > ax + 2.5 ? (g.y >= 0 ? 0 : 180) : ax > ay + 2.5 ? (g.x > 0 ? 90 : 270) : null;   /* 0 tegak, 90 miring ke kiri (atas HP di kiri), 270 miring ke kanan; v4.74 K4: zona ragu diabaikan */
    if (r == null) return; if (r !== S.rotCalon) { S.rotCalon = r; S.rotCalonT = Date.now(); }
    if (r !== S.rot && Date.now() - S.rotCalonT > 300) { S.rot = r; putarInfo(); } };
  setTimeout(function () { if (S._kompas !== on || (S.kompas != null && Date.now() - S.kompasT < 2000) || !window.AbsoluteOrientationSensor) return;   /* v6.21: cadangan bila event orientasi tidak memberi arah */
    try { var q = new AbsoluteOrientationSensor({ frequency: 10 }); q.onreading = function () { var v = q.quaternion, x = v[0], y = v[1], z = v[2], w = v[3], vx = -2 * (x * z + w * y), vy = -2 * (y * z - w * x);
        if (Math.hypot(vx, vy) <= 0.5) { vx = 2 * (x * y - w * z); vy = 1 - 2 * (x * x + z * z); } on({ webkitCompassHeading: (Math.atan2(vx, vy) * 180 / Math.PI + 360 - (screen.orientation ? screen.orientation.angle : 0)) % 360 }); }; q.onerror = function () { }; q.start(); S._kompasQ = q; } catch (e) { } }, 2000);
  S._kompas = on; S._grav = gr; window.addEventListener('deviceorientationabsolute', on); window.addEventListener('deviceorientation', on); window.addEventListener('devicemotion', gr); }
function kompasHenti() { try { if (S._kompasQ) S._kompasQ.stop(); } catch (e) { } S._kompasQ = null; if (S._kompas) { window.removeEventListener('deviceorientationabsolute', S._kompas); window.removeEventListener('deviceorientation', S._kompas); } if (S._grav) window.removeEventListener('devicemotion', S._grav); }
function sudutLayar() { var a = screen.orientation && screen.orientation.angle != null ? screen.orientation.angle : (window.orientation || 0); return ((+a || 0) % 360 + 360) % 360; }
function putarInfo() { var k = $('kam'); if (k) { var r = rotFoto(), ui = ((S.rot || 0) - sudutLayar() + 360) % 360; if (S.opsi.rotMan === '0') ui = 0; else if (S.opsi.rotMan === 'datar') ui = r;
    k.classList.toggle('mendatar', r === 90 || r === 270); k.classList.toggle('r90', ui === 90); k.classList.toggle('r270', ui === 270);   /* v4.74 K3: ikon & tulisan ikut berputar */
    var b = $('kRotB'); if (b) b.textContent = r === 90 || r === 270 ? '▭ foto mendatar' : '▯ foto tegak'; lapisan(); } }
function wake(on) { try { if (on && navigator.wakeLock) navigator.wakeLock.request('screen').then(function (w) { S.wake = w; }).catch(function () { }); else if (!on && S.wake) { S.wake.release(); S.wake = null; } } catch (e) { } }
document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && (S.mode === 'jelajah' || S.mode === 'kamera')) wake(true); });

/* ---------- panduan pasang PWA (v4.71) */
var BIP = null; window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); BIP = e; var b = $('bPasang'); if (b) b.classList.remove('hide'); });
function terpasang() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; }
function pasangSekarang() { if (!BIP) return; BIP.prompt(); BIP.userChoice.then(function () { BIP = null; }); }
function panduanPasang() { var and = '<ol><li>Buka alamat ini di <b>Chrome</b>.</li><li>Ketuk <b>⋮</b> (kanan atas) › <b>Instal aplikasi</b> (bukan "Buat pintasan").</li><li>Ikon SASANDO muncul di layar utama; sekali ketuk terbuka layar penuh.</li></ol>',
    ios = '<ol><li>Buka alamat ini di <b>Safari</b>.</li><li>Ketuk <b>⬆ Bagikan</b> (bawah) › <b>Tambahkan ke Layar Utama</b> › Tambah.</li><li>Buka dari ikon SASANDO dan login sekali lagi (penyimpanan aplikasi layar utama terpisah dari Safari).</li></ol>';
  var pc = '<ol><li>Buka alamat ini di <b>Chrome</b> atau <b>Edge</b>.</li><li>Klik ikon <b>Instal</b> di ujung kanan bilah alamat.</li></ol>', andro = /Android/.test(navigator.userAgent);
  return '<details class="pasang"' + (IOS || andro ? ' open' : '') + '><summary>📲 Pasang SASANDO (seperti aplikasi)</summary><button class="btn k hide" id="bPasang">Pasang sekarang</button>' +
    (IOS ? '<b>iPhone</b>' + ios : andro ? '<b>Android</b>' + and : '<b>PC / laptop</b>' + pc + '<b>Android</b>' + and + '<b>iPhone</b>' + ios) + '<div class="note">Ikon yang sama membuka aplikasi SASANDO utama dan SASANDO Lapangan.</div></details>'; }

/* ---------- layar */
function layar(m) { S.mode = m; try { if (/^(kamera|jelajah|menu)$/.test(m)) sessionStorage.setItem('lapMode', m); } catch (e) { } $('bKembali').classList.toggle('hide', m === 'menu' || m === 'masuk');
  if (m !== 'kamera') tutupKamera(); if (m !== 'jelajah') tutupJelajah(); if (m !== 'kamera' && m !== 'jelajah' && m !== 'cap') { clearTimeout(S.gpsT); S.gpsT = setTimeout(function () { if (S.mode !== 'kamera' && S.mode !== 'jelajah') hentiGps(); }, 120000); kompasHenti(); wake(false); }   /* v4.75 K22: GPS dibiarkan 2 menit */
  if (m === 'masuk') return lMasuk(); if (m === 'menu') return lMenu(); if (m === 'kamera') { lKamera(); return siapData(function () { if (S.mode === 'kamera') perbarui(); }, true); } if (m === 'jelajah') return siapData(lJelajah); if (m === 'data') return lData(); if (m === 'antre') return lAntre(); if (m === 'cap') return lCap(); if (m === 'fotosaya') return lFotoSaya(); if (m === 'masukan') return lMasukan(); if (m === 'perjalanan') return lPerjalanan(); if (m === 'ujihp') return lUjiHp(); }
function lMasuk(pesan) {   /* v6.16 E: email dulu → PIN atau OTP → profil dari sheet (akun baru isi profil setelah OTP) */
  var AK = akunTerakhir(), kunci = !!(S.t && LS.getItem('lapKunci'));
  if (kunci) { var pf = null; try { pf = JSON.parse(LS.getItem('lapProf') || 'null'); } catch (e) { } if (pf) AK = { email: pf.email || (pf.tingkat === 'penuh' ? 'akun SASANDO' : ''), nama: pf.nama, instansi: pf.instansi }; }
  app.innerHTML = '<div class="kartu"><h2>Masuk SASANDO Lapangan</h2>' + id3() + '<div class="note">Untuk kontraktor, konsultan, pemda & mitra: Kamera STA dan Mode Jelajah ruas jalan nasional PJN Wilayah II NTT.</div>' + (pesan ? '<div class="msg ' + (pesan.ok ? 'ok' : pesan.inf ? 'inf' : 'err') + '">' + pesan.t + '</div>' : '') +
    (AK ? '<div class="kartu" style="margin:10px 0;background:#F3F6FB"><b>Masuk lagi sebagai</b><div style="font-size:16px;margin:4px 0">' + esc(AK.nama || AK.email) + (AK.instansi ? ' · ' + esc(AK.instansi) : '') + '</div><div class="note">' + esc(AK.email) + '</div>' +
      '<button class="btn lebar" id="lLagi">' + (kunci ? '▶ Masuk lagi (1 ketuk)' : 'Lanjut') + '</button><div class="note" style="text-align:center"><a id="lLain">Pakai akun lain</a></div></div>' : '') +
    '<div id="lForm"' + (AK ? ' class="hide"' : '') + '>' +
    '<div class="note" style="margin:10px 0 6px;text-align:center">— masuk / daftar dengan email —</div>' +
    '<label>Email aktif</label><input id="lE" type="email" autocomplete="email" inputmode="email" value="' + esc(AK && !kunci ? AK.email : '') + '">' +
    '<button class="btn lebar" id="lLanjut">Lanjut</button>' +
    '<div id="lPilih" class="hide"><button class="btn lebar" id="lPinB">🔑 Masuk dengan PIN</button><button class="btn o lebar" id="lMasuk" style="margin-top:6px">✉ Kirim kode OTP ke email</button></div>' +
    '<div id="lPin" class="hide"><label>PIN (4–6 angka)</label><input id="lP" type="password" inputmode="numeric" maxlength="6" autocomplete="current-password" style="letter-spacing:6px;font-size:20px;text-align:center"><button class="btn lebar" id="lPinOk">Masuk</button><div class="note" style="text-align:center">Lupa PIN? Pakai kode OTP email, lalu buat PIN baru di menu.</div></div>' +
    '<div id="lOtp" class="hide"><label>Kode OTP (6 digit, berlaku 10 menit)</label><input id="lK" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="••••••" style="letter-spacing:6px;font-size:20px;text-align:center">' +
    '<button class="btn lebar" id="lVerif">Verifikasi &amp; masuk</button><div class="note" style="text-align:center">Tidak menerima? Cek folder Spam, atau kirim ulang setelah 1 menit.</div></div>' +
    '<div id="lProf" class="hide"><div class="msg inf">Email baru – lengkapi profil sekali saja. Data ini dipakai di HP mana pun.</div>' +
    '<label>Nama lengkap</label><input id="lN" autocomplete="name"><label>Jenis</label><select id="lJ">' + JENIS.map(function (j) { return '<option>' + j + '</option>'; }).join('') + '</select>' +
    '<label>Perusahaan / instansi</label><input id="lI" autocomplete="organization"><button class="btn lebar" id="lSimpan">Simpan &amp; masuk</button></div>' +
    '<div class="note" style="margin:14px 0 6px;text-align:center">— atau —</div>' +
    '<button class="btn o lebar" id="lSambung">🔗 Sambungkan akun SASANDO</button><div class="note" style="text-align:center">Untuk pegawai/PPK yang sudah login di aplikasi SASANDO. <a href="index.html?utama=1">Buka SASANDO utama</a></div>' +
    '<button class="btn o lebar" id="lTanpa" style="margin-top:8px">Langsung Pakai (Tanpa Isi Data)</button></div></div>' +
    (terpasang() ? '' : '<div class="kartu">' + panduanPasang() + '</div>');
  if ($('bPasang')) $('bPasang').onclick = pasangSekarang;
  var UA = function () { return (navigator.userAgent.match(/\(([^)]+)\)/) || ['', ''])[1]; }, em = function () { return $('lE').value.trim().toLowerCase(); }, TIKET = '';
  var berhasil = function (o, cara) { if (!o.t) { toast(esc(o.pesan || 'Belum bisa masuk.'), 6000); return; }
    simpanTok(o.t); LS.removeItem('lapKunci'); simpanAkun({ email: o.email, nama: o.nama, instansi: o.instansi, jenis: o.jenis });
    toast(o.nama ? 'Selamat datang kembali, ' + esc(o.nama) + (o.instansi ? ' · ' + esc(o.instansi) : '') : 'Berhasil masuk', 4000);
    if (cara === 'otp' && !o.punyaPin && !LS.getItem('lapPinTanya')) { LS.setItem('lapPinTanya', '1'); S.tawarPin = 1; } muatProfil(); };
  var sibuk = function (b, t) { b.dataset.l = b.dataset.l || b.textContent; b.disabled = !!t; b.textContent = t || b.dataset.l; };
  if ($('lLagi')) $('lLagi').onclick = function () { if (kunci) { LS.removeItem('lapKunci'); muatProfil(); return; } $('lForm').classList.remove('hide'); this.parentNode.classList.add('hide'); $('lE').value = AK.email; $('lLanjut').click(); };
  if ($('lLain')) $('lLain').onclick = function () { $('lForm').classList.remove('hide'); this.closest('.kartu').classList.add('hide'); $('lE').value = ''; $('lE').focus(); };
  $('lSambung').onclick = function () { location.href = 'index.html?menu=lapangan&lapauto=' + (AWAL || 'kamera'); };   /* v6.6 B1 */
  var tandaKunci = function () { if ($('lTanpa')) $('lTanpa').textContent = lewatBatas() ? '🔒 Masuk akun lama (lalu tautkan email)' : teksTanpa; }, teksTanpa = $('lTanpa') ? $('lTanpa').textContent : '';
  tandaKunci(); if (navigator.onLine) api({ api: 'batas' }).then(function (o) { catatBatas(o.batasMs); tandaKunci(); }).catch(function (e) { console.warn('batas email', e); });   /* v6.60 butir 2: tidak diputus; masuk ke layar kunci */
  $('lTanpa').onclick = function () { var b = this; sibuk(b, 'Memproses…');
    api({ api: 'masuk_langsung', nama: 'Tim Lapangan', jenis: 'Lainnya', instansi: 'Lapangan', email: '' }).then(function (o) { simpanTok(o.t); muatProfil(); }).catch(function (x) { sibuk(b); toast('Gagal masuk: ' + esc(x.message), 6000); }); };
  var kirimOtp = function () { var b = $('lMasuk'); sibuk(b, 'Mengirim kode…');
    api({ api: 'kode', email: em() }).then(function () { sibuk(b); b.textContent = '↻ Kirim ulang kode'; $('lPin').classList.add('hide'); $('lOtp').classList.remove('hide'); $('lK').focus(); toast('Kode dikirim ke ' + esc(em()), 5000); })
      .catch(function (x) { sibuk(b); toast(esc(x.message), 6000); }); };
  $('lMasuk').onclick = kirimOtp;
  $('lLanjut').onclick = function () { var b = this; if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(em())) { toast('Isi email aktif.', 4000); return; } sibuk(b, 'Memeriksa…');
    api({ api: 'cekEmail', email: em() }).then(function (o) { sibuk(b); b.classList.add('hide'); $('lE').readOnly = true;
      if (o.nonaktif) { toast('Akun ini dinonaktifkan admin. Hubungi Satker PJN Wilayah II NTT.', 7000); b.classList.remove('hide'); $('lE').readOnly = false; return; }
      $('lPilih').classList.remove('hide');
      if (o.punyaPin && !o.terkunci) { $('lPilih').dataset.ada = 1; $('lPinB').classList.remove('hide'); }
      else { $('lPinB').classList.add('hide'); if (o.terkunci) toast('PIN terkunci (salah 5×) – masuk dengan kode OTP.', 6000); kirimOtp(); }
    }).catch(function (x) { sibuk(b); toast(esc(x.message), 6000); }); };
  $('lPinB').onclick = function () { $('lOtp').classList.add('hide'); $('lPin').classList.remove('hide'); $('lP').focus(); };
  $('lPinOk').onclick = function () { var b = this, p = $('lP').value.replace(/\D/g, ''); if (p.length < 4) { toast('PIN 4–6 angka.', 3000); return; } sibuk(b, 'Memeriksa…');
    api({ api: 'pinMasuk', email: em(), pin: p, ua: UA() }).then(function (o) { berhasil(o, 'pin'); }).catch(function (x) { sibuk(b); $('lP').value = ''; toast(esc(x.message), 6000); if (/terkunci/.test(x.message)) { $('lPinB').classList.add('hide'); $('lPin').classList.add('hide'); } }); };
  $('lVerif').onclick = function () { var b = this, k = $('lK').value.replace(/\D/g, ''); if (k.length !== 6) { toast('Kode harus 6 digit.', 3000); return; } sibuk(b, 'Memeriksa…');
    api({ api: 'verif', email: em(), kode: k, ua: UA() }).then(function (o) { sibuk(b);
      if (o.perluProfil) { TIKET = o.tiket; if (o.jenis) $('lJ').innerHTML = o.jenis.map(function (j) { return '<option>' + esc(j) + '</option>'; }).join(''); ['lPilih', 'lOtp'].forEach(function (x) { $(x).classList.add('hide'); }); $('lProf').classList.remove('hide'); $('lN').focus(); return; }
      berhasil(o, 'otp'); }).catch(function (x) { sibuk(b); toast(esc(x.message), 6000); }); };
  $('lSimpan').onclick = function () { var b = this, nm = $('lN').value.trim(), ins = $('lI').value.trim(); if (nm.length < 3) { toast('Isi nama lengkap.', 3000); return; } if (!ins) { toast('Isi perusahaan / instansi.', 3000); return; } sibuk(b, 'Menyimpan…');
    api({ api: 'profil', tiket: TIKET, nama: nm, jenis: $('lJ').value, instansi: ins, ua: UA() }).then(function (o) { berhasil(o, 'otp'); }).catch(function (x) { sibuk(b); toast(esc(x.message), 6000); }); };
  ['lE', 'lP', 'lK'].forEach(function (x) { $(x).onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); (x === 'lE' ? $('lLanjut') : x === 'lP' ? $('lPinOk') : $('lVerif')).click(); } }; });
}
/* v6.16 E1: akun terakhir di HP – tidak dihapus saat Keluar */
function akunTerakhir() { try { var a = JSON.parse(LS.getItem('lapAkun') || 'null'); return a && a.email ? a : null; } catch (e) { return null; } }
function simpanAkun(a) { if (a && a.email) LS.setItem('lapAkun', JSON.stringify({ email: a.email, nama: a.nama || '', instansi: a.instansi || '', jenis: a.jenis || '' })); }
/* v6.16 E-PIN: buat / ubah / hapus PIN */
function aturPin(punya) { var p = prompt(punya ? 'PIN baru (4–6 angka). Kosongkan lalu OK untuk MENGHAPUS PIN.' : 'Buat PIN 4–6 angka untuk masuk cepat (berlaku di HP mana pun):', ''); if (p === null) return;
  p = String(p).replace(/\D/g, ''); if (p && (p.length < 4 || p.length > 6)) { toast('PIN 4–6 angka.', 4000); return; }
  if (p && prompt('Ulangi PIN:', '') !== p) { toast('PIN tidak sama.', 4000); return; }
  api({ api: 'pinAtur', t: S.t, pin: p, hapus: p ? '' : 1 }).then(function (o) { S.prof.punyaPin = o.punyaPin; LS.setItem('lapProf', JSON.stringify(S.prof)); toast(o.punyaPin ? '✓ PIN tersimpan – lain kali masuk cukup email + PIN.' : 'PIN dihapus.', 5000); if (S.mode === 'kamera') ingatAkunKam(); else if (typeof lMenu === 'function') lMenu(); }).catch(function (x) { toast(esc(x.message), 6000); }); }
/* v6.17 C: akun tanpa email → kaitkan ke email (OTP) + PIN; foto lama dipindah ke akun email */
/* v6.60 butir 2: layar kunci – akun tanpa email TIDAK diputus, tetapi seluruh fitur (kamera, jelajah, foto, masukan, unduh data) ditutup sampai email berhasil ditautkan */
function layarKunci() {
  var h = $('bKembali'); if (h) h.classList.add('hide');
  app.innerHTML = '<div class="kartu" style="border:2px solid #F59E0B;background:#FFFBEB;color:#78350F"><h2>🔒 Fitur ditutup sementara</h2><div class="note" style="color:#78350F">Mulai ' + (infoBatas().tgl || 'sekarang') + ' akun harus memakai email. Akun Anda <b>tidak dihapus</b>: foto dan riwayat lama tetap aman dan ikut pindah. Tautkan email Anda (kode 6 angka dikirim ke email) agar Kamera, Jelajah, dan fitur lain terbuka kembali.</div><button class="btn lebar" id="wKait" style="margin-top:10px">✉ Tautkan email &amp; buat PIN</button><button class="btn o lebar" id="wKel" style="margin-top:6px">Keluar</button></div>';
  $('wKait').onclick = kaitkanEmail;
  $('wKel').onclick = function () { LS.removeItem('lapTok'); LS.removeItem('lapProf'); LS.removeItem('lapKunci'); S.t = ''; lMasuk(); };
}
/* offline: profil tersimpan dari sebelum batas tetap dikunci setelah batas (kecuali grace admin → batasMs = 0) */
function terkunciOffline(p) { return !!(p && p.tingkat === 'langsung' && p.batasMs && Date.now() >= p.batasMs); }
function kaitkanEmail() { if (!navigator.onLine) return toast('Perlu sinyal untuk mengaitkan email.', 4000);
  var P = S.prof || {}, nm = P.nama === 'Tim Lapangan' ? '' : P.nama, ins = P.instansi === 'Lapangan' ? '' : P.instansi;
  var email = (prompt('Email Anda (kode OTP dikirim ke sini):', '') || '').trim().toLowerCase(); if (!email) return;
  if (!nm) { nm = (prompt('Nama lengkap:', '') || '').trim(); if (!nm) return; }
  if (!ins) { ins = (prompt('Nama perusahaan / instansi:', '') || '').trim(); if (!ins) return; }
  toast('Mengirim kode ke ' + esc(email) + '…', 8000);
  api({ api: 'kaitKode', t: S.t, email: email, nama: nm, instansi: ins, jenis: P.jenis || '' }).then(function () {
    var kode = (prompt('Masukkan kode 6 angka yang dikirim ke ' + email + ':', '') || '').replace(/\D/g, ''); if (!kode) throw new Error('Dibatalkan.');
    return api({ api: 'kaitVerif', t: S.t, email: email, kode: kode, ua: navigator.userAgent.slice(0, 60) }); })
  .then(function (o) { if (!o.t) throw new Error(o.pesan || 'Akun belum aktif.'); simpanTok(o.t); simpanAkun(o); LS.setItem('lapMode', '1');
    toast('✓ Akun terkait ke ' + esc(email) + (o.fotoPindah ? ' · ' + o.fotoPindah + ' foto dipindah' : ''), 6000); if (!o.punyaPin) S.tawarPin = 1; muatProfil(); })
  .catch(function (x) { toast(esc(x.message), 6000); }); }
function simpanTok(t) { S.t = t; LS.setItem('lapTok', t); }
/* v6.79 butir 2: batas & masa tenggang dibaca dari pengaturan admin (profil server; batasMs 0 = masa tenggang aktif). Tanpa profil: nilai terakhir di HP ini, lalu bawaan 1 Jan 2027. */
var BATAS_BAWAAN = new Date('2027-01-01T00:00:00+08:00').getTime();
function infoBatas() { var ms = S.prof && S.prof.batasMs; if (ms == null) { var x = LS.getItem('lapBatasMs'); ms = x == null || isNaN(+x) ? BATAS_BAWAAN : +x; } ms = +ms;
  return { grace: ms === 0, lewat: ms > 0 && Date.now() >= ms, sisa: ms > 0 ? Math.max(0, Math.ceil((ms - Date.now()) / 86400000)) : null, tgl: ms > 0 ? new Date(ms).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Makassar' }) : '' }; }
function catatBatas(ms) { if (ms == null || isNaN(+ms)) return; try { LS.setItem('lapBatasMs', String(+ms)); } catch (e) { console.warn('lapBatasMs', e); } }
function lewatBatas() { return infoBatas().lewat; }
function tandaiModeLap(o) { if (o && (o.tingkat === 'lapangan' || o.tingkat === 'langsung')) LS.setItem('lapMode', '1'); else if (o && o.tingkat === 'penuh') LS.removeItem('lapMode'); }   /* v6.17 A: peluncur langsung ke Lapangan */
function layarMuat(t) { return '<div class="muatP"><img src="icon-192-v3.png" alt=""><b>SASANDO</b><span>Sistem Analisis &amp; Sandingan Data Operasional</span><span>Satker Pelaksanaan Jalan Nasional</span><span>Wilayah II Provinsi NTT</span><i></i><small>' + t + '</small></div>'; }   /* v6.21: layar muat seperti SASANDO utama */
function muatProfil(diam) { if (!diam) app.innerHTML = layarMuat('Memeriksa akun…');
  api({ api: 'cek', t: S.t, ua: navigator.userAgent.slice(0, 60) }).then(function (o) { catatBatas(o.batasMs); if (o.wajib) { S.prof = o; if (diam) layar('menu'); layarKunci(); return; } S.prof = o; LS.setItem('lapProf', JSON.stringify(o)); tandaiModeLap(o); if (o.tingkat === 'lapangan' && o.email) simpanAkun(o); $('hdrU').textContent = o.nama + (o.tingkat === 'penuh' ? ' · akun SASANDO' : o.instansi ? ' · ' + o.instansi : ''); muatSetel(); if (diam) { kirimAntre(); ingatAkunKam(); } else lanjutAwal(); })
    .catch(function (e) { if (/LOGIN/.test(e.message)) { LS.removeItem('lapTok'); S.t = ''; if (diam) layar('masuk'); return lMasuk({ t: 'Sesi lapangan berakhir. Bila Anda sudah login di SASANDO, ketuk “Sambungkan akun SASANDO”.', sambung: 1 }); }
      if (diam) { $('hdrU').textContent = (S.prof && S.prof.nama || '') + ' · offline'; return; }
      var p = null; try { p = JSON.parse(LS.getItem('lapProf') || 'null'); } catch (er) { } if (p && terkunciOffline(p)) { S.prof = p; return layarKunci(); } if (p) { S.prof = p; $('hdrU').textContent = p.nama + ' · offline'; lanjutAwal(); } else lMasuk({ t: 'Tidak bisa menghubungi SASANDO: ' + esc(e.message) }); }); }
/* v6.32 + v6.49: pengingat akun lapangan yang belum terkoneksi email (hitung mundur H-N menuju 1 Jan 2027) dan/atau belum buat PIN */
function statusIngatAkun() {
  var P = S.prof; if (!P || P.tingkat === 'penuh') return null;
  var noEm = P.tingkat === 'langsung' || !P.email, noPin = !P.punyaPin;
  if (!noEm && !noPin) return null;
  if (noEm) {
    var B = infoBatas(), sisa = B.sisa == null ? 99 : B.sisa;
    var tag = B.grace ? ' (masa tenggang aktif)' : sisa > 0 ? ' (H-' + sisa + ' menuju ' + B.tgl + ')' : ' (batas ' + B.tgl + ' sudah lewat)';
    return { jenis: 'email', sisa: sisa, judul: (B.grace ? 'Kaitkan email Anda' : 'Wajib kaitkan email') + tag, teks: (B.grace ? 'Akun tanpa email masih bisa dipakai selama masa tenggang dari admin.' : 'Mulai ' + B.tgl + ' semua fitur ditutup sampai email dikaitkan (akun tidak dihapus).') + ' Kaitkan email & buat PIN sekarang agar foto & riwayat Anda tetap aman.', tbl: '✉ Kaitkan Email Sekarang', aksi: kaitkanEmail };
  }
  return { jenis: 'pin', judul: 'Akun belum punya PIN masuk cepat', teks: 'Buat PIN 4–6 angka agar bisa masuk cepat tanpa menunggu kode OTP email.', tbl: '🔑 Buat PIN', aksi: function () { aturPin(false); } };
}
function ingatAkunKam() {
  var old = $('kIngat'); if (old) old.remove();
  var k = $('kam'); if (!k || S._tutupIngat) return;
  var st = statusIngatAkun(); if (!st) return;
  var d = document.createElement('div'); d.id = 'kIngat';
  d.innerHTML = '<div class="kiT"><b>⚠ ' + st.judul + '</b><span>' + st.teks + '</span></div><button id="kIngatA">' + st.tbl + '</button><button id="kIngatX" aria-label="Tutup pengingat">✕</button>';
  k.appendChild(d);
  $('kIngatA').onclick = function (e) { e.stopPropagation(); st.aksi(); };
  $('kIngatX').onclick = function (e) { e.stopPropagation(); S._tutupIngat = 1; d.remove(); };
}
var AWAL = null, AWAL_TJ = null;   /* v4.76 J12: tujuan dari popup peta SASANDO (#m=jelajah&tj=lat,lon,nama) */
function lanjutAwal() { kirimAntre(); kirimMasukanAntre(); var m = AWAL; AWAL = null; layar(m || 'menu');
  if (AWAL_TJ && m === 'jelajah') { var x = AWAL_TJ; AWAL_TJ = null; var n = 0, t = setInterval(function () { n++; if (typeof JM !== 'undefined' && JM) { clearInterval(t); if (!S.idx) toast('Data offline belum diunduh – rute belum bisa dihitung; arah & jarak garis lurus tetap tampil.', 6000); try { setTujuan(x); } catch (e) { } } else if (n > 40) clearInterval(t); }, 250); } }
function lMenu() {
  kvGet('data').then(function (D) { S.data = S.data || D || null; return idb('antre', 'readonly', function (s) { return s.count(); }); }).then(function (n) { S.antreN = n || 0;
    var D = S.data, stIngat = statusIngatAkun();
    app.innerHTML = (stIngat ? '<div class="kartu" style="border:2px solid #F59E0B;background:#FFFBEB;color:#78350F"><b>⚠ ' + stIngat.judul + '</b><div class="note" style="color:#78350F;margin-top:3px">' + stIngat.teks + '</div><button class="btn lebar" id="mIngat">' + stIngat.tbl + '</button></div>' : '') +
      '<div class="kartu"><h2>Halo, ' + esc(S.prof.nama) + '</h2>' + id3() + '<div class="note"><b>Kamera</b>: foto bercap STA, ruas & koordinat. <b>Jelajah</b>: posisi di peta ruas, jembatan, longsoran & rute. <a id="mInfo">ⓘ Cara STA ditentukan</a></div><div id="mIzin"></div></div>' +
      '<div class="menu besar"><button class="btn" id="mK"><i>📷</i>Kamera</button><button class="btn" id="mJ"><i>🧭</i>Jelajah</button></div><button class="btn o lebar" id="mC">⚙ Cap foto & logo</button>' +
      '<div class="menu2"><button class="btn o" id="mS">🖼 Foto saya</button><button class="btn o" id="mP">🗺 Perjalanan</button></div><button class="btn o lebar" id="mM" style="margin-top:8px">💬 Kirim masukan / laporkan kendala</button><button class="btn o lebar" id="mU" style="margin-top:8px">🧪 Laporkan hasil uji HP</button>' +
      (S.prof && S.prof.jenisTunggu ? '<div class="kartu" style="margin-top:12px"><b>Menunggu persetujuan admin</b><div class="note">Akun Anda terdaftar sebagai ' + esc(S.prof.jenis) + '. Kamera, STA, jembatan, kondisi jalan, dan IJD sudah bisa dipakai. Longsoran, posko, dan program penanganan terbuka sesudah admin satker menyetujui, lalu ketuk Perbarui data.</div></div>' : '') +
      '<div class="kartu" style="margin-top:12px"><b>Data offline</b><div class="note">' + (D ? 'Diunduh ' + new Date(D.dibuat).toLocaleString('id-ID') + ' · ' + D.ruas.length + ' ruas · ' + D.jbt.length + ' jembatan · ' + D.lsr.length + ' titik longsor · IJD ' + ((D.ijd || []).length) + ' jalur' + (D.ijdVer ? ' (v' + esc(D.ijdVer) + ')' : ' (versi lama – perbarui)') + (S.idx && S.idx.ijdLewat && S.idx.ijdLewat.length ? ' · <b style="color:#DC2626">dilewati: ' + esc(S.idx.ijdLewat.join(', ')) + '</b>' : '') + (D.saring ? ' · <b>' + esc(D.saring.v) + '</b>' : ' · seluruh NTT') : 'Belum ada – unduh saat ada sinyal.') + '</div><button class="btn o lebar" id="mD">⟳ Perbarui / pilih wilayah data offline</button></div>' +
      '<div class="kartu"><b>Antrean foto</b><div class="note">' + S.antreN + ' foto menunggu dikirim ke SASANDO' + (S.antreN ? ' – terkirim otomatis saat ada sinyal.' : '.') + '</div>' + (S.antreN ? '<button class="btn o lebar" id="mA">Lihat & kirim sekarang</button>' : '') + '</div>' +
      (S.prof && S.prof.tingkat === 'langsung' ? '<div class="kartu" style="border:2px solid #F59E0B;background:#FFFBEB;color:#78350F"><b>⚠ ' + (infoBatas().grace ? 'Kaitkan akun ke email' : 'Wajib memakai email') + '</b><div class="note" style="color:#78350F">' + (infoBatas().grace ? 'Masa tenggang aktif: akun tanpa email masih bisa dipakai sampai admin menutupnya.' : 'Mulai <b>' + infoBatas().tgl + '</b> semua pengguna SASANDO Lapangan wajib memakai email; fitur ditutup sampai email dikaitkan.') + ' Kaitkan akun ini ke email Anda (kode OTP) lalu buat PIN – foto & riwayat tetap ikut.</div><button class="btn lebar" id="mKait">✉ Kaitkan ke email & PIN</button></div>' : '') +
      (S.prof && S.prof.tingkat === 'lapangan' ? '<div class="kartu"><b>PIN masuk cepat</b><div class="note">' + (S.prof.punyaPin ? 'PIN aktif – masuk cukup email + PIN.' : 'Belum ada PIN – masuk memakai kode OTP email.') + '</div><button class="btn o lebar" id="mPin">' + (S.prof.punyaPin ? '🔑 Ubah / hapus PIN' : '🔑 Buat PIN') + '</button></div>' : '') +
      '<div class="kartu"><button class="btn o lebar" id="mKs">🔒 Keluar sementara</button><div class="note" style="margin-top:6px">Akun & data tetap di HP – masuk lagi 1 ketuk tanpa OTP.</div><button class="btn o lebar" id="mX" style="margin-top:8px">Keluar & hapus dari HP ini</button><div class="note" style="margin-top:6px">Menghapus sesi, data offline & antrean foto dari HP ini (HP pinjaman). Berikutnya perlu PIN/OTP.</div></div>';
    $('mK').onclick = function () { JL.dariJel = 0; izinSensor(); layar('kamera'); }; $('mJ').onclick = function () { izinSensor(); layar('jelajah'); }; $('mD').onclick = pilihUnduhan;
    if ($('mA')) $('mA').onclick = function () { layar('antre'); };
    $('mInfo').onclick = infoSta; izinTampil();
    $('mC').onclick = function () { layar('cap'); }; $('mS').onclick = function () { layar('fotosaya'); }; $('mP').onclick = function () { layar('perjalanan'); }; $('mM').onclick = function () { layar('masukan'); }; $('mU').onclick = function () { layar('ujihp'); };
    if ($('mIngat') && stIngat) $('mIngat').onclick = stIngat.aksi;
    if ($('mKait')) $('mKait').onclick = kaitkanEmail;
    if ($('mPin')) $('mPin').onclick = function () { aturPin(S.prof.punyaPin); };
    $('mKs').onclick = function () { LS.setItem('lapKunci', '1'); lMasuk({ t: 'Keluar sementara – ketuk “Masuk lagi” untuk kembali.', inf: 1 }); };   /* v6.16 E3 */
    if (S.tawarPin && S.prof.tingkat === 'lapangan' && !S.prof.punyaPin) { S.tawarPin = 0; setTimeout(function () { if (confirm('Buat PIN untuk masuk cepat? (bisa dilewati, dapat dibuat nanti di menu)')) aturPin(false); }, 600); }
    $('mX').onclick = function () { if (!confirm('Keluar & hapus sesi, data offline dan antrean foto dari HP ini?')) return; var t = S.t; api({ api: 'keluar', t: t }).catch(function () { });
      LS.removeItem('lapTok'); LS.removeItem('lapProf'); LS.removeItem('lapKunci'); S.t = ''; S.data = null; S.idx = null; idb('kv', 'readwrite', function (s) { return s.clear(); }).then(function () { return idb('antre', 'readwrite', function (s) { return s.clear(); }); }).then(function () { lMasuk(); }); }; });
}
function saringData() { try { return JSON.parse(LS.getItem('lapSaring') || 'null'); } catch (e) { return null; } }
function unduhData(paksa) { var sr = saringData(); toast('Mengunduh data ruas jalan nasional ' + (sr ? sr.v : 'NTT') + '…', 20000);
  return api(Object.assign({ api: 'data', t: S.t }, sr ? { f: sr.f, v: sr.v } : {})).then(function (D) { S.data = D; S.idx = null; S.graf = null; return kvSet('data', D).then(function () { toast('✓ Data offline siap (' + D.ruas.length + ' ruas).', 3000); return D; }); })
    .catch(function (e) { if (/LOGIN/.test(e.message)) { LS.removeItem('lapTok'); lMasuk({ t: 'Sesi berakhir – masuk lagi.' }); throw e; } toast('Gagal mengunduh: ' + esc(e.message) + (S.data ? ' – memakai data tersimpan.' : ''), 6000); if (!paksa && S.data) return S.data; throw e; }); }
function siapData(cb, diam) { var go = function () { if (!S.idx) S.idx = bangunIdx(S.data); cb(); };
  var lama = function (D) { return !D.versi || D.versi < 4 || Date.now() - Date.parse(D.dibuat) > 864e5; };   /* v4.74 K6: paket data versi lama (tanpa ruas satker lain) diganti otomatis */
  if (S.data) { if (navigator.onLine && lama(S.data)) unduhData().then(go, go); else go(); return; }
  kvGet('data').then(function (D) { if (D && navigator.onLine && lama(D)) { S.data = D; unduhData().then(go, go); } else if (D) { S.data = D; go(); } else if (navigator.onLine) unduhData(!diam).then(go, function () { if (!diam) layar('menu'); else toast('Data STA belum terunduh – periksa sinyal.', 5000); }); else { toast('Data offline belum ada. Buka sekali saat ada sinyal.', 6000); if (!diam) layar('menu'); } }); }

/* ---------- Kamera STA */
var IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
/* v6.62 butir 6: format koordinat (salinan fungsi aplikasi utama src/03.js llKeUtm/fmtKoord; bawaan desimal) */
function llKeUtmL(lat, lon) { var zone = Math.floor((lon + 180) / 6) + 1, a = 6378137, f = 1 / 298.257223563, k0 = 0.9996, e2 = f * (2 - f), ep2 = e2 / (1 - e2), la = lat * Math.PI / 180, l0 = ((zone - 1) * 6 - 177) * Math.PI / 180, lo = lon * Math.PI / 180;
  var N = a / Math.sqrt(1 - e2 * Math.sin(la) * Math.sin(la)), T = Math.tan(la) * Math.tan(la), C = ep2 * Math.cos(la) * Math.cos(la), A = Math.cos(la) * (lo - l0);
  var M = a * ((1 - e2 / 4 - 3 * e2 * e2 / 64 - 5 * e2 * e2 * e2 / 256) * la - (3 * e2 / 8 + 3 * e2 * e2 / 32 + 45 * e2 * e2 * e2 / 1024) * Math.sin(2 * la) + (15 * e2 * e2 / 256 + 45 * e2 * e2 * e2 / 1024) * Math.sin(4 * la) - (35 * e2 * e2 * e2 / 3072) * Math.sin(6 * la));
  var E = k0 * N * (A + (1 - T + C) * Math.pow(A, 3) / 6 + (5 - 18 * T + T * T + 72 * C - 58 * ep2) * Math.pow(A, 5) / 120) + 500000;
  var Nn = k0 * (M + N * Math.tan(la) * (A * A / 2 + (5 - T + 9 * C + 4 * C * C) * Math.pow(A, 4) / 24 + (61 - 58 * T + T * T + 600 * C - 330 * ep2) * Math.pow(A, 6) / 720)); if (lat < 0) Nn += 10000000;
  var band = 'CDEFGHJKLMNPQRSTUVWXX'.charAt(Math.floor((lat + 80) / 8)); return { zone: zone, band: band, E: E, N: Nn }; }
function fmtKoordL(lat, lon, f) { if (lat == null || lon == null || isNaN(lat)) return '';
  var dm = function (v, ns, detik) { var a = Math.abs(v), d = Math.floor(a), m = (a - d) * 60; if (!detik) return d + '°' + m.toFixed(3) + "'" + (v < 0 ? ns[1] : ns[0]); var mm = Math.floor(m), sd = (m - mm) * 60; if (sd >= 59.95) { sd = 0; mm++; } return d + '°' + mm + "'" + sd.toFixed(1) + '"' + (v < 0 ? ns[1] : ns[0]); };
  if (f === 'dms') return dm(lat, ['N', 'S'], 1) + ' ' + dm(lon, ['E', 'W'], 1);
  if (f === 'ddm') return dm(lat, ['N', 'S']) + ' ' + dm(lon, ['E', 'W']);
  if (f === 'utm') { var u = llKeUtmL(lat, lon); return u.zone + u.band + ' ' + Math.round(u.E) + ' ' + Math.round(u.N); }
  return (+lat).toFixed(6) + ', ' + (+lon).toFixed(6); }
var KOORD_PILIH = { dec: 'Desimal (bawaan)', dms: 'Derajat-menit-detik', ddm: 'Derajat-menit desimal', utm: 'UTM' };
/* v6.62 butir 7: progres cepat 0/50/100 (25 & 75 tambahan). Mode: kosong = sekali pakai (bawaan), tahan = tetap, urut = 0→50→100→kosong */
var PROG_LANJUT = { '0': '50', '25': '50', '50': '100', '75': '100', '100': '' }, PROG_IDLE_MS = 20 * 60 * 1000;   /* v6.63: bawaan; nilai admin = S.data.cfg.urutMenit lewat progIdleMs() */
function progIdleMs() { var m = S.data && S.data.cfg && +S.data.cfg.urutMenit; return m >= 5 && m <= 120 ? m * 60 * 1000 : PROG_IDLE_MS; }
S.prog = S.prog || ''; S._progT = S._progT || 0;
/* v6.66 butir 8: palet kontrol kamera ringkas (zoom · foto/video · progres) – tidak menutupi preview */
var PAL = { w: '' };
function palLabel() { var z = $('kbZ'), m = $('kbM'), p = $('kbP'); if (z) z.textContent = String(Math.round((S.z || 1) * 10) / 10).replace('.', ',') + '×'; if (m) m.textContent = S.kamMode === 'video' ? 'Video' : 'Foto'; if (p) { p.textContent = S.prog ? 'Progres ' + S.prog + '%' : 'Progres'; p.classList.toggle('on', !!S.prog); } }
function palTutup() { var P = $('kPal'); if (P) P.classList.add('hide'); PAL.w = ''; [].forEach.call(document.querySelectorAll('#kBar .kb'), function (b) { b.classList.remove('buka'); }); }
function palBuka(w, tombol) { var P = $('kPal'); if (!P) return; if (PAL.w === w) return palTutup(); PAL.w = w; [['kZoom', 'z'], ['kMode', 'm'], ['kProg', 'p']].forEach(function (x) { var e = $(x[0]); if (e) e.style.display = x[1] === w ? 'flex' : 'none'; }); P.classList.remove('hide'); [].forEach.call(document.querySelectorAll('#kBar .kb'), function (b) { b.classList.toggle('buka', b === tombol); }); }
function palPasang() { [['kbZ', 'z'], ['kbM', 'm'], ['kbP', 'p']].forEach(function (x) { var b = $(x[0]); if (b) b.onclick = function () { palBuka(x[1], b); }; });
  var P = $('kPal'); if (P) P.onclick = function (e) { var t = e.target; while (t && t !== P && t.tagName !== 'BUTTON') t = t.parentNode; if (!t || t === P || t.id === 'kProgM') return; setTimeout(function () { palLabel(); palTutup(); }, 180); };   /* pilih salah satu → palet menutup; "Tahan/1×/Urut" tetap terbuka */
  palTutup(); palLabel(); }
function progModeNama() { return { kosong: '1×', tahan: 'Tahan', urut: 'Urut' }[S.opsi.progMode] || '1×'; }
function progTulis() { var k = $('kProg'); if (!k) return; palLabel(); [].slice.call(k.querySelectorAll('button[data-p]')).forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-p') === S.prog); }); var m = $('kProgM'); if (m) { m.textContent = progModeNama(); m.classList.toggle('on', S.opsi.progMode === 'tahan' || S.opsi.progMode === 'urut'); } }
function progPasang() { var k = $('kProg'); if (!k) return;
  if (S.prog && S._progT && Date.now() - S._progT > progIdleMs()) S.prog = '';   /* lama tidak memotret → jangan membawa progres lama ke pekerjaan lain */
  k.innerHTML = ['0', '50', '100'].map(function (v) { return '<button data-p="' + v + '" class="pg" aria-label="Progres ' + v + ' persen">' + v + '%</button>'; }).join('') + '<span class="pgS">' + ['25', '75'].map(function (v) { return '<button data-p="' + v + '" aria-label="Progres ' + v + ' persen">' + v + '</button>'; }).join('') + '</span><button id="kProgM" class="pgM" aria-label="Cara pilihan progres"></button>';
  [].slice.call(k.querySelectorAll('button[data-p]')).forEach(function (b) { b.onclick = function () { var v = b.getAttribute('data-p'); S.prog = S.prog === v ? '' : v; S._progT = Date.now(); progTulis(); lapisan(); }; });
  $('kProgM').onclick = function () { var u = ['kosong', 'tahan', 'urut']; S.opsi.progMode = u[(u.indexOf(S.opsi.progMode || 'kosong') + 1) % 3]; simpanOpsi(true); progTulis();
    toast({ kosong: 'Progres: sekali pakai – kembali kosong setelah memotret.', tahan: 'Progres: ditahan – tetap sampai Anda ganti.', urut: 'Progres: urut 0 → 50 → 100, lalu kosong untuk lokasi berikutnya.' }[S.opsi.progMode], 3500); };
  progTulis(); }
function progSetelahFoto() { var m = S.opsi.progMode || 'kosong'; if (!S.prog) return; S._progT = Date.now(); if (m === 'tahan') return; S.prog = m === 'urut' ? (PROG_LANJUT[S.prog] || '') : ''; progTulis(); lapisan(); }
function opsiBawaan() { return { letak: 'kiri', ukuran: 'sedang', sta: 'tepat', peta: true, jbt: true, arah: true, kirim: true, simpanOto: !IOS, capNama: true, capInst: true, capTeks: '',
  logoPos: 'ki', logoUk: 'sedang', logoAlpha: 0, logoPutih: false, logoAmbang: 235, sasPos: 'ka2', sasUk: 'sedang', sasAlpha: 0, rotMan: 'auto', kotakAlpha: 28, kirimMode: 'tunda', waktu: 'jam', petaArah: 'utara', koord: 'dec', progMode: 'kosong' }; }
S.opsi = Object.assign(opsiBawaan(), S.opsi);
if (S.opsi.kirim === false && S.opsi.kirimMode === 'tunda' && !/kirimMode/.test(LS.getItem('lapOpsi') || '')) S.opsi.kirimMode = 'tidak';   /* v4.74: pengaturan lama "tidak dikirim" tetap */
function simpanOpsi(kirim) { LS.setItem('lapOpsi', JSON.stringify(S.opsi)); if (kirim && S.t && navigator.onLine) api({ api: 'setel', t: S.t, simpan: JSON.stringify(S.opsi) }).catch(function () { }); }
function muatSetel() { if (!S.t || !navigator.onLine) return; api({ api: 'setel', t: S.t }).then(function (o) { if (o.setel && Object.keys(o.setel).length) { delete o.setel.logoId; delete o.setel.logoMati; S.opsi = Object.assign(opsiBawaan(), S.opsi, o.setel); if (!o.setel.kirimMode && o.setel.kirim === false) S.opsi.kirimMode = 'tidak'; simpanOpsi(); } }).catch(function () { });
  api({ api: 'logo', t: S.t }).then(function (o) { if (o.data) { kvSet('logo', o.data); pasangLogo(o.data); } else if (o.mati) { kvSet('logo', ''); S.logo = null; toast('Logo Anda dinonaktifkan admin.', 5000); } }).catch(function () { }); }
function pasangLogo(d) { if (!d) { S.logo = null; return; } var im = new Image(); im.onload = function () { S.logo = im; tataPratinjau(); gambarPvCap(); }; im.src = d; }
kvGet('logo').then(function (d) { if (d) pasangLogo(d); }).catch(function () { });
function lKamera() {
  app.innerHTML = '';
  var d = document.createElement('div'); d.id = 'kam'; if (/Android/i.test(navigator.userAgent)) d.className = 'and';
  d.innerHTML = '<video id="kv" playsinline muted autoplay></video><canvas id="kOv"></canvas><div id="kamPeta" class="hide"></div>' +
    '<div id="kamAtas"><button id="kX"><span class="rl">‹<span class="pj"> Menu</span></span></button><span style="flex:1"><span id="kGps">GPS…</span><br><small id="kRotB">▯ foto tegak</small></span><button id="kArah"><span class="rl" id="kArahT"></span></button><button id="kBalik" title="Balik kamera (depan/belakang)"><span class="rl">⇄<span class="pj"> Balik</span></span></button><button id="kRot" title="Orientasi foto"><span class="rl">⟳<span class="pj" id="kRotT"> otomatis</span></span></button><button id="kO"><span class="rl">⚙<span class="pj"> Cap & logo</span></span></button></div>' +
    '<div id="kamInfo"><div class="sta" id="kS">STA –</div><div class="ru" id="kR">Menunggu GPS…</div><div id="kD" class="ket2"></div><div class="jb" id="kJ"></div></div>' +
    '<div id="kPal" class="hide"><div id="kZoom"></div><div id="kMode"><button data-m="foto" class="on">Foto</button><button data-m="video">Video</button></div><div id="kProg"></div></div><div id="kBar"><button id="kbZ" class="kb" aria-label="Zoom">1×</button><button id="kbM" class="kb" aria-label="Foto atau video">Foto</button><button id="kbP" class="kb" aria-label="Progres pekerjaan">Progres</button></div>' +   /* v6.66 butir 8: kontrol ringkas – tiap kelompok satu tombol, palet pendek bila diketuk */
    '<div id="kamBawah"><div id="kamGal" class="rl" title="Antrean & galeri"></div><input id="kKet" placeholder="Keterangan (opsional): lubang, longsor…" maxlength="120"><button id="jepret" aria-label="Ambil foto"></button></div><div id="kRec"></div><input type="file" id="kF" accept="image/*" capture="environment" class="hide">';
  document.body.appendChild(d);
  $('kX').onclick = function () { var j = JL.dariJel; JL.dariJel = 0; layar(j ? 'jelajah' : 'menu'); }; $('kX').querySelector('.pj').textContent = JL.dariJel ? ' Jelajah' : ' Menu'; $('kO').onclick = function () { layar('cap'); }; $('jepret').onclick = function () { if (S.kamMode === 'video') videoTombol(); else jepret(); }; var iv = document.createElement('button'); iv.id = 'kIvl'; iv.onclick = ivlPanel; $('kamAtas').insertBefore(iv, $('kArah')); S.ivlOto = false; S._ivlB = null; ivlTulis(); tandaGps(); clearInterval(S._gpsTik); S._gpsTik = setInterval(function () { if (S.mode !== 'kamera') return clearInterval(S._gpsTik); tandaGps(); }, 2000); S.kamMode = 'foto'; [].slice.call(d.querySelectorAll('#kMode button')).forEach(function (b) { b.onclick = function () { modeKamera(b.getAttribute('data-m')); }; }); $('kamGal').onclick = function () { layar('antre'); };
  $('kBalik').onclick = balikKamera; $('kBalik').classList.toggle('on', !!S.kamDepan);
  if ($('kF')) $('kF').setAttribute('capture', S.kamDepan ? 'user' : 'environment');
  ingatAkunKam();
  var rl = { auto: ' otomatis', '0': ' tegak', datar: ' mendatar', '90': ' mendatar', '270': ' mendatar' }, ur = ['auto', '0', 'datar'];
  $('kRotT').textContent = rl[S.opsi.rotMan] || rl.auto; $('kRot').onclick = function () { S.opsi.rotMan = ur[(ur.indexOf(S.opsi.rotMan) + 1) % 3]; $('kRotT').textContent = rl[S.opsi.rotMan]; simpanOpsi(); putarInfo(); toast('Orientasi foto:' + rl[S.opsi.rotMan], 1800); };
  var arahTulis = function () { var h = S.opsi.petaArah === 'hadap'; $('kArahT').innerHTML = h ? '⬆<small>Arah hadap</small>' : '🧭<small>Utara</small>'; $('kArah').setAttribute('aria-label', h ? 'Peta mengikuti arah hadap – ketuk untuk kunci utara' : 'Peta utara di atas – ketuk untuk kunci arah hadap'); $('kArah').classList.toggle('on', h); };
  arahTulis(); d.addEventListener('click', izinSensor, { once: true }); $('kArah').onclick = function () { izinSensor(); S.opsi.petaArah = S.opsi.petaArah === 'hadap' ? 'utara' : 'hadap'; arahTulis(); simpanOpsi(true); lapisan();
    toast(S.kompas == null ? (S.tanpaKompas ? 'HP ini tanpa kompas – peta tetap utara di atas.' : 'Kompas HP belum terbaca – peta tetap utara di atas.') : S.opsi.petaArah === 'hadap' ? 'Arah hadap dikunci: peta yang berputar.' : 'Utara dikunci: penunjuk arah yang berputar.', 3000); };
  progPasang(); pasangSentuh(d); zoomTombol(); palPasang(); $('kKet').oninput = lapisan; $('kv').addEventListener('loadedmetadata', lapisan); $('kv').addEventListener('resize', lapisan);
  S._kamSwap = false; S._kamMap = null;
  $('kOv').addEventListener('click', function (ev) {
    if (S._kamSwap) return kamSwap(false);
    var b = S._miniBox; if (!b) return;
    var r = this.getBoundingClientRect(), cx = (ev.clientX - r.left) * (this.width / (r.width || 1)), cy = (ev.clientY - r.top) * (this.height / (r.height || 1));
    if (cx >= b.x && cx <= b.x + b.s && cy >= b.y && cy <= b.y + b.s) kamSwap(true);
  });
  $('kv').addEventListener('click', function () { if (S._kamSwap) kamSwap(false); });
  mulaiGps(); kompasMulai(); wake(true); S.rot = 0; putarInfo(); if (!S._periksaKam) { S._periksaKam = 1; setTimeout(function () { if (S.mode === 'kamera') periksaIzin(); }, 1500); }
  if (S.stream && S.stream.getTracks().some(function (t) { return t.readyState === 'live'; })) { clearTimeout(S.streamT); $('kv').srcObject = S.stream; setTimeout(zoomSiap, 0); }
  else bukaStreamKamera();
  $('kF').onchange = function () { var f = this.files[0]; if (!f) return; var img = new Image(); img.onload = function () { stempel(img, img.naturalWidth, img.naturalHeight, 0); URL.revokeObjectURL(img.src); }; img.src = URL.createObjectURL(f); this.value = ''; };
  idb('antre', 'readonly', function (s) { return s.getAll(); }).then(function (L) { var x = (L || []).pop(); if (x && $('kamGal')) $('kamGal').style.backgroundImage = 'url(' + (x.thumb || x.data) + ')'; });
  perbarui();
}
function bukaStreamKamera() {
  if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) { if ($('kv')) $('kv').classList.add('hide'); return; }
  var fm = S.kamDepan ? 'user' : 'environment';
  navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: fm }, width: { ideal: 1920 }, height: { ideal: 1440 } }, audio: false })
    .then(function (st) {
      if (!$('kv')) { st.getTracks().forEach(function (t) { t.stop(); }); S.stream = null; return; }
      S.stream = st; $('kv').classList.remove('hide'); $('kv').srcObject = st; zoomSiap(); lapisan();
    }).catch(function (e) {
      if (S.kamDepan) { S.kamDepan = false; if ($('kBalik')) $('kBalik').classList.remove('on'); toast('Kamera depan tidak tersedia – kembali ke kamera belakang.', 3500); return bukaStreamKamera(); }
      toast(e.name === 'NotAllowedError' ? 'Izin kamera ditolak. Di Android/Chrome: ketuk ikon gembok di sebelah URL → Izin → Kamera (bukan di Pengaturan Aplikasi SASANDO).' : 'Kamera tidak tersedia – memakai kamera bawaan HP.', 6500);
      S.stream = null; if ($('kv')) $('kv').classList.add('hide'); if ($('kZoom')) $('kZoom').innerHTML = ''; lapisan();
    });
}
function balikKamera() {
  if (S.rec) return toast('Hentikan rekaman dulu sebelum membalik kamera.', 2500);
  if (S._lensa) return;
  S.kamDepan = !S.kamDepan; S.z = 1; S.zd = 1; ZM.diUw = 0; ZM.uw = '';
  if ($('kBalik')) $('kBalik').classList.toggle('on', S.kamDepan);
  if ($('kF')) $('kF').setAttribute('capture', S.kamDepan ? 'user' : 'environment');
  if (S.stream) { S.stream.getTracks().forEach(function (t) { t.stop(); }); S.stream = null; }
  toast(S.kamDepan ? 'Kamera depan aktif' : 'Kamera belakang aktif', 1800);
  bukaStreamKamera();
}
function kamIjdSorot() { try { if (!S._kamIjd || !S.pos || !S.idx || !S.idx.ijdSeg || !S.idx.ijdSeg.length) return; var pj = proyeksi({ seg: S.idx.ijdSeg }, S.pos.lat, S.pos.lon), ak = pj && pj.d <= 60 ? pj.seg.ijd : -1;
  S._kamIjd.forEach(function (ly, k) { if (ly) { ly.setStyle(k === ak ? { color: '#7E22CE', weight: 7, opacity: 1 } : { color: '#C4B5FD', weight: 3, opacity: 0.9 }); if (k === ak) ly.bringToFront(); } }); } catch (e) { } }   /* v6.65 butir 9 */
function kamSwap(on) {
  var k = $('kam'), p = $('kamPeta'); if (!k || !p) return;
  S._kamSwap = !!on; k.classList.toggle('swap', S._kamSwap); p.classList.toggle('hide', !S._kamSwap);
  if (S._kamSwap && typeof L !== 'undefined') {
    if (!S._kamMap) {
      var lat = S.pos ? S.pos.lat : -9.9, lon = S.pos ? S.pos.lon : 124.2;
      S._kamMap = L.map('kamPeta', { zoomControl: false, preferCanvas: true }).setView([lat, lon], 16);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(S._kamMap);
      if (S.idx && S.idx.seg) S.idx.seg.forEach(function (g) { L.polyline(g.pts || g, { color: '#F97316', weight: 3, opacity: 0.85 }).addTo(S._kamMap); });
      S._kamIjd = []; if (S.idx && S.idx.ijd) S.idx.ijd.forEach(function (u, k) { var P = dekode(u.g || ''); if (P.length > 1) S._kamIjd[k] = L.polyline(P, { color: '#A855F7', weight: 4, opacity: 0.9 }).addTo(S._kamMap); });   /* v6.65 butir 9 */
      var lg = L.control({ position: 'bottomleft' }); lg.onAdd = function () { var d = L.DomUtil.create('div', 'kamLeg'); d.innerHTML = '<i style="background:#F97316"></i>Ruas nasional <i style="background:#7E22CE"></i>IJD aktif <i style="background:#C4B5FD"></i>IJD lain'; return d; }; lg.addTo(S._kamMap);
      S._kamMk = L.marker([lat, lon], { icon: L.divIcon({ className: 'ikU', html: '<div class="ikUt"></div>', iconSize: [24, 24], iconAnchor: [12, 12] }) }).addTo(S._kamMap);
    }
    setTimeout(function () { if (S._kamMap) { kamIjdSorot(); S._kamMap.invalidateSize(); if (S.pos) { S._kamMap.setView([S.pos.lat, S.pos.lon]); if (S._kamMk) S._kamMk.setLatLng([S.pos.lat, S.pos.lon]); } } }, 60);
  }
}
function tutupKamera() { if (S._kamMap) { try { S._kamMap.remove(); } catch (e) { } S._kamMap = null; S._kamMk = null; } S._kamSwap = false; if (S.rec) videoStop(); var k = $('kam'), v = $('kv');
  try { if (v && v.videoWidth) { var c = document.createElement('canvas'), q = Math.min(1, 720 / Math.max(v.videoWidth, v.videoHeight)); c.width = Math.round(v.videoWidth * q); c.height = Math.round(v.videoHeight * q); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); S.bingkai = c; } } catch (e) { }   /* latar pratinjau Cap & logo */
  if (k) k.remove(); var p = $('pv'); if (p) p.remove(); if (S.stream) { var st = S.stream; clearTimeout(S.streamT); S.streamT = setTimeout(function () { if (S.mode !== 'kamera' && S.stream === st) { st.getTracks().forEach(function (t) { t.stop(); }); S.stream = null; } }, 90000); } }   /* v4.75 K22: kamera dibiarkan 90 dtk → kembali ke Kamera tanpa izin ulang */
window.addEventListener('resize', function () { lapisan(); });
/* v4.74 K1/K2/K9: lapisan pratinjau = cap yang SAMA dengan hasil foto (fungsi gambarCap), di atas bingkai foto, diputar sesuai orientasi */
function tataPratinjau() { lapisan(); }
function lapisan() { if (lapisan._r || !$('kOv')) return; lapisan._r = (window.requestAnimationFrame || setTimeout)(function () { lapisan._r = 0; try { gambarLapisan(); } catch (e) { } }); }
function gambarLapisan() { var k = $('kam'), v = $('kv'), cv = $('kOv'); if (!k || !cv) return;
  var kw = k.clientWidth, kh = k.clientHeight, vw = v && !v.classList.contains('hide') && v.videoWidth || 3, vh = v && !v.classList.contains('hide') && v.videoHeight || 4;
  var sc = Math.min(kw / vw, kh / vh), fw = Math.round(vw * sc), fh = Math.round(vh * sc), dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.style.left = Math.round((kw - fw) / 2) + 'px'; cv.style.top = Math.round((kh - fh) / 2) + 'px'; cv.style.width = fw + 'px'; cv.style.height = fh + 'px';
  if (cv.width !== Math.round(fw * dpr) || cv.height !== Math.round(fh * dpr)) { cv.width = Math.round(fw * dpr); cv.height = Math.round(fh * dpr); }
  var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, fw, fh);
  var zd = S.zd || 1, tf = []; if (S.kamDepan) tf.push('scaleX(-1)'); if (zd > 1) tf.push('scale(' + zd + ')');
  if (v) { v.style.transform = tf.join(' '); v.style.clipPath = zd > 1 ? 'inset(' + (kh - fh / zd) / 2 + 'px ' + (kw - fw / zd) / 2 + 'px)' : ''; }
  var rot = rotFoto(), samping = rot === 90 || rot === 270, W = samping ? fh : fw, H = samping ? fw : fh;
  c.translate(fw / 2, fh / 2); c.rotate((rot === 90 ? 90 : rot === 270 ? -90 : rot === 180 ? 180 : 0) * Math.PI / 180); c.translate(-W / 2, -H / 2);
  gambarCap(c, W, H, S.kini || {}, ($('kKet') && $('kKet').value || '').trim(), hariWita(new Date())); }
function capKaki() { var O = S.opsi, a = ['SASANDO · Satker PJN Wilayah II NTT']; if (O.capNama && S.prof && S.prof.nama) a.push(S.prof.nama); if (O.capInst && S.prof && S.prof.instansi) a.push(S.prof.instansi); if (O.capTeks) a.push(O.capTeks); return a.join(' · '); }
function ubinPrefetch(o) { if (!o || !o.lat || S.opsi.petaDasar === false || !navigator.onLine) return; var P = S._ubinP; if (P && Math.abs(P[0] - o.lat) < 3e-4 && Math.abs(P[1] - o.lon) < 3e-4) return; S._ubinP = [o.lat, o.lon];   /* v6.17 E: ±30 m */
  try { var cv = document.createElement('canvas'); cv.width = cv.height = 64; petaDasar(cv.getContext('2d'), 0, 0, 64, o.lat, o.lon, 300); } catch (e) { } }
function perbarui() { var o = hitung(); S.kini = o; ubinPrefetch(o);
  if (S.mode === 'kamera' && $('kS')) { var p = S.pos, L = lokasiTeks(o);
    tandaGps(); ivlTulis(); ivlCek(o);
    $('kS').textContent = L.sta; $('kR').innerHTML = '<span class="' + (L.warna === 'luar' ? 'luar' : '') + '">' + esc(L.ruas) + '</span>';
    $('kD').textContent = o && o.lat ? fmtKoordL(o.lat, o.lon, S.opsi.koord) + (o.arah ? ' · Arah ' + o.arah : '') : '';
    $('kJ').innerHTML = o && o.diAtas ? 'Di atas jembatan ' + esc(o.diAtas.n) + ' (STA ' + fmtSta(o.diAtas.sta) + ')' : o && o.jNaik && o.jNaik.sta - o.sta <= 300 ? 'Jembatan ' + esc(o.jNaik.n) + ' di STA ' + fmtSta(o.jNaik.sta) + ' (±' + Math.round(o.jNaik.sta - o.sta) + ' m)' : '';
    tataPratinjau(); }
  if (S.mode === 'jelajah') jelPerbarui(o); }
function rotFoto() { var m = S.opsi.rotMan, so = sudutLayar();
  if (m === '90' || m === '270') m = S.opsi.rotMan = 'datar';   /* v4.75 K15: pilihan lama dipetakan */
  if (m === 'datar') return so === 90 || so === 270 ? 0 : ((S.rot === 90 || S.rot === 270) ? S.rot : (S.rotSisi || 90));   /* mendatar: sisi kiri/kanan tetap dari sensor */
  return m === 'auto' ? ((S.rot || 0) - so + 360) % 360 : +m; }   /* v4.74 K5: bila browser sudah memutar halaman, foto tidak diputar dua kali */
/* v6.30: kesiapan GPS (browser tidak menyediakan jumlah satelit: dipakai akurasi + kestabilan) */
function statusGps() { var p = S.pos; if (!p) return { w: 'merah', t: 'Menunggu GPS…', p: 'GPS…' };
  var a = Math.round(p.acc), R = (S._jejak || []).filter(function (x) { return Date.now() - x.w < 6000; }), goyang = 0;
  if (!(p.spd > 1)) R.forEach(function (x) { var dy = (x.lat - p.lat) * 111320, dx = (x.lon - p.lon) * 111320 * Math.cos(p.lat * Math.PI / 180); goyang = Math.max(goyang, Math.hypot(dx, dy)); });
  if (!S.idx) return { w: 'merah', t: 'Data STA dimuat… ±' + a + ' m', p: '… data STA' };
  if (p.acc > 18) return { w: 'merah', t: 'GPS lemah ±' + a + ' m', p: '✕ ±' + a + ' m' };
  if (p.acc > 6 || goyang > 10 || Date.now() - p.diterima > 15000) return { w: 'kuning', t: 'GPS ±' + a + ' m – tunggu sebentar', p: '! ±' + a + ' m' };
  return { w: 'hijau', t: 'GPS siap ±' + a + ' m', p: '✓ ±' + a + ' m' }; }
function izinAmbil() { var g = statusGps();
  if (g.w === 'merah') return confirm(g.t + '\n\nLokasi/STA berisiko TIDAK AKURAT. Tunggu sampai indikator hijau.\nTetap ambil?');
  if (g.w === 'kuning') toast('⚠ Akurasi belum optimal – lokasi bisa selisih beberapa meter.', 3000);
  return true; }
function tandaGps() { var e = $('kGps'); if (!e) return; var g = statusGps(); e.textContent = g.p; e.title = g.t; e.className = 'g-' + g.w;
  var j = $('jepret'); if (j) { j.className = 'g-' + g.w; var lbl = S.kamMode === 'video' ? (S.rec ? 'Hentikan rekaman' : 'Mulai rekam video') : 'Ambil foto'; j.setAttribute('aria-label', lbl + ' – ' + g.t); } }
/* v6.30: interval STA + jepret otomatis */
var IVL = [1, 5, 10, 25, 50, 100];
function ivl() { return IVL.indexOf(+S.opsi.ivl) >= 0 ? +S.opsi.ivl : 50; }
function ivlTulis() { var b = $('kIvl'); if (!b) return; var t = 'Interval ' + ivl() + ' m, jepret otomatis ' + (S.ivlOto ? 'nyala' : 'mati');   /* v6.31: angka saja; hijau = otomatis nyala */
  b.textContent = ivl(); b.title = t; b.setAttribute('aria-label', t); b.classList.toggle('on', !!S.ivlOto); }
function ivlPanel() { var p = $('kIvlP'); if (p) return p.remove(); p = document.createElement('div'); p.id = 'kIvlP';
  p.innerHTML = '<b>Foto per berapa meter?</b><div>' + IVL.map(function (n) { return '<button data-n="' + n + '"' + (n === ivl() ? ' class="on"' : '') + '>' + n + ' m</button>'; }).join('') + '</div><button id="kIvlO">Jepret otomatis: ' + (S.ivlOto ? 'NYALA' : 'mati') + '</button><small>Akurasi GPS HP sekitar ±5 m: interval di bawah 25 m bisa meleset atau terlewat.</small>';
  $('kam').appendChild(p);
  [].forEach.call(p.querySelectorAll('[data-n]'), function (x) { x.onclick = function () { S.opsi.ivl = +x.getAttribute('data-n'); simpanOpsi(); S._ivlB = null; p.remove(); ivlTulis(); perbarui(); if (ivl() < 25) toast('Interval rapat: hasil jepret otomatis bisa meleset.', 3500); }; });
  $('kIvlO').onclick = function () { S.ivlOto = !S.ivlOto; S._ivlB = null; S._ivlSudah = {}; p.remove(); ivlTulis(); perbarui(); toast(S.ivlOto ? 'Jepret otomatis tiap ' + ivl() + ' m (mode Foto, GPS tidak merah).' : 'Jepret otomatis dimatikan.', 3000); }; }
function ivlCek(o) { if (!S.ivlOto || S.mode !== 'kamera' || S.kamMode === 'video' || $('pv') || !o || !o.dekat || !o.staAda || !S.stream) return;
  var v = $('kv'); if (!v || !v.videoWidth || statusGps().w === 'merah') return;
  var n = ivl(), b = Math.floor(o.sta / n); if (S._ivlB == null || S._ivlR !== o.rid) { S._ivlB = b; S._ivlR = o.rid; return; }
  if (b === S._ivlB) return; var m = Math.max(b, S._ivlB) * n, k = o.rid + ':' + m; S._ivlB = b; S._ivlSudah = S._ivlSudah || {};
  if (S._ivlSudah[k] || Date.now() - (S._ivlT || 0) < 2000) return; S._ivlSudah[k] = 1; S._ivlT = Date.now(); S._oto = true; jepret(true); }
function jepret(oto) { if (oto !== true) { S._oto = false; if (!izinAmbil()) return; } var v = $('kv'); if (!S.stream || !v || !v.videoWidth) { $('kF').click(); return; } var zd = S.zd || 1;
  if (zd <= 1) return stempel(v, v.videoWidth, v.videoHeight, rotFoto());
  var w = Math.round(v.videoWidth / zd), h = Math.round(v.videoHeight / zd), c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(v, (v.videoWidth - w) / 2, (v.videoHeight - h) / 2, w, h, 0, 0, w, h); stempel(c, w, h, rotFoto()); }
/* ---------- v6.28: zoom adaptif – lensa & rentang dibaca dari HP saat kamera dibuka; sisanya zoom digital (potong tengah) */
var ZM = { min: 1, max: 1, uw: '', utama: '', diUw: 0 };
function zoomTrek() { return S.stream && S.stream.getVideoTracks()[0]; }
function zoomSiap() { var t = zoomTrek(); if (!t || !$('kam')) return;
  var c = {}; try { c = (t.getCapabilities && t.getCapabilities()) || {}; } catch (e) { } ZM.min = c.zoom ? c.zoom.min : 1; ZM.max = c.zoom ? c.zoom.max : 1;
  if (!ZM.diUw) ZM.utama = (t.getSettings && t.getSettings().deviceId) || '';
  var lanjut = function () { zoomTombol(); zoomKe(S.z || 1); };
  if (S.kamDepan || !navigator.mediaDevices.enumerateDevices) { ZM.uw = ''; return lanjut(); }
  navigator.mediaDevices.enumerateDevices().then(function (L) { var u = L.filter(function (d) { return d.kind === 'videoinput' && /ultra[ -]?wide|ultra lebar/i.test(d.label) && !/front|depan/i.test(d.label); })[0]; ZM.uw = u ? u.deviceId : ''; lanjut(); }, lanjut); }
function zoomPilihan() { var L = []; if (!S.kamDepan && (ZM.min < 0.95 || ZM.uw)) L.push(ZM.min < 0.95 ? Math.round(Math.max(ZM.min, 0.5) * 10) / 10 : 0.5); L.push(1, 2); if (ZM.max >= 3) L.push(3); if (ZM.max >= 5) L.push(5); return L; }
function zoomTombol() { var k = $('kam'); if (!k) return; var b = $('kZoom'); if (!b) { b = document.createElement('div'); b.id = 'kZoom'; ($('kBar') || k).appendChild(b); }
  b.innerHTML = zoomPilihan().map(function (z) { return '<button data-z="' + z + '"><span class="rl">' + String(z).replace('.', ',') + '×</span></button>'; }).join('');
  [].forEach.call(b.children, function (x) { x.onclick = function () { if (S.rec && ZM.uw && (+x.getAttribute('data-z') < 1) !== !!ZM.diUw) return toast('Ganti lensa setelah rekaman berhenti.', 2500); zoomKe(+x.getAttribute('data-z')); }; }); zoomTanda(); }
function zoomTanda() { var b = $('kZoom'); if (!b) return; palLabel(); var z = S.z || 1, p = zoomPilihan(), a = p[0]; p.forEach(function (v) { if (z >= v - 0.05) a = v; });
  [].forEach.call(b.children, function (x) { var v = +x.getAttribute('data-z'), on = v === a; x.className = on ? 'on' : ''; x.firstChild.textContent = String(on ? Math.round(z * 10) / 10 : v).replace('.', ',') + '×'; }); }
function zoomKe(z) { var bawah = ZM.min < 0.95 ? ZM.min : ZM.uw ? 0.5 : 1; z = Math.max(bawah, Math.min(Math.max(ZM.max, 6), z)); S.z = z;
  var perluUw = ZM.uw && ZM.min >= 0.95 && z < 0.98 ? 1 : 0;
  if (perluUw !== ZM.diUw && !S.rec) return gantiLensa(perluUw);
  var t = zoomTrek(), dasar = ZM.diUw ? 0.5 : 1, ada = ZM.max > ZM.min, nz = ada ? Math.max(ZM.min, Math.min(ZM.max, z / dasar)) : 1;
  S.zd = Math.max(1, z / dasar / nz);
  if (ada && t) t.applyConstraints({ advanced: [{ zoom: nz }] }).catch(function () { S.zd = Math.max(1, z / dasar); lapisan(); });
  zoomTanda(); lapisan(); }
function gantiLensa(uw) { if (S._lensa) return; S._lensa = 1; var lama = S.stream, id = uw ? ZM.uw : ZM.utama;
  if (lama) lama.getTracks().forEach(function (t) { t.stop(); });
  var v = { width: { ideal: 1920 }, height: { ideal: 1440 } }; if (id) v.deviceId = { exact: id }; else v.facingMode = { ideal: 'environment' };
  navigator.mediaDevices.getUserMedia({ video: v, audio: false }).then(function (st) { S._lensa = 0; S.stream = st; ZM.diUw = uw; if (!$('kv')) { st.getTracks().forEach(function (t) { t.stop(); }); S.stream = null; return; } $('kv').srcObject = st; zoomSiap(); })
    .catch(function () { S._lensa = 0; if (uw) { ZM.uw = ''; S.z = 1; toast('Lensa 0,5× tidak bisa dibuka di HP ini.', 3000); gantiLensa(0); } else toast('Kamera gagal dibuka – keluar lalu buka kamera lagi.', 4000); }); }
/* cubit untuk zoom; ketuk blok STA untuk menyembunyikan isi cap berurutan */
var STA_URUT = [['jam', 'Jam disembunyikan'], ['tgl', 'Tanggal disembunyikan'], ['ket', 'Keterangan disembunyikan'], ['kaki', 'Nama & instansi disembunyikan'], ['peta', 'Peta kecil disembunyikan'], ['lain', 'Jembatan & arah disembunyikan']];
function staSembunyi(k) { for (var i = 0; i < (S.lvl || 0); i++) if (STA_URUT[i][0] === k) return true; return false; }
function staKetuk() { S.lvl = ((S.lvl || 0) + 1) % (STA_URUT.length + 1); toast(S.lvl ? STA_URUT[S.lvl - 1][1] : 'Cap lengkap kembali', 1600); lapisan(); }
function pasangSentuh(d) { var j0 = 0, z0 = 1, jarak = function (e) { return Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); };
  d.addEventListener('touchstart', function (e) { if (e.touches.length === 2) { j0 = jarak(e); z0 = S.z || 1; } }, { passive: true });
  d.addEventListener('touchmove', function (e) { if (e.touches.length !== 2 || !j0) return; e.preventDefault(); var n = Date.now(); if (n - (S._cubit || 0) < 60) return; S._cubit = n; zoomKe(z0 * jarak(e) / j0); }, { passive: false });
  d.addEventListener('touchend', function (e) { if (e.touches.length < 2) j0 = 0; }, { passive: true });
  d.addEventListener('click', function (e) { var t = e.target; if (t.closest('#kamInfo')) return staKetuk(); if (t.id !== 'kv' && t !== d) return; var r = $('kOv').getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, b = S._kotak;
    if (b && x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3]) staKetuk(); }); }
function hariWita(d) { var w = new Date(d.getTime() + (8 * 60 + d.getTimezoneOffset()) * 60000), H = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', "Jum'at", 'Sabtu'];
  return { teks: H[w.getDay()] + ', ' + pad(w.getDate(), 2) + '/' + pad(w.getMonth() + 1, 2) + '/' + w.getFullYear() + ' ' + pad(w.getHours(), 2) + ':' + pad(w.getMinutes(), 2) + ' WITA', exif: w.getFullYear() + ':' + pad(w.getMonth() + 1, 2) + ':' + pad(w.getDate(), 2) + ' ' + pad(w.getHours(), 2) + ':' + pad(w.getMinutes(), 2) + ':' + pad(w.getSeconds(), 2),
    file: w.getFullYear() + '-' + pad(w.getMonth() + 1, 2) + '-' + pad(w.getDate(), 2) + '_' + pad(w.getHours(), 2) + pad(w.getMinutes(), 2) + pad(w.getSeconds(), 2) }; }
var LOGO = new Image(); LOGO.src = 'icon-192-v3.png';
var LOGOPU = new Image(); LOGOPU.src = 'logo-pu.svg';   /* v6.11 D: logo PU berdampingan dengan logo SASANDO di sisi paling luar */
function stempel(src, W, H, rot) {
  var o = S.kini || hitung() || {}, now = new Date(), wt = hariWita(now), ket = ($('kKet') && $('kKet').value || '').trim(), O = S.opsi, Lk = lokasiTeks(o), prog = S.prog || '';
  var mx = 2400, sk = Math.min(1, mx / Math.max(W, H)), w0 = Math.round(W * sk), h0 = Math.round(H * sk), samping = rot === 90 || rot === 270;
  W = samping ? h0 : w0; H = samping ? w0 : h0;
  var cv = document.createElement('canvas'); cv.width = W; cv.height = H; var c = cv.getContext('2d');
  c.save(); c.translate(W / 2, H / 2); c.rotate((rot === 90 ? -90 : rot === 270 ? 90 : rot === 180 ? 180 : 0) * Math.PI / 180); c.drawImage(src, -w0 / 2, -h0 / 2, w0, h0); c.restore();
  gambarCap(c, W, H, o, ket, wt, prog);
  cv.toBlob(function (bl) { bl.arrayBuffer().then(function (buf) {
    var desc = Lk.sta + ' ' + (o.rid ? o.rid + ' ' + o.ruas : '') + (prog !== '' ? ' | Progres ' + prog + '%' : '') + (ket ? ' | ' + ket : '');
    var out = new Blob([tambahExif(new Uint8Array(buf), { lat: o.lat, lon: o.lon, acc: o.acc, waktu: wt.exif, desc: desc })], { type: 'image/jpeg' });
    var nama = wt.file + '_STA-' + (o.dekat && o.staAda ? fmtSta(o.sta, staMode()).replace('+', '') : 'luar') + '.jpg';
    simpanFoto(out, nama, { lat: o.lat, lon: o.lon, acc: o.acc, rid: o.rid || '', ruas: o.ruas || '', sta: o.dekat && o.staAda ? fmtSta(o.sta, O.sta) : '', jarak: o.d, arah: o.arah || '', ket: (prog !== '' ? 'Progres ' + prog + '%' + (ket ? ' · ' : '') : '') + ket, prog: prog, ppk: o.w2 ? o.ppk || '' : '', sat: o.sat || '', kait: S.prof.tingkat === 'penuh' && o.lsrDekat ? 'lsr:' + o.lsrDekat.id : '' });
    progSetelahFoto();   /* v6.62: urut/tahan/sekali pakai */
  }); }, 'image/jpeg', 0.9);
}
/* v4.74: satu fungsi menggambar cap + logo – dipakai foto, pratinjau kamera dan pratinjau Cap & logo (hasil = yang terlihat) */
function gambarCap(c, W, H, o, ket, wt, prog) {
  var O = Object.assign({}, S.opsi), Lk = lokasiTeks(o); if (prog === undefined) prog = S.prog;   /* v6.62: baris Progres di cap */
  if (staSembunyi('jam') && O.waktu !== 'tidak') O.waktu = 'tgl'; if (staSembunyi('tgl')) O.waktu = 'tidak'; if (staSembunyi('ket')) ket = ''; if (staSembunyi('peta')) O.peta = false; if (staSembunyi('lain')) { O.jbt = false; O.arah = false; }
  var u = Math.min(W, H) / 1000 * ({ sk: 0.55, kecil: 0.8, sedang: 1, besar: 1.25 }[O.ukuran] || 1), pdg = 14 * u, mini = O.peta ? 200 * u : 0, luar = Lk.warna === 'luar';
  var baris = [{ t: Lk.sta, f: 'bold ' + Math.round(44 * u) + 'px Arial', c: '#fff' }, { t: Lk.ruas, f: 'bold ' + Math.round(23 * u) + 'px Arial', c: luar ? '#FB923C' : '#F2C14E', maks: 2 }];
  if (prog !== '' && prog != null) baris.push({ t: 'Progres ' + prog + '%', f: 'bold ' + Math.round(30 * u) + 'px Arial', c: '#86EFAC' });
  if (O.jbt && o.diAtas) baris.push({ t: 'Jembatan ' + o.diAtas.n + ' · P ' + (o.diAtas.p || '?') + ' m · L ' + (o.diAtas.lb || '?') + ' m' + (o.diAtas.ba ? ' · ' + o.diAtas.ba : '') + (o.diAtas.th ? ' · ' + o.diAtas.th : '') + ' · STA ' + fmtSta(o.diAtas.sta), f: Math.round(20 * u) + 'px Arial', c: '#7DD3FC', maks: 2 });
  if (o.lat) baris.push({ t: (!O.koord || O.koord === 'dec' ? 'Lat ' + o.lat.toFixed(6) + '°  Long ' + o.lon.toFixed(6) + '°' : fmtKoordL(o.lat, o.lon, O.koord)) + '  ±' + Math.round(o.acc) + ' m' + (O.arah && o.arah ? ' · Arah ' + o.arah : '') + (o.acc > 18 ? ' · akurasi rendah' : ''), f: Math.round(21 * u) + 'px Arial', c: '#fff' });
  if (O.waktu !== 'tidak') baris.push({ t: O.waktu === 'tgl' ? wt.teks.replace(/\s\d{2}:\d{2} WITA$/, '') : wt.teks, f: Math.round(21 * u) + 'px Arial', c: '#fff' });   /* v4.75 K16 */
  if (ket) baris.push({ t: ket, f: 'italic ' + Math.round(21 * u) + 'px Arial', c: '#fff', maks: 2 });
  baris.push({ t: staSembunyi('kaki') ? 'SASANDO · Satker PJN Wilayah II NTT' : capKaki(), f: Math.round(15 * u) + 'px Arial', c: '#ddd', maks: 2 });
  var maxT = W * 0.86 - (mini ? mini + 3 * pdg : 2 * pdg), B2 = [];   /* baris panjang dipecah; v4.74 K8: maks 2 baris lalu "…" */
  baris.forEach(function (b) { c.font = b.f; if (c.measureText(b.t).width <= maxT) { B2.push(b); return; } var k = b.t.split(' '), cur = '', P = [];
    k.forEach(function (w) { var t2 = cur ? cur + ' ' + w : w; if (c.measureText(t2).width > maxT && cur) { P.push(cur); cur = w; } else cur = t2; }); if (cur) P.push(cur);
    if (b.maks && P.length > b.maks) { var a = P.slice(0, b.maks), l = a[b.maks - 1] + ' ' + P.slice(b.maks).join(' '); while (l.length > 3 && c.measureText(l + '…').width > maxT) l = l.slice(0, -1); a[b.maks - 1] = l.trim() + '…'; P = a; }
    P.forEach(function (t) { B2.push({ t: t, f: b.f, c: b.c }); }); });
  baris = B2;
  var lebarT = 0, tinggiT = 0; baris.forEach(function (b) { c.font = b.f; b.w = c.measureText(b.t).width; b.h = parseInt(b.f.match(/(\d+)px/)[1], 10) * 1.25; lebarT = Math.max(lebarT, b.w); tinggiT += b.h; });
  if (mini) mini = Math.max(mini, Math.min(tinggiT, W - lebarT - 5 * pdg, 260 * u));   /* v6.19: peta mengisi tinggi kotak */
  var bw = Math.min(W - 2 * pdg, (mini ? mini + pdg : 0) + lebarT + 2 * pdg), bh = Math.max(tinggiT + 2 * pdg, mini + 2 * pdg), m3 = pdg * 1.5;
  var bx = /tengah/.test(O.letak) ? (W - bw) / 2 : /kanan/.test(O.letak) ? W - bw - m3 : m3, by = /atas/.test(O.letak) ? m3 : H - bh - m3;
  c.fillStyle = 'rgba(30,30,30,' + (1 - (O.kotakAlpha == null ? 28 : +O.kotakAlpha) / 100).toFixed(2) + ')'; kotak(c, bx, by, bw, bh, 12 * u); c.fill();
  if (c.canvas.id === 'kOv' && c.getTransform) { var m = c.getTransform(), dp = c.canvas.width / (parseFloat(c.canvas.style.width) || c.canvas.width), P = [[bx, by], [bx + bw, by + bh]].map(function (p) { return [(m.a * p[0] + m.c * p[1] + m.e) / dp, (m.b * p[0] + m.d * p[1] + m.f) / dp]; });
    S._kotak = [Math.min(P[0][0], P[1][0]), Math.min(P[0][1], P[1][1]), Math.max(P[0][0], P[1][0]), Math.max(P[0][1], P[1][1])]; }
  if (mini) { if (c.canvas && c.canvas.id === 'kOv') S._miniBox = { x: bx + pdg, y: by + (bh - mini) / 2, s: mini }; petaMini(c, bx + pdg, by + (bh - mini) / 2, mini, o); } else if (c.canvas && c.canvas.id === 'kOv') S._miniBox = null;
  var tx = bx + pdg + (mini ? mini + pdg : 0), ty = by + pdg; baris.forEach(function (b) { c.font = b.f; c.fillStyle = b.c; c.textBaseline = 'top'; c.fillText(b.t, tx, ty, bw - (tx - bx) - pdg); ty += b.h; });
  var ukL = { kecil: 0.7, sedang: 1, besar: 1.4 };
  var gambarLogo = function (img, pos, uk, alpha, maxW) { if (!img || pos === 'tidak' || !img.width) return 0; var h = 90 * u * ukL[uk], w = Math.min(maxW || 9e9, h * img.width / img.height); h = w * img.height / img.width;
    var x = /ki/.test(pos) ? m3 : W - w - m3, y = /-b$/.test(pos) ? H - h - m3 : m3; return { x: x, y: y, w: w, h: h, img: img, a: 1 - (alpha || 0) / 100 }; };
  var Lg = S.logo ? gambarLogo(S.logo, { ka: 'ka', ki: 'ki', kab: 'ka-b', kib: 'ki-b' }[O.logoPos] || 'ka', O.logoUk, O.logoAlpha, W * 0.35) : 0;
  var sp = O.sasPos === 'ka2' ? 'ka' : ({ ka: 'ka', ki: 'ki', kab: 'ka-b', kib: 'ki-b', tidak: 'tidak' }[O.sasPos] || 'ka'), Sg = gambarLogo(LOGO, sp, O.sasUk, O.sasAlpha);
  var PUg = (sp !== 'tidak' && LOGOPU.width && Sg) ? gambarLogo(LOGOPU, sp, O.sasUk, 0) : 0;
  if (PUg) { if (/ki/.test(sp)) { PUg.x = m3; Sg.x = PUg.x + PUg.w + pdg; } else { PUg.x = W - PUg.w - m3; Sg.x = PUg.x - Sg.w - pdg; } PUg.y = Sg.y; Sg.y = Sg.y; 
    if (Lg && Math.abs(Lg.y - Sg.y) < 5 && /ki/.test(sp) === /ki/.test(O.logoPos || 'ki')) { if (/ki/.test(sp)) Lg.x = Sg.x + Sg.w + pdg; else Lg.x = Sg.x - Lg.w - pdg; } }   /* logo pengguna tidak bertumpuk: bergeser ke dalam bila satu sisi */
  else if (Lg && Sg && Math.abs(Lg.y - Sg.y) < 5 && Math.abs((Lg.x + Lg.w / 2) - (Sg.x + Sg.w / 2)) < (Lg.w + Sg.w) / 2) { if (/ki/.test(sp)) Sg.x = Lg.x + Lg.w + pdg; else Sg.x = Lg.x - Sg.w - pdg; }   /* jangan bertumpuk */
  [Lg, Sg, PUg].forEach(function (g) { if (g && g.x < bx + bw && g.x + g.w > bx && g.y < by + bh && g.y + g.h > by) g.y = /atas/.test(O.letak) ? by + bh + pdg : by - g.h - pdg; });   /* logo tidak menutup kotak cap */
  [Lg, Sg, PUg].forEach(function (g) { if (!g) return; try { c.globalAlpha = g.a;
    if (g === PUg) { c.save(); kotak(c, g.x, g.y, g.w, g.h, g.h * 0.205); c.clip(); c.drawImage(g.img, g.x, g.y, g.w, g.h); c.restore(); }   /* v6.16 G: sudut membulat = ikon SASANDO (radius 20,5%) */
    else c.drawImage(g.img, g.x, g.y, g.w, g.h); c.globalAlpha = 1; } catch (e) { } });
}
function kotak(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
/* v6.16 H: peta dasar OpenStreetMap di bawah garis ruas (ubin CORS di-cache sw.js; gagal/tanpa sinyal → latar polos seperti sebelumnya) */
var UBIN = {}, UBIN_Z = 16, UBIN_N = 0;
function ubinKey(z, x, y) { return z + '/' + x + '/' + y; }
function ubinAmbil(z, x, y) { var k = ubinKey(z, x, y), u = UBIN[k]; if (u) return u.ok ? u.img : null; if (UBIN_N > 400) { UBIN = {}; UBIN_N = 0; }
  u = UBIN[k] = { ok: 0, img: new Image() }; UBIN_N++; u.img.crossOrigin = 'anonymous'; u.img.onload = function () { u.ok = 1; clearTimeout(ubinAmbil._t); ubinAmbil._t = setTimeout(function () { if ($('kOv')) lapisan(); if ($('cPv')) gambarPvCap(); }, 120); };   /* v6.17 E: ubin selesai dimuat → gambar ulang cap LIVE (dulu hanya tampil di pratinjau) */ u.img.onerror = function () { setTimeout(function () { delete UBIN[k]; }, 30000); };
  u.img.src = 'https://' + 'abc'[(x + y) % 3] + '.tile.openstreetmap.org/' + z + '/' + x + '/' + y + '.png?c=1'; return null; }
function petaDasar(c, x, y, s, lat, lon, R) {
  var z = UBIN_Z, n = Math.pow(2, z), px = (lon + 180) / 360 * n * 256, la = lat * Math.PI / 180, py = (1 - Math.log(Math.tan(la) + 1 / Math.cos(la)) / Math.PI) / 2 * n * 256;
  var mpp = 156543.03392 * Math.cos(la) / n, k = s / (2 * R / mpp), half = s / 2 / k, ada = 0;
  for (var tx = Math.floor((px - half) / 256); tx <= Math.floor((px + half) / 256); tx++) for (var ty = Math.floor((py - half) / 256); ty <= Math.floor((py + half) / 256); ty++) {
    var im = ubinAmbil(z, ((tx % n) + n) % n, ty); if (!im) continue; ada = 1; c.drawImage(im, x + s / 2 + (tx * 256 - px) * k, y + s / 2 + (ty * 256 - py) * k, 256 * k + 0.5, 256 * k + 0.5); }
  if (ada) { c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(x, y, s, s); }
  return ada;
}
/* v6.21 + v6.43: jarak > 20 m → panah tegak lurus ke jalan; jarak ≤ 20 m → panah sejajar jalan arah STA kecil → STA besar */
/* v6.65 butir 9: posisi di IJD (aturan sama dengan lokasiTeks) → panah & sorotan memakai jalur IJD, bukan jalan nasional */
function diIjd(o) { return !!(o && o.ijd && o.ijd.k != null && (!o.dekat || o.ijd.d + 5 < (o.d == null ? 1e9 : o.d))); }
function titikJalan(o) { var P = xy(o.lat, o.lon), C = S._tj, ik = diIjd(o) ? o.ijd.k : -1; if (C && C.idx === S.idx && C.ik === ik && Math.hypot(P[0] - C.p[0], P[1] - C.p[1]) < 2) return C;
  var best = 9e18, q = null, dir = null, SG = ik >= 0 ? S.idx.ijdSeg.filter(function (g) { return g.ijd === ik; }) : S.idx.seg; SG.forEach(function (g) { var ax = g.a[0], ay = g.a[1], dx = g.b[0] - ax, dy = g.b[1] - ay, L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((P[0] - ax) * dx + (P[1] - ay) * dy) / L)) : 0, ex = ax + t * dx - P[0], ey = ay + t * dy - P[1], d = ex * ex + ey * ey; if (d < best) { best = d; q = [ex, ey]; var balik = g.sa != null && g.sb != null && g.sb < g.sa; dir = balik ? [-dx, -dy] : [dx, dy]; } });
  return S._tj = { idx: S.idx, p: P, v: q, dir: dir, ik: ik }; }
function panahJalan(c, cx, cy, s, rt, o, putar) { if (!S.idx) return; var tj = titikJalan(o), v = tj.v; if (!v) return; var d = Math.hypot(v[0], v[1]);
  var h = Math.max(5, s / 18);
  if (d <= 20) {
    var dir = tj.dir; if (!dir || Math.hypot(dir[0], dir[1]) < 0.01) return;
    var off = Math.max(rt * 1.45, s * 0.09), y1 = s * 0.16, y2 = -s * 0.24;
    c.save(); c.translate(cx, cy); c.rotate(Math.atan2(dir[0], dir[1]) + putar); c.lineCap = 'round'; c.lineJoin = 'round';
    [['#fff', Math.max(3.5, s / 46)], ['#16A34A', Math.max(2, s / 92)]].forEach(function (w) {
      c.strokeStyle = w[0]; c.lineWidth = w[1]; c.beginPath();
      c.moveTo(off, y1); c.lineTo(off, y2);
      c.moveTo(off - h * 0.52, y2 + h * 0.82); c.lineTo(off, y2); c.lineTo(off + h * 0.52, y2 + h * 0.82);
      c.stroke();
    });
    c.restore(); return;
  }
  var p = Math.min(s * 0.42, Math.max(s * 0.24, d * s / 600));
  c.save(); c.translate(cx, cy); c.rotate(Math.atan2(v[0], v[1]) + putar); c.lineCap = 'round'; c.lineJoin = 'round';
  [['#fff', Math.max(3, s / 55)], [diIjd(o) ? '#7E22CE' : '#EA580C', Math.max(1.5, s / 110)]].forEach(function (w) { c.strokeStyle = w[0]; c.lineWidth = w[1]; c.beginPath(); c.moveTo(0, -rt); c.lineTo(0, -p); c.moveTo(-h * 0.5, -p + h * 0.8); c.lineTo(0, -p); c.lineTo(h * 0.5, -p + h * 0.8); c.stroke(); });
  c.restore(); }
function petaMini(c, x, y, s, o) { c.save(); c.fillStyle = '#F3F4F6'; kotak(c, x, y, s, s, 8); c.fill(); c.clip(); var ada = false, dasar = 0;
  var hd = S.kompas != null ? S.kompas : o.head, ikutHP = S.opsi.petaArah === 'hadap' && hd != null, putar = ikutHP ? -hd * Math.PI / 180 : 0, cx = x + s / 2, cy = y + s / 2;   /* v6.19: kunci utara / kunci arah hadap */
  c.save(); if (putar) { c.translate(cx, cy); c.rotate(putar); c.translate(-cx, -cy); }
  var L = putar ? s * 1.45 : s, R = 300 * L / s, k = s / 600;   /* saat diputar area digambar lebih luas agar sudut tidak kosong */
  if (o.lat && S.opsi.petaDasar !== false) try { dasar = petaDasar(c, cx - L / 2, cy - L / 2, L, o.lat, o.lon, R); } catch (e) { dasar = 0; }
  if (o.lat && S.idx) { var P = xy(o.lat, o.lon), f = function (q) { return [cx + (q[0] - P[0]) * k, cy - (q[1] - P[1]) * k]; };
    var inIjd = diIjd(o), ikA = o.ijd && o.ijd.k != null ? o.ijd.k : -1;   /* v6.65 butir 9 */
    S.idx.seg.forEach(function (g) { if (Math.abs(g.a[0] - P[0]) > R * 1.5 || Math.abs(g.a[1] - P[1]) > R * 1.5) return; ada = true; var r = S.idx.ruas[g.id] || {}, a = f(g.a), b = f(g.b), sor = !inIjd && g.id === o.rid;
      c.strokeStyle = sor ? (r.w2 ? '#DC2626' : '#F97316') : r.w2 ? '#6B7280' : '#B8BEC8'; c.lineWidth = sor ? 4 : 3; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); });
    if (S.idx.ijdSeg) { c.lineCap = 'round'; [0, 1].forEach(function (lap) { S.idx.ijdSeg.forEach(function (g) { if (Math.abs(g.a[0] - P[0]) > R * 1.5 || Math.abs(g.a[1] - P[1]) > R * 1.5) return; var akt = g.ijd === ikA; if ((lap === 0) === akt) return; ada = true; var a = f(g.a), b = f(g.b);
      if (akt) { c.strokeStyle = '#fff'; c.lineWidth = Math.max(6, s / 30); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
      c.strokeStyle = akt ? '#7E22CE' : '#C4B5FD'; c.lineWidth = akt ? Math.max(4, s / 45) : 3; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }); }); }
    if (o.diAtas) { var j = f(xy(o.diAtas.lat, o.diAtas.lon)); c.fillStyle = '#2563EB'; c.beginPath(); c.arc(j[0], j[1], 5, 0, 7); c.fill(); } }
  c.restore();
  if (o.lat) { var rt = Math.max(5, s / 20);
    panahJalan(c, cx, cy, s, rt, o, putar);
    if (hd != null && !S.tanpaKompas) { c.save(); c.translate(cx, cy); c.rotate(ikutHP ? 0 : hd * Math.PI / 180);   /* kerucut & panah arah hadap menempel di titik posisi */
      c.fillStyle = 'rgba(37,99,235,0.28)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, s * 0.3, -Math.PI / 2 - 0.55, -Math.PI / 2 + 0.55); c.closePath(); c.fill();
      c.fillStyle = '#1D4ED8'; c.strokeStyle = '#fff'; c.lineWidth = Math.max(1, s / 110); c.beginPath(); c.moveTo(0, -rt - s / 8); c.lineTo(-rt * 0.9, -rt * 0.55); c.lineTo(rt * 0.9, -rt * 0.55); c.closePath(); c.stroke(); c.fill(); c.restore(); }
    c.fillStyle = '#DC2626'; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, rt, 0, 7); c.fill(); c.stroke(); }
  if (dasar) { c.fillStyle = 'rgba(255,255,255,0.75)'; c.fillRect(x, y + s - s / 13, s, s / 13); c.fillStyle = '#333'; c.font = Math.round(s / 17) + 'px Arial'; c.textBaseline = 'bottom'; c.textAlign = 'left'; c.fillText('© OpenStreetMap', x + 4, y + s - 2); }   /* atribusi wajib OSM */
  c.restore();
  /* jarum utara: di pojok kanan atas, ikut berputar bila peta berputar */
  var ux = x + s - s * 0.11, uy = y + s * 0.11, ur = s * 0.09; c.save(); c.fillStyle = 'rgba(255,255,255,0.92)'; c.beginPath(); c.arc(ux, uy, ur, 0, 7); c.fill(); c.translate(ux, uy); c.save(); c.rotate(putar);
  c.fillStyle = '#DC2626'; c.beginPath(); c.moveTo(0, -ur * 0.95); c.lineTo(-ur * 0.35, -ur * 0.4); c.lineTo(ur * 0.35, -ur * 0.4); c.closePath(); c.fill(); c.restore();   /* jarum berputar, huruf U tetap tegak */
  c.fillStyle = '#111'; c.font = 'bold ' + Math.round(ur * 0.95) + 'px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('U', 0, ur * 0.08); c.restore(); c.textAlign = 'left'; }

/* ---------- pengaturan cap & logo (layar penuh, tersimpan di akun) */
function lCap() { var O = S.opsi;
  var r = function (k, v, t) { return '<label class="rb"><input type="radio" name="' + k + '" value="' + v + '"' + (String(O[k]) === String(v) ? ' checked' : '') + '> ' + t + '</label>'; }, cb = function (k, t) { return '<label class="rb"><input type="checkbox" data-k="' + k + '"' + (O[k] ? ' checked' : '') + '> ' + t + '</label>'; };
  var pos4 = function (k, tidak) { return r(k, 'ki', 'Kiri atas') + r(k, 'ka', 'Kanan atas') + r(k, 'kib', 'Kiri bawah') + r(k, 'kab', 'Kanan bawah') + (tidak ? r(k, 'tidak', 'Tidak ditampilkan') : ''); };
  app.innerHTML = '<div class="kartu"><h2>⚙ Cap foto & logo</h2><div class="note">Tersimpan di akun Anda – ikut ke HP lain.</div>' +
    '<div class="cPvW"><canvas id="cPv"></canvas><div class="note">Pratinjau langsung – berubah seketika saat pengaturan diubah. Latar: bingkai kamera terakhir.</div><div class="seg2"><button class="btn o" id="cPvR" data-r="0">▯ Tegak</button><button class="btn o" id="cPvR2" data-r="90">▭ Mendatar</button></div></div>' +
    '<h3>Kotak cap</h3><div class="grid2">' + r('letak', 'kiri', 'Kiri bawah') + r('letak', 'tengah', 'Tengah bawah') + r('letak', 'kanan', 'Kanan bawah') + r('letak', 'atas', 'Kiri atas') + r('letak', 'kananatas', 'Kanan atas') + '</div>' +
    '<div class="grid2">' + r('ukuran', 'sk', 'Sangat kecil') + r('ukuran', 'kecil', 'Kecil') + r('ukuran', 'sedang', 'Sedang') + r('ukuran', 'besar', 'Besar') + '</div><div class="grid2">' + r('sta', 'tepat', 'STA tepat (m)') + r('sta', '25', 'Per 25 m') + r('sta', '100', 'Per 100 m') + '</div>' +
    '<label>Transparansi kotak cap <span id="cKaV">' + (O.kotakAlpha == null ? 28 : O.kotakAlpha) + '%</span></label><input type="range" id="cKa" min="0" max="90" step="2" value="' + (O.kotakAlpha == null ? 28 : O.kotakAlpha) + '">' +
    '<h3>Format koordinat</h3><div class="note">Dipakai di layar kamera dan cap foto. Tautan peta tetap desimal.</div><div class="grid2">' + Object.keys(KOORD_PILIH).map(function (k) { return r('koord', k, KOORD_PILIH[k] + ' <small>' + fmtKoordL(-9.774222, 124.474917, k) + '</small>'); }).join('') + '</div>' +
    '<h3>Progres di kamera</h3><div class="note">Tombol 0 · 50 · 100% di layar kamera. Pilih cara kerjanya (juga bisa diganti dengan tombol kecil di sebelahnya).</div>' + r('progMode', 'kosong', 'Sekali pakai – kosong lagi setelah memotret') + r('progMode', 'tahan', 'Tahan – pilihan tetap sampai diganti') + r('progMode', 'urut', 'Urut 0 → 50 → 100 otomatis, lalu kosong') +
    '<h3>Waktu di cap</h3>' + r('waktu', 'jam', 'Hari, tanggal & jam') + r('waktu', 'tgl', 'Hari & tanggal saja') + r('waktu', 'tidak', 'Tidak ditampilkan') +
    cb('peta', 'Peta mini ruas') + cb('jbt', 'Baris jembatan') + cb('arah', 'Arah Normal/Opposite (hanya ≤ 50 m dari ruas)') +
    '<h3>Baris bawah cap</h3>' + cb('capNama', 'Nama: ' + esc(S.prof.nama || '')) + (S.prof.instansi ? cb('capInst', 'Instansi: ' + esc(S.prof.instansi)) : '') + '<label>Teks sendiri (opsional)</label><input id="cTeks" maxlength="80" placeholder="mis. Pengawasan Paket JB – CV Maju" value="' + esc(O.capTeks || '') + '">' +
    '<h3>Logo perusahaan / instansi</h3><div class="note">Disarankan <b>PNG berlatar transparan</b> agar menyatu dengan foto. JPG boleh – latar putih bisa dihapus di bawah.</div>' +
    '<div class="lgPrev"><canvas id="cLg" width="240" height="120"></canvas></div><input type="file" id="cLgF" accept="image/png,image/jpeg"><button class="btn o" id="cLgH"' + (S.logo ? '' : ' disabled') + '>Hapus logo</button>' +
    cb('logoPutih', 'Hapus latar putih') + '<label>Kepekaan hapus putih <span id="cAmbV">' + O.logoAmbang + '</span></label><input type="range" id="cAmb" min="180" max="252" value="' + O.logoAmbang + '">' +
    '<label>Transparansi logo <span id="cAlV">' + (O.logoAlpha || 0) + '%</span></label><input type="range" id="cAl" min="0" max="90" step="5" value="' + (O.logoAlpha || 0) + '">' +
    '<div class="grid2">' + pos4('logoPos') + '</div><div class="grid2">' + r('logoUk', 'kecil', 'Kecil') + r('logoUk', 'sedang', 'Sedang') + r('logoUk', 'besar', 'Besar') + '</div>' +
    '<h3>Logo SASANDO</h3><div class="grid2">' + pos4('sasPos', 1) + '</div><div class="grid2">' + r('sasUk', 'kecil', 'Kecil') + r('sasUk', 'sedang', 'Sedang') + r('sasUk', 'besar', 'Besar') + '</div><label>Transparansi <span id="cSaV">' + (O.sasAlpha || 0) + '%</span></label><input type="range" id="cSa" min="0" max="90" step="5" value="' + (O.sasAlpha || 0) + '">' +
    cb('balikSensor', 'Balik arah sensor orientasi (pakai bila foto otomatis tetap terbalik di HP ini)') + '<h3>Menyimpan</h3>' + cb('simpanOto', 'Simpan otomatis ke HP setelah memotret' + (IOS ? ' (iPhone: membuka layar file – disarankan dimatikan, pakai tombol Simpan ke Foto)' : ' (folder Download, tampil di Galeri › Download)')) + '<h3>Kirim ke SASANDO' + (S.prof.tingkat === 'penuh' ? '' : ' <small>(diperiksa admin/PPK)</small>') + '</h3>' + r('kirimMode', 'tunda', 'Otomatis 10 detik setelah memotret – bisa dibatalkan') + r('kirimMode', 'manual', 'Manual – foto menunggu di Antrean sampai Anda menekan Kirim') + r('kirimMode', 'langsung', 'Langsung kirim') + r('kirimMode', 'tidak', 'Tidak dikirim (hanya di HP)') +
    '<div class="note">Foto yang sudah terkirim dapat Anda hapus sendiri di menu <b>Foto saya</b>.</div>' +
    '<button class="btn lebar" id="cOk">Simpan & kembali ke kamera</button></div>';
  var ubah = function () { O.kirim = O.kirimMode !== 'tidak'; simpanOpsi(true); gambarPvCap(); };
  app.addEventListener('input', function () { gambarPvCap(); });
  S.pvRot = S.pvRot || 0; [$('cPvR'), $('cPvR2')].forEach(function (b) { b.onclick = function () { S.pvRot = +b.getAttribute('data-r'); gambarPvCap(); }; });
  $('cKa').oninput = function () { O.kotakAlpha = +this.value; $('cKaV').textContent = this.value + '%'; gambarPvCap(); }; $('cKa').onchange = ubah;
  app.querySelectorAll('input[type=radio]').forEach(function (x) { x.onchange = function () { O[x.name] = x.value; ubah(); }; });
  app.querySelectorAll('input[type=checkbox]').forEach(function (x) { x.onchange = function () { O[x.getAttribute('data-k')] = x.checked; ubah(); if (x.getAttribute('data-k') === 'logoPutih' && S.logoAsli) olahLogo(S.logoAsli); }; });
  $('cTeks').onchange = function () { O.capTeks = this.value.trim(); ubah(); }; $('cTeks').oninput = function () { O.capTeks = this.value.trim(); gambarPvCap(); };
  $('cAl').oninput = function () { O.logoAlpha = +this.value; $('cAlV').textContent = this.value + '%'; gambarPrevLogo(); gambarPvCap(); }; $('cAl').onchange = ubah;
  $('cSa').oninput = function () { O.sasAlpha = +this.value; $('cSaV').textContent = this.value + '%'; gambarPvCap(); }; $('cSa').onchange = ubah;
  $('cAmb').oninput = function () { O.logoAmbang = +this.value; $('cAmbV').textContent = this.value; }; $('cAmb').onchange = function () { ubah(); if (S.logoAsli && O.logoPutih) olahLogo(S.logoAsli); };
  $('cLgF').onchange = function () { var f = this.files[0]; if (!f) return; if (!/png/i.test(f.type)) toast('Tip: PNG berlatar transparan memberi hasil terbaik. Untuk JPG, centang "Hapus latar putih".', 6000);
    var im = new Image(); im.onload = function () { S.logoAsli = im; var putihB = (function () { var c = document.createElement('canvas'), k = Math.min(1, 200 / Math.max(im.width, im.height)); c.width = Math.max(1, im.width * k | 0); c.height = Math.max(1, im.height * k | 0); var x = c.getContext('2d'); x.drawImage(im, 0, 0, c.width, c.height);
        var a = x.getImageData(0, 0, c.width, c.height).data, n = 0; for (var i = 0; i < a.length; i += 4) if (a[i + 3] > 200 && a[i] > 235 && a[i + 1] > 235 && a[i + 2] > 235) n++; return n / (a.length / 4) > 0.2; })();
      if (putihB && !O.logoPutih) toast('Logo berlatar putih – "Hapus latar putih" dinyalakan otomatis. Matikan bila hasilnya kurang pas.', 6000);
      if ((putihB || !/png/i.test(f.type)) && !O.logoPutih) { O.logoPutih = true; simpanOpsi(true); var c = app.querySelector('[data-k=logoPutih]'); if (c) c.checked = true; } olahLogo(im); }; im.src = URL.createObjectURL(f); };
  $('cLgH').onclick = function () { if (!confirm('Hapus logo dari cap foto?')) return; S.logo = null; S.logoAsli = null; kvSet('logo', ''); api({ api: 'logo', t: S.t, hapus: 1 }).catch(function () { }); gambarPrevLogo(); this.disabled = true; };
  $('cOk').onclick = function () { O.capTeks = $('cTeks').value.trim(); simpanOpsi(true); izinSensor(); layar('kamera'); };
  gambarPrevLogo(); gambarPvCap(); }
/* v4.74 K9: pratinjau Cap & logo memakai gambarCap yang sama dengan foto */
function contohLokasi() { return { lat: -9.86123, lon: 124.28411, acc: 4, rid: '44031', ruas: 'BTS. KOTA SOE - NIKINIKI', dekat: true, w2: true, staAda: true, sta: 12345, d: 3, arah: 'Normal', ppk: 'PPK 2.1', sat: 'Wilayah 2' }; }
function gambarPvCap() { var cv = $('cPv'); if (!cv) return; var b = S.bingkai, r = S.pvRot || 0, bw = b ? b.width : 900, bh = b ? b.height : 1200;
  var W0 = r ? bh : bw, H0 = r ? bw : bh, lebar = Math.min((cv.parentNode.clientWidth || 360), 520), k = lebar / W0, dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.round(W0 * k), H = Math.round(H0 * k);
  cv.style.width = W + 'px'; cv.style.height = H + 'px'; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (b) { c.save(); c.translate(W / 2, H / 2); c.rotate(r ? -Math.PI / 2 : 0); var dw = (r ? H : W), dh = (r ? W : H); c.drawImage(b, -dw / 2, -dh / 2, dw, dh); c.restore(); }
  else { var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9cc3e6'); g.addColorStop(0.55, '#d9e4ea'); g.addColorStop(0.56, '#6b7280'); g.addColorStop(1, '#374151'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.strokeStyle = '#facc15'; c.setLineDash([18, 14]); c.lineWidth = 4; c.beginPath(); c.moveTo(W / 2, H * 0.58); c.lineTo(W / 2, H); c.stroke(); c.setLineDash([]); }
  var o = S.kini && S.kini.lat ? S.kini : contohLokasi(); gambarCap(c, W, H, o, 'contoh keterangan', hariWita(new Date()), '50');
  ['cPvR', 'cPvR2'].forEach(function (i) { var x = $(i); if (x) x.classList.toggle('k', +x.getAttribute('data-r') === r); }); }
function olahLogo(im) { var mx = 600, k = Math.min(1, mx / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
  var x = c.getContext('2d'); x.drawImage(im, 0, 0, c.width, c.height);
  if (S.opsi.logoPutih) { var d = x.getImageData(0, 0, c.width, c.height), a = d.data, t = S.opsi.logoAmbang || 235;
    for (var p = 0; p < a.length; p += 4) { var mn = Math.min(a[p], a[p + 1], a[p + 2]), mxv = Math.max(a[p], a[p + 1], a[p + 2]);   /* putih & abu sangat terang → transparan, tepi dihaluskan */
      if (mxv - mn < 40 && mn >= t) a[p + 3] = 0; else if (mxv - mn < 40 && mn >= t - 25) a[p + 3] = Math.min(a[p + 3], Math.round(255 * (t - mn) / 25)); }
    x.putImageData(d, 0, 0); }
  var url = c.toDataURL('image/png'); kvSet('logo', url); pasangLogo(url); setTimeout(gambarPrevLogo, 100); if ($('cLgH')) $('cLgH').disabled = false;
  if (S.t && navigator.onLine) apiPost({ api: 'logo', t: S.t, data: url }).then(function () { toast('✓ Logo tersimpan di akun', 2500); }).catch(function (e) { toast('Logo tersimpan di HP; gagal ke akun: ' + esc(e.message), 5000); }); }
function gambarPrevLogo() { var c = $('cLg'); if (!c) return; var x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height);
  for (var i = 0; i < c.width; i += 20) for (var j = 0; j < c.height; j += 20) { x.fillStyle = ((i + j) / 20) % 2 ? '#8b9bb0' : '#5b6b80'; x.fillRect(i, j, 20, 20); }   /* latar kotak-kotak = foto */
  if (S.logo) { var k = Math.min(220 / S.logo.width, 100 / S.logo.height); x.globalAlpha = 1 - (S.opsi.logoAlpha || 0) / 100; x.drawImage(S.logo, (c.width - S.logo.width * k) / 2, (c.height - S.logo.height * k) / 2, S.logo.width * k, S.logo.height * k); x.globalAlpha = 1; }
  else { x.fillStyle = '#fff'; x.font = '14px Arial'; x.fillText('Belum ada logo', 70, 64); } }

/* ---------- EXIF (GPS, waktu, keterangan) */
function tambahExif(jpg, m) {
  if (jpg[0] !== 0xFF || jpg[1] !== 0xD8) return jpg;
  var E = [], rat = function (v, d) { return [Math.round(v * d), d]; }, dms = function (v) { v = Math.abs(v); var d = Math.floor(v), mm = Math.floor((v - d) * 60), s = ((v - d) * 60 - mm) * 60; return [[d, 1], [mm, 1], rat(s, 1000)]; };
  var ascii = function (s) { s = String(s).replace(/[^\x20-\x7E]/g, '?') + '\0'; return Array.prototype.map.call(s, function (ch) { return ch.charCodeAt(0); }); };
  var ifd0 = [[0x010E, 2, ascii(m.desc || '')], [0x010F, 2, ascii('SASANDO')], [0x0131, 2, ascii('SASANDO Lapangan 4.75')], [0x0132, 2, ascii(m.waktu)], [0x8769, 4, [0]]];
  var exif = [[0x9003, 2, ascii(m.waktu)], [0x9004, 2, ascii(m.waktu)], [0x9011, 2, ascii('+08:00')]];
  var gps = m.lat != null ? [[0x0000, 1, [2, 3, 0, 0]], [0x0001, 2, ascii(m.lat < 0 ? 'S' : 'N')], [0x0002, 5, dms(m.lat)], [0x0003, 2, ascii(m.lon < 0 ? 'W' : 'E')], [0x0004, 5, dms(m.lon)], [0x001F, 5, [rat(m.acc || 0, 10)]]] : null;
  if (gps) ifd0.push([0x8825, 4, [0]]);
  var sz = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8 }, len = function (e) { return e[1] === 5 ? e[2].length * 8 : e[1] === 2 || e[1] === 1 ? e[2].length : e[2].length * sz[e[1]]; };
  var ifdLen = function (L) { return 2 + L.length * 12 + 4 + L.reduce(function (s, e) { var n = len(e); return s + (n > 4 ? n + (n & 1) : 0); }, 0); };
  var o0 = 8, oE = o0 + ifdLen(ifd0), oG = oE + ifdLen(exif), total = oG + (gps ? ifdLen(gps) : 0);
  ifd0.forEach(function (e) { if (e[0] === 0x8769) e[2] = [oE]; if (e[0] === 0x8825) e[2] = [oG]; });
  var b = new DataView(new ArrayBuffer(total)), w16 = function (p, v) { b.setUint16(p, v, true); }, w32 = function (p, v) { b.setUint32(p, v, true); };
  b.setUint8(0, 0x49); b.setUint8(1, 0x49); w16(2, 42); w32(4, 8);
  var tulis = function (L, off) { L.sort(function (a, c) { return a[0] - c[0]; }); w16(off, L.length); var data = off + 2 + L.length * 12 + 4;
    L.forEach(function (e, i) { var p = off + 2 + i * 12, n = len(e), cnt = e[1] === 5 ? e[2].length : e[1] === 2 || e[1] === 1 ? e[2].length : e[2].length; w16(p, e[0]); w16(p + 2, e[1]); w32(p + 4, cnt);
      var tgt = n > 4 ? data : p + 8; if (n > 4) { w32(p + 8, data); data += n + (n & 1); }
      e[2].forEach(function (v, k) { if (e[1] === 5) { w32(tgt + k * 8, v[0]); w32(tgt + k * 8 + 4, v[1]); } else if (e[1] === 4) w32(tgt + k * 4, v); else if (e[1] === 3) w16(tgt + k * 2, v); else b.setUint8(tgt + k, v); }); });
    w32(off + 2 + L.length * 12, 0); };
  tulis(ifd0, o0); tulis(exif, oE); if (gps) tulis(gps, oG);
  var tiff = new Uint8Array(b.buffer), app1 = new Uint8Array(4 + 6 + tiff.length); app1[0] = 0xFF; app1[1] = 0xE1; var L2 = 2 + 6 + tiff.length; app1[2] = L2 >> 8; app1[3] = L2 & 255;
  [0x45, 0x78, 0x69, 0x66, 0, 0].forEach(function (v, i) { app1[4 + i] = v; }); app1.set(tiff, 10);
  var out = new Uint8Array(jpg.length + app1.length); out.set(jpg.subarray(0, 2), 0); out.set(app1, 2); out.set(jpg.subarray(2), 2 + app1.length); return out;
}

/* ---------- simpan, pratinjau, bagikan, antrean kirim */
function unduh(url, nama) { var a = document.createElement('a'); a.href = url; a.download = nama; document.body.appendChild(a); a.click(); a.remove(); }
function bagikan(blob, nama) { var f = new File([blob], nama, { type: 'image/jpeg' });
  if (navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f], title: nama }).catch(function () { });
  unduh(URL.createObjectURL(blob), nama); if (IOS) toast('Di layar file: ketuk ⬆ Bagikan › <b>Simpan Gambar</b>.', 6000); }
function miniatur(url, cb) { var im = new Image(); im.onload = function () { var k = Math.min(1, 320 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); cb(c.toDataURL('image/jpeg', 0.7)); }; im.onerror = function () { cb(''); }; im.src = url; }
/* v4.74 K10: foto TIDAK langsung terkirim – hitung mundur 10 detik (bisa dibatalkan), mode manual, atau langsung */
var TUNDA_MS = 10000;
function modeKirim() { var m = S.opsi.kirimMode || 'tunda'; return S.opsi.kirim === false && m === 'tunda' ? 'tidak' : m; }
function simpanFoto(blob, nama, meta) {
  var url = URL.createObjectURL(blob), uid = Date.now().toString(36) + Math.random().toString(36).slice(2, 8), mk = modeKirim();
  if ($('kamGal')) $('kamGal').style.backgroundImage = 'url(' + url + ')'; if ($('kKet')) { $('kKet').value = ''; lapisan(); }
  if (S.opsi.simpanOto) unduh(url, nama);
  if (JL.trip) { JL.trip.foto.push({ uid: uid, nama: nama, sta: meta.sta, t: Date.now(), lat: meta.lat, lon: meta.lon }); simpanTrip(); }
  if (meta.lat) { S._fotoLok = [meta.lat, meta.lon]; ivlTulis(); }
  if (S._oto) { S._oto = false; toast('📷 Otomatis: STA ' + (meta.sta || '–') + (mk === 'tidak' ? ' (tidak masuk antrean)' : ''), 1800); if (mk === 'tidak' && !S.opsi.simpanOto) unduh(url, nama); }
  else pratinjau({ url: url, blob: blob, nama: nama, meta: meta, uid: uid, baru: true, mk: mk });
  if (mk === 'tidak') return;
  var r = new FileReader(); r.onload = function () { miniatur(r.result, function (th) {
    var st = mk === 'manual' ? 'ditahan' : mk === 'tunda' ? 'tunda' : 'menunggu';
    idb('antre', 'readwrite', function (s) { return s.put({ uid: uid, data: r.result, thumb: th, nama: nama, meta: meta, t: Date.now(), siapT: Date.now() + (st === 'tunda' ? TUNDA_MS : 0), st: st }); })
      .then(function () { if (st === 'menunggu') kirimAntre(); else if (st === 'tunda') setTimeout(kirimAntre, TUNDA_MS + 300); }); }); }; r.readAsDataURL(blob);
}
function antreAmbil(uid) { return idb('antre', 'readonly', function (s) { return s.get(uid); }); }
function antreUbah(uid, st) { return antreAmbil(uid).then(function (x) { if (!x) return null; x.st = st; x.siapT = Date.now(); return idb('antre', 'readwrite', function (s) { return s.put(x); }).then(function () { return x; }); }); }
function pratinjau(x) { pulihSkala(); var v = $('pv'); if (v) v.remove(); v = document.createElement('div'); v.id = 'pv';
  v.innerHTML = '<img src="' + x.url + '" alt=""><div class="pvB"><div id="pvK" class="pvK"></div><div class="pvN">' + esc(x.nama) + (x.st ? ' · ' + esc(x.st) : '') + '</div>' +
    '<button class="btn k" id="pvS">⬇ Simpan ke ' + (IOS ? 'Foto' : 'HP') + '</button><button class="btn o" id="pvB">⬆ Bagikan</button>' + (x.baru ? '<button class="btn o" id="pvU">📷 Lanjut</button>' : '<button class="btn o" id="pvU">Tutup</button>') + '<button class="btn o" id="pvH">🗑 Hapus</button></div>';
  document.body.appendChild(v);
  var blob = function () { return x.blob ? Promise.resolve(x.blob) : fetch(x.url).then(function (r) { return r.blob(); }); };
  $('pvS').onclick = function () { blob().then(function (b) { if (IOS) bagikan(b, x.nama); else { unduh(URL.createObjectURL(b), x.nama); toast('✓ Tersimpan di folder Download', 2500); } }); };
  $('pvB').onclick = function () { blob().then(function (b) { bagikan(b, x.nama); }); };
  $('pvU').onclick = function () { clearInterval(v._t); v.remove(); if (!x.baru && S.mode === 'antre') lAntre(); };
  $('pvH').onclick = function () { var terkirim = v._terkirim;
    if (!confirm(terkirim ? 'Foto ini SUDAH terkirim ke SASANDO. Hapus dari SASANDO juga? (Salinan di galeri HP tidak terhapus.)' : 'Hapus foto ini dari antrean kirim? (Salinan yang sudah tersimpan di galeri HP tidak terhapus.)')) return;
    (terkirim ? hapusDiServer(terkirim) : idb('antre', 'readwrite', function (s) { return s.delete(x.uid); })).then(function () { clearInterval(v._t); v.remove(); toast(terkirim ? '✓ Foto dihapus dari SASANDO' : 'Foto dihapus dari antrean', 2500); if (S.mode === 'antre') lAntre(); }).catch(function (e) { toast(esc(e.message), 5000); }); };
  var k = $('pvK'), tulis = function () { if (!$('pvK')) return clearInterval(v._t);
    if (x.mk === 'tidak') { k.innerHTML = '📵 Tidak dikirim ke SASANDO (pengaturan Cap & logo)'; return clearInterval(v._t); }
    antreAmbil(x.uid).then(function (a) { if (!$('pvK')) return;
      if (!a) { kvGet('terkirim').then(function (T) { var t = (T || []).filter(function (y) { return y.uid === x.uid; })[0]; if (t) { v._terkirim = t; k.innerHTML = '✓ Terkirim ke SASANDO · <a id="pvHs">hapus dari server</a>'; $('pvHs').onclick = $('pvH').onclick; clearInterval(v._t); } else if (x.baru) k.innerHTML = '⏳ menyiapkan…'; }); return; }
      if (a.st === 'tunda') { var d = Math.max(0, Math.ceil((a.siapT - Date.now()) / 1000)); k.innerHTML = '⏳ Dikirim ke SASANDO dalam <b>' + d + '</b> dtk <button class="btn k kc" id="pvBatal">Batal kirim</button>';
        $('pvBatal').onclick = function () { antreUbah(x.uid, 'ditahan').then(tulis); toast('Foto tidak dikirim – tersimpan di Antrean.', 2500); }; }
      else if (a.st === 'ditahan') { k.innerHTML = '⏸ Belum dikirim <button class="btn k kc" id="pvKirim">Kirim sekarang</button>'; $('pvKirim').onclick = function () { antreUbah(x.uid, 'menunggu').then(function () { kirimAntre(); tulis(); }); }; }
      else k.innerHTML = a.st === 'mengirim' ? '⟳ mengirim…' : a.st === 'gagal' ? '⚠ gagal: ' + esc(a.alasan || '') + ' – dicoba lagi saat ada sinyal' : navigator.onLine ? '⏳ menunggu dikirim' : '⏳ menunggu sinyal'; }); };
  tulis(); v._t = setInterval(tulis, 1000); }
var KIRIM = false;
function kirimAntre() { if (KIRIM || !navigator.onLine || !S.t) return; KIRIM = true;
  idb('antre', 'readonly', function (s) { return s.getAll(); }).then(function (L) { L = (L || []).filter(function (x) { return x.st === 'menunggu' || x.st === 'gagal' || x.st === 'mengirim' || (x.st === 'tunda' && (x.siapT || 0) <= Date.now()); }); var i = 0;
    var tandai = function (x, st, al) { return antreAmbil(x.uid).then(function (y) { if (!y || y.st === 'ditahan') return false; y.st = st; y.alasan = al || ''; return idb('antre', 'readwrite', function (s) { return s.put(y); }).then(function () { return true; }); }); };
    var satu = function () { if (i >= L.length) { KIRIM = false; if (S.mode === 'antre') lAntre(); return; } var x = L[i++];
      tandai(x, 'mengirim').then(function (ok) { if (!ok) return 'lewat'; return apiPost({ api: 'foto', t: S.t, uid: x.uid, data: x.data, nama: x.nama, meta: x.meta }).then(function (res) {
          return catatTerkirim({ uid: x.uid, id: res && res.id || x.uid, nama: x.nama, sta: x.meta.sta, ruas: x.meta.ruas, ket: x.meta.ket, t: Date.now(), thumb: x.thumb || '' }).then(function () { return idb('antre', 'readwrite', function (s) { return s.delete(x.uid); }); }); }); })
        .then(satu, function (e) { tandai(x, 'gagal', e.message); KIRIM = false; if (/LOGIN/.test(e.message)) toast('Sesi berakhir – foto tetap di antrean. Masuk lagi untuk mengirim.', 6000); if (S.mode === 'antre') lAntre(); }); };
    satu(); }).catch(function () { KIRIM = false; }); }
setInterval(function () { if (navigator.onLine) { kirimAntre(); kirimMasukanAntre(); } }, 15000);
window.addEventListener('online', kirimAntre);
function catatTerkirim(o) { return kvGet('terkirim').then(function (T) { T = (T || []).filter(function (y) { return y.uid !== o.uid; }); T.unshift(o); return kvSet('terkirim', T.slice(0, 120)); }); }
function hapusDiServer(t) { if (!navigator.onLine) return Promise.reject(new Error('Perlu sinyal untuk menghapus foto di SASANDO.'));
  return api({ api: 'hapusfoto', t: S.t, id: t.id || t.uid }).then(function () { return kvGet('terkirim').then(function (T) { return kvSet('terkirim', (T || []).filter(function (y) { return (y.id || y.uid) !== (t.id || t.uid); })); }); }); }
function lAntre() { idb('antre', 'readonly', function (s) { return s.getAll(); }).then(function (L) { L = (L || []).sort(function (a, b) { return b.t - a.t; });
  var stT = function (x) { return x.st === 'mengirim' ? '⟳ mengirim' : x.st === 'gagal' ? '⚠ gagal: ' + esc(x.alasan || '') : x.st === 'ditahan' ? '⏸ ditahan – belum dikirim' : x.st === 'tunda' ? '⏳ dikirim sebentar lagi' : navigator.onLine ? '⏳ menunggu' : '⏳ menunggu sinyal'; };
  app.innerHTML = '<div class="kartu"><h2>Antrean foto</h2><div class="note">' + L.length + ' foto belum terkirim ke SASANDO. Foto <b>ditahan</b> hanya terkirim bila Anda menekan Kirim. Ketuk foto untuk melihat, menyimpan, membagikan, atau menghapus.</div>' +
    '<div class="galeri">' + L.map(function (x) { return '<figure data-u="' + x.uid + '"><img src="' + (x.thumb || x.data) + '" alt=""><figcaption>' + esc(x.meta.sta ? 'STA ' + x.meta.sta : 'di luar ruas') + '<br><small>' + stT(x) + '</small>' + (x.st === 'ditahan' ? '<br><button class="btn k kc" data-k="' + x.uid + '">Kirim</button>' : '') + '</figcaption><button class="hp" data-h="' + x.uid + '" aria-label="Hapus">🗑</button></figure>'; }).join('') + '</div>' +
    (L.length ? '<button class="btn lebar" id="aK">⟳ Kirim semua sekarang</button><button class="btn o lebar" id="aH">🗑 Hapus semua antrean</button>' : '<div class="msg ok">Tidak ada foto di antrean.</div>') + '<button class="btn o lebar" id="aSaya">🖼 Foto saya di SASANDO (hapus yang terlanjur terkirim)</button><button class="btn o lebar" id="aKam">📷 Kembali ke kamera</button></div>';
  app.querySelectorAll('figure').forEach(function (f) { f.onclick = function (e) { if (e.target.closest('button')) return; var x = L.filter(function (y) { return y.uid === f.getAttribute('data-u'); })[0]; pratinjau({ url: x.data, nama: x.nama, uid: x.uid, st: stT(x).replace(/<[^>]+>/g, '') }); }; });
  app.querySelectorAll('button.hp').forEach(function (b) { b.onclick = function () { if (!confirm('Hapus foto ini dari antrean?')) return; idb('antre', 'readwrite', function (s) { return s.delete(b.getAttribute('data-h')); }).then(lAntre); }; });
  app.querySelectorAll('button[data-k]').forEach(function (b) { b.onclick = function () { antreUbah(b.getAttribute('data-k'), 'menunggu').then(function () { kirimAntre(); setTimeout(lAntre, 800); }); }; });
  if ($('aK')) $('aK').onclick = function () { Promise.all(L.filter(function (x) { return x.st === 'ditahan' || x.st === 'tunda'; }).map(function (x) { return antreUbah(x.uid, 'menunggu'); })).then(function () { kirimAntre(); setTimeout(lAntre, 1500); }); };
  if ($('aH')) $('aH').onclick = function () { if (!confirm('Hapus SEMUA ' + L.length + ' foto dari antrean? Foto yang sudah tersimpan di galeri HP tidak terhapus.')) return; idb('antre', 'readwrite', function (s) { return s.clear(); }).then(lAntre); };
  $('aSaya').onclick = function () { layar('fotosaya'); };
  $('aKam').onclick = function () { izinSensor(); layar('kamera'); }; }); }
/* v4.74 K10: Foto saya – daftar foto yang sudah terkirim, hapus sendiri */
function lFotoSaya() { app.innerHTML = '<div class="kartu"><h2>🖼 Foto saya di SASANDO</h2><div class="muat">Memuat…</div></div>';
  kvGet('terkirim').then(function (T) { T = T || []; var lokal = {}; T.forEach(function (t) { lokal[t.id || t.uid] = t; });
    var tulis = function (D, ket) { app.innerHTML = '<div class="kartu"><h2>🖼 Foto saya di SASANDO</h2><div class="note">' + ket + ' Hapus memindahkan foto ke tempat sampah Drive SASANDO (terhapus permanen ± 30 hari) dan menghilangkannya dari galeri SASANDO. Salinan di galeri HP tidak terhapus.</div>' +
        '<div class="galeri">' + D.map(function (f) { var l = lokal[f.id] || {}; return '<figure><div class="fs">' + (l.thumb ? '<img src="' + l.thumb + '" alt="">' : '<span>🖼</span>') + '</div><figcaption>' + esc(f.sta ? 'STA ' + f.sta : 'di luar ruas') + '<br><small>' + esc(new Date(f.waktu || l.t || Date.now()).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })) + (f.status === 'antre' ? ' · menunggu diperiksa' : f.status === 'ditolak' ? ' · ditolak' + (f.alasan ? ': ' + esc(f.alasan) : '') : '') + '</small>' + (f.status === 'ditolak' ? '<br><button class="btn au" style="font-size:13px;padding:6px 10px">📷 Ambil ulang</button>' : '') + (f.ket ? '<br><small>' + esc(f.ket) + '</small>' : '') + '</figcaption><button class="hp" data-i="' + esc(f.id) + '" aria-label="Hapus dari SASANDO">🗑</button></figure>'; }).join('') + '</div>' +
        (D.length ? '' : '<div class="msg ok">Belum ada foto terkirim.</div>') + '<button class="btn o lebar" id="fsK">‹ Antrean foto</button></div>';
      app.querySelectorAll('button.hp').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-i'); if (!confirm('Hapus foto ini dari SASANDO?')) return; b.disabled = true;
        hapusDiServer({ id: id }).then(function () { toast('✓ Foto dihapus dari SASANDO', 2500); lFotoSaya(); }).catch(function (e) { b.disabled = false; toast(esc(e.message), 5000); }); }; });
      $('fsK').onclick = function () { layar('antre'); };
      app.querySelectorAll('button.au').forEach(function (b) { b.onclick = function () { izinSensor(); layar('kamera'); }; }); };
    if (!navigator.onLine) return tulis(T.map(function (t) { return { id: t.id || t.uid, sta: t.sta, ket: t.ket, waktu: new Date(t.t).toISOString(), status: '' }; }), 'Offline – menampilkan foto yang dikirim dari HP ini. Menghapus perlu sinyal.');
    api({ api: 'fotosaya', t: S.t }).then(function (o) { tulis(o.foto || [], (o.foto || []).length + ' foto terkirim dari akun Anda (semua perangkat).'); })
      .catch(function (e) { tulis(T.map(function (t) { return { id: t.id || t.uid, sta: t.sta, ket: t.ket, waktu: new Date(t.t).toISOString() }; }), 'Gagal memuat dari server (' + esc(e.message) + ') – menampilkan foto dari HP ini.'); }); }); }

/* ---------- Mode Jelajah (v4.74: offline penuh K11, kunci tujuan & ikuti rute K12, ikon + nama jembatan/longsoran K13, catatan perjalanan K14) */
var JM = null, JL = {};
function lJelajah() {
  app.innerHTML = '';
  var d = document.createElement('div'); d.id = 'jel';
  d.innerHTML =
    '<div id="jelPeta"><div id="jelMap"></div>' +
      '<div id="jelPanel">' +
        '<div class="bar"><button id="jX">‹ Menu</button><span id="jG">GPS…</span><button id="jTj">🎯 Tujuan</button></div>' +
        '<div id="jRute" class="hide"></div>' +
        '<div class="jHeadRow"><div class="sta" id="jS">STA –</div><div class="ru" id="jR">Menunggu GPS…</div></div>' +
      '</div>' +
      '<div id="jDekat" class="hide"></div>' +
      '<div id="jelCtrl">' +
        '<button id="jPutar" class="kU jBtn" title="Utara / Arah depan di atas"><b>U</b></button>' +
        '<button id="jIkut" class="jBtn on" title="Ikuti posisi">◎</button>' +
        '<button id="jLapis" class="jBtn" title="Peta satelit & lapisan">🗺</button>' +
        '<button id="jCari" class="jBtn" title="Cari cepat STA / jembatan / longsoran">🔍</button>' +
        '<button id="jBagi" class="jBtn" title="Bagikan lokasi STA">📤</button>' +
        '<button id="jInfo" class="jBtn" title="Legenda peta">ℹ</button>' +
        '<button id="jKam" class="jBtn jKamBtn" title="Buka Kamera STA">📷</button>' +
      '</div>' +
      '<div id="jLapisBox" class="jPop hide">' +
        '<div class="jPopH"><b>Peta & Lapisan</b><button id="jLapisX">✕</button></div>' +
        '<div class="jBaseRow"><button id="jBaseOsm" class="on">Peta Jalan</button><button id="jBaseSat">Satelit</button></div>' +
        '<label><input type="checkbox" id="jlIri" checked> Ruas & IRI</label>' +
        '<label><input type="checkbox" id="jlJbt" checked> Jembatan</label>' +
        '<label><input type="checkbox" id="jlLsr" checked> Longsoran</label>' +
        '<label><input type="checkbox" id="jlIjd" checked> Jalan Daerah (IJD)</label>' +
        '<label><input type="checkbox" id="jlPos" checked> Posko</label>' +
      '</div>' +
      '<div id="jLeg" class="leg hide"><i style="background:#16A34A"></i>IRI &lt;4 <i style="background:#EAB308"></i>4–8 <i style="background:#F97316"></i>8–12 <i style="background:#DC2626"></i>≥12 <i style="background:#9CA3AF"></i>– <span class="ikJ mini"></span>jembatan <span class="ikL mini"></span>longsoran <i style="background:#A855F7"></i>IJD</div>' +
      '<div id="jOff" class="hide">📴 Offline – peta dasar hanya untuk area yang pernah dibuka; ruas, STA, jembatan & longsoran tetap tampil.</div>' +
      '<div id="jelSheet" class="min">' +
        '<button id="jSheetBtn" class="jSheetBar"><span class="jGrip"></span><span id="jSheetLbl">▲ Rincian ruas, jembatan, longsoran & paket</span></button>' +
        '<div id="jelSheetBody"><div id="jI" class="jI"></div><div id="jK" class="jK"></div><div id="jT" class="blk pen"></div><div class="ab blk" id="jB"></div><div class="lsr blk" id="jL"></div><div class="pk blk" id="jP"></div><div class="ijd blk" id="jIjd"></div></div>' +
      '</div>' +
    '</div>';
  document.body.appendChild(d);
  $('jX').onclick = function () { layar('menu'); };
  $('jKam').onclick = function () { JL.dariJel = 1; izinSensor(); layar('kamera'); };
  $('jTj').onclick = pilihTujuan;
  $('jInfo').onclick = function () { var el = $('jLeg'); if (el) { el.classList.toggle('hide'); this.classList.toggle('on', !el.classList.contains('hide')); } };
  $('jSheetBtn').onclick = function () { var s = $('jelSheet'); if (!s) return; s.classList.toggle('min'); var lbl = $('jSheetLbl'); if (lbl) lbl.textContent = s.classList.contains('min') ? '▲ Rincian ruas, jembatan, longsoran & paket' : '▼ Tutup rincian'; };
  $('jLapis').onclick = function () { var b = $('jLapisBox'); if (b) { b.classList.toggle('hide'); this.classList.toggle('on', !b.classList.contains('hide')); } };
  $('jLapisX').onclick = function () { $('jLapisBox').classList.add('hide'); $('jLapis').classList.remove('on'); };
  $('jCari').onclick = jelCariCepat;
  $('jBagi').onclick = jelBagikanSta;
  JL.ikut = true; JL.putar = false; JL._putarBusy = false; JL._putarT = null; JL._dekatId = '';
  $('jIkut').onclick = function () { JL.ikut = !JL.ikut; this.classList.toggle('on', JL.ikut); if (JL.ikut && S.kini) JM.setView([S.kini.lat, S.kini.lon]); };
  $('jPutar').onclick = function (e) {
    if (e) { e.stopPropagation(); e.preventDefault(); }
    if (JL._putarBusy || !JM) return;
    JL._putarBusy = true; JL._rotDeg = null; JL._rotTs = 0;
    if (JL._putarT) { clearTimeout(JL._putarT); JL._putarT = null; }
    JL.putar = !JL.putar;
    this.classList.toggle('on', JL.putar);
    kompasU(S.kompas != null ? S.kompas : (S.kini ? S.kini.head : null));
    $('jelPeta').classList.toggle('putar', JL.putar);
    petaPutarUkur();
    if (JL.putar) {
      JM.dragging.disable(); JL.ikut = true; $('jIkut').classList.add('on');
      var hd0 = S.kompas != null ? S.kompas : (S.kini ? S.kini.head : null);
      if (hd0 == null) toast('Arah belum ada – bergeraklah atau izinkan kompas.', 2600);
      else jelSetRot(hd0, true);
    } else {
      JM.dragging.enable(); jelSetRot(null, true);
    }
    JL._putarT = setTimeout(function () {
      JL._putarT = null; JL._putarBusy = false;
      if (!JM) return;
      try { JM.invalidateSize(false); if (S.kini) JM.setView([S.kini.lat, S.kini.lon], JM.getZoom(), { animate: false }); } catch (err) { }
    }, 360);
  };
  var offT = function () { if ($('jOff')) $('jOff').classList.toggle('hide', navigator.onLine); }; offT();
  JL._offT = offT; window.addEventListener('online', offT); window.addEventListener('offline', offT);
  if (typeof L === 'undefined') { $('jelMap').innerHTML = '<div style="color:#fff;padding:80px 20px">Peta belum termuat (buka sekali saat ada sinyal agar tersimpan untuk offline).</div>'; }
  else {
    JM = L.map('jelMap', { zoomControl: false, preferCanvas: true }).setView([-9.9, 124.2], 9);
    JL.baseOsm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { crossOrigin: true, maxZoom: 19, attribution: '© OSM' }).addTo(JM);
    JL.baseSat = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { crossOrigin: true, maxZoom: 19, attribution: '© Esri' });
    $('jBaseOsm').onclick = function () { if (!JM) return; if (JM.hasLayer(JL.baseSat)) JM.removeLayer(JL.baseSat); if (!JM.hasLayer(JL.baseOsm)) JL.baseOsm.addTo(JM); this.classList.add('on'); $('jBaseSat').classList.remove('on'); };
    $('jBaseSat').onclick = function () { if (!JM) return; if (JM.hasLayer(JL.baseOsm)) JM.removeLayer(JL.baseOsm); if (!JM.hasLayer(JL.baseSat)) JL.baseSat.addTo(JM); this.classList.add('on'); $('jBaseOsm').classList.remove('on'); };
    JM.on('dragstart', function () { JL.ikut = false; if ($('jIkut')) $('jIkut').classList.remove('on'); });
    JM.on('zoomend', function () { if ($('jelMap')) $('jelMap').classList.toggle('zd', JM.getZoom() >= 13); });
    $('jelMap').classList.toggle('zd', JM.getZoom() >= 13);
    gambarJelajah();
    [['jlIri', 'lgIri'], ['jlJbt', 'lgJbt'], ['jlLsr', 'lgLsr'], ['jlIjd', 'lgIjd'], ['jlPos', 'lgPos']].forEach(function (p) {
      var cb = $(p[0]); if (!cb) return;
      cb.onchange = function () { var lg = JL[p[1]]; if (!JM || !lg) return; if (cb.checked) lg.addTo(JM); else JM.removeLayer(lg); };
    });
    var qj = /[?&]jelajah=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/.exec(location.search || '');
    if (qj) { JL.ikut = false; if ($('jIkut')) $('jIkut').classList.remove('on'); JM.setView([+qj[1], +qj[2]], 15); }
  }
  kvGet('tripAktif').then(function (t) { if (t && !JL.trip) JL.trip = t; if (JL.trip && JL.trip.tujuan && !JL.rute) setTujuan(JL.trip.tujuan, true); ruteTulis(); });
  mulaiGps(); kompasMulai(); wake(true); perbarui();
}
function jelBagikanSta() {
  var o = S.kini; if (!o || o.lat == null) { toast('Menunggu posisi GPS…', 2000); return; }
  var sta = $('jS') ? $('jS').textContent : 'STA –', ru = $('jR') ? $('jR').textContent : '';
  var txt = sta + (ru ? ' · ' + ru : '') + '\nhttps://maps.google.com/?q=' + o.lat.toFixed(6) + ',' + o.lon.toFixed(6) + '\n(SASANDO · PJN II NTT)';
  if (navigator.share) navigator.share({ title: 'Lokasi ' + sta, text: txt }).catch(function () { });
  else if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { toast('✓ Lokasi STA disalin', 2000); }).catch(function () { toast(txt, 3000); });
  else toast(txt, 3000);
}
function jelCariCepat() {
  var old = $('jCariDlg'); if (old) { old.remove(); return; }
  var L2 = daftarTujuan();
  var w = document.createElement('div'); w.id = 'jCariDlg'; w.className = 'jCariDlg';
  w.innerHTML = '<div class="jCariCard"><div class="jPopH"><b>🔍 Cari Cepat STA / Jembatan / Longsoran</b><button id="jCariX">✕</button></div><input id="jCariIn" type="search" placeholder="Ketik nama jembatan, ruas, atau STA…"><div id="jCariList" class="jCariList"></div></div>';
  document.body.appendChild(w);
  $('jCariX').onclick = function () { w.remove(); };
  var render = function (q) {
    var s = (q || '').trim().toLowerCase(), h = L2.filter(function (x) { return !s || (x.n + ' ' + x.sub).toLowerCase().indexOf(s) >= 0; }).slice(0, 30);
    $('jCariList').innerHTML = h.length ? h.map(function (x, i) { return '<button class="jCariItem" data-i="' + i + '"><b>' + esc(x.n) + '</b><small>' + esc(x.sub) + '</small></button>'; }).join('') : '<div style="padding:12px;color:#64748b;font-size:12px">Tidak ditemukan.</div>';
    $('jCariList').querySelectorAll('.jCariItem').forEach(function (b) {
      b.onclick = function () {
        var x = h[+b.getAttribute('data-i')]; w.remove();
        if (JM && x && x.lat != null) { JL.ikut = false; if ($('jIkut')) $('jIkut').classList.remove('on'); JM.setView([x.lat, x.lon], 16); toast('📍 ' + x.n, 2500); }
      };
    });
  };
  $('jCariIn').oninput = function () { render(this.value); };
  render(''); $('jCariIn').focus();
}
function jelSetRot(deg, paksa) {
  var m = $('jelMap'); if (!m) return;
  if (deg == null) { JL._rotDeg = null; JL._rotTs = 0; m.style.transform = ''; m.style.setProperty('--jr', '0deg'); return; }
  var now = Date.now(), d = Math.round(deg);
  if (!paksa && JL._rotTs && now - JL._rotTs < 140) return;
  if (!paksa && JL._rotDeg != null) { var diff = Math.abs(((d - JL._rotDeg + 540) % 360) - 180); if (diff < 2.5) return; }
  JL._rotTs = now; JL._rotDeg = d;
  m.style.transform = 'rotate(' + (-d) + 'deg) translateZ(0)';
  m.style.setProperty('--jr', d + 'deg');
}
function ikon(kls, nama, warna) { return L.divIcon({ html: '<span class="ikIn"><span class="' + kls + '"' + (warna ? ' style="--w:' + warna + '"' : '') + '></span>' + (nama ? '<span class="nm">' + esc(nama) + '</span>' : '') + '</span>', className: 'ikW', iconSize: [18, 18], iconAnchor: [9, 9] }); }
function gambarJelajah() { var I = S.idx, rend = L.canvas({ padding: 0.5 });
  JL.lgIri = L.layerGroup().addTo(JM); JL.lgIjd = L.layerGroup().addTo(JM); JL.lgJbt = L.layerGroup().addTo(JM); JL.lgLsr = L.layerGroup().addTo(JM); JL.lgPos = L.layerGroup().addTo(JM);
  I.seg.forEach(function (g) { var r = I.ruas[g.id] || {}; if (r.w2) L.polyline([g.la, g.lb], { renderer: rend, color: iriWarna(g.sa == null ? null : iri(g.id, g.sa)), weight: 5, opacity: .9 }).addTo(JL.lgIri);
    else L.polyline([g.la, g.lb], { renderer: rend, color: '#94A3B8', weight: 3, opacity: .8 }).addTo(JL.lgIri).bindPopup('<b>' + esc(g.id + ' ' + (r.n || '')) + '</b><br>' + esc(satTeks({ sat: r.sat, ppk: r.ppk })) + '<br><span style="color:#64748b">ruas nasional di luar PJN II</span>'); });
  (I.ijd || []).forEach(function (u) { var P = dekode(u.g || ''); if (P.length > 1) L.polyline(P, { renderer: rend, color: '#A855F7', weight: 4, opacity: .9, dashArray: u.perk ? '6 5' : null }).addTo(JL.lgIjd).bindPopup('<b>IJD ' + esc(u.sub) + '</b><br>STA ' + fmtSta(Math.min(u.s[0], u.s[u.s.length - 1])) + ' – ' + fmtSta(Math.max(u.s[0], u.s[u.s.length - 1])) + (u.perk ? ' <i>(perkiraan dari garis KMZ)</i>' : '') + (u.kab ? '<br>' + esc(u.kab) : '') + (u.pk && u.pk.length ? '<br>Paket ' + esc(u.pk.join(', ')) : '') + (u.cek ? '<br><span style="color:#b45309">⚠ ' + esc(u.cek) + '</span>' : '')); });
  I.jbt.forEach(function (j) { L.marker([j.lat, j.lon], { icon: ikon(j.w2 === 0 ? 'ikJ ikJn' : 'ikJ', j.n) }).addTo(JL.lgJbt).bindPopup('<b>Jembatan ' + esc(j.n) + '</b>' + (j.w2 === 0 ? '<br><span style="color:#64748b">di luar PJN II' + (j.ppk ? ' · ' + esc(j.ppk) : '') + '</span>' : '') + '<br>STA ' + fmtSta(j.sta) + ' · P ' + (j.p || '?') + ' m · L ' + (j.lb || '?') + ' m' + (j.ba ? '<br>' + esc(j.ba) : '') + (j.th ? ' · ' + j.th : '') + '<br><a onclick="LP.tujuan(\'j\',\'' + esc(j.id) + '\')">🎯 jadikan tujuan</a>'); });
  I.lsr.forEach(function (t) { var w = { permanen: '#16A34A', semi: '#2563EB', sementara: '#EAB308', belum: '#DC2626' }[t.st] || '#9CA3AF', sta = t.sta || (t._sta != null ? fmtSta(t._sta) : '');
    L.marker([t.lat, t.lon], { icon: ikon('ikL', 'Longsoran ' + (t.n && !/STA/.test(t.n) ? t.n + ' · ' : '') + 'STA ' + sta, w) }).addTo(JL.lgLsr).bindPopup('<b>' + esc(t.n || 'Longsoran') + '</b><br>STA ' + esc(sta) + ' · ' + esc(t.j || t.st || 'belum diisi') + '<br><a onclick="LP.tujuan(\'l\',\'' + esc(t.id) + '\')">🎯 jadikan tujuan</a>'); });
  I.posko.forEach(function (p, k) { L.marker([p.lat, p.lon], { icon: ikon('ikP', 'Posko ' + p.n) }).addTo(JL.lgPos).bindPopup('<b>Posko ' + esc(p.n) + '</b><br>STA ' + esc(p.sta || '') + ' · ' + esc(p.per || '') + '<br><a onclick="LP.tujuan(\'p\',' + k + ')">🎯 jadikan tujuan</a>'); });
  JL.pos = L.marker([0, 0], { icon: L.divIcon({ html: '<div class="posU"><div class="posFov"></div><div class="posB"></div><div class="posR"></div></div>', className: '', iconSize: [36, 36], iconAnchor: [18, 18] }), interactive: false, zIndexOffset: 1000 });
  JL.acc = L.circle([0, 0], { radius: 10, color: '#DC2626', weight: 1, fillOpacity: .08, interactive: false });
  if (JL.rute) gambarRute(); }
function petaPutarUkur() { var w = $('jelPeta'), m = $('jelMap'); if (!w || !m) return; if (!JL.putar) { m.style.left = m.style.top = m.style.width = m.style.height = ''; return; }
  var W = w.clientWidth, H = w.clientHeight, d = Math.min(Math.ceil(Math.hypot(W, H)) + 4, 960); m.style.width = d + 'px'; m.style.height = d + 'px'; m.style.left = Math.round((W - d) / 2) + 'px'; m.style.top = Math.round((H - d) / 2) + 'px'; }   /* v6.40: batas maks 960px cegah OOM VRAM iOS */
window.addEventListener('resize', function () { if (JL.putar && !JL._putarBusy) { petaPutarUkur(); if (JM) try { JM.invalidateSize(false); } catch (e) { } } });
function tutupJelajah() { if (JL._putarT) { clearTimeout(JL._putarT); JL._putarT = null; } JL._putarBusy = false; if (JL._offT) { window.removeEventListener('online', JL._offT); window.removeEventListener('offline', JL._offT); JL._offT = null; } var c = $('jCariDlg'); if (c) c.remove(); var j = $('jel'); if (j) j.remove(); var t = $('tj'); if (t) t.remove(); if (JM) { try { JM.remove(); } catch (e) { } JM = null; } JL.garis = null; JL.keJalan = null; }

/* ---------- graf jaringan ruas nasional (dari data offline) – rute dihitung di HP tanpa internet */
function kunciXY(p) { return Math.round(p[0]) + ',' + Math.round(p[1]); }
function bangunGraf() { if (S.graf && S.graf.idx === S.idx) return S.graf; var I = S.idx, N = {}, nd = [], adj = [];
  var node = function (p, ll) { var k = kunciXY(p); if (N[k] == null) { N[k] = nd.length; nd.push({ p: p, ll: ll }); adj.push([]); } return N[k]; };
  var sisi = function (a, b, w, rid) { if (a === b) return; adj[a].push([b, w, rid]); adj[b].push([a, w, rid]); };
  (I.segG || I.seg).forEach(function (g) { g.na = node(g.a, g.la); g.nb = node(g.b, g.lb); g.len = Math.hypot(g.b[0] - g.a[0], g.b[1] - g.a[1]); sisi(g.na, g.nb, g.len, g.id); });
  /* simpang: setiap ujung ruas yang buntu disambungkan ke segmen terdekat (≤ 600 m) – ruas lain atau potongan ruas yang sama */
  var C = 600, sel = {}, ck = function (x, y) { return Math.floor(x / C) + ':' + Math.floor(y / C); };
  (I.segG || I.seg).forEach(function (g, k) { var a = ck(g.a[0], g.a[1]), b = ck(g.b[0], g.b[1]); (sel[a] = sel[a] || []).push(k); if (b !== a) (sel[b] = sel[b] || []).push(k); });
  var buntu = []; adj.forEach(function (e, i) { if (e.length === 1) buntu.push(i); });
  var dekatJalur = function (i) { var D = {}, q = [[i, 0]]; D[i] = 0; while (q.length) { var x = q.shift(); adj[x[0]].forEach(function (e) { var d = x[1] + e[1]; if (d <= 1500 && (D[e[0]] == null || d < D[e[0]])) { D[e[0]] = d; q.push([e[0], d]); } }); } return D; };   /* simpul yang sudah tersambung lewat jalur sendiri */
  buntu.forEach(function (i) { var p = nd[i].p, cx = Math.floor(p[0] / C), cy = Math.floor(p[1] / C), best = null, lihat = {}, sendiri = dekatJalur(i);
    for (var dx = -1; dx <= 1; dx++) for (var dy = -1; dy <= 1; dy++) (sel[(cx + dx) + ':' + (cy + dy)] || []).forEach(function (k) { if (lihat[k]) return; lihat[k] = 1; var g = (I.segG || I.seg)[k]; if (sendiri[g.na] != null || sendiri[g.nb] != null) return;
      var ax = g.a[0], ay = g.a[1], ex = g.b[0] - ax, ey = g.b[1] - ay, L2 = ex * ex + ey * ey, t = L2 ? Math.max(0, Math.min(1, ((p[0] - ax) * ex + (p[1] - ay) * ey) / L2)) : 0, d = Math.hypot(p[0] - ax - t * ex, p[1] - ay - t * ey);
      if (d <= 600 && (!best || d < best.d)) best = { d: d, g: g, t: t }; });
    if (best) { var Lg = best.g.len; sisi(i, best.g.na, best.d + best.t * Lg + 1, ''); sisi(i, best.g.nb, best.d + (1 - best.t) * Lg + 1, ''); } });
  S.graf = { idx: I, nd: nd, adj: adj }; return S.graf; }
function dijkstra(G, mulai, tujuan) { /* mulai/tujuan: [[node, jarak awal], ...] */ var n = G.nd.length, D = new Float64Array(n).fill(Infinity), P = new Int32Array(n).fill(-1), H = [];
  var push = function (d, v) { H.push([d, v]); var i = H.length - 1; while (i > 0) { var q = (i - 1) >> 1; if (H[q][0] <= H[i][0]) break; var t = H[q]; H[q] = H[i]; H[i] = t; i = q; } };
  var pop = function () { var r = H[0], e = H.pop(); if (H.length) { H[0] = e; var i = 0; for (;;) { var l = 2 * i + 1, rr = l + 1, m = i; if (l < H.length && H[l][0] < H[m][0]) m = l; if (rr < H.length && H[rr][0] < H[m][0]) m = rr; if (m === i) break; var t = H[m]; H[m] = H[i]; H[i] = t; i = m; } } return r; };
  mulai.forEach(function (x) { if (x[1] < D[x[0]]) { D[x[0]] = x[1]; push(x[1], x[0]); } });
  var akhir = {}; tujuan.forEach(function (x) { akhir[x[0]] = x[1]; }); var best = null;
  while (H.length) { var c = pop(), d = c[0], v = c[1]; if (d > D[v]) continue; if (best && d >= best[0]) break;
    if (akhir[v] != null && (!best || d + akhir[v] < best[0])) best = [d + akhir[v], v];
    G.adj[v].forEach(function (e) { var nd2 = d + e[1]; if (nd2 < D[e[0]]) { D[e[0]] = nd2; P[e[0]] = v; push(nd2, e[0]); } }); }
  if (!best) return null; var jalur = [], v2 = best[1]; while (v2 !== -1) { jalur.unshift(v2); v2 = P[v2]; } return { d: best[0], jalur: jalur }; }
function titikDiJaringan(lat, lon) { var pr = proyeksi({ seg: S.idx.segG || S.idx.seg }, lat, lon); if (!pr) return null; var g = pr.seg, t = g.len ? Math.hypot(pr.q[0] - g.a[0], pr.q[1] - g.a[1]) : 0;
  return { pr: pr, ujung: [[g.na, t], [g.nb, Math.max(0, g.len - t)]], ll: [pr.q[1] / KY, pr.q[0] / KX] }; }
/* ---------- tujuan */
function daftarTujuan() { var I = S.idx, p = S.pos, L2 = [];
  I.lsr.forEach(function (t) { L2.push({ j: 'l', id: t.id, n: (t.n && !/STA/.test(t.n) ? t.n + ' · ' : '') + 'STA ' + (t.sta || (t._sta != null ? fmtSta(t._sta) : '')), sub: 'Longsoran · ' + (t.j || t.st || 'belum diisi') + (t._rid ? ' · ' + t._rid : ''), lat: t.lat, lon: t.lon }); });
  I.jbt.forEach(function (j) { L2.push({ j: 'j', id: j.id, n: j.n, sub: 'Jembatan · STA ' + fmtSta(j.sta) + ' · ' + j.rid, lat: j.lat, lon: j.lon }); });
  I.posko.forEach(function (q, k) { L2.push({ j: 'p', id: k, n: 'Posko ' + q.n, sub: 'Posko · STA ' + (q.sta || ''), lat: q.lat, lon: q.lon }); });
  (S.data.paket || []).forEach(function (k) { if (k.pt) L2.push({ j: 'k', id: k.k, n: k.k + ' ' + k.n, sub: 'Paket · ' + (k.ppk || ''), lat: k.pt[0], lon: k.pt[1] }); });
  if (p) L2.forEach(function (x) { var a = xy(x.lat, x.lon), b = xy(p.lat, p.lon); x.dk = Math.hypot(a[0] - b[0], a[1] - b[1]); });
  return L2; }
function pilihTujuan() { var t = $('tj'); if (t) t.remove(); t = document.createElement('div'); t.id = 'tj'; var J = 'l', L2 = daftarTujuan();
  t.innerHTML = '<div class="tjK"><div class="tjH"><b>🎯 Pilih tujuan</b><button id="tjX">✕</button></div><input id="tjQ" placeholder="Cari nama, STA, kode paket…"><div class="seg2" id="tjS">' +
    [['l', '⛰ Longsoran'], ['j', '⌒ Jembatan'], ['p', '🏠 Posko'], ['k', '▦ Paket'], ['s', 'STA']].map(function (x) { return '<button class="btn o" data-j="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div><div id="tjL"></div>' +
    (JL.rute ? '<button class="btn o lebar" id="tjHapus">⏹ Hentikan rute</button>' : '') + '</div>';
  document.body.appendChild(t);
  var tulis = function () { t.querySelectorAll('#tjS button').forEach(function (b) { b.classList.toggle('k', b.getAttribute('data-j') === J); });
    if (J === 's') { var r0 = S.kini && S.kini.rid && S.kini.w2 ? S.kini.rid : '', R = Object.keys(S.data.sta || {}).filter(function (k) { return (S.idx.ruas[k] || {}).w2; });
      $('tjL').innerHTML = '<label>Ruas</label><select id="tjR">' + R.map(function (k) { return '<option value="' + k + '"' + (k === r0 ? ' selected' : '') + '>' + esc(k + ' ' + (S.idx.ruas[k] || {}).n) + '</option>'; }).join('') + '</select><label>STA (mis. 12+300)</label><input id="tjSta" inputmode="decimal" placeholder="12+300"><button class="btn lebar" id="tjOk">Jadikan tujuan</button>';
      $('tjOk').onclick = function () { var m = $('tjSta').value.match(/(\d+)\s*[+.,]?\s*(\d{0,3})/); if (!m) return toast('Isi STA, mis. 12+300'); var st = (+m[1]) * 1000 + (+(m[2] || 0)), rid = $('tjR').value;
        var g = S.idx.seg.filter(function (x) { return x.id === rid && x.sa != null && Math.min(x.sa, x.sb) <= st && Math.max(x.sa, x.sb) >= st; })[0]; if (!g) return toast('STA itu tidak ada di ruas ini.');
        var f = g.sb === g.sa ? 0 : (st - g.sa) / (g.sb - g.sa); setTujuan({ j: 's', n: 'STA ' + fmtSta(st) + ' · ' + rid, lat: g.la[0] + f * (g.lb[0] - g.la[0]), lon: g.la[1] + f * (g.lb[1] - g.la[1]) }); t.remove(); }; return; }
    var q = ($('tjQ').value || '').toLowerCase(), X = L2.filter(function (x) { return x.j === J && (!q || (x.n + ' ' + x.sub).toLowerCase().indexOf(q) >= 0); }).sort(function (a, b) { return (a.dk || 0) - (b.dk || 0); }).slice(0, 80);
    $('tjL').innerHTML = X.length ? X.map(function (x, i) { return '<div class="tjI" data-i="' + i + '"><b>' + esc(x.n) + '</b><small>' + esc(x.sub) + (x.dk != null ? ' · ' + jarakTeks(x.dk) + ' garis lurus' : '') + '</small></div>'; }).join('') : '<div class="note">Tidak ada.</div>';
    $('tjL').querySelectorAll('.tjI').forEach(function (d) { d.onclick = function () { setTujuan(X[+d.getAttribute('data-i')]); t.remove(); }; }); };
  t.querySelectorAll('#tjS button').forEach(function (b) { b.onclick = function () { J = b.getAttribute('data-j'); tulis(); }; });
  $('tjQ').oninput = tulis; $('tjX').onclick = function () { t.remove(); }; if ($('tjHapus')) $('tjHapus').onclick = function () { hentiRute(); t.remove(); }; tulis(); }
function cariTujuan(j, id) { var x = daftarTujuan().filter(function (y) { return y.j === j && String(y.id) === String(id); })[0]; if (x) { if (JM) JM.closePopup(); setTujuan(x); } }
function setTujuan(x, diam) { var tj = $('tj'); if (tj) tj.remove(); JL.tujuanX = { j: x.j, id: x.id, n: x.n, lat: x.lat, lon: x.lon };
  if (!JL.trip) { JL.trip = { id: Date.now().toString(36), mulai: Date.now(), tujuan: JL.tujuanX, jejak: [], lewat: [], foto: [] }; } else JL.trip.tujuan = JL.tujuanX;
  simpanTrip(); hitungRute(diam); }
function hitungRute(diam) { var x = JL.tujuanX; if (!x) return; var p = S.pos; if (!p) { JL.rute = { tunggu: 1, tujuan: x }; ruteTulis(); return; }
  var G = bangunGraf(), A = titikDiJaringan(p.lat, p.lon), B = titikDiJaringan(x.lat, x.lon); if (!A || !B) { toast('Rute tidak dapat dihitung.'); return; }
  var r = dijkstra(G, A.ujung, B.ujung); if (!r) { JL.rute = { gagal: 1, tujuan: x }; ruteTulis(); toast('Tujuan tidak tersambung lewat ruas nasional di data offline.', 5000); return; }
  var pts = [A.ll].concat(r.jalur.map(function (v) { return G.nd[v].ll; })).concat([B.ll, [x.lat, x.lon]]), xyP = pts.map(function (q) { return xy(q[0], q[1]); }), cum = [0];
  for (var i = 1; i < xyP.length; i++) cum.push(cum[i - 1] + Math.hypot(xyP[i][0] - xyP[i - 1][0], xyP[i][1] - xyP[i - 1][1]));
  var R = { tujuan: x, pts: pts, xy: xyP, cum: cum, total: cum[cum.length - 1], awalJauh: A.pr.d, awalLl: A.ll, iSeg: 0, s: 0, salah: 0, t0: Date.now(), titik: [] };
  /* titik di sepanjang rute: jembatan, longsoran, posko, pergantian ruas */
  var dek = function (lat, lon) { var P = xy(lat, lon), best = null; for (var i = 1; i < xyP.length; i++) { var a = xyP[i - 1], b = xyP[i], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy, t = L2 ? Math.max(0, Math.min(1, ((P[0] - a[0]) * dx + (P[1] - a[1]) * dy) / L2)) : 0, d = Math.hypot(P[0] - a[0] - t * dx, P[1] - a[1] - t * dy); if (!best || d < best[0]) best = [d, cum[i - 1] + t * Math.sqrt(L2)]; } return best; };
  S.idx.jbt.forEach(function (j) { var q = dek(j.lat, j.lon); if (q && q[0] <= 60) R.titik.push({ k: 'j', n: 'Jembatan ' + j.n, s: q[1], sta: fmtSta(j.sta) }); });
  S.idx.lsr.forEach(function (t) { var q = dek(t.lat, t.lon); if (q && q[0] <= 60) R.titik.push({ k: 'l', n: 'Longsoran STA ' + (t.sta || (t._sta != null ? fmtSta(t._sta) : '')), s: q[1], st: t.j || t.st || '' }); });
  S.idx.posko.forEach(function (t) { var q = dek(t.lat, t.lon); if (q && q[0] <= 150) R.titik.push({ k: 'p', n: 'Posko ' + t.n, s: q[1] }); });
  var ridLama = null; r.jalur.forEach(function (v, k) { if (k === 0) return; var u = r.jalur[k - 1], e = G.adj[u].filter(function (z) { return z[0] === v; })[0]; if (!e || !e[2] || e[2] === ridLama) return; ridLama = e[2];
    var q = dek(G.nd[u].ll[0], G.nd[u].ll[1]); R.titik.push({ k: 'r', n: 'Masuk ruas ' + e[2] + ' ' + pendek((S.idx.ruas[e[2]] || {}).n, 34), s: q ? q[1] : 0 }); });
  R.titik.sort(function (a, b) { return a.s - b.s; });
  (JL.trip && JL.trip.lewat || []).forEach(function (l) { R.titik.forEach(function (t) { if (t.n === l.n) t.lewat = l.t; }); });
  JL.rute = R; gambarRute(); ruteTulis(); if (!diam) toast('🎯 Rute ke ' + esc(x.n) + ': ' + jarakTeks(R.total) + ' lewat ruas nasional.', 4000);
  if (JM) JM.fitBounds(L.latLngBounds(pts), { padding: [30, 30] }); }
function gambarRute() { if (!JM || !JL.rute || !JL.rute.pts) return; if (JL.garis) JL.garis.forEach(function (g) { JM.removeLayer(g); });
  JL.garis = [L.polyline(JL.rute.pts, { color: '#1D4ED8', weight: 9, opacity: .35, interactive: false }).addTo(JM), L.polyline(JL.rute.pts, { color: '#2563EB', weight: 4, opacity: .95, dashArray: '1,0', interactive: false }).addTo(JM),
    L.marker([JL.rute.tujuan.lat, JL.rute.tujuan.lon], { icon: L.divIcon({ html: '<span class="ikIn">🎯</span>', className: 'ikT', iconSize: [26, 26] }) }).addTo(JM)]; }
function hentiRute() { if (JM && JL.garis) JL.garis.forEach(function (g) { JM.removeLayer(g); }); JL.garis = null; JL.rute = null; JL.tujuanX = null; if (JL.trip) { JL.trip.tujuan = null; simpanTrip(); } ruteTulis(); }
function ruteMaju(o) { var R = JL.rute; if (!R || !R.xy || !o || !o.lat) { if (R && R.tunggu && o && o.lat) hitungRute(true); return; }
  var P = xy(o.lat, o.lon), best = null, i0 = Math.max(1, R.iSeg - 3);
  for (var i = i0; i < R.xy.length; i++) { var a = R.xy[i - 1], b = R.xy[i], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy, t = L2 ? Math.max(0, Math.min(1, ((P[0] - a[0]) * dx + (P[1] - a[1]) * dy) / L2)) : 0, d = Math.hypot(P[0] - a[0] - t * dx, P[1] - a[1] - t * dy);
    if (!best || d < best[0]) best = [d, R.cum[i - 1] + t * Math.sqrt(L2), i]; if (best && R.cum[i - 1] - best[1] > 3000) break; }
  if (!best) return; var jauh = best[0] > Math.max(120, (o.acc || 0) * 2);
  if (jauh && R.s > 0) { R.salah++; if (R.salah >= 3) { R.salah = 0; toast('Keluar rute – rute dihitung ulang.', 3000); hitungRute(true); } } else { R.salah = 0; if (!jauh) { R.s = Math.max(R.s, best[1]); R.iSeg = best[2]; } }
  var v = o.spd > 1 ? o.spd : null; if (v) R.v = R.v ? R.v * 0.8 + v * 0.2 : v;
  R.titik.forEach(function (t) { if (!t.lewat && R.s >= t.s - 15) { t.lewat = Date.now(); if (JL.trip && t.k !== 'r') { JL.trip.lewat.push({ n: t.n, t: t.lewat, k: t.k }); simpanTrip(); } if (t.k === 'j' || t.k === 'l') toast('✓ Melewati ' + esc(t.n), 2500); } });
  if (!R.tiba && R.total - R.s < 60) { R.tiba = Date.now(); toast('🎯 Tiba di tujuan: ' + esc(R.tujuan.n), 6000); }
  ruteTulis(); }
function ruteTulis() { var d = $('jRute'); if (!d) return; var R = JL.rute; d.classList.toggle('hide', !R && !JL.trip);
  if (!R) { d.innerHTML = JL.trip ? '<div class="rtH">🗺 Perjalanan direkam · ' + (JL.trip.lewat || []).length + ' titik dilewati <button id="rtS">Selesai</button></div>' : ''; if ($('rtS')) $('rtS').onclick = selesaiTrip; return; }
  if (R.tunggu || R.gagal) { d.innerHTML = '<div class="rtH">🎯 ' + esc(R.tujuan.n) + ' · ' + (R.gagal ? 'tidak tersambung lewat ruas nasional' : 'menunggu GPS…') + ' <button id="rtX">✕</button></div>'; $('rtX').onclick = hentiRute; return; }
  var sisa = Math.max(0, R.total - R.s), v = R.v && R.v > 3 ? R.v : 40 / 3.6, mnt = Math.round(sisa / v / 60), nx = R.titik.filter(function (t) { return !t.lewat && t.k !== 'r'; })[0], lw = R.titik.filter(function (t) { return t.lewat; });
  var gm = R.awalJauh > 500 && R.s < 50 ? '<div class="rtW">Anda ' + jarakTeks(R.awalJauh) + ' dari ruas nasional. <a href="https://www.google.com/maps/dir/?api=1&destination=' + R.awalLl[0].toFixed(6) + ',' + R.awalLl[1].toFixed(6) + '" target="_blank" rel="noopener">Arahkan ke ruas terdekat lewat Google Maps ›</a></div>' : '';
  d.innerHTML = '<div class="rtH">🎯 <b>' + esc(pendek(R.tujuan.n, 40)) + '</b> · sisa <b>' + jarakTeks(sisa) + '</b> · ± ' + (mnt >= 60 ? Math.floor(mnt / 60) + ' j ' + (mnt % 60) + ' mnt' : mnt + ' mnt') + ' <button id="rtX">✕</button></div>' + gm +
    (nx ? '<div class="rtN">Berikutnya: ' + (nx.k === 'j' ? '⌒ ' : nx.k === 'l' ? '⛰ ' : '🏠 ') + esc(nx.n) + ' · <b>' + jarakTeks(nx.s - R.s) + '</b></div>' : '') +
    '<details class="rtL"><summary>Sudah dilewati: ' + lw.filter(function (t) { return t.k !== 'r'; }).length + ' · di depan: ' + R.titik.filter(function (t) { return !t.lewat && t.k !== 'r'; }).length + '</summary>' +
    R.titik.map(function (t) { return '<div class="' + (t.lewat ? 'lw' : '') + '">' + (t.lewat ? '✓ ' + new Date(t.lewat).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' ' : '○ ' + jarakTeks(Math.max(0, t.s - R.s)) + ' ') + esc(t.n) + (t.st ? ' · ' + esc(t.st) : '') + '</div>'; }).join('') + '</details>';
  $('rtX').onclick = function () { if (confirm('Hentikan rute? Rekaman perjalanan tetap berjalan sampai Anda menekan Selesai di menu Perjalanan.')) hentiRute(); }; }
/* ---------- K14 catatan perjalanan */
function simpanTrip() { if (JL.trip) kvSet('tripAktif', JL.trip).catch(function () { }); }
function tripCatat(o) { var T = JL.trip; if (!T || !o || !o.lat || (o.acc || 99) > 60) return; var j = T.jejak, a = j[j.length - 1];
  if (!a || Math.hypot.apply(null, (function () { var p = xy(a[0], a[1]), q = xy(o.lat, o.lon); return [p[0] - q[0], p[1] - q[1]]; })()) >= 25) { j.push([+o.lat.toFixed(6), +o.lon.toFixed(6), Date.now()]); if (j.length % 10 === 0) simpanTrip(); } }
function panjangJejak(j) { var s = 0; for (var i = 1; i < j.length; i++) { var a = xy(j[i - 1][0], j[i - 1][1]), b = xy(j[i][0], j[i][1]); s += Math.hypot(a[0] - b[0], a[1] - b[1]); } return s; }
function selesaiTrip() { var T = JL.trip; if (!T) return; if (!confirm('Selesaikan dan simpan perjalanan ini?')) return; T.selesai = Date.now(); T.km = panjangJejak(T.jejak) / 1000;
  kvGet('perjalanan').then(function (L2) { L2 = (L2 || []).filter(function (x) { return x.id !== T.id; }); L2.unshift(T); return kvSet('perjalanan', L2.slice(0, 20)); }).then(function () { return kvSet('tripAktif', null); })
    .then(function () { JL.trip = null; hentiRute(); toast('✓ Perjalanan tersimpan (menu Perjalanan).', 3000); }); }
function ringkasTrip(T) { var f = function (t) { return new Date(t).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); };
  return 'Perjalanan SASANDO ' + f(T.mulai) + (T.selesai ? ' – ' + f(T.selesai) : '') + '\n' + (T.tujuan ? 'Tujuan: ' + T.tujuan.n + '\n' : '') + 'Jarak tempuh: ' + (T.km != null ? T.km : panjangJejak(T.jejak) / 1000).toFixed(1).replace('.', ',') + ' km\n' +
    (T.lewat.length ? '\nDilewati:\n' + T.lewat.map(function (l) { return '• ' + new Date(l.t).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' ' + l.n; }).join('\n') + '\n' : '') +
    (T.foto.length ? '\nFoto (' + T.foto.length + '):\n' + T.foto.map(function (x) { return '• ' + (x.sta ? 'STA ' + x.sta : 'di luar ruas') + ' – ' + x.nama; }).join('\n') + '\n' : '') + '\nSASANDO · Satker PJN Wilayah II NTT'; }
function gpxTrip(T) { return '<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="SASANDO Lapangan" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>SASANDO ' + new Date(T.mulai).toISOString().slice(0, 16) + '</name><trkseg>' +
  T.jejak.map(function (p) { return '<trkpt lat="' + p[0] + '" lon="' + p[1] + '"><time>' + new Date(p[2]).toISOString() + '</time></trkpt>'; }).join('') + '</trkseg></trk></gpx>'; }
function lPerjalanan() { Promise.all([kvGet('perjalanan'), kvGet('tripAktif')]).then(function (r) { var L2 = r[0] || [], A = JL.trip || r[1];
  app.innerHTML = '<div class="kartu"><h2>🗺 Perjalanan</h2><div class="note">Di Mode Jelajah, pilih <b>🎯 Tujuan</b> untuk mulai merekam: jejak GPS, jembatan & longsoran yang dilewati, dan foto yang diambil selama perjalanan. Tersimpan di HP ini.</div>' +
    (A ? '<div class="msg inf">Sedang direkam sejak ' + new Date(A.mulai).toLocaleString('id-ID') + ' · ' + A.lewat.length + ' titik dilewati · ' + A.foto.length + ' foto <button class="btn k kc" id="pjS">Selesai</button></div>' : '') +
    (L2.length ? L2.map(function (T, i) { return '<div class="pjI"><b>' + new Date(T.mulai).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + '</b> · ' + (T.km || 0).toFixed(1).replace('.', ',') + ' km' + (T.tujuan ? ' · 🎯 ' + esc(T.tujuan.n) : '') + '<br><small>' + T.lewat.length + ' titik dilewati · ' + T.foto.length + ' foto</small><div><button class="btn o kc" data-b="' + i + '">⬆ Bagikan ringkasan</button> <button class="btn o kc" data-g="' + i + '">⬇ GPX</button> <button class="btn o kc" data-h="' + i + '">🗑</button></div></div>'; }).join('') : '<div class="note">Belum ada perjalanan tersimpan.</div>') + '</div>';
  if ($('pjS')) $('pjS').onclick = function () { JL.trip = A; selesaiTrip(); setTimeout(lPerjalanan, 600); };
  app.querySelectorAll('[data-b]').forEach(function (b) { b.onclick = function () { var t = ringkasTrip(L2[+b.getAttribute('data-b')]); if (navigator.share) navigator.share({ title: 'Perjalanan SASANDO', text: t }).catch(function () { }); else { try { navigator.clipboard.writeText(t); toast('Ringkasan disalin', 2000); } catch (e) { } } }; });
  app.querySelectorAll('[data-g]').forEach(function (b) { b.onclick = function () { var T = L2[+b.getAttribute('data-g')]; unduh(URL.createObjectURL(new Blob([gpxTrip(T)], { type: 'application/gpx+xml' })), 'SASANDO_perjalanan_' + new Date(T.mulai).toISOString().slice(0, 10) + '.gpx'); }; });
  app.querySelectorAll('[data-h]').forEach(function (b) { b.onclick = function () { if (!confirm('Hapus catatan perjalanan ini dari HP?')) return; L2.splice(+b.getAttribute('data-h'), 1); kvSet('perjalanan', L2).then(lPerjalanan); }; }); }); }
function jelArahSaja() { var h = S.kompas; if (h == null || !JL.pos) return; var el = JL.pos.getElement && JL.pos.getElement(); var b = el && el.querySelector('.posB'), f = el && el.querySelector('.posFov'); var show = !S.tanpaKompas, rot = 'rotate(' + (JL.putar ? 0 : h) + 'deg)'; if (b) { b.style.display = show ? 'block' : 'none'; b.style.transform = rot; } if (f) { f.style.display = show ? 'block' : 'none'; f.style.transform = rot; } if (JL.putar) jelSetRot(h); kompasU(h); var a = $('jA'); if (a) a.textContent = 'arah: kompas'; }
function jelPerbarui(o) { var p = S.pos; if (!$('jS')) return; try { ruteMaju(o); tripCatat(o); } catch (e) { }
  $('jG').innerHTML = (p ? 'GPS ±' + Math.round(p.acc) + ' m · ' + Math.round((p.spd || 0) * 3.6) + ' km/j' : 'Menunggu GPS…') + ' <span id="jA" style="opacity:.7"></span>';
  if (!o) return;
  if (JM && JL.pos) { var ll = [o.lat, o.lon]; if (!JM.hasLayer(JL.pos)) { JL.pos.addTo(JM); JL.acc.addTo(JM); JM.setView(ll, 16); } JL.pos.setLatLng(ll); JL.acc.setLatLng(ll).setRadius(o.acc || 10);
    var el = JL.pos.getElement && JL.pos.getElement(); var b = el && el.querySelector('.posB'), f = el && el.querySelector('.posFov'); var hd = S.kompas != null ? S.kompas : o.head; var show = (hd != null && !S.tanpaKompas), rot = hd != null ? 'rotate(' + (JL.putar ? 0 : hd) + 'deg)' : '';
    if (b) { b.style.display = show ? 'block' : 'none'; if (rot) b.style.transform = rot; }
    if (f) { f.style.display = show ? 'block' : 'none'; if (rot) f.style.transform = rot; }
    var tLat = o.titik && o.titik.length >= 2 ? +o.titik[0] : NaN, tLon = o.titik && o.titik.length >= 2 ? +o.titik[1] : NaN;
    var okTitik = isFinite(tLat) && isFinite(tLon) && tLat > -12 && tLat < -7 && tLon > 118 && tLon < 127 && Math.abs(tLat - o.lat) < 0.05 && Math.abs(tLon - o.lon) < 0.05;
    if (o.d != null && o.d > 10 && o.d <= 500 && okTitik) {
      if (!JL.keJalan) JL.keJalan = L.polyline([ll, [tLat, tLon]], { color: '#F97316', weight: 3, dashArray: '6,4', opacity: 0.95, interactive: false }).addTo(JM);
      else JL.keJalan.setLatLngs([ll, [tLat, tLon]]);
    } else if (JL.keJalan) { try { JM.removeLayer(JL.keJalan); } catch (e) { } JL.keJalan = null; }
    if (JL.ikut) JM.panTo(ll, { animate: true, duration: .5 }); if (JL.putar && hd != null) jelSetRot(hd); kompasU(hd); }
  var dk = $('jDekat');
  if (dk) {
    var msg = '', idDk = '';
    if (o.diAtas) { msg = '🌉 Di atas Jembatan ' + o.diAtas.n; idDk = 'j:' + o.diAtas.n; }
    else if (o.jNaik && Math.abs(o.jNaik.sta - o.sta) <= 200) { msg = '🌉 Jembatan ' + o.jNaik.n + ' · ' + Math.round(Math.abs(o.jNaik.sta - o.sta)) + ' m'; idDk = 'jn:' + o.jNaik.n; }
    else if (o.lsr && o.lsr.length && Math.abs(o.lsr[0]._sta - o.sta) <= 200) { msg = '⛰ Longsoran STA ' + fmtSta(o.lsr[0]._sta) + ' · ' + Math.round(Math.abs(o.lsr[0]._sta - o.sta)) + ' m'; idDk = 'l:' + o.lsr[0]._sta; }
    else if (o.posko) { msg = '🏠 Mendekati Posko ' + o.posko.n; idDk = 'p:' + o.posko.n; }
    if (msg) { dk.textContent = msg; dk.classList.remove('hide'); if (idDk !== JL._dekatId) { JL._dekatId = idDk; try { if (navigator.vibrate) navigator.vibrate(70); } catch (e) { } } }
    else { dk.classList.add('hide'); JL._dekatId = ''; }
  }
  var Lk = lokasiTeks(o); if (!o.w2 || !o.dekat) { $('jS').textContent = Lk.sta; $('jR').innerHTML = '<span style="color:#FB923C">' + esc(Lk.ruas) + '</span>'; ['jI', 'jK', 'jT', 'jB', 'jL', 'jP', 'jIjd'].forEach(function (i) { if ($(i)) $(i).textContent = ''; }); ijdTulis(o); if (o.posko) $('jP').innerHTML = '🏠 Posko ' + esc(o.posko.n);
    if (o.dekat && o.sta != null) { var jb0 = function (j, t) { return j ? t + ' ' + esc(j.n) + ' – ' + jarakTeks(Math.abs(j.sta - o.sta)) + ' (STA ' + fmtSta(j.sta) + ')' : ''; }; $('jB').innerHTML = o.diAtas ? '<b>DI ATAS JEMBATAN ' + esc(o.diAtas.n) + '</b> · P ' + (o.diAtas.p || '?') + ' m' : [jb0(o.jNaik, '▲ STA naik:'), jb0(o.jTurun, '▼ STA turun:')].filter(Boolean).join('<br>'); }   /* v4.75 K20 */
    return; }
  jelTulis(o); }
/* ---------- v4.76 J13: panel Jelajah bertingkat (tiap jenis data berbaris sendiri), mata angin di dalam peta */
function penTeks(v) { if (v == null) return ''; var a = Array.isArray(v) ? v : String(v).split(','); return a.length >= 2 ? (a[1] || a[0]) + (a[2] ? ' (' + a[2] + ')' : '') : String(a[0]); }
function kompasU(h) { var b = $('jPutar'); if (!b) return; b.firstChild.style.transform = JL.putar && h != null ? 'rotate(' + (-h) + 'deg)' : ''; }
function blok(j, isi) { return isi ? '<div class="bh">' + j + '</div>' + isi : ''; }
function jelTulis(o) {
  $('jS').textContent = 'STA ' + fmtSta(o.sta);
  $('jR').innerHTML = esc(o.ruas || o.rid) + (o.ppk ? ' <span class="pp">· ' + esc(o.ppk) + '</span>' : '');
  var dAset = '', bestL = null, bestP = null;
  try {
    if (S.idx && o.lat != null && o.lon != null) {
      var uXY = xy(o.lat, o.lon);
      (S.idx.lsr || []).forEach(function (t) { if (t.lat == null || t.lon == null) return; var a = xy(t.lat, t.lon), d = Math.hypot(a[0] - uXY[0], a[1] - uXY[1]); if (!bestL || d < bestL.d) bestL = { d: d, t: t }; });
      (S.idx.posko || []).forEach(function (t, idx) { if (t.lat == null || t.lon == null) return; var a = xy(t.lat, t.lon), d = Math.hypot(a[0] - uXY[0], a[1] - uXY[1]); if (!bestP || d < bestP.d) bestP = { d: d, t: t, idx: idx }; });
      var pts = [];
      if (bestL) pts.push('<button type="button" id="jNavL" style="background:rgba(255,255,255,.14);color:#FFF;border:1px solid rgba(255,255,255,.28);border-radius:99px;padding:2px 8px;font-size:11px;cursor:pointer" title="Ketuk untuk arahkan tujuan ke Longsoran terdekat">🎯 ⛰ Longsoran: <b>' + jarakTeks(bestL.d) + '</b></button>');
      if (bestP) pts.push('<button type="button" id="jNavP" style="background:rgba(255,255,255,.14);color:#FFF;border:1px solid rgba(255,255,255,.28);border-radius:99px;padding:2px 8px;font-size:11px;cursor:pointer" title="Ketuk untuk arahkan tujuan ke Posko terdekat">🎯 🏠 Posko ' + esc(pendek(bestP.t.n || '', 16)) + ': <b>' + jarakTeks(bestP.d) + '</b></button>');
      if (pts.length) dAset = '<div style="margin-top:4px;display:flex;gap:5px;flex-wrap:wrap">' + pts.join('') + '</div>';
    }
  } catch (e) { }
  $('jI').innerHTML = '<div>Jarak ke as ' + Math.round(o.d) + ' m</div>' + (o.arah ? '<div>Arah: ' + (o.naik === true ? 'searah STA naik' : o.naik === false ? 'searah STA turun' : esc(o.arah)) + (o.sumberArah ? ' <span class="mu">(' + o.sumberArah + ')</span>' : '') + '</div>' : '') + dAset;
  if ($('jNavL') && bestL) $('jNavL').onclick = function () { var t = bestL.t; setTujuan({ j: 'l', id: t.id, n: 'Longsoran ' + (t.n ? t.n + ' · ' : '') + 'STA ' + (t.sta || (t._sta != null ? fmtSta(t._sta) : '')), lat: t.lat, lon: t.lon }); };
  if ($('jNavP') && bestP) $('jNavP').onclick = function () { var t = bestP.t; setTujuan({ j: 'p', id: bestP.idx, n: 'Posko ' + (t.n || 'Terdekat'), lat: t.lat, lon: t.lon }); };
  $('jK').innerHTML = '<span style="color:' + iriWarna(o.iri) + '">Kondisi ' + (S.data.kond ? 'IRI ' + esc(S.data.kond.per) : 'IRI') + ': ' + (o.iri != null ? o.iri.toFixed(1).replace('.', ',') + ' (' + iriKelas(o.iri) + ')' : 'tanpa data') + '</span>';
  $('jT').innerHTML = blok('Penanganan', (o.prog ? '<div>' + esc(o.prog.th) + ': ' + esc(o.prog.t) + '</div>' : '') + (o.prop ? '<div>' + esc(o.prop.th) + ' ren.: ' + esc(o.prop.t) + '</div>' : ''));
  var jb = function (j, t) { return j ? '<div>' + t + ' ' + esc(j.n) + ' – ' + jarakTeks(Math.abs(j.sta - o.sta)) + ' (STA ' + fmtSta(j.sta) + ')</div>' : ''; };
  $('jB').innerHTML = o.diAtas ? '<div class="bh">Jembatan</div><div><b>DI ATAS JEMBATAN ' + esc(o.diAtas.n) + '</b> · P ' + (o.diAtas.p || '?') + ' m</div>' : blok('Jembatan berikutnya', jb(o.naik === false ? o.jTurun : o.jNaik, o.naik === false ? '▼ di depan:' : '▲ STA naik:') + jb(o.naik === false ? o.jNaik : o.jTurun, o.naik === false ? '▲ di belakang:' : '▼ STA turun:'));
  $('jL').innerHTML = blok('Longsoran terdekat', o.lsr.slice(0, 2).map(function (t) { return '<div>⛰ STA ' + fmtSta(t._sta) + ' – ' + esc(t.j || t.st || 'belum diisi') + ' · ' + jarakTeks(Math.abs(t._sta - o.sta)) + '</div>'; }).join(''));
  $('jP').innerHTML = blok('Paket di ruas ini', o.paket.slice(0, 2).map(function (k) { return '<div>▦ <b>' + esc(k.k) + '</b> ' + esc(pendek(k.n, 40)) + (k.fis != null ? ' · fisik ' + (+k.fis).toFixed(1) + '%' : '') + (k.dev != null ? ' (dev ' + (k.dev > 0 ? '+' : '') + (+k.dev).toFixed(1) + '%)' : '') + '</div>'; }).join('')) + blok('Posko', o.posko ? '<div>🏠 ' + esc(o.posko.n) + '</div>' : '');
  ijdTulis(o); }
/* v4.76 J14: blok IJD di panel Jelajah; bila di luar ruas nasional, STA IJD menjadi STA utama */
function ijdTulis(o) { var e = $('jIjd'); if (!e) return; var x = o && o.ijd; if (!x) { e.innerHTML = ''; return; }
  var paket = (S.data.paket || []).filter(function (k) { return x.pk.indexOf(k.k) >= 0; });
  e.innerHTML = blok('Jalan daerah (IJD)', '<div><b>' + esc(x.sub) + '</b> · STA ' + fmtSta(x.sta) + (x.perk ? ' <span class="mu">(perkiraan dari garis KMZ)</span>' : '') + '</div><div>' + (x.kab ? esc(x.kab) + ' · ' : '') + (x.d > 15 ? jarakTeks(x.d) + ' dari as · ' : '') + 'panjang ' + jarakTeks(x.len) + '</div>' + (paket.length ? paket.map(function (k) { return '<div>▦ <b>' + esc(k.k) + '</b> ' + esc(pendek(k.n, 40)) + (k.fis != null ? ' · fisik ' + (+k.fis).toFixed(1) + '%' : '') + '</div>'; }).join('') : x.pk.length ? '<div>Paket ' + esc(x.pk.join(', ')) + '</div>' : ''));
  if (!o.dekat || x.d + 5 < (o.d == null ? 1e9 : o.d)) { $('jS').textContent = 'STA ' + fmtSta(x.sta) + (x.perk ? ' (perk.)' : ''); $('jR').innerHTML = '<span style="color:#C4B5FD">IJD ' + esc(x.sub) + '</span>'; } }
/* ---------- v6.18: mode Video – rekaman berstempel (maks. 60 dtk; unggah ke SASANDO hanya ≤ 30 dtk) */
var VID_MAKS = 60, VID_UNGGAH = 30;
function videoBisa() { return !!(window.MediaRecorder && HTMLCanvasElement.prototype.captureStream); }
function videoJenis() { var L = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp8,opus', 'video/webm']; for (var i = 0; i < L.length; i++) if (MediaRecorder.isTypeSupported(L[i])) return L[i]; return ''; }
function modeKamera(m) { if (S.rec) return toast('Hentikan rekaman dulu.', 2000); if (m === 'video' && !videoBisa()) return toast('HP/browser ini belum mendukung rekam video berstempel. Perbarui Chrome atau iOS.', 5000);
  S.kamMode = m; var k = $('kam'); if (!k) return; k.classList.toggle('mVideo', m === 'video');
  [].slice.call(document.querySelectorAll('#kMode button')).forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-m') === m); }); palLabel();
  tandaGps(); }
function videoTombol() { if (S.rec) videoStop(); else if (izinAmbil()) videoMulai(); }
function videoMulai() { var v = $('kv'); if (S._siapRec) return; if (!S.stream || !v || !v.videoWidth) return toast('Kamera belum siap.', 2500);
  S._siapRec = 1;
  navigator.mediaDevices.getUserMedia({ audio: true }).catch(function () { toast('Mikrofon tidak diizinkan – video direkam tanpa suara.', 3500); return null; }).then(function (mik) {
    S._siapRec = 0;
    var matikanMik = function () { if (mik) mik.getTracks().forEach(function (t) { t.stop(); }); };
    if (S.mode !== 'kamera' || !$('kv')) return matikanMik();
    try {
      var rot = rotFoto(), samping = rot === 90 || rot === 270, sk = Math.min(1, 1280 / Math.max(v.videoWidth, v.videoHeight)), w0 = Math.round(v.videoWidth * sk / 2) * 2, h0 = Math.round(v.videoHeight * sk / 2) * 2;
      var W = samping ? h0 : w0, H = samping ? w0 : h0, cv = document.createElement('canvas'), ov = document.createElement('canvas'); cv.width = ov.width = W; cv.height = ov.height = H;
      cv.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none'; document.body.appendChild(cv);
      var c = cv.getContext('2d'), oc = ov.getContext('2d'), ket = ($('kKet') && $('kKet').value || '').trim(), o0 = S.kini || hitung() || {};
      var g0 = statusGps(), acc0 = (S.pos && isFinite(S.pos.acc)) ? Math.round(S.pos.acc) : null;
      var sta0 = (o0.dekat && o0.staAda) ? fmtSta(o0.sta, S.opsi.sta) : '';
      var R = { t0: Date.now(), potong: [], cv: cv, o: o0, ket: ket, prog: S.prog || '', tCap: 0, tWarn: 0, accMin: acc0, accMaks: acc0, wBuruk: g0.w, staAwal: sta0, staAkhir: sta0 };
      var rankG = { hijau: 0, kuning: 1, merah: 2 };
      var gambar = function () { if (S.rec !== R) return; var now = Date.now();
        if (now - R.tCap > 150) { R.tCap = now; oc.clearRect(0, 0, W, H); try { gambarCap(oc, W, H, S.kini || R.o, R.ket, hariWita(new Date()), R.prog); } catch (e) { }
          var gk = statusGps(), ac = (S.pos && isFinite(S.pos.acc)) ? Math.round(S.pos.acc) : null;
          if (ac != null) { R.accMin = R.accMin == null ? ac : Math.min(R.accMin, ac); R.accMaks = R.accMaks == null ? ac : Math.max(R.accMaks, ac); }
          if (S.kini && S.kini.dekat && S.kini.staAda) { var skSta = fmtSta(S.kini.sta, S.opsi.sta); if (!R.staAwal) R.staAwal = skSta; R.staAkhir = skSta; }
          if ((rankG[gk.w] || 0) > (rankG[R.wBuruk] || 0)) R.wBuruk = gk.w;
          if (gk.w === 'merah' && now - R.tWarn > 12000) { R.tWarn = now; toast('⚠ ' + gk.t + ' – STA video berisiko meleset.', 3200); }
          var d = Math.floor((now - R.t0) / 1000), e = $('kRec');
          if (e) e.innerHTML = '● ' + pad(Math.floor(d / 60), 2) + ':' + pad(d % 60, 2) + ' / 01:00 <span class="recGps g-' + gk.w + '" title="' + esc(gk.t) + '">' + esc(gk.p) + '</span>';
        }
        c.save(); c.translate(W / 2, H / 2); c.rotate((rot === 90 ? -90 : rot === 270 ? 90 : rot === 180 ? 180 : 0) * Math.PI / 180); var zd = S.zd || 1; c.drawImage(v, (v.videoWidth - v.videoWidth / zd) / 2, (v.videoHeight - v.videoHeight / zd) / 2, v.videoWidth / zd, v.videoHeight / zd, -w0 / 2, -h0 / 2, w0, h0); c.restore(); c.drawImage(ov, 0, 0);
        if (now - R.t0 >= VID_MAKS * 1000) return videoStop();
        R.raf = requestAnimationFrame(gambar); };
      var st = cv.captureStream(30); if (mik) mik.getAudioTracks().forEach(function (t) { st.addTrack(t); });
      var jenis = videoJenis(), mr = new MediaRecorder(st, jenis ? { mimeType: jenis, videoBitsPerSecond: 2000000 } : { videoBitsPerSecond: 2000000 }); R.mr = mr;
      mr.ondataavailable = function (e) { if (e.data && e.data.size) R.potong.push(e.data); };
      mr.onstop = function () { matikanMik(); cv.remove(); videoSelesai(R, mr.mimeType || jenis || 'video/webm'); };
      S.rec = R; gambar(); mr.start(1000); wake(true); $('kam').classList.add('rek'); $('jepret').setAttribute('aria-label', 'Hentikan rekaman');
    } catch (e) { S.rec = null; matikanMik(); toast('Rekam video gagal: ' + esc(e.message || e), 5000); }
  }); }
function videoStop() { var R = S.rec; if (!R) return; S.rec = null; R.dtk = Math.round((Date.now() - R.t0) / 100) / 10; cancelAnimationFrame(R.raf); var k = $('kam'); if (k) k.classList.remove('rek'); try { R.mr.stop(); } catch (e) { } }
document.addEventListener('visibilitychange', function () { if (document.hidden && S.rec) videoStop(); });
function pulihSkala() { var a = document.activeElement; if (a && a.blur) a.blur(); var m = document.querySelector('meta[name=viewport]'); if (m) { var c = m.getAttribute('content'); m.setAttribute('content', c + ', minimum-scale=1'); setTimeout(function () { m.setAttribute('content', c); }, 300); } window.scrollTo(0, 0); }
['gesturestart', 'gesturechange'].forEach(function (n) { document.addEventListener(n, function (e) { if ($('kam') || $('pvv') || $('pv')) e.preventDefault(); }, { passive: false }); });
function videoSelesai(R, mime) { pulihSkala(); var tipe = /mp4/.test(mime) ? 'video/mp4' : 'video/webm', blob = new Blob(R.potong, { type: tipe }); R.potong = []; if (!blob.size) return toast('Rekaman kosong – coba lagi.', 4000);
  var o = R.o, wt = hariWita(new Date(R.t0)), sta = o.dekat && o.staAda ? fmtSta(o.sta, S.opsi.sta) : '', url = URL.createObjectURL(blob);
  var staRentang = (R.staAwal && R.staAkhir && R.staAwal !== R.staAkhir) ? ('STA ' + R.staAwal + ' → ' + R.staAkhir) : (R.staAwal ? 'STA ' + R.staAwal : (sta ? 'STA ' + sta : ''));
  var accTxt = R.accMin != null && R.accMaks != null ? (R.accMin === R.accMaks ? '±' + R.accMin + ' m' : '±' + R.accMin + '–' + R.accMaks + ' m') : (o.acc ? '±' + Math.round(o.acc) + ' m' : 'GPS?');
  var ketAuto = [R.prog !== '' && R.prog != null ? 'Progres ' + R.prog + '%' : '', R.ket, staRentang, 'GPS ' + accTxt].filter(Boolean).join(' · ');
  var nama = wt.file + '_STA-' + (sta ? sta.replace('+', '') : 'luar') + (tipe === 'video/mp4' ? '.mp4' : '.webm');
  var meta = { lat: o.lat, lon: o.lon, acc: o.acc, accMin: R.accMin, accMaks: R.accMaks, rid: o.rid || '', ruas: o.ruas || '', sta: sta, staAwal: R.staAwal || sta, staAkhir: R.staAkhir || sta, ket: ketAuto, dtk: R.dtk, ppk: o.w2 ? o.ppk || '' : '' };
  if (S.opsi.simpanOto) unduh(url, nama);
  var x = $('pvv'); if (x) x.remove(); x = document.createElement('div'); x.id = 'pvv';
  var bolehUnggah = R.dtk <= VID_UNGGAH && !!S.t;
  var gW = R.wBuruk || (o.acc > 18 ? 'merah' : o.acc > 6 ? 'kuning' : 'hijau');
  var gpsBadge = '<span class="pvvGps g-' + gW + '">' + (gW === 'hijau' ? '✓ GPS ' : gW === 'kuning' ? '! GPS ' : '✕ GPS ') + esc(accTxt) + '</span>';
  var staBadge = staRentang ? ' <span class="pvvGps" style="background:#EEF2FF;color:#1E3A8A">' + esc(staRentang) + '</span>' : '';
  var gpsWarn = gW === 'merah' ? '<div class="pvvWarn">⚠ Akurasi GPS sempat lemah (' + esc(accTxt) + ') saat merekam – posisi/STA video berisiko tidak akurat.</div>' : gW === 'kuning' ? '<div class="pvvWarn">⚠ Akurasi GPS belum optimal (' + esc(accTxt) + ') – posisi bisa selisih beberapa meter.</div>' : '';
  x.innerHTML = '<video controls playsinline src="' + url + '"></video><div class="pvvKet">' + Math.round(R.dtk) + ' detik · ' + (blob.size / 1048576).toFixed(1).replace('.', ',') + ' MB ' + gpsBadge + staBadge + (bolehUnggah ? '' : R.dtk > VID_UNGGAH ? ' · lebih dari ' + VID_UNGGAH + ' detik: hanya disimpan di HP' : '') + gpsWarn + '</div>' +
    '<div class="pvvTbl"><button class="btn" id="vSimpan">⬇ Simpan / Bagikan</button>' + (bolehUnggah ? '<button class="btn" id="vUnggah">⬆ Unggah ke SASANDO</button>' : '') + '<button class="btn k" id="vTutup">Tutup</button></div>';
  document.body.appendChild(x);
  var aman = false;
  $('vSimpan').onclick = function () { aman = true; var f = new File([blob], nama, { type: tipe }); if (navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f], title: nama }).catch(function () { }); unduh(url, nama); };
  $('vTutup').onclick = function () { if (!aman && !S.opsi.simpanOto && !confirm('Video belum disimpan atau diunggah. Tutup dan buang?')) return; x.remove(); URL.revokeObjectURL(url); };
  if (bolehUnggah) $('vUnggah').onclick = function () { var b = this; if (!navigator.onLine) return toast('Belum ada sinyal. Simpan dulu di HP, atau unggah saat ada sinyal.', 4000); b.disabled = true; b.textContent = '⟳ Mengunggah…';
    var r = new FileReader(); r.onload = function () { apiPost({ api: 'video', t: S.t, uid: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), data: r.result, nama: nama, meta: meta }).then(function (res) { if (res && res.err) throw new Error(res.err); aman = true; b.textContent = '✓ Terunggah'; }).catch(function (e) { b.disabled = false; b.textContent = '⬆ Coba unggah lagi'; toast('Unggah gagal: ' + esc(e.message || e), 5000); }); }; r.readAsDataURL(blob); };
}

/* ---------- mulai */
/* ---------- v6.62 butir 5: laporan hasil uji HP (ringkas, tanpa lokasi/foto/identitas) */
function tebakHp() { var u = navigator.userAgent, m = u.match(/;\s*([^;)]+?)\s+Build/) || u.match(/Android[^;]*;\s*([^;)]+)/); if (/iPhone/.test(u)) return 'iPhone'; if (/iPad/.test(u)) return 'iPad'; return m ? m[1].slice(0, 40) : ''; }
function lUjiHp() {
  var pil = function (id, judul, opsi) { return '<label>' + judul + '</label><select id="' + id + '">' + opsi.map(function (o) { return '<option>' + o + '</option>'; }).join('') + '</select>'; };
  app.innerHTML = '<div class="kartu"><h2>🧪 Hasil uji HP</h2><div class="note">Laporan singkat untuk admin SASANDO. Tidak memuat lokasi, foto, nama atau email Anda.</div>' +
    '<label>Tipe HP</label><input id="uP" maxlength="40" value="' + esc(tebakHp()) + '" placeholder="mis. Redmi Note 13 Pro+ 5G">' +
    pil('uG', 'Akurasi GPS di lapangan', ['Tidak dicoba', 'Baik (≤ 10 m)', 'Sedang (10–25 m)', 'Buruk (> 25 m)']) +
    pil('uC', 'Kecepatan membidik foto', ['Tidak dicoba', 'Cepat', 'Sedang', 'Lambat']) +
    pil('uJ', 'Mode Jelajah', ['Tidak dicoba', 'Lancar', 'Ada kendala']) +
    pil('uO', 'Mode offline', ['Tidak dicoba', 'Lancar', 'Ada kendala']) +
    pil('uR', 'Tombol progres 0 · 50 · 100', ['Tidak dicoba', 'Mudah dipakai', 'Kurang nyaman']) +
    pil('uK', 'Format koordinat di kamera', ['Tidak dicoba', 'Sesuai', 'Ada yang keliru']) +
    '<label>Catatan (opsional, maks. 300 huruf)</label><textarea id="uN" maxlength="300" rows="3" placeholder="mis. GPS lambat di bawah pohon"></textarea>' +
    '<button class="btn lebar" id="uKirim" style="margin-top:10px">Kirim laporan</button><div id="uHasil" class="note"></div></div>';
  $('uKirim').onclick = function () { if (!navigator.onLine) return toast('Perlu sinyal untuk mengirim laporan.', 3500); var b = this; b.disabled = true;
    api({ api: 'ujiHp', t: S.t, perangkat: $('uP').value, os: IOS ? 'iOS' : (/Android/i.test(navigator.userAgent) ? 'Android' : 'Lain'), browser: (navigator.userAgent.match(/(Chrome|CriOS|Firefox|Safari|SamsungBrowser)\/[\d.]+/) || [''])[0].slice(0, 30), gps: $('uG').value, cepat: $('uC').value, jelajah: $('uJ').value, offline: $('uO').value, progres: $('uR').value, koord: $('uK').value, catatan: $('uN').value, ver: MSK_VER })
      .then(function () { $('uHasil').textContent = '✓ Terkirim. Terima kasih.'; toast('Laporan uji terkirim.', 2500); }, function (e) { b.disabled = false; $('uHasil').textContent = 'Gagal mengirim: ' + (e && e.message || 'coba lagi'); }); };
}
/* ---------- v6.59: Masukan / laporan kendala dari lapangan (teks + foto lampiran, antre offline) */
var MSK_MAKS = 3, MSK_KIRIM = false, MSK_FOTO = [];
function mskKecil(file, ok, gagal) {   /* foto/tangkapan layar → JPEG maks. 1600 px (≤ ±2,3 MB) */
  if (!file || !/^image\//.test(file.type || '')) return gagal('Berkas bukan foto.');
  var fr = new FileReader(); fr.onerror = function () { gagal('Foto tidak terbaca.'); };
  fr.onload = function () { var im = new Image(); im.onerror = function () { gagal('Format foto tidak didukung.'); };
    im.onload = function () { var k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(im.naturalWidth * k)); cv.height = Math.max(1, Math.round(im.naturalHeight * k));
      var cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(im, 0, 0, cv.width, cv.height);
      var q = .82, d = cv.toDataURL('image/jpeg', q); while (d.length * .75 > 2.3 * 1048576 && q > .4) { q -= .12; d = cv.toDataURL('image/jpeg', q); }
      if (d.length * .75 > 2.4 * 1048576) return gagal('Foto terlalu besar.'); ok(d); };
    im.src = fr.result; };
  fr.readAsDataURL(file);
}
var MSK_VER = ''; try { caches.keys().then(function (K) { K.forEach(function (n) { var m = n.match(/^sasando-peluncur-v(\d)(\d+)$/); if (m) MSK_VER = m[1] + '.' + m[2]; }); }); } catch (e) { }   /* versi peluncur dibaca dari nama cache service worker */
function mskKonteks() { var o = S.kini || {}, ps = S.pos || {}, sta = ''; try { sta = o.staAda ? String(fmtSta(o.sta, staMode())) : ''; } catch (e) { }
  return { ver: MSK_VER, ua: navigator.userAgent.replace(/\s+/g, ' ').slice(0, 60), sta: sta, ruas: o.ruas || '', rid: o.rid || '', lat: ps.lat || o.lat || '', lon: ps.lon || o.lon || '', acc: ps.acc || o.acc || '', ta: '' }; }
function mskAntreBaca() { return kvGet('masukanAntre').then(function (L) { return L || []; }); }
function mskAntreTulis(L) { return kvSet('masukanAntre', L); }
function kirimMasukanAntre() {
  if (MSK_KIRIM || !navigator.onLine || !S.t) return; MSK_KIRIM = true;
  mskAntreBaca().then(function (L) { if (!L.length) { MSK_KIRIM = false; return; }
    var i = 0, satu = function () {
      if (i >= L.length) { MSK_KIRIM = false; if (S.mode === 'masukan') lMasukan(); return; }
      var x = L[i++];
      Promise.resolve(x.id ? { ok: 1, id: x.id } : api(Object.assign({ api: 'masukan', t: S.t, uid: x.uid, jenis: x.jenis, judul: x.judul, pesan: x.pesan, offline: x.offline ? 1 : '' }, x.k || {}))).then(function (r) {
        x.id = r.id; var fs = x.fotos || [], j = x.fn || 0;
        var foto = function () { if (j >= fs.length) return Promise.resolve();
          return apiPost({ api: 'masukanFoto', t: S.t, id: x.id, n: j, data: fs[j] }).then(function () { j++; x.fn = j; return mskAntreTulis(L).then(foto); }); };
        return foto();
      }).then(function () { L = L.filter(function (y) { return y !== x; }); i--; return mskAntreTulis(L); })
        .then(satu, function (e) { MSK_KIRIM = false; mskAntreTulis(L); if (/LOGIN/.test(e.message)) toast('Sesi berakhir – masukan tetap di antrean. Masuk lagi untuk mengirim.', 5000); });
    }; satu(); }).catch(function () { MSK_KIRIM = false; });
}
function mskPrev() { return MSK_FOTO.map(function (d, i) { return '<span class="mskf"><img src="' + d + '" alt="Lampiran ' + (i + 1) + '"><button type="button" data-h="' + i + '" aria-label="Hapus foto ' + (i + 1) + '">✕</button></span>'; }).join(''); }
function lMasukan() {
  var JN = [['kendala', '🛠 Kendala / bug'], ['saran', '💡 Saran'], ['pertanyaan', '❓ Pertanyaan']];
  app.innerHTML = '<div class="kartu"><h2>💬 Masukan untuk Admin SASANDO</h2><div class="note">Laporkan kendala, saran, atau pertanyaan. Lampirkan foto / tangkapan layar agar Admin cepat memahami masalahnya. Versi, jenis HP, posisi STA & GPS terakhir ikut terkirim otomatis. Tanpa sinyal? Masukan tersimpan dan terkirim sendiri saat online.</div>' +
    '<label class="msl">Jenis<select id="mkJ">' + JN.map(function (j) { return '<option value="' + j[0] + '">' + j[1] + '</option>'; }).join('') + '</select></label>' +
    '<label class="msl">Judul singkat<input id="mkT" maxlength="140" placeholder="Contoh: Foto tidak terkirim di STA 12+500"></label>' +
    '<label class="msl">Uraian<textarea id="mkP" rows="4" maxlength="1500" placeholder="Apa yang terjadi, di menu mana, apa yang Anda harapkan…"></textarea></label>' +
    '<div class="msl">Foto / tangkapan layar (opsional, maks. ' + MSK_MAKS + ')</div><div class="mskr"><button type="button" class="btn o" id="mkF">📎 Pilih foto</button><button type="button" class="btn o" id="mkC">📷 Ambil foto</button></div>' +
    '<input id="mkFi" type="file" accept="image/*" multiple style="display:none"><input id="mkCi" type="file" accept="image/*" capture="environment" style="display:none"><div id="mkPrev" class="mskp">' + mskPrev() + '</div>' +
    '<button class="btn lebar" id="mkK" style="margin-top:10px">📤 Kirim ke Admin</button><div id="mkPesan"></div></div>' +
    '<div class="kartu"><b>Masukan saya</b><div id="mkRiw" class="note">Memuat…</div></div>';
  var bind = function () { app.querySelectorAll('#mkPrev button').forEach(function (b) { b.onclick = function () { MSK_FOTO.splice(+b.getAttribute('data-h'), 1); $('mkPrev').innerHTML = mskPrev(); bind(); }; }); };
  var tambah = function (files) { var L = [].slice.call(files || []), sisa = MSK_MAKS - MSK_FOTO.length; if (L.length > sisa) { toast('Maksimal ' + MSK_MAKS + ' foto.', 2500); L = L.slice(0, Math.max(0, sisa)); }
    (function nx(i) { if (i >= L.length) { $('mkPrev').innerHTML = mskPrev(); bind(); return; } mskKecil(L[i], function (d) { MSK_FOTO.push(d); nx(i + 1); }, function (m) { toast(esc(m), 3500); nx(i + 1); }); })(0); };
  $('mkF').onclick = function () { $('mkFi').click(); }; $('mkC').onclick = function () { $('mkCi').click(); };
  $('mkFi').onchange = function () { tambah(this.files); this.value = ''; }; $('mkCi').onchange = function () { tambah(this.files); this.value = ''; }; bind();
  $('mkK').onclick = function () {
    var j = $('mkJ').value, t = $('mkT').value.trim(), p = $('mkP').value.trim(); if (!t || !p) { toast('Judul dan uraian wajib diisi.', 3000); return; }
    var b = $('mkK'); b.disabled = true; b.textContent = 'Menyimpan…';
    var x = { uid: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), jenis: j, judul: t, pesan: p, k: mskKonteks(), fotos: MSK_FOTO.slice(), offline: !navigator.onLine };
    mskAntreBaca().then(function (L) { L.push(x); return mskAntreTulis(L); }).then(function () {
      MSK_FOTO = []; toast(navigator.onLine ? '✓ Masukan disimpan – mengirim…' : '✓ Masukan tersimpan di HP – terkirim otomatis saat ada sinyal.', 3500);
      if (navigator.onLine) { kirimMasukanAntre(); setTimeout(lMasukan, 1500); } else lMasukan();
    }).catch(function (e) { b.disabled = false; b.textContent = '📤 Kirim ke Admin'; toast('Gagal menyimpan: ' + esc(e.message), 5000); });
  };
  Promise.all([mskAntreBaca(), navigator.onLine && S.t ? api({ api: 'masukanSaya', t: S.t }).catch(function () { return null; }) : Promise.resolve(null)]).then(function (h) {
    var L = h[0] || [], D = h[1] && h[1].daftar || [], r = $('mkRiw'); if (!r) return;
    var a = L.map(function (x) { return '<div class="mskb"><b>' + esc(x.judul) + '</b><div class="note">⏳ Menunggu dikirim' + ((x.fotos || []).length ? ' · 📎 ' + x.fotos.length + ' foto' : '') + '</div></div>'; }).join('');
    var b = D.map(function (x) { var stc = x.st === 'selesai' ? '✔ Selesai' : x.st === 'dijawab' ? '✓ Dijawab' : '⏳ Menunggu admin'; return '<div class="mskb"><b>' + esc(x.judul) + '</b><div class="note">' + stc + ' · ' + esc(String(x.t || '').replace('T', ' ')) + (x.lamp ? ' · 📎 ' + x.lamp : '') + '</div>' + (x.jawab ? '<div class="mskj"><b>Jawaban Admin:</b> ' + esc(x.jawab) + '</div>' : '') + '</div>'; }).join('');
    r.innerHTML = (a + b) || 'Belum ada masukan.'; });
}
window.LP = { layar: layar, tujuan: function (j, id) { cariTujuan(j, id); } };
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () { });
(function () {
  var h = location.hash.replace(/^#/, ''), q = {}; h.split('&').forEach(function (x) { var p = x.split('='); if (p[0]) q[p[0]] = decodeURIComponent(p[1] || ''); });
  if (q.t && /^[a-f0-9]{32,80}$/i.test(q.t)) simpanTok(q.t); AWAL = /^(kamera|jelajah)$/.test(q.m || '') ? q.m : (/[?&]jelajah=/.test(location.search || '') ? 'jelajah' : null);
  if (q.tj) { var tj = q.tj.split(','), la = +tj[0], lo = +tj[1]; if (isFinite(la) && isFinite(lo) && Math.abs(la) <= 90 && Math.abs(lo) <= 180) AWAL_TJ = { j: 'titik', id: '', n: tj.slice(2).join(',').slice(0, 80) || 'Titik dari peta SASANDO', lat: la, lon: lo }; }
  if (h) history.replaceState(null, '', location.pathname);
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec/.test(API)) { app.innerHTML = '<div class="kartu msg err">Alamat SASANDO belum diisi di config.js.</div>'; return; }
  S.t = S.t || LS.getItem('lapTok') || ''; var simpan = null; try { simpan = JSON.parse(LS.getItem('lapProf') || 'null'); } catch (e) { }
  if (S.t && LS.getItem('lapKunci')) lMasuk();
  else if (S.t && simpan && terkunciOffline(simpan)) { S.prof = simpan; layarKunci(); muatProfil(true); }
  else if (S.t && simpan && !simpan.wajib && !q.t) { S.prof = simpan; $('hdrU').textContent = simpan.nama || ''; var lm = ''; try { lm = sessionStorage.getItem('lapMode') || ''; } catch (e) { } AWAL = AWAL || (/^(kamera|jelajah|menu)$/.test(lm) ? lm : 'kamera'); lanjutAwal(); muatProfil(true); }   /* v6.40: pulihkan mode terakhir bila reload */
  else if (S.t) muatProfil(); else lMasuk();
  /* v6.41: tombol Back Android (3-tombol navigasi, mis. Samsung A06) tidak langsung menutup SASANDO Lapangan */
  var lapKeluarIzin = false, lapBackT = 0;
  try { history.replaceState({ lapRoot: 1 }, ''); history.pushState({ lapGuard: 1 }, ''); } catch (e) { }
  window.addEventListener('popstate', function () {
    if (lapKeluarIzin) return;
    var rePush = function () { try { history.pushState({ lapGuard: 1 }, ''); } catch (e) { } };
    var c = $('jCariDlg'); if (c) { c.remove(); rePush(); return; }
    var tj = $('tj'); if (tj) { tj.remove(); rePush(); return; }
    var pop = ['jLeg', 'jLapPop', 'kIvlPop'].map(function (id) { return $(id); }).filter(function (el) { return el && (el.classList.contains('on') || el.style.display === 'block' || el.style.display === 'flex'); })[0];
    if (pop) { pop.classList.remove('on'); pop.style.display = 'none'; rePush(); return; }
    var pvv = $('pvv'); if (pvv) { var vt = $('vTutup'); if (vt) vt.click(); else pvv.remove(); rePush(); return; }
    var pv = $('pv'); if (pv) { var pt = $('pvTutup') || pv.querySelector('button'); if (pt) pt.click(); else pv.remove(); rePush(); return; }
    if ($('jel')) { tutupJelajah(); try { sessionStorage.setItem('lapMode', 'menu'); } catch (e) { } rePush(); return; }
    if ($('kam')) { tutupKamera(); try { sessionStorage.setItem('lapMode', 'menu'); } catch (e) { } rePush(); return; }
    var now = Date.now();
    if (now - lapBackT < 2200) { lapKeluarIzin = true; try { history.go(-2); } catch (e) { } return; }
    lapBackT = now; rePush(); toast('Tekan kembali sekali lagi untuk keluar', 2200);
  });
})();
})();
