/* SASANDO Lapangan v4.70 – Kamera STA, Mode Jelajah, offline. Data dari SASANDO (Google Apps Script) setelah login; tidak ada data di GitHub.
   Izin kamera, lokasi & kompas hanya diminta saat Kamera atau Jelajah dibuka. */
(function () {
'use strict';
var API = window.SASANDO_URL || '', LS = window.localStorage, JENIS = ['Kontraktor', 'Konsultan supervisi', 'Konsultan perencana', 'Pemerintah daerah', 'Balai / BPJN', 'Satker / PPK', 'Lainnya'];
var S = { t: '', prof: null, data: null, idx: null, pos: null, head: null, kompas: null, watch: null, stream: null, wake: null, mode: 'menu', opsi: { letak: 'kiri', ukuran: 'sedang', sta: 'tepat', peta: true, jbt: true, arah: true, kirim: true }, antreN: 0 };
try { S.opsi = Object.assign(S.opsi, JSON.parse(LS.getItem('lapOpsi') || '{}')); } catch (e) { }
var $ = function (id) { return document.getElementById(id); }, app = $('app');
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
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
  (D.ruas || []).forEach(function (r) { I.ruas[r.id] = r; });
  Object.keys(D.sta || {}).forEach(function (id) { var x = D.sta[id], P = dekode(x.g), s = x.s; if (P.length < 2 || P.length !== s.length) return;
    var Q = P.map(function (p) { return xy(p[0], p[1]); });
    for (var i = 1; i < Q.length; i++) I.seg.push({ id: id, a: Q[i - 1], b: Q[i], sa: s[i - 1] * 100, sb: s[i] * 100, la: P[i - 1], lb: P[i] }); });
  (D.jbt || []).forEach(function (j) { var p = proyeksi(I, j.lat, j.lon, j.r); if (p && p.d < 300) I.jbt.push(Object.assign({ sta: p.sta, rid: p.id }, j)); });
  I.jbt.sort(function (a, b) { return a.sta - b.sta; });
  I.lsr.forEach(function (t) { var p = proyeksi(I, t.lat, t.lon, t.rid); t._sta = p && p.d < 300 ? p.sta : null; t._rid = p ? p.id : t.rid; });
  return I;
}
function proyeksi(I, lat, lon, hanyaId) {
  var P = xy(lat, lon), best = null;
  for (var i = 0; i < I.seg.length; i++) { var g = I.seg[i]; if (hanyaId && g.id !== hanyaId) continue;
    var ax = g.a[0], ay = g.a[1], dx = g.b[0] - ax, dy = g.b[1] - ay, L2 = dx * dx + dy * dy, t = L2 ? ((P[0] - ax) * dx + (P[1] - ay) * dy) / L2 : 0; t = Math.max(0, Math.min(1, t));
    var qx = ax + t * dx, qy = ay + t * dy, d = Math.hypot(P[0] - qx, P[1] - qy);
    if (!best || d < best.d) best = { d: d, id: g.id, sta: g.sa + t * (g.sb - g.sa), arah: (Math.atan2(dx, dy) * 180 / Math.PI + 360) % 360, seg: g }; }
  if (!best && hanyaId) return proyeksi(I, lat, lon);
  return best;
}
function fmtSta(m, mode) { if (m == null) return '–'; var v = mode === '25' ? Math.round(m / 25) * 25 : mode === '100' ? Math.round(m / 100) * 100 : Math.round(m); return Math.floor(v / 1000) + '+' + pad(v % 1000, 3); }
function selisihSudut(a, b) { var d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; }
function arahTeks(h, segArah) { if (h == null || segArah == null) return ''; var d = selisihSudut(h, segArah); return d <= 60 ? 'Normal' : d >= 120 ? 'Opposite' : 'Menyamping'; }
function iri(rid, sta) { var K = S.data && S.data.kond; if (!K || !K.v[rid]) return null; var v = K.v[rid][Math.floor(sta / 100)]; return v == null || v < 0 ? null : v / 10; }
function iriWarna(v) { return v == null ? '#9CA3AF' : v < 4 ? '#16A34A' : v < 8 ? '#EAB308' : v < 12 ? '#F97316' : '#DC2626'; }
function iriKelas(v) { return v == null ? 'tanpa data' : v < 4 ? 'Baik' : v < 8 ? 'Sedang' : v < 12 ? 'Rusak ringan' : 'Rusak berat'; }

/* ---------- posisi saat ini */
function hitung() {
  var p = S.pos; if (!p || !S.idx) return null;
  var pr = proyeksi(S.idx, p.lat, p.lon), o = { lat: p.lat, lon: p.lon, acc: p.acc, spd: p.spd, luar: !pr || pr.d > 50, d: pr ? pr.d : null };
  if (!pr) return o; var r = S.idx.ruas[pr.id] || { id: pr.id, n: '' };
  o.rid = pr.id; o.ruas = r.n; o.ppk = r.ppk; o.sta = pr.sta; o.segArah = pr.arah;
  var h = p.spd > 2 && p.head != null ? p.head : (S.mode === 'kamera' ? S.kompas : (S.lastHead != null && Date.now() - S.lastHeadT < 120e3 ? S.lastHead : S.kompas));
  if (p.spd > 2 && p.head != null) { S.lastHead = p.head; S.lastHeadT = Date.now(); }
  o.head = h; o.arah = arahTeks(h, pr.arah); o.naik = o.arah === 'Normal' ? true : o.arah === 'Opposite' ? false : null;
  var J = S.idx.jbt.filter(function (j) { return j.rid === pr.id; });
  o.diAtas = J.filter(function (j) { return Math.abs(j.sta - pr.sta) <= (j.p || 10) / 2 + 10; })[0] || null;
  o.jNaik = J.filter(function (j) { return j.sta > pr.sta + 5; })[0] || null; o.jTurun = J.filter(function (j) { return j.sta < pr.sta - 5; }).pop() || null;
  o.iri = iri(pr.id, pr.sta);
  o.lsr = S.idx.lsr.filter(function (t) { return t._rid === pr.id && t._sta != null && Math.abs(t._sta - pr.sta) <= 1000; }).sort(function (a, b) { return Math.abs(a._sta - pr.sta) - Math.abs(b._sta - pr.sta); });
  o.lsrDekat = S.idx.lsr.filter(function (t) { var a = xy(t.lat, t.lon), b = xy(p.lat, p.lon); return Math.hypot(a[0] - b[0], a[1] - b[1]) <= 50; })[0] || null;
  o.posko = S.idx.posko.filter(function (t) { var a = xy(t.lat, t.lon), b = xy(p.lat, p.lon); return Math.hypot(a[0] - b[0], a[1] - b[1]) <= 3000; })[0] || null;
  o.paket = (S.data.paket || []).filter(function (k) { return (k.ruas || []).indexOf(pr.id) >= 0; });
  var K = S.data.kond; if (K && K.prog && K.prog.d[pr.id]) { var x = K.prog.d[pr.id][Math.floor(pr.sta / 100)]; if (x) o.prog = (K.prog.th || '') + ': ' + x; }
  if (K && K.prop && K.prop.d[pr.id]) { var y = K.prop.d[pr.id][Math.floor(pr.sta / 100)]; if (y) o.prop = (K.prop.th || '') + ' (ren.): ' + y; }
  return o;
}
function mulaiGps() { if (S.watch != null) return; if (!navigator.geolocation) { toast('HP ini tidak mendukung GPS di browser.'); return; }
  S.watch = navigator.geolocation.watchPosition(function (g) { var c = g.coords; S.pos = { lat: c.latitude, lon: c.longitude, acc: c.accuracy, spd: c.speed || 0, head: c.heading != null && !isNaN(c.heading) ? c.heading : null, t: g.timestamp }; perbarui(); },
    function (e) { toast(e.code === 1 ? 'Izin lokasi ditolak. Buka Setelan browser › Izin situs › Lokasi.' : 'GPS belum terkunci: ' + e.message, 5000); }, { enableHighAccuracy: true, maximumAge: 1000, timeout: 20000 }); }
function hentiGps() { if (S.watch != null) navigator.geolocation.clearWatch(S.watch); S.watch = null; }
function kompasMulai() {
  var on = function (e) { var h = e.webkitCompassHeading != null ? e.webkitCompassHeading : (e.absolute || e.type === 'deviceorientationabsolute') && e.alpha != null ? (360 - e.alpha) % 360 : null; if (h != null) { var so = screen.orientation && screen.orientation.angle || window.orientation || 0; S.kompas = (h + so + 360) % 360; } };
  S._kompas = on; var pasang = function () { window.addEventListener('deviceorientationabsolute', on); window.addEventListener('deviceorientation', on); };
  if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') DeviceOrientationEvent.requestPermission().then(function (r) { if (r === 'granted') pasang(); }).catch(function () { }); else pasang(); }
function kompasHenti() { if (S._kompas) { window.removeEventListener('deviceorientationabsolute', S._kompas); window.removeEventListener('deviceorientation', S._kompas); } }
function wake(on) { try { if (on && navigator.wakeLock) navigator.wakeLock.request('screen').then(function (w) { S.wake = w; }).catch(function () { }); else if (!on && S.wake) { S.wake.release(); S.wake = null; } } catch (e) { } }
document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && (S.mode === 'jelajah' || S.mode === 'kamera')) wake(true); });

/* ---------- layar */
function layar(m) { S.mode = m; $('bKembali').classList.toggle('hide', m === 'menu' || m === 'masuk');
  if (m !== 'kamera') tutupKamera(); if (m !== 'jelajah') tutupJelajah(); if (m !== 'kamera' && m !== 'jelajah') { hentiGps(); kompasHenti(); wake(false); }
  if (m === 'masuk') return lMasuk(); if (m === 'menu') return lMenu(); if (m === 'kamera') return siapData(lKamera); if (m === 'jelajah') return siapData(lJelajah); if (m === 'data') return lData(); if (m === 'antre') return lAntre(); }
function lMasuk(pesan) {
  app.innerHTML = '<div class="kartu"><h2>Masuk SASANDO Lapangan</h2>' + id3() + '<div class="note">Untuk kontraktor, konsultan, pemda & mitra: Kamera STA dan Mode Jelajah ruas jalan nasional PJN Wilayah II NTT. Pegawai satker: buka dari menu <b>Kamera STA & Jelajah</b> di aplikasi SASANDO (tanpa login ulang).</div>' + (pesan ? '<div class="msg ' + (pesan.ok ? 'ok' : pesan.inf ? 'inf' : 'err') + '">' + pesan.t + '</div>' : '') +
    '<label>Email</label><input id="lE" type="email" autocomplete="email" inputmode="email" value="' + esc(LS.getItem('lapEmail') || '') + '">' +
    '<details id="lBaru"' + (LS.getItem('lapEmail') ? '' : ' open') + '><summary class="note" style="margin-top:8px;cursor:pointer">Baru pertama kali? Isi data pendaftaran ▾</summary><label>Nama lengkap</label><input id="lN" autocomplete="name"><label>Jenis</label><select id="lJ">' + JENIS.map(function (j) { return '<option>' + j + '</option>'; }).join('') + '</select><label>Perusahaan / instansi</label><input id="lI" autocomplete="organization"><div class="note">Data ini hanya untuk mencatat pengguna; akun aktif setelah disetujui admin Satker PJN Wilayah II NTT.</div></details>' +
    '<button class="btn lebar" id="lKirim">Kirim kode ke email</button><div id="lKode" class="hide"><label>Kode 6 digit dari email</label><input id="lK" inputmode="numeric" maxlength="6" autocomplete="one-time-code"><button class="btn lebar" id="lMasuk">Masuk</button><div class="note">Tidak ada di Kotak Masuk? Periksa folder Spam.</div></div></div>' +
    '<div class="kartu note">Pasang di HP: Chrome Android › ⋮ › <b>Instal aplikasi</b>; iPhone Safari › Bagikan › <b>Tambahkan ke Layar Utama</b>. Ikon SASANDO yang sama juga membuka aplikasi utama.</div>';
  $('lKirim').onclick = function () { var b = this, e = $('lE').value.trim(); if (!e) return toast('Isi email.'); b.disabled = true; LS.setItem('lapEmail', e);
    api({ api: 'kode', email: e, nama: $('lN').value, jenis: $('lJ').value, instansi: $('lI').value }).then(function () { $('lKode').classList.remove('hide'); toast('Kode dikirim ke ' + esc(e), 4000); $('lK').focus(); })
      .catch(function (x) { toast(esc(x.message), 6000); }).then(function () { setTimeout(function () { b.disabled = false; }, 60000); }); };
  $('lMasuk').onclick = function () { api({ api: 'verif', email: $('lE').value.trim(), kode: $('lK').value.trim() }).then(function (o) { if (o.menunggu) return lMasuk({ inf: 1, t: esc(o.pesan) }); simpanTok(o.t); muatProfil(); }).catch(function (x) { toast(esc(x.message), 6000); }); };
}
function simpanTok(t) { S.t = t; LS.setItem('lapTok', t); }
function muatProfil() { app.innerHTML = '<div class="muat">Memeriksa akun…</div>';
  api({ api: 'cek', t: S.t }).then(function (o) { S.prof = o; LS.setItem('lapProf', JSON.stringify(o)); $('hdrU').textContent = o.nama + (o.tingkat === 'penuh' ? ' · akun SASANDO' : o.instansi ? ' · ' + o.instansi : ''); lanjutAwal(); })
    .catch(function (e) { if (/LOGIN/.test(e.message)) { LS.removeItem('lapTok'); S.t = ''; return lMasuk({ t: 'Sesi berakhir – masuk lagi.' }); }
      var p = null; try { p = JSON.parse(LS.getItem('lapProf') || 'null'); } catch (er) { } if (p) { S.prof = p; $('hdrU').textContent = p.nama + ' · offline'; lanjutAwal(); } else lMasuk({ t: 'Tidak bisa menghubungi SASANDO: ' + esc(e.message) }); }); }
var AWAL = null;
function lanjutAwal() { kirimAntre(); var m = AWAL; AWAL = null; layar(m || 'menu'); }
function lMenu() {
  kvGet('data').then(function (D) { S.data = S.data || D || null; return idb('antre', 'readonly', function (s) { return s.count(); }); }).then(function (n) { S.antreN = n || 0;
    var D = S.data;
    app.innerHTML = '<div class="kartu"><h2>Halo, ' + esc(S.prof.nama) + '</h2>' + id3() + '<div class="note">Izin kamera & lokasi diminta hanya saat Anda membuka Kamera atau Jelajah.</div></div>' +
      '<div class="menu"><button class="btn" id="mK"><i>📷</i>Kamera STA</button><button class="btn" id="mJ"><i>🧭</i>Mode Jelajah</button></div>' +
      '<div class="kartu" style="margin-top:12px"><b>Data offline</b><div class="note">' + (D ? 'Diunduh ' + new Date(D.dibuat).toLocaleString('id-ID') + ' · ' + D.ruas.length + ' ruas · ' + D.jbt.length + ' jembatan · ' + D.lsr.length + ' titik longsor' : 'Belum ada – unduh saat ada sinyal.') + '</div><button class="btn o lebar" id="mD">⟳ Perbarui data offline</button></div>' +
      '<div class="kartu"><b>Antrean foto</b><div class="note">' + S.antreN + ' foto menunggu dikirim ke SASANDO' + (S.antreN ? ' – terkirim otomatis saat ada sinyal.' : '.') + '</div>' + (S.antreN ? '<button class="btn o lebar" id="mA">Lihat & kirim sekarang</button>' : '') + '</div>' +
      '<div class="kartu"><button class="btn o lebar" id="mX">Keluar</button><div class="note" style="margin-top:6px">Keluar menghapus data offline & antrean foto dari HP ini.</div></div>';
    $('mK').onclick = function () { layar('kamera'); }; $('mJ').onclick = function () { layar('jelajah'); }; $('mD').onclick = function () { unduhData(true).then(lMenu); };
    if ($('mA')) $('mA').onclick = function () { layar('antre'); };
    $('mX').onclick = function () { if (!confirm('Keluar dan hapus data offline di HP ini?')) return; var t = S.t; api({ api: 'keluar', t: t }).catch(function () { });
      LS.removeItem('lapTok'); LS.removeItem('lapProf'); S.t = ''; S.data = null; S.idx = null; idb('kv', 'readwrite', function (s) { return s.clear(); }).then(function () { return idb('antre', 'readwrite', function (s) { return s.clear(); }); }).then(function () { lMasuk(); }); }; });
}
function unduhData(paksa) { toast('Mengunduh data ruas PJN II…', 20000);
  return api({ api: 'data', t: S.t }).then(function (D) { S.data = D; S.idx = null; return kvSet('data', D).then(function () { toast('✓ Data offline siap (' + D.ruas.length + ' ruas).', 3000); return D; }); })
    .catch(function (e) { if (/LOGIN/.test(e.message)) { LS.removeItem('lapTok'); lMasuk({ t: 'Sesi berakhir – masuk lagi.' }); throw e; } toast('Gagal mengunduh: ' + esc(e.message) + (S.data ? ' – memakai data tersimpan.' : ''), 6000); if (!paksa && S.data) return S.data; throw e; }); }
function siapData(cb) { var go = function () { if (!S.idx) S.idx = bangunIdx(S.data); cb(); };
  if (S.data) { if (navigator.onLine && Date.now() - Date.parse(S.data.dibuat) > 3 * 864e5) unduhData().then(go, go); else go(); return; }
  kvGet('data').then(function (D) { if (D) { S.data = D; go(); } else if (navigator.onLine) unduhData(true).then(go, function () { layar('menu'); }); else { toast('Data offline belum ada. Buka sekali saat ada sinyal.', 6000); layar('menu'); } }); }

/* ---------- Kamera STA */
function lKamera() {
  app.innerHTML = '';
  var d = document.createElement('div'); d.id = 'kam';
  d.innerHTML = '<video id="kv" playsinline muted autoplay></video><div id="kamAtas"><button id="kX">‹ Menu</button><span style="flex:1" id="kGps">GPS…</span><button id="kO">⚙</button></div>' +
    '<div id="kamInfo"><div class="sta" id="kS">STA –</div><div class="ru" id="kR">Menunggu GPS…</div><div id="kD" class="note" style="color:#ddd"></div><div class="jb" id="kJ"></div></div>' +
    '<div id="kamBawah"><div id="kamGal"></div><input id="kKet" placeholder="Keterangan (opsional): lubang, longsor…" maxlength="120"><button id="jepret" aria-label="Ambil foto"></button></div><input type="file" id="kF" accept="image/*" capture="environment" class="hide">' +
    '<div id="kamOpsi" class="hide"></div>';
  document.body.appendChild(d);
  $('kX').onclick = function () { layar('menu'); }; $('kO').onclick = opsiKamera; $('jepret').onclick = jepret; $('kamGal').onclick = function () { if (S.fotoUrl) window.open(S.fotoUrl, '_blank'); };
  mulaiGps(); kompasMulai(); wake(true);
  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1440 } }, audio: false })
    .then(function (st) { S.stream = st; $('kv').srcObject = st; }).catch(function (e) { toast(e.name === 'NotAllowedError' ? 'Izin kamera ditolak – memakai kamera bawaan HP.' : 'Kamera tidak tersedia – memakai kamera bawaan HP.', 5000); S.stream = null; $('kv').classList.add('hide'); });
  else $('kv').classList.add('hide');
  $('kF').onchange = function () { var f = this.files[0]; if (!f) return; var img = new Image(); img.onload = function () { stempel(img, img.naturalWidth, img.naturalHeight); URL.revokeObjectURL(img.src); }; img.src = URL.createObjectURL(f); this.value = ''; };
  perbarui();
}
function tutupKamera() { var k = $('kam'); if (k) k.remove(); if (S.stream) { S.stream.getTracks().forEach(function (t) { t.stop(); }); S.stream = null; } }
function opsiKamera() { var o = S.opsi, b = $('kamOpsi'); b.classList.toggle('hide'); if (b.classList.contains('hide')) return;
  var r = function (k, v, t) { return '<label><input type="radio" name="' + k + '" value="' + v + '"' + (o[k] === v ? ' checked' : '') + '> ' + t + '</label>'; }, c = function (k, t) { return '<label><input type="checkbox" data-k="' + k + '"' + (o[k] ? ' checked' : '') + '> ' + t + '</label>'; };
  b.innerHTML = '<b>Pengaturan cap foto</b><div class="note">Letak kotak</div>' + r('letak', 'kiri', 'Kiri bawah') + r('letak', 'tengah', 'Tengah bawah') + r('letak', 'atas', 'Kiri atas') +
    '<div class="note">Ukuran</div>' + r('ukuran', 'kecil', 'Kecil') + r('ukuran', 'sedang', 'Sedang') + r('ukuran', 'besar', 'Besar') + '<div class="note">STA ditampilkan</div>' + r('sta', 'tepat', 'Tepat (meter)') + r('sta', '25', 'Per 25 m') + r('sta', '100', 'Per 100 m') +
    c('peta', 'Peta mini ruas') + c('jbt', 'Baris jembatan') + c('arah', 'Arah Normal/Opposite') + c('kirim', 'Kirim ke SASANDO' + (S.prof.tingkat === 'penuh' ? '' : ' (diperiksa admin/PPK)')) + '<div class="note">SASANDO Lapangan v4.70</div>';
  b.onchange = function (e) { var t = e.target; if (t.type === 'radio') o[t.name] = t.value; else o[t.getAttribute('data-k')] = t.checked; LS.setItem('lapOpsi', JSON.stringify(o)); }; }
function perbarui() { var o = hitung(); S.kini = o;
  if (S.mode === 'kamera' && $('kS')) { var p = S.pos;
    $('kGps').textContent = p ? 'GPS ±' + Math.round(p.acc) + ' m' + (p.acc > 20 ? ' (kasar)' : '') : 'Menunggu GPS…';
    if (!o) return; if (o.luar) { $('kS').textContent = 'STA –'; $('kR').innerHTML = '<span class="luar">Di luar ruas PJN II' + (o.d != null ? ' (' + (o.d > 1000 ? (o.d / 1000).toFixed(1) + ' km' : Math.round(o.d) + ' m') + ' dari as)' : '') + '</span>'; $('kD').textContent = o.lat.toFixed(6) + ', ' + o.lon.toFixed(6); $('kJ').textContent = ''; return; }
    $('kS').textContent = 'STA ' + fmtSta(o.sta, S.opsi.sta); $('kR').textContent = o.rid + ' ' + o.ruas; $('kD').textContent = 'Jarak ke as ' + Math.round(o.d) + ' m · ' + o.lat.toFixed(6) + ', ' + o.lon.toFixed(6) + (o.arah ? ' · Arah ' + o.arah : '');
    $('kJ').innerHTML = o.diAtas ? 'Di atas jembatan ' + esc(o.diAtas.n) + ' (STA ' + fmtSta(o.diAtas.sta) + ')' : o.jNaik && o.jNaik.sta - o.sta <= 300 ? 'Jembatan ' + esc(o.jNaik.n) + ' di STA ' + fmtSta(o.jNaik.sta) + ' (±' + Math.round(o.jNaik.sta - o.sta) + ' m)' : ''; }
  if (S.mode === 'jelajah') jelPerbarui(o); }
function jepret() { var v = $('kv'); if (!S.stream || !v || !v.videoWidth) { $('kF').click(); return; } stempel(v, v.videoWidth, v.videoHeight); }
function hariWita(d) { var w = new Date(d.getTime() + (8 * 60 + d.getTimezoneOffset()) * 60000), H = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', "Jum'at", 'Sabtu'];
  return { teks: H[w.getDay()] + ', ' + pad(w.getDate(), 2) + '/' + pad(w.getMonth() + 1, 2) + '/' + w.getFullYear() + ' ' + pad(w.getHours(), 2) + ':' + pad(w.getMinutes(), 2) + ' WITA', exif: w.getFullYear() + ':' + pad(w.getMonth() + 1, 2) + ':' + pad(w.getDate(), 2) + ' ' + pad(w.getHours(), 2) + ':' + pad(w.getMinutes(), 2) + ':' + pad(w.getSeconds(), 2),
    file: w.getFullYear() + '-' + pad(w.getMonth() + 1, 2) + '-' + pad(w.getDate(), 2) + '_' + pad(w.getHours(), 2) + pad(w.getMinutes(), 2) + pad(w.getSeconds(), 2) }; }
var LOGO = new Image(); LOGO.src = 'icon-192.png';
function stempel(src, W, H) {
  var o = S.kini || hitung() || {}, now = new Date(), wt = hariWita(now), ket = ($('kKet') && $('kKet').value || '').trim(), O = S.opsi;
  var mx = 2400, sk = Math.min(1, mx / Math.max(W, H)); W = Math.round(W * sk); H = Math.round(H * sk);
  var cv = document.createElement('canvas'); cv.width = W; cv.height = H; var c = cv.getContext('2d'); c.drawImage(src, 0, 0, W, H);
  var u = Math.min(W, H) / 1000 * ({ kecil: 0.8, sedang: 1, besar: 1.25 }[O.ukuran] || 1), pdg = 14 * u, mini = O.peta ? 150 * u : 0;
  var baris = [], luar = !o.rid || o.luar;
  baris.push({ t: luar ? 'STA –' : 'STA ' + fmtSta(o.sta, O.sta), f: 'bold ' + Math.round(44 * u) + 'px Arial', c: '#fff' });
  baris.push({ t: luar ? (o.lat ? 'Di luar ruas PJN II' + (o.d != null ? ' · ' + (o.d > 1000 ? (o.d / 1000).toFixed(1) + ' km' : Math.round(o.d) + ' m') + ' dari as' : '') : 'GPS belum terkunci') : o.rid + ' ' + o.ruas + ' · ' + Math.round(o.d) + ' m dari as', f: 'bold ' + Math.round(24 * u) + 'px Arial', c: luar ? '#FB923C' : '#F2C14E' });
  if (O.jbt && !luar && o.diAtas) baris.push({ t: 'Jembatan ' + o.diAtas.n + ' · P ' + (o.diAtas.p || '?') + ' m · L ' + (o.diAtas.lb || '?') + ' m' + (o.diAtas.ba ? ' · ' + o.diAtas.ba : '') + (o.diAtas.th ? ' · ' + o.diAtas.th : '') + ' · STA ' + fmtSta(o.diAtas.sta), f: Math.round(20 * u) + 'px Arial', c: '#7DD3FC' });
  if (o.lat) baris.push({ t: 'Lat ' + o.lat.toFixed(6) + '°  Long ' + o.lon.toFixed(6) + '°  ±' + Math.round(o.acc) + ' m' + (O.arah && o.arah ? ' · Arah ' + o.arah : '') + (o.acc > 20 ? ' · akurasi rendah' : ''), f: Math.round(21 * u) + 'px Arial', c: '#fff' });
  baris.push({ t: wt.teks, f: Math.round(21 * u) + 'px Arial', c: '#fff' });
  if (ket) baris.push({ t: ket, f: 'italic ' + Math.round(21 * u) + 'px Arial', c: '#fff' });
  baris.push({ t: 'SASANDO · Satker PJN Wilayah II NTT · ' + (S.prof.tingkat === 'penuh' ? S.prof.nama : (S.prof.instansi || S.prof.nama)), f: Math.round(15 * u) + 'px Arial', c: '#ddd' });
  var lebarT = 0, tinggiT = 0; baris.forEach(function (b) { c.font = b.f; b.w = c.measureText(b.t).width; b.h = parseInt(b.f.match(/(\d+)px/)[1], 10) * 1.25; lebarT = Math.max(lebarT, b.w); tinggiT += b.h; });
  var bw = Math.min(W - 2 * pdg, (mini ? mini + pdg : 0) + lebarT + 2 * pdg), bh = Math.max(tinggiT + 2 * pdg, mini + 2 * pdg), bx = O.letak === 'tengah' ? (W - bw) / 2 : pdg * 1.5, by = O.letak === 'atas' ? pdg * 1.5 : H - bh - pdg * 1.5;
  c.fillStyle = 'rgba(30,30,30,.72)'; kotak(c, bx, by, bw, bh, 12 * u); c.fill();
  if (mini) petaMini(c, bx + pdg, by + (bh - mini) / 2, mini, o);
  var tx = bx + pdg + (mini ? mini + pdg : 0), ty = by + pdg; baris.forEach(function (b) { c.font = b.f; c.fillStyle = b.c; c.textBaseline = 'top'; c.fillText(b.t, tx, ty, bw - (tx - bx) - pdg); ty += b.h; });
  try { var lg = 90 * u; c.globalAlpha = .92; c.drawImage(LOGO, W - lg - pdg * 1.5, pdg * 1.5, lg, lg); c.globalAlpha = 1; } catch (e) { }
  cv.toBlob(function (bl) { bl.arrayBuffer().then(function (buf) {
    var desc = (luar ? 'STA -' : 'STA ' + fmtSta(o.sta, O.sta) + ' ' + o.rid + ' ' + o.ruas) + (ket ? ' | ' + ket : '');
    var out = new Blob([tambahExif(new Uint8Array(buf), { lat: o.lat, lon: o.lon, acc: o.acc, waktu: wt.exif, desc: desc })], { type: 'image/jpeg' });
    var nama = wt.file + '_STA-' + (luar ? 'luar' : fmtSta(o.sta, O.sta).replace('+', '')) + '.jpg';
    simpanFoto(out, nama, { lat: o.lat, lon: o.lon, acc: o.acc, rid: o.rid || '', ruas: o.ruas || '', sta: luar ? '' : fmtSta(o.sta, O.sta), jarak: o.d, arah: o.arah || '', ket: ket, ppk: o.ppk || '', kait: S.prof.tingkat === 'penuh' && o.lsrDekat ? 'lsr:' + o.lsrDekat.id : '' });
  }); }, 'image/jpeg', 0.9);
}
function kotak(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function petaMini(c, x, y, s, o) { c.save(); c.fillStyle = '#F3F4F6'; kotak(c, x, y, s, s, 8); c.fill(); c.clip();
  if (o.lat && S.idx) { var P = xy(o.lat, o.lon), R = 300, k = s / (2 * R), f = function (q) { return [x + s / 2 + (q[0] - P[0]) * k, y + s / 2 - (q[1] - P[1]) * k]; };
    S.idx.seg.forEach(function (g) { if (Math.abs(g.a[0] - P[0]) > R * 1.5 || Math.abs(g.a[1] - P[1]) > R * 1.5) return; var a = f(g.a), b = f(g.b); c.strokeStyle = g.id === o.rid ? '#DC2626' : '#6B7280'; c.lineWidth = g.id === o.rid ? 4 : 3; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); });
    if (o.diAtas) { var j = f(xy(o.diAtas.lat, o.diAtas.lon)); c.fillStyle = '#2563EB'; c.beginPath(); c.arc(j[0], j[1], 5, 0, 7); c.fill(); }
    c.fillStyle = '#DC2626'; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(x + s / 2, y + s / 2, Math.max(5, s / 20), 0, 7); c.fill(); c.stroke();
    if (o.head != null) { c.translate(x + s / 2, y + s / 2); c.rotate(o.head * Math.PI / 180); c.fillStyle = '#1F3864'; c.beginPath(); c.moveTo(0, -s / 5); c.lineTo(-s / 22, -s / 12); c.lineTo(s / 22, -s / 12); c.closePath(); c.fill(); c.setTransform(1, 0, 0, 1, 0, 0); } }
  c.restore(); c.fillStyle = '#111'; c.font = 'bold ' + Math.round(s / 9) + 'px Arial'; c.textBaseline = 'top'; c.fillText('U', x + s - s / 7, y + 4); }

/* ---------- EXIF (GPS, waktu, keterangan) */
function tambahExif(jpg, m) {
  if (jpg[0] !== 0xFF || jpg[1] !== 0xD8) return jpg;
  var E = [], rat = function (v, d) { return [Math.round(v * d), d]; }, dms = function (v) { v = Math.abs(v); var d = Math.floor(v), mm = Math.floor((v - d) * 60), s = ((v - d) * 60 - mm) * 60; return [[d, 1], [mm, 1], rat(s, 1000)]; };
  var ascii = function (s) { s = String(s).replace(/[^\x20-\x7E]/g, '?') + '\0'; return Array.prototype.map.call(s, function (ch) { return ch.charCodeAt(0); }); };
  var ifd0 = [[0x010E, 2, ascii(m.desc || '')], [0x010F, 2, ascii('SASANDO')], [0x0131, 2, ascii('SASANDO Lapangan 4.70')], [0x0132, 2, ascii(m.waktu)], [0x8769, 4, [0]]];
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

/* ---------- simpan, bagikan, antrean kirim */
function simpanFoto(blob, nama, meta) {
  if (S.fotoUrl) URL.revokeObjectURL(S.fotoUrl); S.fotoUrl = URL.createObjectURL(blob); if ($('kamGal')) $('kamGal').style.backgroundImage = 'url(' + S.fotoUrl + ')';
  var a = document.createElement('a'); a.href = S.fotoUrl; a.download = nama; document.body.appendChild(a); a.click(); a.remove();
  if ($('kKet')) $('kKet').value = '';
  toast('📷 ' + esc(nama) + ' tersimpan' + (S.opsi.kirim ? ' · masuk antrean kirim' : '') + (navigator.canShare ? ' <a style="color:#F2C14E" id="tBagi">Bagikan</a>' : ''), 5000);
  var tb = $('tBagi'); if (tb) tb.onclick = function () { var f = new File([blob], nama, { type: 'image/jpeg' }); if (navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: nama }).catch(function () { }); };
  if (!S.opsi.kirim) return;
  var r = new FileReader(); r.onload = function () { var uid = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    idb('antre', 'readwrite', function (s) { return s.put({ uid: uid, data: r.result, nama: nama, meta: meta, t: Date.now() }); }).then(kirimAntre); }; r.readAsDataURL(blob);
}
var KIRIM = false;
function kirimAntre() { if (KIRIM || !navigator.onLine || !S.t) return; KIRIM = true;
  idb('antre', 'readonly', function (s) { return s.getAll(); }).then(function (L) { L = L || []; var i = 0;
    var satu = function () { if (i >= L.length) { KIRIM = false; return; } var x = L[i++];
      apiPost({ api: 'foto', t: S.t, uid: x.uid, data: x.data, nama: x.nama, meta: x.meta }).then(function () { return idb('antre', 'readwrite', function (s) { return s.delete(x.uid); }); })
        .then(satu, function (e) { KIRIM = false; if (/LOGIN/.test(e.message)) toast('Sesi berakhir – foto tetap di antrean. Masuk lagi untuk mengirim.', 6000); }); };
    satu(); }).catch(function () { KIRIM = false; }); }
window.addEventListener('online', kirimAntre);
function lAntre() { idb('antre', 'readonly', function (s) { return s.getAll(); }).then(function (L) { L = L || [];
  app.innerHTML = '<div class="kartu"><h2>Antrean foto</h2><div class="note">' + L.length + ' foto belum terkirim ke SASANDO. Foto juga sudah tersimpan di folder Unduhan HP.</div><ul class="antre">' + L.map(function (x) { return '<li>' + esc(x.nama) + ' <span class="note">' + esc(x.meta.ket || '') + '</span></li>'; }).join('') + '</ul><button class="btn lebar" id="aK">Kirim sekarang</button></div>';
  $('aK').onclick = function () { kirimAntre(); setTimeout(function () { layar('menu'); }, 2500); }; }); }

/* ---------- Mode Jelajah */
var JM = null, JL = {};
function lJelajah() {
  app.innerHTML = '';
  var d = document.createElement('div'); d.id = 'jel';
  d.innerHTML = '<div id="jelPanel"><div class="bar"><button id="jX">‹ Menu</button><span id="jG">GPS…</span><span><button id="jIkut">◎ Ikuti</button> <button id="jPutar">⬆ Arah</button> <button id="jKam">📷</button></span></div>' +
    '<div class="sta" id="jS">STA –</div><div class="ru" id="jR">Menunggu GPS…</div><div id="jI"></div><div class="ab" id="jB"></div><div class="lsr" id="jL"></div><div class="pk" id="jP"></div></div>' +
    '<div id="jelPeta"><div id="jelMap"></div><div class="leg"><i style="background:#16A34A"></i>IRI &lt;4 <i style="background:#EAB308"></i>4–8 <i style="background:#F97316"></i>8–12 <i style="background:#DC2626"></i>≥12 <i style="background:#9CA3AF"></i>–</div></div>';
  document.body.appendChild(d);
  $('jX').onclick = function () { layar('menu'); }; $('jKam').onclick = function () { layar('kamera'); };
  JL.ikut = true; JL.putar = false; $('jIkut').onclick = function () { JL.ikut = !JL.ikut; this.style.background = JL.ikut ? '#2563EB' : ''; if (JL.ikut && S.kini) JM.setView([S.kini.lat, S.kini.lon]); }; $('jIkut').style.background = '#2563EB';
  $('jPutar').onclick = function () { JL.putar = !JL.putar; this.style.background = JL.putar ? '#2563EB' : ''; $('jelPeta').classList.toggle('putar', JL.putar); if (JL.putar) { JM.dragging.disable(); JL.ikut = true; } else { JM.dragging.enable(); $('jelMap').style.transform = ''; } setTimeout(function () { JM.invalidateSize(); }, 650); };
  if (typeof L === 'undefined') { $('jelMap').innerHTML = '<div style="color:#fff;padding:20px">Peta belum termuat (buka sekali saat ada sinyal agar tersimpan untuk offline).</div>'; }
  else { JM = L.map('jelMap', { zoomControl: false, preferCanvas: true }).setView([-9.9, 124.2], 9);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(JM);
    JM.on('dragstart', function () { JL.ikut = false; $('jIkut').style.background = ''; });
    gambarJelajah(); }
  mulaiGps(); kompasMulai(); wake(true); perbarui();
}
function gambarJelajah() { var I = S.idx, D = S.data, rend = L.canvas({ padding: 0.5 });
  I.seg.forEach(function (g) { L.polyline([g.la, g.lb], { renderer: rend, color: iriWarna(iri(g.id, g.sa)), weight: 5, opacity: .9 }).addTo(JM); });
  I.jbt.forEach(function (j) { L.circleMarker([j.lat, j.lon], { renderer: rend, radius: 5, color: '#1D4ED8', fillColor: '#60A5FA', fillOpacity: 1, weight: 2 }).addTo(JM).bindPopup('<b>' + esc(j.n) + '</b><br>STA ' + fmtSta(j.sta) + ' · P ' + (j.p || '?') + ' m · L ' + (j.lb || '?') + ' m' + (j.ba ? '<br>' + esc(j.ba) : '') + (j.th ? ' · ' + j.th : '')); });
  I.lsr.forEach(function (t) { L.circleMarker([t.lat, t.lon], { renderer: rend, radius: 5, color: '#7F1D1D', fillColor: { permanen: '#16A34A', semi: '#2563EB', sementara: '#EAB308', belum: '#DC2626' }[t.st] || '#9CA3AF', fillOpacity: 1, weight: 1.5 }).addTo(JM).bindPopup('<b>Longsoran STA ' + esc(t.sta || (t._sta != null ? fmtSta(t._sta) : '')) + '</b><br>' + esc(t.j || t.st || 'belum diisi')); });
  I.posko.forEach(function (p) { L.marker([p.lat, p.lon], { icon: L.divIcon({ html: '🏠', className: '', iconSize: [20, 20] }) }).addTo(JM).bindPopup('<b>Posko ' + esc(p.n) + '</b><br>STA ' + esc(p.sta || '') + ' · ' + esc(p.per || '')); });
  JL.pos = L.marker([0, 0], { icon: L.divIcon({ html: '<div class="posA"></div>', className: '', iconSize: [22, 26], iconAnchor: [11, 13] }), interactive: false, zIndexOffset: 1000 });
  JL.acc = L.circle([0, 0], { radius: 10, color: '#DC2626', weight: 1, fillOpacity: .08, interactive: false }); }
function jelPerbarui(o) { var p = S.pos; if (!$('jS')) return;
  $('jG').textContent = p ? 'GPS ±' + Math.round(p.acc) + ' m · ' + Math.round((p.spd || 0) * 3.6) + ' km/jam' : 'Menunggu GPS…';
  if (!o) return;
  if (JM && JL.pos) { var ll = [o.lat, o.lon]; if (!JM.hasLayer(JL.pos)) { JL.pos.addTo(JM); JL.acc.addTo(JM); JM.setView(ll, 16); } JL.pos.setLatLng(ll); JL.acc.setLatLng(ll).setRadius(o.acc || 10);
    var el = JL.pos.getElement && JL.pos.getElement(); if (el && el.firstChild) el.firstChild.style.transform = 'rotate(' + ((o.head || 0) - (JL.putar ? (o.head || 0) : 0)) + 'deg)';
    if (JL.ikut) JM.panTo(ll, { animate: true, duration: .5 }); if (JL.putar && o.head != null) $('jelMap').style.transform = 'rotate(' + (-o.head) + 'deg)'; }
  if (o.luar) { $('jS').textContent = 'STA –'; $('jR').innerHTML = '<span style="color:#FB923C">Di luar ruas PJN II' + (o.d != null ? ' · ' + (o.d > 1000 ? (o.d / 1000).toFixed(1) + ' km' : Math.round(o.d) + ' m') + ' dari as' : '') + '</span>'; ['jI', 'jB', 'jL', 'jP'].forEach(function (i) { $(i).textContent = ''; }); return; }
  $('jS').textContent = 'STA ' + fmtSta(o.sta); $('jR').textContent = o.rid + ' ' + o.ruas + (o.ppk ? ' · ' + o.ppk : '');
  $('jI').innerHTML = 'Jarak as ' + Math.round(o.d) + ' m' + (o.arah ? ' · ' + o.arah : '') + ' · Kondisi ' + (S.data.kond ? S.data.kond.per + ': ' : '') + '<b style="color:' + iriWarna(o.iri) + '">' + (o.iri != null ? 'IRI ' + o.iri.toFixed(1) + ' – ' + iriKelas(o.iri) : 'tanpa data') + '</b>' + (o.prog ? ' · ' + esc(o.prog) : '') + (o.prop ? ' · ' + esc(o.prop) : '');
  var jb = function (j, t) { return j ? t + ' ' + esc(j.n) + ' – ' + (Math.abs(j.sta - o.sta) >= 1000 ? (Math.abs(j.sta - o.sta) / 1000).toFixed(1) + ' km' : Math.round(Math.abs(j.sta - o.sta)) + ' m') + ' (STA ' + fmtSta(j.sta) + ')' : ''; };
  $('jB').innerHTML = o.diAtas ? '<b>DI ATAS JEMBATAN ' + esc(o.diAtas.n) + '</b> · P ' + (o.diAtas.p || '?') + ' m' : [jb(o.naik === false ? o.jTurun : o.jNaik, o.naik === false ? '▼ di depan:' : '▲ STA naik:'), jb(o.naik === false ? o.jNaik : o.jTurun, o.naik === false ? '▲ di belakang:' : '▼ STA turun:')].filter(String).join('<br>');
  $('jL').innerHTML = o.lsr.length ? '⛰ Longsoran ' + o.lsr.slice(0, 2).map(function (t) { return 'STA ' + fmtSta(t._sta) + ' (' + esc(t.j || t.st || 'belum diisi') + ', ' + Math.round(Math.abs(t._sta - o.sta)) + ' m)'; }).join(' · ') : '';
  $('jP').innerHTML = (o.paket.length ? '▦ ' + o.paket.slice(0, 2).map(function (k) { return '<b>' + esc(k.k) + '</b> ' + esc(k.n.slice(0, 40)) + (k.fis != null ? ' · fisik ' + (+k.fis).toFixed(1) + '%' : '') + (k.dev != null ? ' (dev ' + (k.dev > 0 ? '+' : '') + (+k.dev).toFixed(1) + '%)' : ''); }).join('<br>') : '') + (o.posko ? (o.paket.length ? '<br>' : '') + '🏠 Posko ' + esc(o.posko.n) : ''); }
function tutupJelajah() { var j = $('jel'); if (j) j.remove(); if (JM) { try { JM.remove(); } catch (e) { } JM = null; } }

/* ---------- mulai */
window.LP = { layar: layar };
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () { });
(function () {
  var h = location.hash.replace(/^#/, ''), q = {}; h.split('&').forEach(function (x) { var p = x.split('='); if (p[0]) q[p[0]] = decodeURIComponent(p[1] || ''); });
  if (q.t && /^[a-f0-9]{32,80}$/i.test(q.t)) simpanTok(q.t); AWAL = /^(kamera|jelajah)$/.test(q.m || '') ? q.m : null;
  if (h) history.replaceState(null, '', location.pathname);
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec/.test(API)) { app.innerHTML = '<div class="kartu msg err">Alamat SASANDO belum diisi di config.js.</div>'; return; }
  S.t = S.t || LS.getItem('lapTok') || ''; if (S.t) muatProfil(); else lMasuk();
})();
})();
