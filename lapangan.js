/* SASANDO Lapangan v4.70 – Kamera STA, Mode Jelajah, offline. Data dari SASANDO (Google Apps Script) setelah login; tidak ada data di GitHub.
   Izin kamera, lokasi & kompas hanya diminta saat Kamera atau Jelajah dibuka. */
(function () {
'use strict';
var API = window.SASANDO_URL || '', LS = window.localStorage, JENIS = ['Kontraktor', 'Konsultan supervisi', 'Konsultan perencana', 'Pemerintah daerah', 'Balai / BPJN', 'Satker / PPK', 'Lainnya'];
var S = { t: '', prof: null, data: null, idx: null, pos: null, head: null, kompas: null, watch: null, stream: null, wake: null, mode: 'menu', opsi: { letak: 'kiri', ukuran: 'sedang', sta: 'tepat', peta: true, jbt: true, arah: true, kirim: true }, antreN: 0 };
try { S.opsi = Object.assign(S.opsi, JSON.parse(LS.getItem('lapOpsi') || '{}')); } catch (e) { }
var $ = function (id) { return document.getElementById(id); }, app = $('app');
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function toast(m, ms) { var t = $('toast'); t.innerHTML = m; toastLetak();
  t.style.display = 'block'; clearTimeout(toast._t); toast._t = setTimeout(function () { t.style.display = 'none'; }, ms || 3000); }
/* v7.17 butir 10: letaknya dihitung ulang saat layar berganti atau panel Jelajah selesai diukur. Jelajah = di bawah panel; Kamera dan formulir = di bawah baris atas; layar lain = di bawah layar, supaya judul terbaca */
function toastLetak() { var t = $('toast'), jp = S.mode === 'jelajah' && $('jelPanel'); t.className = jp ? 'jel' : S.mode === 'kamera' || S.mode === 'jelajah' || $('fDlg') || $('pv') || $('tj') ? '' : 'bawah'; t.style.top = ''; if (jp) { var dk = $('jDekat'), bt = (dk && !dk.classList.contains('hide') ? dk : jp).getBoundingClientRect().bottom; if (bt > 0) t.style.top = Math.round(bt + 8) + 'px'; } }
function pad(n, w) { n = String(n); while (n.length < w) n = '0' + n; return n; }
function id3() { return '<div class="id3"><b>Sistem Analisis &amp; Sandingan Data Operasional</b><span>Satker Pelaksanaan Jalan Nasional</span><span>Wilayah II Provinsi NTT</span></div>'; }

/* v7.00 butir 57: satu keluarga ikon garis (sama gayanya dengan menu aplikasi utama) */
var IK = { kamera: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/>', jelajah: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>', atur: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', gambar: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 5-4 4 3 3-2 4 3"/>', jejak: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7"/>', pesan: '<path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z"/><path d="M9 10h7M9 14h4"/>', hp: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>', kunci: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', keluar: '<path d="M10 4H5v16h5"/><path d="M14 8l4 4-4 4M18 12H9"/>', segar: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 5v6h-6"/>', surat: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>', periksa: '<path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.500 7-10V6z"/><path d="m9 12 2 2 4-4"/>', tujuan: '<path d="M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>', lapis: '<path d="m12 4 9 5-9 5-9-5z"/><path d="m3 14 9 5 9-5"/>', cari: '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.500-4.500"/>', bagi: '<path d="M12 15V4M8 8l4-4 4 4"/><path d="M5 13v6h14v-6"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.01"/>', centang: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', wifi: '<path d="M2.5 9a14 14 0 0 1 19 0M5.8 12.5a9 9 0 0 1 12.4 0M9 16a4.5 4.5 0 0 1 6 0"/><circle cx="12" cy="19" r="1"/>', posisi: '<circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.500"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>', balik: '<path d="M4 9h13l-3-3M20 15H7l3 3"/>', putar: '<path d="M4 12a8 8 0 0 1 14-5l2 2"/><path d="M20 4v5h-5"/><rect x="8" y="11" width="8" height="8" rx="1.500"/>', utara: '<path d="M12 3 6 20l6-4 6 4z"/>', senter: '<path d="M7 3h10v4l-2 3v11H9V10L7 7z"/><path d="M12 13v2"/>', rekam: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.500" fill="currentColor"/>', selesai: '<circle cx="12" cy="12" r="8"/><rect x="9" y="9" width="6" height="6" rx="1" fill="currentColor"/>', hapus: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>', simpan: '<path d="M12 4v11M8 11l4 4 4-4"/><path d="M5 19h14"/>', kirim: '<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>', lampir: '<path d="m20 11-8.500 8.500a5 5 0 0 1-7-7L13 4a3.500 3.500 0 0 1 5 5l-8.500 8.500a2 2 0 0 1-3-3L14 7"/>', video: '<rect x="3" y="6" width="12" height="12" rx="2"/><path d="m15 11 6-3v8l-6-3z"/>', tutup: '<path d="M6 6l12 12M18 6 6 18"/>', kembali: '<path d="m15 5-7 7 7 7"/>', unduh: '<path d="M12 4v11M8 11l4 4 4-4"/><path d="M5 19h14"/>', lain: '<g fill="currentColor" stroke="none"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></g>', tampil: '<rect x="3" y="5" width="18" height="14" rx="5"/><circle cx="9" cy="12" r="2.6"/><path d="M14.500 10h3M14.500 14h3"/>', titik: '<path d="M12 21s-6.5-5.6-6.5-10.8A6.5 6.5 0 0 1 12 3.7a6.5 6.5 0 0 1 6.5 6.5C18.500 15.400 12 21 12 21z"/><path d="M12 7.500v5.500M9.250 10.250h5.500"/>', awas: '<path d="M12 4 2.500 20h19z"/><path d="M12 10v4M12 17v.01"/>', jembatan: '<path d="M3 17h18M5 17v-4a7 7 0 0 1 14 0v4M9 17v-6M15 17v-6"/>', longsor: '<path d="m3 19 6-11 4 6 2-3 6 8z"/>', posko: '<path d="M4 11 12 5l8 6v8H4z"/><path d="M10 19v-5h4v5"/>', paket: '<path d="M12 3 4 7v10l8 4 8-4V7z"/><path d="m4 7 8 4 8-4M12 11v10"/>' };
function ik(n, k) { return '<svg class="ik' + (k ? ' ' + k : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IK[n] || '') + '</svg>'; }
/* ================= v7.17: ikon lontar dan gerak. Tiap gerak berjalan satu kali, hanya transform dan opacity, dan mati bila Hemat gerak menyala (kelas html.hemat) */
var HEMAT_HP = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
function hemat() { var v = LS.getItem('lapHemat'); return v === '1' || (v !== '0' && HEMAT_HP.matches); }   /* pilihan di HP ini; belum dipilih = ikut setelan HP */
function hematTanda() { document.documentElement.classList.toggle('hemat', hemat()); }
hematTanda(); if (HEMAT_HP.addEventListener) HEMAT_HP.addEventListener('change', hematTanda);
/* butir 1: sepuluh ikon dua warna (garis mengikuti warna teks, bagian yang bergerak emas). a-xxx = gerak, --d = jeda */
var IL = (function () { var i, daun = '', wajik = '', kain = '', T = [[0, 1, 0, 1], [1, 0, 1, 0], [0, 1, 0, 1]], pt = function (x, y) { return '<path class="n" d="M' + x + ' ' + (y + 17) + 'v-12a5 5 0 0 1 10 0v12z"/><path class="e" d="M' + x + ' ' + (y + 6) + 'v-1a5 5 0 0 1 10 0v1z"/>'; };
  for (i = 0; i < 6; i++) daun += '<g transform="rotate(' + (i * 30 - 75) + ' 24 32)"><path class="e' + (i % 2 ? ' m' : '') + ' a-kipas" style="--r:' + (75 - i * 30) + 'deg" d="M24 32L21.6 23.2A9 9 0 0 1 26.4 23.2z"/></g>';
  for (i = 0; i < 4; i++) wajik += '<path class="e a-muncul" style="--d:' + (i * .1).toFixed(1) + 's" d="M' + (11 + i * 8.7).toFixed(1) + ' 31.7l3.8 3.8-3.8 3.8-3.8-3.8z"/>';
  T.forEach(function (B, r) { kain += '<g class="a-tenun" style="--d:' + (r * .16).toFixed(2) + 's"><rect class="n" x="7" y="' + (8 + r * 10) + '" width="34" height="10.3"/>' + B.map(function (k, c) { return '<path d="M' + (11.2 + c * 8.5).toFixed(1) + ' ' + (9.4 + r * 10) + 'l3.6 3.6-3.6 3.6-3.6-3.6z" fill="' + (k ? '#E8A317' : '#C4161C') + '" stroke="none"/>'; }).join('') + '</g>'; });
  return {
    kamera: '<path d="M9 15h7l3-5h10l3 5h7a4 4 0 0 1 4 4v17a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V19a4 4 0 0 1 4-4z"/>' + daun + '<circle cx="24" cy="28" r="10.5"/>',
    jelajah: '<circle cx="24" cy="24" r="19"/><path d="M24 5v4M24 39v4M5 24h4M39 24h4" stroke-width="2.4"/><g transform="rotate(35 24 24)"><g class="a-jarum"><path class="e" d="M24 10l6 14H18z"/><path class="n" d="M24 38l6-14H18z"/></g></g>',
    gambar: '<rect x="5" y="7" width="38" height="34" rx="4"/><path d="M9 28l9-9 7 7 5-5 9 8" stroke-width="2.8"/><circle class="e" cx="33" cy="15" r="2.8"/>' + wajik,
    jejak: '<path class="g a-dawai" d="M11 31C19 33 29 9 37 11"/>' + pt(5, 25) + pt(33, 5) + '<circle class="a-manik" cx="37" cy="11" r="3.4" fill="#fff" stroke-width="2.4"/>',
    cap: '<g class="a-cap"><path class="n" d="M18 8a6 6 0 0 1 12 0c0 5-3 6-3 11h-6c0-5-3-6-3-11z"/><rect class="n" x="10" y="19" width="28" height="8" rx="2.5"/></g><g class="g a-tampil" style="--d:.24s"><path d="M9 38h30" stroke-width="3.4"/><path d="M14 43h20" stroke-width="2.6"/></g>',
    gong: '<path d="M4 6h34" stroke-width="3.4"/><g class="a-ayun"><path d="M13 6l-2 10M29 6l2 10" stroke-width="2.4"/><circle cx="21" cy="27" r="14"/><circle class="e" cx="21" cy="27" r="5.5"/></g><path class="g a-riak" d="M40 18a15.5 15.5 0 0 1 0 18" stroke-width="2.6"/><path class="g a-riak" style="--d:.12s" d="M44 15a20 20 0 0 1 0 24" stroke-width="2.6"/>',
    tempayan: '<path class="e a-naik" d="M10.5 27h27c.6 3.300.2 6.3-.8 9-1.8 4.6-4.7 7-7.7 7H19c-3 0-6-2.4-7.7-7-1-2.7-1.4-5.7-.8-9z"/><path d="M17 14h14v3c8 4 9 12 6 19-2 5-5 7-8 7H19c-3 0-6-2-8-7-3-7-2-15 6-19z"/><path class="a-turun" d="M24 2v7m-4-3.5l4 4 4-4" stroke-width="2.8"/>',
    truk: '<g class="a-lewat"><rect class="e" x="3" y="12" width="25" height="21" rx="3"/><path d="M8 28l5-6 4 4 3-3 4 5" stroke="#fff" stroke-width="2.2"/><path class="n" d="M30 18h8l6 8v9H30z"/><path d="M33 21h4l3.5 5H33z" fill="#DCEBFA" stroke="none"/><path d="M3 35h40" stroke-width="2.6"/><circle class="n" cx="13" cy="37" r="4.8"/><circle cx="13" cy="37" r="1.8" fill="#fff" stroke="none"/><circle class="n" cx="36" cy="37" r="4.8"/><circle cx="36" cy="37" r="1.8" fill="#fff" stroke="none"/></g>',
    kain: kain + '<path class="g" d="M9 40v4M15 40v4M21 40v4M27 40v4M33 40v4M39 40v4" stroke-width="2.2"/>',
    pasak: [[12, 14, -10], [24, 34, 12], [36, 22, -10]].map(function (p, k) { return '<path d="M' + p[0] + ' 5v38" stroke-width="2.6"/><circle class="e a-pasak" style="--y:' + p[2] + 'px;--d:' + (k * .08).toFixed(2) + 's" cx="' + p[0] + '" cy="' + p[1] + '" r="5.6"/>'; }).join('') }; })();
/* bergerak sekali saat layarnya baru dibuka dan sekali saat ditekan; penyegaran layar yang sama tidak mengulangnya */
function ikL(n, k) { return '<svg class="il' + (k ? ' ' + k : '') + (Date.now() - (S._bukaT || 0) < 1500 ? ' main' : '') + '" viewBox="0 0 48 48" aria-hidden="true">' + IL[n] + '</svg>'; }
function ikMain(s) { if (!s || hemat()) return; s.classList.remove('main'); void s.getBoundingClientRect(); s.classList.add('main'); }
document.addEventListener('pointerdown', function (e) { var b = e.target && e.target.closest && e.target.closest('button,summary'); if (b) ikMain(b.querySelector('svg.il')); }, { passive: true });
/* butir 2: logo hidup dan gelombang dua lapis yang sama dengan layar muat aplikasi utama (pwa/index.html #muat); disamakan oleh _alat/uji_v717.js */
var LOGO_MUAT = '<svg class="sasMuatLogo" width="88" height="88" viewBox="0 0 240 240" role="img" aria-label="Logo SASANDO"><rect width="240" height="240" rx="52" fill="#1F3864"/><g transform="translate(0,-15)"><clipPath id="sasKLp"><rect width="240" height="200"/></clipPath><g clip-path="url(#sasKLp)"><circle class="sasBt" cx="120" cy="150" r="98" fill="#E3A72F"/><g class="sasDn" style="--r:67.2deg"><path class="sasDr" style="--n:0" d="M120 150L22 150A98 98 0 0 0 35.71 200L120 200z" fill="#E3A72F" opacity="0"/></g><g class="sasDn" style="--r:-67.2deg"><path class="sasDr" style="--n:7" d="M120 150L218 150A98 98 0 0 1 204.29 200L120 200z" fill="#E3A72F" opacity="0"/></g><g class="sasDn" style="--r:50.52deg"><path class="sasDr" style="--n:0" d="M120 150L22 150A98 98 0 0 1 29.22 113.08" fill="#E3A72F" opacity="0"/></g><g class="sasDn" style="--r:-50.52deg"><path class="sasDr" style="--n:7" d="M120 150L210.78 113.08A98 98 0 0 1 218 150" fill="#E3A72F" opacity="0"/></g><g class="sasDn" style="--r:36.38deg"><path class="sasDr" style="--n:1" d="M120 150L29.22 113.08A98 98 0 0 1 49.72 81.7" fill="#E3A72F" opacity="0"/></g><g class="sasDn" style="--r:-36.38deg"><path class="sasDr" style="--n:6" d="M120 150L190.28 81.7A98 98 0 0 1 210.78 113.08" fill="#E3A72F" opacity="0"/></g><g class="sasDn" style="--r:22.16deg"><path class="sasDr" style="--n:2" d="M120 150L49.72 81.7A98 98 0 0 1 81.03 60.08" fill="#E3A72F" opacity="0"/></g><g class="sasDn" style="--r:-22.16deg"><path class="sasDr" style="--n:5" d="M120 150L158.97 60.08A98 98 0 0 1 190.28 81.7" fill="#E3A72F" opacity="0"/></g><g class="sasDn" style="--r:7.5deg"><path class="sasDr" style="--n:3" d="M120 150L81.03 60.08A98 98 0 0 1 120 52" fill="#E3A72F" opacity="0"/></g><g class="sasDn" style="--r:-7.5deg"><path class="sasDr" style="--n:4" d="M120 150L120 52A98 98 0 0 1 158.97 60.08" fill="#E3A72F" opacity="0"/></g><g stroke="#B9801A" stroke-width="3"><g class="sasDn" style="--r:57.6deg"><line x1="120" y1="150" x2="22" y2="150"/></g><g class="sasDn" style="--r:43.44deg"><line x1="120" y1="150" x2="29" y2="113"/></g><g class="sasDn" style="--r:29.32deg"><line x1="120" y1="150" x2="49" y2="81"/></g><g class="sasDn" style="--r:15deg"><line x1="120" y1="150" x2="81" y2="60"/></g><g class="sasDn" style="--r:0deg"><line x1="120" y1="150" x2="120" y2="52"/></g><g class="sasDn" style="--r:-15deg"><line x1="120" y1="150" x2="159" y2="60"/></g><g class="sasDn" style="--r:-29.32deg"><line x1="120" y1="150" x2="191" y2="81"/></g><g class="sasDn" style="--r:-43.44deg"><line x1="120" y1="150" x2="211" y2="113"/></g><g class="sasDn" style="--r:-57.6deg"><line x1="120" y1="150" x2="218" y2="150"/></g></g></g><rect x="98" y="62" width="44" height="152" rx="18" fill="#F5E6C8"/><line x1="98" y1="112" x2="142" y2="112" stroke="#C9AE7C" stroke-width="3"/><line x1="98" y1="164" x2="142" y2="164" stroke="#C9AE7C" stroke-width="3"/><g fill="none"><path class="sasDw" style="--d:0" transform="translate(106 66)" d="M0 0 C 0 48, 0 96, 0 144" stroke="#8A6A33" stroke-width="1.6"/><path class="sasDw" style="--d:1" transform="translate(113 64) scale(1 1.02778)" d="M0 0 C 0 48, 0 96, 0 144" stroke="#8A6A33" stroke-width="1.6"/><path class="sasDw" style="--d:2" transform="translate(120 63) scale(1 1.04167)" d="M0 0 C 0 48, 0 96, 0 144" stroke="#8A6A33" stroke-width="1.6"/><path class="sasDw" style="--d:3" transform="translate(127 64) scale(1 1.02778)" d="M0 0 C 0 48, 0 96, 0 144" stroke="#8A6A33" stroke-width="1.6"/><path class="sasDw" style="--d:4" transform="translate(134 66)" d="M0 0 C 0 48, 0 96, 0 144" stroke="#8A6A33" stroke-width="1.6"/></g><path class="sasKv" pathLength="100" d="M30 206 C 96 206, 104 96, 212 84" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round"/><path class="sasKv" pathLength="100" d="M30 206 C 96 206, 104 96, 212 84" fill="none" stroke="#F2C14E" stroke-width="7" stroke-linecap="round"/><path class="sasLr" pathLength="100" d="M30 206 C 96 206, 104 96, 212 84" fill="none" stroke="#FFF6D6" stroke-width="4" stroke-linecap="round" opacity="0"/><circle class="sasTt" cx="212" cy="84" r="9" fill="#F2C14E" stroke="#fff" stroke-width="3"/></g></svg>', GEL_MUAT = '<div class="muatTrack" aria-hidden="true"><svg class="sasGelBg"><path d="M0 11 Q10 9 20 11 T40 11 T60 11 T80 11 T100 11 T120 11 T140 11 T160 11 T180 11 T200 11 T220 11 T240 11 T260 11 T280 11 T300 11 T320 11" fill="none" stroke="rgba(255,255,255,.26)" stroke-width="2" stroke-linecap="round"/></svg><i><svg class="sasGelSvg"><defs><linearGradient id="sasGxLp" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#14274A"/><stop offset="32%" stop-color="#2E75B6"/><stop offset="64%" stop-color="#5BA3E6"/><stop offset="100%" stop-color="#E8A317"/></linearGradient><mask id="sasGmLp"><g class="sasGelGrk"><path d="M0 11 Q10 0 20 11 T40 11 T60 11 T80 11 T100 11 T120 11 T140 11 T160 11 T180 11 T200 11 T220 11 T240 11 T260 11 T280 11 T300 11 T320 11 T340 11 T360 11 T380 11 T400 11" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/></g><g class="sasGelGrk2"><path d="M0 11 Q10 19 20 11 T40 11 T60 11 T80 11 T100 11 T120 11 T140 11 T160 11 T180 11 T200 11 T220 11 T240 11 T260 11 T280 11 T300 11 T320 11 T340 11 T360 11 T380 11 T400 11" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.5" stroke-linecap="round"/></g></mask></defs><rect width="100%" height="22" fill="url(#sasGxLp)" mask="url(#sasGmLp)"/></svg></i></div>';
/* butir 4: dawai GPS. Lebar getarnya = selisih GPS (penuh pada 25 m), warnanya = statusGps; hijau lurus dan diam. w '' = GPS belum dipakai */
function dawai(id) { return '<span class="dw" id="' + id + '"><svg viewBox="0 0 100 16" preserveAspectRatio="none" aria-hidden="true"><path d="M0 8Q12.5-7 25 8T50 8 75 8 100 8"/><path d="M0 8Q16.7-5 33.3 8T66.7 8 100 8"/></svg></span>'; }
function dawaiTulis(e, w, acc) { if (!e) return; var k = !w || w === 'hijau' ? 0 : acc == null ? 1 : Math.max(.2, Math.min(1, acc / 25)), kl = 'dw' + (w ? ' d-' + w : '') + (k ? ' getar' : ''); if (e.className !== kl) e.className = kl; k = Math.max(.02, k).toFixed(2); if (e._k !== k) { e._k = k; e.style.setProperty('--k', k); } }
function gpsMenu() { var b = $('mGps'); if (!b) return; var p = S.pos, g = p ? statusGps() : null; b.className = g ? g.w : 'abu'; b.querySelector('b').textContent = p ? '±' + Math.round(p.acc) + ' m' : 'GPS'; b.querySelector('b + span').textContent = p ? 'GPS' : 'mulai saat dipakai'; dawaiTulis($('mDw'), g ? g.w : '', p && p.acc); }
/* butir 3: rana lontar, cap STA, foto terbang, dan petikan dawai. Semuanya berjalan sesudah gambar diambil */
var RANA = '<svg class="rn" viewBox="0 0 74 74" aria-hidden="true"><clipPath id="rnK"><circle cx="37" cy="37" r="32.5"/></clipPath><g clip-path="url(#rnK)">' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return '<g transform="rotate(' + i * 45 + ' 37 37)"><path d="M37 38L18 -2H56z" fill="' + (i % 2 ? '#F2C14E' : '#E8A317') + '" stroke="#B9801A" stroke-width="1.2"/></g>'; }).join('') + '</g></svg><svg class="cin hide" id="kCin" viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="44"/><circle class="isi" cx="48" cy="48" r="44" pathLength="100" transform="rotate(-90 48 48)"/></svg>';
function ranaTutup() { var r = document.querySelector('#jepret .rn'); if (!r || hemat()) return; r.classList.remove('jep'); void r.getBoundingClientRect(); r.classList.add('jep'); }
var AC = null, PETIK = null;
function suaraSiap() { if (S.opsi.bunyi === false && S.opsi.bunyiGps === false || AC && AC.state === 'running') return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.resume) AC.resume().catch(function (e) { console.warn('suara', e); }); } catch (e) { console.warn('suara', e); } }
/* dua nada (Karplus-Strong), 0,45 detik, dihitung di HP: tanpa berkas suara */
function petikBuat(ac, nada) { var sr = ac.sampleRate, L = Math.floor(sr * .45), B = ac.createBuffer(1, L, sr), o = B.getChannelData(0); (nada || [[587.33, 0], [880, .055]]).forEach(function (z) { var N = Math.round(sr / z[0]), r = [], i, m = Math.floor(z[1] * sr), x = 7; for (i = 0; i < N; i++) { x = x * 16807 % 2147483647; r[i] = x / 1073741823.5 - 1; } for (i = 0; i + m < L; i++) { var k = i % N, v = r[k]; r[k] = .4975 * (r[k] + r[(k + 1) % N]); o[i + m] += v * .32 * Math.min(1, (L - m - i) / (sr * .05)); } }); return B; }
function petik() { if (S.opsi.bunyi === false || S.rec || S._siapRec) return; suaraSiap(); if (!AC) return; try { PETIK = PETIK || petikBuat(AC); var s = AC.createBufferSource(); s.buffer = PETIK; s.connect(AC.destination); s.start(); S._petik = (S._petik || 0) + 1; } catch (e) { console.warn('petik', e); } }
/* v7.18 butir 13: satu nada tinggi saat GPS menjadi hijau, beda dari dua nada saat memotret. Hijau harus bertahan 2 detik, paling cepat 20 detik sekali, dan diam saat merekam */
var NADA_HIJAU = null;
function gpsHijau(w) { var t = Date.now(); if (w !== 'hijau') { S._hjT = 0; S._hjSudah = 0; return; } if (!S._hjT) { S._hjT = t; setTimeout(function () { if (S.mode === 'kamera') tandaGps(); }, 2050); }
  if (S._hjSudah || t - S._hjT < 2000) return; S._hjSudah = 1; if (S._hjAkhir && t - S._hjAkhir < 20000) return; S._hjAkhir = t;
  var v = document.querySelector('#kDw svg'); if (v && !hemat()) { v.classList.remove('petik'); void v.getBoundingClientRect(); v.classList.add('petik'); }
  if (S.opsi.bunyiGps === false || S.rec || S._siapRec || !AC) return; try { NADA_HIJAU = NADA_HIJAU || petikBuat(AC, [[1174.66, 0]]); var b = AC.createBufferSource(); b.buffer = NADA_HIJAU; b.connect(AC.destination); b.start(); S._nadaHijau = (S._nadaHijau || 0) + 1; } catch (e) { console.warn('nada hijau', e); } }
function capBesar(sta, ruas, prog) { var k = $('kam'); if (!k) return; var c = $('kCapS'); if (c) c.remove(); c = document.createElement('div'); c.id = 'kCapS'; c.style.setProperty('--pt', k.classList.contains('r90') ? '90deg' : k.classList.contains('r270') ? '-90deg' : '0deg');
  c.innerHTML = '<div><b>' + esc(sta) + '</b><span>' + esc(pendek(ruas, 40)) + '</span>' + (prog !== '' && prog != null ? '<i>Progres ' + esc(prog) + '%</i>' : '') + '</div>'; k.appendChild(c); setTimeout(function () { c.remove(); }, 1050); }
/* foto kecil terbang ke kotak galeri; angkanya bertambah saat mendarat */
function terbang(gb) { var g = $('kamGal'), v = $('kOv'), tiba = function () { if (!$('kamGal')) return; if (gb) $('kamGal').style.backgroundImage = 'url(' + gb + ')'; kamAngka(); }; if (!g || !v || hemat() || !gb || !g.animate) return tiba();
  var a = v.getBoundingClientRect(), b = g.getBoundingClientRect(), i = document.createElement('img'), l = Math.min(a.width * .5, 190); i.className = 'terbang'; i.src = gb; i.alt = ''; i.style.cssText = 'left:' + (a.left + (a.width - l) / 2) + 'px;top:' + (a.top + a.height * .3) + 'px;width:' + l + 'px'; document.body.appendChild(i);
  var r = i.getBoundingClientRect(), dx = b.left + b.width / 2 - r.left - l / 2, dy = b.top + b.height / 2 - (r.top + (r.height || l) / 2);
  i.animate([{ transform: 'none', opacity: .95 }, { transform: 'translate(' + dx * .55 + 'px,' + (dy * .42) + 'px) scale(.55)', opacity: 1, offset: .5 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + (b.width / l).toFixed(3) + ')', opacity: .6 }], { duration: 450, easing: 'cubic-bezier(.45,.05,.6,1)' }).onfinish = function () { i.remove(); tiba(); }; }
function kamAngka() { kainHari(hariWitaK()).then(function (L) { var e = $('kN'); if (!e) return; e.textContent = L.length || ''; e.classList.toggle('hide', !L.length); $('kamGal').setAttribute('aria-label', L.length + ' foto hari ini. Buka foto terakhir atau antrean'); }); }
/* tombol kecil Batal kirim dan Hapus selama 10 detik sesudah tiap foto. SIMPAN[uid] = janji foto sudah masuk antrean HP */
var SIMPAN = {};
function kilat(uid, kirim) { var b = $('kKilat'); if (!b) return; clearTimeout(S._kilT); b.innerHTML = (kirim ? '<button type="button" id="kBt">Batal kirim</button>' : '') + '<button type="button" id="kHp">Hapus</button>'; b.classList.remove('hide');
  var tutup = function () { if ($('kKilat')) { $('kKilat').innerHTML = ''; $('kKilat').classList.add('hide'); } }; S._kilT = setTimeout(tutup, TUNDA_MS);
  if (kirim) $('kBt').onclick = function () { (SIMPAN[uid] || Promise.resolve()).then(function () { return antreAmbil(uid); }).then(function (a) { if (!a || a.st === 'mengirim') return toast('Foto sudah dikirim. Ketuk Hapus untuk menghapusnya dari SASANDO.', 4000); return antreUbah(uid, 'ditahan').then(function () { toast('Foto tidak dikirim, tersimpan di Antrean.', 2500); if ($('kBt')) $('kBt').remove(); }); }); };
  $('kHp').onclick = function () { clearTimeout(S._kilT); tanya('Hapus foto', 'Foto terakhir dihapus dari antrean dan dari SASANDO bila sudah terkirim. Salinan di galeri HP tidak terhapus.', 'Hapus', function () { fotoBuang(uid).then(function () { tutup(); toast('Foto dihapus', 2000); }).catch(function (e) { toast(esc(e.message), 5000); }); }); S._kilT = setTimeout(tutup, TUNDA_MS); }; }
function fotoBuang(uid) { return (SIMPAN[uid] || Promise.resolve()).then(function () { return antreAmbil(uid); }).then(function (a) { if (a && a.st !== 'mengirim') return antreHapus([uid]).then(function () { return kainHapus([uid]); });
  return kvGet('terkirim').then(function (T) { var t = (T || []).filter(function (y) { return y.uid === uid; })[0]; if (!t) throw new Error('Foto sedang dikirim. Coba lagi beberapa detik lagi.'); return hapusDiServer(t); }); }).then(function () { if (S._fotoAkhir && S._fotoAkhir.uid === uid) { S._fotoAkhir = null; if ($('kamGal')) $('kamGal').style.backgroundImage = ''; } kamAngka(); }); }
/* butir 5: jarak ke kelipatan STA berikutnya yang memang akan difoto (naik atau turun, yang sudah difoto dilewati) */
function ivlDepan(K) { var n = ivl(); if (!S.ivlOto || n < 25 || S.kamMode === 'video' || !K || K.sta == null) return null; if (statusGps().w === 'merah') return { t: 'Menunggu GPS', isi: 0 };
  var A = S._ivlA; if (!A || A.k !== K.kunci) A = S._ivlA = { k: K.kunci, s: K.sta, a: 0 }; var d = K.sta - A.s; if (Math.abs(d) >= 8) { A.a = d > 0 ? 1 : -1; A.s = K.sta; } if (!A.a) return { t: 'Mulai bergerak', isi: 0 };
  var m = (A.a > 0 ? Math.floor(K.sta / n) + 1 : Math.floor(K.sta / n)) * n, i = 0, sd = S._ivlSudah || {}; while (sd[K.kunci + ':' + m] && i++ < 60) m += A.a * n; if (m < 0) return { t: 'Ujung ruas', isi: 0 };
  var s = Math.abs(m - K.sta); return { t: 'Foto berikutnya ' + Math.round(s) + ' m', isi: Math.max(0, Math.min(1, 1 - s / n)), m: m }; }
function cincin(K) { var c = $('kCin'), j = $('kJar'); if (!c || !j) return; var d = ivlDepan(K); c.classList.toggle('hide', !d); j.classList.toggle('hide', !d); if (!d) return; c.lastChild.style.strokeDashoffset = (100 - d.isi * 100).toFixed(1); if (j.textContent !== d.t) j.textContent = d.t; }
/* butir 8: Kain hari ini. Satu catatan kecil per foto (kunci kain:tanggal:uid), ditulis saat memotret, tanpa gambar, disimpan 7 hari */
function hariWitaK(t) { return new Date((t == null ? Date.now() : +t) + 288e5).toISOString().slice(0, 10); }
function kainCatat(uid, m) { var t = Date.parse(m.waktu) || Date.now(); return kvSet('kain:' + hariWitaK(t) + ':' + uid, { u: uid, t: t, j: m.rid || m.ruas || '', r: m.ruas || '', s: staM(m.sta), p: m.prog == null ? '' : String(m.prog) }).catch(function (e) { console.warn('kain', e); }); }
function kainHari(tgl) { return idb('kv', 'readonly', function (s) { return s.getAll(IDBKeyRange.bound('kain:' + tgl + ':', 'kain:' + tgl + ':\uffff')); }).then(function (L) { return L || []; }).catch(function (e) { console.warn('kain', e); return []; }); }
function kainHapus(ids) { return idb('kv', 'readonly', function (s) { return s.getAllKeys(IDBKeyRange.bound('kain:', 'kain:\uffff')); }).then(function (K) { var H = {}; ids.forEach(function (i) { H[i] = 1; }); K = (K || []).filter(function (k) { return H[k.slice(16)]; }); if (K.length) return idb('kv', 'readwrite', function (s) { K.forEach(function (k) { s.delete(k); }); }); }).catch(function (e) { console.warn('kain', e); }); }
function kainRapikan() { return idb('kv', 'readwrite', function (s) { return s.delete(IDBKeyRange.bound('kain:', 'kain:' + hariWitaK(Date.now() - 7 * 864e5) + ':\uffff')); }).catch(function (e) { console.warn('kain', e); }); }
/* satu kotak = satu ruas dan 100 m; progres = yang terakhir diisi di segmen itu. Aturan sama dengan server (Lapangan.gs lapKainDari_) */
function kainRingkas(L) { var G = {}, U = [], luar = 0, J = {}; L.slice().sort(function (a, b) { return a.t - b.t; }).forEach(function (x) { if (x.s == null || !x.j) { luar++; return; } var h = Math.floor(x.s / 100), k = x.j + '|' + h; if (!G[k]) { G[k] = { j: x.j, r: x.r, h: h, p: '' }; U.push(G[k]); J[x.j] = J[x.j] || { r: x.r, n: 0 }; J[x.j].n++; } if (x.p !== '' && x.p != null) G[k].p = x.p; });
  return { U: U, foto: L.length, luar: luar, ruas: Object.keys(J).map(function (j) { return J[j]; }).sort(function (a, b) { return b.n - a.n; }) }; }
function kainWarna(p) { return p === '' ? '#2E75B6' : +p >= 100 ? '#16A34A' : +p > 0 ? '#E8A317' : '#DC2626'; }
function kainSvg(K, tgl, diam) { var U = K.U, kl = U.length > 200 ? 24 : U.length > 72 ? 16 : 12, sz = 331.2 / kl, y0 = 66, br = Math.max(1, Math.ceil(U.length / kl)), jd = Math.min(.055, 2.4 / Math.max(1, U.length)), b = '', T = function (x, y, t, s, w, c) { return '<text x="' + x + '" y="' + y + '" font-size="' + s + '" font-weight="' + w + '" fill="' + c + '">' + esc(t) + '</text>'; };
  U.forEach(function (q, i) { var r = Math.floor(i / kl), c = r % 2 ? kl - 1 - i % kl : i % kl; b += '<g transform="translate(' + (14.4 + (c + .5) * sz).toFixed(1) + ' ' + (y0 + (r + .5) * sz).toFixed(1) + ') scale(' + (sz / 27.6).toFixed(3) + ')"><g class="kt"' + (diam ? '' : ' style="animation-delay:' + (i * jd).toFixed(3) + 's"') + '><path d="M-13-13h26v26h-26z" fill="' + kainWarna(q.p) + '"/><path d="M0-9L9 0 0 9-9 0z" fill="#fff" fill-opacity=".26"/><path d="M0-4L4 0 0 4-4 0z" fill="' + ((i + r) % 2 ? '#14274A' : '#FFF3D0') + '"/></g></g>'; });
  var y = y0 + br * sz + 20, i, w = [['100%', '#16A34A'], ['berjalan', '#E8A317'], ['0%', '#DC2626'], ['tanpa progres', '#2E75B6']], X = [16, 76, 160, 208]; for (i = 0; i < 18; i++) b += '<path d="M' + (10 + i * 20) + ' ' + (y - 7) + 'l8 7-8 7-8-7z" fill="' + (i % 2 ? '#E8A317' : '#C4161C') + '"/>';
  w.forEach(function (z, k) { b += '<rect x="' + X[k] + '" y="' + (y + 19) + '" width="12" height="12" rx="2" fill="' + z[1] + '"/>' + T(X[k] + 17, y + 30, z[0], 13, 400, '#fff'); }); y += 50;
  K.ruas.slice(0, 4).forEach(function (r) { b += T(16, y + 4, pendek(r.r, 34), 13, 400, '#C9D5E6') + '<text x="344" y="' + (y + 4) + '" text-anchor="end" font-size="13" font-weight="700" fill="#fff">' + kmL(r.n / 10) + ' km</text>'; y += 20; }); if (K.ruas.length > 4) { b += T(16, y + 4, 'dan ' + (K.ruas.length - 4) + ' ruas lain', 13, 400, '#C9D5E6'); y += 20; }
  y += 8; return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 ' + (y + 18).toFixed(0) + '" width="360" height="' + (y + 18).toFixed(0) + '" font-family="Arial,Helvetica,sans-serif" role="img" aria-label="' + kmL(U.length / 10) + ' km jalan diperiksa"><rect width="360" height="' + (y + 18).toFixed(0) + '" fill="#14274A"/>' + T(16, 28, tglPanjang(tgl), 14, 400, '#C9D5E6') + T(16, 53, kmL(U.length / 10) + ' km jalan diperiksa', 22, 700, '#fff') + b + T(16, y + 4, 'SASANDO · Satker PJN Wilayah II NTT', 12, 400, '#94A3B8') + '</svg>'; }
function tglPanjang(k) { return new Date(k + 'T12:00:00+08:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Makassar' }); }
function lKain(tgl) { var ini = hariWitaK(); tgl = tgl || ini; Promise.all([kainHari(tgl), antreDaftar()]).then(function (r) { if (S.mode !== 'kain') return; var K = kainRingkas(r[0]), blm = r[1].filter(function (x) { return x.jenis !== 'video' && hariWitaK(Date.parse(x.meta && x.meta.waktu) || x.t) === tgl; }).length, geser = function (n) { return hariWitaK(Date.parse(tgl + 'T12:00:00+08:00') + n * 864e5); }, awal = hariWitaK(Date.now() - 6 * 864e5);
  app.innerHTML = '<div class="kartu"><h2>' + ikL('kain') + (tgl === ini ? ' Kain hari ini' : ' Kain ' + tglPanjang(tgl).replace(/^\S+ | \d{4}$/g, '')) + '</h2><div class="note">Satu kotak = 100 m jalan yang Anda foto. Memotret titik yang sama lagi tidak menambah kotak.</div><div class="plBar"><button class="btn o" id="knS"' + (tgl <= awal ? ' disabled' : '') + '>‹ ' + (tgl === ini ? 'Kemarin' : 'Sebelumnya') + '</button><button class="btn o" id="knB"' + (tgl >= ini ? ' disabled' : '') + '>Berikutnya ›</button></div>' +
    (K.U.length ? '<div class="knG">' + kainSvg(K, tgl) + '</div>' : kosong('kain', tgl === ini ? 'Belum ada jalan yang difoto hari ini.' : 'Tidak ada foto di jalan pada ' + tglPanjang(tgl) + '.', tgl === ini ? 'Buka Kamera' : '')) +
    '<div class="note" id="knK">' + K.foto + ' foto' + (K.luar ? ', ' + K.luar + ' di luar ruas dan tidak masuk kain' : '') + (blm ? ', ' + blm + ' belum terkirim' : '') + '.</div>' + (K.U.length ? '<button class="btn lebar" id="knG">' + ik('bagi') + ' Bagikan gambar</button>' : '') + '<div class="note" style="margin-top:12px">Admin juga bisa melihat kain ini, dari foto yang sudah terkirim. Pengguna lain tidak bisa.</div></div>';
  $('knS').onclick = function () { S._bukaT = 0; lKain(geser(-1)); }; $('knB').onclick = function () { S._bukaT = 0; lKain(geser(1)); }; if ($('ksA')) $('ksA').onclick = function () { izinSensor(); layar('kamera'); };
  if ($('knG')) $('knG').onclick = function () { kainPng(K, tgl).then(function (b) { bagikan(b, 'SASANDO_kain_' + tgl + '.png', 'image/png'); }).catch(function (e) { toast('Gambar tidak bisa dibuat: ' + esc(e && e.message || e), 4000); }); }; }); }
function kainPng(K, tgl) { return new Promise(function (ok, no) { var s = kainSvg(K, tgl, true), im = new Image(); im.onload = function () { var c = document.createElement('canvas'); c.width = 1080; c.height = Math.round(1080 * im.height / im.width); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); c.toBlob(function (b) { if (b) ok(b); else no(new Error('kanvas kosong')); }, 'image/png'); }; im.onerror = function () { no(new Error('SVG tidak terbaca')); }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); }); }
/* butir 9: halaman kosong = gambar, satu kalimat, satu ajakan */
function kosong(g, teks, ajak) { return '<div class="ksg"><span>' + ikL(g) + '</span><b>' + teks + '</b>' + (ajak ? '<button class="btn" id="ksA">' + ajak + '</button>' : '') + '</div>'; }
var TRK = '<rect x="-36" y="-22" width="24" height="17" rx="2" fill="#E8A317"/><path d="M-32-9l5-6 4 4 3-3 4 5" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M-10-5v-10h7l4 6v4z" fill="#1F3864"/><path d="M-8-13h4l2.6 4H-8z" fill="#DCEBFA"/><circle cx="-29" cy="-4" r="4" fill="#1E293B"/><circle cx="-5" cy="-4" r="4" fill="#1E293B"/>';
/* putar ulang perjalanan 6 detik: truk menyusuri jejak, titik yang dilewati dan foto muncul saat truk sampai di sana */
function putarUlang(T, w) { var J = T.jejak || [], P = J.map(function (p) { return xy(p[0], p[1]); }); if (P.length < 2) { w.innerHTML = '<div class="note">Jejaknya terlalu pendek untuk diputar.</div>'; return; }
  var X = P.map(function (p) { return p[0]; }), Y = P.map(function (p) { return p[1]; }), x0 = Math.min.apply(null, X), x1 = Math.max.apply(null, X), y0 = Math.min.apply(null, Y), y1 = Math.max.apply(null, Y), sk = Math.min(300 / Math.max(1, x1 - x0), 130 / Math.max(1, y1 - y0)), ox = (360 - (x1 - x0) * sk) / 2, oy = 62 + (150 - (y1 - y0) * sk) / 2;
  var Q = P.map(function (p) { return [ox + (p[0] - x0) * sk, oy + (y1 - p[1]) * sk]; }), C = [0], i; for (i = 1; i < P.length; i++) C.push(C[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); var tot = C[C.length - 1] || 1;
  var di = function (d) { for (var k = 1; k < C.length; k++) if (C[k] >= d) { var u = (d - C[k - 1]) / ((C[k] - C[k - 1]) || 1); return [Q[k - 1][0] + (Q[k][0] - Q[k - 1][0]) * u, Q[k - 1][1] + (Q[k][1] - Q[k - 1][1]) * u]; } return Q[Q.length - 1]; };
  var pada = function (t) { for (var k = 1; k < J.length; k++) if (J[k][2] >= t) { var u = Math.max(0, Math.min(1, (t - J[k - 1][2]) / ((J[k][2] - J[k - 1][2]) || 1))); return C[k - 1] + (C[k] - C[k - 1]) * u; } return tot; };
  var km = T.km != null ? T.km : tot / 1000, DT = 6000, diam = hemat(), g = '', NS = 60, garis = 'M' + Q.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L');
  for (i = 0; i < NS; i++) { var a = di(tot * i / NS), b = di(tot * (i + 1) / NS); g += '<path class="pt" style="animation-delay:' + Math.round((i + .5) / NS * DT) + 'ms" d="M' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + 'L' + b[0].toFixed(1) + ' ' + b[1].toFixed(1) + '"/>'; }
  var TT = T.lewat.map(function (l) { return { k: l.k === 'l' || /^Longsoran/.test(l.n) ? 'l' : 'j', d: pada(l.t) }; }).concat(T.foto.map(function (f) { return { k: 'f', d: pada(f.t) }; })).sort(function (a, b) { return a.d - b.d; }), GB = { j: ['#1D4ED8', '<path d="M-8 4h16M-6 4v-2a6 6 0 0 1 12 0v2" fill="none" stroke="#fff" stroke-width="2"/>'], l: ['#DC2626', '<path d="M-8 6l5-10 3 5 2-3 6 8z" fill="#fff"/>'], f: ['#E8A317', '<path d="M-7-3h3l1.5-2.5h5L4-3h3v8H-7z" fill="none" stroke="#fff" stroke-width="1.8"/>'] };
  var ttk = TT.map(function (z) { var p = di(z.d); return '<g transform="translate(' + p[0].toFixed(1) + ' ' + (p[1] - 20).toFixed(1) + ') scale(.72)"><g class="tt" style="animation-delay:' + Math.round(z.d / tot * DT) + 'ms"><circle r="14" fill="' + GB[z.k][0] + '" stroke="#fff" stroke-width="2.5"/>' + GB[z.k][1] + '</g></g>'; }).join('');
  w.innerHTML = '<div class="puG"><svg viewBox="0 0 360 236" role="img" aria-label="Putar ulang perjalanan"><path d="' + garis + '" fill="none" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>' + g + ttk + '<g class="puT"><g transform="translate(14 2)">' + TRK + '</g></g></svg><b class="puK"></b><span class="puR"></span></div>';
  var tk = w.querySelector('.puT'), kE = w.querySelector('.puK'), rE = w.querySelector('.puR'), tulis = function (u) { var d = u * tot + 1, n = function (k) { return TT.filter(function (z) { return z.k === k && z.d <= d; }).length; }; kE.textContent = kmL(km * u) + ' km'; rE.textContent = [n('f') + ' foto', n('j') + ' jembatan', n('l') + ' longsoran'].join(' · '); }, letak = function (u) { var p = di(tot * u); return 'translate(' + p[0].toFixed(1) + 'px,' + p[1].toFixed(1) + 'px)'; };
  clearInterval(S._puT); tk.style.transform = letak(1); if (diam || !tk.animate) return tulis(1); var F = []; for (i = 0; i <= 60; i++) F.push({ transform: letak(i / 60) }); tk.animate(F, { duration: DT }); var t0 = Date.now(); tulis(0); S._puT = setInterval(function () { var u = Math.min(1, (Date.now() - t0) / DT); if (!document.body.contains(kE)) return clearInterval(S._puT); tulis(u); if (u >= 1) clearInterval(S._puT); }, 100); }
/* butir 7: konvoi truk di Antrean. KV.ok = terkirim dalam sesi ini; yang menunggu dan gagal selalu dibaca dari antrean yang sama dengan daftarnya */
var KV = { ok: 0, L: [], sel: 0 };
function konvoi(L) { KV.L = L; return '<div id="konvoi"' + (L.length || KV.ok ? '' : ' class="hide"') + '><b id="kvJ"></b><span id="kvS"></span><svg viewBox="0 -14 360 116" aria-hidden="true"><path d="M0 72h360v26H0z" fill="#3B4656"/><path d="M4 85h352" stroke="#fff" stroke-width="2" stroke-dasharray="14 11"/><g id="kvT"></g><g id="kvG"></g><g id="kvD"></g><path d="M292 8h68v64h-68z" fill="#fff" stroke="#1F3864" stroke-width="3"/><path d="M283 10L326-12 369 10z" fill="#1F3864"/><path d="M318 44h16v28h-16z" fill="#E8A317"/><path d="M300 20h12v12h-12zM340 20h12v12h-12z" fill="#C9D5E6"/></svg><div id="kvN"></div></div>'; }
function konvoiTulis() { var k = $('konvoi'), G = $('kvT'); if (!k || !G) return; var L = KV.L, J = L.filter(function (x) { return x.st !== 'ditahan' && x.st !== 'gagal'; }).sort(function (a, b) { return a.t - b.t; }), F = L.filter(function (x) { return x.st === 'gagal'; }), H = L.length - J.length - F.length, tot = KV.ok + J.length + F.length, bes = tot > 12, uk = bes ? tot / 10 : 1, n = bes ? Math.min(10, Math.ceil(J.length / uk)) : J.length, jr = Math.min(46, 286 / Math.max(1, n)), sk = Math.max(.52, Math.min(1.15, jr / 40));
  k.classList.toggle('hide', !tot && !H); $('kvJ').textContent = KV.ok || J.length || F.length ? KV.ok + ' dari ' + tot + ' foto terkirim' : H + ' foto ditahan di HP';
  $('kvS').textContent = [KIRIM && J.length ? 'Biarkan aplikasi terbuka' : J.length ? (!navigator.onLine ? 'Menunggu sinyal' : S.kunciT && S.kunciT === S.t ? 'Menunggu email ditautkan' : bolehKirim(J[0]) ? 'Segera dikirim' : 'Menunggu WiFi') : F.length ? F.length + ' foto tetap aman di HP' : KV.ok ? 'Semua sudah sampai di SASANDO' : '', bes && J.length ? '1 truk = ' + Math.round(uk) + ' foto' : '', H && tot ? H + ' ditahan di HP' : ''].filter(Boolean).join(' · ');
  var id = []; for (var i = 0; i < n; i++) id.push(bes ? 'g' + (10 - n + i) : J[i].uid);
  [].forEach.call(G.children, function (g) { if (id.indexOf(g.getAttribute('data-u')) < 0 && !g.classList.contains('masuk')) { g.classList.add('masuk'); g.style.transform = 'translate(330px,76px) scale(' + sk + ')'; setTimeout(function () { g.remove(); }, hemat() ? 0 : 560); } });
  id.forEach(function (u, i) { var g = [].filter.call(G.children, function (x) { return x.getAttribute('data-u') === u; })[0], tr = 'translate(' + (282 - i * jr).toFixed(1) + 'px,78px) scale(' + sk.toFixed(2) + ')'; if (!g) { g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('data-u', u); g.innerHTML = TRK; g.style.transform = tr; G.appendChild(g); } else g.style.transform = tr; });
  $('kvG').innerHTML = F.length ? '<g transform="translate(48 124) scale(1.05)" opacity=".75"><g style="filter:grayscale(1)">' + TRK + '</g></g>' : ''; $('kvN').textContent = F.length ? F.length + ' menepi: ' + (F[0].alasan || 'ditolak') + (F.length > 1 ? ', dan ' + (F.length - 1) + ' lainnya' : '') : ''; k.setAttribute('data-n', [KV.ok, J.length, F.length, H].join(',')); 
  k.querySelector('svg').setAttribute('viewBox', '0 -14 360 ' + (F.length ? 142 : 116));
  if (!J.length && KV.ok) { if (!KV.sel) KV.sel = Date.now(); if (!k.querySelector('.kvGong')) $('kvD').innerHTML = '<svg class="il kvGong' + (Date.now() - KV.sel < 1200 ? ' main' : '') + '" x="140" y="8" width="58" height="58" viewBox="0 0 48 48">' + IL.gong + '</svg>'; } }
/* satu foto terkirim: hilang dari daftar dan truknya masuk kantor, tanpa menggambar ulang layar */
function antreLepas(uid) { KV.ok++; KV.L = KV.L.filter(function (x) { return x.uid !== uid; }); if (S.mode !== 'antre' || PL.on) return; var f = app.querySelector('figure[data-u="' + uid + '"]'); if (f) { var g = f.parentNode, h = g.previousElementSibling, n = h && h.querySelector('.plN'); f.remove(); if (n) n.textContent = Math.max(0, +n.textContent - 1); if (!g.children.length) { g.remove(); if (h) h.remove(); } } if ($('aN')) $('aN').textContent = KV.L.length; konvoiTulis(); }
/* butir 6: STA bergulir seperti odometer, patok kilometer, dan batu longsoran */
function staJel(t) { S._staJ = t; if (staJel._t) return; staJel._t = setTimeout(function () { staJel._t = 0; var e = $('jS'), l = e && e.textContent, b = S._staJ; if (!e || l === b) return; if (hemat() || l.length !== b.length || !/^STA \d/.test(l) || !/^STA \d/.test(b)) { e.textContent = b; return; } var naik = staM(b) >= staM(l);
  e.innerHTML = b.split('').map(function (c, i) { return c !== l[i] && /\d/.test(c) && /\d/.test(l[i]) ? '<span class="od ' + (naik ? 'nk' : 'tr') + '" data-l="' + l[i] + '"><span>' + c + '</span></span>' : c === ' ' ? ' ' : '<span>' + c + '</span>'; }).join(''); }, 0); }
function patokData(o) { var K = lokasi(o); if (!K.kunci || K.sta == null) return null; if (JL.ptk && JL.ptk.k === K.kunci) return JL.ptk; var L = [], i; if (K.jenis === 'ijd') { var u = S.idx.ijd[o.ijd.k], P = dekode(u.g || ''), s = u.s || []; for (i = 1; i < P.length && i < s.length; i++) for (var m = Math.ceil(Math.min(s[i - 1], s[i]) / 1000) * 1000; m <= Math.max(s[i - 1], s[i]); m += 1000) { var q = (m - s[i - 1]) / ((s[i] - s[i - 1]) || 1); L.push([m / 1000, P[i - 1][0] + (P[i][0] - P[i - 1][0]) * q, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * q]); } }
  else { var x = S.data.sta && S.data.sta[K.rid]; if (x && x.s && x.g) { var Q = x._q = x._q || dekode(x.g); x.s.forEach(function (h, i) { if (h % 10 === 0 && Q[i]) L.push([h / 10, Q[i][0], Q[i][1]]); }); } }
  if (JL.ptk && JL.lgPtk) JL.lgPtk.clearLayers(); return JL.ptk = { k: K.kunci, L: L, M: {} }; }
function patokTulis(o) { if (!JM || !JL.lgPtk) return; var K = lokasi(o), D = JM.getZoom() >= 14 ? patokData(o) : null; if (!D) { JL.lgPtk.clearLayers(); if (JL.ptk) JL.ptk.M = {}; return; }
  D.L.forEach(function (p) { var d = Math.abs(p[0] * 1000 - K.sta), m = D.M[p[0]]; if (d > 1500) { if (m) { JL.lgPtk.removeLayer(m); delete D.M[p[0]]; } return; } if (!m) m = D.M[p[0]] = L.marker([p[1], p[2]], { interactive: false, icon: L.divIcon({ className: 'ikW', iconSize: [18, 18], iconAnchor: [-13, 26], html: '<span class="ikIn"><span class="ptk"><svg viewBox="0 0 24 28" aria-hidden="true"><path d="M3 27V11a9 9 0 0 1 18 0v16z" fill="#fff" stroke="#1F3864" stroke-width="1.8"/><path d="M3 12v-1a9 9 0 0 1 18 0v1z" fill="#E8A317"/><text x="12" y="23.5">' + p[0] + '</text></svg></span></span>' }) }).addTo(JL.lgPtk);
    var e = m.getElement(), z = e && e.querySelector('.ptk'); if (z) z.classList.toggle('lewat', d <= 120); }); }
function batuJatuh(id) { var p = (JL.pt || []).filter(function (x) { return x.id === id; })[0], e = p && p.m && p.ada && p.m.getElement(), w = e && e.querySelector('.ikIn'); if (!w || hemat()) return; [].forEach.call(w.querySelectorAll('.bt'), function (b) { b.remove(); }); for (var i = 0; i < 4; i++) { var b = document.createElement('i'); b.className = 'bt'; b.style.cssText = '--x:' + (10 + i * 5) + 'px;animation-delay:' + i * .12 + 's'; w.appendChild(b); setTimeout(function (b) { b.remove(); }, 1300, b); } }
var IKLS = '<svg class="il ilP" viewBox="0 0 24 24" aria-hidden="true"><path class="n" d="M2.5 21V4l5 2.5 1 5 3.5 3 1 3.5 8.5 3z"/><circle class="n a-batu" cx="15" cy="13.5" r="2.6"/><circle class="n a-batu" style="--d:.12s" cx="20" cy="16.8" r="1.9"/><circle class="n a-batu" style="--d:.06s" cx="13" cy="7" r="1.6"/></svg>';

/* ---------- penyimpanan lokal (IndexedDB) */
var DB = null;
function db() { return DB ? Promise.resolve(DB) : new Promise(function (ok, no) { var r = indexedDB.open('sasandoLap', 1); r.onupgradeneeded = function () { r.result.createObjectStore('kv'); r.result.createObjectStore('antre', { keyPath: 'uid' }); }; r.onsuccess = function () { DB = r.result; ok(DB); }; r.onerror = function () { no(r.error); }; }); }
function idb(store, mode, fn) { return db().then(function (d) { return new Promise(function (ok, no) { var tx = d.transaction(store, mode), st = tx.objectStore(store), q = fn(st); tx.oncomplete = function () { ok(q && q.result); }; tx.onerror = function () { no(tx.error); }; }); }); }
function kvGet(k) { return idb('kv', 'readonly', function (s) { return s.get(k); }); }
function kvSet(k, v) { return idb('kv', 'readwrite', function (s) { return s.put(v, k); }); }

/* ---------- API */
function api(q) { var u = API + (API.indexOf('?') < 0 ? '?' : '&') + Object.keys(q).map(function (k) { return k + '=' + encodeURIComponent(q[k]); }).join('&');
  return fetch(u, { redirect: 'follow' }).then(function (r) { return r.json(); }).then(function (o) { if (o.err) throw new Error(o.err); return o; }); }
function apiPost(o) { return fetch(API, { method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(o) }).then(function (r) { return r.json(); }).then(function (x) { if (x.err) { var e = new Error(x.err); e.srv = 1; throw e; } return x; }); }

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

/* v7.04 butir 32: arah berjalan menurut STA. Dibaca dari perubahan STA (banyak HP tidak mengirim arah GPS), cadangannya arah GPS saat bergerak. true = STA naik, false = STA turun, null = belum diketahui */
function arahSta(o) { if (!o || !o.rid || o.sta == null || !o.dekat) { S._gerak = null; return null; }
  var G = S._gerak, kini = Date.now(); if (!G || G.rid !== o.rid || Math.abs(o.sta - G.sta) > 2000) G = S._gerak = { rid: o.rid, sta: o.sta, t: kini, naik: null };
  var d = o.sta - G.sta; if (Math.abs(d) >= Math.max(12, Math.min(30, o.acc || 0))) { G.naik = d > 0; G.sta = o.sta; G.t = kini; }
  if (G.naik != null && kini - G.t < 120000) return G.naik; return o.spd > 2 && o.sumberArah === 'GPS' ? o.naik : null; }
/* jarak peringatan = 20 detik perjalanan, paling dekat 200 m dan paling jauh 500 m */
function jarakSiaga(o) { return Math.max(200, Math.min(500, (o && o.spd || 0) * 20)); }
function jbtDepan(o, jarak) { var A = []; if (o.jNaik && o.gerak !== false) A.push(o.jNaik); if (o.jTurun && o.gerak !== true) A.push(o.jTurun); return A.filter(function (j) { return Math.abs(j.sta - o.sta) <= jarak; }).sort(function (a, b) { return Math.abs(a.sta - o.sta) - Math.abs(b.sta - o.sta); })[0] || null; }
function lsrDepan(o, jarak) { return (o.lsr || []).filter(function (t) { var d = t._sta - o.sta; return Math.abs(d) <= jarak && (Math.abs(d) <= 30 || o.gerak == null || (o.gerak ? d > 0 : d < 0)); })[0] || null; }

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
  o.arah = o.dekat ? arahTeks(h, pr.arah) : ''; o.naik = o.arah === 'Normal' ? true : o.arah === 'Opposite' ? false : null; o.gerak = arahSta(o);
  o.lsr = []; o.paket = []; o.diAtas = null; o.jNaik = null; o.jTurun = null;
  o.posko = S.idx.posko.filter(function (t) { var a = xy(t.lat, t.lon), b = xy(p.lat, p.lon); return Math.hypot(a[0] - b[0], a[1] - b[1]) <= 3000; })[0] || null;
  var pj = S.idx.ijdSeg && S.idx.ijdSeg.length ? proyeksi({ seg: S.idx.ijdSeg }, p.lat, p.lon) : null; if (pj && pj.d > 60) { var uj = S.idx.ijd[pj.seg.ijd]; o.ijdJauh = { sub: uj.sub, d: pj.d }; }   /* v6.63: untuk pesan alasan */
  if (pj && pj.d <= 60) { var u = S.idx.ijd[pj.seg.ijd]; o.ijd = { k: pj.seg.ijd, n: u.n, sub: u.sub, kab: u.kab, sta: pj.sta, d: pj.d, perk: u.perk, pk: u.pk || [], ppk: u.ppk || '', len: u.len, arah: arahTeks(h, (pj.arah + (pj.seg.sb < pj.seg.sa ? 180 : 0)) % 360) }; }   /* v4.76 J14 */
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
function persenL(v) { return (+v).toFixed(1).replace('.', ',').replace('-', '−') + '%'; }   /* v7.00 butir 77 */
/* v7.00 butir 71: satu titik longsoran = satu tulisan STA di label, pita, rute, dan pencarian. STA ruas (dipakai kamera) lebih dulu, STA catatan di belakangnya bila berbeda > 100 m */
function staM(t) { var m = String(t || '').match(/(\d+)\s*\+\s*(\d+)/); return m ? +m[1] * 1000 + +m[2] : null; }
function lsrSta(t) { var c = staM(t.sta); if (t._sta == null) return 'STA ' + (t.sta || '–'); return 'STA ' + fmtSta(t._sta) + (c != null && Math.abs(c - t._sta) > 100 ? ' (catatan ' + t.sta + ')' : ''); }
function pendek(t, n) { t = String(t || ''); return t.length > n ? t.slice(0, n - 1).trim() + '…' : t; }
/* v6.31: jarak dari as hanya ditulis bila > 15 m */
function jarakAs(d) { return d > 15 ? ' · ' + jarakTeks(d) + ' dari as' : ''; }
/* baris status lokasi untuk layar & cap */
/* v7.04 butir 30, 33, 35: SATU keputusan lokasi untuk cap, data yang dikirim, nama berkas, EXIF, paket, dan jepret otomatis.
   jenis: ijd (jalur IJD <= 60 m dan lebih dekat) | nasional (<= 50 m) | dekat (sampai 500 m dari jalan nasional, tanpa STA) | luar (lebih jauh: tanpa ruas dan tanpa paket) */
var LUAR_M = 500;
function lokasi(o) { var K = { jenis: '', rid: '', ruas: '', sta: null, staT: '', kunci: '', pk: [], ppk: '', arah: '', jarak: null, ket: '' }; if (!o || !o.lat) return K;
  var ppkPaket = function (k) { var p = (S.data && S.data.paket || []).filter(function (x) { return x.k === k; })[0]; return p ? p.ppk || '' : ''; };
  if (o.ijd && (!o.dekat || o.ijd.d + 5 < (o.d == null ? 1e9 : o.d))) { K.jenis = 'ijd'; K.ruas = 'IJD ' + o.ijd.sub; K.sta = o.ijd.sta; K.kunci = 'IJD:' + o.ijd.k; K.pk = o.ijd.pk || []; K.ppk = o.ijd.ppk || ppkPaket(K.pk[0]); K.arah = o.ijd.arah || ''; K.jarak = o.ijd.d; }
  else if (o.rid && (o.dekat || o.d <= LUAR_M)) { K.jenis = o.dekat ? 'nasional' : 'dekat'; K.rid = o.rid; K.ruas = o.ruas || ''; K.kunci = o.rid; K.jarak = o.d; K.arah = o.arah || ''; K.ppk = o.w2 ? o.ppk || '' : ''; K.pk = (o.paket || []).map(function (p) { return p.k; }); if (o.dekat && o.staAda) K.sta = o.sta; }
  else { K.jenis = 'luar'; K.ruas = 'Di luar ruas'; K.jarak = o.d; if (o.rid) K.ket = 'terdekat ' + o.rid + ' ' + pendek(o.ruas, 40) + ', ' + jarakTeks(o.d); }
  K.staT = K.sta == null ? '' : fmtSta(K.sta, staMode()); return K; }
function lokasiTeks(o) { if (!o || !o.lat) return { sta: 'STA –', ruas: 'GPS belum terkunci', warna: 'luar' };
  if (lokasi(o).jenis === 'ijd') return { sta: 'STA ' + fmtSta(o.ijd.sta, staMode()) + (o.ijd.perk ? ' (perk.)' : ''), ruas: 'IJD ' + o.ijd.sub + (o.ijd.kab ? ' · ' + o.ijd.kab : '') + (o.ijd.pk.length ? ' · paket ' + o.ijd.pk.join(', ') : '') + jarakAs(o.ijd.d), warna: 'ok', ijd: 1 };   /* v4.76 J14 */
  if (!o.rid) return { sta: 'STA –', ruas: 'Di luar ruas nasional', warna: 'luar' };
  /* v6.66 butir 7: IJD hanya disebut bila IJD LEBIH DEKAT dari jalan nasional; bila jalan nasional lebih dekat → teks ruas nasional (baris berikut) */
  if (!o.dekat && o.d > 500 && o.ijdJauh && o.ijdJauh.d < o.d) return { sta: 'STA –', ruas: 'Di luar ruas nasional (' + jarakTeks(o.d) + ') · ' + (o.ijdJauh ? 'IJD terdekat ' + o.ijdJauh.sub + ' ' + jarakTeks(o.ijdJauh.d) + ' (di luar 60 m)' : (S.idx && S.idx.ijd && S.idx.ijd.length ? 'tidak ada IJD dalam 60 m' : 'data IJD belum ada di HP – perbarui data offline')), warna: 'luar' };   /* v6.63: STA jalan nasional yang jauh menyesatkan */
  if (!o.dekat && o.d > 500) return { sta: 'DI LUAR RUAS', ruas: (o.staAda ? 'terdekat STA ' + fmtSta(o.sta, staMode()) + ' ' : 'terdekat ') + pendek(o.ruas, 30) + ' (' + satPendek(o) + ') · ' + jarakTeks(o.d) + (o.ke ? ' ke ' + o.ke : ''), warna: 'luar' };   /* v7.00 butir 78: STA jalan yang jauh tidak ditulis besar */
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
  var t = document.createElement('div'); t.id = 'tj'; t.innerHTML = '<div class="tjK"><div class="tjH"><b>' + ik('unduh') + ' Data offline</b><button id="udX">✕</button></div><div class="muat">Menghitung ukuran…</div></div>'; document.body.appendChild(t); $('udX').onclick = function () { t.remove(); };
  api({ api: 'pilihan', t: S.t }).then(function (P) { var sr = saringData() || { f: '', v: '' }, NM = { pulau: 'Pulau', sat: 'Satker', ppk: 'PPK', kab: 'Kabupaten/kota' };
    var opsi = function (f) { var G = P.pilihan[f] || {}; return Object.keys(G).sort().map(function (v) { return '<option value="' + esc(v) + '"' + (sr.f === f && sr.v === v ? ' selected' : '') + '>' + esc(v) + ' – ' + G[v].ruas + ' ruas · ± ' + G[v].kb + ' kB</option>'; }).join(''); };
    t.querySelector('.tjK').innerHTML = '<div class="tjH"><b>' + ik('unduh') + ' Data offline</b><button id="udX">✕</button></div><div class="note">Seluruh NTT: ' + P.ruas + ' ruas · ' + P.jbt + ' jembatan · ' + P.lsr + ' longsoran · ± <b>' + P.total + ' kB</b> (data balai lengkap). Pilih wilayah agar lebih ringkas:</div>' +
      '<label><input type="radio" name="udF" value=""' + (!sr.f ? ' checked' : '') + '> Seluruh NTT (± ' + P.total + ' kB)</label>' +
      ['pulau', 'sat', 'ppk', 'kab'].map(function (f) { return '<label><input type="radio" name="udF" value="' + f + '"' + (sr.f === f ? ' checked' : '') + '> ' + NM[f] + '</label><select data-f="' + f + '">' + opsi(f) + '</select>'; }).join('') +
      '<div class="note">Peta dasar (gambar jalan & kota) tidak ikut diunduh – tampil untuk area yang pernah dibuka saat online.</div><button class="btn lebar" id="udOk">' + ik('unduh') + ' Unduh</button>';
    $('udX').onclick = function () { t.remove(); };
    $('udOk').onclick = function () { var f = (t.querySelector('input[name=udF]:checked') || {}).value || '', v = f ? t.querySelector('select[data-f=' + f + ']').value : '';
      if (f && v) LS.setItem('lapSaring', JSON.stringify({ f: f, v: v })); else LS.removeItem('lapSaring'); t.remove(); unduhData(true).then(function () { if (S.mode === 'menu') lMenu(); }); }; })
    .catch(function (e) { t.remove(); toast('Gagal: ' + esc(e.message), 5000); }); }
/* v4.75 K17: penjelasan metode STA */
function infoSta() { formBuka('Cara SASANDO menentukan STA', '<ol class="note" style="padding-left:20px"><li>Posisi GPS HP diproyeksikan tegak lurus ke garis as ruas nasional terdekat (data RNI).</li><li>STA dihitung dari titik STA RNI tiap 100 m di ruas itu, lalu dibagi rata per meter di antara dua titik.</li><li>Lebih dari 50 m dari as, cap menulis "Di luar ruas nasional" beserta STA terdekat dan jaraknya. Lebih dari 500 m, baris besar menulis "DI LUAR RUAS".</li></ol><div class="note">Ketelitian bergantung pada akurasi GPS (tertera di cap) dan geometri ruas. STA ini perkiraan lapangan, bukan hasil ukur.</div><button type="button" class="btn lebar fUtama" id="fYa">Mengerti</button>'); $('fYa').onclick = formTutup; }
/* v7.02 butir 52: teks dibuat dari topik "SASANDO Lapangan" di Q&A web oleh _alat/bantuan_lapangan.js; jangan disunting di sini */
/*BANTUAN*/var BANTUAN = [["Apa arti warna tombol kamera hijau, kuning, dan merah?","Warnanya mengikuti ketelitian GPS. Hijau sampai 6 meter, kuning sampai 18 meter, dan merah lebih dari 18 meter.",["Berdiri di tempat terbuka beberapa detik sampai hijau.","Pastikan izin lokasi akurat aktif untuk browser di HP."]],["Kenapa cap foto menulis jalan daerah (IJD), bukan jalan nasional?","SASANDO memakai jalan yang paling dekat dengan posisi Anda. Bila jalan IJD lebih dekat, STA yang ditulis adalah STA IJD.",["Mendekatlah ke jalan yang ingin difoto.","Periksa nama ruas di layar sebelum memotret."]],["Kenapa cap foto menulis \"Di luar ruas nasional\"?","Posisi Anda lebih dari 50 meter dari garis jalan nasional. STA yang ditulis adalah titik terdekat beserta jaraknya.",["Jarak dari as jalan juga ditulis bila lebih dari 15 meter.","STA ini perkiraan lapangan, bukan hasil ukur."]],["Bagaimana memakai tombol progres 0, 50, dan 100?","Pilih kegiatannya dulu. Sesudah itu tombol Progres muncul di sebelahnya: ketuk, atau tahan lalu geser, pilih angkanya, lalu potret. Keduanya tercetak di cap foto.",["Laporan kejadian (longsor, lubang) tidak memakai progres, jadi tombolnya tidak tampil.","Mode Sekali untuk satu foto, Tahan untuk memakai angka yang sama terus, dan Urut untuk 0, 50, lalu 100 bergantian.","Mode Urut mulai dari kosong lagi setelah foto 100 atau setelah lama tidak memotret."]],["Bagaimana memotret otomatis tiap jarak tertentu?","Tahan tombol Manual di kanan atas kamera, geser ke 1, 5, 10, 25, 50, atau 100 meter, lalu lepas. Bisa juga diketuk, lalu nyalakan Jepret otomatis. Kamera memotret sendiri setiap melewati jarak itu, di jalan nasional maupun jalan daerah (IJD).",["Berjalanlah perlahan dan jaga GPS tetap hijau.","Matikan setelah selesai: tahan tombol yang sama, geser ke Manual."]],["Kenapa foto Lapangan saya belum tampil?","Foto dari pendaftar luar menunggu diperiksa admin atau PPK terkait. Foto dari akun SASANDO langsung diterima.",["Lihat statusnya di Foto saya.","Bila ditolak, alasannya tertulis di sana, misalnya buram atau salah lokasi."]],["Apakah kamera bisa dipakai tanpa sinyal?","Bisa, asalkan data offline sudah diunduh. Foto disimpan di antrean HP dan terkirim sendiri saat tersambung WiFi.",["Unduh data offline sebelum berangkat.","Jangan pilih \"Keluar & hapus dari HP ini\" selama antrean belum kosong."]],["Apakah akun Lapangan baru harus menunggu persetujuan admin?","Tidak. Setelah kode dari email dimasukkan, akun langsung bisa dipakai. Admin hanya memeriksa nama dan instansinya kemudian.",["Isi nama lengkap dan instansi yang benar supaya mudah dikenali.","Bila sebagian lapisan peta belum tampil, ketuk Perbarui data."]],["Kenapa foto Lapangan saya masih tertulis menunggu WiFi?","Bawaannya foto dikirim saat HP tersambung WiFi, supaya paket data tidak terpakai. Fotonya aman di antrean HP.",["Sambungkan WiFi dan biarkan aplikasi terbuka sampai antrean kosong.","Di iPhone, ketuk tombol \"Saya sudah di WiFi, kirim\".","Pilihannya bisa diganti ke Sekarang juga atau Jangan unggah."]],["Kenapa saya diminta menautkan email di SASANDO Lapangan?","Akun tanpa email hanya bisa dipakai sampai batas yang ditetapkan admin. {BATAS}",["Ketuk Kaitkan Email Sekarang, lalu masukkan kode 6 angka yang dikirim ke email.","Buat PIN 4–6 angka supaya berikutnya masuk lebih cepat. Foto lama tetap ikut."]],["PIN saya terkunci, apa yang harus dilakukan?","PIN terkunci setelah salah lima kali. Akunnya tidak hilang.",["Masuk dengan kode yang dikirim ke email.","Setelah masuk, buat PIN baru."]],["Saya petugas lapangan, apa yang perlu disiapkan sebelum berangkat?","Buka SASANDO Lapangan sekali saat masih ada sinyal supaya data ruas tersimpan di HP. Sesudah itu kamera dan peta tetap jalan tanpa sinyal.",["Pastikan akun sudah masuk dan izin lokasi serta kamera aktif.","Isi baterai penuh. GPS dan kamera boros daya.","Sesudah kembali, buka lagi aplikasinya saat tersambung WiFi supaya foto terkirim."]],["Kenapa STA di foto meleset, dan bagaimana memperbaikinya?","STA dihitung dari posisi GPS HP yang diproyeksikan ke garis ruas nasional. Bila GPS belum stabil, STA ikut bergeser.",["Tunggu sampai tombol kamera hijau sebelum memotret.","Berdiri di tempat terbuka, jauh dari tebing atau bangunan tinggi.","Foto yang STA-nya salah sebaiknya diambil ulang."]],["Bagaimana merekam video ber-STA?","Di layar kamera, ketuk ikon kamera di ujung baris pilihan. Ikonnya menjadi video berwarna emas dan tombol rana menjadi merah. STA dan koordinat ikut tercetak di videonya.",["Video berukuran besar, jadi lebih baik dikirim saat tersambung WiFi."]],["Bagaimana memakai Mode Jelajah untuk menuju titik tertentu?","Buka Jelajah, ketuk Tujuan, lalu pilih atau cari titiknya. Peta menunjukkan jarak dan arah dari posisi Anda.",["Garis ruas dan titik tujuan tetap tampil tanpa sinyal.","Biarkan aplikasi terbuka supaya posisi terus diperbarui."]],["Kenapa foto saya ditolak, dan apa yang harus dilakukan?","Pemeriksa menulis alasannya, biasanya karena foto buram, STA tidak sesuai, atau bukan foto pekerjaan. Foto yang ditolak tidak masuk Beranda dan paparan.",["Buka Foto saya untuk membaca alasannya.","Ambil foto baru di lokasi yang sama, lalu kirim lagi."]],["Bagaimana memilih kegiatan sebelum memotret, dan bagaimana bila pekerjaannya tidak ada di daftar?","Di layar kamera, ketuk Kegiatan lalu pilih pekerjaannya, atau tahan tombolnya, geser, lalu lepas. Pilihan itu tetap dipakai sampai diganti, dan tercetak di cap foto.",["Bila tidak ada, pilih Pekerjaan lainnya dan tulis sendiri, paling banyak 40 huruf.","Tiga isian terakhir dan pekerjaan dari paket di ruas itu tampil di sana sebagai pilihan cepat.","Kegiatan tidak wajib diisi."]],["Foto di jalan daerah (IJD) dicatat ke paket mana?","Bila posisi Anda di jalur IJD, foto dicatat dengan nama ruas dan STA jalan daerah itu, lalu dikaitkan ke PPK yang menanganinya.",["Periksa nama ruas di layar sebelum memotret.","Bila jalan nasional dan IJD berdekatan, yang dipakai adalah jalan yang paling dekat."]],["Kenapa jepret otomatis tidak memotret?","Jepret otomatis bekerja bila kameranya terbuka di mode Foto, GPS tidak merah, dan Anda berada di jalan nasional atau IJD. Foto pertama diambil saat melewati kelipatan jarak berikutnya, bukan saat tombolnya dinyalakan.",["Pastikan tombol intervalnya berwarna hijau.","Tunggu GPS hijau atau kuning, lalu mulai berjalan.","Cincin emas di tombol rana dan angka di bawahnya menunjukkan berapa meter lagi menuju foto berikutnya."]],["Bagaimana membatalkan atau menghapus foto yang baru diambil?","Sesudah memotret, layar kamera tetap terbuka supaya Anda bisa langsung memotret lagi. Tombol Batal kirim dan Hapus tampil selama 10 detik untuk foto terakhir.",["Sesudah 10 detik, buka Antrean untuk menahan atau menghapusnya.","Ketuk kotak foto di pojok bawah untuk melihat foto terakhir.","Ingin pratinjau penuh seperti dulu? Nyalakan di Menu, Pengaturan dan bantuan."]],["Apa itu Kain hari ini, dan siapa yang bisa melihatnya?","Tiap 100 meter jalan yang Anda foto hari itu menjadi satu kotak, warnanya mengikuti progres yang Anda pilih. Hanya Anda dan admin yang bisa melihatnya.",["Buka lewat Menu, Kain hari ini. Kain 7 hari terakhir tersimpan di HP.","Bagikan gambar mengirimnya sebagai PNG, misalnya ke grup WhatsApp.","Admin hanya melihat foto yang sudah terkirim."]],["Bagaimana mematikan bunyi rana dan gerakan di layar?","Buka Menu, Pengaturan dan bantuan. Matikan Bunyi petikan saat memotret atau Bunyi saat GPS hijau, atau nyalakan Hemat gerak bila HP terasa lambat atau baterai cepat habis.",["Hemat gerak menyala sendiri bila HP memakai mode kurangi gerak.","Isi layar dan cap foto tidak berubah."]],["Bagaimana memilih zoom, kegiatan, atau progres dengan satu jempol?","Tahan tombol yang bergaris kecil di kanannya, geser ke atas atau ke bawah, lalu lepas pada pilihannya. Untuk zoom, gambarnya ikut membesar selama digeser.",["Lepas di luar daftar berarti batal.","Ketuk biasa tetap membuka pilihan yang sama.","Di Jelajah, tahan tombol posisi untuk memperbesar peta dan tombol lapisan untuk Jalan atau Satelit."]],["Bagaimana mengecilkan tombol atau mengganti gayanya di Kamera dan Jelajah?","Ketuk tiga titik, lalu Tampilan. Ada tiga ukuran dan empat gaya: Otomatis, Kaca gelap, Kaca bening, dan Hemat.",["Pilih Hemat bila gambar kamera tersendat.","Pilihannya tersimpan di akun dan juga ada di Menu, Pengaturan dan bantuan."]],["Di mana mengisi keterangan foto, memilih paket, dan membalik kamera?","Di layar kamera, ketuk tiga titik di kanan atas. Di sana juga ada orientasi foto, arah peta, serta cap dan logo.",["Titik emas di tombol itu berarti masih ada keterangan, paket pilihan sendiri, atau kamera depan yang aktif."]],["Bagaimana merekam perjalanan dan mengirim jejaknya?","Di Mode Jelajah, ketuk tiga titik, lalu Rekam. Jejak GPS, jembatan dan longsoran yang dilewati, serta foto yang diambil tersimpan di HP, juga saat Anda pindah ke layar kamera.",["Ketuk Selesai di panel atas bila sudah sampai.","Buka menu Perjalanan untuk membagikan ringkasannya atau mengunduh berkas GPX.","Biarkan aplikasi terbuka selama merekam."]],["Bagaimana membagikan lokasi STA lewat WhatsApp?","Di Mode Jelajah, ketuk tiga titik, lalu Bagikan, lalu pilih WhatsApp. Pesannya berisi STA, nama ruas, dan tautan Google Maps.",["Tunggu GPS hijau dulu supaya titiknya tepat."]],["Bagaimana mengatur logo dan isi cap foto?","Buka menu Cap foto dan logo, atau di layar kamera ketuk tiga titik lalu Cap dan logo. Letak dan ukuran kotak, baris yang tampil, serta logo bisa diatur, dan pratinjaunya langsung berubah.",["Logo PNG berlatar transparan hasilnya paling rapi.","Pengaturan tersimpan di akun, jadi ikut ke HP lain."]],["Ruang simpan HP hampir penuh karena antrean foto, apa yang harus dilakukan?","Foto yang belum terkirim disimpan di HP. Kirim dulu semua antrean supaya ruangnya kosong lagi.",["Sambungkan WiFi, buka antrean, lalu ketuk Kirim semua sekarang.","Hapus dari antrean hanya foto yang memang tidak dipakai.","Salinan di galeri HP tidak ikut terhapus."]],["Kapan pita peringatan jembatan dan longsoran muncul di Jelajah?","Saat jembatan atau titik longsoran ada di depan Anda dalam jarak 200 sampai 500 meter. Makin cepat Anda bergerak, makin jauh jaraknya.",["HP bergetar dan menyebutkannya dengan suara satu kali. Suaranya bisa dimatikan di Peta & Lapisan.","Titik yang sudah dilewati tidak ditampilkan lagi."]],["Bagaimana mencatat lubang atau titik rawan dari Jelajah?","Ketuk Catat titik, pilih Lubang, Titik rawan, atau Status longsoran, lalu Simpan. Koordinat, STA, ruas, dan PPK terisi sendiri, dan titiknya masuk ke menu Posko.",["Hanya untuk akun SASANDO admin, PPK, dan staf PPK. PPK mencatat di wilayahnya sendiri.","Tanpa sinyal titiknya tersimpan di HP dan terkirim sendiri saat ada sinyal.","Pilih Simpan, lalu ambil foto bila titiknya perlu gambar."]],["Apa arti garis merah di lapisan Belum terfoto 30 hari?","Merah berarti kilometer itu belum punya foto dalam 30 hari terakhir, hijau berarti sudah. Angkanya sama dengan menu Kamera & Foto lapangan di SASANDO; jalur IJD dihitung terpisah.",["Nyalakan di Jelajah: Peta & Lapisan, Belum terfoto 30 hari.","Buka sekali saat ada sinyal supaya bisa dilihat tanpa sinyal.","Warna kondisi jalan disembunyikan selama lapisan ini menyala."]],["Bagaimana melaporkan hasil uji di HP?","Buka Menu, Pengaturan dan bantuan, Laporkan hasil uji HP. Coba satu per satu, lalu pilih Lancar atau Kendala.",["Isian tersimpan di HP, jadi bisa dicicil sambil di jalan.","Yang belum dicoba biarkan kosong.","Laporan tidak memuat lokasi, foto, nama, atau email."]]];/*AKHIR*/
function bantuanBuka() { formBuka('Bantuan SASANDO Lapangan', '<input id="btC" type="search" placeholder="Cari bantuan" aria-label="Cari bantuan" style="width:100%;box-sizing:border-box"><div id="btL"></div>');
  var B = infoBatas(), isi = function (t) { return String(t).replace(/\{BATAS\}/g, B && B.tgl ? (B.grace ? 'Saat ini masa tenggang masih berlaku.' : 'Batasnya ' + B.tgl + '.') : '').trim(); };
  var tulis = function () { var q = $('btC').value.toLowerCase().split(/\s+/).filter(Boolean), L = BANTUAN.filter(function (x) { var t = (x[0] + ' ' + x[1] + ' ' + x[2].join(' ')).toLowerCase(); return q.every(function (k) { return t.indexOf(k) >= 0; }); });
    $('btL').innerHTML = L.length ? L.map(function (x) { return '<details class="btT"' + (L.length < 3 ? ' open' : '') + '><summary>' + esc(isi(x[0])) + '</summary><p>' + esc(isi(x[1])) + '</p><ul>' + x[2].map(function (s) { return '<li>' + esc(isi(s)) + '</li>'; }).join('') + '</ul></details>'; }).join('') : '<div class="note">Tidak ada bantuan yang cocok. Kirim pertanyaan lewat menu Kirim masukan atau kendala.</div>'; };
  $('btC').oninput = tulis; tulis(); }
/* v4.75 K22: izin cukup sekali – periksa dulu, minta semuanya dalam satu ketukan */
function izinStatus() { var q = function (n) { try { return navigator.permissions && navigator.permissions.query ? navigator.permissions.query({ name: n }).then(function (r) { return r.state; }, function () { return '?'; }) : Promise.resolve('?'); } catch (e) { return Promise.resolve('?'); } };
  return Promise.all([q('camera'), q('geolocation')]).then(function (r) { return { kam: r[0], gps: r[1], sensor: !(window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') || (S.izinKompas && S.izinGerak) ? 'granted' : 'prompt' }; }); }
function izinTampil() { var d = $('mIzin'); if (!d) return;
  d.innerHTML = '<div style="display:flex;gap:6px;margin-top:8px"><button class="btn o" id="mIz" style="flex:1;min-width:0;padding:10px 4px;font-size:13px">✓ Periksa izin & sensor</button><button class="btn o" id="mDg" style="flex:1;min-width:0;padding:10px 4px;font-size:13px">' + ik('periksa') + ' Diagnosis sensor</button></div>';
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
    if (!kurang.length) { if (tampilkanSelalu) toast(S.tanpaKompas ? '✓ Kamera, lokasi & sensor gerak berjalan. – Kompas: tidak ada di HP ini.' : '✓ Kamera, lokasi, sensor gerak & kompas berjalan.', S.tanpaKompas ? 6000 : 3000); return; }
    var sensorKurang = kurang.some(function (k) { return k[0] === 'gerak' || k[0] === 'kompas'; }), adaReq = window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function';
    var d = document.createElement('div'); d.id = 'izinM';
    d.innerHTML = '<div class="kartu"><h2>SASANDO perlu izin / sensor</h2>' + L.map(function (k) { return '<div class="izB">' + (k[0] === 'kompas' && S.tanpaKompas ? '– Kompas: tidak ada di HP ini' : (k[2] ? '✓ ' : '✕ ') + k[1]) + (k[3] === 'denied' ? ' – <b>diblokir</b>' : k[2] ? '' : ' – belum') + '</div>'; }).join('') +
      (sensorKurang && !adaReq ? '<div class="note">Chrome di HP ini tidak menyediakan jendela izin sensor. Buka Chrome › Setelan › Setelan situs › Sensor gerak, pilih <b>Sites can use motion sensors</b>, lalu ketuk Coba lagi. Bila tetap gagal, ketuk Diagnosis dan kirim hasilnya ke admin.</div>' : '') +
      (kurang.some(function (k) { return k[3] === 'denied'; }) ? '<div class="note">Yang diblokir dibuka lewat ikon gembok di bilah alamat atau Setelan situs.</div>' : '') +
      '<button class="btn lebar" id="izOk">Izinkan</button><button class="btn o lebar" id="izUl">Coba lagi</button><button class="btn o lebar" id="izDg">' + ik('periksa') + ' Diagnosis sensor</button><button class="btn o lebar" id="izX">Nanti</button></div>';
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
    var d = document.createElement('div'); d.id = 'izinM'; d.innerHTML = '<div class="kartu"><h2>' + ik('periksa') + ' Diagnosis sensor</h2><pre>' + esc(t.join('\n')) + '</pre><button class="btn o lebar" id="dgX">Tutup</button></div>'; document.body.appendChild(d); $('dgX').onclick = function () { d.remove(); }; }); }, 300); }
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
    var b = $('kRotB'); if (b) b.textContent = r === 90 || r === 270 ? 'mendatar' : 'tegak'; lapisan(); } }
function wake(on) { try { if (on && navigator.wakeLock) navigator.wakeLock.request('screen').then(function (w) { S.wake = w; }).catch(function () { }); else if (!on && S.wake) { S.wake.release(); S.wake = null; } } catch (e) { } }
document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && (S.mode === 'jelajah' || S.mode === 'kamera')) wake(true); });

/* ---------- panduan pasang PWA (v4.71) */
var BIP = null; window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); BIP = e; var b = $('bPasang'); if (b) b.classList.remove('hide'); });
/* v7.20 butir 3: dibuka dari aplikasi Play Store. Ditandai per tab (sessionStorage) karena localStorage dipakai bersama Chrome di HP yang sama */
var PLAY = (function () { try { if (/[?&]app=play(&|$)/.test(location.search) || /^android-app:\/\/id\.sasandolapangan\.app/.test(document.referrer)) sessionStorage.setItem('lapPlay', '1'); return sessionStorage.getItem('lapPlay') === '1'; } catch (e) { return false; } })();
function terpasang() { return PLAY || (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; }
function pasangSekarang() { if (!BIP) return; BIP.prompt(); BIP.userChoice.then(function () { BIP = null; }); }
function panduanPasang() { var and = '<ol><li>Buka alamat ini di <b>Chrome</b>.</li><li>Ketuk <b>⋮</b> (kanan atas) › <b>Instal aplikasi</b> (bukan "Buat pintasan").</li><li>Ikon Sasando Lapangan muncul di layar utama; sekali ketuk terbuka layar penuh.</li></ol>',
    ios = '<ol><li>Buka alamat ini di <b>Safari</b>.</li><li>Ketuk <b>' + ik('bagi') + ' Bagikan</b> (bawah) › <b>Tambahkan ke Layar Utama</b> › Tambah.</li><li>Buka dari ikon SASANDO dan login sekali lagi (penyimpanan aplikasi layar utama terpisah dari Safari).</li></ol>';
  var pc = '<ol><li>Buka alamat ini di <b>Chrome</b> atau <b>Edge</b>.</li><li>Klik ikon <b>Instal</b> di ujung kanan bilah alamat.</li></ol>', andro = /Android/.test(navigator.userAgent);
  return '<details class="pasang"' + (IOS || andro ? ' open' : '') + '><summary>' + ik('hp') + ' Pasang SASANDO (seperti aplikasi)</summary><button class="btn k hide" id="bPasang">Pasang sekarang</button>' +
    (IOS ? '<b>iPhone</b>' + ios : andro ? '<b>Android</b>' + and : '<b>PC / laptop</b>' + pc + '<b>Android</b>' + and + '<b>iPhone</b>' + ios) + '<div class="note">Ikon dari halaman ini langsung membuka Sasando Lapangan.</div></details>'; }

/* ---------- layar */
function layar(m) { if (S.mode !== m) S.dari = S.mode || ''; plMulai(); S.mode = m; S._bukaT = Date.now(); if (m === 'antre' && !KIRIM) KV.ok = KV.sel = 0; formTutup(); setTimeout(toastLetak, 0); try { if (/^(kamera|jelajah|menu)$/.test(m)) sessionStorage.setItem('lapMode', m); } catch (e) { } $('bKembali').classList.toggle('hide', m === 'menu' || m === 'masuk');
  if (m !== 'kamera') { tutupKamera(); S.kaitTitik = ''; } if (m !== 'jelajah') tutupJelajah(); if (m !== 'kamera' && m !== 'jelajah' && m !== 'cap') { clearTimeout(S.gpsT); S.gpsT = setTimeout(function () { if (S.mode !== 'kamera' && S.mode !== 'jelajah' && !JL.trip) hentiGps(); }, 120000); kompasHenti(); if (!JL.trip) wake(false); }   /* v4.75 K22: GPS dibiarkan 2 menit */
  if (m === 'masuk') return lMasuk(); if (m === 'menu') return lMenu(); if (m === 'kamera') { lKamera(); return siapData(function () { if (S.mode === 'kamera') perbarui(); }, true); } if (m === 'jelajah') return siapData(lJelajah); if (m === 'data') return lData(); if (m === 'antre') return lAntre(); if (m === 'cap') return lCap(); if (m === 'fotosaya') return lFotoSaya(); if (m === 'masukan') return lMasukan(); if (m === 'perjalanan') return lPerjalanan(); if (m === 'kain') return lKain(); if (m === 'ujihp') return lUjiHp(); }
function lMasuk(pesan) {   /* v6.16 E: email dulu → PIN atau OTP → profil dari sheet (akun baru isi profil setelah OTP) */
  var AK = akunTerakhir(), kunci = !!(S.t && LS.getItem('lapKunci'));
  if (kunci) { var pf = null; try { pf = JSON.parse(LS.getItem('lapProf') || 'null'); } catch (e) { } if (pf) AK = { email: pf.email || (pf.tingkat === 'penuh' ? 'akun SASANDO' : ''), nama: pf.nama, instansi: pf.instansi }; }
  app.innerHTML = '<div class="kartu"><h2>Masuk Sasando Lapangan</h2>' + id3() + '<div class="note">Untuk kontraktor, konsultan, pemda & mitra: Kamera STA dan Mode Jelajah ruas jalan nasional PJN Wilayah II NTT.</div>' + (pesan ? '<div class="msg ' + (pesan.ok ? 'ok' : pesan.inf ? 'inf' : 'err') + '">' + pesan.t + '</div>' : '') +
    (AK ? '<div class="kartu" style="margin:10px 0;background:#F3F6FB"><b>Masuk lagi sebagai</b><div style="font-size:16px;margin:4px 0">' + esc(AK.nama || AK.email) + (AK.instansi ? ' · ' + esc(AK.instansi) : '') + '</div><div class="note">' + esc(AK.email) + '</div>' +
      '<button class="btn lebar" id="lLagi">' + (kunci ? '▶ Masuk lagi (1 ketuk)' : 'Lanjut') + '</button><div class="note" style="text-align:center"><a id="lLain">Pakai akun lain</a></div></div>' : '') +
    '<div id="lForm"' + (AK ? ' class="hide"' : '') + '>' +
    '<div id="lGoogle" class="hide"></div>' +
    '<div class="note" style="margin:10px 0 6px;text-align:center">— masuk / daftar dengan email —</div>' +
    '<label>Email aktif</label><input id="lE" type="email" autocomplete="email" inputmode="email" value="' + esc(AK && !kunci ? AK.email : '') + '">' +
    '<button class="btn lebar" id="lLanjut">Lanjut</button>' +
    '<div id="lPilih" class="hide"><button class="btn lebar" id="lPinB">' + ik('kunci') + ' Masuk dengan PIN</button><button class="btn o lebar" id="lMasuk" style="margin-top:6px">' + ik('surat') + ' Kirim kode OTP ke email</button></div>' +
    '<div id="lPin" class="hide"><label>PIN (4–6 angka)</label><input id="lP" type="password" inputmode="numeric" maxlength="6" autocomplete="current-password" style="letter-spacing:6px;font-size:20px;text-align:center"><button class="btn lebar" id="lPinOk">Masuk</button><div class="note" style="text-align:center">Lupa PIN? Pakai kode OTP email, lalu buat PIN baru di menu.</div></div>' +
    '<div id="lOtp" class="hide"><label>Kode OTP (6 digit, berlaku 10 menit)</label><input id="lK" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="••••••" style="letter-spacing:6px;font-size:20px;text-align:center">' +
    '<button class="btn lebar" id="lVerif">Verifikasi &amp; masuk</button><div class="note" style="text-align:center">Tidak menerima? Cek folder Spam, atau kirim ulang setelah 1 menit.</div></div>' +
    '<div id="lProf" class="hide"><div class="msg inf">Email baru – lengkapi profil sekali saja. Data ini dipakai di HP mana pun.</div>' +
    '<label>Nama lengkap</label><input id="lN" autocomplete="name"><label>Jenis</label><select id="lJ">' + JENIS.map(function (j) { return '<option>' + j + '</option>'; }).join('') + '</select>' +
    '<label>Perusahaan / instansi</label><input id="lI" autocomplete="organization"><button class="btn lebar" id="lSimpan">Simpan &amp; masuk</button></div>' +
    '<div class="note" style="margin:14px 0 6px;text-align:center">— atau —</div>' +
    '<button class="btn o lebar" id="lSambung">' + ik('surat') + ' Sambungkan akun SASANDO</button><div class="note" style="text-align:center">Untuk pegawai/PPK yang sudah login di aplikasi SASANDO.' + (PLAY ? '' : ' <a href="index.html?utama=1">Buka SASANDO utama</a>') + '</div>' +
    (PLAY ? '' : '<button class="btn o lebar" id="lTanpa" style="margin-top:8px">Langsung Pakai (Tanpa Isi Data)</button>') + '</div></div>' +
    (terpasang() ? '' : '<div class="kartu">' + panduanPasang() + '</div>') +
    '<div class="kakiH"><a href="privasi.html">Kebijakan privasi</a><a href="hapus-akun.html">Hapus akun</a></div>';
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
  var tandaKunci = function () { if ($('lTanpa')) $('lTanpa').innerHTML = lewatBatas() ? '' + ik('kunci') + ' Masuk akun lama (lalu tautkan email)' : teksTanpa; }, teksTanpa = $('lTanpa') ? $('lTanpa').textContent : '';
  tandaKunci(); if (navigator.onLine) api({ api: 'batas' }).then(function (o) { catatBatas(o.batasMs); tandaKunci(); googlePasang(o.gid, UA, function (g) { if (g.perluProfil) profilBaru(g); else berhasil(g, 'google'); }); }).catch(function (e) { console.warn('batas email', e); });   /* v6.60 butir 2: tidak diputus; masuk ke layar kunci */
  if ($('lTanpa')) $('lTanpa').onclick = function () { var b = this; sibuk(b, 'Memproses…');
    api({ api: 'masuk_langsung', nama: 'Tim Lapangan', jenis: 'Lainnya', instansi: 'Lapangan', email: '' }).then(function (o) { simpanTok(o.t); muatProfil(); }).catch(function (x) { sibuk(b); toast('Gagal masuk: ' + esc(x.message), 6000); }); };
  var profilBaru = function (o) { TIKET = o.tiket; if (o.jenis) $('lJ').innerHTML = o.jenis.map(function (j) { return '<option>' + esc(j) + '</option>'; }).join(''); if (o.email) $('lE').value = o.email; $('lE').readOnly = true; if (o.nama) $('lN').value = o.nama; ['lPilih', 'lOtp', 'lPin', 'lLanjut', 'lGoogle'].forEach(function (x) { $(x).classList.add('hide'); }); $('lProf').classList.remove('hide'); $(o.nama ? 'lI' : 'lN').focus(); };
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
      if (o.perluProfil) return profilBaru(o);
      berhasil(o, 'otp'); }).catch(function (x) { sibuk(b); toast(esc(x.message), 6000); }); };
  $('lSimpan').onclick = function () { var b = this, nm = $('lN').value.trim(), ins = $('lI').value.trim(); if (nm.length < 3) { toast('Isi nama lengkap.', 3000); return; } if (!ins) { toast('Isi perusahaan / instansi.', 3000); return; } sibuk(b, 'Menyimpan…');
    api({ api: 'profil', tiket: TIKET, nama: nm, jenis: $('lJ').value, instansi: ins, ua: UA() }).then(function (o) { berhasil(o, 'otp'); }).catch(function (x) { sibuk(b); toast(esc(x.message), 6000); }); };
  ['lE', 'lP', 'lK'].forEach(function (x) { $(x).onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); (x === 'lE' ? $('lLanjut') : x === 'lP' ? $('lPinOk') : $('lVerif')).click(); } }; });
}
/* v7.20 butir 2: tombol Masuk dengan Google. Hanya tampil bila admin mengisi GOOGLE_CLIENT_ID dan skrip Google termuat; pemeriksaannya di server */
function googlePasang(gid, UA, fn) { var w = $('lGoogle'); if (!gid || !w) return;
  var jadi = function () { var g = window.google && google.accounts && google.accounts.id; w = $('lGoogle'); if (!g || !w) return;
    g.initialize({ client_id: gid, callback: function (r) { toast('Memeriksa akun Google…', 15000); apiPost({ api: 'google', cred: r.credential, ua: UA() }).then(function (o) { $('toast').style.display = 'none'; if ($('lGoogle')) fn(o); }).catch(function (x) { toast(esc(x.srv ? x.message : 'Tidak bisa menghubungi SASANDO. Periksa sinyal.'), 6000); }); } });
    w.classList.remove('hide'); g.renderButton(w, { theme: 'outline', size: 'large', text: 'continue_with', locale: 'id', width: Math.min(360, Math.max(200, w.clientWidth || 280)) }); };
  if (window.google && google.accounts) return jadi(); var s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = jadi; s.onerror = function () { console.warn('skrip Google tidak termuat'); }; document.head.appendChild(s); }
/* v7.20 butir 4: hapus akun sendiri. Server menghapus bertahap, jadi dipanggil ulang sampai selesai */
function hapusAkun() { if (!navigator.onLine) return toast('Perlu sinyal untuk menghapus akun.', 4000);
  antreRingkas().then(function (A) { formBuka('Hapus akun', '<div class="note"><b>Dihapus:</b> akun, PIN, pengaturan, logo, semua video, serta foto yang menunggu atau ditolak.<br><b>Disimpan tanpa nama, email, dan instansi:</b> foto yang sudah diterima satker, dan isi masukan Anda.<br>Penghapusan tidak bisa dibatalkan. <a href="privasi.html">Kebijakan privasi</a></div>' + (A.n ? '<div class="msg err"><b>' + A.n + ' foto atau video di HP ini belum terkirim dan akan hilang.</b></div>' : '') + '<label>Ketik HAPUS</label><input id="fH" autocomplete="off" autocapitalize="characters" maxlength="5"><button type="button" class="btn lebar fUtama bahaya" id="fYa">Hapus akun saya</button><button type="button" class="btn o lebar" id="fBatal">Batal</button>');
    $('fBatal').onclick = formTutup; $('fYa').onclick = function () { var b = this; if ($('fH').value.trim().toUpperCase() !== 'HAPUS') { formPesan('Ketik HAPUS dulu.'); return $('fH').focus(); } formPesan(''); formSibuk(b, 'Menghapus…'); KIRIM = true;
      var lagi = function () { return apiPost({ api: 'hapusAkun', t: S.t, yakin: 'HAPUS' }).then(function (o) { if (o.selesai) return; b.textContent = 'Menghapus… tersisa ' + o.sisa; return lagi(); }); };
      lagi().then(function () { ['lapTok', 'lapProf', 'lapKunci', 'lapAkun', 'lapMode', 'lapPinTanya'].forEach(function (k) { LS.removeItem(k); }); S.t = ''; S.prof = null; S.data = null; S.idx = null; $('hdrU').textContent = ''; return idb('kv', 'readwrite', function (s) { return s.clear(); }).then(antreKosong).catch(function (e) { console.warn('hapusAkun', e); }); }).then(function () { KIRIM = false; formTutup(); layar('masuk'); toast('✓ Akun sudah dihapus.', 6000); })
        .catch(function (x) { KIRIM = false; formSibuk(b); formPesan(x.srv ? x.message : 'Tidak bisa menghubungi SASANDO. Periksa sinyal, lalu ketuk lagi; yang sudah terhapus tidak diulang.'); }); }; }); }
/* v6.16 E1: akun terakhir di HP – tidak dihapus saat Keluar */
function akunTerakhir() { try { var a = JSON.parse(LS.getItem('lapAkun') || 'null'); return a && a.email ? a : null; } catch (e) { return null; } }
function simpanAkun(a) { if (a && a.email) LS.setItem('lapAkun', JSON.stringify({ email: a.email, nama: a.nama || '', instansi: a.instansi || '', jenis: a.jenis || '' })); }
/* v6.16 E-PIN: buat / ubah / hapus PIN */
/* v7.00 butir 66: formulir di dalam aplikasi (menggantikan prompt/confirm bawaan browser: PIN tersamar, isian tidak hilang bila salah) */
function formTutup() { var f = $('fDlg'); if (f) f.remove(); }
function formBuka(judul, isi) { formTutup(); var d = document.createElement('div'); d.id = 'fDlg'; d.innerHTML = '<form class="fKartu" autocomplete="off" novalidate><div class="tjH"><b>' + judul + '</b><button type="button" id="fX" aria-label="Tutup">✕</button></div>' + isi + '<div id="fPesan" class="msg err hide" role="alert"></div></form>';
  document.body.appendChild(d); $('fX').onclick = formTutup; d.querySelector('form').onsubmit = function (e) { e.preventDefault(); var b = d.querySelector('.fUtama:not(.hide)'); if (b && !b.disabled) b.click(); };
  var m = d.querySelector('input:not([type=checkbox])'); if (m) setTimeout(function () { m.focus(); }, 60); return d; }
/* v7.00: pertanyaan ya/tidak di dalam aplikasi, menggantikan kotak bawaan browser */
function tanya(judul, isi, ya, fn) { formBuka(judul, '<div class="note">' + isi + '</div><button type="button" class="btn lebar fUtama" id="fYa">' + ya + '</button><button type="button" class="btn o lebar" id="fBatal">Batal</button>'); $('fBatal').onclick = formTutup; $('fYa').onclick = function () { formTutup(); fn(); }; }
function formPesan(t, ok) { var p = $('fPesan'); if (!p) return; p.className = 'msg ' + (ok ? 'ok' : 'err') + (t ? '' : ' hide'); p.textContent = t || ''; }
function formSibuk(b, t) { if (!b) return; if (t) { b.dataset.t = b.textContent; b.textContent = t; b.disabled = true; } else { b.textContent = b.dataset.t || b.textContent; b.disabled = false; } }
var PIN_ISI = '<label>PIN (4–6 angka)</label><input id="fP1" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password" class="fPin"><label>Ulangi PIN</label><input id="fP2" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password" class="fPin">';
function pinPeriksa(kosongBoleh) { var a = ($('fP1').value || '').trim(), b = ($('fP2').value || '').trim(); if (!a && !b && kosongBoleh) return ''; if (!/^\d{4,6}$/.test(a)) { formPesan('PIN harus 4 sampai 6 angka.'); $('fP1').focus(); return null; } if (a !== b) { formPesan('Kedua PIN tidak sama. Ketik ulang yang kedua.'); $('fP2').value = ''; $('fP2').focus(); return null; } return a; }
function pinKirim(p) { return api({ api: 'pinAtur', t: S.t, pin: p, hapus: p ? '' : 1 }).then(function (o) { S.prof.punyaPin = o.punyaPin; LS.setItem('lapProf', JSON.stringify(S.prof)); if (S.mode === 'kamera') ingatAkunKam(); else if (S.mode === 'menu') lMenu(); return o; }); }
function aturPin(punya) {
  formBuka(punya ? 'Ubah PIN' : 'Buat PIN masuk cepat', '<div class="note">Dengan PIN, masuk cukup email dan PIN di HP mana pun, tanpa menunggu kode email.</div>' + PIN_ISI + '<button type="button" class="btn lebar fUtama" id="fOk">Simpan PIN</button>' + (punya ? '<button type="button" class="btn o lebar" id="fHps">Hapus PIN</button>' : '<button type="button" class="btn o lebar" id="fNanti">Nanti saja</button>'));
  var kirim = function (b, p) { formPesan(''); formSibuk(b, 'Menyimpan…'); pinKirim(p).then(function (o) { formTutup(); toast(o.punyaPin ? '✓ PIN tersimpan. Lain kali masuk cukup email dan PIN.' : 'PIN dihapus.', 5000); }).catch(function (x) { formSibuk(b); formPesan(x.message); }); };
  $('fOk').onclick = function () { var p = pinPeriksa(); if (p) kirim(this, p); };
  if ($('fHps')) $('fHps').onclick = function () { kirim(this, ''); }; if ($('fNanti')) $('fNanti').onclick = formTutup; }
/* v6.17 C: akun tanpa email → kaitkan ke email (OTP) + PIN; foto lama dipindah ke akun email */
/* v6.60 butir 2: layar kunci – akun tanpa email TIDAK diputus, tetapi seluruh fitur (kamera, jelajah, foto, masukan, unduh data) ditutup sampai email berhasil ditautkan */
function layarKunci() { S.mode = 'kunci';   /* v7.09 butir 7: layar Menu digambar sesudah membaca simpanan, jadi dulu menimpa layar ini dan tombol Tautkan email tidak pernah terlihat */
  var h = $('bKembali'); if (h) h.classList.add('hide');
  app.innerHTML = '<div class="kartu" style="border:2px solid #F59E0B;background:#FFFBEB;color:#78350F"><h2>' + ik('kunci') + ' Fitur ditutup sementara</h2><div class="note" style="color:#78350F">Mulai ' + (infoBatas().tgl || 'sekarang') + ' akun harus memakai email. Akun Anda <b>tidak dihapus</b>: foto dan riwayat lama tetap aman dan ikut pindah. Tautkan email Anda (kode 6 angka dikirim ke email) agar Kamera, Jelajah, dan fitur lain terbuka kembali.</div><button class="btn lebar" id="wKait" style="margin-top:10px">' + ik('surat') + ' Tautkan email &amp; buat PIN</button><button class="btn o lebar" id="wKel" style="margin-top:6px">Keluar</button><div class="kakiH"><a href="privasi.html">Kebijakan privasi</a><a id="wHa">Hapus akun</a></div></div>';
  $('wHa').onclick = hapusAkun;
  $('wKait').onclick = kaitkanEmail;
  antreRingkas().then(function (a) { if (a.n && $('wKait')) $('wKait').insertAdjacentHTML('beforebegin', '<div class="note" id="wAntre" style="color:#78350F;margin-top:6px"><b>' + a.n + ' foto di HP ini belum terkirim.</b> Tetap aman, dan dikirim sendiri setelah email ditautkan.</div>'); }).catch(function (e) { console.warn('layarKunci', e); });
  $('wKel').onclick = function () { LS.removeItem('lapTok'); LS.removeItem('lapProf'); LS.removeItem('lapKunci'); S.t = ''; lMasuk(); };
}
/* offline: profil tersimpan dari sebelum batas tetap dikunci setelah batas (kecuali grace admin → batasMs = 0) */
function terkunciOffline(p) { return !!(p && p.tingkat === 'langsung' && p.batasMs && Date.now() >= p.batasMs); }
function kaitkanEmail() { if (!navigator.onLine) return toast('Perlu sinyal untuk mengaitkan email.', 4000);
  var P = S.prof || {}, email = '';
  formBuka('Tautkan akun ke email', '<div id="f1"><div class="note">Foto dan riwayat Anda ikut pindah ke akun email. Kode 6 angka dikirim ke email ini.</div>' +
    '<label>Email aktif</label><input id="fE" type="email" inputmode="email" autocomplete="email" maxlength="120"><label>Nama lengkap</label><input id="fN" maxlength="80" autocomplete="name" value="' + esc(P.nama === 'Tim Lapangan' ? '' : P.nama || '') + '"><label>Perusahaan atau instansi</label><input id="fI" maxlength="80" autocomplete="organization" value="' + esc(P.instansi === 'Lapangan' ? '' : P.instansi || '') + '">' +
    '<button type="button" class="btn lebar fUtama" id="fKirim">Kirim kode ke email</button></div>' +
    '<div id="f2" class="hide"><div class="note">Kode dikirim ke <b id="fEt"></b>. Periksa juga folder spam. <a id="fUbah">Ganti email</a></div><label>Kode 6 angka</label><input id="fK" inputmode="numeric" maxlength="6" autocomplete="one-time-code" class="fPin">' + PIN_ISI.replace('PIN (4–6 angka)', 'PIN baru (4–6 angka, boleh dikosongkan)') +
    '<button type="button" class="btn lebar fUtama hide" id="fJadi">Tautkan</button><button type="button" class="btn o lebar" id="fUlang">Kirim ulang kode</button></div>');
  var tahap = function (n) { $('f1').classList.toggle('hide', n !== 1); $('f2').classList.toggle('hide', n !== 2); $('fKirim').classList.toggle('hide', n !== 1); $('fJadi').classList.toggle('hide', n !== 2); formPesan(''); };
  var minta = function (b) { var nm = $('fN').value.trim(), ins = $('fI').value.trim(); email = $('fE').value.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(email)) { formPesan('Alamat email belum benar.'); return $('fE').focus(); } if (!nm) { formPesan('Isi nama lengkap.'); return $('fN').focus(); } if (!ins) { formPesan('Isi perusahaan atau instansi.'); return $('fI').focus(); }
    formPesan(''); formSibuk(b, 'Mengirim kode…'); api({ api: 'kaitKode', t: S.t, email: email, nama: nm, instansi: ins, jenis: P.jenis || '' }).then(function () { formSibuk(b); $('fEt').textContent = email; tahap(2); $('fK').focus(); }).catch(function (x) { formSibuk(b); formPesan(x.message); }); };
  $('fKirim').onclick = function () { minta(this); }; $('fUlang').onclick = function () { minta(this); }; $('fUbah').onclick = function () { tahap(1); $('fE').focus(); };
  $('fJadi').onclick = function () { var b = this, kode = $('fK').value.replace(/\D/g, ''); if (kode.length !== 6) { formPesan('Kode terdiri dari 6 angka.'); return $('fK').focus(); } var pin = pinPeriksa(true); if (pin === null) return;
    formPesan(''); formSibuk(b, 'Menautkan…');
    api({ api: 'kaitVerif', t: S.t, email: email, kode: kode, ua: navigator.userAgent.slice(0, 60) }).then(function (o) { if (!o.t) throw new Error(o.pesan || 'Akun belum aktif.'); simpanTok(o.t); simpanAkun(o); LS.setItem('lapMode', '1');
      var akhir = function (t) { formTutup(); toast('✓ Akun terkait ke ' + esc(email) + (o.fotoPindah ? ' · ' + o.fotoPindah + ' foto dipindah' : '') + t, 6000); muatProfil(); };
      if (!pin) return akhir(''); S.prof = Object.assign({}, S.prof, { email: email }); return api({ api: 'pinAtur', t: o.t, pin: pin, hapus: '' }).then(function () { akhir(' · PIN tersimpan'); }, function (x) { akhir(' · PIN belum tersimpan: ' + esc(x.message)); }); })
    .catch(function (x) { formSibuk(b); formPesan(x.message); $('fK').focus(); }); }; }
function simpanTok(t) { S.t = t; LS.setItem('lapTok', t); }
/* v6.79 butir 2: batas & masa tenggang dibaca dari pengaturan admin (profil server; batasMs 0 = masa tenggang aktif). Tanpa profil: nilai terakhir di HP ini, lalu bawaan 1 Jan 2027. */
var BATAS_BAWAAN = new Date('2027-01-01T00:00:00+08:00').getTime();
function infoBatas() { var ms = S.prof && S.prof.batasMs; if (ms == null) { var x = LS.getItem('lapBatasMs'); ms = x == null || isNaN(+x) ? BATAS_BAWAAN : +x; } ms = +ms;
  return { grace: ms === 0, lewat: ms > 0 && Date.now() >= ms, sisa: ms > 0 ? Math.max(0, Math.ceil((ms - Date.now()) / 86400000)) : null, tgl: ms > 0 ? new Date(ms).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Makassar' }) : '' }; }
function catatBatas(ms) { if (ms == null || isNaN(+ms)) return; try { LS.setItem('lapBatasMs', String(+ms)); } catch (e) { console.warn('lapBatasMs', e); } }
function lewatBatas() { return infoBatas().lewat; }
function tandaiModeLap(o) { if (o && (o.tingkat === 'lapangan' || o.tingkat === 'langsung')) LS.setItem('lapMode', '1'); else if (o && o.tingkat === 'penuh') LS.removeItem('lapMode'); }   /* v6.17 A: peluncur langsung ke Lapangan */
function layarMuat(t) { return '<div class="muatP">' + LOGO_MUAT + '<b>SASANDO</b><span>Sistem Analisis &amp; Sandingan Data Operasional</span><span>Satker Pelaksanaan Jalan Nasional</span><span>Wilayah II Provinsi NTT</span>' + GEL_MUAT + '<small>' + t + '</small></div>'; }   /* v6.21: layar muat seperti SASANDO utama; v7.17 butir 2: logo hidup */
function muatProfil(diam) { if (!diam) app.innerHTML = layarMuat('Memeriksa akun…');
  api({ api: 'cek', t: S.t, ua: navigator.userAgent.slice(0, 60) }).then(function (o) { catatBatas(o.batasMs); S.kunciT = o.wajib ? S.t : ''; if (o.wajib) { S.prof = o; if (diam) layar('menu'); layarKunci(); return; } S.prof = o; LS.setItem('lapProf', JSON.stringify(o)); tandaiModeLap(o); if (o.tingkat === 'lapangan' && o.email) simpanAkun(o); $('hdrU').textContent = o.nama + (o.tingkat === 'penuh' ? ' · akun SASANDO' : o.instansi ? ' · ' + o.instansi : ''); muatSetel(); if (diam && S.mode !== 'kunci') { kirimAntre(); ingatAkunKam(); } else lanjutAwal(); })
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
    return { jenis: 'email', sisa: sisa, judul: (B.grace ? 'Tautkan email Anda' : 'Akun wajib memakai email') + tag, teks: (B.grace ? 'Akun tanpa email masih bisa dipakai selama masa tenggang dari admin.' : 'Mulai ' + B.tgl + ' semua fitur ditutup sampai email dikaitkan (akun tidak dihapus).') + ' Tautkan email dan buat PIN sekarang agar foto & riwayat Anda tetap aman.', tbl: ik('surat') + ' Tautkan email sekarang', aksi: kaitkanEmail };
  }
  return { jenis: 'pin', judul: 'Akun belum punya PIN masuk cepat', teks: 'Buat PIN 4–6 angka agar bisa masuk cepat tanpa menunggu kode OTP email.', tbl: ik('kunci') + ' Buat PIN', aksi: function () { aturPin(false); } };
}
function ingatAkunKam() {
  var old = $('kIngat'); if (old) old.remove();
  var k = $('kam'); if (!k || S._tutupIngat) return;
  var st = statusIngatAkun(); if (!st) return;
  var d = document.createElement('div'); d.id = 'kIngat';
  d.innerHTML = '<div class="kiT"><b>' + st.judul + '</b></div><button id="kIngatA">' + (st.jenis === 'pin' ? 'Buat PIN' : 'Tautkan') + '</button><button id="kIngatX" aria-label="Tutup pengingat">✕</button>';
  k.appendChild(d);
  $('kIngatA').onclick = function (e) { e.stopPropagation(); st.aksi(); };
  $('kIngatX').onclick = function (e) { e.stopPropagation(); S._tutupIngat = 1; d.remove(); };
}
var AWAL = null, AWAL_TJ = null;   /* v4.76 J12: tujuan dari popup peta SASANDO (#m=jelajah&tj=lat,lon,nama) */
function lanjutAwal() { kainRapikan(); KIRIM = true; pindahIsi().catch(function (e) { console.warn('pindahIsi', e); }).then(function () { KIRIM = false; kirimAntre(); }); kirimMasukanAntre(); var m = AWAL; AWAL = null; layar(m || 'menu');
  if (AWAL_TJ && m === 'jelajah') { var x = AWAL_TJ; AWAL_TJ = null; var n = 0, t = setInterval(function () { n++; if (typeof JM !== 'undefined' && JM) { clearInterval(t); if (!S.idx) toast('Data offline belum diunduh – rute belum bisa dihitung; arah & jarak garis lurus tetap tampil.', 6000); try { setTujuan(x); } catch (e) { } } else if (n > 40) clearInterval(t); }, 250); } }
function lMenu() {
  kvGet('data').then(function (D) { S.data = S.data || D || null; return antreRingkas(); }).then(function (AR) { S.antreN = AR.n; if (S.mode === 'kunci') return; var jr = jaringan();
    var D = S.data, stIngat = statusIngatAkun();
    /* v7.00 butir 74: yang utama dulu; satu pengingat; pemeriksaan sensor, uji HP, PIN, dan keluar masuk Pengaturan */
    var umur = D ? Math.max(0, Math.floor((Date.now() - Date.parse(D.dibuat)) / 864e5)) : null, g0 = statusGps(), bk = LS.getItem('lapAtur') === '1';
    app.innerHTML = '<div class="mAtas"><b>Halo, ' + esc(S.prof.nama) + '</b><span>' + esc(S.prof.instansi || (S.prof.tingkat === 'penuh' ? 'Akun SASANDO' : '')) + '</span></div>' +
      '<div class="menu besar"><button class="btn" id="mK">' + ikL('kamera') + 'Kamera STA<small>foto bercap STA dan ruas</small></button><button class="btn" id="mJ">' + ikL('jelajah') + 'Jelajah<small>posisi, ruas, dan rute</small></button></div>' +
      '<div class="mStat"><button id="mGps" class="' + (S.pos ? g0.w : 'abu') + '">' + dawai('mDw') + '<b>' + (S.pos ? '±' + Math.round(S.pos.acc) + ' m' : 'GPS') + '</b><span>' + (S.pos ? 'GPS' : 'mulai saat dipakai') + '</span></button><button id="mD" class="' + (umur == null || umur > 14 ? 'kuning' : 'hijau') + '">' + ikL('tempayan') + '<b>' + (umur == null ? 'Belum ada' : umur === 0 ? 'Hari ini' : umur + ' hari') + '</b><span>umur data offline</span></button><button id="mA" class="' + (S.antreN ? 'kuning' : 'hijau') + '">' + ikL('truk') + '<b>' + S.antreN + '</b><span>belum terkirim</span></button></div>' +
      (stIngat ? '<div class="kartu ingat"><b>' + esc(stIngat.judul) + '</b><div class="note">' + stIngat.teks + '</div><button class="btn lebar" id="mIngat">' + stIngat.tbl + '</button></div>' : '') +
      (S.prof && S.prof.jenisTunggu ? '<div class="kartu"><b>Sebagian lapisan peta belum terbuka</b><div class="note">Terdaftar sebagai ' + esc(S.prof.jenis) + '. Longsoran, posko, dan program penanganan terbuka ' + (S.prof.tanpaEmail ? 'begitu akun ditautkan ke email' : 'setelah admin memulihkan jenis akun Anda') + ', lalu perbarui data offline. Kamera, STA, jembatan, kondisi jalan, dan IJD sudah bisa dipakai.</div></div>' : '') +
      /* v7.01 butir 1: antrean yang menunggu WiFi */
      (AR.wifi ? '<div class="kartu tungguW"><b>' + ik('wifi') + ' ' + AR.wifi + ' foto ' + (jr === 'wifi' ? 'dikirim lewat WiFi' : 'menunggu WiFi') + '</b><div class="note kirimP">' + (jr === 'wifi' ? 'Biarkan aplikasi terbuka sampai selesai.' : '') + '</div>' + (jr === 'wifi' ? '' : '<div class="note">' + (jr === 'seluler' ? 'HP sedang memakai data seluler. Buka lagi aplikasi ini setelah tersambung WiFi.' : jr === 'putus' ? 'Foto aman di HP. Buka lagi aplikasi ini setelah tersambung WiFi.' : 'Sudah tersambung WiFi? Ketuk tombol ini dan biarkan aplikasi terbuka.') + '</div>') + (jr === 'tak' ? '<button class="btn lebar" id="mW">Saya sudah di WiFi, kirim</button>' : '') + '</div>' : '') +
      (LS.getItem('lapKirimInfo') === '1' && !stIngat ? '<div class="kartu tungguW"><b>Foto kini dikirim saat ada WiFi</b><div class="note">Supaya paket data Anda tidak habis. Foto mendesak tetap bisa dikirim lewat tombol Kirim sekarang.</div><div class="plBar"><button class="btn" id="mKi">Mengerti</button><button class="btn o" id="mKu">Ubah pilihan</button></div></div>' : '') +
      '<div class="kartu mList"><button id="mT">' + ikL('kain') + '<span>Kain hari ini<small id="mTk">jalan yang Anda foto hari ini</small></span></button><button id="mS">' + ikL('gambar') + '<span>Foto saya</span></button><button id="mP">' + ikL('jejak') + '<span>Perjalanan</span></button><button id="mC">' + ikL('cap') + '<span>Cap foto dan logo</span></button><button id="mM">' + ikL('gong') + '<span>Kirim masukan atau kendala</span></button></div>' +
      '<details class="kartu mAtur"' + (bk ? ' open' : '') + '><summary>' + ikL('pasak') + ' Pengaturan dan bantuan</summary>' +
        '<div class="mSak"><label><input type="checkbox" id="sBunyi"' + (S.opsi.bunyi === false ? '' : ' checked') + '><span>Bunyi petikan saat memotret</span></label><label><input type="checkbox" id="sBunyiG"' + (S.opsi.bunyiGps === false ? '' : ' checked') + '><span>Bunyi saat GPS hijau<small>satu petikan dawai, paling cepat 20 detik sekali</small></span></label><label><input type="checkbox" id="sPrat"' + (S.opsi.pratPenuh ? ' checked' : '') + '><span>Buka pratinjau penuh sesudah memotret<small>cara lama: ketuk Lanjut sebelum foto berikutnya</small></span></label><label><input type="checkbox" id="sHemat"' + (hemat() ? ' checked' : '') + '><span>Hemat gerak<small>gambar tetap ada, hanya tidak bergerak; berlaku di HP ini</small></span></label></div><div class="mTmp">' + tampilIsi() + '</div>' +
        '<div class="mList"><button id="mInfo">' + ik('info') + '<span>Cara STA ditentukan</span></button><button id="mBt">' + ik('info') + '<span>Bantuan kamera, foto, dan akun<small>bisa dibuka tanpa sinyal</small></span></button><button id="mU">' + ik('hp') + '<span>Laporkan hasil uji HP</span></button>' + (S.prof && S.prof.tingkat === 'lapangan' ? '<button id="mPin">' + ik('kunci') + '<span>' + (S.prof.punyaPin ? 'Ubah atau hapus PIN' : 'Buat PIN masuk cepat') + '</span></button>' : '') + '</div><div id="mIzin"></div>' +
        '<div class="note" style="margin:8px 0">Data offline: ' + (D ? D.ruas.length + ' ruas, ' + D.jbt.length + ' jembatan, ' + D.lsr.length + ' longsoran, IJD ' + ((D.ijd || []).length) + ' jalur' + (D.ijdVer ? '' : ' (versi lama, perbarui)') + (S.idx && S.idx.ijdLewat && S.idx.ijdLewat.length ? ' · dilewati: ' + esc(S.idx.ijdLewat.join(', ')) : '') + ' · ' + (D.saring ? esc(D.saring.v) : 'seluruh NTT') + ' · diunduh ' + new Date(D.dibuat).toLocaleString('id-ID') : 'belum ada, unduh saat ada sinyal') + '.</div>' +
        '<div class="mList"><button id="mKs">' + ik('kunci') + '<span>Keluar sementara<small>akun dan data tetap di HP, masuk lagi satu ketukan</small></span></button><button id="mX">' + ik('keluar') + '<span>Keluar dan hapus dari HP ini<small>untuk HP pinjaman; berikutnya perlu PIN atau kode email</small></span></button>' + (S.prof && S.prof.tingkat !== 'penuh' ? '<button id="mHa">' + ik('hapus') + '<span>Hapus akun<small>akun dan data Anda dihapus dari SASANDO</small></span></button>' : '') + '<button id="mPr">' + ik('info') + '<span>Kebijakan privasi</span></button></div></details>';
    dawaiTulis($('mDw'), S.pos ? g0.w : '', S.pos && S.pos.acc); $('mT').onclick = function () { layar('kain'); }; kainHari(hariWitaK()).then(function (L) { var n = kainRingkas(L).U.length; if (n && $('mTk')) $('mTk').textContent = kmL(n / 10) + ' km jalan, ' + L.length + ' foto'; });
    $('sBunyi').onchange = function () { S.opsi.bunyi = this.checked; simpanOpsi(true); if (this.checked) petik(); }; $('sBunyiG').onchange = function () { S.opsi.bunyiGps = this.checked; simpanOpsi(true); suaraSiap(); }; tampilPasang(app); $('sPrat').onchange = function () { S.opsi.pratPenuh = this.checked; simpanOpsi(true); }; $('sHemat').onchange = function () { LS.setItem('lapHemat', this.checked ? '1' : '0'); hematTanda(); };
    app.querySelector('.mAtur').addEventListener('toggle', function () { LS.setItem('lapAtur', this.open ? '1' : '0'); });
    $('mGps').onclick = function () { mulaiGps(); toast('Mencari posisi…', 2500); var n = 0, t = setInterval(function () { if (S.pos || ++n > 12) { clearInterval(t); if (S.mode === 'menu') lMenu(); } }, 500); };
    $('mK').onclick = function () { JL.dariJel = 0; izinSensor(); layar('kamera'); }; $('mJ').onclick = function () { izinSensor(); layar('jelajah'); }; $('mD').onclick = pilihUnduhan;
    if (S.antreN) jagaRuang(); if (S.kirimKe) kirimProg(S.kirimKe[0], S.kirimKe[1]);
    if ($('mW')) $('mW').onclick = function () { this.disabled = true; kirimSekarang(false).then(function () { setTimeout(function () { if (S.mode === 'menu') lMenu(); }, 700); }); };
    if ($('mKi')) { $('mKi').onclick = function () { LS.setItem('lapKirimInfo', '2'); lMenu(); }; $('mKu').onclick = function () { LS.setItem('lapKirimInfo', '2'); layar('cap'); setTimeout(function () { var e = $('hKirim'); if (e) e.scrollIntoView(); }, 200); }; }
    if ($('mA')) $('mA').onclick = function () { layar('antre'); };
    $('mInfo').onclick = infoSta; $('mBt').onclick = bantuanBuka; izinTampil();
    $('mC').onclick = function () { layar('cap'); }; $('mS').onclick = function () { layar('fotosaya'); }; $('mP').onclick = function () { layar('perjalanan'); }; $('mM').onclick = function () { layar('masukan'); }; $('mU').onclick = function () { layar('ujihp'); };
    if ($('mIngat') && stIngat) $('mIngat').onclick = stIngat.aksi;
    if ($('mPin')) $('mPin').onclick = function () { aturPin(S.prof.punyaPin); };
    if ($('mHa')) $('mHa').onclick = hapusAkun; $('mPr').onclick = function () { location.href = 'privasi.html'; };
    $('mKs').onclick = function () { LS.setItem('lapKunci', '1'); lMasuk({ t: 'Keluar sementara – ketuk “Masuk lagi” untuk kembali.', inf: 1 }); };   /* v6.16 E3 */
    if (S.tawarPin && S.prof.tingkat === 'lapangan' && !S.prof.punyaPin) { S.tawarPin = 0; setTimeout(function () { if (S.mode === 'menu') aturPin(false); }, 600); }
    /* v7.00 butir 80: jumlah foto yang belum terkirim disebut dan ditawari Kirim dulu */
    $('mX').onclick = function () { Promise.all([idb('antre', 'readonly', function (s) { return s.count(); }), titikDaftar()]).then(function (hs) { var nt = hs[1].length, n = hs[0] || 0;
      formBuka('Keluar dan hapus dari HP ini', '<div class="note">Sesi, data offline, dan antrean dihapus dari HP ini. Foto yang sudah terkirim tetap ada di SASANDO.</div>' + (nt ? '<div class="msg err"><b>' + nt + ' titik yang dicatat di Jelajah belum terkirim dan akan hilang.</b></div>' : '') + (n ? '<div class="msg err"><b>' + n + ' foto atau video belum terkirim dan akan hilang.</b></div><button type="button" class="btn lebar fUtama" id="fKirimDulu">Kirim dulu</button>' : '') + '<button type="button" class="btn ' + (n ? 'o ' : 'fUtama ') + 'lebar" id="fYa">' + (n ? 'Tetap keluar, hapus ' + n + ' berkas' : 'Keluar dan hapus') + '</button><button type="button" class="btn o lebar" id="fBatal">Batal</button>');
      $('fBatal').onclick = formTutup; if ($('fKirimDulu')) $('fKirimDulu').onclick = function () { formTutup(); layar('antre'); antreDaftar().then(function (L) { kirimTanya(L, true); }); };
      $('fYa').onclick = function () { formTutup(); var t = S.t; api({ api: 'keluar', t: t }).catch(function (e) { console.warn('keluar', e); });
        LS.removeItem('lapTok'); LS.removeItem('lapProf'); LS.removeItem('lapKunci'); S.t = ''; S.data = null; S.idx = null; idb('kv', 'readwrite', function (s) { return s.clear(); }).then(function () { return antreKosong(); }).then(function () { lMasuk(); }); }; }); }; });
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
function palLabel() { var z = $('kbZ'), m = $('kbM'), p = $('kbP'), q = $('kbG'), vd = S.kamMode === 'video', kj = giatKejadian(S.giat);
  if (z) z.firstChild.textContent = zTeks(S.z || 1);
  if (m && m._vd !== vd) { m._vd = vd; m.innerHTML = '<span class="rl">' + ik(vd ? 'video' : 'kamera') + '</span>'; m.classList.toggle('on', vd); m.setAttribute('aria-label', vd ? 'Mode Video, ketuk untuk Foto' : 'Mode Foto, ketuk untuk Video'); }
  if (p) { p.firstChild.textContent = S.giat ? GIAT_PENDEK[S.giat] || pendek(S.giat, 12) : 'Kegiatan'; p.setAttribute('aria-label', S.giat ? 'Kegiatan: ' + S.giat : 'Pilih kegiatan'); }
  if (q) { q.classList.toggle('hide', !S.giat || kj); q.firstChild.textContent = S.prog ? S.prog + '%' : 'Progres'; q.setAttribute('aria-label', S.prog ? 'Progres ' + S.prog + ' persen' : 'Pilih progres'); } }
function zTeks(z) { return String(Math.round(z * 10) / 10).replace('.', ',') + '×'; }
function palTutup() { var P = $('kPal'); if (P) P.classList.add('hide'); if ($('kBar')) $('kBar').classList.remove('sembunyi'); PAL.w = ''; [].forEach.call(document.querySelectorAll('#kBar .kb'), function (b) { b.classList.remove('buka'); }); }
function palBuka(w, tombol) { var P = $('kPal'); if (!P) return; if (PAL.w === w) return palTutup(); PAL.w = w; tutupLembar(); [['kZoom', 'z'], ['kProg', 'p'], ['kPkt', 'k']].forEach(function (x) { var e = $(x[0]); if (e) e.style.display = x[1] === (w === 'g' ? 'p' : w) ? 'flex' : 'none'; }); $('kProg').classList.toggle('hanyaPg', w === 'g'); if (w === 'k') paketPalet(); if (w === 'p' || w === 'g') giatTulis(); $('kBar').classList.add('sembunyi'); P.classList.remove('hide'); [].forEach.call(document.querySelectorAll('#kBar .kb'), function (b) { b.classList.toggle('buka', b === tombol); }); }
function palPasang() { $('kPalX').onclick = palTutup; $('kbJ').onclick = function () { S.ketSimpan = $('kKet').value; JL.dariJel = 0; layar('jelajah'); }; $('kbS').onclick = senter; $('kbM').onclick = function () { modeKamera(S.kamMode === 'video' ? 'foto' : 'video'); }; kendaliTahan(); lembarPasang(); if (S.ketSimpan) { $('kKet').value = S.ketSimpan; S.ketSimpan = ''; } paketLabel(); [['kbZ', 'z'], ['kbP', 'p'], ['kbG', 'g'], ['kbK', 'k']].forEach(function (x) { var b = $(x[0]); if (b) b.onclick = function () { palBuka(x[1], b); }; });
  var P = $('kPal'); if (P) P.onclick = function (e) { var t = e.target; while (t && t !== P && t.tagName !== 'BUTTON') t = t.parentNode; if (!t || t === P || t.id === 'kProgM' || t.id === 'kPalX' || t.hasAttribute('data-g')) return; setTimeout(function () { palLabel(); palTutup(); }, 180); };   /* pilih salah satu → palet menutup; "Tahan/1×/Urut" tetap terbuka */
  palTutup(); palLabel(); }
/* ---------- v7.04 butir 36: kegiatan pada foto. Dipilih sekali, bertahan sampai diganti; tidak wajib. Daftarnya dari admin (ikut data offline), isian sendiri diingat di HP ini */
var GIAT_BAWAAN = ['Pengendalian tanaman', 'Pembersihan saluran', 'Kejadian longsor', 'Kejadian lubang', 'Penambalan lubang', 'Pengecatan jembatan'];   /* v7.18 butir 12 (PEMILIK): urut dari yang paling sering; sama dengan LAP_GIAT_BAWAAN di Lapangan.gs */
var GIAT_LAMA = ['Potong rumput', 'Tambal lubang', 'Bersih saluran dan bahu', 'Longsoran', 'Jembatan', 'Posko'], GIAT_GANTI = { 'Potong rumput': 'Pengendalian tanaman', 'Bersih saluran dan bahu': 'Pembersihan saluran', 'Tambal lubang': 'Penambalan lubang' };
var GIAT_PENDEK = { 'Pengendalian tanaman': 'Tanaman', 'Pembersihan saluran': 'Saluran', 'Kejadian longsor': 'Longsor', 'Kejadian lubang': 'Lubang', 'Penambalan lubang': 'Tambal', 'Pengecatan jembatan': 'Cat jembatan' };
function giatKejadian(n) { return /^kejadian /i.test(n || ''); }   /* laporan kejadian tidak memakai progres */
function giatRapi(t) { return String(t == null ? '' : t).replace(/[<>|\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40); }
S.giat = giatRapi(LS.getItem('lapGiat') || ''); S.giat = GIAT_GANTI[S.giat] || S.giat; if (giatKejadian(S.giat)) S.prog = '';
function giatDaftar() { var L = S.data && S.data.cfg && S.data.cfg.giat; if (L && L.join('|') === GIAT_LAMA.join('|')) L = null;   /* data offline yang diunduh sebelum v7.18 masih memuat daftar bawaan lama */ return (L && L.length ? L : GIAT_BAWAAN).map(giatRapi).filter(Boolean); }
function giatLain() { try { var L = JSON.parse(LS.getItem('lapGiatLain') || '[]'); return (Array.isArray(L) ? L : []).map(giatRapi).filter(Boolean).slice(0, 3); } catch (e) { console.warn('lapGiatLain', e); return []; } }
/* jenis pekerjaan dari nama paket di ruas ini (hanya akun yang menerima daftar paket) */
function giatJenis(n) { n = String(n || '').toUpperCase(); var A = [[/PEMELIHARAAN RUTIN/, 'Pemeliharaan rutin'], [/PENGGANTIAN JEMBATAN/, 'Penggantian jembatan'], [/PEMBANGUNAN JEMBATAN/, 'Pembangunan jembatan'], [/(REHAB|PEMELIHARAAN BERKALA|PRESERVASI) JEMBATAN/, 'Rehabilitasi jembatan'], [/LONGSOR/, 'Penanganan longsoran'], [/PEMBANGUNAN JALAN/, 'Pembangunan jalan'], [/PELEBARAN/, 'Pelebaran jalan'], [/REKONSTRUKSI/, 'Rekonstruksi jalan'], [/PRESERVASI/, 'Preservasi jalan']]; for (var i = 0; i < A.length; i++) if (A[i][0].test(n)) return A[i][1]; return ''; }
function giatPaket() { var o = {}, D = giatDaftar(); return paketUsul().map(function (p) { return giatJenis(p.n); }).filter(function (x) { if (!x || o[x] || D.indexOf(x) >= 0) return false; o[x] = 1; return true; }).slice(0, 3); }
function giatPilih(v) { v = giatRapi(v); S.giat = v; if (!v || giatKejadian(v)) S.prog = ''; LS.setItem('lapGiat', v); giatTulis(); progTulis(); lapisan(); }
function giatIsi() { var L = giatLain(), D = giatDaftar(), U = giatPaket().concat(L).filter(function (x, i, A) { return D.indexOf(x) < 0 && A.indexOf(x) === i; });
  formBuka('Pekerjaan lainnya', '<label>Nama pekerjaan (paling banyak 40 huruf)</label><input id="gT" maxlength="40" autocomplete="off" placeholder="mis. Pengecoran abutment" value="' + esc(S.giat && D.indexOf(S.giat) < 0 ? S.giat : '') + '">' + (U.length ? '<div class="tkC" id="gU">' + U.map(function (x) { return '<button type="button" data-u="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div>' : '') + '<button type="button" class="btn lebar fUtama" id="gOk">Pakai</button><button type="button" class="btn o lebar" id="gBt">Batal</button>');
  [].forEach.call(document.querySelectorAll('#gU button'), function (b) { b.onclick = function () { formTutup(); giatPilih(b.getAttribute('data-u')); }; });
  $('gBt').onclick = formTutup; $('gOk').onclick = function () { var v = giatRapi($('gT').value); if (v.length < 3) { formPesan('Tulis nama pekerjaannya, paling sedikit 3 huruf.'); return $('gT').focus(); } if (D.indexOf(v) < 0) LS.setItem('lapGiatLain', JSON.stringify([v].concat(giatLain().filter(function (x) { return x.toLowerCase() !== v.toLowerCase(); })).slice(0, 3))); formTutup(); giatPilih(v); }; }
function giatTulis() { var e = $('kGiat'); if (!e) return; var A = giatDaftar(), b = function (v, t, k) { return '<button type="button" data-g="' + esc(v) + '" class="gi' + (k || '') + (v === S.giat && v ? ' on' : '') + '">' + esc(t || v) + '</button>'; };
  if (S.giat && A.indexOf(S.giat) < 0) A.push(S.giat);
  e.innerHTML = A.map(function (v) { return b(v); }).join('') + '<button type="button" data-g="+" class="gi lain">Pekerjaan lainnya…</button>' + (S.giat ? '<button type="button" data-g="" class="gi tanpa">Tanpa kegiatan</button>' : '');
  [].forEach.call(e.querySelectorAll('[data-g]'), function (x) { x.onclick = function () { var v = x.getAttribute('data-g'); if (v === '+') return giatIsi(); giatPilih(v); }; });
  var pg = $('kPgB'); if (pg) pg.classList.toggle('hide', !S.giat || giatKejadian(S.giat)); palLabel(); }
function progModeNama() { return { kosong: 'Sekali', tahan: 'Tahan', urut: 'Urut' }[S.opsi.progMode] || 'Sekali'; }
function progTulis() { var k = $('kProg'); if (!k) return; palLabel(); [].slice.call(k.querySelectorAll('button[data-p]')).forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-p') === S.prog); }); var m = $('kProgM'); if (m) { m.textContent = progModeNama(); m.classList.toggle('on', S.opsi.progMode === 'tahan' || S.opsi.progMode === 'urut'); } }
function progPasang() { var kk = $('kProg'); if (!kk) return; kk.innerHTML = '<div id="kGiat"></div><div id="kPgB" class="hide"></div>'; var k = $('kPgB');
  if (S.prog && S._progT && Date.now() - S._progT > progIdleMs()) S.prog = '';   /* lama tidak memotret → jangan membawa progres lama ke pekerjaan lain */
  k.innerHTML = ['0', '50', '100'].map(function (v) { return '<button data-p="' + v + '" class="pg" aria-label="Progres ' + v + ' persen">' + v + '%</button>'; }).join('') + '<span class="pgS">' + ['25', '75'].map(function (v) { return '<button data-p="' + v + '" aria-label="Progres ' + v + ' persen">' + v + '</button>'; }).join('') + '</span><button id="kProgM" class="pgM" aria-label="Cara pilihan progres"></button>';
  [].slice.call(k.querySelectorAll('button[data-p]')).forEach(function (b) { b.onclick = function () { var v = b.getAttribute('data-p'); S.prog = S.prog === v ? '' : v; S._progT = Date.now(); progTulis(); lapisan(); }; });
  $('kProgM').onclick = function () { var u = ['kosong', 'tahan', 'urut']; S.opsi.progMode = u[(u.indexOf(S.opsi.progMode || 'kosong') + 1) % 3]; simpanOpsi(true); progTulis();
    toast({ kosong: 'Progres: sekali pakai – kembali kosong setelah memotret.', tahan: 'Progres: ditahan – tetap sampai Anda ganti.', urut: 'Progres: urut 0 → 50 → 100, lalu kosong untuk lokasi berikutnya.' }[S.opsi.progMode], 3500); };
  giatTulis(); progTulis(); }
/* v7.00 butir 67: foto terhubung ke paket (hanya akun SASANDO yang menerima daftar paket). '' = usulan otomatis menurut ruas, '-' = tanpa paket */
function paketUsul() { var K = lokasi(S.kini), A = (S.data && S.data.paket || []).filter(function (k) { return K.pk.indexOf(k.k) >= 0; }); A = A.slice().sort(function (a, b) { return (a.fis >= 99.995 ? 1 : 0) - (b.fis >= 99.995 ? 1 : 0); }); return A; }
function paketFoto() { if (!S.prof || S.prof.tingkat !== 'penuh' || S.pktPilih === '-') return ''; if (S.pktPilih) return S.pktPilih; var A = paketUsul(); return A.length ? A[0].k : ''; }
function paketLabel() { var b = $('kbK'); if (!b) return; var ada = S.prof && S.prof.tingkat === 'penuh' && S.data && (S.data.paket || []).length; b.classList.toggle('hide', !ada); if (!ada) return; var k = paketFoto(); b.lastChild.textContent = k || 'Paket'; b.classList.toggle('on', !!S.pktPilih); b.setAttribute('aria-label', k ? 'Foto untuk paket ' + k : 'Pilih paket'); }
function paketPalet() { var e = $('kPkt'); if (!e) return; var A = paketUsul(), kini = paketFoto(), lain = (S.data.paket || []).filter(function (k) { return A.indexOf(k) < 0; });
  e.innerHTML = '<select id="kPkS" aria-label="Paket untuk foto ini"><option value="">Otomatis menurut ruas' + (A.length ? ' (' + esc(A[0].k) + ')' : '') + '</option><option value="-"' + (S.pktPilih === '-' ? ' selected' : '') + '>Tanpa paket</option>' + [['Di ruas ini', A], ['Paket lain', lain]].map(function (g) { return g[1].length ? '<optgroup label="' + g[0] + '">' + g[1].map(function (k) { return '<option value="' + esc(k.k) + '"' + (S.pktPilih === k.k ? ' selected' : '') + '>' + esc(k.k + ' ' + pendek(k.n, 44)) + (k.ta ? ' (TA ' + k.ta + ')' : '') + '</option>'; }).join('') + '</optgroup>' : ''; }).join('') + '</select>';
  $('kPkS').onchange = function () { S.pktPilih = this.value; paketLabel(); palTutup(); var k = paketFoto(); toast(k ? 'Foto berikutnya dicatat untuk paket ' + esc(k) + '.' : 'Foto berikutnya tanpa paket.', 2500); }; }
function progSetelahFoto() { var m = S.opsi.progMode || 'kosong'; if (!S.prog) return; S._progT = Date.now(); if (m === 'tahan') return; S.prog = m === 'urut' ? (PROG_LANJUT[S.prog] || '') : ''; progTulis(); lapisan(); }
function opsiBawaan() { return { letak: 'kiri', ukuran: 'sedang', sta: 'tepat', peta: true, jbt: true, arah: true, kirim: true, simpanOto: !IOS, capNama: true, capInst: true, capTeks: '',
  bunyi: true, pratPenuh: false, logoPos: 'ki', logoUk: 'sedang', logoAlpha: 0, logoPutih: false, logoAmbang: 235, sasPos: 'ka2', sasUk: 'sedang', sasAlpha: 0, rotMan: 'auto', kotakAlpha: 28, kirimMode: 'wifi', petaKam: 'jalan', waktu: 'jam', petaArah: 'utara', koord: 'dec', progMode: 'kosong', gaya: 'oto', ukTombol: 'sedang', bunyiGps: true }; }
/* v7.01 butir 1: pilihan lama dipetakan – otomatis 10 detik → WiFi, manual dan tidak → jangan unggah */
function normKirim(m, k) { return m === 'wifi' || m === 'langsung' || m === 'tidak' ? m : m === 'manual' || k === false ? 'tidak' : 'wifi'; }
S.opsi = Object.assign(opsiBawaan(), S.opsi); if (/"kirimMode":"(tunda|manual)"/.test(LS.getItem('lapOpsi') || '') && !LS.getItem('lapKirimInfo')) LS.setItem('lapKirimInfo', '1');   /* 1 = beri tahu sekali di menu */
S.opsi.kirimMode = normKirim(S.opsi.kirimMode, S.opsi.kirim);
function simpanOpsi(kirim) { LS.setItem('lapOpsi', JSON.stringify(S.opsi)); if (kirim && S.t && navigator.onLine) api({ api: 'setel', t: S.t, simpan: JSON.stringify(S.opsi) }).catch(function () { }); }
function muatSetel() { if (!S.t || !navigator.onLine) return; api({ api: 'setel', t: S.t }).then(function (o) { if (o.setel && Object.keys(o.setel).length) { delete o.setel.logoId; delete o.setel.logoMati; S.opsi = Object.assign(opsiBawaan(), S.opsi, o.setel); S.opsi.kirimMode = normKirim(o.setel.kirimMode || S.opsi.kirimMode, o.setel.kirim); simpanOpsi(); } }).catch(function () { });
  api({ api: 'logo', t: S.t }).then(function (o) { if (o.data) { kvSet('logo', o.data); pasangLogo(o.data); } else if (o.mati) { kvSet('logo', ''); S.logo = null; toast('Logo Anda dinonaktifkan admin.', 5000); } }).catch(function () { }); }
function pasangLogo(d) { if (!d) { S.logo = null; return; } var im = new Image(); im.onload = function () { S.logo = im; tataPratinjau(); gambarPvCap(); }; im.src = d; }
kvGet('logo').then(function (d) { if (d) pasangLogo(d); }).catch(function () { });
function lKamera() {
  app.innerHTML = '';
  var d = document.createElement('div'); d.id = 'kam'; if (/Android/i.test(navigator.userAgent)) d.className = 'and';
  d.innerHTML = '<video id="kv" playsinline muted autoplay></video><canvas id="kOv"></canvas><div id="kamPeta" class="hide"></div>' +
    '<div id="kamAtas" class="kaca"><button id="kX" aria-label="Kembali"><span class="rl">' + ik('kembali') + '</span></button><span class="kSt"><span id="kGps">GPS…</span>' + dawai('kDw') + '<small id="kRotB">foto tegak</small></span><button id="kLn" aria-label="Lainnya: keterangan, paket, dan pengaturan"><span class="rl">' + ik('lain') + '</span></button></div>' +
    '<div id="kamInfo" class="perlu"><div class="sta" id="kS">STA –</div><div class="ru" id="kR">Menunggu GPS…</div><div id="kD" class="ket2"></div><div class="jb" id="kJ"></div></div>' +
    '<div id="kPal" class="hide"><div id="kZoom"></div><div id="kProg"></div><div id="kPkt"></div><button id="kPalX" class="kPx" aria-label="Tutup pilihan">' + ik('tutup') + '</button></div>' +
    /* v7.18 butir 4: satu baris pilihan. .th = bisa ditahan lalu digeser */
    '<div id="kBar"><button id="kbZ" class="kb th" aria-label="Zoom"><span class="rl">1×</span></button><button id="kbP" class="kb th" aria-label="Pilih kegiatan"><span>Kegiatan</span></button><button id="kbG" class="kb th hide" aria-label="Pilih progres"><span>Progres</span></button><button id="kbM" class="kb bl"></button></div>' +
    '<div id="kamBawah"><div id="kamGal" class="rl" role="button" title="Foto terakhir dan antrean"><i id="kN" class="hide"></i></div><button id="jepret" aria-label="Ambil foto">' + RANA + '</button><div id="kKanan" class="kaca"><button id="kbS" class="bl hide" aria-label="Senter"><span class="rl">' + ik('senter') + '</span></button><button id="kbJ" class="bl" aria-label="Buka Mode Jelajah"><span class="rl">' + ik('jelajah') + '</span></button></div></div>' +
    /* v7.18 butir 5: palet Lainnya */
    '<div id="kLain" class="kaca lembar hide" role="group" aria-label="Lainnya"><div class="lmG"><button id="kbT">' + ik('pesan') + '<span>Keterangan</span></button><button id="kbK" class="hide">' + ik('paket') + '<span>Paket</span></button><button id="kBalik" aria-label="Balik kamera depan atau belakang">' + ik('balik') + '<span>Balik kamera</span></button><button id="kRot" aria-label="Orientasi foto">' + ik('putar') + '<span>Orientasi</span></button><button id="kArah"><i id="kArahT"></i><span>Arah peta</span></button><button id="kO" aria-label="Cap foto dan logo">' + ik('atur') + '<span>Cap dan logo</span></button><button id="kTampil" aria-label="Gaya dan ukuran tombol">' + ik('tampil') + '<span>Tampilan</span></button></div></div>' +
    '<div id="kKetP" class="kaca lembar atas hide"><label for="kKet">Keterangan foto (boleh kosong)</label><div class="lmB"><input id="kKet" placeholder="mis. retak tepi" maxlength="120" enterkeyhint="done"><button id="kKetX">Selesai</button></div></div>' +
    '<div id="kBaris"><span id="kJar" class="hide"></span><span id="kKilat" class="hide"></span></div><div id="kRec"></div><input type="file" id="kF" accept="image/*" capture="environment" class="hide">';
  document.body.appendChild(d);
  $('kX').onclick = function () { var j = JL.dariJel; JL.dariJel = 0; layar(j ? 'jelajah' : 'menu'); }; $('kX').setAttribute('aria-label', JL.dariJel ? 'Kembali ke Jelajah' : 'Kembali ke menu'); $('kO').onclick = function () { layar('cap'); }; $('jepret').onclick = function () { if (S.kamMode === 'video') videoTombol(); else jepret(); }; var iv = document.createElement('button'); iv.id = 'kIvl'; iv.onclick = ivlPanel; iv.className = 'th'; iv.innerHTML = '<span></span>'; $('kamAtas').insertBefore(iv, $('kLn')); S.ivlOto = false; S._ivlB = null; ivlTulis(); tandaGps(); clearInterval(S._gpsTik); S._gpsTik = setInterval(function () { if (S.mode !== 'kamera') return clearInterval(S._gpsTik); tandaGps(); }, 2000); S.kamMode = 'foto'; $('kamGal').onclick = function () { var x = S._fotoAkhir; if (x) pratinjau({ url: x.url, blob: x.blob, nama: x.nama, meta: x.meta, uid: x.uid, baru: true }); else layar('antre'); }; d.addEventListener('pointerdown', suaraSiap, { passive: true }); kamAngka();
  $('kBalik').onclick = balikKamera; $('kBalik').classList.toggle('on', !!S.kamDepan);
  if ($('kF')) $('kF').setAttribute('capture', S.kamDepan ? 'user' : 'environment');
  ingatAkunKam();
  var rl = { auto: ' otomatis', '0': ' tegak', datar: ' mendatar', '90': ' mendatar', '270': ' mendatar' }, ur = ['auto', '0', 'datar'];
  $('kRot').onclick = function () { S.opsi.rotMan = ur[(ur.indexOf(S.opsi.rotMan) + 1) % 3]; simpanOpsi(); putarInfo(); toast('Orientasi foto:' + rl[S.opsi.rotMan], 1800); };
  var arahTulis = function () { var h = S.opsi.petaArah === 'hadap'; $('kArahT').innerHTML = h ? ik('utara') : ik('jelajah'); $('kArah').setAttribute('aria-label', h ? 'Peta mengikuti arah hadap – ketuk untuk kunci utara' : 'Peta utara di atas – ketuk untuk kunci arah hadap'); $('kArah').classList.toggle('on', h); };
  arahTulis(); d.addEventListener('click', izinSensor, { once: true }); $('kArah').onclick = function () { izinSensor(); S.opsi.petaArah = S.opsi.petaArah === 'hadap' ? 'utara' : 'hadap'; arahTulis(); simpanOpsi(true); lapisan();
    toast(S.kompas == null ? (S.tanpaKompas ? 'HP ini tanpa kompas – peta tetap utara di atas.' : 'Kompas HP belum terbaca – peta tetap utara di atas.') : S.opsi.petaArah === 'hadap' ? 'Arah hadap dikunci: peta yang berputar.' : 'Utara dikunci: penunjuk arah yang berputar.', 3000); };
  progPasang(); pasangSentuh(d); zoomTombol(); palPasang(); $('kKet').oninput = lapisan; tampilTerap(); tahanTip(); $('kv').addEventListener('loadedmetadata', lapisan); $('kv').addEventListener('resize', lapisan);
  S._kamSwap = false; S._kamMap = null;
  S.lvl = 0; capTanda();   /* v7.00 butir 64: cap selalu lengkap setiap Kamera dibuka */
  mulaiGps(); kompasMulai(); wake(true); S.rot = 0; putarInfo(); if (!S._periksaKam) { S._periksaKam = 1; setTimeout(function () { if (S.mode === 'kamera') periksaIzin(); }, 1500); }
  if (S.stream && S.stream.getTracks().some(function (t) { return t.readyState === 'live'; })) { clearTimeout(S.streamT); $('kv').srcObject = S.stream; setTimeout(zoomSiap, 0); }
  else bukaStreamKamera();
  $('kF').onchange = function () { var f = this.files[0]; if (!f) return; var img = new Image(); img.onload = function () { stempel(img, img.naturalWidth, img.naturalHeight, 0); URL.revokeObjectURL(img.src); }; img.src = URL.createObjectURL(f); this.value = ''; };
  idb('antre', 'readonly', function (s) { return s.openCursor(null, 'prev'); }).then(function (c) { var x = c && c.value; if (x && x.thumb && $('kamGal')) $('kamGal').style.backgroundImage = 'url(' + x.thumb + ')'; });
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
/* v7.00 butir 81 */
function senterBisa() { var t = zoomTrek(), c = {}; try { c = t && t.getCapabilities ? t.getCapabilities() : {}; } catch (e) { console.warn('senter', e); } return !!c.torch; }
function senterTanda() { var b = $('kbS'); if (!b) return; b.classList.toggle('hide', !senterBisa()); b.classList.toggle('on', !!S.senter); b.setAttribute('aria-label', S.senter ? 'Matikan senter' : 'Nyalakan senter'); }
function senter() { var t = zoomTrek(); if (!t) return; var mau = !S.senter; t.applyConstraints({ advanced: [{ torch: mau }] }).then(function () { S.senter = mau; senterTanda(); }).catch(function () { toast('Senter tidak bisa dinyalakan di HP ini.', 3000); }); }
/* foto resolusi penuh lewat ImageCapture; bila HP tidak mendukung atau arahnya berbeda dari pratinjau, dipakai bingkai video */
function fotoPenuh(v, lanjut) { var t = zoomTrek(), biasa = function () { lanjut(v, v.videoWidth, v.videoHeight); }; if (!S.opsi.fotoPenuh || S.kamDepan || !t || !window.ImageCapture || !window.createImageBitmap) return biasa(); var selesai = 0, jam = setTimeout(function () { if (!selesai) { selesai = 1; biasa(); } }, 4000);
  new ImageCapture(t).takePhoto().then(function (b) { return createImageBitmap(b); }).then(function (g) { if (selesai) return; selesai = 1; clearTimeout(jam); if ((g.width > g.height) !== (v.videoWidth > v.videoHeight) || g.width < v.videoWidth) return biasa(); lanjut(g, g.width, g.height); }).catch(function (e) { console.warn('takePhoto', e); if (!selesai) { selesai = 1; clearTimeout(jam); biasa(); } }); }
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
/* v7.01 butir 6: peta kamera Jalan atau Satelit. Pilihan disimpan dan dipakai juga oleh peta kecil di pratinjau dan cap foto */
var SAT_URL = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
function petaKam() { return S.opsi.petaKam === 'satelit' ? 'satelit' : 'jalan'; }
function kamPetaPilih(j, diam) { if (!diam) { if (j === 'satelit' && !navigator.onLine) toast('Citra satelit perlu sinyal. Bagian yang belum pernah dimuat memakai peta jalan.', 3500); S.opsi.petaKam = j; simpanOpsi(true); lapisan(); }
  if (S._kamMap && S._kamOsm) { var a = j === 'satelit' ? S._kamSat : S._kamOsm, b = j === 'satelit' ? S._kamOsm : S._kamSat; if (S._kamMap.hasLayer(b)) S._kamMap.removeLayer(b); if (!S._kamMap.hasLayer(a)) { a.addTo(S._kamMap); a.bringToBack(); } }
  [].forEach.call(document.querySelectorAll('#kPetaJ button'), function (x) { var y = x.getAttribute('data-p') === j; x.classList.toggle('on', y); x.setAttribute('aria-pressed', y ? 'true' : 'false'); }); }
function kamSwap(on) {
  var k = $('kam'), p = $('kamPeta'); if (!k || !p) return;
  S._kamSwap = !!on; k.classList.toggle('swap', S._kamSwap); p.classList.toggle('hide', !S._kamSwap);
  if (S._kamSwap && typeof L !== 'undefined') {
    if (!S._kamMap) {
      var lat = S.pos ? S.pos.lat : -9.9, lon = S.pos ? S.pos.lon : 124.2;
      S._kamMap = L.map('kamPeta', { zoomControl: false, preferCanvas: true }).setView([lat, lon], 16);
      S._kamOsm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { crossOrigin: true, maxZoom: 19, attribution: '© OpenStreetMap' }); S._kamSat = L.tileLayer(SAT_URL, { crossOrigin: true, maxZoom: 19, attribution: '© Esri' });
      var pj = document.createElement('div'); pj.id = 'kPetaJ'; pj.innerHTML = '<button data-p="jalan">Jalan</button><button data-p="satelit">Satelit</button>'; p.appendChild(pj); L.DomEvent.disableClickPropagation(pj);
      [].forEach.call(pj.querySelectorAll('button'), function (b) { b.onclick = function () { kamPetaPilih(b.getAttribute('data-p')); }; }); kamPetaPilih(petaKam(), true);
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
  var swp = k.classList.contains('swap'), tegak = kh >= kw && !swp, info = $('kamInfo'), tk = $('kBar') && $('kBar').getBoundingClientRect(), bwh = tk && tk.height ? Math.round(kh - (tk.top - k.getBoundingClientRect().top)) + 6 : 150, ats = tegak ? 64 + (info && info.classList.contains('perlu') ? 30 : 0) : 0, ah = tegak ? kh - ats - bwh : kh; lnTanda();   /* v7.00 butir 76: foto berada di antara baris tombol atas dan baris pilihan, tidak tertutup keduanya */
  if (v) { v.style.top = tegak ? ats + 'px' : ''; v.style.height = tegak ? ah + 'px' : ''; }
  var sc = Math.min(kw / vw, ah / vh), fw = Math.round(vw * sc), fh = Math.round(vh * sc), dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.style.left = Math.round((kw - fw) / 2) + 'px'; cv.style.top = Math.round(ats + (ah - fh) / 2) + 'px'; cv.style.width = fw + 'px'; cv.style.height = fh + 'px';
  if (cv.width !== Math.round(fw * dpr) || cv.height !== Math.round(fh * dpr)) { cv.width = Math.round(fw * dpr); cv.height = Math.round(fh * dpr); }
  var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, fw, fh);
  var zd = S.zd || 1, tf = []; if (S.kamDepan) tf.push('scaleX(-1)'); if (zd > 1) tf.push('scale(' + zd + ')');
  if (v) { v.style.transform = tf.join(' '); v.style.clipPath = zd > 1 ? 'inset(' + (ah - fh / zd) / 2 + 'px ' + (kw - fw / zd) / 2 + 'px)' : ''; }
  var rot = rotFoto(), samping = rot === 90 || rot === 270, W = samping ? fh : fw, H = samping ? fw : fh;
  c.translate(fw / 2, fh / 2); c.rotate((rot === 90 ? 90 : rot === 270 ? -90 : rot === 180 ? 180 : 0) * Math.PI / 180); c.translate(-W / 2, -H / 2);
  gambarCap(c, W, H, S.kini || {}, ($('kKet') && $('kKet').value || '').trim(), hariWita(new Date())); }
function capKaki() { var O = S.opsi, a = ['SASANDO · Satker PJN Wilayah II NTT']; if (O.capNama && S.prof && S.prof.nama) a.push(S.prof.nama); if (O.capInst && S.prof && S.prof.instansi) a.push(S.prof.instansi); if (O.capTeks) a.push(O.capTeks); return a.join(' · '); }
function ubinPrefetch(o) { if (!o || !o.lat || S.opsi.petaDasar === false || !navigator.onLine) return; var P = S._ubinP; if (P && Math.abs(P[0] - o.lat) < 3e-4 && Math.abs(P[1] - o.lon) < 3e-4) return; S._ubinP = [o.lat, o.lon];   /* v6.17 E: ±30 m */
  try { var cv = document.createElement('canvas'); cv.width = cv.height = 64; petaDasar(cv.getContext('2d'), 0, 0, 64, o.lat, o.lon, 300); } catch (e) { } }
function perbarui() { var o = hitung(); S.kini = o; ubinPrefetch(o);
  /* v7.04 butir 34: rute dan rekaman perjalanan jalan terus di layar mana pun, dulu hanya di Jelajah */
  if (JL.trip || JL.rute) try { ruteMaju(o); tripCatat(o); tripLewat(o); } catch (e) { console.warn('perjalanan', e); }
  if (S.mode === 'kamera' && $('kS')) { var L = lokasiTeks(o), Kn = lokasi(o);
    tandaGps(); ivlTulis(); ivlCek(o); cincin(Kn); paketLabel();
    $('kS').textContent = L.sta; $('kR').innerHTML = '<span class="' + (L.warna === 'luar' ? 'luar' : '') + '">' + esc(L.ruas) + '</span>';
    $('kD').textContent = o && o.lat ? fmtKoordL(o.lat, o.lon, S.opsi.koord) + (Kn.arah ? ' · Arah ' + Kn.arah : '') : '';
    var jd = o && o.sta != null && Kn.jenis === 'nasional' ? jbtDepan(o, 300) : null; $('kJ').innerHTML = o && o.diAtas && Kn.jenis === 'nasional' ? 'Di atas jembatan ' + esc(o.diAtas.n) + ' (STA ' + fmtSta(o.diAtas.sta) + ')' : jd ? 'Jembatan ' + esc(jd.n) + ' di STA ' + fmtSta(jd.sta) + ' (±' + Math.round(Math.abs(jd.sta - o.sta)) + ' m)' : '';
    $('kamInfo').classList.toggle('perlu', !!$('kJ').textContent || L.warna === 'luar'); $('kamInfo').classList.toggle('jauh', L.warna === 'luar');
    tataPratinjau(); }
  if (S.mode === 'jelajah') jelPerbarui(o); else if (S.mode === 'menu') gpsMenu(); }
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
function izinAmbil(lagi) { var g = statusGps();
  if (g.w === 'merah') { if (Date.now() - (S._izinT || 0) < 3000) return true; tanya('Lokasi belum akurat', esc(g.t) + '. STA di foto bisa salah. Sebaiknya tunggu sampai tandanya hijau.', 'Tetap ambil', function () { S._izinT = Date.now(); lagi(); }); return false; }
  if (g.w === 'kuning') toast('⚠ Akurasi belum optimal – lokasi bisa selisih beberapa meter.', 3000);
  return true; }
function tandaGps() { var e = $('kGps'); if (!e) return; var g = statusGps(); e.textContent = g.p; e.title = g.t; e.className = 'g-' + g.w; dawaiTulis($('kDw'), g.w, S.pos && S.pos.acc); gpsHijau(g.w);
  var j = $('jepret'); if (j) { j.className = 'g-' + g.w; var lbl = S.kamMode === 'video' ? (S.rec ? 'Hentikan rekaman' : 'Mulai rekam video') : 'Ambil foto'; j.setAttribute('aria-label', lbl + ' – ' + g.t); } }
/* v6.30: interval STA + jepret otomatis */
var IVL = [1, 5, 10, 25, 50, 100];
function ivl() { return IVL.indexOf(+S.opsi.ivl) >= 0 ? +S.opsi.ivl : 50; }
function ivlTulis() { var b = $('kIvl'); if (!b) return; var t = 'Interval ' + ivl() + ' m, jepret otomatis ' + (S.ivlOto ? 'nyala' : 'mati');   /* v6.31: angka saja; hijau = otomatis nyala */
  b.firstChild.textContent = S.ivlOto ? ivl() + ' m' : 'Manual'; b.title = t; b.setAttribute('aria-label', t); b.classList.toggle('on', !!S.ivlOto); }
function ivlSetel(n) { S.ivlOto = !!n; if (n) S.opsi.ivl = n; simpanOpsi(); S._ivlB = null; S._ivlSudah = {}; S._ivlA = null; ivlTulis(); perbarui(); toast(n ? 'Jepret otomatis tiap ' + n + ' m (mode Foto, GPS tidak merah).' + (n < 25 ? ' Interval rapat bisa meleset.' : '') : 'Jepret otomatis dimatikan.', 3000); }
function ivlPanel() { var p = $('kIvlP'); if (p) return p.remove(); tutupLembar(); p = document.createElement('div'); p.id = 'kIvlP';
  p.innerHTML = '<b>Foto per berapa meter?</b><div>' + IVL.map(function (n) { return '<button data-n="' + n + '"' + (n === ivl() ? ' class="on"' : '') + '>' + n + ' m</button>'; }).join('') + '</div><button id="kIvlO">Jepret otomatis: ' + (S.ivlOto ? 'NYALA' : 'mati') + '</button><small>Akurasi GPS HP sekitar ±5 m: interval di bawah 25 m bisa meleset atau terlewat.</small>';
  $('kam').appendChild(p);
  [].forEach.call(p.querySelectorAll('[data-n]'), function (x) { x.onclick = function () { S.opsi.ivl = +x.getAttribute('data-n'); simpanOpsi(); S._ivlB = null; p.remove(); ivlTulis(); perbarui(); if (ivl() < 25) toast('Interval rapat: hasil jepret otomatis bisa meleset.', 3500); }; });
  $('kIvlO').onclick = function () { S.ivlOto = !S.ivlOto; S._ivlB = null; S._ivlSudah = {}; S._ivlA = null; p.remove(); ivlTulis(); perbarui(); toast(S.ivlOto ? 'Jepret otomatis tiap ' + ivl() + ' m (mode Foto, GPS tidak merah).' : 'Jepret otomatis dimatikan.', 3000); }; }
function ivlCek(o) { if (!S.ivlOto || S.mode !== 'kamera' || S.kamMode === 'video' || $('pv') || !o || !S.stream) return; var K = lokasi(o); if (K.sta == null) return;   /* v7.04 butir 33: jalan nasional dan IJD */
  var v = $('kv'); if (!v || !v.videoWidth || statusGps().w === 'merah') return;
  var n = ivl(), b = Math.floor(K.sta / n); if (S._ivlB == null || S._ivlR !== K.kunci) { S._ivlB = b; S._ivlR = K.kunci; return; }
  if (b === S._ivlB) return; var m = Math.max(b, S._ivlB) * n, k = K.kunci + ':' + m; S._ivlB = b; S._ivlSudah = S._ivlSudah || {};
  if (S._ivlSudah[k] || Date.now() - (S._ivlT || 0) < 2000) return; S._ivlSudah[k] = 1; S._ivlT = Date.now(); S._oto = true; jepret(true); }
function jepret(oto) { if (oto !== true) { S._oto = false; if (PAL.w) palTutup(); if (!izinAmbil(jepret)) return; } var v = $('kv'); if (!S.stream || !v || !v.videoWidth) { $('kF').click(); return; } var zd = S.zd || 1;
  if (zd <= 1) { var rt = rotFoto(); return oto === true ? stempel(v, v.videoWidth, v.videoHeight, rt) : fotoPenuh(v, function (g, w0, h0) { stempel(g, w0, h0, rt); }); }
  var w = Math.round(v.videoWidth / zd), h = Math.round(v.videoHeight / zd), c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(v, (v.videoWidth - w) / 2, (v.videoHeight - h) / 2, w, h, 0, 0, w, h); stempel(c, w, h, rotFoto()); }
/* ---------- v6.28: zoom adaptif – lensa & rentang dibaca dari HP saat kamera dibuka; sisanya zoom digital (potong tengah) */
var ZM = { min: 1, max: 1, uw: '', utama: '', diUw: 0 };
function zoomTrek() { return S.stream && S.stream.getVideoTracks()[0]; }
function zoomSiap() { var t = zoomTrek(); if (!t || !$('kam')) return;
  var c = {}; try { c = (t.getCapabilities && t.getCapabilities()) || {}; } catch (e) { } ZM.min = c.zoom ? c.zoom.min : 1; ZM.max = c.zoom ? c.zoom.max : 1;
  if (!ZM.diUw) ZM.utama = (t.getSettings && t.getSettings().deviceId) || '';
  S.senter = false; senterTanda(); var lanjut = function () { zoomTombol(); zoomKe(S.z || 1); };
  if (S.kamDepan || !navigator.mediaDevices.enumerateDevices) { ZM.uw = ''; return lanjut(); }
  navigator.mediaDevices.enumerateDevices().then(function (L) { var u = L.filter(function (d) { return d.kind === 'videoinput' && /ultra[ -]?wide|ultra lebar/i.test(d.label) && !/front|depan/i.test(d.label); })[0]; ZM.uw = u ? u.deviceId : ''; lanjut(); }, lanjut); }
function zoomPilihan() { var L = []; if (!S.kamDepan && (ZM.min < 0.95 || ZM.uw)) L.push(ZM.min < 0.95 ? Math.round(Math.max(ZM.min, 0.5) * 10) / 10 : 0.5); L.push(1, 2); if (ZM.max >= 3) L.push(3); if (ZM.max >= 5) L.push(5); return L; }
function zoomTombol() { var k = $('kam'); if (!k) return; var b = $('kZoom'); if (!b) { b = document.createElement('div'); b.id = 'kZoom'; ($('kBar') || k).appendChild(b); }
  b.innerHTML = zoomPilihan().map(function (z) { return '<button data-z="' + z + '"><span class="rl">' + String(z).replace('.', ',') + '×</span></button>'; }).join('');
  [].forEach.call(b.children, function (x) { x.onclick = function () { if (S.rec && ZM.uw && (+x.getAttribute('data-z') < 1) !== !!ZM.diUw) return toast('Ganti lensa setelah rekaman berhenti.', 2500); zoomKe(+x.getAttribute('data-z')); }; }); zoomTanda(); }
function zoomTanda() { palLabel(); var b = $('kZoom'); if (!b) return; var z = S.z || 1, p = zoomPilihan(), a = p[0]; p.forEach(function (v) { if (z >= v - 0.05) a = v; });
  [].forEach.call(b.children, function (x) { var v = +x.getAttribute('data-z'), on = v === a; x.className = on ? 'on' : ''; x.firstChild.textContent = String(on ? Math.round(z * 10) / 10 : v).replace('.', ',') + '×'; }); }
function zoomBawah() { return ZM.min < 0.95 ? ZM.min : ZM.uw && !(S.rec && !ZM.diUw) ? 0.5 : 1; }
/* prat = masih digeser (v7.18 butir 8): lensa belum diganti, gambarnya diperkirakan dulu */
function zoomKe(z, prat) { var bawah = zoomBawah(); z = Math.max(bawah, Math.min(Math.max(ZM.max, 6), z)); S.z = z;
  var perluUw = ZM.uw && ZM.min >= 0.95 && z < 0.98 ? 1 : 0;
  if (perluUw !== ZM.diUw && !S.rec) { if (!prat) return gantiLensa(perluUw); if (perluUw) z = 1; }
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
function staKetuk() { S.lvl = ((S.lvl || 0) + 1) % (STA_URUT.length + 1); toast(S.lvl ? STA_URUT[S.lvl - 1][1] : 'Cap lengkap kembali', 1600); capTanda(); lapisan(); }
function pasangSentuh(d) { var j0 = 0, z0 = 1, jarak = function (e) { return Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); };
  d.addEventListener('touchstart', function (e) { if (e.touches.length === 2) { j0 = jarak(e); z0 = S.z || 1; } }, { passive: true });
  d.addEventListener('touchmove', function (e) { if (e.touches.length !== 2 || !j0) return; e.preventDefault(); var n = Date.now(); if (n - (S._cubit || 0) < 60) return; S._cubit = n; zoomKe(z0 * jarak(e) / j0); }, { passive: false });
  d.addEventListener('touchend', function (e) { if (e.touches.length < 2) j0 = 0; }, { passive: true });
  /* v7.00 butir 64: ketuk peta kecil = peta besar. Sentuhan biasa di cap tidak mengubah isinya; menyembunyikan isi cap lewat TEKAN LAMA dan selalu ada tandanya */
  var dalam = function (b, e) { var r = $('kOv').getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; return b && x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3]; }, tT = 0, lama = 0, p0 = null;
  var diCap = function (e) { var t = e.target; return !!t.closest('#kamInfo') || ((t.id === 'kv' || t === d) && dalam(S._kotak, e)); };
  d.addEventListener('pointerdown', function (e) { lama = 0; p0 = [e.clientX, e.clientY]; clearTimeout(tT); if (S._kamSwap || !diCap(e)) return; tT = setTimeout(function () { lama = 1; staKetuk(); }, 650); });
  d.addEventListener('pointermove', function (e) { if (p0 && Math.hypot(e.clientX - p0[0], e.clientY - p0[1]) > 12) clearTimeout(tT); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { d.addEventListener(n, function () { clearTimeout(tT); }); });
  d.addEventListener('contextmenu', function (e) { if (diCap(e)) e.preventDefault(); });
  d.addEventListener('click', function (e) { if (lama) { lama = 0; return; } var t = e.target; if (S._kamSwap) { if (t.id === 'kv' || t.id === 'kOv') kamSwap(false); return; } if ((t.id === 'kv' || t === d) && dalam(S._miniLy, e)) kamSwap(true); }); }
function capTanda() { var c = $('kCapK'), k = $('kam'); if (!k) return; if (!S.lvl) { if (c) c.remove(); return; } if (!c) { c = document.createElement('button'); c.id = 'kCapK'; c.type = 'button'; k.appendChild(c); c.onclick = function (e) { e.stopPropagation(); S.lvl = 0; capTanda(); lapisan(); toast('Cap lengkap kembali', 1600); }; }
  c.textContent = 'Cap tidak lengkap (' + STA_URUT.slice(0, S.lvl).map(function (x) { return x[1].split(' ')[0].toLowerCase(); }).join(', ') + ') · Pulihkan'; }
function hariWita(d) { var w = new Date(d.getTime() + (8 * 60 + d.getTimezoneOffset()) * 60000), H = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', "Jum'at", 'Sabtu'];
  return { teks: H[w.getDay()] + ', ' + pad(w.getDate(), 2) + '/' + pad(w.getMonth() + 1, 2) + '/' + w.getFullYear() + ' ' + pad(w.getHours(), 2) + ':' + pad(w.getMinutes(), 2) + ' WITA', exif: w.getFullYear() + ':' + pad(w.getMonth() + 1, 2) + ':' + pad(w.getDate(), 2) + ' ' + pad(w.getHours(), 2) + ':' + pad(w.getMinutes(), 2) + ':' + pad(w.getSeconds(), 2),
    file: w.getFullYear() + '-' + pad(w.getMonth() + 1, 2) + '-' + pad(w.getDate(), 2) + '_' + pad(w.getHours(), 2) + pad(w.getMinutes(), 2) + pad(w.getSeconds(), 2) }; }
var LOGO = new Image(); LOGO.src = 'icon-192-v3.png';
var LOGOPU = new Image(); LOGOPU.src = 'logo-pu.svg';   /* v6.11 D: logo PU berdampingan dengan logo SASANDO di sisi paling luar */
function stempel(src, W, H, rot) {
  var o = S.kini || hitung() || {}, now = new Date(), wt = hariWita(now), ket = ($('kKet') && $('kKet').value || '').trim(), O = S.opsi, Lk = lokasiTeks(o), K = lokasi(o), prog = S.prog || '', giat = S.giat || '';
  var mx = O.fotoPenuh ? 4000 : 2400, sk = Math.min(1, mx / Math.max(W, H)), w0 = Math.round(W * sk), h0 = Math.round(H * sk), samping = rot === 90 || rot === 270;
  W = samping ? h0 : w0; H = samping ? w0 : h0;
  var cv = document.createElement('canvas'); cv.width = W; cv.height = H; var c = cv.getContext('2d');
  c.save(); c.translate(W / 2, H / 2); c.rotate((rot === 90 ? -90 : rot === 270 ? 90 : rot === 180 ? 180 : 0) * Math.PI / 180); c.drawImage(src, -w0 / 2, -h0 / 2, w0, h0); c.restore();
  gambarCap(c, W, H, o, ket, wt, prog);
  var kait = S.kaitTitik || (S.prof.tingkat === 'penuh' && o.lsrDekat ? 'lsr:' + o.lsrDekat.id : ''), pkt = paketFoto(); S.kaitTitik = ''; if (!S.opsi.pratPenuh) { ranaTutup(); if ($('kKet')) $('kKet').value = ''; } petik(); progSetelahFoto();   /* v6.62: urut/tahan/sekali pakai; v7.17 butir 3: segera, bukan sesudah berkasnya jadi */
  cv.toBlob(function (bl) { bl.arrayBuffer().then(function (buf) {
    var desc = Lk.sta + ' ' + (K.rid ? K.rid + ' ' : '') + K.ruas + (K.pk.length ? ' | Paket ' + (paketFoto() || K.pk[0]) : '') + (giat ? ' | ' + giat : '') + (prog !== '' ? ' | Progres ' + prog + '%' : '') + (ket ? ' | ' + ket : '');
    var out = new Blob([tambahExif(new Uint8Array(buf), { lat: o.lat, lon: o.lon, acc: o.acc, waktu: wt.exif, desc: desc })], { type: 'image/jpeg' });
    var nama = wt.file + (K.jenis === 'ijd' ? '_IJD' : '') + '_STA-' + (K.staT ? K.staT.replace('+', '') : 'luar'); S._namaN = S._nama === nama ? S._namaN + 1 : 1; S._nama = nama; nama += (S._namaN > 1 ? '_' + S._namaN : '') + '.jpg';   /* v7.17: beberapa foto dalam satu detik */
    simpanFoto(out, nama, { waktu: now.toISOString(), lat: o.lat, lon: o.lon, acc: o.acc, rid: K.rid, ruas: K.ruas, sta: K.staT, jarak: K.jarak, arah: K.arah, ket: [prog !== '' ? 'Progres ' + prog + '%' : '', ket, K.ket].filter(Boolean).join(' · '), prog: prog, kegiatan: giat, ppk: K.ppk, tanpaPaket: S.pktPilih === '-' ? 1 : 0, sat: o.sat || '', kait: kait, paket: pkt }, Lk);   /* v7.05 butir 14: satu foto untuk satu titik */
  }); }, 'image/jpeg', 0.9);
}
/* v4.74: satu fungsi menggambar cap + logo – dipakai foto, pratinjau kamera dan pratinjau Cap & logo (hasil = yang terlihat) */
function gambarCap(c, W, H, o, ket, wt, prog, giat) {
  var O = Object.assign({}, S.opsi), Lk = lokasiTeks(o), Kc = lokasi(o); if (prog === undefined) prog = S.prog; if (giat === undefined) giat = S.giat || '';   /* v7.04 butir 36 */   /* v6.62: baris Progres di cap */
  if (staSembunyi('jam') && O.waktu !== 'tidak') O.waktu = 'tgl'; if (staSembunyi('tgl')) O.waktu = 'tidak'; if (staSembunyi('ket')) ket = ''; if (staSembunyi('peta')) O.peta = false; if (staSembunyi('lain')) { O.jbt = false; O.arah = false; }
  var u = Math.min(W, H) / 1000 * ({ sk: 0.55, kecil: 0.8, sedang: 1, besar: 1.25 }[O.ukuran] || 1), pdg = 14 * u, mini = O.peta ? 200 * u : 0, luar = Lk.warna === 'luar';
  var baris = [{ t: Lk.sta, f: 'bold ' + Math.round(44 * u) + 'px Arial', c: '#fff' }, { t: Lk.ruas, f: 'bold ' + Math.round(23 * u) + 'px Arial', c: luar ? '#FB923C' : '#F2C14E', maks: 2 }];
  if (giat || (prog !== '' && prog != null)) baris.push({ t: [giat, prog !== '' && prog != null ? (giat ? '' : 'Progres ') + prog + '%' : ''].filter(Boolean).join(' · '), maks: 2, f: 'bold ' + Math.round(30 * u) + 'px Arial', c: '#86EFAC' });
  if (O.jbt && o.diAtas && Kc.jenis !== 'ijd') baris.push({ t: 'Jembatan ' + o.diAtas.n + ' · P ' + (o.diAtas.p || '?') + ' m · L ' + (o.diAtas.lb || '?') + ' m' + (o.diAtas.ba ? ' · ' + o.diAtas.ba : '') + (o.diAtas.th ? ' · ' + o.diAtas.th : '') + ' · STA ' + fmtSta(o.diAtas.sta), f: Math.round(20 * u) + 'px Arial', c: '#7DD3FC', maks: 2 });
  if (o.lat) baris.push({ t: (!O.koord || O.koord === 'dec' ? 'Lat ' + o.lat.toFixed(6) + '°  Long ' + o.lon.toFixed(6) + '°' : fmtKoordL(o.lat, o.lon, O.koord)) + '  ±' + Math.round(o.acc) + ' m' + (O.arah && Kc.arah ? ' · Arah ' + Kc.arah : '') + (o.acc > 18 ? ' · akurasi rendah' : ''), f: Math.round(21 * u) + 'px Arial', c: '#fff' });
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
  if (c.canvas && c.canvas.id === 'kOv') S._miniLy = mini && c.getTransform ? (function () { var m = c.getTransform(), dp = c.canvas.width / (parseFloat(c.canvas.style.width) || c.canvas.width), x0 = bx + pdg, y0 = by + (bh - mini) / 2, Q = [[x0, y0], [x0 + mini, y0 + mini]].map(function (p) { return [(m.a * p[0] + m.c * p[1] + m.e) / dp, (m.b * p[0] + m.d * p[1] + m.f) / dp]; });
    return [Math.min(Q[0][0], Q[1][0]), Math.min(Q[0][1], Q[1][1]), Math.max(Q[0][0], Q[1][0]), Math.max(Q[0][1], Q[1][1])]; })() : null;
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
function ubinKey(z, x, y, j) { return (j ? 's' : '') + z + '/' + x + '/' + y; }
function ubinAmbil(z, x, y, j) { var k = ubinKey(z, x, y, j), u = UBIN[k]; if (u) return u.ok ? u.img : null; if (UBIN_N > 400) { UBIN = {}; UBIN_N = 0; }
  u = UBIN[k] = { ok: 0, img: new Image() }; UBIN_N++; u.img.crossOrigin = 'anonymous'; u.img.onload = function () { u.ok = 1; clearTimeout(ubinAmbil._t); ubinAmbil._t = setTimeout(function () { if ($('kOv')) lapisan(); if ($('cPv')) gambarPvCap(); }, 120); };   /* v6.17 E: ubin selesai dimuat → gambar ulang cap LIVE (dulu hanya tampil di pratinjau) */ u.img.onerror = function () { u.gagal = 1; if (j) lapisan(); setTimeout(function () { delete UBIN[k]; }, 30000); };
  u.img.src = j ? SAT_URL.replace('{z}', z).replace('{y}', y).replace('{x}', x) : 'https://' + 'abc'[(x + y) % 3] + '.tile.openstreetmap.org/' + z + '/' + x + '/' + y + '.png?c=1'; return null; }
function petaDasar(c, x, y, s, lat, lon, R) {
  var z = UBIN_Z, n = Math.pow(2, z), px = (lon + 180) / 360 * n * 256, la = lat * Math.PI / 180, py = (1 - Math.log(Math.tan(la) + 1 / Math.cos(la)) / Math.PI) / 2 * n * 256;
  var mpp = 156543.03392 * Math.cos(la) / n, k = s / (2 * R / mpp), half = s / 2 / k, ada = 0, sat = petaKam() === 'satelit';
  for (var tx = Math.floor((px - half) / 256); tx <= Math.floor((px + half) / 256); tx++) for (var ty = Math.floor((py - half) / 256); ty <= Math.floor((py + half) / 256); ty++) {
    var ux = ((tx % n) + n) % n, im = ubinAmbil(z, ux, ty, sat); if (!im && sat && ((UBIN[ubinKey(z, ux, ty, 1)] || {}).gagal || !navigator.onLine)) im = ubinAmbil(z, ux, ty); if (!im) continue; ada = 1; c.drawImage(im, x + s / 2 + (tx * 256 - px) * k, y + s / 2 + (ty * 256 - py) * k, 256 * k + 0.5, 256 * k + 0.5); }
  if (ada && !sat) { c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(x, y, s, s); }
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
  app.innerHTML = '<div class="kartu"><h2>' + ikL('cap') + ' Cap foto & logo</h2><div class="note">Tersimpan di akun Anda – ikut ke HP lain.</div>' +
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
    cb('fotoPenuh', 'Foto resolusi penuh (berkas lebih besar, bila HP mendukung)') + cb('balikSensor', 'Balik arah sensor orientasi (pakai bila foto otomatis tetap terbalik di HP ini)') + '<h3>Menyimpan</h3>' + cb('simpanOto', 'Simpan otomatis ke HP setelah memotret' + (IOS ? ' (iPhone: membuka layar file – disarankan dimatikan, pakai tombol Simpan ke Foto)' : ' (folder Download, tampil di Galeri › Download)')) + '<h3 id="hKirim">Kapan foto diunggah ke SASANDO' + (S.prof.tingkat === 'penuh' ? '' : ' <small>(diperiksa admin/PPK)</small>') + '</h3>' + r('kirimMode', 'wifi', 'Saat tersambung WiFi <small>hemat paket data' + (jaringan() === 'tak' ? '; di HP ini Anda menekan tombol kirim sendiri setelah di WiFi' : '') + '</small>') + r('kirimMode', 'langsung', 'Sekarang juga <small>lewat jaringan apa pun, 10 detik sesudah memotret</small>') + r('kirimMode', 'tidak', 'Jangan unggah <small>foto tetap di antrean HP dan bisa dikirim belakangan</small>') +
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
  $('cLgH').onclick = function () { var b = this; tanya('Hapus logo', 'Logo dihapus dari cap foto dan dari akun Anda.', 'Hapus logo', function () { S.logo = null; S.logoAsli = null; kvSet('logo', ''); api({ api: 'logo', t: S.t, hapus: 1 }).catch(function (e) { console.warn('hapus logo', e); }); gambarPrevLogo(); b.disabled = true; }); };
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
  var ifd0 = [[0x010E, 2, ascii(m.desc || '')], [0x010F, 2, ascii('SASANDO')], [0x0131, 2, ascii('SASANDO Lapangan ' + (MSK_VER || '7'))], [0x0132, 2, ascii(m.waktu)], [0x8769, 4, [0]]];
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
function bagikan(blob, nama, jenis) { var f = new File([blob], nama, { type: jenis || 'image/jpeg' });
  if (navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f], title: nama }).catch(function () { });
  unduh(URL.createObjectURL(blob), nama); if (IOS) toast('Di layar file: ketuk ' + ik('bagi') + ' Bagikan › <b>Simpan Gambar</b>.', 6000); }
function miniatur(url, cb) { var im = new Image(); im.onload = function () { var k = Math.min(1, 320 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); cb(c.toDataURL('image/jpeg', 0.7)); }; im.onerror = function () { cb(''); }; im.src = url; }
/* v7.01 butir 1: tiga pilihan unggah. wifi = menunggu WiFi (bawaan) · langsung = jaringan apa pun, 10 detik sesudah memotret (bisa dibatalkan) · tidak = tetap di antrean HP sampai ditekan Kirim */
var TUNDA_MS = 10000;
function modeKirim() { return normKirim(S.opsi.kirimMode, S.opsi.kirim); }
/* jenis jaringan: 'wifi' | 'seluler' | 'tak' (browser tidak memberi tahu, misalnya iPhone) | 'putus' */
function jaringan() { if (!navigator.onLine) return 'putus'; var c = navigator.connection, t = c && c.type; if (t === 'wifi' || t === 'ethernet') return 'wifi'; if (t === 'cellular' || t === 'wimax' || t === 'bluetooth') return 'seluler'; return t === 'none' ? 'putus' : 'tak'; }
function netX(x) { return x.net || (modeKirim() === 'langsung' ? 'apa' : 'wifi'); }
function bolehKirim(x) { return netX(x) !== 'wifi' || jaringan() === 'wifi'; }
/* v7.01 butir 2: isi foto dan video disimpan di gudang terpisah dan dibaca satu per satu; daftar antrean hanya memuat gambar kecil, jadi ratusan foto tidak memenuhi memori HP */
var DBI = null;
function isiDb() { return DBI ? Promise.resolve(DBI) : new Promise(function (ok, no) { var r = indexedDB.open('sasandoIsi', 1); r.onupgradeneeded = function () { r.result.createObjectStore('isi'); }; r.onsuccess = function () { DBI = r.result; ok(DBI); }; r.onerror = function () { no(r.error); }; }); }
function isi(mode, fn) { return isiDb().then(function (d) { return new Promise(function (ok, no) { var tx = d.transaction('isi', mode), q = fn(tx.objectStore('isi')); tx.oncomplete = function () { ok(q && q.result); }; tx.onerror = tx.onabort = function () { no(tx.error || new Error('Penyimpanan HP penuh.')); }; }); }); }
function isiAmbil(x) { return x.data ? Promise.resolve(x.data) : isi('readonly', function (s) { return s.get(x.uid); }); }
function antreSimpan(x) { var d = x.data; delete x.data; return isi('readwrite', function (s) { return s.put(d, x.uid); }).then(function () { return idb('antre', 'readwrite', function (s) { return s.put(x); }); }); }
function antreHapus(ids) { return idb('antre', 'readwrite', function (s) { ids.forEach(function (u) { s.delete(u); }); }).then(function () { return isi('readwrite', function (s) { ids.forEach(function (u) { s.delete(u); }); }); }); }
function antreKosong() { return idb('antre', 'readwrite', function (s) { return s.clear(); }).then(function () { return isi('readwrite', function (s) { return s.clear(); }); }); }
function antreDaftar() { return idb('antre', 'readonly', function (s) { return s.getAll(); }).then(function (L) { return L || []; }); }
/* antrean versi lama masih memuat isi foto: dipindah satu per satu saat aplikasi dibuka */
function pindahIsi() { return idb('antre', 'readonly', function (s) { return s.getAllKeys(); }).then(function (K) { var i = 0, satu = function () { if (i >= (K || []).length) return; var u = K[i++]; return antreAmbil(u).then(function (x) { if (x && x.data) return antreSimpan(x); }).then(satu); }; return satu(); }); }
function antreRingkas() { return antreDaftar().then(function (L) { var o = { n: L.length, wifi: 0, tahan: 0, kb: 0 }; L.forEach(function (x) { if (x.st === 'ditahan') o.tahan++; else if (netX(x) === 'wifi') { o.wifi++; o.kb += x.kb || 0; } }); return o; }); }
/* ruang simpan HP: minta tidak dihapus sistem, dan beri tahu bila hampir penuh */
function jagaRuang() { if (!navigator.storage) return; if (!S._persist && navigator.storage.persist) { S._persist = 1; navigator.storage.persist().catch(function (e) { console.warn('persist', e); }); }
  if (navigator.storage.estimate && !S._ruang) navigator.storage.estimate().then(function (e) { if (e && e.quota && e.quota - e.usage < 150 * 1048576) { S._ruang = 1; toast('Ruang simpan HP hampir penuh. Kirim atau hapus antrean foto dulu supaya foto baru tidak gagal tersimpan.', 8000); } }).catch(function (e) { console.warn('estimate', e); }); }
function simpanFoto(blob, nama, meta, Lk) {
  var url = URL.createObjectURL(blob), uid = Date.now().toString(36) + Math.random().toString(36).slice(2, 8), mk = modeKirim(), penuh = !!S.opsi.pratPenuh, oto = S._oto; S._oto = false; Lk = Lk || { sta: meta.sta ? 'STA ' + meta.sta : 'STA –', ruas: meta.ruas };
  if (penuh && $('kKet')) { $('kKet').value = ''; } lapisan();
  if (S.opsi.simpanOto) unduh(url, nama);
  if (JL.trip) { JL.trip.foto.push({ uid: uid, nama: nama, sta: meta.sta, t: Date.now(), lat: meta.lat, lon: meta.lon }); simpanTrip(); }
  if (meta.lat) { S._fotoLok = [meta.lat, meta.lon]; ivlTulis(); }
  if (S._fotoAkhir) { var lama = S._fotoAkhir.url; setTimeout(function () { URL.revokeObjectURL(lama); }, 30000); }   /* hanya foto terakhir yang ditahan di memori */
  S._fotoAkhir = { url: url, blob: blob, nama: nama, meta: meta, uid: uid };
  if (penuh) { if (oto) toast('' + ik('kamera') + ' Otomatis: STA ' + (meta.sta || '–') + (mk === 'tidak' ? ' (disimpan di antrean)' : ''), 1800); else pratinjau({ url: url, blob: blob, nama: nama, meta: meta, uid: uid, baru: true }); if ($('kamGal')) $('kamGal').style.backgroundImage = 'url(' + url + ')'; }
  else { capBesar(Lk.sta, Lk.ruas, meta.prog); kilat(uid, mk !== 'tidak'); }
  kainCatat(uid, meta).then(function () { if (penuh) kamAngka(); });
  SIMPAN[uid] = new Promise(function (beres) { var r = new FileReader(); r.onload = function () { miniatur(r.result, function (th) {
    if (!penuh) setTimeout(function () { terbang(th || url); }, hemat() ? 0 : 900);
    /* v7.17 butir 3: di WiFi pun ada jeda 10 detik, supaya Batal kirim masih bisa ditekan */
    var st = mk === 'tidak' ? 'ditahan' : mk === 'langsung' || (!penuh && jaringan() === 'wifi') ? 'tunda' : 'menunggu';
    antreSimpan({ uid: uid, data: r.result, thumb: th, nama: nama, meta: meta, t: Date.now(), kb: Math.round(blob.size / 1024), siapT: Date.now() + (st === 'tunda' ? TUNDA_MS : 0), st: st, net: mk === 'langsung' ? 'apa' : 'wifi' })
      .then(function () { beres(); jagaRuang(); if (st === 'menunggu') kirimAntre(); else if (st === 'tunda') setTimeout(kirimAntre, TUNDA_MS + 300); })
      .catch(function (e) { beres(); console.warn('antreSimpan', e); toast('Foto tidak bisa disimpan di antrean HP: ' + esc(e && e.message || 'ruang penuh') + '. Ketuk kotak galeri, lalu Simpan, supaya foto ini tidak hilang.', 8000); }); }); }; r.readAsDataURL(blob); });
  SIMPAN[uid].then(function () { setTimeout(function () { delete SIMPAN[uid]; }, 60000); });
}
function antreAmbil(uid) { return idb('antre', 'readonly', function (s) { return s.get(uid); }); }
function antreUbah(uid, st, net) { return antreAmbil(uid).then(function (x) { if (!x) return null; x.st = st; if (net) x.net = net; x.siapT = Date.now(); return idb('antre', 'readwrite', function (s) { return s.put(x); }).then(function () { return x; }); }); }
function pratinjau(x) { pulihSkala(); var v = $('pv'); if (v) v.remove(); v = document.createElement('div'); v.id = 'pv';
  v.innerHTML = '<img src="' + x.url + '" alt=""><div class="pvB"><div id="pvK" class="pvK"></div><div class="pvN">' + esc(x.nama) + (x.st ? ' · ' + esc(x.st) : '') + '</div>' +
    '<button class="btn k" id="pvS">' + ik('unduh') + ' Simpan ke ' + (IOS ? 'Foto' : 'HP') + '</button><button class="btn o" id="pvB">' + ik('bagi') + ' Bagikan</button>' + (x.baru ? '<button class="btn o" id="pvU">' + ik('kamera') + ' Lanjut</button>' : '<button class="btn o" id="pvU">Tutup</button>') + '<button class="btn o" id="pvH">' + ik('hapus') + ' Hapus</button>' + (x.baru ? '<button class="btn o" id="pvA">' + ik('gambar') + ' Semua antrean</button>' : '') + '</div>';
  document.body.appendChild(v); if ($('pvA')) $('pvA').onclick = function () { clearInterval(v._t); v.remove(); layar('antre'); };
  var blob = function () { return x.blob ? Promise.resolve(x.blob) : fetch(x.url).then(function (r) { return r.blob(); }); };
  $('pvS').onclick = function () { blob().then(function (b) { if (IOS) bagikan(b, x.nama); else { unduh(URL.createObjectURL(b), x.nama); toast('✓ Tersimpan di folder Download', 2500); } }); };
  $('pvB').onclick = function () { blob().then(function (b) { bagikan(b, x.nama); }); };
  $('pvU').onclick = function () { clearInterval(v._t); v.remove(); if (!x.baru && S.mode === 'antre') lAntre(); };
  $('pvH').onclick = function () { var terkirim = v._terkirim;
    tanya(terkirim ? 'Hapus foto dari SASANDO' : 'Hapus foto dari antrean', (terkirim ? 'Foto ini sudah terkirim.' : 'Foto ini belum terkirim.') + ' Salinan di galeri HP tidak terhapus.', 'Hapus', function () {
    (terkirim ? hapusDiServer(terkirim) : antreHapus([x.uid]).then(function () { return kainHapus([x.uid]); })).then(function () { if (S._fotoAkhir && S._fotoAkhir.uid === x.uid) { S._fotoAkhir = null; if ($('kamGal')) $('kamGal').style.backgroundImage = ''; if ($('kKilat')) $('kKilat').classList.add('hide'); } kamAngka(); clearInterval(v._t); v.remove(); toast(terkirim ? '✓ Foto dihapus dari SASANDO' : 'Foto dihapus dari antrean', 2500); if (S.mode === 'antre') lAntre(); }).catch(function (e) { toast(esc(e.message), 5000); }); }); };
  var k = $('pvK'), tulis = function () { if (!$('pvK')) return clearInterval(v._t);
    antreAmbil(x.uid).then(function (a) { if (!$('pvK')) return;
      if (!a) { kvGet('terkirim').then(function (T) { var t = (T || []).filter(function (y) { return y.uid === x.uid; })[0]; if (t) { v._terkirim = t; k.innerHTML = '✓ Terkirim ke SASANDO · <a id="pvHs">hapus dari server</a>'; $('pvHs').onclick = $('pvH').onclick; clearInterval(v._t); } else if (x.baru) k.innerHTML = 'menyiapkan…'; }); return; }
      if (a.st === 'tunda' && bolehKirim(a)) { var d = Math.max(0, Math.ceil((a.siapT - Date.now()) / 1000)); k.innerHTML = 'Dikirim ke SASANDO dalam <b>' + d + '</b> dtk <button class="btn k kc" id="pvBatal">Batal kirim</button>';
        $('pvBatal').onclick = function () { antreUbah(x.uid, 'ditahan').then(tulis); toast('Foto tidak dikirim – tersimpan di Antrean.', 2500); }; }
      else if (a.st === 'ditahan') { k.innerHTML = 'Belum dikirim <button class="btn k kc" id="pvKirim">Kirim sekarang</button>'; $('pvKirim').onclick = function () { antreUbah(x.uid, 'menunggu', 'apa').then(function () { kirimAntre(); tulis(); }); }; }
      else if ((a.st === 'menunggu' || a.st === 'tunda') && !bolehKirim(a)) { if (!$('pvKirim')) { k.innerHTML = 'Dikirim saat ada WiFi' + (navigator.onLine ? ' <button class="btn k kc" id="pvKirim">Kirim sekarang</button>' : ''); if ($('pvKirim')) $('pvKirim').onclick = function () { antreUbah(x.uid, 'menunggu', 'apa').then(function () { kirimAntre(); k.innerHTML = 'mengirim…'; }); }; } }   /* v7.01 */
      else k.innerHTML = a.st === 'mengirim' ? 'mengirim…' : a.st === 'gagal' ? '⚠ ditolak: ' + esc(a.alasan || '') + ' – dicoba lagi ' + new Date(a.lagiT || Date.now()).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : navigator.onLine ? 'menunggu dikirim' : 'menunggu sinyal'; }); };
  tulis(); v._t = setInterval(tulis, 1000); }
var KIRIM = false;
/* v7.00 butir 62: foto yang ditolak server ditandai lalu dilewati; hanya gangguan jaringan atau sesi habis yang menghentikan antrean */
function jedaUlang(x) { if (/per hari/i.test(x.alasan || '')) { var b = new Date(); b.setDate(b.getDate() + 1); b.setHours(0, 10, 0, 0); return b.getTime(); } return Date.now() + Math.min(6 * 3600e3, 60000 * Math.pow(3, Math.min(6, (x.coba || 1) - 1))); }
function kirimProg(i, n) { S.kirimKe = n ? [i, n] : null; [].forEach.call(document.querySelectorAll('.kirimP'), function (e) { e.textContent = n ? 'Mengirim ' + i + ' dari ' + n + '. Biarkan aplikasi terbuka.' : ''; }); }
/* v7.09 butir 7: ditolak karena batas email (WAJIB_EMAIL) diperlakukan seperti sesi habis: foto tetap menunggu, tidak dicoba terus (menghabiskan data), lalu dikirim begitu akunnya tertaut. S.kunciT = token yang ditolak */
function kirimAntre(paksa) { if (KIRIM || !navigator.onLine || !S.t || (S.kunciT === S.t && paksa !== true)) return; KIRIM = true; paksa = paksa === true; var kirimN = 0;
  antreDaftar().then(function (L) { var kini = Date.now(); KV.L = L.slice(); L = L.filter(function (x) { return bolehKirim(x) && (x.st === 'menunggu' || (x.st === 'gagal' && (paksa || (x.lagiT || 0) <= kini)) || x.st === 'mengirim' || (x.st === 'tunda' && (x.siapT || 0) <= kini)); }).sort(function (a, b) { return a.t - b.t; }); var i = 0;
    var tandai = function (x, st, al, srv) { return antreAmbil(x.uid).then(function (y) { if (!y || y.st === 'ditahan') return false; y.st = st; y.alasan = al || ''; if (srv) { y.coba = (y.coba || 0) + 1; y.lagiT = jedaUlang(y); } return idb('antre', 'readwrite', function (s) { return s.put(y); }).then(function () { return true; }); }); };
    var jaga = L.length > 5; if (jaga) wake(true);
    if (L.length && !KV.ok) KV.sel = 0; var habis = function () { KIRIM = false; kirimProg(0, 0); if (jaga && S.mode !== 'kamera' && S.mode !== 'jelajah') wake(false); if (S.mode === 'antre' && !PL.on) lAntre(); else if (S.mode === 'menu' && kirimN) lMenu(); };
    var satu = function () { if (i >= L.length) return habis(); var x = L[i++]; if (!bolehKirim(x)) return satu();   /* WiFi terputus di tengah jalan: sisanya tetap menunggu */
      if (L.length > 1) kirimProg(i, L.length); if (S.mode === 'antre') konvoiTulis();
      x.meta = x.meta || {}; if (!x.meta.waktu && x.t) x.meta.waktu = new Date(x.t).toISOString();   /* foto dari versi lama: waktu masuk antrean = waktu memotret */
      return tandai(x, 'mengirim').then(function (ok) { if (!ok) return 'lewat'; return isiAmbil(x).then(function (d) { if (!d) { var e = new Error('Berkas tidak ada lagi di HP.'); e.srv = 1; throw e; }
          return apiPost({ api: x.jenis === 'video' ? 'video' : 'foto', t: S.t, uid: x.uid, data: d, nama: x.nama, meta: x.meta }); }).then(function (res) { kirimN++;
          return (x.jenis === 'video' ? Promise.resolve() : catatTerkirim({ uid: x.uid, id: res && res.id || x.uid, nama: x.nama, sta: x.meta.sta, ruas: x.meta.ruas, ket: x.meta.ket, lat: x.meta.lat, lon: x.meta.lon, t: Date.parse(x.meta.waktu) || Date.now(), thumb: x.thumb || '' })).then(function () { return antreHapus([x.uid]); }).then(function () { antreLepas(x.uid); }); }); })
        .then(satu, function (e) { var em = /WAJIB_EMAIL/.test(e && e.message || ''), srv = e && e.srv && !em && !/LOGIN/.test(e.message); if (em) S.kunciT = S.t;
          return tandai(x, srv ? 'gagal' : 'menunggu', srv ? e.message : '', srv).then(function () { if (srv) { KV.L.forEach(function (y) { if (y.uid === x.uid) { y.st = 'gagal'; y.alasan = e.message; } }); if (S.mode === 'antre' && !PL.on) lAntre(); return satu(); } habis(); if (em) toast('Tautkan akun ke email untuk mengirim. Foto tetap aman di antrean.', 7000); if (/LOGIN/.test(e && e.message || '')) toast('Sesi berakhir. Foto tetap di antrean; masuk lagi untuk mengirim.', 6000); }); }); };
    return satu(); }).catch(function (e) { console.warn('kirimAntre', e); KIRIM = false; }); }
/* kirim sekarang lewat jaringan yang sedang dipakai; tahan = sertakan foto yang ditahan */
function kirimSekarang(tahan) { return antreDaftar().then(function (L) { return idb('antre', 'readwrite', function (s) { L.forEach(function (x) { if (x.st === 'mengirim' || (x.st === 'ditahan' && !tahan)) return; x.net = 'apa'; if (x.st !== 'gagal') { x.st = 'menunggu'; x.siapT = Date.now(); } s.put(x); }); }); }).then(function () { kirimAntre(true); }); }
function kirimTanya(L, tahan) { if (!navigator.onLine) return toast('Belum ada sinyal. Foto tetap aman di antrean.', 4000); var kb = L.reduce(function (a, x) { return a + (x.kb || 0); }, 0), lanjut = function () { kirimSekarang(tahan).then(function () { setTimeout(function () { if (S.mode === 'antre') lAntre(); else if (S.mode === 'menu') lMenu(); }, 700); }); };
  if (jaringan() !== 'seluler') return lanjut(); tanya('Kirim dengan paket data', L.length + ' berkas' + (kb ? ', kira-kira ' + (kb / 1024 < 1 ? '1' : Math.round(kb / 1024)) + ' MB,' : '') + ' dikirim memakai data seluler.', 'Kirim sekarang', lanjut); }
setInterval(function () { if (navigator.onLine) { kirimAntre(); kirimMasukanAntre(); titikKirim(); } }, 15000);
window.addEventListener('online', function () { kirimAntre(); titikKirim(); });
if (navigator.connection && navigator.connection.addEventListener) navigator.connection.addEventListener('change', function () { kirimAntre(); if (S.mode === 'menu') lMenu(); else if (S.mode === 'antre' && !PL.on) lAntre(); });
function catatTerkirim(o) { return kvGet('terkirim').then(function (T) { T = (T || []).filter(function (y) { return y.uid !== o.uid; }); T.unshift(o); return kvSet('terkirim', T.slice(0, 120)); }); }
function hapusDiServer(t) { if (!navigator.onLine) return Promise.reject(new Error('Perlu sinyal untuk menghapus foto di SASANDO.'));
  return api({ api: 'hapusfoto', t: S.t, id: t.id || t.uid }).then(function () { kainHapus([t.uid || t.id, t.id]); return kvGet('terkirim').then(function (T) { return kvSet('terkirim', (T || []).filter(function (y) { return (y.id || y.uid) !== (t.id || t.uid); })); }); }); }
/* v7.01 butir 5: memilih banyak foto – dipakai Antrean dan Foto saya. PL.id = pilihan, PL.n = jumlah yang ditampilkan */
var PL = { on: false, id: {}, n: 150 };
function plJumlah() { return Object.keys(PL.id).length; }
function plMulai() { PL.on = false; PL.id = {}; PL.n = 150; }
function tglKunci(t) { var d = new Date(t); return isNaN(d) ? '' : d.getFullYear() + '-' + pad(d.getMonth() + 1, 2) + '-' + pad(d.getDate(), 2); }
/* L = [{id, t, html}] terbaru dulu, dikelompokkan per tanggal */
function plGaleri(L) { var o = '', tg = null, n = {}; L.forEach(function (x) { var k = tglKunci(x.t); n[k] = (n[k] || 0) + 1; });
  L.slice(0, PL.n).forEach(function (x) { var k = tglKunci(x.t); if (k !== tg) { if (tg !== null) o += '</div>'; tg = k; o += '<div class="plTgl"><span><b>' + (k ? new Date(x.t).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' }) : 'Tanpa tanggal') + '</b> · <i class="plN">' + n[k] + '</i></span>' + (PL.on ? '<button class="btn o" data-tg="' + k + '">Pilih tanggal ini</button>' : '') + '</div><div class="galeri' + (PL.on ? ' pilih' : '') + '">'; }
    o += '<figure data-u="' + esc(x.id) + '"' + (PL.on ? ' role="checkbox" tabindex="0" aria-checked="' + (PL.id[x.id] ? 'true' : 'false') + '"' : '') + (PL.id[x.id] ? ' class="on"' : '') + '>' + x.html + (PL.on ? '<i class="plC">' + ik('centang') + '</i>' : '') + '</figure>'; });
  return o + (tg !== null ? '</div>' : '') + (L.length > PL.n ? '<button class="btn o lebar" id="plLagi">Tampilkan lagi (' + (L.length - PL.n) + ' tersisa)</button>' : ''); }
function plKepala(n) { return !n ? '' : PL.on ? '<div class="plBar"><button class="btn o" id="plSemua">Pilih semua ' + n + '</button><button class="btn o" id="plBatal">Selesai memilih</button></div>' : '<div class="plBar"><button class="btn o" id="plOn">' + ik('centang') + ' Pilih banyak untuk dihapus</button></div>'; }
function plKaki() { return PL.on ? '<div id="plKaki"><button class="btn" id="plHapus" disabled>Hapus</button></div>' : ''; }
function plTulis() { var n = plJumlah(), b = $('plHapus'); if (b && !b._sibuk) { b.disabled = !n; b.innerHTML = ik('hapus') + ' ' + (n ? 'Hapus ' + n + ' foto' : 'Ketuk foto yang akan dihapus'); }
  [].forEach.call(app.querySelectorAll('.galeri.pilih figure'), function (f) { var y = !!PL.id[f.getAttribute('data-u')]; f.classList.toggle('on', y); f.setAttribute('aria-checked', y ? 'true' : 'false'); }); }
/* pasang tombol; ulang = gambar ulang layar, hapus(ids) = menjalankan penghapusan */
function plPasang(L, ulang, hapus) { if ($('plOn')) $('plOn').onclick = function () { PL.on = true; PL.id = {}; ulang(); };
  if ($('plLagi')) $('plLagi').onclick = function () { PL.n += 150; ulang(); };
  if (!PL.on) return; $('plBatal').onclick = function () { PL.on = false; PL.id = {}; ulang(); };
  $('plSemua').onclick = function () { var penuh = plJumlah() >= L.length; PL.id = {}; if (!penuh) L.forEach(function (x) { PL.id[x.id] = 1; }); plTulis(); };
  [].forEach.call(app.querySelectorAll('[data-tg]'), function (b) { b.onclick = function () { var A = L.filter(function (x) { return tglKunci(x.t) === b.getAttribute('data-tg'); }), penuh = A.every(function (x) { return PL.id[x.id]; }); A.forEach(function (x) { if (penuh) delete PL.id[x.id]; else PL.id[x.id] = 1; }); plTulis(); }; });
  [].forEach.call(app.querySelectorAll('.galeri.pilih figure'), function (f) { var alih = function () { var u = f.getAttribute('data-u'); if (PL.id[u]) delete PL.id[u]; else PL.id[u] = 1; plTulis(); }; f.onclick = alih; f.onkeydown = function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); alih(); } }; });
  $('plHapus').onclick = function () { hapus(Object.keys(PL.id)); }; plTulis(); }
function lAntre() { antreDaftar().then(function (L) { if (S.mode !== 'antre') return; L.sort(function (a, b) { return b.t - a.t; }); var jr = jaringan();
  var tungguWifi = function (x) { return netX(x) === 'wifi' && jr !== 'wifi'; };
  var stT = function (x) { return x.st === 'mengirim' ? 'mengirim' : x.st === 'gagal' ? '⚠ gagal: ' + esc(x.alasan || '') : x.st === 'ditahan' ? 'ditahan, belum dikirim' : S.kunciT && S.kunciT === S.t ? 'menunggu email ditautkan' : x.st === 'tunda' && !tungguWifi(x) ? 'dikirim sebentar lagi' : tungguWifi(x) ? 'menunggu WiFi' : navigator.onLine ? 'menunggu' : 'menunggu sinyal'; };
  var W = L.filter(function (x) { return x.st !== 'ditahan' && tungguWifi(x); }), T = L.filter(function (x) { return x.st === 'ditahan'; });
  var D = L.map(function (x) { return { id: x.uid, t: x.t, html: (x.jenis === 'video' ? '<div class="fs vid">' + ik('video', 'b') + '</div>' : '<img src="' + (x.thumb || '') + '" alt="" loading="lazy">') + '<figcaption>' + esc(x.meta && x.meta.sta ? 'STA ' + x.meta.sta : 'di luar ruas') + '<br><small>' + stT(x) + '</small>' + (!PL.on && (x.st === 'ditahan' || tungguWifi(x)) ? '<br><button class="btn k kc" data-k="' + x.uid + '">Kirim sekarang</button>' : '') + '</figcaption>' + (PL.on ? '' : '<button class="hp" data-h="' + x.uid + '" aria-label="Hapus">' + ik('hapus') + '</button>') }; });
  app.innerHTML = '<div class="kartu"><h2>' + ikL('truk') + ' Antrean foto</h2><div class="note">' + (L.length ? '<b id="aN">' + L.length + '</b> foto dan video belum terkirim ke SASANDO' + (W.length ? ', ' + W.length + ' menunggu WiFi' : '') + (T.length ? ', ' + T.length + ' ditahan' : '') + '. Pengiriman berjalan selama aplikasi ini terbuka.' : 'Foto yang belum terkirim muncul di sini.') + '</div>' + (PL.on ? '' : konvoi(L)) + '<div class="msg inf kirimP"></div>' +
    (W.length && !PL.on ? '<div class="msg inf">' + (jr === 'seluler' ? 'HP sedang memakai data seluler, jadi foto menunggu WiFi.' : jr === 'tak' ? 'HP ini tidak memberi tahu aplikasi apakah sedang memakai WiFi. Bila sudah, ketuk tombol di bawah.' : 'Belum ada sinyal. Foto aman di HP.') + '</div>' + (jr === 'putus' ? '' : '<button class="btn lebar" id="aW">' + (jr === 'tak' ? 'Saya sudah di WiFi, kirim ' : 'Kirim sekarang dengan data seluler, ') + W.length + '</button>') : '') +
    plKepala(L.length) + plGaleri(D) + (L.length ? (PL.on ? '' : (T.length ? '<button class="btn lebar" id="aK">Kirim semua sekarang, termasuk yang ditahan</button>' : !W.length ? '<button class="btn lebar" id="aK">Kirim semua sekarang</button>' : '')) : kosong('truk', 'Tidak ada foto di antrean.', 'Buka Kamera')) +
    (PL.on ? '' : '<button class="btn o lebar" id="aSaya">' + ik('gambar') + ' Foto saya di SASANDO</button><button class="btn o lebar" id="aAtur">' + ik('atur') + ' Kapan foto diunggah</button>' + (L.length ? '<button class="btn o lebar" id="aKam">' + ik('kamera') + ' Kembali ke kamera</button>' : '')) + plKaki() + '</div>'; if (!PL.on) konvoiTulis();
  if (S.kirimKe) kirimProg(S.kirimKe[0], S.kirimKe[1]);
  plPasang(D, lAntre, function (ids) { tanya('Hapus dari antrean', ids.length + ' foto atau video yang belum terkirim akan dihapus. Salinan di galeri HP tidak terhapus.', 'Hapus ' + ids.length + ' berkas', function () { antreHapus(ids).then(function () { return kainHapus(ids); }).then(function () { plMulai(); toast('✓ ' + ids.length + ' berkas dihapus dari antrean', 2500); lAntre(); }).catch(function (e) { toast('Gagal menghapus: ' + esc(e && e.message || e), 5000); }); }); });
  if ($('aW')) $('aW').onclick = function () { kirimTanya(W, false); };
  if ($('aK')) $('aK').onclick = function () { kirimTanya(L, true); };
  if (PL.on) return;
  app.querySelectorAll('figure').forEach(function (f) { f.onclick = function (e) { if (e.target.closest('button')) return; var x = L.filter(function (y) { return y.uid === f.getAttribute('data-u'); })[0]; if (!x) return; if (x.jenis === 'video') return toast('Video ' + Math.round(x.meta.dtk || 0) + ' detik · ' + stT(x), 3000); isiAmbil(x).then(function (d) { pratinjau({ url: d || x.thumb, nama: x.nama, uid: x.uid, st: stT(x).replace(/<[^>]+>/g, '') }); }); }; });
  app.querySelectorAll('button.hp').forEach(function (b) { b.onclick = function () { tanya('Hapus dari antrean', 'Berkas ini belum terkirim. Salinan di galeri HP tidak terhapus.', 'Hapus', function () { var u = b.getAttribute('data-h'); antreHapus([u]).then(function () { return kainHapus([u]); }).then(lAntre); }); }; });
  app.querySelectorAll('button[data-k]').forEach(function (b) { b.onclick = function () { antreUbah(b.getAttribute('data-k'), 'menunggu', 'apa').then(function () { kirimAntre(); setTimeout(lAntre, 800); }); }; });
  $('aSaya').onclick = function () { layar('fotosaya'); }; $('aAtur').onclick = function () { layar('cap'); setTimeout(function () { var e = $('hKirim'); if (e) e.scrollIntoView(); }, 200); };
  var ka = $('aKam') || $('ksA'); if (ka) ka.onclick = function () { izinSensor(); layar('kamera'); }; }); }
/* v7.00 butir 79: gambar kecil dari server untuk foto yang dikirim dari HP lain; Ambil ulang membawa pengawas ke titiknya dan mengisi keterangan lama */
function fotoKecil() { if (S._kecil) return; var E = [].slice.call(app.querySelectorAll('[data-kecil]')).filter(function (e) { var r = e.getBoundingClientRect(); return r.bottom > -200 && r.top < innerHeight + 400; }); if (!E.length || !navigator.onLine || !S.t) return; S._kecil = 1; var lot = E.splice(0, 8),   /* v7.01: hanya yang terlihat, hemat paket data */ pasang = function (o) { lot.forEach(function (e) { var u = o.g && o.g[e.getAttribute('data-kecil')]; e.removeAttribute('data-kecil'); if (u) e.innerHTML = '<img src="' + u + '" alt="">'; }); S._kecil = 0; if (S.mode === 'fotosaya') fotoKecil(); };
  api({ api: 'fotokecil', t: S.t, id: lot.map(function (e) { return e.getAttribute('data-kecil'); }).join(',') }).then(pasang, function (e) { S._kecil = 0; console.warn('fotoKecil', e); }); }
document.addEventListener('scroll', function () { if (S.mode !== 'fotosaya') return; clearTimeout(S._kecilT); S._kecilT = setTimeout(fotoKecil, 150); }, true);
function ambilUlang(f) { izinSensor(); if (!f || !+f.lat || !+f.lon) { layar('kamera'); return; } S.ketSimpan = String(f.ket || '').replace(/^Progres \d+%( · )?/, ''); if (/^Progres (\d+)%/.test(f.ket || '')) { S.prog = RegExp.$1; S._progT = Date.now(); }
  layar('jelajah'); var n = 0, t = setInterval(function () { if (JM && S.idx) { clearInterval(t); setTujuan({ j: 's', id: f.id, n: 'Foto ulang STA ' + (f.sta || '–'), lat: +f.lat, lon: +f.lon }); } else if (++n > 40) clearInterval(t); }, 200); }
/* v4.74 K10: Foto saya – daftar foto yang sudah terkirim, hapus sendiri */
var FS = { n: 200, D: null, ket: '', total: 0 };
function lFotoSaya(segar) { var muat = segar !== true || !FS.D; if (!muat) return fsTulis(); app.innerHTML = '<div class="kartu"><h2>' + ikL('gambar') + ' Foto saya di SASANDO</h2><div class="muat">Memuat…</div></div>';
  kvGet('terkirim').then(function (T) { T = T || []; FS.lokal = {}; T.forEach(function (t) { FS.lokal[t.id || t.uid] = t; });
    var dariHp = function () { return T.map(function (t) { return { id: t.id || t.uid, sta: t.sta, ket: t.ket, waktu: new Date(t.t).toISOString(), status: '' }; }); }, pakai = function (D, total, ket) { FS.D = D; FS.total = total; FS.ket = ket; if (S.mode === 'fotosaya') fsTulis(); };
    if (!navigator.onLine) return pakai(dariHp(), 0, 'Offline, menampilkan foto yang dikirim dari HP ini. Menghapus perlu sinyal.');
    api({ api: 'fotosaya', t: S.t, n: FS.n }).then(function (o) { var D = o.foto || [], tot = o.total || D.length; pakai(D, tot, tot + ' foto terkirim dari akun Anda (semua perangkat)' + (tot > D.length ? ', ditampilkan ' + D.length + ' terbaru' : '') + '.'); })
      .catch(function (e) { pakai(dariHp(), 0, 'Gagal memuat dari server (' + esc(e.message) + '), menampilkan foto dari HP ini.'); }); }); }
function fsTulis() { var D = FS.D || [], LK = FS.lokal || {}, G = D.map(function (f, i) { var l = LK[f.id] || {}; return { id: f.id, t: f.waktu || l.t, html: '<div class="fs">' + (l.thumb ? '<img src="' + l.thumb + '" alt="" loading="lazy">' : '<span data-kecil="' + esc(f.id) + '">' + ik('gambar', 'b') + '</span>') + '</div><figcaption>' + esc(f.sta ? 'STA ' + f.sta : 'di luar ruas') + '<br><small>' + esc(new Date(f.waktu || l.t || Date.now()).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })) + (f.status === 'antre' ? ' · menunggu diperiksa' : f.status === 'ditolak' ? ' · ditolak' + (f.alasan ? ': ' + esc(f.alasan) : '') : '') + '</small>' + (f.status === 'ditolak' && !PL.on ? '<br><button class="btn au" data-n="' + i + '">Ambil ulang</button>' : '') + (f.ket ? '<br><small>' + esc(f.ket) + '</small>' : '') + '</figcaption>' + (PL.on ? '' : '<button class="hp" data-i="' + esc(f.id) + '" aria-label="Hapus dari SASANDO">' + ik('hapus') + '</button>') }; }).sort(function (a, b) { return String(b.t || '').localeCompare(String(a.t || '')); });
  app.innerHTML = '<div class="kartu"><h2>' + ikL('gambar') + ' Foto saya di SASANDO</h2><div class="note">' + FS.ket + ' Hapus memindahkan foto ke tempat sampah Drive SASANDO (terhapus permanen ± 30 hari). Salinan di galeri HP tidak terhapus.</div>' + plKepala(D.length) + plGaleri(G) +
    (D.length ? '' : kosong('gambar', 'Belum ada foto terkirim.', 'Buka Kamera')) + (FS.total > D.length && G.length <= PL.n ? '<button class="btn o lebar" id="fsLagi">Muat 200 foto lebih lama</button>' : '') + (PL.on ? '' : '<button class="btn o lebar" id="fsK">‹ Antrean foto</button>') + plKaki() + '</div>';
  plPasang(G, fsTulis, function (ids) { if (!navigator.onLine) return toast('Perlu sinyal untuk menghapus foto di SASANDO.', 3500);
    tanya('Hapus foto dari SASANDO', ids.length + ' foto dipindah ke tempat sampah dan hilang dari galeri SASANDO. Salinan di galeri HP tidak terhapus.', 'Hapus ' + ids.length + ' foto', function () { hapusBanyak(ids); }); });
  if ($('fsLagi')) $('fsLagi').onclick = function () { FS.n += 200; PL.n += 200; lFotoSaya(); };
  if (!PL.on) { app.querySelectorAll('button.hp').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-i'); tanya('Hapus foto dari SASANDO', 'Foto dipindah ke tempat sampah dan hilang dari galeri SASANDO. Salinan di galeri HP tidak terhapus.', 'Hapus', function () { b.disabled = true;
        hapusDiServer({ id: id }).then(function () { toast('✓ Foto dihapus dari SASANDO', 2500); FS.D = FS.D.filter(function (f) { return f.id !== id; }); FS.total--; lFotoSaya(true); }).catch(function (e) { b.disabled = false; toast(esc(e.message), 5000); }); }); }; });
    $('fsK').onclick = function () { layar('antre'); };
    app.querySelectorAll('button.au').forEach(function (b) { b.onclick = function () { ambilUlang(D[+b.getAttribute('data-n')]); }; }); }
  if ($('ksA')) $('ksA').onclick = function () { izinSensor(); layar('kamera'); }; fotoKecil(); }
/* hapus bertahap 20 foto per panggilan; yang gagal tetap tercentang */
function hapusBanyak(ids) { var i = 0, ok = {}, n = 0, gagal = 0, b = $('plHapus'); if (b) { b._sibuk = 1; b.disabled = true; }
  var selesai = function (galat) { kainHapus(Object.keys(ok)); kvGet('terkirim').then(function (T) { return kvSet('terkirim', (T || []).filter(function (y) { return !ok[y.id || y.uid]; })); }).then(function () {
      FS.D = FS.D.filter(function (f) { return !ok[f.id]; }); FS.total = Math.max(FS.D.length, FS.total - n); var sisa = ids.filter(function (x) { return !ok[x]; }); PL.id = {}; sisa.forEach(function (x) { PL.id[x] = 1; }); if (!sisa.length) PL.on = false;
      toast(sisa.length ? n + ' foto dihapus, ' + sisa.length + ' belum' + (galat ? ': ' + esc(galat) : ' (bukan milik akun ini)') + '. Yang belum tetap tercentang.' : '✓ ' + n + ' foto dihapus dari SASANDO', sisa.length ? 6000 : 3000); if (S.mode === 'fotosaya') fsTulis(); }); };
  var lot = function () { if (i >= ids.length) return selesai(gagal ? '' : ''); var A = ids.slice(i, i + 20); i += 20; if (b) b.textContent = 'Menghapus ' + Math.min(i, ids.length) + ' dari ' + ids.length + '…';
    api({ api: 'hapusfoto', t: S.t, ids: A.join(',') }).then(function (o) { var G = o.gagal || []; gagal += G.length; A.forEach(function (x) { if (G.indexOf(x) < 0) { ok[x] = 1; n++; } }); lot(); }, function (e) { selesai(e.message); }); };
  lot(); }

/* ---------- Mode Jelajah (v4.74: offline penuh K11, kunci tujuan & ikuti rute K12, ikon + nama jembatan/longsoran K13, catatan perjalanan K14) */
var JM = null, JL = {};
function lJelajah() {
  app.innerHTML = '';
  var d = document.createElement('div'); d.id = 'jel';
  d.innerHTML =
    '<div id="jelPeta"><div id="jelMap"></div>' +
      '<div id="jelPanel" class="kaca">' +
        '<div class="bar"><button id="jX" aria-label="Menu">' + ik('kembali') + '<span>Menu</span></button><span id="jG">GPS…</span><button id="jTj">' + ik('tujuan') + ' Tujuan</button></div>' +
        '<div id="jRute" class="hide"></div>' +
        '<div class="jHeadRow"><div class="sta" id="jS">STA –</div><div class="ru" id="jR">Menunggu GPS…</div></div>' +
      '</div>' +
      '<div id="jDekat" class="hide"></div>' +
      '<div id="jelCtrl"><div id="jKap" class="kaca">' +   /* v7.18 butir 6 */
        '<button id="jIkut" class="jBtn th on" title="Ikuti posisi" aria-label="Ikuti posisi. Tahan lalu geser untuk memperbesar peta">' + ik('posisi') + '</button>' +
        '<button id="jPutar" class="kU jBtn" title="Utara atau arah depan di atas" aria-label="Utara atau arah depan di atas"><b>U</b></button>' +
        '<button id="jLapis" class="jBtn th" title="Peta dan lapisan" aria-label="Peta dan lapisan. Tahan lalu geser untuk Jalan atau Satelit">' + ik('lapis') + '</button>' +
        (titikBoleh() ? '<button id="jTitik" class="jBtn" title="Catat titik" aria-label="Catat titik">' + ik('titik') + '</button>' : '') +
        '<button id="jLn" class="jBtn" title="Lainnya" aria-label="Lainnya: cari, rekam, bagikan, legenda, dan tampilan">' + ik('lain') + '</button></div>' +
        '<button id="jKam" class="jBtn jKamBtn" title="Buka Kamera STA" aria-label="Buka Kamera STA">' + ik('kamera') + '</button>' +
      '</div>' +
      '<div id="jLain" class="kaca lembar hide" role="group" aria-label="Lainnya"><div class="lmG"><button id="jCari" aria-label="Cari STA, jembatan, paket">' + ik('cari') + '<span>Cari</span></button><button id="jRek">' + ik('rekam') + '<span>Rekam</span></button><button id="jBagi" aria-label="Bagikan lokasi STA">' + ik('bagi') + '<span>Bagikan</span></button><button id="jInfo" aria-label="Legenda peta">' + ik('info') + '<span>Legenda</span></button><button id="jTampil" aria-label="Gaya dan ukuran tombol">' + ik('tampil') + '<span>Tampilan</span></button></div></div>' +
      '<div id="jLapisBox" class="jPop hide">' +
        '<div class="jPopH"><b>Peta & Lapisan</b><button id="jLapisX" aria-label="Tutup">' + ik('tutup') + '</button></div>' +
        '<div class="jBaseRow"><button id="jBaseOsm" class="on">Peta Jalan</button><button id="jBaseSat">Satelit</button></div>' +
        '<label><input type="checkbox" id="jlIri" checked> Ruas & IRI</label>' +
        '<label><input type="checkbox" id="jlJbt" checked> Jembatan</label>' +
        '<label><input type="checkbox" id="jlLsr" checked> Longsoran</label>' +
        '<label><input type="checkbox" id="jlIjd" checked> Jalan Daerah (IJD)</label>' +
        '<label><input type="checkbox" id="jlPos" checked> Posko</label>' +
        '<label><input type="checkbox" id="jlLip"> Belum terfoto 30 hari</label><div id="jLipK" class="jLipK hide"></div>' +
        (window.speechSynthesis ? '<label class="jSu"><input type="checkbox" id="jlSuara"' + (suaraOn() ? ' checked' : '') + '> Suara peringatan</label>' : '') +
      '</div>' +
      '<div id="jLeg" class="leg hide"><i style="background:#16A34A"></i>IRI &lt;4 <i style="background:#EAB308"></i>4–8 <i style="background:#F97316"></i>8–12 <i style="background:#DC2626"></i>≥12 <i style="background:#9CA3AF"></i>– <span class="ikJ mini"></span>jembatan <span class="ikL mini"></span>longsoran <i style="background:#A855F7"></i>IJD</div>' +
      '<div id="jOff" class="hide">Tanpa sinyal – peta dasar hanya untuk area yang pernah dibuka; ruas, STA, jembatan & longsoran tetap tampil.</div>' +
      '<div id="jelSheet" class="kaca min">' +
        '<button id="jSheetBtn" class="jSheetBar"><span class="jGrip"></span><span id="jSheetLbl">▲ Rincian ruas, jembatan, longsoran & paket</span></button>' +
        '<div id="jelSheetBody"><div id="jI" class="jI"></div><div id="jK" class="jK"></div><div id="jT" class="blk pen"></div><div class="ab blk" id="jB"></div><div class="lsr blk" id="jL"></div><div class="pk blk" id="jP"></div><div class="ijd blk" id="jIjd"></div></div>' +
      '</div>' +
    '</div>';
  document.body.appendChild(d);
  $('jX').onclick = function () { layar('menu'); };
  $('jKam').onclick = function () { JL.dariJel = 1; izinSensor(); layar('kamera'); };
  if ($('jTitik')) $('jTitik').onclick = titikBuka;
  if ($('jlSuara')) $('jlSuara').onchange = function () { LS.setItem('lapSuara', this.checked ? '1' : '0'); if (this.checked) ucap('Suara peringatan menyala.'); else try { speechSynthesis.cancel(); } catch (e) { console.warn('suara', e); } };
  $('jlLip').onchange = function () { liputTulis(); jelIngat(); if (this.checked) liputMuat(); };
  $('jTj').onclick = pilihTujuan;
  $('jInfo').onclick = function () { var el = $('jLeg'); if (el) { el.classList.toggle('hide'); this.classList.toggle('on', !el.classList.contains('hide')); } };
  $('jSheetBtn').onclick = function () { var s = $('jelSheet'); if (!s) return; s.classList.toggle('min'); var lbl = $('jSheetLbl'); if (lbl) lbl.textContent = s.classList.contains('min') ? '▲ Rincian ruas, jembatan, longsoran & paket' : '▼ Tutup rincian'; };
  $('jLapis').onclick = function () { tutupLembar(); var b = $('jLapisBox'); if (b) { b.classList.toggle('hide'); this.classList.toggle('on', !b.classList.contains('hide')); } };
  $('jLapisX').onclick = function () { $('jLapisBox').classList.add('hide'); $('jLapis').classList.remove('on'); };
  $('jCari').onclick = jelCariCepat;
  $('jBagi').onclick = jelBagikanSta; $('jRek').onclick = rekamTrip; jelRekTanda(); lembarPasang(); jelTahan(); tampilTerap();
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
  if (window.ResizeObserver) { JL._ro = new ResizeObserver(jelTata); JL._ro.observe($('jelPanel')); JL._ro.observe($('jelPeta')); } setTimeout(jelTata, 0);
  var offT = function () { if ($('jOff')) $('jOff').classList.toggle('hide', navigator.onLine); if (!navigator.onLine && JM && JL.baseSat && JM.hasLayer(JL.baseSat)) { JM.removeLayer(JL.baseSat); JL.baseOsm.addTo(JM); $('jBaseOsm').classList.add('on'); $('jBaseSat').classList.remove('on'); } }; offT();
  JL._offT = offT; window.addEventListener('online', offT); window.addEventListener('offline', offT);
  if (typeof L === 'undefined') { $('jelMap').innerHTML = '<div style="color:#fff;padding:80px 20px">Peta belum termuat (buka sekali saat ada sinyal agar tersimpan untuk offline).</div>'; }
  else {
    JM = L.map('jelMap', { zoomControl: false, preferCanvas: true }); var aw = JL.tampil, ps = S.kini && S.kini.lat ? S.kini : S.pos; if (aw) JM.setView(aw.c, aw.z); else if (ps) { JM.setView([ps.lat, ps.lon], 16); JL.sudahAwal = 1; } else JM.setView([-9.9, 124.2], 9);
    JL.baseOsm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { crossOrigin: true, maxZoom: 19, attribution: '© OSM' }).addTo(JM);
    JL.baseSat = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { crossOrigin: true, maxZoom: 19, attribution: '© Esri' });
    $('jBaseOsm').onclick = function () { if (!JM) return; if (JM.hasLayer(JL.baseSat)) JM.removeLayer(JL.baseSat); if (!JM.hasLayer(JL.baseOsm)) JL.baseOsm.addTo(JM); this.classList.add('on'); $('jBaseSat').classList.remove('on'); jelIngat(); };
    $('jBaseSat').onclick = function () { if (!JM) return; if (!navigator.onLine) return toast('Citra satelit perlu sinyal. Peta Jalan tetap dipakai.', 3500); if (JM.hasLayer(JL.baseOsm)) JM.removeLayer(JL.baseOsm); if (!JM.hasLayer(JL.baseSat)) JL.baseSat.addTo(JM); this.classList.add('on'); $('jBaseOsm').classList.remove('on'); jelIngat(); };
    JM.on('dragstart', function () { JL.ikut = false; if ($('jIkut')) $('jIkut').classList.remove('on'); });
    JM.on('zoomend', function () { if ($('jelMap')) $('jelMap').classList.toggle('zd', JM.getZoom() >= 13); });
    $('jelMap').classList.toggle('zd', JM.getZoom() >= 13);
    gambarJelajah();
    [['jlIri', 'lgIri'], ['jlJbt', 'lgJbt'], ['jlLsr', 'lgLsr'], ['jlIjd', 'lgIjd'], ['jlPos', 'lgPos']].forEach(function (p) {
      var cb = $(p[0]); if (!cb) return;
      cb.onchange = function () { var lg = JL[p[1]]; if (!JM || !lg) return; if (p[0] === 'jlIri' && $('jlLip').checked) { liputTulis(); jelIngat(); return; } if (cb.checked) lg.addTo(JM); else JM.removeLayer(lg); jelTitik(); jelIngat(); };
    });
    var IG = jelIngatan(); if (IG.lip) { $('jlLip').checked = true; liputMuat(); } (IG.mati || []).forEach(function (id) { var cb = $(id); if (cb && cb.checked) { cb.checked = false; cb.onchange(); } });
    if (IG.sat && navigator.onLine) $('jBaseSat').onclick.call($('jBaseSat')); if (JL.tampil) { JL.ikut = JL.tampil.ikut; $('jIkut').classList.toggle('on', JL.ikut); JL.sudahAwal = 1; }
    JM.on('moveend', function () { if (JM && JL.sudahAwal) JL.tampil = { c: JM.getCenter(), z: JM.getZoom(), ikut: JL.ikut }; });
    var qj = /[?&]jelajah=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/.exec(location.search || '');
    if (qj) { JL.ikut = false; if ($('jIkut')) $('jIkut').classList.remove('on'); JM.setView([+qj[1], +qj[2]], 15); }
  }
  kvGet('tripAktif').then(function (t) { if (t && !JL.trip) JL.trip = t; if (JL.trip && JL.trip.tujuan && !JL.rute) setTujuan(JL.trip.tujuan, true); ruteTulis(); jelRekTanda(); });
  mulaiGps(); kompasMulai(); wake(true); perbarui();
}
/* v7.00 butir 65: tombol peta selalu di antara panel atas dan bilah rincian; dibagi beberapa kolom bila layarnya pendek */
function jelTata() { if ($('toast').style.display === 'block') toastLetak(); var c = $('jelCtrl'), p = $('jelPanel'), s = $('jSheetBtn'), w = $('jelPeta'); if (!c || !p || !w) return; var W = w.getBoundingClientRect(), dk = $('jDekat'), atas = p.getBoundingClientRect().bottom - W.top + 8;
  if (dk && !dk.classList.contains('hide')) { dk.style.top = atas + 'px'; }
  if (dk) dk.style.right = (c.offsetWidth + 20) + 'px';
  var t = $('jKap'), js = $('jelSheet'); if (js.classList.contains('min') || !JL._shH) JL._shH = js.classList.contains('min') ? Math.round(W.bottom - js.getBoundingClientRect().top) + 8 : 70; var sh = JL._shH, tg = t.children.length * (t.firstChild.offsetHeight + 2) + 10, kb = $('jKam').offsetHeight + 8, muat = W.height - sh - atas, dua = tg + kb > muat;   /* layar pendek: dua kolom, dan tombol kamera di sampingnya */
  c.classList.toggle('pendek', dua); t.style.gridTemplateRows = dua ? 'repeat(' + Math.max(1, Math.min(3, Math.floor((muat - 6) / (t.firstChild.offsetHeight + 2)))) + ',auto)' : ''; c.style.top = atas + 'px'; c.style.bottom = sh + 'px'; document.documentElement.style.setProperty('--jk', (c.offsetWidth + 18) + 'px'); }
function jelIngatan() { try { return JSON.parse(LS.getItem('lapJel') || '{}') || {}; } catch (e) { return {}; } }
function jelIngat() { var m = ['jlIri', 'jlJbt', 'jlLsr', 'jlIjd', 'jlPos'].filter(function (i) { return $(i) && !$(i).checked; }); LS.setItem('lapJel', JSON.stringify({ mati: m, lip: !!($('jlLip') && $('jlLip').checked), sat: !!(JM && JL.baseSat && JM.hasLayer(JL.baseSat)) })); }   /* v7.00 butir 69 */
function jelBagikanSta() {
  var o = S.kini; if (!o || o.lat == null) { toast('Menunggu posisi GPS…', 2000); return; }
  var sta = $('jS') ? $('jS').textContent : 'STA –', ru = $('jR') ? $('jR').textContent : '';
  var txt = sta + (ru ? ' · ' + ru : '') + '\nhttps://maps.google.com/?q=' + o.lat.toFixed(6) + ',' + o.lon.toFixed(6) + '\n(SASANDO · PJN II NTT)';
  if (navigator.share) navigator.share({ title: 'Lokasi ' + sta, text: txt }).catch(function () { });
  else if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { toast('✓ Lokasi STA disalin', 2000); }).catch(function () { toast(txt, 3000); });
  else toast(txt, 3000);
}
function jelCariCepat() { pilihTujuan(); }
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
  JL.lgIri = L.layerGroup().addTo(JM); JL.lgIjd = L.layerGroup().addTo(JM); JL.lgJbt = L.layerGroup().addTo(JM); JL.lgLsr = L.layerGroup().addTo(JM); JL.lgPos = L.layerGroup().addTo(JM); JL.lgTk = L.layerGroup().addTo(JM); JL.lgPtk = L.layerGroup().addTo(JM); JL.ptk = null; JL.lgLip = null; titikGambar();
  /* v7.00 butir 68: potongan 100 m yang bersambung dan sewarna digabung menjadi satu garis (±9.000 → ±1.500 garis) */
  var GR = [], ak = null; I.seg.forEach(function (g) { var r = I.ruas[g.id] || {}, w = r.w2 ? iriWarna(g.sa == null ? null : iri(g.id, g.sa)) : ''; if (ak && ak.id === g.id && ak.w === w && ak.uj[0] === g.la[0] && ak.uj[1] === g.la[1]) { ak.p.push(g.lb); ak.uj = g.lb; } else { ak = { id: g.id, r: r, w: w, p: [g.la, g.lb], uj: g.lb }; GR.push(ak); } });
  GR.forEach(function (g) { var r = g.r; if (r.w2) L.polyline(g.p, { renderer: rend, color: g.w, weight: 5, opacity: .9, interactive: false }).addTo(JL.lgIri);
    else L.polyline(g.p, { renderer: rend, color: '#94A3B8', weight: 3, opacity: .8 }).addTo(JL.lgIri).bindPopup('<b>' + esc(g.id + ' ' + (r.n || '')) + '</b><br>' + esc(satTeks({ sat: r.sat, ppk: r.ppk })) + '<br><span style="color:#64748b">ruas nasional di luar PJN II</span>'); });
  (I.ijd || []).forEach(function (u) { var P = dekode(u.g || ''); if (P.length > 1) L.polyline(P, { renderer: rend, color: '#A855F7', weight: 4, opacity: .9, dashArray: u.perk ? '6 5' : null }).addTo(JL.lgIjd).bindPopup('<b>IJD ' + esc(u.sub) + '</b><br>STA ' + fmtSta(Math.min(u.s[0], u.s[u.s.length - 1])) + ' – ' + fmtSta(Math.max(u.s[0], u.s[u.s.length - 1])) + (u.perk ? ' <i>(perkiraan dari garis KMZ)</i>' : '') + (u.kab ? '<br>' + esc(u.kab) : '') + (u.pk && u.pk.length ? '<br>Paket ' + esc(u.pk.join(', ')) : '') + (u.cek ? '<br><span style="color:#b45309">⚠ ' + esc(u.cek) + '</span>' : '')); });
  JL.pt = [];   /* v7.00 butir 68: jembatan & longsoran (±1.190 titik) dibuat hanya bila terlihat; saat diperkecil digambar sebagai titik di satu kanvas */
  I.jbt.forEach(function (j) { JL.pt.push({ g: 'lgJbt', la: j.lat, lo: j.lon, w: j.w2 === 0 ? '#94A3B8' : '#1D4ED8', buat: function () { return L.marker([j.lat, j.lon], { icon: ikon(j.w2 === 0 ? 'ikJ ikJn' : 'ikJ', j.n) }).bindPopup('<b>Jembatan ' + esc(j.n) + '</b>' + (j.w2 === 0 ? '<br><span style="color:#64748b">di luar PJN II' + (j.ppk ? ' · ' + esc(j.ppk) : '') + '</span>' : '') + '<br>STA ' + fmtSta(j.sta) + ' · P ' + (j.p || '?') + ' m · L ' + (j.lb || '?') + ' m' + (j.ba ? '<br>' + esc(j.ba) : '') + (j.th ? ' · ' + j.th : '') + '<br><a onclick="LP.tujuan(\'j\',\'' + esc(j.id) + '\')">jadikan tujuan</a>'); } }); });
  I.lsr.forEach(function (t) { var w = { permanen: '#16A34A', semi: '#2563EB', sementara: '#EAB308', belum: '#DC2626' }[t.st] || '#9CA3AF', sta = lsrSta(t);
    JL.pt.push({ g: 'lgLsr', id: t.id, la: t.lat, lo: t.lon, w: w, buat: function () { return L.marker([t.lat, t.lon], { icon: ikon('ikL', 'Longsoran ' + sta, w) }).bindPopup('<b>' + esc(t.n && !/STA/.test(t.n) ? t.n : 'Longsoran') + '</b><br>' + esc(sta) + ' · ' + esc(t.j || t.st || 'belum diisi') + '<br><a onclick="LP.tujuan(\'l\',\'' + esc(t.id) + '\')">jadikan tujuan</a>'); } }); });
  I.posko.forEach(function (p, k) { L.marker([p.lat, p.lon], { icon: ikon('ikP', 'Posko ' + p.n) }).addTo(JL.lgPos).bindPopup('<b>Posko ' + esc(p.n) + '</b><br>STA ' + esc(p.sta || '') + ' · ' + esc(p.per || '') + '<br><a onclick="LP.tujuan(\'p\',' + k + ')">jadikan tujuan</a>'); });
  JL.kecil = {}; ['lgJbt', 'lgLsr'].forEach(function (g) { JL.kecil[g] = L.layerGroup(); }); JM.on('moveend zoomend', jelTitik); jelTitik();
  JL.pos = L.marker([0, 0], { icon: L.divIcon({ html: '<div class="posU"><div class="posFov"></div><div class="posB"><svg viewBox="0 0 28 46" aria-hidden="true"><rect x="4" y="18" width="20" height="25" rx="3" fill="#E8A317" stroke="#fff" stroke-width="2"/><rect x="5" y="2" width="18" height="15" rx="4" fill="#14274A" stroke="#fff" stroke-width="2"/><rect x="8" y="5" width="12" height="5" rx="1.500" fill="#DCEBFA"/></svg></div><div class="posR"></div></div>', className: '', iconSize: [36, 36], iconAnchor: [18, 18] }), interactive: false, zIndexOffset: 1000 });
  JL.acc = L.circle([0, 0], { radius: 10, color: '#DC2626', weight: 1, fillOpacity: .08, interactive: false });
  if (JL.rute) gambarRute(); }
function jelTitik() { if (!JM || !JL.pt) return; var dekat = JM.getZoom() >= 12, B = JM.getBounds().pad(JL.putar ? 0.5 : 0.2);
  ['lgJbt', 'lgLsr'].forEach(function (g) { var k = JL.kecil[g], G = JL[g], tampil = JM.hasLayer(G);
    if (dekat || !tampil) { if (JM.hasLayer(k)) JM.removeLayer(k); } else { if (!k._isi) { k._isi = 1; if (!JL.rendT) JL.rendT = L.canvas({ padding: 0.3 }); JL.pt.forEach(function (p) { if (p.g === g) L.circleMarker([p.la, p.lo], { renderer: JL.rendT, radius: g === 'lgLsr' ? 4 : 2.5, color: '#fff', weight: 1, fillColor: p.w, fillOpacity: 1, interactive: false }).addTo(k); }); } if (!JM.hasLayer(k)) k.addTo(JM); } });
  JL.pt.forEach(function (p) { var G = JL[p.g], mau = dekat && B.contains([p.la, p.lo]); if (mau) { if (!p.m) p.m = p.buat(); if (!p.ada) { G.addLayer(p.m); p.ada = 1; } } else if (p.ada) { G.removeLayer(p.m); p.ada = 0; } }); }
function petaPutarUkur() { var w = $('jelPeta'), m = $('jelMap'); if (!w || !m) return; if (!JL.putar) { m.style.left = m.style.top = m.style.width = m.style.height = ''; return; }
  var W = w.clientWidth, H = w.clientHeight, d = Math.min(Math.ceil(Math.hypot(W, H)) + 4, 960); m.style.width = d + 'px'; m.style.height = d + 'px'; m.style.left = Math.round((W - d) / 2) + 'px'; m.style.top = Math.round((H - d) / 2) + 'px'; }   /* v6.40: batas maks 960px cegah OOM VRAM iOS */
window.addEventListener('resize', function () { if (JL.putar && !JL._putarBusy) { petaPutarUkur(); if (JM) try { JM.invalidateSize(false); } catch (e) { } } });
function tutupJelajah() { if (JL._putarT) { clearTimeout(JL._putarT); JL._putarT = null; } JL._putarBusy = false; if (JL._offT) { window.removeEventListener('online', JL._offT); window.removeEventListener('offline', JL._offT); JL._offT = null; } if (window.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) { console.warn('suara', e); } var c = $('jCariDlg'); if (c) c.remove(); var j = $('jel'); if (j) j.remove(); var t = $('tj'); if (t) t.remove(); if (JM) { try { JM.remove(); } catch (e) { } JM = null; } JL.garis = null; JL.keJalan = null; JL.lgLip = JL.lgTk = JL.lgPtk = null; }

/* ---------- v7.05 butir 14: catat titik di tempat (lubang, titik rawan, status longsoran). Paling banyak 4 ketukan; tanpa sinyal titiknya antre di HP */
var TK_RAWAN = [['longsor', 'Longsor baru'], ['banjir', 'Banjir'], ['abrasi', 'Abrasi'], ['macet', 'Rawan macet'], ['kecelakaan', 'Rawan kecelakaan']], TK_ST = ['Belum ditangani', 'Sementara', 'Semi permanen', 'Permanen'], TK_KIRIM = false;
function ppkPendekL(v) { var m = String(v || '').match(/PPK\s*(\d+\.\d+)/i); return m ? 'PPK ' + m[1] : ''; }
function titikBoleh() { return !!(S.prof && S.prof.tingkat === 'penuh' && /^(admin|ppk|staf_ppk)$/.test(S.prof.peran || '')); }
function titikDaftar() { return kvGet('titikAntre').then(function (L) { return L || []; }); }
function titikBuka() {
  var o = S.kini, K = lokasi(o); if (!o || !o.lat) return toast('Menunggu posisi GPS…', 2500);
  if ((o.acc || 0) > 60) return toast('GPS belum teliti (±' + Math.round(o.acc) + ' m). Tunggu sebentar di tempat terbuka.', 3500);
  var saya = S.prof.peran === 'admin' ? '' : ppkPendekL(S.prof.ppk), ppk = ppkPendekL(K.ppk) || (K.jenis === 'luar' || K.jenis === 'nasional' && !o.w2 ? '' : saya);
  if (!ppk) return toast('Titik hanya bisa dicatat di ruas PJN II atau jalur IJD.', 3500);
  if (saya && ppk !== saya) return toast('Ini wilayah ' + ppk + '. Akun Anda hanya bisa mencatat di wilayah ' + saya + '.', 4000);
  var T = { uid: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), waktu: new Date().toISOString(), lat: o.lat, lon: o.lon, acc: Math.round(o.acc || 0), sta: K.staT, rid: K.rid, ruas: K.ruas, ppk: ppk };
  titikDaftar().then(function (L) { var tolak = L.filter(function (x) { return x.alasan; });
    formBuka('Catat titik', '<div class="note"><b>' + (T.sta ? 'STA ' + esc(T.sta) : 'Tanpa STA') + '</b> · ' + esc(pendek(T.ruas, 44)) + ' · ' + esc(ppk) + ' · ±' + T.acc + ' m</div><div class="tkP"><button type="button" data-j="lubang">' + ik('awas') + 'Lubang</button><button type="button" data-j="rawan">' + ik('info') + 'Titik rawan</button><button type="button" data-j="longsoran">' + ik('longsor') + 'Status longsoran</button></div>' +
      (L.length > tolak.length ? '<div class="note">' + (L.length - tolak.length) + ' titik menunggu dikirim.</div>' : '') + tolak.map(function (x) { return '<div class="msg err tkT">' + esc(titikNama(x) + ': ' + x.alasan) + ' <button type="button" class="btn o" data-h="' + x.uid + '">Hapus</button></div>'; }).join(''));
    [].forEach.call(document.querySelectorAll('#fDlg [data-j]'), function (b) { b.onclick = function () { titikIsi(T, b.getAttribute('data-j')); }; });
    [].forEach.call(document.querySelectorAll('#fDlg [data-h]'), function (b) { b.onclick = function () { titikDaftar().then(function (M) { return kvSet('titikAntre', M.filter(function (x) { return x.uid !== b.getAttribute('data-h'); })); }).then(function () { b.parentNode.remove(); titikGambar(); }); }; });
  }).catch(function (e) { toast('Daftar titik tidak terbaca: ' + esc(e && e.message || e), 4000); }); }
function titikNama(x) { return (x.jenis === 'lubang' ? 'Lubang' : x.jenis === 'longsoran' ? 'Status longsoran' : 'Titik ' + ((TK_RAWAN.filter(function (r) { return r[0] === x.jenis; })[0] || [0, x.jenis])[1]).toLowerCase()) + (x.sta ? ' STA ' + x.sta : ''); }
function titikIsi(T, j) { var P = xy(T.lat, T.lon), D = [], pil = '', isi;
  if (j === 'longsoran') { D = (S.idx && S.idx.lsr || []).map(function (t) { var a = xy(t.lat, t.lon); return { t: t, d: Math.hypot(a[0] - P[0], a[1] - P[1]) }; }).filter(function (x) { return x.d <= 500 && /^LS-/.test(x.t.id || ''); }).sort(function (a, b) { return a.d - b.d; }).slice(0, 3);
    if (!D.length) { formBuka('Status longsoran', '<div class="note">Tidak ada titik longsoran yang tercatat dalam 500 m dari sini.</div><button type="button" class="btn lebar fUtama" id="tkB">Catat sebagai longsor baru</button><button type="button" class="btn o lebar" id="fBatal">Batal</button>'); $('fBatal').onclick = formTutup; $('tkB').onclick = function () { T.jenis = 'longsor'; titikSimpan(T, false); }; return; }
    isi = '<div class="tkL">' + D.map(function (x, i) { return '<label><input type="radio" name="tkLs" value="' + i + '"' + (i ? '' : ' checked') + '><span><b>' + esc(lsrSta(x.t)) + '</b><small>' + jarakTeks(x.d) + ' dari sini · sekarang: ' + esc(x.t.j || 'belum diisi') + '</small></span></label>'; }).join('') + '</div><div class="tkC">' + TK_ST.map(function (s) { return '<button type="button" data-v="' + s + '">' + s + '</button>'; }).join('') + '</div>'; }
  else if (j === 'rawan') isi = '<div class="tkC">' + TK_RAWAN.map(function (r) { return '<button type="button" data-v="' + r[0] + '">' + r[1] + '</button>'; }).join('') + '</div>';
  else { isi = ''; pil = 'lubang'; }
  formBuka(j === 'lubang' ? 'Lubang' : j === 'rawan' ? 'Titik rawan' : 'Status longsoran', '<div class="note"><b>' + (T.sta ? 'STA ' + esc(T.sta) : 'Tanpa STA') + '</b> · ' + esc(pendek(T.ruas, 44)) + '</div>' + isi + '<label>Keterangan (boleh kosong)</label><textarea id="tkK" maxlength="200" rows="2"></textarea><button type="button" class="btn lebar fUtama" id="tkS">Simpan</button><button type="button" class="btn o lebar" id="tkF">' + ik('kamera') + ' Simpan, lalu ambil foto</button>');
  var mati = function () { $('tkS').disabled = $('tkF').disabled = !pil; }; mati();
  [].forEach.call(document.querySelectorAll('#fDlg [data-v]'), function (b) { b.onclick = function () { pil = b.getAttribute('data-v'); [].forEach.call(document.querySelectorAll('#fDlg [data-v]'), function (c) { c.classList.toggle('on', c === b); }); mati(); }; });
  var simpan = function (foto) { if (!pil) return; T.ket = $('tkK').value.trim(); if (j === 'longsoran') { var x = D[+(document.querySelector('#fDlg [name=tkLs]:checked') || {}).value || 0].t; T.jenis = 'longsoran'; T.lsr = x.id; T.status = pil; T.sta = lsrSta(x).replace(/^STA /, '').replace(/ \(.*/, ''); T.lat = x.lat; T.lon = x.lon; x.j = pil; x.st = { 'Belum ditangani': 'belum', 'Sementara': 'sementara', 'Semi permanen': 'semi', 'Permanen': 'permanen' }[pil]; } else T.jenis = j === 'rawan' ? pil : 'lubang'; titikSimpan(T, foto); };
  $('tkS').onclick = function () { simpan(false); }; $('tkF').onclick = function () { simpan(true); }; }
function titikSimpan(T, foto) { titikDaftar().then(function (L) { L.push(T); return kvSet('titikAntre', L); }).then(function () { formTutup(); titikGambar(); titikKirim();
    if (foto) { S.kaitTitik = T.jenis === 'longsoran' ? 'lsr:' + T.lsr : 'titik:PT-' + T.ppk.replace(/\D/g, '') + '-' + T.uid.slice(-8); S.ketSimpan = (T.jenis === 'longsoran' ? 'Longsoran ' + T.status.toLowerCase() : titikNama(T).replace(/ STA .*/, '')) + (T.ket ? ' · ' + T.ket : ''); JL.dariJel = 1; izinSensor(); layar('kamera'); toast('✓ Titik tersimpan. Ambil fotonya sekarang.', 3500); }
    else toast('✓ ' + esc(titikNama(T)) + (navigator.onLine ? ' dicatat.' : ' disimpan di HP, terkirim saat ada sinyal.'), 3500); })
  .catch(function (e) { formPesan('Titik tidak bisa disimpan di HP: ' + (e && e.message || 'ruang penuh')); }); }
function titikKirim() { if (TK_KIRIM || !navigator.onLine || !S.t) return; TK_KIRIM = true;
  titikDaftar().then(function (L) { var x = L.filter(function (y) { return !y.alasan; })[0]; if (!x) { TK_KIRIM = false; return; }
    var buang = function (beres) { return titikDaftar().then(function (M) { return kvSet('titikAntre', beres ? M.filter(function (y) { return y.uid !== x.uid; }) : M.map(function (y) { if (y.uid === x.uid) y.alasan = x.alasan; return y; })); }); };
    return apiPost({ api: 'titik', t: S.t, uid: x.uid, jenis: x.jenis, lsr: x.lsr || '', status: x.status || '', lat: x.lat, lon: x.lon, acc: x.acc, sta: x.sta, rid: x.rid, ruas: x.ruas, ppk: x.ppk, ket: x.ket || '', waktu: x.waktu }).then(function () {
      return buang(true).then(function () { return kvGet('titikBaru'); }).then(function (B) { B = (B || []).filter(function (y) { return y.uid !== x.uid; }); B.unshift({ uid: x.uid, jenis: x.jenis, sta: x.sta, lat: x.lat, lon: x.lon, waktu: x.waktu }); return kvSet('titikBaru', B.slice(0, 60)); }); },
      function (e) { if (!e || !e.srv || /LOGIN|WAJIB_EMAIL/.test(e.message)) throw e; x.alasan = e.message; return buang(false).then(function () { toast(esc(titikNama(x)) + ' ditolak: ' + esc(e.message), 5000); }); })
      .then(function () { TK_KIRIM = false; titikGambar(); titikKirim(); }); }).catch(function (e) { TK_KIRIM = false; console.warn('titikKirim', e); }); }
/* titik yang dicatat dari HP ini: bergaris putus = belum terkirim */
function titikGambar() { if (!JM || !JL.lgTk) return; Promise.all([titikDaftar(), kvGet('titikBaru')]).then(function (r) { if (!JM || !JL.lgTk) return; JL.lgTk.clearLayers(); r[0].map(function (x) { return [x, 1]; }).concat((r[1] || []).map(function (x) { return [x, 0]; })).forEach(function (z) { var x = z[0]; if (x.jenis === 'longsoran') return; L.circleMarker([x.lat, x.lon], { radius: 9, color: z[1] ? '#0F172A' : '#fff', weight: 2.5, dashArray: z[1] ? '3 3' : null, fillColor: x.jenis === 'lubang' ? '#DC2626' : '#F97316', fillOpacity: 1 }).addTo(JL.lgTk).bindPopup('<b>' + esc(titikNama(x)) + '</b><br>' + (x.alasan ? 'Ditolak: ' + esc(x.alasan) : z[1] ? 'Menunggu dikirim' : 'Sudah masuk ke menu Posko') + '<br>' + new Date(x.waktu).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })); }); }).catch(function (e) { console.warn('titikGambar', e); }); }

/* ---------- v7.05 butir 15: lapisan Belum terfoto 30 hari. Hitungannya sama dengan menu Kamera web: titik STA tiap 100 m, dikelompokkan per km; jalur IJD dihitung terpisah */
function liputMuat() { return kvGet('liputan').then(function (o) { S.lip = S.lip || o || null; liputTulis(); if (!navigator.onLine || !S.t || (S.lip && Date.now() - (S.lip._t || 0) < 1800e3)) return;
    return api({ api: 'liputan', t: S.t }).then(function (r) { if (!r || !r.L) return; r._t = Date.now(); S.lip = r; liputTulis(); return kvSet('liputan', r); }); }).catch(function (e) { console.warn('liputan', e); liputTulis(); }); }
function liputHitung(d) { var o = { total: 0, belum: 0, ijd: 0, ijdBelum: 0, G: [] }; if (!d || !S.data || !S.idx) return o;
  (S.data.ruas || []).forEach(function (r) { var x = S.data.sta && S.data.sta[r.id]; if (!r.w2 || !x || !x.s || !x.g) return; var Q = x._q = x._q || dekode(x.g), ada = {}, k = null; (d.L[r.id] || []).forEach(function (m) { ada[m] = 1; });
    x.s.forEach(function (h, i) { if (!Q[i]) return; var km = Math.floor(h / 10), a = !!ada[km]; o.total += .1; if (!a) o.belum += .1; if (!k || k.a !== a) { if (k) k.P.push(Q[i]); k = { a: a, P: [] }; o.G.push(k); } k.P.push(Q[i]); }); });
  (S.idx.ijd || []).forEach(function (u) { var Q = dekode(u.g || ''), s = u.s || [], ada = {}, k = null; if (Q.length < 2 || Q.length !== s.length) return; ((d.I || {})[u.sub] || []).forEach(function (m) { ada[m] = 1; });
    for (var i = 1; i < Q.length; i++) { var p = Math.abs(s[i] - s[i - 1]) / 1000, a = !!ada[Math.floor((s[i] + s[i - 1]) / 2000)]; o.ijd += p; if (!a) o.ijdBelum += p; if (!k || k.a !== a) { k = { a: a, P: [Q[i - 1]] }; o.G.push(k); } k.P.push(Q[i]); } }); return o; }
function kmL(v) { return v.toFixed(1).replace('.', ','); }
function liputTulis() { var cb = $('jlLip'), k = $('jLipK'), on = !!(cb && cb.checked); if (!k) return; if (JL.lgLip && JM) { JM.removeLayer(JL.lgLip); JL.lgLip = null; }
  if (JM && JL.lgIri) { var iri = !on && (!$('jlIri') || $('jlIri').checked); if (iri && !JM.hasLayer(JL.lgIri)) JL.lgIri.addTo(JM); if (!iri && JM.hasLayer(JL.lgIri)) JM.removeLayer(JL.lgIri); }   /* warna kondisi jalan disembunyikan supaya merahnya tidak tertukar */
  k.classList.toggle('hide', !on); if (!on) return; if (!S.lip) { k.textContent = navigator.onLine ? 'Memuat…' : 'Belum pernah diunduh. Buka lapisan ini sekali saat ada sinyal.'; return; }
  var H = liputHitung(S.lip); k.innerHTML = '<i style="background:#DC2626"></i>belum <b>' + kmL(H.belum) + ' km</b> dari ' + kmL(H.total) + ' km jalan nasional' + (H.ijd ? '<br>jalur IJD: belum <b>' + kmL(H.ijdBelum) + ' km</b> dari ' + kmL(H.ijd) + ' km' : '') + '<br><i style="background:#16A34A"></i>sudah difoto dalam 30 hari' + (S.lip.t ? '<br>data ' + new Date(S.lip.t).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');
  if (!JM) return; var g = L.layerGroup(), rd = L.canvas({ padding: 0.5 }); H.G.forEach(function (z) { if (z.P.length > 1) L.polyline(z.P, { renderer: rd, color: z.a ? '#16A34A' : '#DC2626', weight: z.a ? 4 : 6, opacity: .9, interactive: false }).addTo(g); }); JL.lgLip = g.addTo(JM); }

/* ---------- v7.05 butir 16: peringatan suara (jembatan, longsoran, belokan rute) dengan suara bawaan HP. Satu titik berbunyi satu kali dalam 15 menit */
function suaraOn() { return LS.getItem('lapSuara') !== '0' && !!window.speechSynthesis && !!window.SpeechSynthesisUtterance; }
function ucap(t, id) { if (!suaraOn() || document.hidden) return false; var U = JL.ucap = JL.ucap || {}; if (id && U[id] && Date.now() - U[id] < 900e3) return false; if (id) U[id] = Date.now();
  try { var u = new SpeechSynthesisUtterance(t), v = speechSynthesis.getVoices().filter(function (x) { return /^id\b|^in\b/i.test(x.lang || ''); })[0]; u.lang = 'id-ID'; if (v) u.voice = v; speechSynthesis.speak(u); return true; } catch (e) { console.warn('ucap', e); return false; } }
function jarakUcap(d) { return Math.max(50, Math.round(d / 50) * 50) + ' meter lagi'; }
function ucapDepan(o, j, l) { if (!o || o.gerak == null) return;   /* arah jalan belum pasti: jangan bersuara, supaya titik yang sudah dilewati tidak disebut */
  if (j) ucap('Jembatan ' + j.n + ', ' + jarakUcap(Math.abs(j.sta - o.sta)), 'j:' + (j.id || j.n)); if (l) ucap('Longsoran, ' + jarakUcap(Math.abs(l._sta - o.sta)) + (l.j ? ', ' + l.j : ''), 'l:' + l.id); }
/* belokan = perubahan arah rute 40 m sebelum dan sesudah pergantian ruas */
function arahBelok(R, s) { var di = function (q) { q = Math.max(0, Math.min(R.total, q)); for (var i = 1; i < R.cum.length; i++) if (R.cum[i] >= q) { var t = (q - R.cum[i - 1]) / ((R.cum[i] - R.cum[i - 1]) || 1), a = R.xy[i - 1], b = R.xy[i]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; } return R.xy[R.xy.length - 1]; };
  var a = di(s - 40), b = di(s), c = di(s + 40), h = function (p, q) { return Math.atan2(q[0] - p[0], q[1] - p[1]) * 180 / Math.PI; }, d = ((h(b, c) - h(a, b) + 540) % 360) - 180; return Math.abs(d) < 30 ? 'Lurus' : d > 0 ? 'Belok kanan' : 'Belok kiri'; }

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
  I.lsr.forEach(function (t) { L2.push({ j: 'l', id: t.id, n: lsrSta(t) + (t.n && !/STA/.test(t.n) ? ' · ' + t.n : ''), sub: 'Longsoran · ' + (t.j || t.st || 'belum diisi') + (t._rid ? ' · ' + t._rid : ''), lat: t.lat, lon: t.lon }); });
  I.jbt.forEach(function (j) { L2.push({ j: 'j', id: j.id, n: j.n, sub: 'Jembatan · STA ' + fmtSta(j.sta) + ' · ' + j.rid, lat: j.lat, lon: j.lon }); });
  I.posko.forEach(function (q, k) { L2.push({ j: 'p', id: k, n: 'Posko ' + q.n, sub: 'Posko · STA ' + (q.sta || ''), lat: q.lat, lon: q.lon }); });
  (S.data.paket || []).forEach(function (k) { if (k.pt) L2.push({ j: 'k', id: k.k, n: k.k + ' ' + k.n, sub: 'Paket · ' + (k.ppk || ''), lat: k.pt[0], lon: k.pt[1] }); });
  if (p) L2.forEach(function (x) { var a = xy(x.lat, x.lon), b = xy(p.lat, p.lon); x.dk = Math.hypot(a[0] - b[0], a[1] - b[1]); });
  return L2; }
/* v7.00 butir 70: satu kotak untuk STA, jembatan, longsoran, posko, paket, dan ruas; urut dari yang terdekat; tiap hasil bisa Dilihat atau dijadikan Rute */
function titikSta(rid, st) { var g = S.idx.seg.filter(function (x) { return x.id === rid && x.sa != null && Math.min(x.sa, x.sb) <= st && Math.max(x.sa, x.sb) >= st; })[0]; if (!g) return null; var f = g.sb === g.sa ? 0 : (st - g.sa) / (g.sb - g.sa); return [g.la[0] + f * (g.lb[0] - g.la[0]), g.la[1] + f * (g.lb[1] - g.la[1])]; }
function cariSta(q) { var m = q.match(/^(?:sta\s*)?(\d{1,3})\s*[+.,]\s*(\d{1,3})\s*(.*)$/i); if (!m) return []; var st = +m[1] * 1000 + +(m[2] + '00').slice(0, 3), sisa = m[3].trim(), kini = S.kini && S.kini.rid, o = [];
  Object.keys(S.data.sta || {}).forEach(function (rid) { var r = S.idx.ruas[rid] || {}; if (!r.w2 && rid !== kini) return; if (sisa && (rid + ' ' + (r.n || '')).toLowerCase().indexOf(sisa) < 0) return; var p = titikSta(rid, st); if (p) o.push({ j: 's', id: rid + ':' + st, n: 'STA ' + fmtSta(st) + ' · ' + (r.n || rid), sub: 'Ruas ' + rid + (r.ppk ? ' · ' + r.ppk : ''), lat: p[0], lon: p[1], atas: rid === kini ? 1 : 0 }); });
  var p = S.pos; if (p) o.forEach(function (x) { var a = xy(x.lat, x.lon), b = xy(p.lat, p.lon); x.dk = Math.hypot(a[0] - b[0], a[1] - b[1]); }); return o; }
function pilihTujuan() { var t = $('tj'); if (t) t.remove(); t = document.createElement('div'); t.id = 'tj'; var J = '', L2 = daftarTujuan(), G = { l: ['Longsoran', 'longsor'], j: ['Jembatan', 'jembatan'], p: ['Posko', 'posko'], k: ['Paket', 'paket'], s: ['STA', 'tujuan'], r: ['Ruas', 'jejak'] };
  Object.keys(S.data.sta || {}).forEach(function (rid) { var r = S.idx.ruas[rid] || {}, g = S.idx.seg.filter(function (x) { return x.id === rid; })[0]; if (r.w2 && g) L2.push({ j: 'r', id: rid, n: (r.n || rid), sub: 'Ruas ' + rid + (r.ppk ? ' · ' + r.ppk : ''), lat: g.la[0], lon: g.la[1], dk: S.pos ? (function () { var a = xy(g.la[0], g.la[1]), b = xy(S.pos.lat, S.pos.lon); return Math.hypot(a[0] - b[0], a[1] - b[1]); })() : null }); });
  t.innerHTML = '<div class="tjK"><div class="tjH"><b>Cari lokasi atau tujuan</b><button id="tjX" aria-label="Tutup">' + ik('tutup') + '</button></div><input id="tjQ" type="search" enterkeyhint="search" placeholder="STA 12+300, nama jembatan, ruas, kode paket"><div class="tjS" id="tjS">' +
    [['', 'Semua'], ['l', 'Longsoran'], ['j', 'Jembatan'], ['k', 'Paket'], ['p', 'Posko'], ['r', 'Ruas']].map(function (x) { return '<button type="button" data-j="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div><div id="tjL"></div>' + (JL.rute ? '<button class="btn o lebar" id="tjHapus">' + ik('selesai') + ' Hentikan rute</button>' : '') + '</div>';
  document.body.appendChild(t);
  var tulis = function () { t.querySelectorAll('#tjS button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-j') === J); });
    var q = ($('tjQ').value || '').trim().toLowerCase(), kata = q.split(/\s+/).filter(Boolean), sta = !J || J === 'r' ? cariSta(q) : [], X = sta.length ? sta : L2.filter(function (x) { if (J && x.j !== J) return false; var h = (x.n + ' ' + x.sub).toLowerCase(); return kata.every(function (k) { return h.indexOf(k) >= 0; }); });
    var awal = function (x) { return q && x.n.toLowerCase().indexOf(q) === 0 ? 1 : 0; }; X.sort(function (a, b) { return ((b.atas || 0) - (a.atas || 0)) || (a.dk == null || b.dk == null ? awal(b) - awal(a) : a.dk - b.dk); }); X = X.slice(0, 60);
    $('tjL').innerHTML = X.length ? X.map(function (x, i) { return '<div class="tjI" data-i="' + i + '"><span class="tjIk">' + ik((G[x.j] || G.s)[1]) + '</span><div><b>' + esc(x.n) + '</b><small>' + esc(x.sub) + (x.dk != null ? ' · ' + jarakTeks(x.dk) : '') + '</small></div><button type="button" class="tjLi" data-l="' + i + '">Lihat</button><button type="button" class="tjRu" data-r="' + i + '">Rute</button></div>'; }).join('') : '<div class="note" style="padding:12px 4px">' + (/^\s*(sta)?\s*\d/i.test(q) ? 'STA itu tidak ada di ruas PJN II. Tulis seperti 12+300; tambahkan nama ruas bila perlu.' : 'Tidak ditemukan.') + '</div>';
    $('tjL').onclick = function (e) { var b = e.target.closest('button'), d = e.target.closest('.tjI'); if (!d) return; var x = X[+d.getAttribute('data-i')]; if (b && b.classList.contains('tjLi')) { t.remove(); if (JM) { JL.ikut = false; if ($('jIkut')) $('jIkut').classList.remove('on'); JM.setView([x.lat, x.lon], 16); if (JL.tanda) JM.removeLayer(JL.tanda); JL.tanda = L.circleMarker([x.lat, x.lon], { radius: 13, color: '#F2C14E', weight: 4, fill: false, interactive: false }).addTo(JM); toast(esc(x.n), 2500); } return; } setTujuan(x); t.remove(); }; };
  t.querySelectorAll('#tjS button').forEach(function (b) { b.onclick = function () { J = b.getAttribute('data-j'); tulis(); }; });
  var tw = 0; $('tjQ').oninput = function () { clearTimeout(tw); tw = setTimeout(tulis, 120); }; $('tjX').onclick = function () { t.remove(); }; if ($('tjHapus')) $('tjHapus').onclick = function () { hentiRute(); t.remove(); }; tulis(); $('tjQ').focus(); }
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
  S.idx.lsr.forEach(function (t) { var q = dek(t.lat, t.lon); if (q && q[0] <= 60) R.titik.push({ k: 'l', n: 'Longsoran ' + lsrSta(t), s: q[1], st: t.j || t.st || '' }); });
  S.idx.posko.forEach(function (t) { var q = dek(t.lat, t.lon); if (q && q[0] <= 150) R.titik.push({ k: 'p', n: 'Posko ' + t.n, s: q[1] }); });
  var ridLama = null; r.jalur.forEach(function (v, k) { if (k === 0) return; var u = r.jalur[k - 1], e = G.adj[u].filter(function (z) { return z[0] === v; })[0]; if (!e || !e[2] || e[2] === ridLama) return; ridLama = e[2];
    var q = dek(G.nd[u].ll[0], G.nd[u].ll[1]); R.titik.push({ k: 'r', n: 'Masuk ruas ' + e[2] + ' ' + pendek((S.idx.ruas[e[2]] || {}).n, 34), s: q ? q[1] : 0 }); });
  R.titik.sort(function (a, b) { return a.s - b.s; }); R.titik.forEach(function (t) { if (t.k === 'r' && t.s > 60) t.arah = arahBelok(R, t.s); });   /* v7.05 butir 16 */
  (JL.trip && JL.trip.lewat || []).forEach(function (l) { R.titik.forEach(function (t) { if (t.n === l.n) t.lewat = l.t; }); });
  JL.rute = R; gambarRute(); ruteTulis(); if (!diam) toast('Rute ke ' + esc(x.n) + ': ' + jarakTeks(R.total) + ' lewat ruas nasional.', 4000);
  if (JM) JM.fitBounds(L.latLngBounds(pts), { padding: [30, 30] }); }
function gambarRute() { if (!JM || !JL.rute || !JL.rute.pts) return; if (JL.garis) JL.garis.forEach(function (g) { JM.removeLayer(g); });
  JL.garis = [L.polyline(JL.rute.pts, { color: '#1D4ED8', weight: 9, opacity: .35, interactive: false }).addTo(JM), L.polyline(JL.rute.pts, { color: '#2563EB', weight: 4, opacity: .95, dashArray: '1,0', interactive: false }).addTo(JM),
    L.marker([JL.rute.tujuan.lat, JL.rute.tujuan.lon], { icon: L.divIcon({ html: '<span class="ikTj">' + ik('tujuan') + '</span>', className: 'ikT', iconSize: [34, 34], iconAnchor: [17, 32] }) }).addTo(JM)]; }
function hentiRute() { if (JM && JL.garis) JL.garis.forEach(function (g) { JM.removeLayer(g); }); JL.garis = null; JL.rute = null; JL.tujuanX = null; if (JL.trip) { JL.trip.tujuan = null; simpanTrip(); } ruteTulis(); }
function ruteMaju(o) { var R = JL.rute; if (!R || !R.xy || !o || !o.lat) { if (R && R.tunggu && o && o.lat) hitungRute(true); return; }
  var P = xy(o.lat, o.lon), best = null, i0 = Math.max(1, R.iSeg - 3);
  for (var i = i0; i < R.xy.length; i++) { var a = R.xy[i - 1], b = R.xy[i], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy, t = L2 ? Math.max(0, Math.min(1, ((P[0] - a[0]) * dx + (P[1] - a[1]) * dy) / L2)) : 0, d = Math.hypot(P[0] - a[0] - t * dx, P[1] - a[1] - t * dy);
    if (!best || d < best[0]) best = [d, R.cum[i - 1] + t * Math.sqrt(L2), i]; if (best && R.cum[i - 1] - best[1] > 3000) break; }
  if (!best) return; var jauh = best[0] > Math.max(120, (o.acc || 0) * 2);
  if (jauh && R.s > 0) { R.salah++; if (R.salah >= 3) { R.salah = 0; toast('Keluar rute – rute dihitung ulang.', 3000); hitungRute(true); } } else { R.salah = 0; if (!jauh) { R.s = Math.max(R.s, best[1]); R.iSeg = best[2]; } }
  var v = o.spd > 1 ? o.spd : null; if (v) R.v = R.v ? R.v * 0.8 + v * 0.2 : v;
  R.titik.forEach(function (t) { if (!t.lewat && R.s >= t.s - 15) { t.lewat = Date.now(); if (JL.trip && t.k !== 'r') { JL.trip.lewat.push({ n: t.n, t: t.lewat, k: t.k }); simpanTrip(); } if (t.k === 'j' || t.k === 'l') toast('✓ Melewati ' + esc(t.n), 2500); } });
  var bl = R.titik.filter(function (t) { return t.arah && !t.lewat && t.s - R.s > 0 && t.s - R.s <= jarakSiaga(o); })[0]; if (bl) ucap(bl.arah + ', ' + jarakUcap(bl.s - R.s) + '.', 'r:' + R.t0 + ':' + Math.round(bl.s));   /* v7.05 butir 16 */
  if (!R.tiba && R.total - R.s < 60) { R.tiba = Date.now(); toast('Tiba di tujuan: ' + esc(R.tujuan.n), 6000); ucap('Tiba di tujuan.', 'tiba:' + R.t0); }
  ruteTulis(); }
function ruteTulis() { var d = $('jRute'); if (!d) return; var bk = d.querySelector('details.rtL'), terbuka = !!(bk && bk.open), gl = bk ? bk.scrollTop : 0; ruteIsi(d); bk = d.querySelector('details.rtL'); if (bk && terbuka) { bk.open = true; bk.scrollTop = gl; } jelTata(); }   /* v7.00 butir 72: daftar tidak menutup sendiri saat GPS bergerak */
function ruteNama(t) { return t.arah ? t.arah + ', ' + t.n.charAt(0).toLowerCase() + t.n.slice(1) : t.n; }
function ruteIsi(d) { var R = JL.rute; d.classList.toggle('hide', !R && !JL.trip);
  if (!R) { d.innerHTML = JL.trip ? '<div class="rtH">' + ik('rekam') + ' Perjalanan direkam · ' + (JL.trip.lewat || []).length + ' titik dilewati <button id="rtS">Selesai</button></div>' : ''; if ($('rtS')) $('rtS').onclick = selesaiTrip; return; }
  if (R.tunggu || R.gagal) { d.innerHTML = '<div class="rtH">' + ik('tujuan') + ' ' + esc(R.tujuan.n) + ' · ' + (R.gagal ? 'tidak tersambung lewat ruas nasional' : 'menunggu GPS…') + ' <button id="rtX">✕</button></div>'; $('rtX').onclick = hentiRute; return; }
  var sisa = Math.max(0, R.total - R.s), v = R.v && R.v > 3 ? R.v : 40 / 3.6, mnt = Math.round(sisa / v / 60), nx = R.titik.filter(function (t) { return !t.lewat && (t.k !== 'r' || /^Belok/.test(t.arah || '')); })[0], lw = R.titik.filter(function (t) { return t.lewat; });
  var gm = R.awalJauh > 500 && R.s < 50 ? '<div class="rtW">Anda ' + jarakTeks(R.awalJauh) + ' dari ruas nasional. <a href="https://www.google.com/maps/dir/?api=1&destination=' + R.awalLl[0].toFixed(6) + ',' + R.awalLl[1].toFixed(6) + '" target="_blank" rel="noopener">Arahkan ke ruas terdekat lewat Google Maps ›</a></div>' : '';
  d.innerHTML = '<div class="rtH">' + ik('tujuan') + ' <b>' + esc(pendek(R.tujuan.n, 40)) + '</b> · sisa <b>' + jarakTeks(sisa) + '</b> · ± ' + (mnt >= 60 ? Math.floor(mnt / 60) + ' j ' + (mnt % 60) + ' mnt' : mnt + ' mnt') + ' <button id="rtX">✕</button></div>' + gm +
    (nx ? '<div class="rtN">Berikutnya: ' + ik(nx.k === 'j' ? 'jembatan' : nx.k === 'l' ? 'longsor' : nx.k === 'r' ? 'tujuan' : 'posko') + ' ' + esc(ruteNama(nx)) + ' · <b>' + jarakTeks(nx.s - R.s) + '</b></div>' : '') +
    '<details class="rtL"><summary>Sudah dilewati: ' + lw.filter(function (t) { return t.k !== 'r'; }).length + ' · di depan: ' + R.titik.filter(function (t) { return !t.lewat && t.k !== 'r'; }).length + '</summary>' +
    R.titik.map(function (t) { return '<div class="' + (t.lewat ? 'lw' : '') + '">' + (t.lewat ? '✓ ' + new Date(t.lewat).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' ' : '○ ' + jarakTeks(Math.max(0, t.s - R.s)) + ' ') + esc(ruteNama(t)) + (t.st ? ' · ' + esc(t.st) : '') + '</div>'; }).join('') + '</details>';
  $('rtX').onclick = function () { tanya('Hentikan rute', 'Rekaman perjalanan tetap berjalan sampai Anda mengetuk Rekam lagi.', 'Hentikan rute', hentiRute); }; }
/* ---------- K14 catatan perjalanan */
function rekamTrip() { if (JL.trip) return selesaiTrip(); JL.trip = { id: Date.now().toString(36), mulai: Date.now(), tujuan: null, jejak: [], lewat: [], foto: [] }; simpanTrip(); ruteTulis(); jelRekTanda(); toast('Perjalanan direkam: jejak, jembatan dan longsoran yang dilewati, dan foto. Ketuk Selesai di panel atas untuk mengakhiri.', 4500); }   /* v7.00 butir 73 */
function jelRekTanda() { var b = $('jRek'); if (!b) return; b.classList.toggle('rek', !!JL.trip); b.innerHTML = ik(JL.trip ? 'selesai' : 'rekam') + '<span>' + (JL.trip ? 'Selesai' : 'Rekam') + '</span>'; b.setAttribute('aria-label', JL.trip ? 'Selesaikan rekaman perjalanan' : 'Rekam perjalanan'); }
/* titik yang dilewati juga dicatat saat merekam tanpa rute */
function tripLewat(o) { var T = JL.trip; if (!T || JL.rute || !o || !o.dekat) return; var L2 = []; if (o.diAtas) L2.push(['Jembatan ' + o.diAtas.n, 'j']); (o.lsr || []).slice(0, 1).forEach(function (t) { if (Math.abs(t._sta - o.sta) <= 40) L2.push(['Longsoran ' + lsrSta(t), 'l']); });
  L2.forEach(function (x) { if (!T.lewat.some(function (l) { return l.n === x[0] && Date.now() - l.t < 600000; })) { T.lewat.push({ n: x[0], t: Date.now(), k: x[1] }); simpanTrip(); ruteTulis(); } }); }
function simpanTrip() { if (JL.trip) kvSet('tripAktif', JL.trip).catch(function () { }); }
function tripCatat(o) { var T = JL.trip; if (!T || !o || !o.lat || (o.acc || 99) > 60) return; var j = T.jejak, a = j[j.length - 1];
  if (!a || Math.hypot.apply(null, (function () { var p = xy(a[0], a[1]), q = xy(o.lat, o.lon); return [p[0] - q[0], p[1] - q[1]]; })()) >= 25) { j.push([+o.lat.toFixed(6), +o.lon.toFixed(6), Date.now()]); if (j.length % 10 === 0) simpanTrip(); } }
function panjangJejak(j) { var s = 0; for (var i = 1; i < j.length; i++) { var a = xy(j[i - 1][0], j[i - 1][1]), b = xy(j[i][0], j[i][1]); s += Math.hypot(a[0] - b[0], a[1] - b[1]); } return s; }
function selesaiTrip() { var T = JL.trip; if (!T) return; T.selesai = Date.now(); T.km = panjangJejak(T.jejak) / 1000;
  kvGet('perjalanan').then(function (L2) { L2 = (L2 || []).filter(function (x) { return x.id !== T.id; }); L2.unshift(T); return kvSet('perjalanan', L2.slice(0, 20)); }).then(function () { return kvSet('tripAktif', null); })
    .then(function () { JL.trip = null; hentiRute(); jelRekTanda(); toast('✓ Perjalanan tersimpan di menu Perjalanan.', 3000); }); }
function ringkasTrip(T) { var f = function (t) { return new Date(t).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); };
  return 'Perjalanan SASANDO ' + f(T.mulai) + (T.selesai ? ' – ' + f(T.selesai) : '') + '\n' + (T.tujuan ? 'Tujuan: ' + T.tujuan.n + '\n' : '') + 'Jarak tempuh: ' + (T.km != null ? T.km : panjangJejak(T.jejak) / 1000).toFixed(1).replace('.', ',') + ' km\n' +
    (T.lewat.length ? '\nDilewati:\n' + T.lewat.map(function (l) { return '• ' + new Date(l.t).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' ' + l.n; }).join('\n') + '\n' : '') +
    (T.foto.length ? '\nFoto (' + T.foto.length + '):\n' + T.foto.map(function (x) { return '• ' + (x.sta ? 'STA ' + x.sta : 'di luar ruas') + ' – ' + x.nama; }).join('\n') + '\n' : '') + '\nSASANDO · Satker PJN Wilayah II NTT'; }
function gpxTrip(T) { return '<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="SASANDO Lapangan" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>SASANDO ' + new Date(T.mulai).toISOString().slice(0, 16) + '</name><trkseg>' +
  T.jejak.map(function (p) { return '<trkpt lat="' + p[0] + '" lon="' + p[1] + '"><time>' + new Date(p[2]).toISOString() + '</time></trkpt>'; }).join('') + '</trkseg></trk></gpx>'; }
function lPerjalanan() { Promise.all([kvGet('perjalanan'), kvGet('tripAktif')]).then(function (r) { var L2 = r[0] || [], A = JL.trip || r[1];
  app.innerHTML = '<div class="kartu"><h2>' + ikL('jejak') + ' Perjalanan</h2><div class="note">Di Mode Jelajah, ketuk <b>Rekam</b> atau pilih tujuan untuk mulai merekam: jejak GPS, jembatan & longsoran yang dilewati, dan foto yang diambil selama perjalanan. Tersimpan di HP ini.</div>' +
    (A ? '<div class="msg inf">Sedang direkam sejak ' + new Date(A.mulai).toLocaleString('id-ID') + ' · ' + A.lewat.length + ' titik dilewati · ' + A.foto.length + ' foto <button class="btn k kc" id="pjS">Selesai</button></div>' : '') +
    (L2.length ? L2.map(function (T, i) { return '<div class="pjI"><b>' + new Date(T.mulai).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + '</b> · ' + (T.km || 0).toFixed(1).replace('.', ',') + ' km' + (T.tujuan ? ' · ' + ik('tujuan') + ' ' + esc(T.tujuan.n) : '') + '<br><small>' + T.lewat.length + ' titik dilewati · ' + T.foto.length + ' foto</small><div><button class="btn o kc" data-p="' + i + '">' + ik('segar') + ' Putar ulang</button> <button class="btn o kc" data-b="' + i + '">' + ik('bagi') + ' Bagikan ringkasan</button> <button class="btn o kc" data-g="' + i + '">' + ik('unduh') + ' GPX</button> <button class="btn o kc" data-h="' + i + '">' + ik('hapus') + ' </button></div><div class="puW"></div></div>'; }).join('') : A ? '' : kosong('jejak', 'Belum ada perjalanan tersimpan.', 'Buka Jelajah')) + '</div>';
  if ($('pjS')) $('pjS').onclick = function () { JL.trip = A; selesaiTrip(); setTimeout(lPerjalanan, 600); };
  if ($('ksA')) $('ksA').onclick = function () { izinSensor(); layar('jelajah'); };
  app.querySelectorAll('[data-p]').forEach(function (b) { b.onclick = function () { [].forEach.call(app.querySelectorAll('.puW'), function (w) { w.innerHTML = ''; }); putarUlang(L2[+b.getAttribute('data-p')], b.closest('.pjI').querySelector('.puW')); }; });
  app.querySelectorAll('[data-b]').forEach(function (b) { b.onclick = function () { var t = ringkasTrip(L2[+b.getAttribute('data-b')]); if (navigator.share) navigator.share({ title: 'Perjalanan SASANDO', text: t }).catch(function () { }); else { try { navigator.clipboard.writeText(t); toast('Ringkasan disalin', 2000); } catch (e) { } } }; });
  app.querySelectorAll('[data-g]').forEach(function (b) { b.onclick = function () { var T = L2[+b.getAttribute('data-g')]; unduh(URL.createObjectURL(new Blob([gpxTrip(T)], { type: 'application/gpx+xml' })), 'SASANDO_perjalanan_' + new Date(T.mulai).toISOString().slice(0, 10) + '.gpx'); }; });
  app.querySelectorAll('[data-h]').forEach(function (b) { b.onclick = function () { tanya('Hapus perjalanan', 'Catatan perjalanan ini dihapus dari HP.', 'Hapus', function () { L2.splice(+b.getAttribute('data-h'), 1); kvSet('perjalanan', L2).then(lPerjalanan); }); }; }); }); }
function jelArahSaja() { var h = S.kompas; if (h == null || !JL.pos) return; var el = JL.pos.getElement && JL.pos.getElement(); var b = el && el.querySelector('.posB'), f = el && el.querySelector('.posFov'); var show = !S.tanpaKompas, rot = 'rotate(' + (JL.putar ? 0 : h) + 'deg)'; if (b) { b.style.display = show ? 'block' : 'none'; b.parentNode.classList.toggle('arah', !!show); b.style.transform = rot; } if (f) { f.style.display = show ? 'block' : 'none'; f.style.transform = rot; } if (JL.putar) jelSetRot(h); kompasU(h); var a = $('jA'); if (a) a.textContent = 'arah: kompas'; }
function jelPerbarui(o) { var p = S.pos; if (!$('jS')) return;
  $('jG').innerHTML = (p ? 'GPS ±' + Math.round(p.acc) + ' m · ' + Math.round((p.spd || 0) * 3.6) + ' km/j' : 'Menunggu GPS…') + ' <span id="jA" style="opacity:.7"></span>';
  if (!o) return;
  if (JM && JL.pos) { var ll = [o.lat, o.lon]; if (!JM.hasLayer(JL.pos)) { JL.pos.addTo(JM); JL.acc.addTo(JM); if (!JL.sudahAwal) { JM.setView(ll, 16); JL.sudahAwal = 1; } } JL.pos.setLatLng(ll); JL.acc.setLatLng(ll).setRadius(o.acc || 10);
    var el = JL.pos.getElement && JL.pos.getElement(); var b = el && el.querySelector('.posB'), f = el && el.querySelector('.posFov'); var hd = S.kompas != null ? S.kompas : o.head; var show = (hd != null && !S.tanpaKompas), rot = hd != null ? 'rotate(' + (JL.putar ? 0 : hd) + 'deg)' : '';
    if (b) { b.style.display = show ? 'block' : 'none'; b.parentNode.classList.toggle('arah', !!show); if (rot) b.style.transform = rot; }
    if (f) { f.style.display = show ? 'block' : 'none'; if (rot) f.style.transform = rot; }
    var tLat = o.titik && o.titik.length >= 2 ? +o.titik[0] : NaN, tLon = o.titik && o.titik.length >= 2 ? +o.titik[1] : NaN;
    var okTitik = isFinite(tLat) && isFinite(tLon) && tLat > -12 && tLat < -7 && tLon > 118 && tLon < 127 && Math.abs(tLat - o.lat) < 0.05 && Math.abs(tLon - o.lon) < 0.05;
    if (o.d != null && o.d > 10 && o.d <= 500 && okTitik) {
      if (!JL.keJalan) JL.keJalan = L.polyline([ll, [tLat, tLon]], { color: '#F97316', weight: 3, dashArray: '6,4', opacity: 0.95, interactive: false }).addTo(JM);
      else JL.keJalan.setLatLngs([ll, [tLat, tLon]]);
    } else if (JL.keJalan) { try { JM.removeLayer(JL.keJalan); } catch (e) { } JL.keJalan = null; }
    if (JL.ikut) JM.panTo(ll, { animate: true, duration: .5 }); if (JL.putar && hd != null) jelSetRot(hd); kompasU(hd); patokTulis(o); }
  var dk = $('jDekat');
  if (dk) {
    var msg = '', idDk = '', idBt = '', jrk = 0, sg = jarakSiaga(o), jDp = o.dekat && o.sta != null ? jbtDepan(o, sg) : null, lDp = o.dekat && o.sta != null ? lsrDepan(o, sg) : null;   /* v7.04 butir 32: hanya yang ada di depan */
    if (o.diAtas) { msg = 'Di atas Jembatan ' + o.diAtas.n; idDk = 'j:' + o.diAtas.n; }
    else if (jDp && (!lDp || Math.abs(jDp.sta - o.sta) <= Math.abs(lDp._sta - o.sta))) { msg = 'Jembatan ' + jDp.n + ' · ' + Math.round(Math.abs(jDp.sta - o.sta)) + ' m'; idDk = 'jn:' + jDp.n; }
    else if (lDp) { msg = 'Longsoran STA ' + fmtSta(lDp._sta) + ' · ' + Math.round(Math.abs(lDp._sta - o.sta)) + ' m'; idDk = 'l:' + lDp._sta; idBt = lDp.id; jrk = Math.abs(lDp._sta - o.sta); }
    else if (o.posko) { msg = 'Mendekati Posko ' + o.posko.n; idDk = 'p:' + o.posko.n; }
    if (jDp || lDp) ucapDepan(o, jDp, lDp);   /* v7.05 butir 16 */
    if (msg) { var baru = idDk !== JL._dekatId || !dk.firstElementChild; if (baru) dk.innerHTML = (idBt ? IKLS : '') + '<span></span>'; dk.lastChild.textContent = msg; dk.classList.remove('hide'); jelTata(); if (baru && idBt) ikMain(dk.firstChild); if (idBt && (baru || jrk <= 100 && JL._batu !== idBt)) { JL._batu = jrk <= 100 ? idBt : ''; batuJatuh(idBt); }   /* v7.17 butir 6: batu jatuh saat pitanya muncul dan sekali lagi pada 100 m */ if (idDk !== JL._dekatId) { JL._dekatId = idDk; try { if (navigator.vibrate) navigator.vibrate(70); } catch (e) { } } }
    else { dk.classList.add('hide'); JL._dekatId = ''; }
  }
  var Lk = lokasiTeks(o); if (!o.w2 || !o.dekat) { staJel(Lk.sta); $('jR').innerHTML = '<span style="color:#FB923C">' + esc(Lk.ruas) + '</span>'; ['jI', 'jK', 'jT', 'jB', 'jL', 'jP', 'jIjd'].forEach(function (i) { if ($(i)) $(i).textContent = ''; }); ijdTulis(o); if (o.posko) $('jP').innerHTML = ik('posko') + ' Posko ' + esc(o.posko.n);
    if (o.dekat && o.sta != null) { var jb0 = function (j, t) { return j ? t + ' ' + esc(j.n) + ' – ' + jarakTeks(Math.abs(j.sta - o.sta)) + ' (STA ' + fmtSta(j.sta) + ')' : ''; }; $('jB').innerHTML = o.diAtas ? '<b>DI ATAS JEMBATAN ' + esc(o.diAtas.n) + '</b> · P ' + (o.diAtas.p || '?') + ' m' : [jb0(o.jNaik, '▲ STA naik:'), jb0(o.jTurun, '▼ STA turun:')].filter(Boolean).join('<br>'); }   /* v4.75 K20 */
    return; }
  jelTulis(o); }
/* ---------- v4.76 J13: panel Jelajah bertingkat (tiap jenis data berbaris sendiri), mata angin di dalam peta */
function penTeks(v) { if (v == null) return ''; var a = Array.isArray(v) ? v : String(v).split(','); return a.length >= 2 ? (a[1] || a[0]) + (a[2] ? ' (' + a[2] + ')' : '') : String(a[0]); }
function kompasU(h) { var b = $('jPutar'); if (!b) return; b.firstChild.style.transform = JL.putar && h != null ? 'rotate(' + (-h) + 'deg)' : ''; }
function blok(j, isi) { return isi ? '<div class="bh">' + j + '</div>' + isi : ''; }
function jelTulis(o) {
  staJel('STA ' + fmtSta(o.sta));
  $('jR').innerHTML = esc(o.ruas || o.rid) + (o.ppk ? ' <span class="pp">· ' + esc(o.ppk) + '</span>' : '');
  var dAset = '', bestL = null, bestP = null;
  try {
    if (S.idx && o.lat != null && o.lon != null) {
      var uXY = xy(o.lat, o.lon);
      (S.idx.lsr || []).forEach(function (t) { if (t.lat == null || t.lon == null) return; var a = xy(t.lat, t.lon), d = Math.hypot(a[0] - uXY[0], a[1] - uXY[1]); if (!bestL || d < bestL.d) bestL = { d: d, t: t }; });
      (S.idx.posko || []).forEach(function (t, idx) { if (t.lat == null || t.lon == null) return; var a = xy(t.lat, t.lon), d = Math.hypot(a[0] - uXY[0], a[1] - uXY[1]); if (!bestP || d < bestP.d) bestP = { d: d, t: t, idx: idx }; });
      var pts = [];
      if (bestL) pts.push('<button type="button" id="jNavL" class="jNv" title="Ketuk untuk arahkan tujuan ke Longsoran terdekat">Rute ke longsoran: <b>' + jarakTeks(bestL.d) + '</b></button>');
      if (bestP) pts.push('<button type="button" id="jNavP" class="jNv" title="Ketuk untuk arahkan tujuan ke Posko terdekat">Rute ke Posko ' + esc(pendek(bestP.t.n || '', 16)) + ': <b>' + jarakTeks(bestP.d) + '</b></button>');
      if (pts.length) dAset = '<div style="margin-top:4px;display:flex;gap:5px;flex-wrap:wrap">' + pts.join('') + '</div>';
    }
  } catch (e) { }
  $('jI').innerHTML = '<div>Jarak ke as ' + Math.round(o.d) + ' m</div>' + (o.arah ? '<div>Arah: ' + (o.naik === true ? 'searah STA naik' : o.naik === false ? 'searah STA turun' : esc(o.arah)) + (o.sumberArah ? ' <span class="mu">(' + o.sumberArah + ')</span>' : '') + '</div>' : '') + dAset;
  if ($('jNavL') && bestL) $('jNavL').onclick = function () { var t = bestL.t; setTujuan({ j: 'l', id: t.id, n: 'Longsoran ' + lsrSta(t), lat: t.lat, lon: t.lon }); };
  if ($('jNavP') && bestP) $('jNavP').onclick = function () { var t = bestP.t; setTujuan({ j: 'p', id: bestP.idx, n: 'Posko ' + (t.n || 'Terdekat'), lat: t.lat, lon: t.lon }); };
  $('jK').innerHTML = '<span style="color:' + iriWarna(o.iri) + '">Kondisi ' + (S.data.kond ? 'IRI ' + esc(S.data.kond.per) : 'IRI') + ': ' + (o.iri != null ? o.iri.toFixed(1).replace('.', ',') + ' (' + iriKelas(o.iri) + ')' : 'tanpa data') + '</span>';
  $('jT').innerHTML = blok('Penanganan', (o.prog ? '<div>' + esc(o.prog.th) + ': ' + esc(o.prog.t) + '</div>' : '') + (o.prop ? '<div>' + esc(o.prop.th) + ' ren.: ' + esc(o.prop.t) + '</div>' : ''));
  var jb = function (j, t) { return j ? '<div>' + t + ' ' + esc(j.n) + ' – ' + jarakTeks(Math.abs(j.sta - o.sta)) + ' (STA ' + fmtSta(j.sta) + ')</div>' : ''; };
  $('jB').innerHTML = o.diAtas ? '<div class="bh">Jembatan</div><div><b>DI ATAS JEMBATAN ' + esc(o.diAtas.n) + '</b> · P ' + (o.diAtas.p || '?') + ' m</div>' : blok('Jembatan berikutnya', jb(o.naik === false ? o.jTurun : o.jNaik, o.naik === false ? '▼ di depan:' : '▲ STA naik:') + jb(o.naik === false ? o.jNaik : o.jTurun, o.naik === false ? '▲ di belakang:' : '▼ STA turun:'));
  $('jL').innerHTML = blok('Longsoran terdekat', o.lsr.slice(0, 2).map(function (t) { return '<div>' + ik('longsor') + ' ' + esc(lsrSta(t)) + ' – ' + esc(t.j || t.st || 'belum diisi') + ' · ' + jarakTeks(Math.abs(t._sta - o.sta)) + '</div>'; }).join(''));
  $('jP').innerHTML = blok('Paket di ruas ini', o.paket.slice(0, 2).map(function (k) { return '<div>' + ik('paket') + ' <b>' + esc(k.k) + '</b> ' + esc(pendek(k.n, 40)) + (k.fis != null ? ' · fisik ' + persenL(k.fis) : '') + (k.dev != null ? ' (dev ' + (k.dev > 0 ? '+' : '') + persenL(k.dev) + ')' : '') + '</div>'; }).join('')) + blok('Posko', o.posko ? '<div>' + ik('posko') + ' ' + esc(o.posko.n) + '</div>' : '');
  ijdTulis(o); }
/* v4.76 J14: blok IJD di panel Jelajah; bila di luar ruas nasional, STA IJD menjadi STA utama */
function ijdTulis(o) { var e = $('jIjd'); if (!e) return; var x = o && o.ijd; if (!x) { e.innerHTML = ''; return; }
  var paket = (S.data.paket || []).filter(function (k) { return x.pk.indexOf(k.k) >= 0; });
  e.innerHTML = blok('Jalan daerah (IJD)', '<div><b>' + esc(x.sub) + '</b> · STA ' + fmtSta(x.sta) + (x.perk ? ' <span class="mu">(perkiraan dari garis KMZ)</span>' : '') + '</div><div>' + (x.kab ? esc(x.kab) + ' · ' : '') + (x.d > 15 ? jarakTeks(x.d) + ' dari as · ' : '') + 'panjang ' + jarakTeks(x.len) + '</div>' + (paket.length ? paket.map(function (k) { return '<div>' + ik('paket') + ' <b>' + esc(k.k) + '</b> ' + esc(pendek(k.n, 40)) + (k.fis != null ? ' · fisik ' + persenL(k.fis) : '') + '</div>'; }).join('') : x.pk.length ? '<div>Paket ' + esc(x.pk.join(', ')) + '</div>' : ''));
  if (!o.dekat || x.d + 5 < (o.d == null ? 1e9 : o.d)) { staJel('STA ' + fmtSta(x.sta) + (x.perk ? ' (perk.)' : '')); $('jR').innerHTML = '<span style="color:#C4B5FD">IJD ' + esc(x.sub) + '</span>'; } }
/* ---------- v6.18: mode Video – rekaman berstempel (maks. 60 dtk; unggah ke SASANDO hanya ≤ 30 dtk) */
var VID_MAKS = 60, VID_UNGGAH = 30;
function videoBisa() { return !!(window.MediaRecorder && HTMLCanvasElement.prototype.captureStream); }
function videoJenis() { var L = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp8,opus', 'video/webm']; for (var i = 0; i < L.length; i++) if (MediaRecorder.isTypeSupported(L[i])) return L[i]; return ''; }
function modeKamera(m) { if (S.rec) return toast('Hentikan rekaman dulu.', 2000); if (m === 'video' && !videoBisa()) return toast('HP/browser ini belum mendukung rekam video berstempel. Perbarui Chrome atau iOS.', 5000);
  S.kamMode = m; var k = $('kam'); if (!k) return; k.classList.toggle('mVideo', m === 'video');
  if (m === 'video' && PAL.w && PAL.w !== 'z') palTutup(); palLabel(); lapisan();
  tandaGps(); cincin(lokasi(S.kini)); }
function videoTombol() { if (S.rec) videoStop(); else if (izinAmbil(videoMulai)) videoMulai(); }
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
      var sta0 = lokasi(o0).staT;
      var R = { t0: Date.now(), potong: [], cv: cv, o: o0, ket: ket, prog: S.prog || '', giat: S.giat || '', tCap: 0, tWarn: 0, accMin: acc0, accMaks: acc0, wBuruk: g0.w, staAwal: sta0, staAkhir: sta0 };
      var rankG = { hijau: 0, kuning: 1, merah: 2 };
      var gambar = function () { if (S.rec !== R) return; var now = Date.now();
        if (now - R.tCap > 150) { R.tCap = now; oc.clearRect(0, 0, W, H); try { gambarCap(oc, W, H, S.kini || R.o, R.ket, hariWita(new Date()), R.prog, R.giat); } catch (e) { }
          var gk = statusGps(), ac = (S.pos && isFinite(S.pos.acc)) ? Math.round(S.pos.acc) : null;
          if (ac != null) { R.accMin = R.accMin == null ? ac : Math.min(R.accMin, ac); R.accMaks = R.accMaks == null ? ac : Math.max(R.accMaks, ac); }
          var skSta = lokasi(S.kini).staT; if (skSta) { if (!R.staAwal) R.staAwal = skSta; R.staAkhir = skSta; }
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
  var o = R.o, K = lokasi(o), wt = hariWita(new Date(R.t0)), sta = K.staT || R.staAwal || '', url = URL.createObjectURL(blob);
  var staRentang = (R.staAwal && R.staAkhir && R.staAwal !== R.staAkhir) ? ('STA ' + R.staAwal + ' → ' + R.staAkhir) : (R.staAwal ? 'STA ' + R.staAwal : (sta ? 'STA ' + sta : ''));
  var accTxt = R.accMin != null && R.accMaks != null ? (R.accMin === R.accMaks ? '±' + R.accMin + ' m' : '±' + R.accMin + '–' + R.accMaks + ' m') : (o.acc ? '±' + Math.round(o.acc) + ' m' : 'GPS?');
  var ketAuto = [R.prog !== '' && R.prog != null ? 'Progres ' + R.prog + '%' : '', R.ket, staRentang, K.ket, 'GPS ' + accTxt].filter(Boolean).join(' · ');
  var nama = wt.file + (K.jenis === 'ijd' ? '_IJD' : '') + '_STA-' + (sta ? sta.replace('+', '') : 'luar') + (tipe === 'video/mp4' ? '.mp4' : '.webm');
  var meta = { waktu: new Date(R.t0).toISOString(), lat: o.lat, lon: o.lon, acc: o.acc, accMin: R.accMin, accMaks: R.accMaks, rid: K.rid, ruas: K.ruas, sta: sta, staAwal: R.staAwal || sta, staAkhir: R.staAkhir || sta, ket: ketAuto, dtk: R.dtk, ppk: K.ppk, kegiatan: R.giat || '' };
  if (S.opsi.simpanOto) unduh(url, nama);
  var x = $('pvv'); if (x) x.remove(); x = document.createElement('div'); x.id = 'pvv';
  var bolehUnggah = R.dtk <= VID_UNGGAH && !!S.t;
  var gW = R.wBuruk || (o.acc > 18 ? 'merah' : o.acc > 6 ? 'kuning' : 'hijau');
  var gpsBadge = '<span class="pvvGps g-' + gW + '">' + (gW === 'hijau' ? '✓ GPS ' : gW === 'kuning' ? '! GPS ' : '✕ GPS ') + esc(accTxt) + '</span>';
  var staBadge = staRentang ? ' <span class="pvvGps" style="background:#EEF2FF;color:#1E3A8A">' + esc(staRentang) + '</span>' : '';
  var gpsWarn = gW === 'merah' ? '<div class="pvvWarn">⚠ Akurasi GPS sempat lemah (' + esc(accTxt) + ') saat merekam – posisi/STA video berisiko tidak akurat.</div>' : gW === 'kuning' ? '<div class="pvvWarn">⚠ Akurasi GPS belum optimal (' + esc(accTxt) + ') – posisi bisa selisih beberapa meter.</div>' : '';
  x.innerHTML = '<video controls playsinline src="' + url + '"></video><div class="pvvKet">' + Math.round(R.dtk) + ' detik · ' + (blob.size / 1048576).toFixed(1).replace('.', ',') + ' MB ' + gpsBadge + staBadge + (bolehUnggah ? '' : R.dtk > VID_UNGGAH ? ' · lebih dari ' + VID_UNGGAH + ' detik: hanya disimpan di HP' : '') + gpsWarn + '</div>' +
    '<div class="pvvTbl"><button class="btn" id="vSimpan">' + ik('unduh') + ' Simpan / Bagikan</button>' + (bolehUnggah ? '<button class="btn" id="vUnggah">' + ik('bagi') + ' Unggah ke SASANDO</button>' : '') + '<button class="btn k" id="vTutup">Tutup</button></div>';
  document.body.appendChild(x);
  var aman = false;
  $('vSimpan').onclick = function () { aman = true; var f = new File([blob], nama, { type: tipe }); if (navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f], title: nama }).catch(function () { }); unduh(url, nama); };
  $('vTutup').onclick = function () { var tutup = function () { x.remove(); URL.revokeObjectURL(url); }; if (aman || S.opsi.simpanOto) return tutup(); tanya('Buang video', 'Video belum disimpan atau diunggah.', 'Buang video', tutup); };
  if (bolehUnggah) $('vUnggah').onclick = function () { var b = this; b.disabled = true; b.textContent = navigator.onLine ? 'Mengunggah…' : 'Menyimpan ke antrean…';
    var r = new FileReader(); r.onload = function () { antreSimpan({ uid: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), jenis: 'video', data: r.result, thumb: '', nama: nama, meta: meta, t: R.t0, kb: Math.round(blob.size / 1024), siapT: Date.now(), st: 'menunggu', net: modeKirim() === 'langsung' ? 'apa' : 'wifi' })
      .then(function () { aman = true; b.textContent = modeKirim() !== 'langsung' && jaringan() !== 'wifi' ? '✓ Di antrean, dikirim saat ada WiFi' : navigator.onLine ? '✓ Masuk antrean, sedang dikirim' : '✓ Di antrean, terkirim saat ada sinyal'; kirimAntre(); }).catch(function (e) { b.disabled = false; b.textContent = 'Coba lagi'; toast('Video tidak bisa disimpan di HP: ' + esc(e && e.message || e), 5000); }); }; r.readAsDataURL(blob); };
}

/* ---------- mulai */
/* ---------- v6.62 butir 5: laporan hasil uji HP (ringkas, tanpa lokasi/foto/identitas) */
function tebakHp() { var u = navigator.userAgent, m = u.match(/;\s*([^;)]+?)\s+Build/) || u.match(/Android[^;]*;\s*([^;)]+)/); if (/iPhone/.test(u)) return 'iPhone'; if (/iPad/.test(u)) return 'iPad'; return m ? m[1].slice(0, 40) : ''; }
/* v7.05 butir 17: daftar cek di HP, menggantikan lembar kertas. Isian diingat di HP sampai dikirim, jadi bisa dicicil sambil di jalan */
var UJI_BUTIR = [
  ['Kamera', [['K1', 'Kamera terbuka, gambar muncul, dan semua tombol terlihat'], ['K2', 'GPS hijau dalam 1 menit di tempat terbuka'], ['K3', 'Cap foto memuat STA, ruas, dan peta kecil'], ['K4', 'Peta kecil bisa diganti Satelit, lalu kembali ke kamera'], ['K5', 'Tombol Kegiatan: foto berikutnya memakai kegiatan yang dipilih'], ['K6', 'Jepret otomatis tiap 50 m saat kendaraan berjalan']]],
  ['Kirim foto', [['F1', 'WiFi mati: menu menulis foto menunggu WiFi'], ['F2', 'WiFi menyala: foto terkirim sendiri (iPhone: ketuk "Saya sudah di WiFi, kirim")'], ['F3', 'Foto saya: pilih satu foto uji, lalu hapus']]],
  ['Tanpa sinyal (mode pesawat)', [['O1', 'Jelajah tetap menampilkan STA, jembatan, dan longsoran'], ['O2', 'Bantuan bisa dibuka dan dicari'], ['O3', 'Foto tersimpan di antrean']]],
  ['Jelajah', [['J1', 'Posisi dan STA mengikuti gerak kendaraan'], ['J2', 'Pita kuning muncul sebelum jembatan atau longsoran dilewati'], ['J3', 'Suara peringatan terdengar satu kali untuk satu titik'], ['J4', 'Tujuan: rute tampil dan sisa jaraknya berkurang'], ['J5', 'Catat titik: lubang tersimpan dan terlihat di peta (akun SASANDO)'], ['J6', 'Lapisan Belum terfoto 30 hari tampil']]],
  ['SASANDO di HP', [['A1', 'Beranda tampil dalam 10 detik dengan data seluler'], ['A2', 'Kartu paket tidak perlu digeser ke samping']]]];
function ujiBaca() { try { return JSON.parse(LS.getItem('lapUji') || '{}') || {}; } catch (e) { return {}; } }
function lUjiHp() {
  var U = ujiBaca(), semua = UJI_BUTIR.reduce(function (a, g) { return a.concat(g[1]); }, []), catat = function () { U.catatan = $('uN').value; U.hp = $('uP').value; LS.setItem('lapUji', JSON.stringify(U)); }, hitung2 = function () { var c = semua.filter(function (b) { return U[b[0]]; }), l = c.filter(function (b) { return U[b[0]] === 'L'; }); return { c: c.length, l: l.length, k: c.filter(function (b) { return U[b[0]] === 'K'; }) }; };
  app.innerHTML = '<div class="kartu"><h2>' + ik('hp') + ' Hasil uji HP</h2><div class="note">Coba satu per satu, lalu pilih Lancar atau Kendala. Yang belum dicoba biarkan kosong. Isian tersimpan di HP sampai dikirim. Laporan tidak memuat lokasi, foto, nama, atau email Anda.</div>' +
    '<label>Tipe HP</label><input id="uP" maxlength="40" value="' + esc(U.hp || tebakHp()) + '" placeholder="mis. Redmi Note 13 Pro+ 5G"></div>' +
    UJI_BUTIR.map(function (g) { return '<div class="kartu ujiG"><b>' + esc(g[0]) + '</b>' + g[1].map(function (b) { return '<div class="ujiB"><span>' + esc(b[1]) + '</span><div role="group" aria-label="' + esc(b[1]) + '"><button type="button" data-u="' + b[0] + '" data-v="L">Lancar</button><button type="button" data-u="' + b[0] + '" data-v="K">Kendala</button></div></div>'; }).join('') + '</div>'; }).join('') +
    '<div class="kartu"><label>Catatan (boleh kosong, paling banyak 300 huruf)</label><textarea id="uN" maxlength="300" rows="3" placeholder="mis. GPS lambat di bawah pohon">' + esc(U.catatan || '') + '</textarea><button class="btn lebar" id="uKirim" style="margin-top:10px"></button><div id="uHasil" class="note"></div></div>';
  var tulis = function () { [].forEach.call(app.querySelectorAll('[data-u]'), function (b) { var on = U[b.getAttribute('data-u')] === b.getAttribute('data-v'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); var h = hitung2(); $('uKirim').textContent = 'Kirim laporan (' + h.c + ' dari ' + semua.length + ' dicoba)'; $('uKirim').disabled = !h.c; };
  [].forEach.call(app.querySelectorAll('[data-u]'), function (b) { b.onclick = function () { var k = b.getAttribute('data-u'), v = b.getAttribute('data-v'); if (U[k] === v) delete U[k]; else U[k] = v; catat(); tulis(); }; }); $('uN').onchange = $('uP').onchange = catat; tulis();
  $('uKirim').onclick = function () { if (!navigator.onLine) return toast('Perlu sinyal untuk mengirim laporan. Isian Anda tetap tersimpan.', 3500); catat(); var b = this, h = hitung2(), p = S.pos; b.disabled = true;
    api({ api: 'ujiHp', t: S.t, perangkat: $('uP').value, os: IOS ? 'iOS' : (/Android/i.test(navigator.userAgent) ? 'Android' : 'Lain'), browser: (navigator.userAgent.match(/(Chrome|CriOS|Firefox|Safari|SamsungBrowser)\/[\d.]+/) || [''])[0].slice(0, 30), gps: p ? '±' + Math.round(p.acc) + ' m' : '', lancar: h.l + ' dari ' + h.c + ' dicoba', kendala: h.k.map(function (x) { return x[0] + ' ' + x[1]; }).join('; ').slice(0, 600), catatan: $('uN').value, ver: MSK_VER })
      .then(function () { LS.removeItem('lapUji'); $('uHasil').textContent = '✓ Terkirim. Terima kasih.'; toast('Laporan uji terkirim.', 2500); }, function (e) { b.disabled = false; $('uHasil').textContent = 'Gagal mengirim: ' + (e && e.message || 'coba lagi') + '. Isian tetap tersimpan.'; }); };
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
  var JN = [['kendala', 'Kendala / bug'], ['saran', 'Saran'], ['pertanyaan', 'Pertanyaan']];
  app.innerHTML = '<div class="kartu"><h2>' + ikL('gong') + ' Masukan untuk Admin SASANDO</h2><div class="note">Laporkan kendala, saran, atau pertanyaan. Lampirkan foto / tangkapan layar agar Admin cepat memahami masalahnya. Versi, jenis HP, posisi STA & GPS terakhir ikut terkirim otomatis. Tanpa sinyal? Masukan tersimpan dan terkirim sendiri saat online.</div>' +
    '<label class="msl">Jenis<select id="mkJ">' + JN.map(function (j) { return '<option value="' + j[0] + '">' + j[1] + '</option>'; }).join('') + '</select></label>' +
    '<label class="msl">Judul singkat<input id="mkT" maxlength="140" placeholder="Contoh: Foto tidak terkirim di STA 12+500"></label>' +
    '<label class="msl">Uraian<textarea id="mkP" rows="4" maxlength="1500" placeholder="Apa yang terjadi, di menu mana, apa yang Anda harapkan…"></textarea></label>' +
    '<div class="msl">Foto / tangkapan layar (opsional, maks. ' + MSK_MAKS + ')</div><div class="mskr"><button type="button" class="btn o" id="mkF">' + ik('lampir') + ' Pilih foto</button><button type="button" class="btn o" id="mkC">' + ik('kamera') + ' Ambil foto</button></div>' +
    '<input id="mkFi" type="file" accept="image/*" multiple style="display:none"><input id="mkCi" type="file" accept="image/*" capture="environment" style="display:none"><div id="mkPrev" class="mskp">' + mskPrev() + '</div>' +
    '<button class="btn lebar" id="mkK" style="margin-top:10px">' + ik('kirim') + ' Kirim ke Admin</button><div id="mkPesan"></div></div>' +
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
    }).catch(function (e) { b.disabled = false; b.textContent = 'Kirim ke Admin'; toast('Gagal menyimpan: ' + esc(e.message), 5000); });
  };
  Promise.all([mskAntreBaca(), navigator.onLine && S.t ? api({ api: 'masukanSaya', t: S.t }).catch(function () { return null; }) : Promise.resolve(null)]).then(function (h) {
    var L = h[0] || [], D = h[1] && h[1].daftar || [], r = $('mkRiw'); if (!r) return;
    var a = L.map(function (x) { return '<div class="mskb"><b>' + esc(x.judul) + '</b><div class="note">Menunggu dikirim' + ((x.fotos || []).length ? ' · ' + ik('lampir') + ' ' + x.fotos.length + ' foto' : '') + '</div></div>'; }).join('');
    var b = D.map(function (x) { var stc = x.st === 'selesai' ? '✔ Selesai' : x.st === 'dijawab' ? '✓ Dijawab' : 'Menunggu admin'; return '<div class="mskb"><b>' + esc(x.judul) + '</b><div class="note">' + stc + ' · ' + esc(String(x.t || '').replace('T', ' ')) + (x.lamp ? ' · ' + ik('lampir') + ' ' + x.lamp : '') + '</div>' + (x.jawab ? '<div class="mskj"><b>Jawaban Admin:</b> ' + esc(x.jawab) + '</div>' : '') + '</div>'; }).join('');
    r.innerHTML = (a + b) || 'Belum ada masukan.'; });
}
/* v7.00 butir 61: satu aturan tombol Kembali HP – tutup lapisan teratas, lalu layar, lalu ke menu; keluar hanya dari menu. Mengembalikan true bila sudah ditangani */
function lapKembali() {
  var buang = function (id) { var e = $(id); if (e) e.remove(); return !!e; }, buka = function (id) { var e = $(id); return !!(e && !e.classList.contains('hide')); };
  if (buang('fDlg') || buang('izinM') || buang('jCariDlg') || buang('tj') || buang('kIvlP')) return true;
  if ($('pvv')) { $('vTutup').click(); return true; } if ($('pv')) { $('pvU').click(); return true; }
  if (S.rec) { videoStop(); return true; } if (S._kamSwap) { kamSwap(false); return true; } if (buka('kPal')) { palTutup(); return true; }
  if (tutupLembar()) return true; if (buka('jLapisBox')) { $('jLapisX').click(); return true; } if (buka('jLeg')) { $('jInfo').click(); return true; }
  var sh = $('jelSheet'); if (sh && !sh.classList.contains('min')) { $('jSheetBtn').click(); return true; }
  if ($('kam')) { $('kX').click(); return true; } if ($('jel')) { layar('menu'); return true; }
  if (PL.on && (S.mode === 'antre' || S.mode === 'fotosaya')) { $('plBatal').click(); return true; }   /* v7.01: Kembali keluar dari mode memilih dulu */
  if (!S.prof || S.prof.wajib || !S.mode || S.mode === 'menu' || S.mode === 'masuk' || LS.getItem('lapKunci')) return false;
  layar((S.mode === 'cap' || S.mode === 'antre') && S.dari === 'kamera' ? 'kamera' : S.mode === 'fotosaya' && S.dari === 'antre' ? 'antre' : 'menu'); return true; }
/* ================= v7.18: tombol kaca, lembar Lainnya, tampilan, dan tahan-geser-lepas */
var GAYA = [['oto', 'Otomatis', 'kamera gelap, peta bening'], ['gelap', 'Kaca gelap', ''], ['bening', 'Kaca bening', ''], ['hemat', 'Hemat', 'tanpa buram, untuk HP yang berat']], UKT = [['kecil', 'Kecil'], ['sedang', 'Sedang'], ['besar', 'Besar']];
function gayaKini(jel) { var g = S.opsi.gaya; if (g === 'gelap' || g === 'bening' || g === 'hemat') return g; return LS.getItem('lapBerat') === '1' ? 'hemat' : jel ? 'bening' : 'gelap'; }
function tampilTerap() { [['kam', 0], ['jel', 1]].forEach(function (x) { var e = $(x[0]); if (!e) return; var g = gayaKini(x[1]), u = S.opsi.ukTombol; ['gelap', 'bening', 'hemat'].forEach(function (k) { e.classList.toggle('g' + k, k === g); }); e.classList.toggle('uKecil', u === 'kecil'); e.classList.toggle('uBesar', u === 'besar'); }); lapisan(); if ($('jel')) jelTata(); if ($('kam')) ukurBerat(); }
/* Otomatis saja: bila gambar tersendat selama 3 detik dengan kaca buram, HP ini beralih ke Hemat (tersimpan di HP, bukan di akun) */
function ukurBerat() { if (S._ukurB || !/^(gelap|bening|hemat)$/.test(gayaKini(0)) || S.opsi.gaya && S.opsi.gaya !== 'oto' || LS.getItem('lapBerat')) return; S._ukurB = 1;
  setTimeout(function () { var L = [], t0 = 0, f = function (t) { if (S.mode !== 'kamera' || document.hidden) { S._ukurB = 0; return; } if (t0) L.push(t - t0); t0 = t; if (L.length < 90 && L.reduce(function (a, b) { return a + b; }, 0) < 3000) return requestAnimationFrame(f);
    L.sort(function (a, b) { return a - b; }); S._bingkaiMs = Math.round(L[L.length >> 1]); if (S._bingkaiMs > 48) { LS.setItem('lapBerat', '1'); tampilTerap(); toast('Tombol dibuat tanpa buram supaya kamera tetap lancar. Bisa diubah di Tampilan.', 4500); } }; requestAnimationFrame(f); }, 2500); }
function tampilIsi() { var g = S.opsi.gaya || 'oto', u = S.opsi.ukTombol || 'sedang'; return '<b>Ukuran tombol</b><div class="uk">' + UKT.map(function (x) { return '<button type="button" data-uk="' + x[0] + '" aria-pressed="' + (x[0] === u) + '">' + x[1] + '</button>'; }).join('') + '</div><b>Gaya tombol</b><div class="gy">' + GAYA.map(function (x) { return '<button type="button" data-gy="' + x[0] + '" aria-pressed="' + (x[0] === g) + '">' + x[1] + (x[2] ? '<small>' + x[2] + '</small>' : '') + '</button>'; }).join('') + '</div>'; }
function tampilPasang(w) { [].forEach.call(w.querySelectorAll('[data-uk],[data-gy]'), function (b) { b.onclick = function () { var u = b.getAttribute('data-uk'), g = b.getAttribute('data-gy'); if (u) S.opsi.ukTombol = u; else { S.opsi.gaya = g; if (g === 'oto') LS.removeItem('lapBerat'); S._ukurB = 0; } simpanOpsi(true); [].forEach.call(w.querySelectorAll(u ? '[data-uk]' : '[data-gy]'), function (x) { x.setAttribute('aria-pressed', x === b); }); tampilTerap(); }; }); }
function tampilBuka() { var w = $('kam') || $('jelPeta'); if (!w) return; tutupLembar(); var d = document.createElement('div'); d.id = 'tmpP'; d.className = 'kaca lembar'; d.innerHTML = '<div class="lmH"><b>Tampilan tombol</b><button id="tmpX" aria-label="Tutup">' + ik('tutup') + '</button></div>' + tampilIsi(); w.appendChild(d); lembarSentuh(d); tampilPasang(d); $('tmpX').onclick = tutupLembar; }
/* lembar yang sedang terbuka ditutup; true bila memang ada yang terbuka */
function tutupLembar() { var ada = false; ['kLain', 'jLain', 'kKetP'].forEach(function (i) { var e = $(i); if (e && !e.classList.contains('hide')) { e.classList.add('hide'); ada = true; } }); var t = $('tmpP'); if (t) { t.remove(); ada = true; } if (document.activeElement && document.activeElement.id === 'kKet') document.activeElement.blur(); return ada; }
function lembarSentuh(e) { ['touchstart', 'touchmove'].forEach(function (n) { e.addEventListener(n, function (x) { x.stopPropagation(); }, { passive: true }); }); }
function lembarPasang() { [['kLn', 'kLain'], ['jLn', 'jLain']].forEach(function (x) { var b = $(x[0]), e = $(x[1]); if (!b || !e) return; b.onclick = function () { var buka = e.classList.contains('hide'); tutupLembar(); if ($('kPal') && PAL.w) palTutup(); if ($('jLapisBox') && !$('jLapisBox').classList.contains('hide')) $('jLapisX').click(); e.classList.toggle('hide', !buka); };
    e.addEventListener('click', function (v) { if (v.target.closest('button')) e.classList.add('hide'); }); });
  if ($('kTampil')) $('kTampil').onclick = tampilBuka; if ($('jTampil')) $('jTampil').onclick = tampilBuka;
  if ($('kbT')) $('kbT').onclick = function () { tutupLembar(); $('kKetP').classList.remove('hide'); $('kKet').focus(); };
  if ($('kKetX')) { $('kKetX').onclick = tutupLembar; $('kKet').onkeydown = function (e) { if (e.key === 'Enter') tutupLembar(); }; }
  var w = $('kam') || $('jel'); if (w && !w._lb) { w._lb = 1; w.addEventListener('pointerdown', function (e) { if (!e.target.closest('.lembar,#kLn,#jLn')) tutupLembar(); }); } }
/* titik di tombol Lainnya: ada isian yang masih berlaku untuk foto berikutnya */
function lnTanda() { var b = $('kLn'); if (b) b.classList.toggle('isi', !!($('kKet').value.trim() || S.pktPilih || S.kamDepan)); }
function tahanTip() { if (LS.getItem('lapTipTahan')) return; var e = document.createElement('div'); e.id = 'kTip'; e.className = 'kaca'; e.innerHTML = '<span>Tahan tombol bergaris kecil, geser, lalu lepas untuk memilih.</span><button>Mengerti</button>'; $('kam').appendChild(e); e.lastChild.onclick = function () { LS.setItem('lapTipTahan', '1'); e.remove(); }; }
/* satu pengendali untuk semua tombol .th. o: nama, wadah, kini(), tulis(v), pilih(v); daftar = opsi() (atas ke bawah), skala = coba(v), min(), maks(), tanda(). Ketuk biasa tetap ke onclick tombolnya */
function tahan(b, o) { if (!b || b._th) return; b._th = 1; var hp = $(o.wadah), aktif = 0, jam = 0, idp = null, y0 = 0, v0, v, L, E = null, G = null, ke = -1, lewat = 0;
  var getar = function () { try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) { console.warn('getar', e); } };
  var bersih = function () { clearTimeout(jam); if (E) E.remove(); if (G) G.remove(); E = G = null; aktif = 0; idp = null; b.classList.remove('thA'); document.removeEventListener('visibilitychange', batal); };
  var batal = function () { if (aktif) { lewat = Date.now(); if (o.coba) o.coba(v0); } bersih(); };
  var letak = function (e) { var r = b.getBoundingClientRect(), h = hp.getBoundingClientRect(), w = e.offsetWidth, t = e.offsetHeight, x, y;
    if (o.sisi === 'kiri') { x = r.left - h.left - w - 14; y = r.top - h.top + r.height / 2 - t / 2; } else { x = r.left - h.left + r.width / 2 - w / 2; y = o.sisi === 'bawah' ? r.bottom - h.top + 10 : r.top - h.top - t - 10; }
    e.style.left = Math.max(8, Math.min(h.width - w - 8, x)) + 'px'; e.style.top = Math.max(8, Math.min(h.height - t - 8, y)) + 'px'; };
  var gambar = function () { var T = 250, k = Math.log(v) / Math.LN2, P = 74, a = Math.log(o.min()) / Math.LN2, z = Math.log(o.maks()) / Math.LN2, s = ''; for (var i = Math.ceil(a * 10); i <= z * 10 + .01; i++) { var y = T / 2 + (k - i / 10) * P; if (y < 8 || y > T - 8) continue; s += '<path d="M' + (i % 5 ? 56 : 48) + ' ' + y.toFixed(1) + 'H68" stroke-width="' + (i % 5 ? 1.5 : 2.4) + '" opacity="' + (i % 5 ? .55 : .95) + '"/>'; }
    o.tanda().forEach(function (p) { var y = T / 2 + (k - Math.log(p) / Math.LN2) * P; if (y > 14 && y < T - 14) s += '<text x="41" y="' + (y + 5).toFixed(1) + '">' + String(p).replace('.', ',') + '</text>'; });
    E.innerHTML = '<svg width="76" height="' + T + '" viewBox="0 0 76 ' + T + '">' + s + '<path class="kni" d="M45 ' + T / 2 + 'H74"/></svg>'; G.textContent = o.tulis(v); };
  var buka = function () { if (idp == null || o.boleh && !o.boleh()) return; aktif = 1; tutupLembar(); if ($('kPal') && PAL.w) palTutup(); b.classList.add('thA'); getar(); E = document.createElement('div'); document.addEventListener('visibilitychange', batal);
    if (o.coba) { v0 = v = o.kini(); E.className = 'kaca thS'; G = document.createElement('div'); G.className = 'kaca thG'; hp.appendChild(E); hp.appendChild(G); gambar(); letak(E); G.style.top = E.offsetTop + E.offsetHeight / 2 - G.offsetHeight / 2 + 'px'; G.style.left = (o.sisi === 'kiri' ? E.offsetLeft - G.offsetWidth - 8 : E.offsetLeft + E.offsetWidth + 8) + 'px'; return; }
    L = o.opsi(); ke = -1; E.className = 'kaca thL'; E.innerHTML = L.map(function (x) { return '<div class="' + (x === o.kini() ? 'kn' : '') + '">' + esc(o.tulis(x)) + '</div>'; }).join(''); hp.appendChild(E);
    var r = b.getBoundingClientRect(), h = hp.getBoundingClientRect(), muat = Math.floor(((o.sisi === 'bawah' ? h.bottom - r.bottom : r.top - h.top) - 30) / E.firstChild.offsetHeight);   /* yang tidak muat tetap bisa dipilih lewat ketuk */
    if (muat < L.length && o.sisi !== 'kiri') { var d = L.length - muat; if (o.sisi === 'bawah') L = L.slice(0, muat); else { L = [L[0]].concat(L.slice(d + 1)); } [].slice.call(E.children, o.sisi === 'bawah' ? muat : 1, o.sisi === 'bawah' ? undefined : d + 1).forEach(function (x) { x.remove(); }); } letak(E); };
  b.addEventListener('pointerdown', function (e) { if (e.button || idp != null) return; idp = e.pointerId; y0 = e.clientY; lewat = 0; try { b.setPointerCapture(e.pointerId); } catch (x) { console.warn('tahan', x); } jam = setTimeout(buka, 200); });
  b.addEventListener('pointermove', function (e) { if (e.pointerId !== idp) return; var d = y0 - e.clientY; if (!aktif) { if (Math.abs(d) < 12) return; clearTimeout(jam); buka(); if (!aktif) return; }
    if (o.coba) { var n = Math.max(o.min(), Math.min(o.maks(), v0 * Math.pow(2, d / 74))); o.tanda().forEach(function (p) { if (Math.abs(Math.log(n / p) / Math.LN2) < .06) n = p; }); n = o.bulat ? Math.pow(2, Math.round(Math.log(n) / Math.LN2)) : Math.round(n * 10) / 10; if (n !== v) { if (o.tanda().indexOf(n) >= 0) getar(); v = n; gambar(); clearTimeout(b._c); b._c = setTimeout(function () { if (aktif) o.coba(v); }, 30); } return; }
    var k = -1; [].forEach.call(E.children, function (x, i) { var r = x.getBoundingClientRect(); if (e.clientY >= r.top && e.clientY < r.bottom) k = i; }); if (k !== ke) { ke = k; [].forEach.call(E.children, function (x, i) { x.classList.toggle('on', i === k); }); if (k >= 0) getar(); } });
  b.addEventListener('pointerup', function (e) { if (e.pointerId !== idp) return; if (!aktif) return bersih(); lewat = Date.now(); var x = v, k = ke, M = L; bersih(); if (o.coba) o.pilih(x); else if (k >= 0) o.pilih(M[k]); });
  b.addEventListener('pointercancel', function (e) { if (e.pointerId === idp) batal(); }); b.addEventListener('lostpointercapture', function (e) { if (e.pointerId === idp && !aktif) bersih(); });
  b.addEventListener('contextmenu', function (e) { e.preventDefault(); }); b.parentNode.addEventListener('click', function (e) { if (b.contains(e.target) && Date.now() - lewat < 500) { lewat = 0; e.stopPropagation(); e.preventDefault(); } }, true); }
function kendaliTahan() {
  tahan($('kbZ'), { wadah: 'kam', kini: function () { return S.z || 1; }, tulis: zTeks, min: zoomBawah, maks: function () { return Math.max(ZM.max, 6); }, tanda: function () { var P = zoomPilihan(); if (P.indexOf(3) < 0) P.push(3); if (P.indexOf(5) < 0) P.push(5); return P.filter(function (z) { return z >= zoomBawah(); }); }, coba: function (z) { zoomKe(z, true); }, pilih: function (z) { zoomKe(z); } });
  tahan($('kbP'), { wadah: 'kam', kini: function () { return S.giat; }, tulis: function (x) { return x === '+' ? 'Pekerjaan lainnya…' : x; }, opsi: function () { return ['+'].concat(giatDaftar().reverse()); }, pilih: function (x) { if (x === '+') giatIsi(); else giatPilih(x); } });
  tahan($('kbG'), { wadah: 'kam', kini: function () { return S.prog; }, tulis: function (x) { return x === '' ? 'Kosong' : x + '%'; }, opsi: function () { return ['', '100', '75', '50', '25', '0']; }, pilih: function (x) { S.prog = x; S._progT = Date.now(); progTulis(); lapisan(); } });
  tahan($('kIvl'), { wadah: 'kam', sisi: 'bawah', kini: function () { return S.ivlOto ? ivl() : 0; }, tulis: function (x) { return x ? x + ' m' : 'Manual'; }, opsi: function () { return [0].concat(IVL); }, pilih: ivlSetel }); }
function jelTahan() {
  tahan($('jIkut'), { wadah: 'jelPeta', sisi: 'kiri', bulat: 1, boleh: function () { return !!JM; }, kini: function () { JL._z0 = JM.getZoom(); return 1; }, tulis: function (x) { return x < 1 ? '1/' + zTeks(1 / x) : zTeks(x); }, min: function () { return Math.pow(2, Math.max(-6, 6 - JL._z0)); }, maks: function () { return Math.pow(2, Math.max(0, 19 - JL._z0)); }, tanda: function () { return [.25, .5, 1, 2, 4, 8]; },
    coba: function (x) { var c = S.kini && S.kini.lat && JL.ikut ? [S.kini.lat, S.kini.lon] : JM.getCenter(); JM.setView(c, Math.round(JL._z0 + Math.log(x) / Math.LN2), { animate: false }); }, pilih: function (x) { this.coba(x); } });
  tahan($('jLapis'), { wadah: 'jelPeta', sisi: 'kiri', boleh: function () { return !!JM; }, kini: function () { return JM.hasLayer(JL.baseSat) ? 'Satelit' : 'Jalan'; }, tulis: function (x) { return x; }, opsi: function () { return ['Satelit', 'Jalan']; }, pilih: function (x) { $(x === 'Satelit' ? 'jBaseSat' : 'jBaseOsm').click(); } }); }
window.LP = { kembali: lapKembali, layar: layar, kamSwap: kamSwap, ubin: function () { return Object.keys(UBIN); }, tujuan: function (j, id) { cariTujuan(j, id); } };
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
    var rePush = function () { try { history.pushState({ lapGuard: 1 }, ''); } catch (e) { console.warn('lapGuard', e); } };
    if (lapKembali()) { rePush(); return; }
    var now = Date.now();
    if (now - lapBackT < 2200) { lapKeluarIzin = true; try { history.go(-2); } catch (e) { } return; }
    lapBackT = now; rePush(); toast('Tekan kembali sekali lagi untuk keluar', 2200);
  });
})();
})();
