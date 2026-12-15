window.__SASANDO_JS=1;

var M = null, VIEW = 'beranda', PPK = 'Semua PPK', PKT = '', CH = [], CH2 = [], INIT = false, INFO = null;
var SES = null, TOK = '', PF = '', RF = '', KF = '';
var SAS_PELUNCUR='https://sasando-pu.github.io/';   /* v6.6 B1 */
function CRED(){var o={token:TOK,k:KODE};if(JURI&&/^[a-f0-9]{16,80}$/i.test(JURI))o.j=JURI;return o;}
var VERSI_MIN = '4.11';
var GS = (typeof google!=='undefined'&&google.script&&google.script.run);
/* v6.19: skrip bookmark dipisah ke bm/bookmark.js (BM & BMK lama yang tidak dipakai dihapus) */
var BM_BERKAS="https://sasando-pu.github.io/app/bm-a1e310202b.js";
var SAS_APP_EXT="https://sasando-pu.github.io/app/sasando-6.35-8bca716d70-ext.js";
function __sasLoadExt(cb){
  if(window.__SAS_EXT_READY||!SAS_APP_EXT){if(cb)cb();return;}
  if(cb)(window.__sasExtQ=window.__sasExtQ||[]).push(cb);
  if(window.__sasExtLoading)return;
  window.__sasExtLoading=true;
  var s=document.createElement('script');s.src=SAS_APP_EXT;
  s.onload=function(){window.__SAS_EXT_READY=true;window.__sasExtLoading=false;var q=window.__sasExtQ||[];window.__sasExtQ=[];q.forEach(function(fn){try{fn();}catch(e){}});};
  s.onerror=function(){window.__SAS_EXT_READY=true;window.__SAS_EXT_Loading=false;var q=window.__sasExtQ||[];window.__sasExtQ=[];q.forEach(function(fn){try{fn();}catch(e){}});};
  document.body.appendChild(s);
}
var BLN = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
var MENU = [
  ['UTAMA', [['beranda','⌂','Beranda'],['paket','▦','Paket'],['peringatan','⚠','Peringatan'],['peringkat','🏆','Peringkat PPK'],['paparan','📊','Paparan pimpinan']]],
  ['PEMANTAUAN', [['rekap','☷','Rekap progres lengkap'],['banding','⚖','Pembanding BPJN NTT'],['kurva','∿','Kurva S'],['keuangan','Rp','Keuangan'],['padat','⚒','Padat karya'],['kibima','◈','KIBIMA'],['pengadaan','📑','Pengadaan (SIPBJ)'],['capaian','◎','Capaian output']]],
  ['KONTRAK', [['kontrak','▤','Kalender & kontrak']]],
  ['JALAN & JEMBATAN', [['kemantapan','◐','Kemantapan jalan'],['jembatan','⌒','Kondisi jembatan'],['longsor','⛰','Titik longsoran'],['posko','🏠','Posko & siaga bencana'],['strip','▥','Strip map'],['peta','⌖','Peta']]],
  ['LAINNYA', [['kualitas','✓','Kualitas & sinkronisasi data'],['perbarui','⟳','Perbarui data'],['aktivitas','👥','Aktivitas pengguna'],['koreksi','✏️','Koreksi data & tempat sampah'],['tentang','ⓘ','Tentang SASANDO'],['pasang','📲','Pasang di HP (PWA)']]]
];
var BOT = [['kamera','📷','Kamera'],['paket','▦','Paket'],['beranda','⌂','Beranda'],['rekap','☷','Rekap'],['lain','☰','Lainnya']];

/* ---------------- util (v5.0: nol negatif -0,00/-0,0 dinormalkan menjadi 0,00/0,0) */
function f2(x,d){if(x===null||x===undefined||isNaN(x))return '–';var dec=d===undefined?2:d,v=Number(x),eps=0.5*Math.pow(10,-dec);if(Math.abs(v)<eps)v=0;return v.toLocaleString('id-ID',{minimumFractionDigits:dec,maximumFractionDigits:dec});}
function rp(x){return 'Rp '+f2(x,0);}
function M_(x){return f2((x||0)/1e9,2)+' M';}
function sgn(x,d){if(x===null||x===undefined||isNaN(x))return '–';var dec=d===undefined?2:d,v=Number(x),eps=0.5*Math.pow(10,-dec);if(Math.abs(v)<eps)return f2(0,dec);return (v>0?'+':'')+f2(v,dec);}
function tg(s){if(!s)return '–';s=String(s);var d=/T\d\d:.*Z$/.test(s)?new Date(s):new Date(s.slice(0,10)+'T00:00:00');return d.getDate()+' '+BLN[d.getMonth()]+' '+d.getFullYear();}
function esc(s){return String(s===null||s===undefined?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function el(id){return document.getElementById(id);}
function ppkPendek(s){return String(s||'').replace(' Provinsi NTT','');}
function inPPK(x){return PPK==='Semua PPK'||x===PPK;}
function agg(){return PPK==='Semua PPK'?M.satker:(M.ppk.filter(function(p){return p.nama===PPK;})[0]||M.satker);}
function skorCol(s){return s>=80?'#16A34A':s>=60?'#d97706':'#dc2626';}
function statusChip(s){var c=s==='KRITIS'?'c-bad':s==='Terlambat'?'c-warn':s&&s.indexOf('Selesai')===0?'c-ok':s==='Belum Kontrak'?'c-mut':'c-blue';return '<span class="chip '+c+'">'+esc(s)+'</span>';}
function killCharts(){CH.forEach(function(c){try{c.destroy();}catch(e){}});CH=[];}
function chart(id,cfg){var cv=el(id);if(!cv)return null;if(typeof Chart==='undefined'){if(cv.parentNode&&!cv.parentNode.querySelector('.x50ChErr'))cv.parentNode.insertAdjacentHTML('beforeend','<div class="note x50ChErr" style="padding:12px;text-align:center">Grafik belum termuat (periksa koneksi ke CDN Chart.js lalu muat ulang).</div>');return null;}try{var c=new Chart(cv,cfg);CH.push(c);return c;}catch(e){console.warn('chart '+id,e);if(cv.parentNode&&!cv.parentNode.querySelector('.x50ChErr'))cv.parentNode.insertAdjacentHTML('beforeend','<div class="note x50ChErr" style="padding:12px;text-align:center">Grafik tidak dapat ditampilkan untuk saringan ini.</div>');return null;}}
if(typeof Chart!=='undefined'){Chart.defaults.font.family='Arial';Chart.defaults.font.size=11;Chart.defaults.maintainAspectRatio=false;}

/* ---------------- load */
function load(){
  try{TOK=localStorage.getItem('emon_tok')||sessionStorage.getItem('emon_tok')||TOK;}catch(e){}
  if(GS){
    google.script.run.withSuccessHandler(function(s){var o=JSON.parse(s);SES=o.sesi;init(o.model);logMulai();}).withFailureHandler(function(e){
      var m=String(e.message||e);if(m.indexOf('JURI')>=0){el('main').innerHTML='<div class="card"><h3>Link juri tidak berlaku</h3><p>'+esc(m.replace(/^.*JURI:\s*/,''))+'</p></div>';return;}if(m.indexOf('LOGIN')>=0){formLogin();return;}
      el('main').innerHTML='<div class="card"><h3>Data belum tersedia</h3><p>'+esc(m)+'</p></div>';}).getModel(CRED());
  } else {
    if(/login/.test(location.search)&&!TOK){formLogin();return;}
    var uP=/ppk=/.test(location.search);if(/juri=/.test(location.search)){SES={nama:'Juri (hanya baca)',peran:'juri',login:true,juri:1,exp:Date.now()+864e5};}else if(!SES)SES=uP?{nama:'PPK Uji',peran:'ppk',ppk:'PPK 2.3',login:true}:{nama:'Admin Uji',peran:'admin',login:true};fetch(uP?'model_ppk.json':'model.json').then(function(r){return r.json();}).then(init);
  }
}
function formLogin(pesan){
  document.body.classList.add('nolog');['side','bot','fPPK','usr','bUpd'].forEach(function(i){el(i).classList.add('hide');});
  el('hSub').textContent='Silakan masuk';
  el('main').innerHTML='<div class="login"><h2>Masuk SASANDO</h2><div class="note" style="margin-bottom:14px">Database Paket DIPA · Satker PJN Wilayah II NTT</div>'+
    '<form onsubmit="masuk();return false;"><label>Nama pengguna</label><input type="text" id="lgU" autocomplete="username" autocapitalize="none">'+
    '<label>Password</label><input type="password" id="lgP" autocomplete="current-password">'+
    '<label style="display:flex;gap:8px;align-items:center;margin:4px 0 14px;font-size:14px"><input type="checkbox" id="lgI" checked> Ingat saya di perangkat ini (180 hari, diperpanjang tiap dibuka)</label>'+
    '<button class="btn" id="lgB" style="width:100%;padding:12px">Masuk</button></form><div id="lgM">'+(pesan?'<div class="msg err">'+esc(pesan)+'</div>':'')+'</div>'+
    '<div class="note" style="margin-top:12px">🔒 Aktivitas akses dicatat. Lupa password? Hubungi admin satker.</div></div>';
  setTimeout(function(){if(el('lgU'))el('lgU').focus();},50);
}
function masuk(){
  var u=el('lgU').value.trim(),p=el('lgP').value,ingat=el('lgI').checked;
  if(!u||!p){el('lgM').innerHTML='<div class="msg err">Isi nama pengguna dan password.</div>';return;}
  el('lgB').disabled=true;el('lgM').innerHTML='<div class="msg inf">Memeriksa…</div>';
  var ok=function(r){TOK=r.token;LOGA.baruLogin=true;try{(ingat?localStorage:sessionStorage).setItem('emon_tok',TOK);}catch(e){}if(ingat){try{window.top.postMessage({sasandoSimpanTok:TOK},'*');}catch(e){}}
    ['side','bot','fPPK','bUpd'].forEach(function(i){el(i).classList.remove('hide');});el('main').innerHTML='<div class="load"><div class="spin"></div>Memuat data SASANDO…</div>';load();};
  if(GS)google.script.run.withSuccessHandler(ok).withFailureHandler(function(e){el('lgB').disabled=false;el('lgM').innerHTML='<div class="msg err">'+esc(e.message||e)+'</div>';}).login(u,p,ingat);
  else ok({token:'uji'});
}
function keluar(){
  if(!confirm('Keluar dari SASANDO?'))return;
  if(GS)google.script.run.logout(CRED());
  TOK='';try{localStorage.removeItem('emon_tok');sessionStorage.removeItem('emon_tok');}catch(e){}try{window.top.postMessage({sasandoHapusTok:1},'*');}catch(e){}
  M=null;formLogin();
}
function init(m){
  M=m;el('fPPK').classList.remove('hide');el('bUpd').classList.remove('hide');
  if(SES&&SES.login){el('usr').classList.remove('hide');el('usr').innerHTML=esc(SES.nama)+(SES.peran==='admin'?' · admin':SES.ppk?' · '+esc(SES.peran==='staf_ppk'?'staf ':'')+esc(SES.ppk):'')+'<br><a onclick="keluar()">Keluar</a>';}
  try{var s=localStorage.getItem('emon_ppk');if(s)PPK=s;}catch(e){}
  if(M.terbatas&&!INIT)PPK='Semua PPK';   // v4.6: akun PPK dibuka di Semua PPK (posisi PPK tetap tampil di kartu Posisi Anda)
  if(!INIT&&!TL.ok)setTimeout(function(){muatTL(function(){if(VIEW==='peringatan')render();});},300);
  var bolehMenu=function(v){if(v[0]==='gaya'&&!(SES&&SES.peran==='admin'))return false;if(SES&&SES.peran==='juri'&&(v[0]==='perbarui'||v[0]==='aktivitas'||v[0]==='pasang'))return false;if(v[0]==='koreksi'&&SES&&SES.login&&!(SES.peran==='admin'||SES.peran==='ppk'||SES.peran==='staf_ppk'))return false;return v[0]!=='aktivitas'||!SES||!SES.login||SES.peran==='admin';};
  var opts=['Semua PPK'].concat(M.ppk.map(function(p){return p.nama;}));
  if(opts.indexOf(PPK)<0)PPK='Semua PPK';
  el('fPPK').innerHTML=opts.map(function(o){return '<option'+(o===PPK?' selected':'')+'>'+esc(o)+'</option>';}).join('');
  el('fPPK').onchange=function(){PPK=this.value;PKT='';try{localStorage.setItem('emon_ppk',PPK);}catch(e){}render();};
  el('hTitle').textContent='Database Paket DIPA · '+(M.satkerNama||'PJN Wilayah II NTT')+' · TA '+M.tahun;
  var d=new Date(M.tglData);
  el('hSub').textContent='Data iEmon '+d.getDate()+' '+BLN[d.getMonth()]+' '+d.getFullYear();jamHeader();
  var _mh=function(v){try{var j=(typeof JURI!=='undefined'&&JURI)||new URLSearchParams(location.search).get('juri');var q='?menu='+encodeURIComponent(v)+(j?'&juri='+encodeURIComponent(j):'');return GS?SAS_PELUNCUR+q:q;}catch(e){console.warn('[SASANDO v6.6] link menu',e);return '#'+v;}};   /* v6.6 B1: tab baru lewat peluncur (dulu SES.execUrl tak pernah dikirim → layar putih) */
  try{x14Ikon();}catch(eI){console.warn('[SASANDO v6.14] ikon',eI);}
  var sh='<a class="tog" onclick="miniMenu()" title="Perkecil / perbesar menu"><span class="ic">⇤</span><span class="tx">Perkecil menu</span></a>';MENU.forEach(function(g){sh+='<div class="g">'+g[0]+'</div>';g[1].filter(bolehMenu).forEach(function(v){sh+='<a href="'+_mh(v[0])+'" onclick="go(\''+v[0]+'\');return false;" data-v="'+v[0]+'" title="'+v[2]+'"><span class="ic">'+v[1]+'</span><span class="tx">'+v[2]+'</span></a>';});});
  try{if(localStorage.getItem('emon_mini')==='1')document.body.classList.add('mini');}catch(e){}
  el('side').innerHTML=sh+x2VersiHtml();   // v4.22: versi aktif di bawah menu
  el('bot').innerHTML=BOT.map(function(v){return '<a href="'+_mh(v[0])+'" onclick="go(\''+v[0]+'\');return false;" data-v="'+v[0]+'"'+(v[0]==='beranda'?' class="home"':'')+'><span>'+v[1]+'</span>'+v[2]+'</a>';}).join('');
  if(!ST.info)setTimeout(function(){cekStatus(true);},1500);
  if(!INIT){INIT=true;var _qm='';try{_qm=new URLSearchParams(location.search).get('menu')||'';}catch(e){}
    if(_qm&&V[_qm])VIEW=_qm;else if(_qm==='gaya'){VIEW='tentang';TENTANG_TAB='gaya';}
    if(GS&&google.script.history){google.script.history.setChangeHandler(function(e){VIEW=(e.state&&e.state.v)||e.location.hash||'beranda';render();});
      google.script.url.getLocation(function(l){var pm=(l.parameter&&l.parameter.menu)||'',pk=(l.parameter&&l.parameter.paket)||'';if(/^[\w.\-]+$/.test(pk))setTimeout(function(){if(M&&M.paket.some(function(q){return q.kode===pk;}))kartu(pk);},800);if(pm==='gaya'){VIEW='tentang';TENTANG_TAB='gaya';}else if(pm&&V[pm])VIEW=pm;else if(l.hash&&V[l.hash])VIEW=l.hash;else if(!_qm)VIEW=V[SAS_HAL0]?SAS_HAL0:'beranda';render();});}
    else{window.onhashchange=function(){VIEW=(location.hash||'#beranda').slice(1);render();};VIEW=(location.hash||(V[SAS_HAL0]?'#'+SAS_HAL0:'#beranda')).slice(1);render();}
  } else render();
}
var SAS_HAL0='';try{SAS_HAL0=localStorage.getItem('sas_hal')||'';}catch(e){}
function render(){
  if(!M)return;killCharts();killCh2();
  document.querySelectorAll('nav a').forEach(function(a){a.classList.toggle('on',a.getAttribute('data-v')===VIEW);});
  try{var _bk=BOT.map(function(b){return b[0];});if(_bk.indexOf(VIEW)<0){var _la=document.querySelector('.bot a[data-v="lain"]');if(_la)_la.classList.add('on');}}catch(e){}   /* v6.17 F2: menu di luar bilah bawah → ikon Lainnya aktif (hijau) */
  if(window.__sasSetLoadPct){window.__sasSetLoadPct(100,'Siap!');window.__sasSetLoadPct=null;}if(VIEW==='gaya'){VIEW='tentang';TENTANG_TAB='gaya';}
  if(!V[VIEW]&&SAS_APP_EXT&&!window.__SAS_EXT_READY){el('main').innerHTML='<div class="card"><div class="load"><div class="spin"></div><span>Memuat modul menu…</span></div></div>';__sasLoadExt(render);return;}
  var f=V[VIEW]||V.beranda;el('main').innerHTML='';logHal(VIEW);try{localStorage.setItem('sas_hal',VIEW);}catch(e){}
  try{f();}catch(e){el('main').innerHTML='<div class="err"><b>Halaman ini gagal ditampilkan.</b><br>'+esc(e.message||e)+'<br><small>'+(M.versi?'':'Kemungkinan data web dibuat oleh versi script lama – admin perlu menjalankan menu SASANDO › Perbarui data sekarang. ')+'Mohon kirim pesan ini ke admin.</small></div>';if(window.console)console.error(e);}
  if(!M.versi||verAngka(M.versi)<verAngka(VERSI_MIN))el('main').insertAdjacentHTML('afterbegin','<div class="msg err" style="margin:0 0 10px">Data web masih dibuat oleh versi script lama (sebelum v'+VERSI_MIN+'). Beberapa angka/penjelasan baru belum tersedia. Admin: jalankan menu <b>SASANDO › Perbarui data sekarang</b> di spreadsheet.</div>');
  window.scrollTo(0,0);
  if(SAS_APP_EXT&&!window.__SAS_EXT_READY)setTimeout(function(){__sasLoadExt();},80);
}
function miniMenu(){var on=document.body.classList.toggle('mini');try{localStorage.setItem('emon_mini',on?'1':'0');}catch(e){}killCharts();render();}
function go(v,f){if(!V[v]&&(!SAS_APP_EXT||window.__SAS_EXT_READY))v='beranda';tutup();tutup2();PF=RF=KF='';if(f){if(v==='paket')PF=f;if(v==='peringatan')RF=f;if(v==='kontrak')KF=f;}VIEW=v;if(GS&&google.script.history)google.script.history.push({v:v},null,v);else if(location.hash!=='#'+v){location.hash='#'+v;return;}render();}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a)return;e.preventDefault();go(a.getAttribute('href').slice(1));});

var V={};
/* v4.14: ⓘ cara hitung rencana fisik & keuangan (interpolasi harian dari rencana akhir bulan iEmon) */
function infoRencana(kd){var BL=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  var L=kd?M.paket.filter(function(p){return p.kode===kd;}):M.paket.filter(function(p){return inPPK(p.ppk);}),pg=L.reduce(function(a,p){return a+p.pagu;},0)||1;
  var arr=function(k){return BL.map(function(_,i){return L.reduce(function(a,p){return a+p.pagu*(((p.kurva||{})[k]||[])[i]||0);},0)/pg;});},rk=arr('rk'),rf=arr('rf');
  var t=new Date(M.tglLap+'T00:00:00'),b=t.getMonth(),n=new Date(t.getFullYear(),b+1,0).getDate(),d=t.getDate(),fr=d/n,prev=function(a){return b?a[b-1]:0;},nil=function(a){return prev(a)+(a[b]-prev(a))*fr;};
  var baris=function(nm,a,real){var v=nil(a);return '<tr><td><b>'+nm+'</b></td><td class="r">'+f2(prev(a))+'%</td><td class="r">'+f2(a[b])+'%</td><td class="r"><b>'+f2(v)+'%</b></td><td class="r">'+f2(real)+'%</td><td class="r '+(real-v<0?'neg':'pos')+'">'+sgn(r2(real-v))+'</td></tr>';};
  var real=kd?L[0]:agg();
  bukaKecil('<h3>Cara hitung rencana – '+(kd?esc(kd+' '+trunc(L[0].nama,50)):esc(PPK==='Semua PPK'?'Satker':ppkPendek(PPK)))+'</h3>'+
    '<div class="note">iEmon hanya menyimpan rencana kumulatif pada <b>akhir tiap bulan</b>. Rencana pada tanggal laporan dihitung dengan <b>interpolasi harian</b> (garis lurus) antara akhir bulan sebelumnya dan akhir bulan berjalan:</div>'+
    '<div class="msg inf" style="margin:6px 0">Rencana '+tg(M.tglLap)+' = rencana akhir '+(b?BL[b-1]:'tahun lalu (0)')+' + (rencana akhir '+BL[b]+' − rencana akhir '+(b?BL[b-1]:'tahun lalu')+') × '+d+'/'+n+'</div>'+
    '<div class="tbl"><table><tr><th></th><th class="r">Akhir '+(b?BL[b-1].slice(0,3):'–')+'</th><th class="r">Akhir '+BL[b].slice(0,3)+'</th><th class="r">Rencana '+d+'/'+n+'</th><th class="r">Realisasi</th><th class="r">Deviasi</th></tr>'+baris('Keuangan',rk,real.keu)+baris('Fisik',rf,real.fis)+'</table></div>'+
    '<div class="note" style="margin-top:6px">Realisasi diambil dari data iEmon per '+tg(M.tglData)+'. Tanggal laporan = '+tg(M.tglLap)+' (saat Perbarui data). '+(kd?'':'Untuk lebih dari satu paket, rencana ditimbang dengan pagu.')+' Kecil beda di desimal karena pembulatan per item.</div>');}
function r2(x){return Math.round(x*100)/100;}
/* ================================================================ BERANDA */
V.beranda=function(){
  var a=agg(),pk=M.paket.filter(function(p){return inPPK(p.ppk);}),ko=M.kontrak.filter(function(k){return inPPK(k.ppk);});
  var H=(terbatas()&&!milikSaya(PPK)&&M.hitung)?(M.hitung[PPK]||{warn:0,terlambat:0,kritis:0,sel30:0}):null;
  var today=new Date(M.tglLap+'T00:00:00');
  var sel30=ko.filter(function(k){if(!k.selesai)return false;var h=(new Date(k.selesai+'T00:00:00')-today)/864e5;return h>=0&&h<=30;}).length;
  var h=infoAdminStatus()+'<div id="bPos"></div><div class="gg gg4">';   // v4.17: kualitas data → chip judul, rekening → menu & kartu Padat karya
  h+='<div class="card klik" onclick="progDetil(\'keu\')" title="Klik: proporsi per paket"><h3>Progres Keuangan <span class="note" style="font-style:normal">per paket ›</span></h3><div class="gauge"><canvas id="gK"></canvas><div class="v">'+f2(a.keu)+'%</div></div>'+
     '<div class="greal">Realisasi</div><div class="sub2">Rencana <b>'+f2(a.rk)+'%</b> <a class="inf" onclick="event.stopPropagation();infoRencana()" title="Cara hitung rencana">ⓘ</a> · Deviasi <b class="'+(a.devKeu<0?'neg':'pos')+'">'+sgn(a.devKeu)+'%</b></div></div>';
  h+='<div class="card klik" onclick="progDetil(\'fis\')" title="Klik: proporsi per paket"><h3>Progres Fisik <span class="note" style="font-style:normal">per paket ›</span></h3><div class="gauge"><canvas id="gF"></canvas><div class="v">'+f2(a.fis)+'%</div></div>'+
     '<div class="greal">Realisasi</div><div class="sub2">Rencana <b>'+f2(a.rf)+'%</b> <a class="inf" onclick="event.stopPropagation();infoRencana()" title="Cara hitung rencana">ⓘ</a> · Deviasi <b class="'+(a.devFis<0?'neg':'pos')+'">'+sgn(a.devFis)+'%</b></div></div>';
  h+='<div class="card pg"><h3>Pagu, realisasi &amp; alokasi <span class="note" style="font-style:normal">klik bagian donut / baris</span></h3><div class="pgw">'+
     '<div class="pgn"><div class="lbl">Pagu</div><div class="big">Rp '+M_(a.pagu)+'</div><div class="lbl">Realisasi</div><div class="big" style="color:#2E75B6">Rp '+M_(a.real)+' <small style="font-size:14px">('+f2(a.keu)+'%)</small></div>'+
     '<div class="lbl">Belum realisasi</div><div class="big" style="color:#8C8C8C">Rp '+M_(a.pagu-a.real)+'</div>'+
     '<div class="lbl">Prognosis akhir TA</div><a class="progb" onclick="go(\'prognosis\')" title="Buka halaman Prognosis">'+f2(a.progOpt)+'% <small>optimis ›</small></a> '+
     '<a class="pesb" onclick="pesDetil()" title="Klik: alasan & perhitungan prognosis pesimis">pesimis '+f2(a.progPes)+'% ⓘ</a></div>'+
     '<div class="pgd"><div class="dwa"><canvas id="dAl"></canvas><div id="dAlC" style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none;font-size:12px;color:#666"></div></div></div>'+
     '<div class="pgt"><div class="tabs" id="alTab" style="margin-bottom:6px">'+[['kel','Kelompok'],['ppk','PPK'],['jenis','Jenis pekerjaan']].map(function(t){return '<button class="'+(ALOK===t[0]?'on':'')+'" onclick="ALOK=\''+t[0]+'\';alokasi()">'+t[1]+'</button>';}).join('')+'</div><div id="alT"></div></div>'+
     '</div></div>';
  h+='</div>';
  h+=berandaAtasHtml(pk);

  var tiles=[['Paket',pk.length,'dari '+M.paket.length+' paket satker','#2E75B6',"go('paket')"],
    ['Fisik 100%',pk.filter(function(p){return p.fis>=99.995;}).length,'paket selesai fisik','#16A34A',"go('paket','fis100')"],
    ['Kontrak terlambat',H?H.terlambat:ko.filter(function(k){return k.status==='Terlambat'||k.status==='KRITIS';}).length,'kritis: '+(H?H.kritis:ko.filter(function(k){return k.status==='KRITIS';}).length),'#dc2626',"go('kontrak','terlambat')"],
    ['Selesai ≤ 30 hari',H?H.sel30:sel30,'kontrak, siapkan PHO','#D97706',"go('kontrak','sel30')"],
    ['Paket bermasalah',pk.filter(function(p){return p.kat==='Bermasalah';}).length,'<a class="x9pp" onclick="event.stopPropagation();go(\'paket\',\'perhatian\')" title="Klik: daftar paket perlu perhatian">perlu perhatian: '+pk.filter(function(p){return p.kat==='Perlu perhatian';}).length+' ›</a>','#6D28D9',"go('paket','masalah')"],
    ['Ada peringatan',H?H.warn:pk.filter(function(p){return p.flags.length||p.nWarn;}).length,'paket – klik untuk daftar','#BF8F00',"go('paket','warn')"]];
  h+='<div class="grid g6" style="margin-top:12px">'+tiles.map(function(t){return '<div class="card kpi" style="border-left-color:'+t[3]+'" onclick="'+t[4]+'"><div class="t" style="color:'+t[3]+'">'+t[0]+'</div><div class="n">'+t[1]+'</div><div class="s">'+t[2]+'</div></div>';}).join('')+'</div>';
  // v4.17: grid 4×2 – 1 jalan · 2–4 kurva S · 5 jembatan · 6 padat karya · 7 SIPBJ (atas) + KIBIMA (bawah) · 8 peringkat PPK
  h+='<div class="bg8"><div class="card b8j" id="bKonJ"><div class="load"><div class="spin"></div>Memuat kemantapan…</div></div>'+
     '<div class="card klik bcard b8k" onclick="go(\'peta\')" title="Buka menu Peta"><h3>Peta Pekerjaan Satker <span class="note" style="font-style:normal">buka peta ›</span></h3><div id="bMap" class="bmap"></div><div id="bMapL" class="note"></div></div>'+   /* v4.24: peta pindah ke bawah, Kurva S ke atas */
     
     '<div class="card b8b" id="bKonB"></div>'+x7PadatHtml()+'<div class="b8s">'+x7SipbjHtml()+x7KibHtml()+'</div>'+
     '<div class="card bprk b8r"><h3>Peringkat PPK <a href="#peringkat">rincian ›</a></h3><div id="bRank"><div class="note">Menghitung…</div></div></div>'+
     '<div id="bKon" style="display:none"></div></div>';
  h+='<div class="note">Rencana diinterpolasi sampai tanggal laporan (gaya iEmon); realisasi per tanggal data iEmon. Prognosis utama = metode optimis; pesimis sebagai pembanding (klik untuk penjelasan).</div>';
  el('main').innerHTML=h;
  gauge('gK',a.keu,'#2E75B6');gauge('gF',a.fis,'#16A34A');kurvaCombo('cK',a.kurva);
  alokasi();berandaKondisiIsi();isiPeringkat();try{x7Isi8();}catch(e){}
};
var ALOK='kel';
var PAL=['#1F3864','#2E75B6','#16A34A','#D97706','#6D28D9','#BF8F00','#00B0F0','#FF66CC','#16A34A','#64748B','#DC2626','#3A3838'];
function sum(a,k){return a.reduce(function(s,x){return s+(+x[k]||0);},0);}
function tahapOf(p){var k=M.kontrak.filter(function(x){return x.kode===p.kode;})[0];return k&&k.tahap?k.tahap:(p.bk?'Belum Lelang':'Terkontrak');}
/* kelompok alokasi: [{nama, pagu, real, isi:[{kode,nama,pagu,real}]}] */
function alokGrup(mode){
  var pk=M.paket.filter(function(p){return inPPK(p.ppk);}),g={};
  var add=function(key,kode,nama,pagu,real){var x=g[key]||(g[key]={nama:key,pagu:0,real:0,isi:{}});x.pagu+=pagu;x.real+=real;var y=x.isi[kode]||(x.isi[kode]={kode:kode,nama:nama,pagu:0,real:0});y.pagu+=pagu;y.real+=real;};
  if(mode==='jenis')M.item.filter(function(i){return inPPK(i.ppk);}).forEach(function(i){var p=M.paket.filter(function(x){return x.kode===i.paket;})[0];add(i.jenis||'(lainnya)',i.paket,p?p.nama:i.paket,i.pagu,i.pagu*i.keu/100);});
  else pk.forEach(function(p){add(mode==='ppk'?ppkPendek(p.ppk):p.kel,p.kode,p.nama,p.pagu,p.real);});
  return Object.keys(g).map(function(k){var x=g[k];x.isi=Object.keys(x.isi).map(function(c){return x.isi[c];}).sort(function(a,b){return b.pagu-a.pagu;});return x;}).sort(function(a,b){return mode==='ppk'?urutPPK(a.nama)-urutPPK(b.nama):b.pagu-a.pagu;});
}
function alokasi(){
  document.querySelectorAll('#alTab button').forEach(function(b,i){b.classList.toggle('on',['kel','ppk','jenis'][i]===ALOK);});
  var G=alokGrup(ALOK),tot=sum(G,'pagu'),totR=sum(G,'real');
  CH=CH.filter(function(c){if(c.canvas&&c.canvas.id==='dAl'){c.destroy();return false;}return true;});
  chart('dAl',{type:'doughnut',data:{labels:G.map(function(x){return x.nama;}),datasets:[{data:G.map(function(x){return x.pagu;}),backgroundColor:G.map(function(x,i){return PAL[i%PAL.length];}),borderColor:'#fff',borderWidth:2}]},
    plugins:[CALLOUT],options:{cutout:'55%',maintainAspectRatio:true,aspectRatio:1,layout:{padding:16},plugins:{callout:{min:5,font:11},legend:{display:false},tooltip:{callbacks:{label:function(c){var x=G[c.dataIndex];return x.nama+': Rp '+M_(x.pagu)+' ('+f2(x.pagu/tot*100)+'%) · realisasi '+f2(x.pagu?x.real/x.pagu*100:0)+'%';}}}},
      onClick:function(e,els){if(els.length)alokDetil(els[0].index);}}});
  el('dAlC').innerHTML='<b style="font-size:14px;color:#262626">Rp '+M_(tot)+'</b>pagu<b style="font-size:14px;color:#2E75B6;margin-top:4px">'+f2(tot?totR/tot*100:0)+'%</b>realisasi';
  el('alT').innerHTML='<table><tr><th></th><th class="r">Pagu</th><th class="r">Realisasi</th></tr>'+G.map(function(x,i){return '<tr style="cursor:pointer" onclick="alokDetil('+i+')"><td><i style="display:inline-block;width:10px;height:10px;border-radius:2px;background:'+PAL[i%PAL.length]+'"></i> '+esc(x.nama)+'</td><td class="r">'+M_(x.pagu)+'</td><td class="r">'+f2(x.pagu?x.real/x.pagu*100:0)+'%<div class="bar"><i style="width:'+Math.min(100,x.pagu?x.real/x.pagu*100:0)+'%;background:#2E75B6"></i></div></td></tr>';}).join('')+'</table>';
}
function modal2(html){el('m2Body').innerHTML=html;el('modal2').style.display='flex';el('modal2').scrollTop=0;killCh2();}
function ch2(id,cfg){if(typeof Chart==='undefined'||!el(id))return;CH2.push(new Chart(el(id),cfg));}
function alokDetil(i){
  var x=alokGrup(ALOK)[i],L=x.isi,tot=x.pagu,B=alokBaris(x);
  var h='<h2 style="margin:0 0 4px;padding-right:46px">'+esc(x.nama)+'</h2><div class="note" style="margin-bottom:10px">'+({kel:'Kelompok',ppk:'PPK',jenis:'Jenis pekerjaan'})[ALOK]+' · '+L.length+' paket · pagu Rp '+M_(tot)+' · realisasi '+f2(tot?x.real/tot*100:0)+'% · bobot tiap paket ditampilkan pada donut. Klik bagian grafik / baris untuk membuka kartu paket.</div>'+
    '<div class="card"><div style="height:min(52vh,460px);position:relative"><canvas id="dDet"></canvas></div></div>'+
    '<div class="card" style="margin-top:12px"><div class="tbl" style="max-height:none"><table class="wide"><tr><th>Kode</th><th>Paket</th><th class="r">Pagu (Rp)</th><th class="r">Realisasi (Rp)</th><th class="r">Sisa pagu (Rp)</th><th class="r">Keu</th><th class="r">Ren keu</th><th class="r">Dev keu</th><th class="r">Fisik</th><th class="r">Ren fisik</th><th class="r">Dev fisik</th></tr>'+
    B.map(function(o,j){var dk=o.keu-o.rk,df=o.fis-o.rf;return '<tr style="cursor:pointer" onclick="tutup2();kartu(\''+o.kode+'\')"><td style="white-space:nowrap"><i style="display:inline-block;width:10px;height:10px;border-radius:2px;background:'+PAL[j%PAL.length]+'"></i> <b>'+o.kode+'</b></td><td>'+esc(o.nama)+'</td><td class="r">'+f2(o.pagu,0)+'</td><td class="r">'+f2(o.real,0)+'</td><td class="r">'+f2(o.pagu-o.real,0)+'</td>'+
      '<td class="r"><b>'+f2(o.keu)+'%</b></td><td class="r">'+f2(o.rk)+'%</td><td class="r '+(dk<0?'neg':'pos')+'">'+sgn(dk)+'</td><td class="r"><b>'+f2(o.fis)+'%</b></td><td class="r">'+f2(o.rf)+'%</td><td class="r '+(df<0?'neg':'pos')+'">'+sgn(df)+'</td></tr>';}).join('')+
    (function(){var g=sum(B,'pagu'),r=sum(B,'real'),w=function(k){return g?B.reduce(function(s2,o){return s2+o[k]*o.pagu;},0)/g:0;},kk=g?r/g*100:0,rk=w('rk'),fi=w('fis'),rf=w('rf');
      return '<tr class="rS"><td colspan="2">TOTAL ('+B.length+' paket)</td><td class="r">'+f2(g,0)+'</td><td class="r">'+f2(r,0)+'</td><td class="r">'+f2(g-r,0)+'</td><td class="r">'+f2(kk)+'%</td><td class="r">'+f2(rk)+'%</td><td class="r">'+sgn(kk-rk)+'</td><td class="r">'+f2(fi)+'%</td><td class="r">'+f2(rf)+'%</td><td class="r">'+sgn(fi-rf)+'</td></tr>';})()+
    '</table></div><div class="note">Persen keuangan, fisik dan rencana pada baris total tertimbang pagu. Bobot tiap paket terhadap kelompok ditampilkan pada donut. Klik baris untuk kartu paket.</div></div>';
  modal2(h);
  setTimeout(function(){ch2('dDet',{type:'doughnut',data:{labels:L.map(function(p){return p.kode+' – '+p.nama.slice(0,38);}),datasets:[{data:L.map(function(p){return p.pagu;}),backgroundColor:L.map(function(p,j){return PAL[j%PAL.length];}),borderColor:'#fff',borderWidth:2}]},
    plugins:[CALLOUT],options:{maintainAspectRatio:false,cutout:'45%',layout:{padding:24},plugins:{callout:{min:3.5,font:12},legend:{position:window.innerWidth<820?'bottom':'right',labels:{boxWidth:12,font:{size:12}}},tooltip:{callbacks:{label:function(c){var p=L[c.dataIndex];return p.kode+': '+f2(p.pagu/tot*100)+'% · keu '+f2(p.pagu?p.real/p.pagu*100:0)+'%';}}}},
      onClick:function(e,els){if(els.length){tutup2();kartu(L[els[0].index].kode);}}}});},40);
}
/* klik gauge: proporsi / kontribusi per paket */
function progDetil(jenis){
  var a=agg(),keu=jenis==='keu',pk=M.paket.filter(function(p){return inPPK(p.ppk);}),tot=sum(pk,'pagu');
  var L=pk.map(function(p){var b=tot?p.pagu/tot*100:0,ren=keu?p.rk:p.rf,re=keu?p.keu:p.fis;return {p:p,b:b,ren:ren,re:re,dev:re-ren,kon:b*re/100,kd:b*(re-ren)/100};}).sort(function(x,y){return y.kon-x.kon;});
  var h='<h2 style="margin:0 0 4px;padding-right:46px">Progres '+(keu?'keuangan':'fisik')+' '+(PPK==='Semua PPK'?'satker':ppkPendek(PPK))+': '+f2(keu?a.keu:a.fis)+'% <small style="font-size:14px;color:#666">(rencana '+f2(keu?a.rk:a.rf)+'%, deviasi '+sgn(keu?a.devKeu:a.devFis)+'%)</small></h2>'+
    '<div class="note" style="margin-bottom:10px">Progres '+(PPK==='Semua PPK'?'satker':'PPK')+' = Σ (bobot pagu paket × progres paket). Kolom "kontribusi" menunjukkan sumbangan tiap paket (poin %) – jumlahnya sama dengan angka di atas. Klik batang / baris untuk membuka kartu paket.</div>'+
    '<div class="card"><div class="leg" style="margin-bottom:6px"><span><i style="background:#BFBFBF"></i>Rencana s.d. kini</span><span><i style="background:'+(keu?'#2E75B6':'#16A34A')+'"></i>Realisasi</span></div><div style="height:'+Math.max(240,L.length*26+50)+'px"><canvas id="pdC"></canvas></div></div>'+
    '<div class="card" style="margin-top:12px"><div class="tbl" style="max-height:none"><table><tr><th>Kode</th><th>Paket</th><th class="r">Pagu (Rp)</th><th class="r">Bobot</th><th class="r">Rencana</th><th class="r">Realisasi</th><th class="r">Deviasi</th><th class="r">Kontribusi ke progres</th><th class="r">Kontribusi ke deviasi</th></tr>'+
    L.map(function(x){return '<tr style="cursor:pointer" onclick="tutup2();kartu(\''+x.p.kode+'\')"><td><b>'+x.p.kode+'</b></td><td>'+esc(x.p.nama)+'</td><td class="r">'+f2(x.p.pagu,0)+'</td><td class="r">'+f2(x.b)+'%</td><td class="r">'+f2(x.ren)+'%</td><td class="r"><b>'+f2(x.re)+'%</b></td><td class="r '+(x.dev<0?'neg':'')+'">'+sgn(x.dev)+'</td><td class="r">'+f2(x.kon)+'</td><td class="r '+(x.kd<0?'neg':'')+'">'+sgn(x.kd)+'</td></tr>';}).join('')+
    '<tr class="rS"><td colspan="2">Jumlah</td><td class="r">'+f2(tot,0)+'</td><td class="r">100,00%</td><td class="r">'+f2(keu?a.rk:a.rf)+'%</td><td class="r">'+f2(keu?a.keu:a.fis)+'%</td><td class="r '+((keu?a.devKeu:a.devFis)<0?'neg':'')+'">'+sgn(keu?a.devKeu:a.devFis)+'</td><td class="r">'+f2(L.reduce(function(s,x){return s+x.kon;},0))+'</td><td class="r">'+sgn(L.reduce(function(s,x){return s+x.kd;},0))+'</td></tr></table></div></div>';
  modal2(h);
  setTimeout(function(){ch2('pdC',{type:'bar',data:{labels:L.map(function(x){return x.p.kode+' – '+x.p.nama.slice(0,30);}),datasets:[
    {label:'Rencana s.d. kini',data:L.map(function(x){return x.ren;}),backgroundColor:'#BFBFBF'},{label:'Realisasi',data:L.map(function(x){return x.re;}),backgroundColor:keu?'#2E75B6':'#16A34A'}]},
    options:{maintainAspectRatio:false,indexAxis:'y',plugins:{legend:{display:false},tooltip:{callbacks:{afterLabel:function(c){var x=L[c.dataIndex];return 'bobot '+f2(x.b)+'% · kontribusi '+f2(x.kon)+' poin';},label:function(c){return c.dataset.label+': '+f2(c.raw)+'%';}}}},
      scales:{x:{min:0,max:100,ticks:{callback:function(v){return v+'%';}}},y:{ticks:{font:{size:11}}}},onClick:function(e,els){if(els.length){tutup2();kartu(L[els[0].index].p.kode);}}}});},40);
}
/* klik "pesimis": alasan & perhitungan */
function pesDetil(){
  var a=agg(),pk=M.paket.filter(function(p){return inPPK(p.ppk);}),ms=pk.length?pk[0].mingguSisa:0;
  var L=pk.map(function(p){var k=M.kontrak.filter(function(x){return x.kode===p.kode;})[0];var fp=k&&k.nilai>0&&p.fis<99.995?Math.min(100,p.fis+Math.max(0,k.laju||0)*(p.mingguSisa||0)):null;
      var sebab=p.progPes>=p.progOpt-0.005?'–':(fp!==null&&p.progPes<p.progTren-0.005?'laju fisik kontrak':'tren keuangan 3 bulan');
      return {p:p,k:k,fp:fp,sel:p.pagu*(p.progOpt-p.progPes)/100,sebab:sebab};})
    .filter(function(x){return x.sel>0.5;}).sort(function(a,b){return b.sel-a.sel;});
  var tot=sum(pk,'pagu');
  var h='<h2 style="margin:0 0 4px;padding-right:46px">Prognosis pesimis '+f2(a.progPes)+'% <small style="font-size:14px;color:#666">vs optimis '+f2(a.progOpt)+'%</small></h2>'+
    '<div class="card" style="margin:8px 0 12px;line-height:1.6"><b>Mengapa ada angka pesimis?</b> Prognosis <b>optimis</b> (angka utama) menganggap setiap paket mencapai batas serapannya di akhir tahun. Prognosis <b>pesimis</b> menganggap kecepatan kerja tetap seperti sekarang, sehingga paket yang lambat tidak sempat menyelesaikan seluruh pekerjaannya.<br>'+
    '<b>Cara hitung per item iEmon</b> (lalu dijumlah dalam rupiah):<br>'+
    '1. <b>Tren keuangan</b> = keuangan kini + laju rata-rata 3 bulan terakhir (%/bulan) × sisa bulan, maksimal batas serapan.<br>'+
    '2. <b>Laju fisik kontrak</b> (paket berkontrak, fisik &lt; 100%): proyeksi fisik 31 Des = fisik kini + laju fisik aktual (%/minggu) × '+f2(ms,1)+' minggu tersisa; keuangan dianggap paling tinggi menyusul fisik itu.<br>'+
    '3. <b>Pesimis = nilai terkecil</b> dari (1) dan (2), tetapi tidak lebih rendah dari keuangan saat ini.<br>'+
    '<b>Selisih optimis − pesimis</b> = Rp '+M_(tot*(a.progOpt-a.progPes)/100)+' ('+f2(a.progOpt-a.progPes)+'% pagu) → dana yang berisiko tidak terserap bila laju tidak dipercepat.</div>'+
    '<div class="card"><h3>Paket penyebab selisih ('+L.length+')</h3><div class="tbl" style="max-height:none"><table class="wide"><tr><th>Kode</th><th>Paket</th><th class="r">Pagu (Rp)</th><th class="r">Keu kini</th><th class="r">Laju keu (%/bln)</th><th class="r">Tren Des</th><th class="r">Fisik kini</th><th class="r">Laju fisik (%/minggu)</th><th class="r">Proyeksi fisik 31 Des</th><th class="r">Batas serapan</th><th class="r">Optimis</th><th class="r">Pesimis</th><th class="r">Selisih (Rp)</th><th>Penentu</th></tr>'+
    L.map(function(x){var p=x.p;return '<tr style="cursor:pointer" onclick="tutup2();kartu(\''+p.kode+'\')"><td><b>'+p.kode+'</b></td><td>'+esc(p.nama)+'</td><td class="r">'+f2(p.pagu,0)+'</td><td class="r">'+f2(p.keu)+'</td><td class="r">'+f2(p.rateTren)+'</td><td class="r">'+f2(p.progTren)+'</td><td class="r">'+f2(p.fis)+'</td><td class="r">'+(x.k?f2(x.k.laju):'–')+'</td><td class="r">'+(x.fp!==null?f2(x.fp):'–')+'</td><td class="r">'+f2(p.teff)+'</td><td class="r">'+f2(p.progOpt)+'</td><td class="r"><b>'+f2(p.progPes)+'</b></td><td class="r neg">'+f2(x.sel,0)+'</td><td>'+x.sebab+'</td></tr>';}).join('')+
    '</table></div><div class="note">Angka per paket adalah rata-rata tertimbang pagu dari item iEmon. Klik baris untuk kartu paket.</div></div>';
  modal2(h);
}
function killCh2(){CH2.forEach(function(c){try{c.destroy();}catch(e){}});CH2=[];}
function tutup2(){if(el('modal2'))el('modal2').style.display='none';killCh2();}
function agH14(e){return e&&e.h!=null&&e.h>=0&&e.h<=14;}   /* v6.6 B3: dari data agenda (hari ke tanggal), bukan teks tabel */
function agRow(e){var red=e.note.indexOf('RISIKO')===0||e.note.indexOf('LEWAT')===0,h14=agH14(e);return '<tr'+(h14?' data-h14="1"':'')+' onclick="kartu(\''+e.kode+'\')" style="cursor:pointer"><td style="white-space:nowrap"><b>'+tg(e.tgl)+'</b>'+(h14?' <span class="x64h14">⚠ H-14</span>':'')+'<br><span class="note">H'+(e.h>=0?'-':'+')+Math.abs(e.h)+'</span></td><td><b>'+e.kode+'</b></td><td>'+esc(e.jenis)+'<br><span class="'+(red?'neg':'note')+'">'+esc(e.note)+' · fisik '+f2(e.fis)+'%</span></td></tr>';}
function setPPK(n){PPK=(PPK===n?'Semua PPK':n);el('fPPK').value=PPK;try{localStorage.setItem('emon_ppk',PPK);}catch(e){}render();}
function gauge(id,v,c){chart(id,{type:'doughnut',data:{datasets:[{data:[Math.max(0,Math.min(100,v)),100-Math.max(0,Math.min(100,v))],backgroundColor:[c||'#16A34A','#E6E6E6'],borderWidth:0}]},
  options:{rotation:-90,circumference:180,cutout:'70%',aspectRatio:2,plugins:{legend:{display:false},tooltip:{enabled:false}}}});}
/* Kurva S: rencana = garis, realisasi = batang. Keuangan biru, fisik hijau. mode: 'both' | 'keu' | 'fis' */
var KC={rk:'#1F3864',pk:'#9DC3E6',rf:'#375623',pf:'#A9D18E'};
function kurvaCombo(id,k,mode,opt){
  mode=mode||'both';var ds=[];
  if(mode!=='fis'){ds.push({type:'line',label:'Rencana keuangan',data:k.rk,borderColor:KC.rk,backgroundColor:KC.rk,borderWidth:2.5,pointRadius:2.5,order:1});
    ds.push({type:'bar',label:'Realisasi keuangan',data:k.pk,backgroundColor:KC.pk,borderColor:'#2E75B6',borderWidth:1,order:3});}
  if(mode!=='keu'){ds.push({type:'line',label:'Rencana fisik',data:k.rf,borderColor:KC.rf,backgroundColor:KC.rf,borderWidth:2.5,borderDash:[6,4],pointRadius:2.5,order:2});
    ds.push({type:'bar',label:'Realisasi fisik',data:k.pf,backgroundColor:KC.pf,borderColor:'#16A34A',borderWidth:1,order:4});}
  chart(id,{type:'bar',data:{labels:BLN,datasets:ds},options:{plugins:{legend:{display:false},tooltip:{callbacks:{label:function(c){return c.dataset.label+': '+(c.raw===null?'–':f2(c.raw)+'%');}}}},
    scales:{y:{min:0,max:100,ticks:{callback:function(v){return v+'%';}}}},interaction:{mode:'index',intersect:false}}});
}
function legKurva(mode){mode=mode||'both';var L=[];
  if(mode!=='fis')L.push('<span><i style="background:'+KC.rk+';height:3px"></i>Rencana keuangan (garis)</span>','<span><i style="background:'+KC.pk+';border:1px solid #2E75B6"></i>Realisasi keuangan (batang)</span>');
  if(mode!=='keu')L.push('<span><i style="background:repeating-linear-gradient(90deg,'+KC.rf+' 0 5px,transparent 5px 8px);height:3px"></i>Rencana fisik (garis putus)</span>','<span><i style="background:'+KC.pf+';border:1px solid #16A34A"></i>Realisasi fisik (batang)</span>');
  return '<div class="leg" style="margin-top:8px">'+L.join('')+'</div>';}

/* ================================================================ BUKTI PERINGATAN (v3.1) */
function eomStr(m){var d=new Date(M.tahun,m,0);return d.getDate()+' '+BLN[d.getMonth()]+' '+d.getFullYear();}
function lingkup(x){return (x.lingkup||x.kompNama||x.jenis)+' – komponen '+(x.komp||x.kode.split('.').slice(4,7).join('.'))+(x.kompNama&&x.kompNama!==x.lingkup?' ('+x.kompNama+')':'');}
function lingkupPendek(x){return x.lingkup||x.kompNama||x.jenis;}
/* label lingkup unik dalam satu paket (tambahkan kode sub-output bila nama lingkup sama) */
function labelLk(x,its){var n=lingkupPendek(x),sama=its.filter(function(y){return lingkupPendek(y)===n;}).length>1;return sama?n+' · '+String(x.komp||'').split('.').slice(1,3).join('.'):n;}
function porsi(x){var p=M.paket.filter(function(q){return q.kode===x.paket;})[0];return p&&p.pagu?x.pagu/p.pagu*100:0;}
/* bukti per item iEmon */
function bukti(c,x){
  var ps=' Lingkup ini '+f2(porsi(x))+'% dari pagu paket.',L='Lingkup '+lingkupPendek(x)+': ';
  switch(c){
    case 'P1':return 'Rencana bulanan keuangan/fisik item ini di iEmon masih kosong (semua 0).';
    case 'P2':return 'Rencana kumulatif Desember di iEmon belum 100%.';
    case 'P3':return 'Rencana kumulatif di iEmon ada yang turun dari bulan sebelumnya atau melebihi 100%.';
    case 'P4':return 'Sudah ada realisasi (keu '+f2(x.keu)+'%, fisik '+f2(x.fis)+'%) padahal rencana s.d. kini 0%.';
    case 'P5':return 'Nilai progres di iEmon di luar 0–100% atau realisasi melebihi pagu.';
    case 'P6':var b=x.blnSama;if(!x.pf||!b)return L+'fisik di iEmon tidak berubah sejak '+(x.hr||'?')+' hari (rincian bulanan tersedia setelah data diperbarui dengan script v3.3).';return L+'fisik akhir '+BLN[b-1]+' = '+f2(x.pf[b-1])+'%, posisi kini = '+f2(x.fis)+'% → angka di iEmon tidak berubah sejak '+eomStr(b)+' ('+x.hr+' hari). Rencana s.d. kini '+f2(x.rf)+'%. Catatan: iEmon menyimpan progres per bulan, jadi ini berarti progres belum diinput/diperbarui di iEmon – belum tentu pekerjaan di lapangan berhenti.';
    case 'P7':return L+'fisik '+f2(x.fis)+'% − keuangan '+f2(x.keu)+'% = '+f2(x.fis-x.keu)+'% (batas '+M.param.kf+'%). Prestasi belum dibayar ≈ Rp '+M_(x.pagu*(x.fis-x.keu)/100)+'.'+ps+' Umumnya karena termin berikut belum diajukan.';
    case 'P8':return L+'keuangan '+f2(x.keu)+'% − fisik '+f2(x.fis)+'% = '+f2(x.keu-x.fis)+'% (batas '+M.param.fk+'%). Periksa uang muka / pembayaran mendahului prestasi.'+ps;
    case 'P9':return L+'fisik sudah 100%, keuangan '+f2(x.keu)+'% → belum dicairkan Rp '+M_(x.pagu*(100-x.keu)/100)+'.'+ps+' Umumnya menunggu termin akhir / pembayaran setelah PHO.';
    case 'P10':return L+'fisik '+f2(x.fis)+'% vs rencana s.d. kini '+f2(x.rf)+'% → deviasi '+sgn(x.dev)+'% (batas −'+M.param.dev+'%).';
  }
  return '';
}
/* bukti per paket */
function buktiP(c,p){
  var k=M.kontrak.filter(function(x){return x.kode===p.kode;})[0]||{};
  var pks=M.padatKarya.filter(function(r){return r.paket===p.kode;});
  switch(c){
    case 'K1':return 'Rencana PHO '+tg(k.selesai)+' sudah lewat, fisik baru '+f2(p.fis)+'%.';
    case 'K2':return 'Laju fisik aktual '+f2(k.laju)+'%/minggu → prediksi selesai '+(/^\d{4}/.test(k.prediksi||'')?tg(k.prediksi):(k.prediksi||'–'))+', melewati rencana PHO '+tg(k.selesai)+'.';
    case 'K3':return 'SPMK '+tg(k.mulai)+', fisik masih '+f2(p.fis)+'%.';
    case 'K4':return 'Deviasi fisik '+sgn(k.devFis)+'% pada rencana '+f2(k.rf)+'% (kritis bila < −10% saat rencana < 70%, atau < −5% saat rencana ≥ 70%).';
    case 'K5':return 'Tahap: '+(k.tahap||'Belum Lelang')+'; pagu Rp '+M_(p.pagu)+'.';
    case 'K6':return 'SP2D terakhir '+tg(k.lastSp2d)+' ('+(k.hariSejakBayar===null||k.hariSejakBayar===undefined?'–':k.hariSejakBayar)+' hari), fisik '+f2(p.fis)+'% – prestasi belum dibayar ≈ Rp '+M_(k.prestasiBelumBayar||0)+'.';
    case 'K7':return 'Belum berkontrak, tetapi rencana keuangan s.d. kini di iEmon '+f2(p.rk)+'% / fisik '+f2(p.rf)+'% → rencana iEmon perlu disesuaikan jadwal lelang.';
    case 'L1':return 'Sisa fisik '+f2(100-p.fis)+'% dalam '+(k.sisaHari===null||k.sisaHari===undefined?'–':k.sisaHari)+' hari → perlu '+f2(k.lajuPerlu)+'%/minggu (aktual '+f2(k.laju)+'%/minggu).';
    case 'R1':return 'Rencana keuangan iEmon s.d. bulan laporan '+f2(p.rk)+'% vs rencana penarikan RKAKL '+f2(p.rkk)+'% → selisih '+sgn(p.selRen)+'%.';
    case 'R2':return 'Σ SP2D Rp '+M_(p.sp2d)+' vs realisasi iEmon pada periode tabel SPM → selisih Rp '+M_(p.selRek)+'.';
    case 'PK1':return pks.map(function(r){return 'Komponen '+r.komp.split('.').slice(4,7).join('.')+': terakhir diupdate di iEmon '+tg(r.tglUpdate)+' ('+r.hari+' hari lalu)'+(r.hari>hariPk()?' ⚠':'');}).join('; ')+'. Batas '+hariPk()+' hari (data padat karya iEmon diperbarui bulanan).';
    case 'Q1':var q=kbP(p.kode)||{};return 'Dokumen kontrak di KIBIMA '+(q.dokReal||0)+' dari '+(q.dokKeb||0)+' ('+f2(kbPct(q),1)+'%; prakontrak '+q.praReal+'/'+q.praKeb+', kontrak '+q.konReal+'/'+q.konKeb+'). Batas 80%. Lengkapi unggahan dokumen di KIBIMA.';
    case 'Q2':var q2=kbP(p.kode)||{};return 'Belum ada personel yang tervalidasi UKI di KIBIMA (kompetensi tervalidasi: '+(q2.komp||0)+'). Validasi personel inti penyedia di KIBIMA.';
    case 'Q3':var q3=kbP(p.kode)||{};return 'Permasalahan dicatat '+tg(q3.tglPerm)+' ('+q3.hrPerm+' hari) belum ditanggapi balai: '+(q3.perm||'');
    case 'Q4':var q4=kbP(p.kode)||{};return 'Status KIBIMA: '+[q4.denda?'masa denda'+(q4.dendaDari?' '+q4.dendaDari+' s.d. '+(q4.dendaSampai||'?'):''):'',q4.kritis?'kritis':'',q4.putus?'putus kontrak':'',q4.hitam?'daftar hitam':''].filter(function(x){return x;}).join(', ')+'.';
    case 'F1':return p.fotoTerakhir?'Foto terakhir '+tg(p.fotoTerakhir)+' ('+p.hariFoto+' hari lalu) – unggah foto progres terbaru di kartu paket.':'Belum ada foto dokumentasi untuk paket berkontrak yang sedang berjalan – unggah dari kartu paket.';
    case 'J1':var j=p.j1||{};return 'Survei IRI '+(j.per||'')+' dibanding '+(j.prev||'periode sebelumnya')+': '+(j.n||0)+' segmen 100 m ('+f2(j.km,1)+' km) berubah dari mantap menjadi tidak mantap – '+(j.seg||[]).slice(0,12).map(function(x){return 'ruas '+x[0]+' STA '+staTeks(x[1])+' IRI '+f2(x[2],1)+'→'+f2(x[3],1);}).join('; ')+((j.n||0)>12?' …':'')+'. Lihat Kemantapan jalan / strip map.';
    case 'PK4':var o4=M.sipakar.paket[p.kode]||{};return 'Dashboard SIPAKAR mencatat HOK harian 0 untuk '+ppkPendek(p.ppk)+' pada hari kerja '+(o4.hariKosong||[]).join(', ')+' (7 hari terakhir, tanpa Minggu). Pastikan presensi pekerja diinput setiap hari. Info, tidak memotong skor.';
    case 'PK5':var d6=(M.sipakar.paket[p.kode]||{}).det||{};return 'Pekerja terdaftar di SIPAKAR '+d6.nPekerja+' orang, rekening terisi '+d6.nRekening+'. Lengkapi rekening agar upah dapat dibayar non-tunai. Info, tidak memotong skor.';
    case 'PK6':var d7=(M.sipakar.paket[p.kode]||{}).det||{},si=d7.selItem||{};return 'Total item rencana SIPAKAR vs target e-Mon: upah '+rp(d7.itemUpah)+' vs '+rp(d7.emonUpah)+', non-upah '+rp(d7.itemNonupah)+' vs '+rp(d7.emonNonupah)+', HOK '+f2(d7.itemHok,0)+' vs '+f2(d7.emonHok,0)+'. Sesuaikan item di SIPAKAR (tab Item Pekerjaan). Info, tidak memotong skor.';
    case 'PK3':var b3=p.sipBanding||{};return 'SIPAKAR ('+spTgl()+') vs iEmon: HOK realisasi '+f2(b3.hokRealS,0)+' vs '+f2(b3.hokRealI,0)+' orang-hari (selisih '+sgn(b3.dHokOrg,0)+'), HOK '+f2(b3.hokS,1)+'% vs '+f2(b3.hokI,1)+'%, fisik '+f2(b3.fisS,1)+'% vs '+f2(b3.fisI,1)+'% (selisih '+sgn(b3.dFis,1)+'), keuangan '+f2(b3.keuS,1)+'% vs '+f2(b3.keuI,1)+'% (selisih '+sgn(b3.dKeu,1)+'). '+(p.pk3b?'Melewati batas (fisik/keuangan > 10 poin atau HOK > 100 orang-hari) → skor −3.':'Info (batas potongan: fisik/keuangan > 10 poin atau HOK > 100 orang-hari).');
    case 'PK2':var tu=sum(pks,'upahReal'),tt=sum(pks,'upahTargetKini'),hr_=sum(pks,'hokReal'),ht=sum(pks,'hokTargetKini');return 'Total paket: upah '+f2(tt?tu/tt*100:null)+'%, HOK '+f2(ht?hr_/ht*100:null)+'% dari target iEmon pada tanggal update (batas 90%). Rincian – '+pks.map(function(r){var u=r.upahTargetKini?r.upahReal/r.upahTargetKini*100:null,h=r.hokTargetKini?r.hokReal/r.hokTargetKini*100:null;
      return 'Komponen '+r.komp.split('.').slice(4,7).join('.')+' (update '+tg(r.tglUpdate)+'): upah Rp '+M_(r.upahReal)+' / target Rp '+M_(r.upahTargetKini)+' = '+f2(u)+'%'+(u!==null&&u<90?' ⚠':'')+', HOK '+f2(r.hokReal,0)+' / '+f2(r.hokTargetKini,0)+' = '+f2(h)+'%'+(h!==null&&h<90?' ⚠':'');}).join('; ')+'.';
  }
  return '';
}
function hariPk(){return M.param.hariUpdatePk||35;}
function rulesLabel(c){var r=M.rules.filter(function(x){return x[0]===c;})[0];return r?r[1]:c;}

/* ================================================================ PERINGATAN */
function ruleCounts(){
  var its=M.item.filter(function(x){return inPPK(x.ppk);}),pk=M.paket.filter(function(p){return inPPK(p.ppk);});
  return M.rules.map(function(r){
    var list=r[2]==='item'?its.filter(function(x){return x.warn.indexOf(r[0])>=0;}):pk.filter(function(p){return p.flags.indexOf(r[0])>=0;});
    return {code:r[0],label:r[1],unit:r[2],det:r[3]||'',n:list.length,list:list};
  });
}
function chipF(t,v){return '<div class="chipf">Filter: '+esc(t)+' <a onclick="go(\''+v+'\')" title="hapus filter">✕</a></div>';}
V.peringatan=function(){
  var rc=ruleCounts().filter(function(r){return !PJ||pjKat(r.code)===PJ;}),fr=RF?rc.filter(function(r){return r.code===RF;}):rc;
  var h=(RF?chipF(RF+' – '+(fr[0]?fr[0].label:''),'peringatan'):'')+'<div class="tabs"><button class="on" id="tbR" onclick="pTab(0)">Peringatan dini</button><button id="tbT" onclick="pTab(2)">Tindak lanjut</button><button id="tbS" onclick="pTab(1)">Skor kesehatan</button></div>';   // v4.18
  h+='<div id="pT" class="hide">'+(rekapTLHtml()||'<div class="card"><div class="note">Belum ada tindak lanjut peringatan yang tercatat.</div></div>')+'</div>';
  var admP=SES&&SES.peran==='admin';
  h+='<div id="pR"><div class="card"><div class="kbar"><h3>Peringatan dini '+(PPK==='Semua PPK'?'satker':ppkPendek(PPK))+'</h3> '+pjSelHtml()+'<select id="pUmurF" onchange="pFilterUmur(this.value)" style="margin-left:auto"><option value="">Semua umur</option><option value="7">&gt; 7 hari</option><option value="14">&gt; 14 hari</option></select> <button class="btn sm o" id="xvSalPer" onclick="xvSalinPPK()">📋 Salin Ringkasan PPK</button>' + ' <button class="btn sm o" onclick="eksporCsvPeringatan()" title="Unduh rincian peringatan (SIPBJ, Padat karya, dll.)">⬇ CSV peringatan</button>'+(admP?' <button class="btn sm o" onclick="pTindakMassal()">✓ Tandai Terpilih Selesai</button>':'')+'</div><div class="pdg">';
  fr.forEach(function(r,i){
    var buka=!!RF;
    h+='<div class="list'+(buka?' buka':'')+'"><div class="it" onclick="var d=el(\'rl'+i+'\');d.classList.toggle(\'hide\');this.parentNode.classList.toggle(\'buka\',!d.classList.contains(\'hide\'))"><div class="k"><span class="chip '+(r.n?'c-bad':'c-ok')+'">'+r.code+'</span></div><div class="m"><b title="'+esc(r.det||r.label)+'">'+esc(r.label)+(r.det?' <a class="inf" onclick="event.stopPropagation();bukaKecil(\'<h3>'+r.code+' – '+esc(r.label).replace(/'/g,'&#39;')+'</h3><p>'+esc(r.det).replace(/'/g,'&#39;')+'</p>\')" title="Penjelasan">ⓘ</a>':'')+'</b><span>'+r.n+' '+r.unit+(r.n&&!buka?' – klik untuk rincian':'')+'</span></div><div class="r '+(r.n?'neg':'pos')+'" style="font-size:20px;font-weight:bold">'+r.n+'</div></div>';
    h+='<div id="rl'+i+'" class="'+(buka?'':'hide')+'" style="padding:4px 8px 10px 48px"><table>'+r.list.map(function(x){
      return r.unit==='item'?'<tr data-u="'+(x.umur||x.hari||0)+'" onclick="kartu(\''+x.paket+'\')" style="cursor:pointer">'+(admP?'<td onclick="event.stopPropagation()"><input type="checkbox" class="pCek" data-c="'+r.code+'" data-k="'+esc(x.paket)+'"></td>':'')+'<td><b>'+x.paket+'</b></td><td>'+esc(x.nama)+'<br><span style="font-size:12px;color:#1F3864">Lingkup: <b>'+esc(lingkupPendek(x))+'</b> · komponen '+esc(x.komp||'')+(x.kompNama&&x.kompNama!==x.lingkup?' ('+esc(x.kompNama)+')':'')+'</span>'+buktiItemHtml(r.code,x)+'</td><td class="r" style="white-space:nowrap">fis '+f2(x.fis)+'%<br>keu '+f2(x.keu)+'%</td></tr>'
        :'<tr data-u="'+(x.umur||x.hari||0)+'" onclick="kartu(\''+x.kode+'\')" style="cursor:pointer">'+(admP?'<td onclick="event.stopPropagation()"><input type="checkbox" class="pCek" data-c="'+r.code+'" data-k="'+esc(x.kode)+'"></td>':'')+'<td><b>'+x.kode+'</b></td><td>'+esc(x.nama)+''+buktiHtml(r.code,x)+'</td><td>'+ppkPendek(x.ppk)+'</td><td class="r" style="white-space:nowrap">fis '+f2(x.fis)+'%<br>keu '+f2(x.keu)+'%</td></tr>';}).join('')+'</table></div></div>';
  });
  h+='</div><div class="note">P = per item iEmon; K/L/R/PK/J/F/PB/PG/TK/PM = per paket; Q = dari data KIBIMA (pengingat, tidak mengurangi skor). R2 untuk paket swakelola/dukman tidak dihitung (selisih wajar karena mekanisme UP/GU).</div></div></div>';
  var pk=M.paket.filter(function(p){return inPPK(p.ppk);}).slice().sort(function(a,b){return a.skor-b.skor;});
  h+='<div id="pS" class="hide"><div class="card"><h3>Skor kesehatan paket (terendah di atas)</h3><div class="list">'+pk.map(paketRow).join('')+'</div>'+
     '<div class="note">Skor = 100 − penalti: belum berkontrak 30/45, laju fisik perlu >10%/minggu 20 (di bawah rencana 30) · >5%/minggu 10 (15), masa kontrak habis 30, 2×deviasi fisik negatif (maks 25), kontrak kritis 20, lewat PHO 25, fisik tetap ≥30/≥batas hari 10/5, tagihan tertunda 10, SP2D≠realisasi 5, rencana≠RKAKL 3, 2 per item ⚠ (maks 8), padat karya 5+5. ≥80 Sehat · 60–79 Perlu perhatian · <60 Bermasalah.</div></div></div>';
  el('main').innerHTML=h;
};
function pTab(i){el('pR').classList.toggle('hide',i!==0);el('pS').classList.toggle('hide',i!==1);el('tbR').classList.toggle('on',i===0);el('tbS').classList.toggle('on',i===1);if(el('pT')){el('pT').classList.toggle('hide',i!==2);el('tbT').classList.toggle('on',i===2);}}
function pFilterUmur(v){var m=v?+v:0;document.querySelectorAll('#pR tr[data-u]').forEach(function(tr){tr.style.display=(!m||+tr.dataset.u>=m)?'':'none';});}
function pTindakMassal(){var L=[].slice.call(document.querySelectorAll('.pCek:checked'));if(!L.length){alert('Pilih minimal 1 baris peringatan terlebih dahulu.');return;}
  var ket=prompt('Catatan tindak lanjut massal ('+L.length+' item):','Sudah ditindaklanjuti');if(ket===null)return;
  L.forEach(function(cb){cb.checked=false;var tr=cb.closest('tr');if(tr)tr.style.opacity='0.45';});
  if(GS){L.forEach(function(cb){try{google.script.run.simpanTindak(CRED(),cb.dataset.k,cb.dataset.c,'selesai',ket);}catch(e){}});}
  alert(L.length+' peringatan ditandai selesai.');}
function paketRow(p){return '<div class="it" onclick="kartu(\''+p.kode+'\')"><div class="skor" style="background:'+skorCol(p.skor)+'">'+Math.round(p.skor)+'</div><div class="k">'+p.kode+'</div>'+
  '<div class="m"><b>'+esc(p.nama)+'</b><span>'+ppkPendek(p.ppk)+' · keu '+f2(p.keu)+'% · fisik '+f2(p.fis)+'% · dev <span class="'+(p.dev<0?'neg':'')+'">'+sgn(p.dev)+'</span>'+(p.alasan?' · '+esc(p.alasan):'')+'</span></div></div>';}

/* ================================================================ PAKET */
var PFN={
  fis100:['Fisik 100%',function(p){return p.fis>=99.995;}],
  masalah:['Paket bermasalah (skor < 60)',function(p){return p.kat==='Bermasalah';}],
  perhatian:['Perlu perhatian',function(p){return p.kat==='Perlu perhatian';}],
  warn:['Paket dengan peringatan',function(p){return p.flags.length||p.nWarn;}],
  kontraktual:['Semua paket kontraktual',function(p){return p.kontraktual;}],
  terkontrak:['Kontraktual – terkontrak',function(p){return p.kontraktual&&tahapOf(p)==='Terkontrak';}],
  persiapan:['Kontraktual – persiapan kontrak',function(p){return p.kontraktual&&tahapOf(p)==='Persiapan Kontrak';}],
  lelang:['Kontraktual – proses lelang',function(p){return p.kontraktual&&tahapOf(p)==='Proses Lelang';}],
  belum:['Kontraktual – belum lelang',function(p){return p.kontraktual&&tahapOf(p)==='Belum Lelang';}],
  swakelola:['Paket swakelola',function(p){return p.kel==='Swakelola';}],
  dukman:['Paket dukman &amp; duknis',function(p){return /dukman/i.test(p.kel);}]
};
V.paket=function(){
  var h=(PF&&PFN[PF]?chipF(PFN[PF][0],'paket'):'')+'<div class="card"><h3>Daftar paket '+(PPK==='Semua PPK'?'':ppkPendek(PPK))+'<span><select id="pSort" onchange="pList()"><option value="kode">urut kode</option><option value="skor"'+(PF==='masalah'||PF==='warn'?' selected':'')+'>urut skor</option><option value="dev">urut deviasi</option><option value="pagu">urut pagu</option></select></span></h3>'+
    '<input class="q" id="pQ" placeholder="Cari kode / nama paket…" oninput="pList()"><div class="note" id="pN"></div><div class="list" id="pL"></div></div>';
  el('main').innerHTML=h;pList();
};
function pList(){
  var q=(el('pQ').value||'').toLowerCase(),s=el('pSort').value,fn=PF&&PFN[PF]?PFN[PF][1]:function(){return true;};
  var pk=M.paket.filter(function(p){return inPPK(p.ppk)&&fn(p)&&(!q||(p.kode+' '+p.nama).toLowerCase().indexOf(q)>=0);});
  pk.sort(function(a,b){return s==='skor'?a.skor-b.skor:s==='dev'?a.dev-b.dev:s==='pagu'?b.pagu-a.pagu:(a.kode<b.kode?-1:1);});
  el('pN').textContent=pk.length+' paket · pagu Rp '+M_(sum(pk,'pagu'))+' · realisasi Rp '+M_(sum(pk,'real'));
  el('pL').innerHTML=pk.map(paketRow).join('')||'<div class="note">Tidak ada paket.</div>';
}
function kartu(kd){
  var p=M.paket.filter(function(x){return x.kode===kd;})[0];if(!p)return;if(p.lain){tolakKartu(p);return;}tutup2();killChk();
  var k=M.kontrak.filter(function(x){return x.kode===kd;})[0];
  var its=M.item.filter(function(x){return x.paket===kd;});
  var h=x7NavHtml(kd)+'<h2 style="margin:0 0 4px;padding-right:46px">'+p.kode+' – '+esc(p.nama)+'</h2><div class="note" style="margin-bottom:10px">'+ppkPendek(p.ppk)+' · '+esc(p.kel)+' · '+p.nItem+' item iEmon</div>';
  h+='<div class="grid g4"><div class="card kpi" style="border-left-color:'+skorCol(p.skor)+'"><div class="t">Skor kesehatan</div><div class="n" style="color:'+skorCol(p.skor)+'">'+Math.round(p.skor)+'</div><div class="s">'+esc(p.kat)+' · '+linkSkor(p)+'</div></div>'+
     '<div class="card kpi" style="border-left-color:#2E75B6"><div class="t">Keuangan</div><div class="n">'+f2(p.keu)+'%</div><div class="s">rencana '+f2(p.rk)+'% <a class="inf" onclick="infoRencana(\''+p.kode+'\')" title="Cara hitung rencana">ⓘ</a> · dev <span class="'+(p.devKeu<0?'neg':'')+'">'+sgn(p.devKeu)+'</span></div></div>'+
     '<div class="card kpi" style="border-left-color:#16A34A"><div class="t">Fisik</div><div class="n">'+f2(p.fis)+'%</div><div class="s">rencana '+f2(p.rf)+'% <a class="inf" onclick="infoRencana(\''+p.kode+'\')" title="Cara hitung rencana">ⓘ</a> · dev <span class="'+(p.dev<0?'neg':'')+'">'+sgn(p.dev)+'</span></div></div>'+
     '<div class="card kpi" style="border-left-color:#D97706"><div class="t">Pagu / realisasi</div><div class="n" style="font-size:20px">Rp '+M_(p.pagu)+'</div><div class="s">realisasi Rp '+M_(p.real)+' · prognosis <b>'+f2(p.progOpt)+'%</b>'+(p.progManual!=null?' <span class="chip c-warn" title="'+esc(p.progCatatan||'ditetapkan admin')+'">manual</span>':'')+'</div><a class="pesb" onclick="pesDetilPaket(\''+p.kode+'\')" title="Klik: perhitungan prognosis pesimis paket ini">pesimis '+f2(p.progPes)+'% ⓘ</a></div></div>';
  var hAl=p.alasan?'<b>Penyebab penurunan skor:</b> '+esc(p.alasan)+' '+linkSkor(p):'';
  var bk=[],nM=0,nK=0;   // v4.18: merah = mengurangi skor, kuning = info
  p.flags.forEach(function(c){var d=x8Potong(c,p);if(d)nM++;else nK++;bk.push('<tr class="'+(d?'x8m':'x8k')+'"><td><span class="chip '+(d?'c-bad':'c-warn')+'">'+c+'</span><br>'+x8Chip(c,p,d)+'</td><td><b>'+esc(rulesLabel(c))+'</b> <span class="note">(paket)</span>'+buktiHtml(c,p)+'</td></tr>');});
  its.forEach(function(x){x.warn.forEach(function(c){nM++;bk.push('<tr class="x8m"><td><span class="chip c-bad">'+c+'</span><br>'+x8Chip(c,p,x8Potong(c,p,1))+'</td><td><b>'+esc(rulesLabel(c))+'</b> – lingkup <b>'+esc(lingkup(x))+'</b>'+buktiItemHtml(c,x)+'</td></tr>');});});
  var tbAl=bk.length?'<a class="btn sm x8sc" onclick="lompatKe(\'kBk\')" title="Ke tabel peringatan &amp; bukti data">⚠ '+(nM?'<b class="x8r">'+nM+' peringatan</b>':'')+(nM&&nK?' · ':'')+(nK?'<b class="x8y">'+nK+' perhatian</b>':'')+' ↓</a>':'';
  if(hAl||bk.length)h+='<div class="card x8al" style="margin-top:10px;border-left:4px solid '+skorCol(p.skor)+'">'+tbAl+'<div>'+(hAl||'<span class="note">Skor tidak terpotong; peringatan berikut hanya info.</span>')+'</div></div>';   // v4.18
  var hBk='';if(bk.length)hBk='<div class="card" id="kBk" style="margin-top:10px"><h3>Peringatan & bukti data ('+bk.length+') <a class="btn sm" style="margin-left:8px;font-weight:normal" onclick="x8Kriteria(\''+p.kode+'\')">📋 Kriteria potongan skor</a></h3><table>'+bk.join('')+'</table><div class="note"><b class="x8r">Peringatan</b> (merah) = mengurangi skor kesehatan; <b class="x8y">perhatian</b> = info/pengingat (tidak mengurangi skor). Klik chip potongan untuk kriteria dan perhitungan paket ini. Angka diambil langsung dari tabel iEmon pada tanggal data.</div></div>';
  h+='<div class="grid g3" style="margin-top:10px">';
  h+='<div class="card"><h3>Status progres s.d. '+tg(M.tglLap)+'</h3><div style="height:210px"><canvas id="kdB"></canvas></div><div class="leg"><span><i style="background:#BFBFBF"></i>Rencana</span><span><i style="background:#2E75B6"></i>Realisasi keuangan</span><span><i style="background:#16A34A"></i>Realisasi fisik</span><span><i style="background:#F4B183"></i>Prognosis akhir TA</span></div></div>';
  h+='<div class="card"><h3>Kurva S paket <a class="btn sm" style="float:right" onclick="kurvaLingkup(\''+p.kode+'\')" title="Kurva S tiap lingkup pekerjaan paket ini">Lihat per lingkup ▸</a><a class="btn sm" style="float:right;margin-right:6px" onclick="teknisPaket(\''+p.kode+'\')" title="Segmen, lapis, jadwal mingguan untuk slide paparan">✎ Data slide</a></h3><div style="height:210px"><canvas id="kK"></canvas></div>'+legKurva()+'</div>';
  h+='<div class="card"><h3>Lokasi paket</h3><div id="kMap" class="minimap"><div class="note">Memuat peta…</div></div><div id="kMapI" class="note" style="margin-top:4px"></div></div>';
  h+='</div>';
  h+='<div class="card" style="margin-top:10px"><h3>Foto dokumentasi</h3><div id="kFoto"><div class="note">Memuat foto…</div></div></div>';
  var hLk='<div class="card" id="kLkC" style="margin-top:10px"><h3>Progres per lingkup pekerjaan ('+its.length+' item iEmon)</h3><div style="height:'+Math.max(160,its.length*46+40)+'px"><canvas id="kLk"></canvas></div>'+
     '<div class="leg"><span><i style="background:#BFBFBF"></i>Rencana fisik s.d. kini</span><span><i style="background:#16A34A"></i>Realisasi fisik</span><span><i style="background:#2E75B6"></i>Realisasi keuangan</span></div>'+
     '<div class="tbl" style="margin-top:10px"><table><tr><th>Lingkup pekerjaan</th><th class="r">Pagu</th><th class="r">Porsi</th><th class="r">Ren keu</th><th class="r">Keu</th><th class="r">Ren fis</th><th class="r">Fisik</th><th class="r">Dev fis</th><th class="r">Fis−Keu</th><th>⚠</th></tr>'+
     its.map(function(x){var g=x.fis-x.keu;return '<tr><td><b>'+esc(labelLk(x,its))+'</b><br><span class="note">'+esc(x.kompNama||'')+' · '+esc(x.jenis)+' · komponen '+esc(x.komp||x.kode)+'</span></td><td class="r">'+f2(x.pagu,0)+'</td><td class="r">'+f2(porsi(x))+'%</td><td class="r">'+f2(x.rk)+'</td><td class="r">'+f2(x.keu)+'</td><td class="r">'+f2(x.rf)+'</td><td class="r"><b>'+f2(x.fis)+'</b></td><td class="r '+(x.dev<0?'neg':'')+'">'+sgn(x.dev)+'</td><td class="r '+(Math.abs(g)>M.param.kf?'neg':'')+'">'+sgn(g)+'</td>'+
       '<td>'+x.warn.map(function(c){return '<span class="chip c-warn" title="'+esc(bukti(c,x))+'">'+c+'</span>';}).join(' ')+'</td></tr>';}).join('')+'</table></div></div>'+
     '<div class="card" style="margin-top:10px"><h3>Realisasi fisik per bulan (%)<span class="sgb" id="fpbS"></span></h3><div id="fpb"></div></div>';
  if(k){
    h+='<div class="card" style="margin-top:10px"><h3>Kontrak '+statusChip(k.status)+'</h3><div class="grid g2"><div class="kv">'+
      '<div>Penyedia</div><div><b>'+esc(k.penyedia||'–')+'</b>'+(k.direktur?' ('+esc(k.direktur)+')':'')+'</div><div>Nilai kontrak</div><div>'+rp(k.nilai)+' ('+esc(k.jenis)+')</div>'+
      '<div>Nomor</div><div>'+esc(k.nomor||'–')+'</div><div>Mulai – selesai</div><div>'+tg(k.mulai)+' – '+tg(k.selesai)+(k.koreksiMulai?' <a class="chip c-warn" style="cursor:pointer" onclick="x8Koreksi(\''+k.kode+'\')" title="Klik: penjelasan koreksi tanggal mulai">dikoreksi ⓘ</a>':'')+'</div>'+
      '<div>Rencana FHO</div><div>'+tg(k.fho)+'</div>'+waktuHtml(k)+'</div><div class="kv">'+
      '<div>Laju fisik</div><div>'+lajuHtml(k)+((k.k1||k.k2||k.lajuPerlu>5)?' · <a class="btn sm" style="padding:2px 8px" onclick="grafikPHO(\''+k.kode+'\')">📈 Grafik kejar PHO</a>':'')+'</div><div>Prediksi selesai</div><div>'+esc(/^\d{4}/.test(k.prediksi||'')?tg(k.prediksi):(k.prediksi||'–'))+'</div>'+
      '<div>Pembayaran</div><div>'+(k.nTermin||0)+' termin · terakhir '+tg(k.lastSp2d)+(k.terminBerikut?' · perkiraan berikut '+tg(k.terminBerikut):'')+'</div>'+
      '<div>Prestasi belum dibayar</div><div>'+rp(k.prestasiBelumBayar||0)+'</div>'+(k.tautan?'<div>Dokumen</div><div><a href="'+esc(k.tautan)+'" target="_blank">buka folder</a></div>':'')+'</div></div>'+
      x9KontrakX(k)+'<div class="lbl" style="margin-top:12px"><b>Garis waktu kontrak</b></div>'+timeline(k,true)+'</div>';
  } else h+='<div class="card" style="margin-top:10px"><h3>Kontrak</h3><div class="note">'+(p.kontraktual?'Belum berkontrak.':'Paket non-kontraktual (swakelola / dukman).')+'</div></div>';
  h+=hLk+hBk;   // v4.18: kontrak → progres per lingkup → realisasi fisik per bulan → peringatan & bukti
  h+=kbSpKartuHtml(p);   // v4.15: KIBIMA & SIPAKAR satu baris
  h+=spRinciKartuHtml(p);   // v4.15.2
  h+=x6KartuHtml(p);   // v4.16: prognosis, SIPBJ, permasalahan & tenaga kerja iEmon, MYC, profil pekerja & STA
  h+='<div id="kLsr"></div><div id="kPsk"></div>';
  h+='<div style="margin-top:10px">';
  h+='<div class="card" id="kSp2d"><h3>SP2D ('+p.nSp2d+' SP2D · Rp '+M_(p.sp2d)+') <a class="btn sm" style="float:right" onclick="rekonSp2d(\''+p.kode+'\')">🔎 Rekonsiliasi</a></h3><div class="tbl" style="max-height:260px"><table><tr><th>Tanggal</th><th>No SP2D</th><th class="r">Nilai</th></tr>'+
     (p.daftarSp2d.map(function(s){return '<tr><td>'+tg(s.tgl)+'</td><td>'+esc(s.no)+'</td><td class="r">'+f2(s.nil,0)+'</td></tr>';}).join('')||'<tr><td colspan="3" class="note">Belum ada SP2D di tabel SPM</td></tr>')+'</table></div>'+
     (p.selRek!==null?'<div class="note">Selisih SP2D − realisasi iEmon (periode tabel SPM): <b class="'+(p.r2&&!p.r2info&&!p.r2terima?'neg':'')+'">'+rp(p.selRek)+'</b>'+(p.r2terima?' · <span class="pos">penjelasan diterima ('+esc(p.r2terima.oleh)+')</span>':p.r2batal?' · <span class="neg">penjelasan batal otomatis (selisih berubah)</span>':'')+'</div>':'')+'</div>';
  var hRk='<div class="card" style="margin-top:10px"><h3>Item RKAKL / ruas</h3><div class="tbl" style="max-height:260px"><table><tr><th>Akun</th><th>Uraian</th><th class="r">Vol</th><th class="r">Jumlah</th></tr>'+
     ((p.rkakl&&p.rkakl.item.map(function(x){var rid=(String(x.item).match(/^(\d{5,8})\s*-/)||[])[1];return '<tr'+(rid?' style="cursor:pointer" title="klik untuk menyorot ruas di peta" onclick="sorotRuasKartu(\''+rid+'\')"':'')+'><td>'+x.akun+'</td><td>'+esc(x.item)+'</td><td class="r">'+f2(x.vol,2)+' '+esc(x.sat)+'</td><td class="r">'+f2(x.jumlah,0)+'</td></tr>';}).join(''))||'<tr><td colspan="4" class="note">Tabel Item RKAKL belum ada</td></tr>')+'</table></div></div>';
  h+='</div>';
  if(p.pk){var pks=M.padatKarya.filter(function(r){return r.paket===p.kode;});
    h+='<div class="card" style="margin-top:10px"><h3>Padat karya</h3><div class="tbl"><table><tr><th>Komponen</th><th>Update terakhir di iEmon</th><th class="r">Upah real (Rp)</th><th class="r">Target upah pd tgl update</th><th class="r">%</th><th class="r">HOK real</th><th class="r">Target HOK pd tgl update</th><th class="r">%</th><th class="r">TK real / target</th></tr>'+
      pks.map(function(r){var u=r.upahTargetKini?r.upahReal/r.upahTargetKini*100:null,hk=r.hokTargetKini?r.hokReal/r.hokTargetKini*100:null;return '<tr><td>'+esc(r.komp.split('.').slice(4,7).join('.'))+'</td><td class="'+(r.hari>hariPk()?'neg':'')+'">'+tg(r.tglUpdate)+' ('+r.hari+' hari)</td><td class="r">'+f2(r.upahReal,0)+'</td><td class="r">'+f2(r.upahTargetKini,0)+'</td><td class="r '+(u!==null&&u<90?'neg':'')+'">'+f2(u)+'</td><td class="r">'+f2(r.hokReal,0)+'</td><td class="r">'+f2(r.hokTargetKini,0)+'</td><td class="r '+(hk!==null&&hk<90?'neg':'')+'">'+f2(hk)+'</td><td class="r">'+f2(r.tkReal,0)+' / '+f2(r.tkTarget,0)+'</td></tr>';}).join('')+
      '</table></div><div class="note">Target diambil dari rencana bulanan iEmon (upah kumulatif, HOK per bulan) pada tanggal update terakhir, karena realisasi iEmon dicatat per tanggal itu. Merah = di bawah 90% target, atau update lebih dari '+hariPk()+' hari.</div></div>';}
  h+=hRk+'<div class="card" style="margin-top:10px"><h3>Kondisi jalan &amp; jembatan di lokasi paket</h3><div id="kKon"><div class="note">Memuat…</div></div></div>'+
     '<div class="card" style="margin-top:10px"><h3>Riwayat strip map &amp; penanganan 2022–2025</h3><div id="kRiw"><div class="note">Memuat…</div></div></div>';
  FPB.its=its;FPB.p=p;
  el('mBody').innerHTML=h;el('modal').style.display='flex';el('modal').scrollTop=0;document.body.style.overflow='hidden';fpbTabel();
  setTimeout(function(){
    killCh2();
    var mk=function(id,cfg){if(typeof Chart==='undefined'||!el(id))return;CHK.push(new Chart(el(id),cfg));};
    mk('kdB',{type:'bar',data:{labels:['Keuangan','Fisik'],datasets:[
      {label:'Rencana s.d. kini',data:[p.rk,p.rf],backgroundColor:'#BFBFBF'},
      {label:'Realisasi',data:[p.keu,p.fis],backgroundColor:['#2E75B6','#16A34A']},
      {label:'Prognosis akhir TA',data:[p.progOpt,null],backgroundColor:'#F4B183'}]},
      options:{maintainAspectRatio:false,indexAxis:'y',plugins:{legend:{display:false},tooltip:{callbacks:{label:function(c){return c.dataset.label+': '+f2(c.raw)+'%';}}}},scales:{x:{min:0,max:100,ticks:{callback:function(v){return v+'%';}}}}}});
    var keep=CH;CH=CH2;kurvaCombo('kK',p.kurva);CH=keep;
    mk('kLk',{type:'bar',data:{labels:its.map(function(x){var n=labelLk(x,its);return n.length>40?n.slice(0,39)+'…':n;}),datasets:[
      {label:'Rencana fisik s.d. kini',data:its.map(function(x){return x.rf;}),backgroundColor:'#BFBFBF'},
      {label:'Realisasi fisik',data:its.map(function(x){return x.fis;}),backgroundColor:'#16A34A'},
      {label:'Realisasi keuangan',data:its.map(function(x){return x.keu;}),backgroundColor:'#2E75B6'}]},
      options:{maintainAspectRatio:false,indexAxis:'y',plugins:{legend:{display:false},tooltip:{callbacks:{title:function(c){return lingkup(its[c[0].dataIndex]);},label:function(c){return c.dataset.label+': '+f2(c.raw)+'%';}}}},scales:{x:{min:0,max:100,ticks:{callback:function(v){return v+'%';}}}}}});
    petaKartu(p);isiLsrKartu(p);isiPskKartu(p);try{spGambarKartu(p);}catch(e){}kartuFoto(p);kartuKondisi(p);kartuRiwayat(p);
  },40);
}
var FPB={mode:'kum'};
function fpbMode(m){FPB.mode=m;fpbTabel();}
function fpbTabel(){
  var its=FPB.its||[],p=FPB.p,b=M.blnData,kum=FPB.mode==='kum';if(!el('fpb'))return;
  el('fpbS').innerHTML='<a class="'+(kum?'on':'')+'" onclick="fpbMode(\'kum\')">Kumulatif</a><a class="'+(kum?'':'on')+'" onclick="fpbMode(\'nai\')">Kenaikan per bulan</a>';
  if(!its.some(function(x){return x.pf;})){el('fpb').innerHTML='<div class="note">Rincian bulanan belum tersedia – jalankan Perbarui data dengan script v3.3 ke atas.</div>';return;}
  var bl=BLN.slice(0,b),pg=its.reduce(function(s,x){return s+(x.pagu||0);},0);
  var nilai=function(arr,i){var v=arr?arr[i]:null;if(v===null||v===undefined)return null;if(kum)return v;var s=i?(arr[i-1]||0):0;return v-s;};
  var sel=function(arr,i,x){var v=nilai(arr,i),cls='r';if(v===null)return '<td class="r">–</td>';
    var naik=i?arr[i]-(arr[i-1]||0):arr[i];if(i&&Math.abs(naik)<0.005&&arr[i]<99.995)cls+=' nk';
    if(x&&x.warn.indexOf('P6')>=0&&x.blnSama&&i+1>x.blnSama)cls+=' p6';
    return '<td class="'+cls+'">'+(kum?f2(v):sgn(v))+'</td>';};
  var tot=bl.map(function(_,i){return pg?its.reduce(function(s,x){return s+(x.pf?(x.pf[i]||0):0)*x.pagu;},0)/pg:0;});
  var h='<div class="tbl"><table class="fpb"><tr><th>Lingkup pekerjaan</th>'+bl.map(function(n,i){return '<th class="r">'+n+(i+1===b?'<br><small>s.d. '+tg(M.tglDataLokal||M.tglData).replace(/ \d{4}$/,'')+'</small>':'')+'</th>';}).join('')+'<th class="r">Posisi kini</th><th class="r">Rencana s.d. kini</th></tr>'+
    its.map(function(x){return '<tr><td>'+esc(labelLk(x,its))+'<br><span class="note">komponen '+esc(x.komp||x.kode)+'</span></td>'+bl.map(function(_,i){return sel(x.pf,i,x);}).join('')+'<td class="r"><b>'+f2(x.fis)+'</b></td><td class="r">'+f2(x.rf)+'</td></tr>';}).join('')+
    (its.length>1?'<tr class="tot"><td>Paket (tertimbang pagu)</td>'+bl.map(function(_,i){return sel(tot,i,null);}).join('')+'<td class="r">'+f2(p.fis)+'</td><td class="r">'+f2(p.rf)+'</td></tr>':'')+'</table></div>'+
    '<div class="note">'+(kum?'Angka kumulatif akhir bulan (bulan berjalan = posisi data iEmon).':'Kenaikan dibanding akhir bulan sebelumnya.')+' Abu-abu = tidak bertambah dari bulan sebelumnya · oranye = bulan sejak progres tidak berubah (peringatan P6).</div>';
  el('fpb').innerHTML=h;
}
var CHK=[];function killChk(){CHK.forEach(function(c){try{c.destroy();}catch(e){}});CHK=[];}
function tutup(){el('modal').style.display='none';document.body.style.overflow='';killCh2();killChk();if(window.ST&&ST.tunda)setTimeout(function(){muatUlang(1);},50);}
/* garis waktu berlabel: biru = masa pelaksanaan, hijau = masa pemeliharaan, merah = tanggal laporan */
function tlRange(){return [new Date(M.tahun,0,1),new Date(M.tahun+1,11,31)];}
function timeline(k,besar){
  if(!k.mulai||!k.selesai)return '<div class="note">Tanggal kontrak belum lengkap.</div>';
  var R=tlRange(),a=R[0],span=R[1]-a,pos=function(s){return Math.max(0,Math.min(100,(new Date(String(s).slice(0,10)+'T00:00:00')-a)/span*100));};
  var m=pos(k.mulai),s=pos(k.selesai),f=k.fho?pos(k.fho):s,n=pos(M.tglLap);
  var h='<div class="tl"><div class="rail"><i style="left:'+m+'%;width:'+Math.max(.8,s-m)+'%;background:#2E75B6" title="Pelaksanaan"></i><i style="left:'+s+'%;width:'+Math.max(0,f-s)+'%;background:#A9D18E" title="Pemeliharaan"></i>'+
    '<span style="position:absolute;left:50%;top:-2px;bottom:-2px;border-left:1px dashed #999"></span><span class="now" style="left:'+n+'%"></span></div>';
  if(besar){
    h+='<span class="lb t" style="left:'+n+'%;color:#DC2626;font-weight:bold">hari ini</span>';
    h+='<span class="lb b" style="left:'+m+'%">▲ mulai '+tg(k.mulai)+'</span><span class="lb b" style="left:'+s+'%;top:34px">▲ selesai/PHO '+tg(k.selesai)+'</span>'+(k.fho?'<span class="lb b" style="left:'+Math.min(f,93)+'%">▲ FHO '+tg(k.fho)+'</span>':'');
    h+='<span class="lb t" style="left:2%">'+M.tahun+'</span><span class="lb t" style="left:52%">'+(M.tahun+1)+'</span>';
  }
  h+='</div>';
  if(besar)h+='<div class="leg" style="margin-top:44px">'+legTL()+'</div>';
  return h;
}
function legTL(){return '<span><i style="background:#2E75B6"></i>Masa pelaksanaan</span><span><i style="background:#A9D18E"></i>Masa pemeliharaan ('+M.param.masa+' hari)</span><span><i style="background:#DC2626;width:3px"></i>Tanggal laporan</span><span><i style="border-left:1px dashed #999;width:3px"></i>Pergantian tahun</span>';}

/* ================================================================ SUB-FILTER PAKET (pemantauan) */
function pktTool(cb,hanyaPK){
  var L=M.paket.filter(function(p){return inPPK(p.ppk)&&(!hanyaPK||p.pk);});
  if(PKT&&!L.some(function(p){return p.kode===PKT;}))PKT='';
  return '<div class="tool"><b style="font-size:12px;color:#555">Paket:</b><select onchange="PKT=this.value;render()"><option value="">Semua paket '+(PPK==='Semua PPK'?'(satker)':ppkPendek(PPK))+'</option>'+
    L.map(function(p){return '<option value="'+p.kode+'"'+(p.kode===PKT?' selected':'')+'>'+p.kode+' – '+esc(p.nama.slice(0,70))+'</option>';}).join('')+'</select>'+
    (PKT?'<a class="btn o" style="padding:5px 10px" onclick="kartu(\''+PKT+'\')">kartu paket ›</a>':'')+'</div>';
}
function sel(){
  if(PKT){var p=M.paket.filter(function(x){return x.kode===PKT;})[0];if(p)return {nama:p.kode+' – '+p.nama,paket:p,pagu:p.pagu,real:p.real,keu:p.keu,fis:p.fis,rk:p.rk,rf:p.rf,devKeu:p.devKeu,devFis:p.dev,kurva:p.kurva,progOpt:p.progOpt,progTren:p.progTren};}
  var a=agg();return Object.assign({nama:PPK==='Semua PPK'?'Satker':ppkPendek(PPK)},a);
}

/* ================================================================ KURVA S */
V.kurva=function(){
  var a=sel();
  var h=pktTool()+'<div class="card"><h3>Kurva S '+esc(a.nama)+' – rencana (garis) vs realisasi (batang), kumulatif %</h3><div class="tabs" id="kvT">'+[['both','Keuangan & fisik'],['keu','Keuangan'],['fis','Fisik']].map(function(t){return '<button class="'+(KVM===t[0]?'on':'')+'" onclick="KVM=\''+t[0]+'\';render()">'+t[1]+'</button>';}).join('')+'<label style="margin-left:auto;display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer"><input type="checkbox" '+(KVO?'checked':'')+' onchange="KVO=this.checked;render()"> Bandingkan tahun lalu</label></div>'+
    '<div style="height:380px"><canvas id="kS"></canvas></div>'+legKurva(KVM)+'</div>';
  h+='<div class="card" style="margin-top:12px"><div class="tbl"><table><tr><th>%</th>'+BLN.map(function(b){return '<th class="r">'+b+'</th>';}).join('')+'<th class="r">s.d. kini</th></tr>'+
    [['Rencana keu',a.kurva.rk,a.rk],['Realisasi keu',a.kurva.pk,a.keu],['Deviasi keu',a.kurva.pk.map(function(v,i){return v===null?null:v-a.kurva.rk[i];}),a.devKeu],
     ['Rencana fisik',a.kurva.rf,a.rf],['Realisasi fisik',a.kurva.pf,a.fis],['Deviasi fisik',a.kurva.pf.map(function(v,i){return v===null?null:v-a.kurva.rf[i];}),a.devFis]].map(function(r){
      var dv=r[0].indexOf('Deviasi')===0;return '<tr><td><b>'+r[0]+'</b></td>'+r[1].map(function(v){return '<td class="r '+(dv&&v<0?'neg':'')+'">'+(v===null?'':dv?sgn(v):f2(v))+'</td>';}).join('')+'<td class="r" style="background:#FFF2CC"><b>'+(dv?sgn(r[2]):f2(r[2]))+'</b></td></tr>';}).join('')+'</table></div></div>';
  el('main').innerHTML=h;kurvaCombo('kS',a.kurva,KVM);
  if(KVO&&typeof Chart!=='undefined'){try{var ch=Chart.getChart('kS');if(ch&&M.arsip){var thL=String(Number(M.tahun)-1),ar=M.arsip[thL];if(ar&&ar.kurva&&ar.kurva.pf){ch.data.datasets.push({type:'line',label:'Real. Fisik '+thL,data:ar.kurva.pf,borderColor:'#94A3B8',borderDash:[5,4],borderWidth:2,pointRadius:2,tension:.2,fill:false});ch.update();}}}catch(e){}}
};
var KVM='both',KVO=false;

/* ================================================================ TREN */
V.tren=function(){
  var tr=M.tren||[],tgl=Array.from(new Set(tr.map(function(r){return r.tgl;}))).sort();
  var names,lab;
  if(PKT){names=['PKT:'+PKT];lab=function(n){return PKT;};}
  else{names=PPK==='Semua PPK'?M.ppk.map(function(p){return p.nama;}).concat(['SATKER']):[PPK,'SATKER'];lab=ppkPendek;}
  var cols=['#1F3864','#DC2626','#16A34A','#D97706','#6D28D9','#64748B','#000'];
  var adaPkt=tr.some(function(r){return String(r.ppk).indexOf('PKT:')===0;});
  var h=pktTool()+(PKT&&!tr.some(function(r){return r.ppk==='PKT:'+PKT;})?'<div class="msg inf">Riwayat per paket mulai tercatat sejak versi 3. Jalankan menu "Isi riwayat dari file Paket lama" di spreadsheet untuk mengisi tanggal sebelumnya.</div>':'')+
    '<div class="card"><h3>Tren deviasi fisik (%) per tanggal data</h3><div style="height:320px"><canvas id="tF"></canvas></div></div>'+
    '<div class="card" style="margin-top:12px"><h3>Tren deviasi keuangan (%)</h3><div style="height:320px"><canvas id="tK"></canvas></div></div>'+
    '<div class="note">Satu titik = satu file Paket iEmon (snapshot). Saat ini '+tgl.length+' titik. Riwayat bertambah setiap pembaruan; file Paket lama bisa dimasukkan lewat menu "Isi riwayat dari file Paket lama".</div>';
  el('main').innerHTML=h;
  ['F','K'].forEach(function(t){
    var ds=names.map(function(n,i){return {label:lab(n),borderColor:n==='SATKER'?'#000':cols[i%6],backgroundColor:n==='SATKER'?'#000':cols[i%6],borderWidth:n==='SATKER'?3:2,pointRadius:tgl.length<3?5:2,
      data:tgl.map(function(d){var r=tr.filter(function(x){return x.tgl===d&&x.ppk===n;})[0];return r?(t==='F'?r.fis-r.rf:r.keu-r.rk):null;})};});
    ds.push({label:'Batas +5%',data:tgl.map(function(){return 5;}),borderColor:'#16A34A',borderDash:[4,4],borderWidth:1,pointRadius:0,fill:false});
    ds.push({label:'Batas -5%',data:tgl.map(function(){return -5;}),borderColor:'#DC2626',borderDash:[4,4],borderWidth:1,pointRadius:0,fill:false});
    chart('t'+t,{type:'line',data:{labels:tgl.map(tg),datasets:ds},
      options:{plugins:{legend:{position:'bottom'}},scales:{y:{ticks:{callback:function(v){return v+'%';}}}}}});
  });
};

/* ================================================================ KONTRAK & KALENDER */
var KFN={terlambat:['Kontrak terlambat / kritis',function(k){return k.status==='Terlambat'||k.status==='KRITIS';}],
  sel30:['Kontrak selesai ≤ 30 hari',function(k){if(!k.selesai)return false;var h=(new Date(k.selesai+'T00:00:00')-new Date(M.tglLap+'T00:00:00'))/864e5;return h>=0&&h<=30;}]};
V.kontrak=function(){
  var fn=KF&&KFN[KF]?KFN[KF][1]:function(){return true;};
  var ko=M.kontrak.filter(function(k){return inPPK(k.ppk)&&fn(k);});
  var kd={};ko.forEach(function(k){kd[k.kode]=1;});
  var ag=M.agenda.filter(function(e){return inPPK(e.ppk)&&(!KF||kd[e.kode]);}).slice().sort(function(a,b){
    var rate=function(x){var m=String(x.note||'').match(/(\d+[.,]\d+)\s*%\/mgg/i);return m?parseFloat(m[1].replace(',','.')):0;};
    var urg=function(x){var s=String(x.note||'');return s.indexOf('LEWAT')===0?3:s.indexOf('RISIKO')===0?2:0;};
    return urg(b)-urg(a)||rate(b)-rate(a)||String(a.tgl||'').localeCompare(String(b.tgl||''));
  });
  var h=(KF&&KFN[KF]?chipF(KFN[KF][0]+': '+ko.length+' kontrak','kontrak'):'');
  var daftar='<div class="card" style="margin-'+(KF?'bottom':'top')+':12px"><h3>Daftar kontrak'+(KF?' – '+KFN[KF][0]+' ('+ko.length+')':'')+' & garis waktu '+M.tahun+'–'+(M.tahun+1)+'</h3><div class="leg" style="margin-bottom:8px">'+legTL()+'</div><div class="tbl"><table><tr><th>Kode</th><th>Paket / penyedia</th><th>Status</th><th class="r">Fisik</th><th class="r">Dev</th><th>Mulai – selesai</th><th>FHO</th><th style="min-width:220px">Garis waktu <span style="float:right">'+M.tahun+' | '+(M.tahun+1)+'</span></th></tr>'+
        ko.map(function(k){return '<tr onclick="kartu(\''+k.kode+'\')" style="cursor:pointer"><td><b>'+k.kode+'</b><br><span class="note">'+esc(k.jenis)+'</span></td><td>'+esc(k.nama)+'<br><span class="note">'+esc(k.penyedia||'(belum ada penyedia)')+' · '+ppkPendek(k.ppk)+'</span></td><td>'+statusChip(k.status)+'</td>'+
          '<td class="r">'+f2(k.fis)+'</td><td class="r '+(k.devFis<-0.005?'neg':k.devFis>0.005?'pos':'')+'">'+sgn(k.devFis)+'</td><td style="white-space:nowrap">'+tg(k.mulai)+'<br>'+tg(k.selesai)+'</td><td style="white-space:nowrap">'+tg(k.fho)+'</td><td>'+timeline(k,false)+'</td></tr>';}).join('')+'</table></div>'+
        '<div class="note">Kritis = deviasi < −10% (rencana < 70%) atau < −5% (rencana ≥ 70%). Terlambat = deviasi fisik negatif di luar batas kritis.</div></div>';
  if(KF)h+=daftar;
  h+='<div class="grid g2k"><div class="card"><h3>Agenda 30 hari lalu s.d. 120 hari ke depan'+(KF?' <span class="note" style="font-style:normal">('+ag.length+' kejadian dari '+ko.length+' kontrak – satu kontrak bisa punya beberapa agenda)</span>':'')+' <button class="btn sm o" id="xvH14" data-on="0" onclick="xvH14(this)" style="margin-left:auto">⚠ Hanya H-14 ('+ag.filter(agH14).length+')</button> <button class="btn sm o" onclick="eksporCsvH14()">⬇ CSV</button></h3><div class="tbl"><table>'+(ag.map(agRow).join('')||'<tr><td class="note">Tidak ada agenda</td></tr>')+'</table></div>'+
        '<div class="note">Diurutkan berdasarkan urgensi & kebutuhan laju fisik mingguan tertinggi (%/mgg). Masa pemeliharaan '+M.param.masa+' hari kalender. Merah = lewat / perlu > 5% fisik per minggu.</div></div>';
  var tLapIso=String(M.tglLap||M.tglData||'').slice(0,10);
  h+='<div class="card"><h3>Pola pembayaran</h3><div class="tbl"><table><tr><th>Kode</th><th class="r">Nilai kontrak</th><th class="r">Bayar</th><th class="c">Termin</th><th>Terakhir</th><th>Berikut (perk.)</th><th class="r">Prestasi blm dibayar</th></tr>'+
        ko.filter(function(k){return k.nilai>0;}).map(function(k){var tbLewat=k.terminBerikut&&tLapIso&&String(k.terminBerikut).slice(0,10)<tLapIso&&(k.fis||0)<99.95;return '<tr onclick="kartu(\''+k.kode+'\')" style="cursor:pointer"><td><b>'+k.kode+'</b></td><td class="r">'+M_(k.nilai)+'</td><td class="r">'+f2(k.nilai?k.real/k.nilai*100:0)+'%</td><td class="c">'+(k.nTermin||0)+'</td><td>'+tg(k.lastSp2d)+'</td><td>'+(k.terminBerikut?tg(k.terminBerikut)+(tbLewat?' <span class="chip c-warn" title="Perkiraan tanggal termin sudah terlewati">lewat</span>':''):'–')+'</td><td class="r '+((k.prestasiBelumBayar||0)>0.1*k.nilai?'neg':'')+'">'+M_(k.prestasiBelumBayar||0)+'</td></tr>';}).join('')+'</table></div>'+
        '<div class="note">Termin = SP2D belanja pada tanggal yang sama. Realisasi > Σ SP2D berarti ada bayaran yang tidak tercatat di tabel SPM (mis. uang muka awal tahun).</div></div></div>';
  if(!KF)h+=daftar;
  el('main').innerHTML=h;
};

/* ================================================================ KEUANGAN */
V.keuangan=function(){
  var K=M.keuangan,semua=PPK==='Semua PPK'&&!PKT,a=sel();
  var pk=PKT?[a.paket]:M.paket.filter(function(p){return inPPK(p.ppk);});
  var sp=semua?K.bulanSp2d:BLN.map(function(_,i){return pk.reduce(function(s,p){return s+p.spmBulan[i];},0);});
  var re=BLN.map(function(_,i){if(a.kurva.pk[i]===null)return null;return a.pagu*((a.kurva.pk[i]||0)-(i?a.kurva.pk[i-1]||0:0))/100;});
  var rk=semua?K.bulanRkakl:BLN.map(function(_,i){return pk.reduce(function(s,p){if(!p.rkakl)return s;var c=p.rkakl.kum[i],pr=i?p.rkakl.kum[i-1]:0;return s+(c-pr)/100*(p.paguRkakl||0);},0);});
  var tot=sp.reduce(function(s,v){return s+v;},0);
  var h=pktTool()+'<div class="grid g4">'+[['SP2D belanja',M_(tot),'tabel SPM sejak '+tg(K.spmAwal),'#2E75B6'],['Realisasi iEmon',M_(a.real),semua?'selisih periode SPM: '+(K.selisihPeriode!==null?M_(K.selisihPeriode):'–'):'dari pagu Rp '+M_(a.pagu),'#16A34A'],
    ['Uang persediaan (825)',semua?M_(K.upTup):'–','bukan belanja','#64748B'],['Blokir',M_(semua?K.blokir:pk.reduce(function(s,p){return s+p.blokir;},0)),'mengurangi batas prognosis','#DC2626']].map(function(t){
      return '<div class="card kpi" style="border-left-color:'+t[3]+'"><div class="t" style="color:'+t[3]+'">'+t[0]+'</div><div class="n" style="font-size:20px">Rp '+t[1]+'</div><div class="s">'+t[2]+'</div></div>';}).join('')+'</div>';
  h+='<div class="card" style="margin-top:12px"><h3>Pencairan per bulan (Rp) – '+esc(a.nama)+'</h3><div style="height:300px"><canvas id="kB"></canvas></div><div class="note">Tabel SPM iEmon mulai '+tg(K.spmAwal)+' – SP2D sebelum tanggal itu (mis. uang muka awal tahun) tidak tercatat, sehingga SP2D Jan–Feb dapat tampil 0 walau realisasi iEmon ada.</div></div>';
  if(PKT&&a.paket.daftarSp2d.length)h+='<div class="card" style="margin-top:12px"><h3>Daftar SP2D</h3><div class="tbl"><table><tr><th>Tanggal</th><th>No SP2D</th><th class="r">Nilai</th></tr>'+a.paket.daftarSp2d.map(function(s){return '<tr><td>'+tg(s.tgl)+'</td><td>'+esc(s.no)+'</td><td class="r">'+f2(s.nil,0)+'</td></tr>';}).join('')+'</table></div></div>';
  if(semua){
    var selisihPk=M.paket.map(function(p){var spP=p.spmBulan?p.spmBulan.reduce(function(s,v){return s+v;},0):0,reP=p.real||0;return {kode:p.kode,nama:p.nama,ppk:p.ppk,sp:spP,re:reP,diff:spP-reP};}).filter(function(x){return Math.abs(x.diff)>=1000;}).sort(function(a,b){return Math.abs(b.diff)-Math.abs(a.diff);});
    h+='<div class="card" style="margin-top:12px"><div class="kbar"><h3>Selisih SP2D vs Realisasi iEmon Terbesar ('+selisihPk.length+' paket)</h3> <select id="kSelF" onchange="xvSelF(this.value)"><option value="">Semua selisih (≥ Rp 1.000)</option><option value="b">&gt; Rp 1 M</option><option value="m">Rp 100 Jt – 1 M</option><option value="k">&lt; Rp 100 Jt</option></select> <button class="btn sm o" onclick="eksporCsvSp2d()">⬇ CSV</button></div>'+xvSelChip(selisihPk)+'<div class="tbl" style="max-height:280px"><table id="kSelTb"><tr><th>Kode</th><th>Paket</th><th>PPK</th><th class="r">SP2D</th><th class="r">Realisasi iEmon</th><th class="r">Selisih</th></tr>'+
      (selisihPk.length?selisihPk.map(function(x){return '<tr data-d="'+Math.round(Math.abs(x.diff))+'" onclick="kartu(\''+x.kode+'\')" style="cursor:pointer"><td><b>'+x.kode+'</b></td><td>'+esc(trunc(x.nama,42))+'</td><td>'+ppkPendek(x.ppk)+'</td><td class="r">'+f2(x.sp,0)+'</td><td class="r">'+f2(x.re,0)+'</td><td class="r '+(x.diff<0?'neg':'pos')+'">'+f2(x.diff,0)+'</td></tr>';}).join(''):'<tr><td colspan="6" class="note">Tidak ada selisih ≥ Rp 1.000.</td></tr>')+'</table></div></div>';
    h+='<div class="grid g2" style="margin-top:12px"><div class="card"><h3>Per akun</h3><div class="tbl"><table><tr><th>Akun</th><th class="r">Pagu</th><th class="r">Blokir</th><th class="r">Ren. s.d. bln data</th><th class="r">SP2D</th><th class="r">%</th></tr>'+
      K.akun.map(function(x){return '<tr><td>'+x.akun+'</td><td class="r">'+f2(x.pagu,0)+'</td><td class="r">'+f2(x.blokir,0)+'</td><td class="r">'+f2(x.ren,0)+'</td><td class="r">'+f2(x.sp2d,0)+'</td><td class="r">'+(x.pagu?f2(x.sp2d/x.pagu*100):'–')+'</td></tr>';}).join('')+'</table></div></div>';
    h+='<div class="card"><h3>Efisiensi pengadaan</h3><div class="tbl"><table><tr><th>Kode</th><th class="r">Pagu pengadaan</th><th class="r">Nilai kontrak</th><th class="r">Efisiensi</th><th class="r">%</th></tr>'+
      K.efisiensi.map(function(x){return '<tr><td><b>'+x.kode+'</b></td><td class="r">'+f2(x.paguAwal,0)+'</td><td class="r">'+f2(x.nilai,0)+'</td><td class="r">'+f2(x.efisiensi,0)+'</td><td class="r">'+(x.paguAwal?f2(x.efisiensi/x.paguAwal*100,2):'–')+'</td></tr>';}).join('')+
      '<tr><th>Total</th><th class="r">'+f2(sum(K.efisiensi,'paguAwal'),0)+'</th><th class="r">'+f2(sum(K.efisiensi,'nilai'),0)+'</th><th class="r">'+f2(sum(K.efisiensi,'efisiensi'),0)+'</th><th></th></tr></table></div></div></div>';
  } else h+='<div class="note">Tabel per akun & efisiensi tampil bila filter = Semua PPK dan semua paket.</div>';
  el('main').innerHTML=h;
  chart('kB',{type:'bar',data:{labels:BLN,datasets:[{label:'SP2D belanja',data:sp,backgroundColor:'#2E75B6'},{label:'Realisasi iEmon',data:re,backgroundColor:'#A9D18E'},
    {type:'line',label:'Rencana penarikan RKAKL',data:rk,borderColor:'#DC2626',backgroundColor:'#DC2626',pointRadius:3}]},
    options:{plugins:{legend:{position:'bottom'}},scales:{y:{ticks:{callback:function(v){return (v/1e9).toFixed(1)+' M';}}}}}});
};

/* ================================================================ PADAT KARYA */
V.padat=function(){
  var spH=padatSipakarHtml();
  var rows=M.padatKarya.filter(function(r){var p=M.paket.filter(function(x){return x.kode===r.paket;})[0];return p&&inPPK(p.ppk)&&(!PKT||r.paket===PKT);});
  var s_=function(f){return rows.reduce(function(s,r){return s+f(r);},0);};
  var h=pktTool(null,true)+spH+spKelengkapanHtml()+'<h3 style="margin:18px 0 8px;color:#16A34A">Data padat karya iEmon (pembanding)</h3><div class="grid g4">'+[['Upah realisasi',rp(s_(function(r){return r.upahReal;})),'target pd tgl update '+rp(s_(function(r){return r.upahTargetKini;}))],
    ['Fisik realisasi',rp(s_(function(r){return r.fisReal;})),'target '+rp(s_(function(r){return r.fisTarget;}))],
    ['Tenaga kerja',f2(s_(function(r){return r.tkReal;}),0),'target '+f2(s_(function(r){return r.tkTarget;}),0)],
    ['HOK',f2(s_(function(r){return r.hokReal;}),0),'target pd tgl update '+f2(s_(function(r){return r.hokTargetKini;}),0)+' · setahun '+f2(s_(function(r){return r.hokTarget;}),0)]].map(function(t){
      return '<div class="card kpi" style="border-left-color:#16A34A"><div class="t" style="color:#16A34A">'+t[0]+'</div><div class="n" style="font-size:20px">'+t[1]+'</div><div class="s">'+t[2]+'</div></div>';}).join('')+'</div>';
  h+='<div class="card" style="margin-top:12px"><h3>Kurva upah padat karya (kumulatif, Rp)</h3><div style="height:260px"><canvas id="pkC"></canvas></div></div>';
  h+='<div class="card" style="margin-top:12px"><h3>Rincian per komponen</h3><div class="tbl"><table><tr><th>Paket</th><th>Komponen</th><th class="r">Upah real</th><th class="r">Target pd tgl update</th><th class="r">%</th><th class="r">TK</th><th class="r">HOK / target pd tgl update</th><th class="r">%</th><th>Update</th></tr>'+
    rows.map(function(r){var pct=r.upahTargetKini?r.upahReal/r.upahTargetKini*100:null,hk=r.hokTargetKini?r.hokReal/r.hokTargetKini*100:null;return '<tr><td><b>'+r.paket+'</b></td><td>'+esc(r.komp)+'</td><td class="r">'+f2(r.upahReal,0)+'</td><td class="r">'+f2(r.upahTargetKini,0)+'</td><td class="r '+(pct!==null&&pct<90?'neg':'')+'">'+f2(pct)+'</td><td class="r">'+f2(r.tkReal,0)+' / '+f2(r.tkTarget,0)+'</td><td class="r">'+f2(r.hokReal,0)+' / '+f2(r.hokTargetKini,0)+'</td><td class="r '+(hk!==null&&hk<90?'neg':'')+'">'+f2(hk)+'</td><td class="'+(r.hari>hariPk()?'neg':'')+'">'+tg(r.tglUpdate)+'<br><span class="note">'+r.hari+' hari</span></td></tr>';}).join('')+'</table></div></div>';
  el('main').innerHTML=h;
  var ur=BLN.map(function(_,i){return i+1<=M.blnData?s_(function(r){return r.kurva.upahReal[i];}):null;}),ut=BLN.map(function(_,i){return s_(function(r){return r.kurva.upahTarget[i];});});
  spGambar();spGambarSatker();spGambarHok();
  chart('pkC',{type:'bar',data:{labels:BLN,datasets:[{label:'Realisasi upah',data:ur,backgroundColor:'#16A34A'},{type:'line',label:'Target upah',data:ut,borderColor:'#DC2626',pointRadius:3}]},
    options:{plugins:{legend:{position:'bottom'}},scales:{y:{ticks:{callback:function(v){return (v/1e9).toFixed(1)+' M';}}}}}});
};

/* ================================================================ PETA (v3.4) */
var PETA=null,PETA_CB=[],PL=null;
var KJ=['#00703C','#16A34A','#E8A317','#D97706','#DC2626','#7B0000'],KJN=['Sangat baik','Baik','Sedang','Rusak ringan','Rusak berat','Kritis'];
var PPKC={'PPK 2.1':'#1F77B4','PPK 2.2':'#9467BD','PPK 2.3':'#17BECF','PPK 2.4':'#E377C2','PPK 2.5':'#8C564B'};
var ASTC={ok:'#00B050',segera:'#D97706',habis:'#DC2626',na:'#64748B'},ASTN={ok:'Sertifikat berlaku',segera:'Berakhir ≤ 90 hari',habis:'Sertifikat kedaluwarsa',na:'Tanggal sertifikat tidak ada'};
var ELB={BA:'Bangunan atas',LNT:'Lantai',BB:'Bangunan bawah',DAS:'Daerah aliran sungai',OP:'Oprit',UT:'UT',GR:'GR',LB:'LB'};
function plBaca(){if(PL)return PL;PL={paket:1,ruas:1,ijd:1,jbt:1,box:0,sta:1,amp:1,bp:0,quarry:1,kon:0,pen:0,lsr:0,posko:0,ujbt:0,pos:0,rwn:0,lbg:0,per:'',mode:'w2'};try{var s=JSON.parse(localStorage.getItem('emon_peta43')||'null');if(s)for(var k in s)PL[k]=s[k];}catch(e){}return PL;}
function plSimpan(){try{localStorage.setItem('emon_peta43',JSON.stringify(PL));}catch(e){}}
function muatPeta(cb){
  if(PETA){cb(PETA);return;}
  PETA_CB.push(cb);if(PETA_CB.length>1)return;
  var ok=function(s){try{PETA=typeof s==='string'?JSON.parse(s):s;}catch(e){PETA={kosong:1,err:'Data peta rusak: '+e.message};}var c=PETA_CB;PETA_CB=[];c.forEach(function(f){try{f(PETA);}catch(e){console.error(e);}});};
  if(GS)google.script.run.withSuccessHandler(ok).withFailureHandler(function(e){ok({kosong:1,err:String(e.message||e)});}).getPeta(CRED());
  else fetch('peta.json').then(function(r){if(!r.ok)throw new Error('peta.json tidak ada');return r.text();}).then(ok).catch(function(e){ok({kosong:1,err:'(mode uji) '+e.message});});
}
/* encoded polyline → [[lat,lon],...] */
function dekode(s){var i=0,la=0,lo=0,o=[];while(i<s.length){var b,sh=0,r=0;do{b=s.charCodeAt(i++)-63;r|=(b&31)<<sh;sh+=5;}while(b>=32);la+=(r&1)?~(r>>1):(r>>1);sh=0;r=0;do{b=s.charCodeAt(i++)-63;r|=(b&31)<<sh;sh+=5;}while(b>=32);lo+=(r&1)?~(r>>1):(r>>1);o.push([la/1e5,lo/1e5]);}return o;}
function garisRuas(r){if(!r._d)r._d=r.g.map(dekode);return r._d;}
function kmJ(a,b){var R=6371,t=Math.PI/180,dLa=(b[0]-a[0])*t,dLo=(b[1]-a[1])*t,h=Math.sin(dLa/2)*Math.sin(dLa/2)+Math.cos(a[0]*t)*Math.cos(b[0]*t)*Math.sin(dLo/2)*Math.sin(dLo/2);return 2*R*Math.asin(Math.min(1,Math.sqrt(h)));}
function ppkCocok(ppkRuas){return PPK==='Semua PPK'||ppkPendek(PPK)===ppkRuas;}
function tileOSM(m){L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(m);}
function staTeks(hm){var m=hm*100;return Math.floor(m/1000)+'+'+('00'+(m%1000)).slice(-3);}
function ikon(huruf,warna,bentuk){var r=bentuk==='seg'?'clip-path:polygon(50% 0,100% 100%,0 100%);border-radius:0':bentuk==='kotak'?'border-radius:3px':'border-radius:50%';
  return L.divIcon({className:'',iconSize:[20,20],iconAnchor:[10,10],popupAnchor:[0,-8],html:'<div style="width:20px;height:20px;'+r+';background:'+warna+';color:#fff;font:bold 11px Arial;display:flex;align-items:center;justify-content:center;border:'+(bentuk==='seg'?'0':'2px solid #fff')+';box-shadow:0 0 2px rgba(0,0,0,.6)">'+huruf+'</div>'});}
function paketDariRuas(id){if(!PETA||!PETA.paket)return [];return Object.keys(PETA.paket).filter(function(k){var x=PETA.paket[k];return x.ruas&&x.ruas.indexOf(id)>=0;});}
function lnkPaket(L2){return L2.map(function(k){var p=M.paket.filter(function(x){return x.kode===k;})[0];return '<a href="javascript:kartu(\''+k+'\')">'+k+'</a>'+(p?' '+esc(p.nama.slice(0,40)):'');}).join('<br>');}
function popRuas(r){var pk=paketDariRuas(r.id);
  return '<b>'+esc(r.nama)+'</b><br>Link ID '+r.id+' · '+esc(r.ppk||'–')+(r.kab?' · '+esc(r.kab):'')+
  '<br>Panjang SK '+f2(r.sk)+' km · survei '+f2(r.sv)+' km · garis '+f2(r.km)+' km'+(r.rni?'<br>RNI '+f2(r.rni)+' km'+(r.lebar?' · lebar perkerasan ±'+f2(r.lebar,1)+' m':'')+(r.thSurvei?' · survei terakhir '+r.thSurvei:''):'')+
  (r.awal?'<br><span class="note">'+esc(r.awal)+' → '+esc(r.akhir)+'</span>':'')+(pk.length?'<br><b>Paket:</b><br>'+lnkPaket(pk):'')+(r.w2?'<br><a href="javascript:bukaStrip(\''+r.id+'\',1)">strip map ruas ini ›</a> · <a href="javascript:riwayatRuas(\''+r.id+'\')">riwayat 2022–2025 ›</a> · <a href="javascript:KS.cak=\''+r.ppk+'\';go(\'kemantapan\')">kemantapan ›</a>':'');}
function popJbt(j){var c=j.k==null?'#94A3B8':KJ[j.k];
  var pk=PETA&&PETA.paket?Object.keys(PETA.paket).filter(function(k){return PETA.paket[k].jbt===j.id;}):[];
  return '<b>'+esc(j.n)+'</b> <span class="note">'+(j.box?'(box/deker)':'')+'</span><br>ID '+j.id+' · No '+esc(j.no)+'<br>Ruas '+j.r+(j.ppk?' · '+j.ppk:'')+
  '<br>Kondisi: <b style="color:'+c+'">'+(j.k==null?'Tidak ada data':j.k+' – '+KJN[j.k])+'</b>'+
  '<br>Inspeksi terakhir: '+(j.ins?tg(j.ins):'<i>Tidak ada data</i>')+
  '<br>Panjang '+f2(j.p,1)+' m · '+(j.bt||'–')+' bentang · lebar '+f2(j.lb,1)+' m<br>Tipe bangunan atas '+esc(j.ba||'–')+' · dibangun '+esc(j.th||'–')+(j.aadt?' · AADT '+f2(j.aadt,0):'')+
  '<table style="margin-top:4px;font-size:12px">'+['BA','LNT','BB','DAS','OP','UT','GR','LB'].map(function(k,i){var v=j.el?j.el[i]:null;return '<tr><td>'+k+'</td><td>'+ELB[k]+'</td><td class="r"><b style="color:'+(v==null?'#999':KJ[Math.min(5,v)])+'">'+(v==null?'–':v)+'</b></td></tr>';}).join('')+'</table>'+
  (j.ks?'<span class="note">Koordinat dari KMZ STA (koordinat BMS kosong/menyimpang)</span>':'')+(pk.length?'<br><b>Paket:</b> '+lnkPaket(pk):'')+arahLink(j.lat,j.lon);}
function popMat(a,jenis){var at=a.atr||{};
  var stHtml='';
  if(jenis==='amp'||jenis==='bp'){
    if(a.exp){var habis=a.st==='habis'||(a.exp<ymdLokal(new Date()));stHtml='<br><b style="color:'+(habis?'#DC2626':'#16A34A')+'">'+(habis?'Sertifikat kedaluwarsa ':'Sertifikat berlaku s.d. ')+tg(a.exp)+'</b>';}
    else if(a.st&&ASTN[a.st])stHtml='<br><b style="color:'+(ASTC[a.st]||'#475569')+'">'+ASTN[a.st]+'</b>';
  }
  return '<b>'+esc(a.nama)+'</b><br><span class="note">'+(jenis==='amp'?'AMP':jenis==='bp'?'Batching plant':'Quarry')+(a.lapisan?' · lapisan '+esc(a.lapisan):'')+'</span>'+stHtml+
  '<table style="margin-top:4px;font-size:12px">'+Object.keys(at).filter(function(k){return k!=='Tanggal Expired'&&at[k]!==''&&at[k]!=null;}).map(function(k){return '<tr><td style="color:#666;padding-right:8px">'+esc(k)+'</td><td>'+esc(at[k])+'</td></tr>';}).join('')+'</table>'+
  '<a target="_blank" href="https://www.google.com/maps?q='+a.lat+','+a.lon+'">buka di Google Maps</a>'+arahLink(a.lat,a.lon);}
function statusPaket(p){var k=M.kontrak.filter(function(x){return x.kode===p.kode;})[0],st=k?k.status:(p.fis>=99.995?'Selesai':'Swakelola');
  var c=st==='KRITIS'?'#DC2626':st==='Terlambat'?'#E8A317':st.indexOf('Selesai')===0?'#00B050':st==='Belum Kontrak'?'#64748B':k?'#2E75B6':'#6D28D9';return {st:st,c:c};}
function garisPaket(kd){var x=PETA&&PETA.paket&&PETA.paket[kd],o=[];if(!x)return o;
  if(x.ruas)PETA.ruas.forEach(function(r){if(x.ruas.indexOf(r.id)>=0)o=o.concat(garisRuas(r));});
  if(x.ijd)PETA.ijd.forEach(function(s){if(x.ijd.indexOf(s.nama)>=0)o=o.concat(s.g.map(dekode));});
  return o;}

V.peta=function(){
  plBaca();
  var cb=function(k,lbl,warna){return '<label class="plc"><input type="checkbox" '+(PL[k]?'checked':'')+' onchange="PL.'+k+'=this.checked?1:0;plSimpan();gambarPeta()">'+(warna?'<i style="background:'+warna+'"></i>':'')+lbl+'</label>';};
  el('main').innerHTML='<div class="card"><h3>Peta PJN Wilayah II NTT</h3>'+
    '<div class="plbar"><span class="seg"><a class="'+(PL.mode==='w2'?'on':'')+'" onclick="PL.mode=\'w2\';plSimpan();V.peta()">PJN II saja</a><a class="'+(PL.mode==='ntt'?'on':'')+'" onclick="PL.mode=\'ntt\';plSimpan();V.peta()">Seluruh NTT</a></span>'+
    cb('paket','Paket')+cb('ruas','Ruas jalan')+cb('ijd','IJD')+cb('jbt','Jembatan')+cb('box','Box/deker')+cb('sta','Label STA')+cb('amp','AMP')+cb('bp','Batching plant')+cb('quarry','Quarry')+cb('kon','Kondisi jalan (IRI)')+'<select id="plPer" onchange="PL.per=this.value;plSimpan();lapisKondisiPeta()" style="font-size:12px"></select>'+cb('pen','Penanganan (Road Program)')+cb('lsr','Titik longsoran')+cb('posko','Posko DRU (KMZ)')+cb('ujbt','Usulan jembatan')+cb('pos','Posko Nataru/Lebaran')+cb('rwn','Rawan bencana')+cb('lbg','Lubang')+'</div>'+
    '<div id="map"><div class="load"><div class="spin"></div>Memuat data peta…</div></div><div id="plLeg" class="note" style="margin-top:6px"></div></div>';
  if(typeof L==='undefined'){el('map').innerHTML='<div class="note">Peta tidak dapat dimuat (perlu koneksi internet).</div>';return;}
  muatPeta(function(){if(VIEW!=='peta'||!el('map'))return;if(window._MAP){try{window._MAP.remove();}catch(e){}window._MAP=null;}el('map').innerHTML='';
    tinggiPetaUtama();var map=L.map('map',{preferCanvas:true}).setView([-9.3,124.6],8);tileOSM(map);window._MAP=map;window._LG={};tombolLayarPenuh(map,el('map').closest('.card'));
    var zl=map.getZoom();map.on('moveend',function(){if(PL.sta)gambarSta();});map.on('zoomend',function(){var z=map.getZoom();if((z<10)!==(zl<10)||(z<12)!==(zl<12))gambarJbt();zl=z;});
    gambarPeta();
    var b=[];M.paket.forEach(function(p){if(p.lintang&&p.bujur&&inPPK(p.ppk))b.push([p.lintang,p.bujur]);});
    if(PL.mode==='w2'&&PETA.ruas)PETA.ruas.forEach(function(r){if(r.w2&&ppkCocok(r.ppk))garisRuas(r).forEach(function(l){b.push(l[0],l[l.length-1]);});});
    if(b.length)map.fitBounds(b,{padding:[20,20]});
  });
};
function lapis(nama){var m=window._MAP;if(window._LG[nama])m.removeLayer(window._LG[nama]);window._LG[nama]=L.layerGroup().addTo(m);return window._LG[nama];}
function gambarSta(){var m=window._MAP;if(!m)return;var g=lapis('sta');if(!PL.sta||!PETA.sta)return;
  var meta={},w2=PL.mode==='w2',src=PETA.sta;PETA.ruas.forEach(function(r){meta[r.id]=r;});
  if(!w2&&window.KON&&!KON.kosong&&KON.sta){src={};Object.keys(KON.sta).forEach(function(id){src[id]=KON.sta[id];});Object.keys(PETA.sta).forEach(function(id){src[id]=PETA.sta[id];});}
  labelSta(m,g,src,function(id){var r=meta[id];return w2?(!r||(r.w2&&ppkCocok(r.ppk))):true;});}
/* mode PJN II: AMP/BP/quarry dalam radius 30 km dari ruas PJN II */
function dekatW2(a){if(a._w2!==undefined)return a._w2;if(!PETA._smp){PETA._smp=[];PETA.ruas.forEach(function(r){if(r.w2)garisRuas(r).forEach(function(l){for(var i=0;i<l.length;i+=8)PETA._smp.push(l[i]);});});}
  var p=[a.lat,a.lon];a._w2=a.w2===true||PETA._smp.some(function(q){return Math.abs(q[0]-p[0])<0.3&&Math.abs(q[1]-p[1])<0.3&&kmJ(p,q)<=30;});return a._w2;}
function gambarJbt(){var m=window._MAP;if(!m||!PETA)return;var gJ=lapis('jbt'),w2=PL.mode==='w2',z=m.getZoom(),f=z<10?0.55:z<12?0.8:1;
  if((PL.jbt||PL.box)&&PETA.jbt)PETA.jbt.forEach(function(j){if(j.box?!PL.box:!PL.jbt)return;if(j.w2?!ppkCocok(j.ppk):w2)return;
    L.circleMarker([j.lat,j.lon],{radius:(j.box?4:(j.k>=4?8:5.5))*(j.k>=4?Math.max(f,.8):f),color:j.k>=4?'#000':'#fff',weight:j.k>=4?1.5:1,fillColor:j.k==null?'#94A3B8':KJ[j.k],fillOpacity:1}).addTo(gJ).bindPopup(popJbt(j),{maxWidth:320});});}
function gambarPeta(){
  var m=window._MAP;if(!m||!PETA)return;
  if(PETA.kosong){el('plLeg').innerHTML='<div class="msg err">'+esc(PETA.err||'Data peta belum ada.')+'</div>';}
  var w2=PL.mode==='w2';
  var gR=lapis('ruas');
  if(PL.ruas&&PETA.ruas)PETA.ruas.forEach(function(r){if(r.w2?!ppkCocok(r.ppk):w2)return;
    L.polyline(garisRuas(r),{color:r.w2?(PPKC[r.ppk]||'#1F77B4'):'#9E9E9E',weight:r.w2?5:2.5,opacity:r.w2?.85:.7}).addTo(gR).bindPopup(popRuas(r));});
  var gI=lapis('ijd');
  if(PL.ijd&&PETA.ijd)PETA.ijd.forEach(function(s){var pk=Object.keys(PETA.paket||{}).filter(function(k){return (PETA.paket[k].ijd||[]).indexOf(s.nama)>=0;});
    L.polyline(s.g.map(dekode),{color:'#FF6F00',weight:5,dashArray:'8 5'}).addTo(gI).bindPopup('<b>IJD: '+esc(s.nama)+'</b><br>'+f2(s.km)+' km'+(s.kab?' · '+esc(s.kab):'')+(pk.length?'<br><b>Paket:</b> '+lnkPaket(pk):''));});
  gambarJbt();
  var gL=lapis('lsr');
  if(PL.lsr&&PETA.lsr&&!LSI)muatLsi(function(){if(window._MAP)gambarPeta();});
  if(PL.lsr&&PETA.lsr)lsrGab().forEach(function(t){if(!ppkCocok(t.ppk))return;L.marker([t.lat,t.lon],{icon:ikonLsr(t,20)}).addTo(gL).bindPopup(popLsr(t),{maxWidth:320});});
  if(PL.posko&&PETA.posko)PETA.posko.forEach(function(x){if(!ppkCocok(x.ppk))return;L.marker([x.lat,x.lon],{icon:L.divIcon({className:'mik',iconSize:[21,21],iconAnchor:[10,10],html:svgIkon('posko','#1F3864',21)})}).addTo(gL).bindPopup('<b>'+esc(x.n)+'</b><br>'+esc(x.ppk||'')+(x.ket?'<br>'+esc(x.ket):''));});
  if(PL.ujbt&&PETA.usulJbt)PETA.usulJbt.forEach(function(x){L.marker([x.lat,x.lon],{icon:L.divIcon({className:'mik',iconSize:[21,21],iconAnchor:[10,10],html:svgIkon('ujbt','#6A1B9A',21)})}).addTo(gL).bindPopup('<b>Usulan jembatan</b><br>'+esc(x.n));});
  var gP=lapis('psk');
  if((PL.pos||PL.rwn||PL.lbg)&&!PSK)muatPosko(function(){if(window._MAP)gambarPeta();});
  if((PL.pos||PL.rwn||PL.lbg)&&PSK&&PSK.periode.length){var perT=PSK.periode[PSK.periode.length-1];
    if(PL.rwn||PL.lbg)pskTitik(perT).forEach(function(t){if(!ppkCocok(t.ppk))return;if(t.jenis==='lubang'?!PL.lbg:!PL.rwn)return;L.marker([t.lat,t.lon],{icon:ikonPsk(t.jenis,t.jenis==='lubang'?16:22,t.status)}).addTo(gP).bindPopup(popTitikP(t),{maxWidth:300});});
    if(PL.pos)pskL(perT).forEach(function(p){if(!ppkCocok(p.ppk))return;var mk=L.marker([+p.lintang,+p.bujur],{icon:ikonPsk('posko',28),zIndexOffset:500}).addTo(gP).bindPopup(popPosko(p),{maxWidth:Math.min(330,innerWidth-145),minWidth:Math.min(260,innerWidth-150),autoPanPadding:[45,20]});mk.on('popupopen',function(){muatFotoPopup(p);});});}
  var gM=lapis('mat');
  ['amp','bp','quarry'].forEach(function(j){if(!PL[j]||!PETA[j])return;
    PETA[j].forEach(function(a){if(w2&&!dekatW2(a))return;
      L.marker([a.lat,a.lon],{icon:ikonMat(j,warnaMat(j,a))}).addTo(gM).bindPopup(popMat(a,j),{maxWidth:320});});});
  var gP=lapis('paket');
  if(PL.paket)M.paket.filter(function(p){return p.lintang&&p.bujur&&inPPK(p.ppk);}).forEach(function(p){var s=statusPaket(p);
    var mk=L.circleMarker([p.lintang,p.bujur],{radius:10,color:'#fff',weight:2.5,fillColor:s.c,fillOpacity:.95}).addTo(gP)
      .bindPopup('<b>'+p.kode+'</b> '+esc(p.nama)+'<br>'+esc(s.st)+' · fisik '+f2(p.fis)+'% · keu '+f2(p.keu)+'%<br><a href="javascript:kartu(\''+p.kode+'\')">buka kartu paket</a>'+arahLink(p.lintang,p.bujur));
    mk.on('popupopen',function(){var h=lapis('sorot');garisPaket(p.kode).forEach(function(l){L.polyline(l,{color:'#FFEB3B',weight:9,opacity:.75}).addTo(h);});h.eachLayer(function(x){x.bringToBack&&x.bringToBack();});});
    mk.on('popupclose',function(){lapis('sorot');});});
  gambarSta();
  lapisKondisiPeta();
  muatKondisi(function(){var s=el('plPer');if(!s||KON.kosong)return;s.innerHTML=KON.periode.map(function(p){return '<option '+(p===(PL.per||KON.periode[KON.periode.length-1])?'selected':'')+'>'+p+'</option>';}).join('');});
  var lg='';
  if(PL.paket)lg+=lgS('Paket (status)')+Object.keys(STC).map(function(k){return lgI(STC[k],k,'bulat');}).join('');
  if(PL.ruas)lg+=lgS('Ruas jalan')+Object.keys(PPKC).map(function(k){return lgI(PPKC[k],k,'garis');}).join('')+(w2?'':lgI('#9E9E9E','ruas wilayah lain','garis'));
  if(PL.ijd)lg+=lgI('#FF6F00','IJD','garis');
  if(PL.kon)lg+=lgS('Kondisi jalan (IRI)')+KLS.map(function(c){return lgI(KJL[c],KJLN[c],'garis');}).join('');
  if(PL.pen)lg+=lgS('Penanganan')+Object.keys(PROGC).map(function(c){return lgI(PROGC[c],c,'garis');}).join('');
  if(PL.jbt||PL.box)lg+=lgS('Jembatan (BMS)')+KJN.map(function(n,i){return lgI(KJ[i],i+' '+n,'bulat');}).join('')+lgI('#94A3B8','tidak ada data','bulat');
  if(PL.amp)lg+=lgS('AMP (sertifikat)')+Object.keys(ASTC).map(function(k){return lgIk(svgIkon('amp',ASTC[k],20),ASTN[k]);}).join('');
  if(PL.bp)lg+=lgIk(svgIkon('bp','#1F3864',20),'Batching plant');
  if(PL.quarry)lg+=lgIk(svgIkon('quarry','#795548',20),'Quarry');
  if(PL.lsr)lg+=lgS('Titik longsoran')+LSR_ST.map(function(s){return lgIk(svgIkon('longsor',LSR_C[s],20),LSR_N[s]);}).join('');
  if(PL.posko)lg+=lgIk(svgIkon('posko','#1F3864',20),'Posko DRU (KMZ)');
  if(PL.pos)lg+=lgIk(svgIkon('rumah',PJ_C.posko,20),'Posko '+(PSK&&PSK.periode.length?PSK.periode[PSK.periode.length-1]:''));
  if(PL.rwn)lg+=lgIk(svgIkon('longsor',PJ_C.longsor,20),'Rawan longsor')+lgIk(svgIkon('banjir',PJ_C.banjir,20),'Rawan banjir')+lgIk(svgIkon('abrasi',PJ_C.abrasi,20),'Rawan abrasi');
  if(PL.lbg)lg+=lgIk(svgIkon('lubang',PJ_C.lubang,18),'Lubang belum')+lgIk(svgIkon('lubang','#00B050',18),'Lubang tuntas');
  if(PL.ujbt)lg+=lgIk(svgIkon('ujbt','#6A1B9A',20),'Usulan jembatan');
  if(PL.sta)lg+=lgS('Label STA')+'<div class="note">zoom 13–14: tiap km · 15: tiap 500 m · ≥ 16: tiap 100 m</div>';
  legendaPeta(m,lg||'<div class="note">Tidak ada lapisan aktif.</div>');
  var leg='';
  if(!PETA.kosong)leg+='<div>'+(PETA.jbt?PETA.jbt.filter(function(j){return j.w2;}).length+' jembatan PJN II · ':'')+(PETA.amp?PETA.amp.filter(function(a){return !w2||dekatW2(a);}).length+' AMP · ':'')+(PETA.quarry?PETA.quarry.filter(function(a){return !w2||dekatW2(a);}).length+' quarry'+(w2?' (≤ 30 km dari ruas PJN II)':'')+' · ':'')+'<b>Lapisan paket (iEmon):</b> '+tg(M&&M.tglData)+' · <b>Aset peta/KMZ diproses:</b> '+esc(String(PETA.dibuat||'').replace('T',' '))+' WITA · klik titik paket untuk menyorot ruasnya</div>';
  el('plLeg').innerHTML=leg;
}

/* peta mini di kartu paket + AMP/quarry terdekat */
function petaKartu(p){
  if(typeof L==='undefined'||!el('kMap'))return;
  muatPeta(function(){
    if(!el('kMap'))return;
    var g=garisPaket(p.kode),x=PETA.paket&&PETA.paket[p.kode],titik=[];
    var pt=x&&x.pt?x.pt:(p.lintang&&p.bujur?[p.lintang,p.bujur]:null);
    if(!g.length&&!pt){el('kMap').outerHTML='<div class="note">Lokasi paket belum ada (sheet PAKET_RUAS / REF_PAKET).</div>';return;}
    if(window._KMP){try{window._KMP.remove();}catch(e){}window._KMP=null;}el('kMap').innerHTML='';var mp=L.map('kMap',{scrollWheelZoom:true,preferCanvas:true});tileOSM(mp);   /* v4.20: zoom roda mouse aktif; v4.22: tileOSM kembali dipanggil (sempat tertelan komentar) */window._KMP=mp;window._KMPS=null;
    CHK.push({destroy:function(){mp.remove();}});
    var s=statusPaket(p),b=[];
    g.forEach(function(l){L.polyline(l,{color:'#fff',weight:11,opacity:.9}).addTo(mp);L.polyline(l,{color:s.c,weight:7,opacity:.95}).addTo(mp);b=b.concat(l);});
    var gZ=xeZoomGrp(mp,13);   /* v4.29: jembatan & titik referensi baru tampil saat peta di-zoom (≥ 13) supaya garis ruas tidak tertutup */
    var AB=x8PenandaRuas(mp,x);try{x4PenandaPeta(mp,x);}catch(e){}   /* v4.23 */tombolLayarPenuh(mp,el('kMap').closest('.card'));   // v4.18: A/B ujung rangkaian + titik sambungan, layar penuh
    g.forEach(function(l){l.forEach(function(q,i){if(i%3===0||i===l.length-1)titik.push(q);});});
    if(pt){titik.push(pt);if(!g.length)b.push(pt);}
    if(x&&x.ruas&&PETA.jbt)PETA.jbt.forEach(function(j){if(x.ruas.indexOf(j.r)<0||j.box)return;L.circleMarker([j.lat,j.lon],{radius:j.k>=4?4.5:3,color:j.k>=4?'#000':'#fff',weight:1,fillColor:j.k==null?'#94A3B8':KJ[j.k],fillOpacity:1}).addTo(gZ).bindPopup(popJbt(j),{maxWidth:300});});
    if(x&&x.jbt&&PETA.jbt){var jj=PETA.jbt.filter(function(j){return j.id===x.jbt;})[0];if(jj)L.circleMarker([jj.lat,jj.lon],{radius:9,color:'#fff',weight:2,fillColor:jj.k==null?'#94A3B8':KJ[jj.k],fillOpacity:1}).addTo(mp).bindPopup(popJbt(jj),{maxWidth:300}).openPopup();}
    else if(pt&&!g.length)L.marker(pt).addTo(mp).bindPopup('<b>'+p.kode+'</b> '+esc(p.nama));
    var dekat=function(arr){return (arr||[]).map(function(a){var d=Infinity,q=null;titik.forEach(function(t){var z=kmJ(t,[a.lat,a.lon]);if(z<d){d=z;q=t;}});return {a:a,d:d,q:q};}).sort(function(u,v){return u.d-v.d;});};
    var dA=dekat(PETA.amp).slice(0,2),dQ=dekat(PETA.quarry).slice(0,2),bb=b.slice();
    dA.forEach(function(o){L.marker([o.a.lat,o.a.lon],{icon:ikonMat('amp',ASTC[o.a.st||'na'])}).addTo(mp).bindPopup(popMat(o.a,'amp'),{maxWidth:300});if(o.q){L.polyline([o.q,[o.a.lat,o.a.lon]],{color:'#555',weight:1.5,dashArray:'4 4'}).addTo(mp);x0LabelJarak(mp,o.q,[o.a.lat,o.a.lon],o.d,'#404040');}bb.push([o.a.lat,o.a.lon]);});
    dQ.forEach(function(o){L.marker([o.a.lat,o.a.lon],{icon:ikonMat('quarry','#795548')}).addTo(mp).bindPopup(popMat(o.a,'quarry'),{maxWidth:300});if(o.q){L.polyline([o.q,[o.a.lat,o.a.lon]],{color:'#795548',weight:1.5,dashArray:'4 4'}).addTo(mp);x0LabelJarak(mp,o.q,[o.a.lat,o.a.lon],o.d,'#795548');}});
    if(!g.length&&b.length){if(dA[0])b.push([dA[0].a.lat,dA[0].a.lon]);if(dQ[0])b.push([dQ[0].a.lat,dQ[0].a.lon]);}
    if(b.length>1)mp.fitBounds(b,{padding:[44,44]});else if(b.length)mp.setView(b[0],13);   // v4.18: ruang untuk label A/B
    legendaPeta(mp,lgI(s.c,'Lokasi paket ('+esc(s.st)+')','garis')+lgS('Jembatan')+KJN.map(function(n,i){return lgI(KJ[i],i+' '+n,'bulat');}).join('')+lgIk(svgIkon('amp',ASTC.ok||'#00B050',20),'AMP terdekat')+lgIk(svgIkon('quarry','#795548',20),'Quarry terdekat')+(AB&&AB.length?'<div style="margin-top:3px"><span class="abm a sm">A</span> awal · <span class="abm b sm">B</span> akhir · <i class="x8dot"></i> sambungan ruas (klik untuk info)</div>':''),true);
    var ln=function(o,j){return '<div>'+(j==='amp'?'<b style="color:'+ASTC[o.a.st||'na']+'">■</b> AMP ':'<b style="color:#795548">▲</b> Quarry ')+'<a href="javascript:void(0)" onclick="this.nextSibling.style.display=this.nextSibling.style.display?\'\':\'none\'">'+esc(o.a.nama)+'</a><span style="display:none"> – '+esc(o.a.lapisan)+'</span> · <b>'+f2(o.d,1)+' km</b>'+(j==='amp'&&o.a.exp?' · sertifikat s.d. '+tg(o.a.exp):'')+'</div>';};
    var info=(x&&x.km?'Panjang lokasi '+f2(x.km)+' km · ':'')+(pt?f2(pt[0],5)+', '+f2(pt[1],5)+' · <a target="_blank" href="https://www.google.com/maps?q='+pt[0]+','+pt[1]+'">Google Maps</a>':'');
    window._KAQ=(dA.length||dQ.length)?'<h3>📍 AMP &amp; quarry terdekat</h3><div class="note" style="margin-bottom:6px">'+p.kode+' – '+esc(p.nama)+' · jarak garis lurus dari lokasi paket</div>'+dA.map(function(o){return ln(o,'amp');}).join('')+dQ.map(function(o){return ln(o,'q');}).join(''):'';
    if(el('kMapI'))el('kMapI').innerHTML=info+(window._KAQ?(info?' · ':'')+'<a class="btn sm" style="padding:1px 8px" onclick="bukaKecil(window._KAQ)">📍 AMP &amp; quarry</a>':'');   // v4.18: satu baris
  });
}

/* kualitas data peta */
function kualitasPeta(){
  if(!el('qPeta'))return;
  muatPeta(function(P){if(!el('qPeta'))return;
    if(P.kosong){el('qPeta').innerHTML='<div class="msg err">'+esc(P.err||'Data peta belum diproses.')+'</div>';return;}
    var s=P.sumber||{},h='<div class="kv" style="grid-template-columns:200px 1fr">'+
      [['KMZ ruas',s.ruas],['KMZ IJD',s.ijd],['RNI / STA',s.rni],['Jembatan BMS',s.bms],['KMZ STA (cadangan jembatan)',s.staKmz],['AMP / BP / Quarry',s.material],['Diproses',String(P.dibuat||'').replace('T',' ')+(P.waktu?' ('+P.waktu+' dtk)':'')]].map(function(r){return '<div>'+r[0]+'</div><div>'+esc(r[1]||'–')+'</div>';}).join('')+'</div>';
    h+='<div class="note" style="margin:6px 0">'+P.ruas.length+' ruas NTT ('+P.ruas.filter(function(r){return r.w2;}).length+' PJN II) · '+Object.keys(P.sta||{}).reduce(function(a,k){return a+P.sta[k].s.length;},0)+' titik STA · '+P.jbt.filter(function(j){return j.w2;}).length+' jembatan PJN II ('+P.jbt.filter(function(j){return j.w2&&j.box;}).length+' box/deker) · '+P.ijd.length+' segmen IJD · '+P.amp.length+' AMP · '+P.bp.length+' batching plant · '+P.quarry.length+' quarry · '+Object.keys(P.paket||{}).length+' paket berlokasi</div>';
    var cek=P.qa.filter(function(q){return q.s==='cek';}),inf=P.qa.filter(function(q){return q.s!=='cek';});
    h+='<table>'+cek.concat(inf).map(function(q){return '<tr><td><span class="chip '+(q.s==='cek'?'c-warn':'c-mut')+'">'+(q.s==='cek'?'perlu dicek':'info')+'</span></td><td>'+esc(q.k)+'</td><td>'+esc(q.t)+'</td></tr>';}).join('')+'</table>';
    if(P.errTerakhir)h='<div class="msg err">Pembaruan peta terakhir gagal: '+esc(P.errTerakhir)+' – peta di bawah memakai data sebelumnya.</div>'+h;
    el('qPeta').innerHTML=h;});
}

/* render.js - draws strip-map pages in the browser, exactly from SM_LAYOUT (the template's master
 * page: sizes, styles, borders, merges, captions, legend shapes) plus one page's engine cells
 * ([row, col, value, colour]). Each page is a fixed-size box (1614 x 1335 px at 100 %) made of
 * absolutely positioned cells, an SVG border layer and the floating legend shapes, so it renders
 * the way Excel draws the sheet: hair/dashed lines, merged blocks, rotated STA labels, text that
 * spills into empty neighbours, accounting zeros shown as "-". */
(function (root) {
  'use strict';

  var FONT_STACK = "'Arial Narrow','Archivo Narrow','Roboto Condensed','Liberation Sans Narrow',Arial,sans-serif";
  var WIDTH = { hair: 1, dotted: 1, dashDot: 1, dashDotDot: 1, dashed: 1, thin: 1, mediumDashed: 2,
    mediumDashDot: 2, mediumDashDotDot: 2, slantDashDot: 2, medium: 2, double: 3, thick: 3 };
  var RANK = { hair: 1, dotted: 2, dashDotDot: 3, dashDot: 4, dashed: 5, thin: 6, mediumDashDotDot: 7,
    slantDashDot: 8, mediumDashDot: 9, mediumDashed: 10, medium: 11, double: 12, thick: 13 };
  var DASH = { hair: '1 1', dotted: '1 2', dashed: '3 2', dashDot: '4 2 1 2', dashDotDot: '4 2 1 2 1 2',
    mediumDashed: '7 3', mediumDashDot: '7 3 2 3', mediumDashDotDot: '7 3 2 3 2 3', slantDashDot: '7 2 2 2' };

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // ------------------------------------------------------------- number formats
  function generalNumber(v) {
    if (Number.isInteger(v)) return String(v);
    var s = String(parseFloat(v.toPrecision(10)));
    return s.indexOf('e') >= 0 ? v.toPrecision(6) : s;
  }
  function decimalsOf(pat) {
    var m = /0\.(0+)/.exec(pat);
    return m ? m[1].length : 0;
  }
  function grouped(v, dec) {
    return v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }

  /** -> {text, kind} ; kind: 'num' | 'text' | 'acct' | 'acctZero' | 'acctText' */
  function formatValue(v, fmt) {
    if (v === null || v === undefined || v === '') return null;
    var isNum = typeof v === 'number' && isFinite(v);
    if (!fmt || fmt === 'General') return { text: isNum ? generalNumber(v) : String(v), kind: isNum ? 'num' : 'text' };
    if (fmt === '@') return { text: isNum ? generalNumber(v) : String(v), kind: 'text' };
    if (fmt.indexOf('_(') === 0) {                               // accounting
      if (!isNum) return { text: String(v), kind: 'acctText' };
      var dec = decimalsOf(fmt.split(';')[0]);
      if (Math.abs(v) < Math.pow(10, -dec) / 2) return { text: '-', kind: 'acctZero', pad: fmt.indexOf('"-"??') >= 0 ? dec : 0 };
      var t = grouped(Math.abs(v), dec);
      return { text: v < 0 ? '(' + t + ')' : t, kind: 'acct' };
    }
    if (!isNum) return { text: String(v), kind: 'text' };
    var mSta = /^(0+)\\?\+(0+)$/.exec(fmt.replace(/"\+"/, '+'));
    if (mSta) {                                                  // 000+000  (STA)
      var digits = mSta[1].length + mSta[2].length;
      var s = String(Math.round(Math.abs(v)));
      while (s.length < digits) s = '0' + s;
      return { text: (v < 0 ? '-' : '') + s.slice(0, s.length - mSta[2].length) + '+' + s.slice(s.length - mSta[2].length), kind: 'num' };
    }
    if (/^#,##0(\.0+)?$/.test(fmt)) return { text: grouped(v, decimalsOf(fmt)), kind: 'num' };
    if (/^0(\.0+)?$/.test(fmt)) return { text: v.toFixed(decimalsOf(fmt)), kind: 'num' };
    return { text: generalNumber(v), kind: 'num' };              // dates etc: not used for numbers here
  }

  // ------------------------------------------------------------------ layout prep
  function prepare(L) {
    var X = [0], Y = [0], i;
    for (i = 0; i < L.cols; i++) X.push(X[i] + L.colPx[i]);
    for (i = 0; i < L.rows; i++) Y.push(Y[i] + L.rowPx[i]);
    var K = function (r, c) { return r * 100 + c; };
    var anchor = {}, covered = {};
    L.merges.forEach(function (m) {
      anchor[K(m[0], m[1])] = m;
      for (var r = m[0]; r <= m[2]; r++) for (var c = m[1]; c <= m[3]; c++) if (r !== m[0] || c !== m[1]) covered[K(r, c)] = K(m[0], m[1]);
    });
    var mergeOf = function (r, c) { var k = K(r, c); return anchor[k] ? k : (covered[k] || null); };
    var statics = {};
    L.statics.forEach(function (s) { statics[K(s[0], s[1])] = s[2]; });
    var dynamic = {};
    L.dynamic.forEach(function (d) { dynamic[K(d[0], d[1])] = true; });
    var style = function (r, c) { return L.styles[L.grid[(r - 1) * L.cols + (c - 1)]]; };

    // ---- borders: the same on every page, so drawn once as an SVG string
    var edge = function (a, b) {               // the stronger of two touching sides wins
      if (!a) return b || null;
      if (!b) return a;
      return (RANK[b[0]] || 0) > (RANK[a[0]] || 0) ? b : a;
    };
    var lines = [];
    var sameMerge = function (r1, c1, r2, c2) {
      var a = mergeOf(r1, c1), b = mergeOf(r2, c2);
      return a !== null && a === b;
    };
    var side = function (r, c, name) {
      if (r < 1 || c < 1 || r > L.rows || c > L.cols) return null;
      var b = style(r, c).border;
      return b && b[name] ? b[name] : null;
    };
    // horizontal edges: above row r (r = 1..rows+1)
    var r, c, run;
    for (r = 1; r <= L.rows + 1; r++) {
      run = null;
      for (c = 1; c <= L.cols + 1; c++) {
        var e = null;
        if (c <= L.cols && !(r > 1 && r <= L.rows && sameMerge(r - 1, c, r, c))) e = edge(side(r - 1, c, 'bottom'), side(r, c, 'top'));
        var key = e ? e[0] + '|' + e[1] : null;
        if (run && run.key !== key) { lines.push(['h', r, run.c0, c, run.e]); run = null; }
        if (key && !run) run = { key: key, c0: c, e: e };
      }
    }
    for (c = 1; c <= L.cols + 1; c++) {
      run = null;
      for (r = 1; r <= L.rows + 1; r++) {
        var ev = null;
        if (r <= L.rows && !(c > 1 && c <= L.cols && sameMerge(r, c - 1, r, c))) ev = edge(side(r, c - 1, 'right'), side(r, c, 'left'));
        var kv = ev ? ev[0] + '|' + ev[1] : null;
        if (run && run.key !== kv) { lines.push(['v', c, run.r0, r, run.e]); run = null; }
        if (kv && !run) run = { key: kv, r0: r, e: ev };
      }
    }
    var svg = [];
    lines.forEach(function (ln) {
      var st = ln[4][0], col = '#' + (ln[4][1] || '000000'), w = WIDTH[st] || 1;
      var off = (w % 2 === 1) ? 0.5 : 0;
      var x1, y1, x2, y2;
      if (ln[0] === 'h') { y1 = y2 = Math.min(Y[ln[1] - 1], Y[L.rows] - 1) + off; x1 = X[ln[2] - 1]; x2 = X[ln[3] - 1]; }
      else { x1 = x2 = Math.min(X[ln[1] - 1], X[L.cols] - 1) + off; y1 = Y[ln[2] - 1]; y2 = Y[ln[3] - 1]; }
      if (st === 'double') {
        var d = 1;
        var a1 = ln[0] === 'h' ? [x1, y1 - d, x2, y2 - d] : [x1 - d, y1, x2 - d, y2];
        var a2 = ln[0] === 'h' ? [x1, y1 + d, x2, y2 + d] : [x1 + d, y1, x2 + d, y2];
        [a1, a2].forEach(function (a) { svg.push('<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + a[2] + '" y2="' + a[3] + '" stroke="' + col + '" stroke-width="1"/>'); });
        return;
      }
      svg.push('<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + col + '" stroke-width="' + w + '"' +
        (DASH[st] ? ' stroke-dasharray="' + DASH[st] + '"' : '') + '/>');
    });
    var borderSvg = '<svg class="sm-borders" width="' + X[L.cols] + '" height="' + Y[L.rows] + '" shape-rendering="crispEdges">' + svg.join('') + '</svg>';

    // ---- floating legend shapes (also identical on every page)
    var shapes = (L.shapes || []).map(function (s) {
      var b = s.px, st = 'left:' + b[0] + 'px;top:' + b[1] + 'px;width:' + b[2] + 'px;height:' + b[3] + 'px';
      if (s.kind === 'arrow') {
        var w = b[2], h = b[3], head = Math.min(w, h) * 0.5;
        var pts = [[0.5, h * 0.25], [w - head, h * 0.25], [w - head, 0.5], [w - 0.5, h / 2], [w - head, h - 0.5], [w - head, h * 0.75], [0.5, h * 0.75]]
          .map(function (p) { return p[0].toFixed(2) + ',' + p[1].toFixed(2); }).join(' ');
        return '<svg class="sm-shape" style="' + st + '" viewBox="0 0 ' + w + ' ' + h + '"><polygon points="' + pts +
          '" fill="#' + s.fill + '" stroke="#000" stroke-width="1"/></svg>';
      }
      return '<div class="sm-shape" title="' + esc(s.name) + '" style="' + st + ';background:#' + s.fill + ';border:1px solid #000"></div>';
    }).join('');

    return { L: L, X: X, Y: Y, K: K, anchor: anchor, covered: covered, statics: statics, dynamic: dynamic,
      style: style, borderSvg: borderSvg, shapes: shapes, width: X[L.cols], height: Y[L.rows] };
  }

  // ------------------------------------------------------------------ one page
  function pageHtml(P, cells) {
    var L = P.L, K = P.K, X = P.X, Y = P.Y;
    var eng = {};
    (cells || []).forEach(function (x) { eng[K(x[0], x[1])] = x; });
    var valueAt = function (r, c) {
      var k = K(r, c);
      if (P.dynamic[k]) { var e = eng[k]; return e ? e[2] : null; }
      return P.statics[k] === undefined ? null : P.statics[k];
    };
    var isEmpty = function (r, c) {
      var k = K(r, c);
      if (P.anchor[k] || P.covered[k]) return false;
      var v = valueAt(r, c);
      return v === null || v === undefined || v === '';
    };

    var fills = [], texts = [];
    for (var r = 1; r <= L.rows; r++) {
      for (var c = 1; c <= L.cols; c++) {
        var k = K(r, c);
        if (P.covered[k]) continue;
        var m = P.anchor[k], r2 = m ? m[2] : r, c2 = m ? m[3] : c;
        var st = P.style(r, c), dyn = P.dynamic[k], e = eng[k];
        var bg = dyn ? (e && e[3] ? e[3] : null) : (st.fill || null);
        var x = X[c - 1], y = Y[r - 1], w = X[c2] - x, h = Y[r2] - y;
        if (bg) fills.push('<div class="sm-f" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;background:#' + bg + '"></div>');

        var v = valueAt(r, c);
        var f = formatValue(v, st.numFmt);
        if (!f) continue;
        var al = st.align || {}, font = st.font || {};
        var fc = dyn ? (e && e[3] ? e[3] : (font.color || null)) : (font.color || null);
        var hAl = al.h || (f.kind === 'num' ? 'right' : 'left');
        if (f.kind === 'acct' || f.kind === 'acctZero') hAl = 'right';
        if (f.kind === 'acctText') hAl = 'left';
        var tx = x, tw = w;
        // text spills over empty neighbours, as in Excel (not numbers, not wrapped / rotated / merged)
        if (!m && !al.wrap && !al.rot && (f.kind === 'text' || f.kind === 'acctText')) {
          var cc;
          if (hAl === 'left' || hAl === 'general') {
            for (cc = c + 1; cc <= L.cols && isEmpty(r, cc); cc++) tw += L.colPx[cc - 1];
          } else if (hAl === 'right') {
            for (cc = c - 1; cc >= 1 && isEmpty(r, cc); cc--) { tx -= L.colPx[cc - 1]; tw += L.colPx[cc - 1]; }
          } else if (hAl === 'center') {
            for (var n = 1; c - n >= 1 && c + n <= L.cols && isEmpty(r, c - n) && isEmpty(r, c + n); n++) {
              tx -= L.colPx[c - n - 1]; tw += L.colPx[c - n - 1] + L.colPx[c + n - 1];
            }
          } else if (hAl === 'centerContinuous') {
            for (cc = c + 1; cc <= L.cols && isEmpty(r, cc) && ((P.style(r, cc).align || {}).h === 'centerContinuous'); cc++) tw += L.colPx[cc - 1];
          }
        }
        var just = { left: 'flex-start', right: 'flex-end', center: 'center', centerContinuous: 'center', justify: 'flex-start', fill: 'flex-start', distributed: 'center' }[hAl] || 'flex-start';
        var vAl = { top: 'flex-start', center: 'center', bottom: 'flex-end', justify: 'center', distributed: 'center' }[al.v || 'bottom'] || 'flex-end';
        var css = 'left:' + tx + 'px;top:' + y + 'px;width:' + tw + 'px;height:' + h + 'px;justify-content:' + just + ';align-items:' + vAl +
          ';font-size:' + (font.size || 11) + 'pt' + (font.bold ? ';font-weight:700' : '') + (font.italic ? ';font-style:italic' : '') +
          (font.underline ? ';text-decoration:underline' : '') + (fc ? ';color:#' + fc : '');
        var pad = '';
        if (f.kind === 'acct') pad = 'padding-right:0.45em;';
        else if (f.kind === 'acctZero') pad = 'padding-right:' + (0.45 + 0.55 * (f.pad || 0)).toFixed(2) + 'em;';
        else if (f.kind === 'acctText') pad = 'padding-left:0.45em;';
        else if (al.indent) pad = (hAl === 'right' ? 'padding-right:' : 'padding-left:') + (al.indent * 9 + 2) + 'px;';
        var cls = 'sm-t' + (al.wrap ? ' sm-wrap' : '') + (al.rot ? ' sm-rot' : '');
        var ta = al.wrap ? ';text-align:' + ({ right: 'right', center: 'center', centerContinuous: 'center' }[hAl] || 'left') : '';
        texts.push('<div class="' + cls + '" style="' + css + ta + '"><span style="' + pad + '">' + esc(f.text) + '</span></div>');
      }
    }
    return '<div class="sm-page" style="width:' + P.width + 'px;height:' + P.height + 'px">' + fills.join('') +
      texts.join('') + P.borderSvg + P.shapes + '</div>';
  }

  var CSS = [
    '.sm-page{position:relative;background:#fff;overflow:hidden;font-family:' + FONT_STACK + ';color:#000;line-height:1.12}',
    '.sm-page .sm-f{position:absolute}',
    '.sm-page .sm-t{position:absolute;display:flex;overflow:hidden;white-space:pre;box-sizing:border-box;padding:0 2px 1px}',
    '.sm-page .sm-t span{display:block;max-width:100%}',
    '.sm-page .sm-wrap{white-space:pre-wrap;word-break:normal;overflow-wrap:anywhere}',
    '.sm-page .sm-wrap span{width:100%}',
    '.sm-page .sm-rot span{writing-mode:vertical-rl;transform:rotate(180deg);max-width:none;max-height:100%}',
    '.sm-page .sm-borders{position:absolute;left:0;top:0;overflow:visible;pointer-events:none}',
    '.sm-page .sm-shape{position:absolute;box-sizing:border-box}',
  ].join('\n');

  var api = { prepare: prepare, pageHtml: pageHtml, formatValue: formatValue, CSS: CSS, FONT_STACK: FONT_STACK };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.SMRender = api;
})(typeof window !== 'undefined' ? window : this);

/* export.js - builds the strip map as an .xlsx in the browser (ExcelJS): the same layout as the
 * offline app (template sizes, fonts, borders, number formats, merges, A4 landscape at 52 %, one
 * printed page per 63 rows) with the legend shapes as pictures anchored where the shapes sit. */
(function (root) {
  'use strict';

  function argb(hex) { return 'FF' + String(hex).toUpperCase(); }

  function toExcelStyle(st, bg) {
    var s = {};
    var f = st.font || {};
    var font = { name: f.name || 'Aptos Narrow', size: f.size || 11 };
    if (f.bold) font.bold = true;
    if (f.italic) font.italic = true;
    if (f.underline) font.underline = true;
    var fc = bg || f.color;
    if (fc) font.color = { argb: argb(fc) };
    s.font = font;
    var fill = bg || st.fill;
    if (fill) s.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: argb(fill) }, bgColor: { indexed: 64 } };
    if (st.border) {
      s.border = {};
      Object.keys(st.border).forEach(function (side) {
        s.border[side] = { style: st.border[side][0], color: { argb: argb(st.border[side][1] || '000000') } };
      });
    }
    if (st.numFmt) s.numFmt = st.numFmt;
    if (st.align) {
      var a = {};
      if (st.align.h) a.horizontal = st.align.h;
      if (st.align.v) a.vertical = st.align.v === 'center' ? 'middle' : st.align.v;
      if (st.align.wrap) a.wrapText = true;
      if (st.align.rot) a.textRotation = st.align.rot;
      if (st.align.indent) a.indent = st.align.indent;
      if (st.align.shrink) a.shrinkToFit = true;
      s.alignment = a;
    }
    return s;
  }

  function colName(c) {
    var s = '';
    while (c > 0) { var m = (c - 1) % 26; s = String.fromCharCode(65 + m) + s; c = Math.floor((c - 1) / 26); }
    return s;
  }

  /** -> Promise<ArrayBuffer> */
  function buildXlsx(ExcelJS, L, res) {
    var wb = new ExcelJS.Workbook();
    wb.creator = 'PJN Strip Map';
    wb.created = new Date();
    var nPages = res.nPages, lastRow = nPages * L.rows;
    var pg = L.page;
    var ws = wb.addWorksheet(String(res.linkid).slice(0, 31), {
      views: [{ state: 'normal', style: 'pageBreakPreview', zoomScale: pg.zoom || 85, zoomScaleNormal: pg.zoom || 85 }],
      pageSetup: {
        paperSize: pg.paperSize, orientation: pg.orientation, scale: pg.scale, fitToPage: false,
        horizontalCentered: !!pg.hCenter,
        margins: pg.margins,
        printArea: 'A$1:' + colName(L.cols) + '$' + lastRow,      // ExcelJS adds the leading $
      },
    });
    for (var c = 1; c <= L.cols; c++) ws.getColumn(c).width = L.colW[c - 1];

    var K = function (r, c) { return r * 100 + c; };
    var dynamic = {}, statics = {};
    L.dynamic.forEach(function (d) { dynamic[K(d[0], d[1])] = true; });
    L.statics.forEach(function (s) { statics[K(s[0], s[1])] = s[2]; });
    var styleCache = {};
    var styleOf = function (idx, bg) {
      var key = idx + '|' + (bg || '');
      if (!styleCache[key]) styleCache[key] = toExcelStyle(L.styles[idx], bg);
      return styleCache[key];
    };
    var plain = function (idx) {         // nothing worth writing: default font, no border/fill/format
      var st = L.styles[idx];
      return !st.border && !st.fill && !st.numFmt && !st.align && !(st.font && (st.font.bold || st.font.color || st.font.italic));
    };

    var images = (L.shapes || []).map(function (s) { return wb.addImage({ base64: s.png, extension: 'png' }); });

    for (var p = 0; p < nPages; p++) {
      var base = p * L.rows;
      var eng = {};
      (res.pages[p] || []).forEach(function (x) { eng[K(x[0], x[1])] = x; });
      for (var r = 1; r <= L.rows; r++) {
        var row = ws.getRow(base + r);
        row.height = L.rowH[r - 1];
        for (c = 1; c <= L.cols; c++) {
          var k = K(r, c), idx = L.grid[(r - 1) * L.cols + (c - 1)];
          var v = null, bg = null;
          if (dynamic[k]) { var e = eng[k]; if (e) { v = e[2]; bg = e[3] || null; } }
          else if (statics[k] !== undefined) v = statics[k];
          if (v === null && !bg && plain(idx)) continue;
          var cell = row.getCell(c);
          if (v !== null && v !== undefined && v !== '') cell.value = v;
          cell.style = styleOf(idx, bg);
        }
      }
      // Merge without restyling (each cell keeps its own borders, as Excel stores them). ExcelJS checks a
      // new merge against every earlier one; pages never overlap, so check per page only (much faster).
      var keep = ws._merges;
      if (keep && typeof keep === 'object') ws._merges = {};
      L.merges.forEach(function (m) { ws.mergeCellsWithoutStyle(base + m[0], m[1], base + m[2], m[3]); });
      if (keep && typeof keep === 'object') ws._merges = Object.assign(keep, ws._merges);
      if (p < nPages - 1) ws.getRow(base + L.rows).addPageBreak();
      (L.shapes || []).forEach(function (s, i) {
        ws.addImage(images[i], {
          tl: { nativeCol: s.from[0], nativeColOff: s.from[1], nativeRow: base + s.from[2], nativeRowOff: s.from[3] },
          br: { nativeCol: s.to[0], nativeColOff: s.to[1], nativeRow: base + s.to[2], nativeRowOff: s.to[3] },
        });
      });
    }
    return wb.xlsx.writeBuffer();
  }

  var api = { buildXlsx: buildXlsx };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.SMExport = api;
})(typeof window !== 'undefined' ? window : this);

/* ================================================================ KONDISI JALAN & JEMBATAN (v4.1) */
var KON=null,KON_CB=[];
var KJL={B:'#22B14C',S:'#F2C200',RR:'#F79646',RB:'#DC2626'},KJLN={B:'Baik',S:'Sedang',RR:'Rusak ringan',RB:'Rusak berat'},KLS=['B','S','RR','RB'];
var KMT={M:'#2E75B6',T:'#DC2626'};
var PROGC={RM:'#09FF38',RK:'#FFFF00',H:'#2D7FCF',Prev:'#00B050',Minor:'#D86ECC',Mayor:'#78206E',Rekon:'#FF0000'};
var KS={cak:null,per:null,mode:'kondisi',kls:{B:1,S:1,RR:1,RB:1},jk:{0:1,1:1,2:1,3:1,4:1,5:1,n:1},box:1,ukur:'jumlah',q:''};
function cakAwal(){if(KS.cak)return KS.cak;return PPK!=='Semua PPK'?ppkPendek(PPK):'w2';}
function muatKondisi(cb){
  if(KON){cb(KON);return;}
  KON_CB.push(cb);if(KON_CB.length>1)return;
  var ok=function(s){try{KON=typeof s==='string'?JSON.parse(s):s;}catch(e){KON={kosong:1,err:'Data kondisi rusak: '+e.message};}var c=KON_CB;KON_CB=[];c.forEach(function(f){try{f(KON);}catch(e){console.error(e);}});};
  if(GS)google.script.run.withSuccessHandler(ok).withFailureHandler(function(e){ok({kosong:1,err:String(e.message||e)});}).getKondisi(CRED());
  else fetch('kondisi.json').then(function(r){if(!r.ok)throw new Error('kondisi.json tidak ada');return r.text();}).then(ok).catch(function(e){ok({kosong:1,err:'(mode uji) '+e.message});});
}
function muatKP(cb){muatPeta(function(){muatKondisi(function(){cb();});});}
function kelasDari(v10){return v10<0?null:v10<=40?'B':v10<=80?'S':v10<=120?'RR':'RB';}
function ruasMeta(){var o={};(PETA&&PETA.ruas||[]).forEach(function(r){o[r.id]=r;});return o;}
function dalamCakupan(r,cak){if(!r)return false;if(cak==='ntt')return true;if(cak==='w2')return !!r.w2;return r.w2&&r.ppk===cak;}
function grupOf(r,cak){return cak==='ntt'?(r.sat||'Lainnya'):(r.ppk||'–');}
function periodeList_(){return ((KON&&KON.periode)||[]).map(function(p){return String(p||'').trim();}).filter(Boolean);}
function periodeAktif(){var P=periodeList_();if(!KS.per||P.indexOf(KS.per)<0)KS.per=P[P.length-1]||null;return KS.per;}
function perSebelum(p){var P=periodeList_(),i=P.indexOf(p);return i>0?P[i-1]:null;}

/* ---------- statistik jalan */
function statJalan(per,cak){
  var meta=ruasMeta(),prev=perSebelum(per),tot={B:0,S:0,RR:0,RB:0,km:0},totP={m:0,km:0},grp={},ruas=[],seg=[];
  Object.keys(KON.ruas||{}).forEach(function(id){
    var r=meta[id],k=KON.ruas[id];if(!dalamCakupan(r,cak)||!k.v[per])return;
    var a=k.v[per],b=prev&&k.v[prev]?k.v[prev]:null,o={id:id,nama:r.nama,ppk:r.ppk,sat:r.sat,B:0,S:0,RR:0,RB:0,km:0,mP:0,kmP:0,iriS:0,buruk:0};
    for(var i=0;i<k.n;i++){var l=(k.l[i]||100)/1000,c=kelasDari(a[i]);
      if(b&&b[i]>=0){o.kmP+=l;if(b[i]<=80)o.mP+=l;}
      if(!c)continue;o[c]+=l;o.km+=l;o.iriS+=a[i]/10*l;
      if(c==='RR'||c==='RB'){var pv=b&&b[i]>=0?b[i]/10:null;if(pv!==null&&pv<=8)o.buruk+=l;
        var pr=KON.prog&&KON.prog.d[id]&&KON.prog.d[id][i];seg.push({id:id,nama:r.nama,ppk:r.ppk,hm:i,l:l,iri:a[i]/10,prev:pv,k:c,prog:pr?pr[1]:''});}}
    if(!o.km)return;
    o.m=o.B+o.S;o.pm=o.m/o.km*100;o.pmP=o.kmP?o.mP/o.kmP*100:null;o.iri=o.iriS/o.km;ruas.push(o);
    KLS.forEach(function(c){tot[c]+=o[c];});tot.km+=o.km;totP.m+=o.mP;totP.km+=o.kmP;
    var g=grupOf(r,cak),x=grp[g]||(grp[g]={nama:g,B:0,S:0,RR:0,RB:0,km:0,mP:0,kmP:0,n:0});KLS.forEach(function(c){x[c]+=o[c];});x.km+=o.km;x.mP+=o.mP;x.kmP+=o.kmP;x.n++;});
  var G=Object.keys(grp).sort().map(function(k){var x=grp[k];x.m=x.B+x.S;x.pm=x.km?x.m/x.km*100:0;x.pmP=x.kmP?x.mP/x.kmP*100:null;return x;});
  tot.m=tot.B+tot.S;tot.pm=tot.km?tot.m/tot.km*100:0;tot.pmP=totP.km?totP.m/totP.km*100:null;
  return {per:per,prev:prev,tot:tot,grp:G,ruas:ruas.sort(function(a,b){return a.pm-b.pm;}),seg:seg};
}
function trenJalan(cak){
  return periodeList_().map(function(p){var s=statJalan(p,cak);return {per:p,pm:s.tot.km?s.tot.pm:null,km:s.tot.km,grp:s.grp};});
}
/* ---------- statistik jembatan */
function jbtDalam(j,cak){if(cak==='ntt')return true;if(cak==='w2')return !!j.w2;return j.w2&&j.ppk===cak;}
function statJembatan(cak){
  var meta=ruasMeta(),L=(PETA.jbt||[]).filter(function(j){return jbtDalam(j,cak)&&(KS.box||!j.box);});
  var ukur=function(j){return KS.ukur==='panjang'?(j.p||0):1;};
  var tot={n:0,v:0,k:[0,0,0,0,0,0],kn:0,m:0},grp={},ruas={};
  L.forEach(function(j){var v=ukur(j),r=meta[j.r]||{},g=cak==='ntt'?(r.sat||'Lainnya'):(j.ppk||'–');
    var x=grp[g]||(grp[g]={nama:g,k:[0,0,0,0,0,0],kn:0,v:0,m:0,n:0}),y=ruas[j.r]||(ruas[j.r]={id:j.r,nama:r.nama||j.r,ppk:j.ppk,k:[0,0,0,0,0,0],kn:0,v:0,m:0,n:0});
    [tot,x,y].forEach(function(o){o.n++;o.v+=v;if(j.k==null)o.kn+=v;else{o.k[j.k]+=v;if(j.k<=2)o.m+=v;}});});
  var pm=function(o){var d=o.v-o.kn;return d?o.m/d*100:null;};
  tot.pm=pm(tot);
  var G=Object.keys(grp).sort().map(function(k){grp[k].pm=pm(grp[k]);return grp[k];});
  var R=Object.keys(ruas).map(function(k){ruas[k].pm=pm(ruas[k]);return ruas[k];}).sort(function(a,b){return (a.pm==null?999:a.pm)-(b.pm==null?999:b.pm);});
  return {L:L,tot:tot,grp:G,ruas:R};
}

/* ---------- kontrol bersama */
function kendaliCakupan(fn){
  var c=cakAwal(),o=[['ntt','Seluruh NTT'],['w2','Satker PJN II']].concat(['PPK 2.1','PPK 2.2','PPK 2.3','PPK 2.4','PPK 2.5'].map(function(p){return [p,p];}));
  return '<span class="seg kseg">'+o.map(function(x){return '<a class="'+(c===x[0]?'on':'')+'" onclick="KS.cak=\''+x[0]+'\';'+fn+'()">'+x[1]+'</a>';}).join('')+'</span>';
}
function kpiK(t,v,s,c){return '<div class="card kpi" style="border-left-color:'+c+'"><div class="t" style="color:'+c+'">'+t+'</div><div class="n">'+v+'</div><div class="s">'+s+'</div></div>';}
function legK(){return '<span class="leg">'+(KS.mode==='kondisi'?KLS.map(function(c){return '<label class="plc"><input type="checkbox" '+(KS.kls[c]?'checked':'')+' onchange="KS.kls.'+c+'=this.checked?1:0;gambarKJ()"><i style="background:'+KJL[c]+'"></i>'+KJLN[c]+'</label>';}).join(''):
  '<label class="plc"><input type="checkbox" '+(KS.kls.B||KS.kls.S?'checked':'')+' onchange="KS.kls.B=KS.kls.S=this.checked?1:0;gambarKJ()"><i style="background:'+KMT.M+'"></i>Mantap</label><label class="plc"><input type="checkbox" '+(KS.kls.RR||KS.kls.RB?'checked':'')+' onchange="KS.kls.RR=KS.kls.RB=this.checked?1:0;gambarKJ()"><i style="background:'+KMT.T+'"></i>Tidak mantap</label>')+'</span>';}
function petaKosong(id){var m=L.map(id,{preferCanvas:true}).setView([-9.4,123.8],7);tileOSM(m);return m;}
function titikSta(id){var s=KON.sta&&KON.sta[id];if(!s)return null;if(!s._m){s._m={};var d=dekode(s.g);s.s.forEach(function(h,i){s._m[h]=d[i];});}return s._m;}
/* gambar kondisi jalan ke group (dipakai halaman kemantapan & lapisan peta) */
function gambarKondisi(g,per,cak,kls,mode,klik){
  var meta=ruasMeta(),bnd=[];
  Object.keys(KON.ruas||{}).forEach(function(id){
    var r=meta[id],k=KON.ruas[id];if(!dalamCakupan(r,cak)||!k.v[per])return;
    var T=titikSta(id);if(!T)return;var a=k.v[per],run=null,runC=null;
    var tutup=function(){if(run&&run.length>1){var col=mode==='kondisi'?KJL[runC]:KMT[runC];
      var pl=L.polyline(run,{color:col,weight:5,opacity:.95}).addTo(g);if(klik)pl.on('click',function(e){klik(id,e.latlng);});bnd.push(run[0]);}run=null;};
    for(var i=0;i<k.n;i++){var c=kelasDari(a[i]),p0=T[i],p1=T[i+1];
      if(!c||!kls[c]||!p1){tutup();continue;}
      var cc=mode==='kondisi'?c:(c==='B'||c==='S'?'M':'T');
      if(run&&cc===runC)run.push(p1);else{tutup();run=p0?[p0,p1]:[p1,p1];runC=cc;}}
    tutup();});
  return bnd;
}
function popSegmen(id,ll){
  var T=titikSta(id),k=KON.ruas[id],r=ruasMeta()[id]||{},per=periodeAktif(),pv=perSebelum(per),best=null,bd=1e9;
  Object.keys(T).forEach(function(h){var p=T[h],d=Math.pow(p[0]-ll.lat,2)+Math.pow(p[1]-ll.lng,2);if(d<bd){bd=d;best=+h;}});
  var i=Math.max(0,best-1);
  var v=k.v[per]?k.v[per][i]:-1,w=pv&&k.v[pv]?k.v[pv][i]:-1,c=kelasDari(v),pr=KON.prog&&KON.prog.d[id]&&KON.prog.d[id][i],pp=KON.prop&&KON.prop.d[id]&&KON.prop.d[id][i];
  return '<b>'+esc(r.nama||id)+'</b><br>Ruas '+id+' · '+esc(r.ppk||'')+'<br>STA '+staTeks(i)+' – '+staTeks(i+1)+
    '<br>IRI '+per+': <b style="color:'+(c?KJL[c]:'#999')+'">'+(v>=0?f2(v/10,1)+' – '+KJLN[c]:'tidak ada data')+'</b>'+
    (pv?'<br>IRI '+pv+': '+(w>=0?f2(w/10,1)+' – '+KJLN[kelasDari(w)]:'–'):'')+
    (pr?'<br>Penanganan '+(KON.prog.tahun||'')+': <b>'+esc(pr[1])+'</b>'+(pr[2]?' ('+esc(pr[2])+')':''):'')+
    (pp?'<br>Usulan '+(KON.prop.tahun||'')+': '+esc(pp[1]):'')+
    '<br><a href="javascript:bukaStrip(\''+id+'\','+(Math.floor(i/15)+1)+')">strip map halaman ini ›</a>'+(ll?arahLink(ll.lat,ll.lng):'');
}

/* ================================================================ halaman KEMANTAPAN JALAN */
V.kemantapan=function(){
  el('main').innerHTML='<div class="card"><div class="load"><div class="spin"></div>Memuat data kondisi jalan…</div></div>';
  muatKP(function(){if(VIEW!=='kemantapan')return;renderKemantapan();});
};
function renderKemantapan(){
  killCharts();
  if(KON.kosong){el('main').innerHTML='<div class="card"><h3>Kemantapan Jalan</h3><div class="msg err">'+esc(KON.err||'Data kondisi belum ada.')+'</div></div>';return;}
  var cak=cakAwal(),per=periodeAktif(),PList=periodeList_(),S=statJalan(per,cak),T=trenJalan(cak),t=S.tot;
  var ruasF=KS.ruasF||'semua';
  var ruasTampil=S.ruas.filter(function(r){return ruasF==='buruk'?(r.buruk>0||r.RB>0||r.pm<90):ruasF==='rb'?r.RB>0:true;});
  var h='<div class="card"><div class="kbar"><b>Kemantapan Jalan</b> '+kendaliCakupan('renderKemantapan')+
    ' <select onchange="KS.per=this.value;renderKemantapan()">'+PList.map(function(p){return '<option '+(p===per?'selected':'')+'>'+esc(p)+'</option>';}).join('')+'</select>'+
    ' <span class="seg kseg"><a class="'+(KS.mode==='kondisi'?'on':'')+'" onclick="KS.mode=\'kondisi\';renderKemantapan()">Kondisi</a><a class="'+(KS.mode!=='kondisi'?'on':'')+'" onclick="KS.mode=\'mantap\';renderKemantapan()">Kemantapan</a></span></div>'+
    '<div class="note" style="margin-top:4px">Periode aktif: <b>'+esc(per||'–')+'</b>'+(KON.dibuat?' · data kondisi diproses: <b>'+esc(String(KON.dibuat).replace('T',' '))+' WITA</b>':'')+(PETA&&PETA.dibuat?' · peta: '+esc(String(PETA.dibuat).replace('T',' ')):'')+'</div></div>';
  var d=t.pmP==null?'':' · '+(t.pm-t.pmP>=0?'▲ ':'▼ ')+f2(Math.abs(t.pm-t.pmP),1)+' poin dari '+S.prev;
  h+='<div class="grid g4" style="margin-top:10px">'+kpiK('Mantap',f2(t.pm,1)+'%',f2(t.m,1)+' dari '+f2(t.km,1)+' km'+d,'#2E75B6')+kpiK('Tidak mantap',f2(t.km-t.m,1)+' km',f2(100-t.pm,1)+'% · '+S.seg.length+' segmen 100 m','#DC2626')+
    kpiK('Rusak berat',f2(t.RB,1)+' km',f2(t.km?t.RB/t.km*100:0,1)+'%','#7B0000')+kpiK('Memburuk',f2(S.ruas.reduce(function(s,r){return s+r.buruk;},0),1)+' km',S.prev?'mantap '+S.prev+' → tidak mantap '+per:'–','#D97706')+'</div>';
  h+='<div class="card" style="margin-top:10px"><h3>Peta kondisi '+per+' <label class="plc" style="font-size:12px;font-weight:normal"><input type="checkbox" '+(KS.sta!==0?'checked':'')+' onchange="KS.sta=this.checked?1:0;staKJ()">Label STA</label></h3><div id="kMapJ" class="kmap"></div><div class="note">Klik ruas untuk STA, IRI, penanganan dan tautan strip map. Batas: Baik ≤4 · Sedang 4–8 · Rusak ringan 8–12 · Rusak berat &gt;12 (IRI centerline per 100 m). Mantap = Baik + Sedang.</div></div>';
  h+='<div class="grid g3" style="margin-top:10px"><div class="card"><h3>Proporsi '+(KS.mode==='kondisi'?'kondisi':'kemantapan')+' (km)</h3><div style="height:230px;position:relative"><canvas id="kD"></canvas><div class="dc" id="kDc"></div></div></div>'+
    '<div class="card x50Span2"><h3>Per '+(cak==='ntt'?'Satker':'PPK')+'</h3><div style="height:230px;position:relative"><canvas id="kB"></canvas></div></div></div>';
  h+='<div class="grid g2" style="margin-top:10px"><div class="card"><h3>% mantap per ruas (terendah di atas)</h3><div style="height:'+Math.max(220,Math.min(900,S.ruas.length*18+40))+'px;position:relative"><canvas id="kR"></canvas></div></div>'+
    '<div class="card"><div class="kbar"><h3>Tren % mantap per periode</h3> <button class="btn sm o" onclick="x57UnduhPng(\'kT\',\'Tren % Mantap per Periode\')">⬇ PNG</button></div><div style="height:260px;position:relative"><canvas id="kT"></canvas></div><div class="note">2021–2022 hanya memuat ruas yang berstatus nasional saat itu (PPK 2.4/2.5 mulai 2023). Semester 1 dan 2 dapat berbeda karena musim.</div></div></div>';
  // tabel
  var rowG=function(x){return '<tr><td><b>'+esc(x.nama)+'</b></td><td class="r">'+f2(x.km,2)+'</td>'+KLS.map(function(c){return '<td class="r">'+f2(x[c],2)+'</td>';}).join('')+'<td class="r"><b>'+f2(x.pm,1)+'%</b></td><td class="r">'+(x.pmP==null?'–':sgn(x.pm-x.pmP,1))+'</td></tr>';};
  var thG='<tr><th></th><th class="r">Panjang (km)</th>'+KLS.map(function(c){return '<th class="r">'+KJLN[c]+'</th>';}).join('')+'<th class="r">% mantap</th><th class="r">Δ vs '+(S.prev||'–')+'</th></tr>';
  h+='<div class="card" style="margin-top:10px"><h3>Data lengkap <button class="btn sm" onclick="unduhKJ()">⬇ Unduh Excel</button></h3>'+
    '<div class="lbl">Per '+(cak==='ntt'?'Satker':'PPK')+'</div><div class="tbl"><table>'+thG+S.grp.map(rowG).join('')+rowG(Object.assign({nama:'TOTAL'},t))+'</table></div>'+
    '<div class="kbar" style="margin-top:10px"><span class="lbl" style="margin:0">Per ruas ('+ruasTampil.length+'/'+S.ruas.length+')</span> <span class="seg kseg"><a class="'+(ruasF==='semua'?'on':'')+'" onclick="KS.ruasF=\'semua\';renderKemantapan()">Semua ruas</a><a class="'+(ruasF==='buruk'?'on':'')+'" onclick="KS.ruasF=\'buruk\';renderKemantapan()">Memburuk / &lt;90%</a><a class="'+(ruasF==='rb'?'on':'')+'" onclick="KS.ruasF=\'rb\';renderKemantapan()">Ada Rusak Berat</a></span></div><div class="tbl" style="max-height:420px"><table><tr><th>Ruas</th><th>PPK</th><th class="r">km</th>'+KLS.map(function(c){return '<th class="r">'+KJLN[c]+'</th>';}).join('')+'<th class="r">IRI rata²</th><th class="r">% mantap</th><th class="r">Δ</th><th></th></tr>'+
    ruasTampil.map(function(r){return '<tr><td title="'+esc(r.id+' '+r.nama)+'"><b>'+r.id+'</b> '+esc(r.nama)+'</td><td>'+esc(r.ppk)+'</td><td class="r">'+f2(r.km,2)+'</td>'+KLS.map(function(c){return '<td class="r">'+f2(r[c],2)+'</td>';}).join('')+'<td class="r">'+f2(r.iri,2)+'</td><td class="r"><b style="color:'+(r.pm<90?'#DC2626':'#262626')+'">'+f2(r.pm,1)+'%</b></td><td class="r">'+(r.pmP==null?'–':sgn(r.pm-r.pmP,1))+'</td><td><a href="javascript:zoomRuasK(\''+r.id+'\')">peta</a> · <a href="javascript:bukaStrip(\''+r.id+'\',1)">strip</a></td></tr>';}).join('')+'</table></div>'+
    '</div>';
  h+=segTabelHtml();
  el('main').innerHTML=h;
  window._KS=S;try{isiSegTabel();}catch(e){console.warn('isiSegTabel',e);}
  // grafik (dipastikan selalu ter-render penuh dengan isolasi error per grafik)
  var dLab=KS.mode==='kondisi'?KLS.map(function(c){return KJLN[c];}):['Mantap','Tidak mantap'],dVal=KS.mode==='kondisi'?KLS.map(function(c){return t[c];}):[t.m,t.km-t.m],dCol=KS.mode==='kondisi'?KLS.map(function(c){return KJL[c];}):[KMT.M,KMT.T];
  chart('kD',{type:'doughnut',data:{labels:dLab,datasets:[{data:dVal,backgroundColor:dCol,borderColor:'#fff',borderWidth:2}]},options:{cutout:'60%',onClick:function(e,els){if(els.length)donatJalan(els[0].index);},plugins:{legend:{position:'bottom'},tooltip:{callbacks:{label:function(c){return c.label+': '+f2(c.raw,2)+' km ('+f2(t.km?c.raw/t.km*100:0,1)+'%)';}}}}}});
  el('kDc').innerHTML='<b>'+f2(t.pm,1)+'%</b>mantap';
  chart('kB',{type:'bar',data:{labels:S.grp.map(function(x){return x.nama;}),datasets:KLS.map(function(c){return {type:'bar',label:KJLN[c],data:S.grp.map(function(x){return x.km?x[c]/x.km*100:0;}),backgroundColor:KJL[c],stack:'a',yAxisID:'y'};}).concat([{type:'line',label:'% mantap',data:S.grp.map(function(x){return x.pm;}),borderColor:'#1F3864',backgroundColor:'#1F3864',yAxisID:'y'}])},
    options:{plugins:{legend:{position:'bottom'},tooltip:{callbacks:{label:function(c){var x=S.grp[c.dataIndex];return c.dataset.label+': '+f2(c.raw,1)+'%'+(c.dataset.type==='line'?'':' ('+f2(x[KLS[c.datasetIndex]],2)+' km)');}}}},scales:{x:{stacked:true},y:{stacked:true,max:100,ticks:{callback:function(v){return v+'%';}}}},
      onClick:function(e,els){if(els.length&&cak!=='ntt'){KS.cak=S.grp[els[0].index].nama;renderKemantapan();}}}});
  chart('kR',{type:'bar',data:{labels:S.ruas.map(function(r){return r.id+' '+String(r.nama);}),datasets:[{label:'% mantap',data:S.ruas.map(function(r){return r.pm;}),backgroundColor:S.ruas.map(function(r){return r.pm<80?'#DC2626':r.pm<90?'#F79646':r.pm<100?'#F2C200':'#22B14C';})}]},
    options:{indexAxis:'y',plugins:{legend:{display:false},tooltip:{callbacks:{label:function(c){var r=S.ruas[c.dataIndex];return f2(r.pm,1)+'% mantap · '+f2(r.km-r.m,2)+' km tidak mantap dari '+f2(r.km,2)+' km';}}}},scales:{x:{min:0,max:100}},onClick:function(e,els){if(els.length)zoomRuasK(S.ruas[els[0].index].id);}}});
  var ds=[{label:cak==='ntt'?'Seluruh NTT':cak==='w2'?'Satker PJN II':cak,data:T.map(function(x){return x.pm;}),borderColor:'#1F3864',backgroundColor:'#1F3864',borderWidth:3,spanGaps:true}];
  if(cak==='w2'||cak==='ntt'){var nm={};T.forEach(function(x){x.grp.forEach(function(g){nm[g.nama]=1;});});Object.keys(nm).sort().forEach(function(n,i){ds.push({label:n,data:T.map(function(x){var g=x.grp.filter(function(y){return y.nama===n;})[0];return g&&g.km?g.pm:null;}),borderColor:PAL[(i+1)%PAL.length],backgroundColor:PAL[(i+1)%PAL.length],borderWidth:1.5,spanGaps:true});});}
  chart('kT',{type:'line',data:{labels:T.map(function(x){return x.per;}),datasets:ds},options:{plugins:{legend:{position:'bottom'},tooltip:{callbacks:{label:function(c){return c.dataset.label+': '+(c.raw==null?'–':f2(c.raw,1)+'%');}}}},scales:{y:{suggestedMin:70,max:100,ticks:{callback:function(v){return v+'%';}}}}}});
  // peta
  if(typeof L==='undefined'){el('kMapJ').innerHTML='<div class="note">Peta tidak dapat dimuat.</div>';return;}
  var m=petaKosong('kMapJ');window._KMAP=m;tombolLayarPenuh(m,el('kMapJ').closest('.card'));window._KSG=L.layerGroup().addTo(m);m.on('moveend',staKJ);gambarKJ(true);
  legendaPeta(m,lgS(KS.mode==='kondisi'?'Kondisi (klik untuk saring)':'Kemantapan')+legK()+'<div class="note" style="margin-top:4px">IRI per 100 m '+per+'</div>');
}
function gambarKJ(fit){
  var m=window._KMAP;if(!m)return;if(window._KG)m.removeLayer(window._KG);window._KG=L.layerGroup().addTo(m);
  var b=gambarKondisi(window._KG,periodeAktif(),cakAwal(),KS.kls,KS.mode,function(id,ll){L.popup({maxWidth:320}).setLatLng(ll).setContent(popSegmen(id,ll)).openOn(m);});
  if(fit&&b.length)m.fitBounds(b,{padding:[15,15]});
}
function staKJ(){var m=window._KMAP;if(!m||!window._KSG)return;if(KS.sta===0){window._KSG.clearLayers();return;}var cak=cakAwal(),meta=ruasMeta();labelSta(m,window._KSG,KON.sta,function(id){return dalamCakupan(meta[id],cak);});}
function zoomRuasK(id){var T=titikSta(id);if(!T||!window._KMAP)return;var p=Object.keys(T).map(function(h){return T[h];});if(p.length){window._KMAP.fitBounds(p,{padding:[20,20]});el('kMapJ').scrollIntoView({behavior:'smooth',block:'center'});}}
function zoomSeg(id,hm){var T=titikSta(id);if(!T||!window._KMAP)return;var p=T[hm+1]||T[hm];if(p){window._KMAP.setView(p,15);el('kMapJ').scrollIntoView({behavior:'smooth',block:'center'});setTimeout(function(){L.popup({maxWidth:320}).setLatLng(p).setContent(popSegmen(id,{lat:p[0],lng:p[1]})).openOn(window._KMAP);},350);}}
function unduhKJ(){
  var S=window._KS,per=S.per;
  unduhXlsx('Kemantapan_jalan_'+per.replace(' ','_')+'.xlsx',[
    {nama:'Per grup',baris:[['Grup','Panjang km','Baik','Sedang','Rusak ringan','Rusak berat','% mantap','% mantap '+(S.prev||'')]].concat(S.grp.map(function(x){return [x.nama,x.km,x.B,x.S,x.RR,x.RB,x.pm,x.pmP];}))},
    {nama:'Per ruas',baris:[['Link ID','Ruas','PPK','Panjang km','Baik','Sedang','Rusak ringan','Rusak berat','IRI rata2','% mantap','% mantap '+(S.prev||''),'Memburuk km']].concat(S.ruas.map(function(r){return [r.id,r.nama,r.ppk,r.km,r.B,r.S,r.RR,r.RB,r.iri,r.pm,r.pmP,r.buruk];}))},
    {nama:'Segmen tidak mantap',baris:[['Link ID','Ruas','PPK','STA dari','STA ke','Panjang km','IRI '+per,'Kondisi','IRI '+(S.prev||''),'Penanganan']].concat(S.seg.map(function(s){return [s.id,s.nama,s.ppk,staTeks(s.hm),staTeks(s.hm+1),s.l,s.iri,KJLN[s.k],s.prev,s.prog];}))}]);
}

/* ================================================================ halaman KONDISI JEMBATAN */
V.jembatan=function(){
  el('main').innerHTML='<div class="card"><div class="load"><div class="spin"></div>Memuat data jembatan…</div></div>';
  muatPeta(function(){if(VIEW!=='jembatan')return;renderJembatan();});
};
function renderJembatan(){
  killCharts();
  if(PETA.kosong||!PETA.jbt){el('main').innerHTML='<div class="card"><h3>Kondisi Jembatan</h3><div class="msg err">'+esc(PETA.err||'Data jembatan belum ada.')+'</div></div>';return;}
  var cak=cakAwal(),S=statJembatan(cak),t=S.tot,u=KS.ukur==='panjang'?' m':'',fu=function(v){return KS.ukur==='panjang'?f2(v,1)+' m':f2(v,0);};
  var h='<div class="card"><div class="kbar"><b>Kondisi Jembatan</b> '+kendaliCakupan('renderJembatan')+
    ' <span class="seg kseg"><a class="'+(KS.ukur!=='panjang'?'on':'')+'" onclick="KS.ukur=\'jumlah\';renderJembatan()">Jumlah</a><a class="'+(KS.ukur==='panjang'?'on':'')+'" onclick="KS.ukur=\'panjang\';renderJembatan()">Panjang</a></span>'+
    ' <label class="plc"><input type="checkbox" '+(KS.box?'checked':'')+' onchange="KS.box=this.checked?1:0;renderJembatan()">termasuk box/deker</label></div></div>';
  h+='<div class="grid g4" style="margin-top:10px">'+kpiK('Mantap (0–2)',t.pm==null?'–':f2(t.pm,1)+'%',fu(t.m)+' dari '+fu(t.v-t.kn)+' ber-nilai kondisi','#2E75B6')+
    kpiK('Tidak mantap (3–5)',fu(t.k[3]+t.k[4]+t.k[5]),'rusak ringan '+fu(t.k[3])+' · berat '+fu(t.k[4])+' · kritis '+fu(t.k[5]),'#DC2626')+
    kpiK('Jembatan',S.L.length,'panjang total '+f2(S.L.reduce(function(s,j){return s+(j.p||0);},0),0)+' m','#2E75B6')+kpiK('Tanpa nilai / inspeksi',fu(t.kn)+' / '+S.L.filter(function(j){return !j.ins;}).length,'tanpa nilai kondisi / tanpa tanggal inspeksi','#64748B')+'</div>';
  h+='<div class="card" style="margin-top:10px"><h3>Peta kondisi jembatan (BMS)</h3><div id="kMapB" class="kmap"></div></div>';var legJb='<span class="leg">'+[0,1,2,3,4,5,'n'].map(function(k){return '<label class="plc"><input type="checkbox" '+(KS.jk[k]?'checked':'')+' onchange="KS.jk[\''+k+'\']=this.checked?1:0;gambarJJ()"><i style="background:'+(k==='n'?'#94A3B8':KJ[k])+';border-radius:50%"></i>'+(k==='n'?'tidak ada data':k+' '+KJN[k])+'</label>';}).join('')+'</span>';
  h+='<div class="grid g3" style="margin-top:10px"><div class="card"><h3>Proporsi kondisi ('+(KS.ukur==='panjang'?'panjang':'jumlah')+')</h3><div style="height:230px;position:relative"><canvas id="bD"></canvas><div class="dc" id="bDc"></div></div></div>'+
    '<div class="card x50Span2"><h3>Per '+(cak==='ntt'?'Satker':'PPK')+'</h3><div style="height:230px;position:relative"><canvas id="bB"></canvas></div></div></div>';
  h+=bnHtml(cak);
  h+='<div class="card" style="margin-top:10px"><h3>% mantap per ruas (terendah di atas)</h3><div style="height:'+Math.max(220,Math.min(900,S.ruas.length*18+40))+'px;position:relative"><canvas id="bR"></canvas></div></div>';
  var thK='<th class="r">n</th>'+KJN.map(function(n,i){return '<th class="r">'+i+' '+n+'</th>';}).join('')+'<th class="r">–</th><th class="r">% mantap</th>';
  var rowK=function(x){return '<td class="r">'+x.n+'</td>'+x.k.map(function(v){return '<td class="r">'+fu(v)+'</td>';}).join('')+'<td class="r">'+fu(x.kn)+'</td><td class="r"><b>'+(x.pm==null?'–':f2(x.pm,1)+'%')+'</b></td>';};
  var Lj=S.L.slice().sort(function(a,b){return (b.k==null?-1:b.k)-(a.k==null?-1:a.k)||(b.p||0)-(a.p||0);});
  h+='<div class="card" style="margin-top:10px"><h3>Data lengkap <button class="btn sm" onclick="unduhJJ()">⬇ Unduh Excel</button></h3>'+
    '<div class="lbl">Per '+(cak==='ntt'?'Satker':'PPK')+'</div><div class="tbl"><table><tr><th></th>'+thK+'</tr>'+S.grp.map(function(x){return '<tr><td><b>'+esc(x.nama)+'</b></td>'+rowK(x)+'</tr>';}).join('')+'<tr><td><b>TOTAL</b></td>'+rowK(t)+'</tr></table></div>'+
    '<div class="lbl" style="margin-top:10px">Per ruas</div><div class="tbl" style="max-height:380px"><table><tr><th>Ruas</th><th>PPK</th>'+thK+'</tr>'+S.ruas.map(function(x){return '<tr><td><b>'+x.id+'</b> '+esc(x.nama)+'</td><td>'+esc(x.ppk||'')+'</td>'+rowK(x)+'</tr>';}).join('')+'</table></div>'+
    jbFilterHtml()+'</div>';
  el('main').innerHTML=h;window._JS=S;try{isiJbList();}catch(e){console.warn('isiJbList',e);}
  var lab=KJN.map(function(n,i){return i+' '+n;}).concat(['Tidak ada data']),val=t.k.concat([t.kn]),col=KJ.concat(['#94A3B8']);
  chart('bD',{type:'doughnut',data:{labels:lab,datasets:[{data:val,backgroundColor:col,borderColor:'#fff',borderWidth:2}]},options:{cutout:'60%',onClick:function(e,els){if(els.length)donatJbt(els[0].index);},plugins:{legend:{position:'bottom'},tooltip:{callbacks:{label:function(c){return c.label+': '+fu(c.raw)+' ('+f2(t.v?c.raw/t.v*100:0,1)+'%)';}}}}}});
  el('bDc').innerHTML='<b>'+(t.pm==null?'–':f2(t.pm,1)+'%')+'</b>mantap';try{bnPie();}catch(e){console.warn('bnPie',e);}setTimeout(muatFotoBn,200);
  chart('bB',{type:'bar',data:{labels:S.grp.map(function(x){return x.nama;}),datasets:KJN.map(function(n,i){return {label:i+' '+n,data:S.grp.map(function(x){return x.k[i];}),backgroundColor:KJ[i],stack:'a'};}).concat([{label:'Tidak ada data',data:S.grp.map(function(x){return x.kn;}),backgroundColor:'#94A3B8',stack:'a'}])},
    options:{plugins:{legend:{position:'bottom'},tooltip:{callbacks:{footer:function(it){var x=S.grp[it[0].dataIndex];return '% mantap: '+(x.pm==null?'–':f2(x.pm,1)+'%');}}}},scales:{x:{stacked:true},y:{stacked:true}},onClick:function(e,els){if(els.length&&cak!=='ntt'){KS.cak=S.grp[els[0].index].nama;renderJembatan();}}}});
  var RR=S.ruas.filter(function(r){return r.pm!=null;});
  chart('bR',{type:'bar',data:{labels:RR.map(function(r){return r.id+' '+String(r.nama);}),datasets:[{label:'% mantap',data:RR.map(function(r){return r.pm;}),backgroundColor:RR.map(function(r){return r.pm<60?'#DC2626':r.pm<80?'#F79646':r.pm<100?'#F2C200':'#22B14C';})}]},
    options:{indexAxis:'y',plugins:{legend:{display:false},tooltip:{callbacks:{label:function(c){var r=RR[c.dataIndex];return f2(r.pm,1)+'% mantap · '+r.n+' jembatan';}}}},scales:{x:{min:0,max:100}}}});
  if(typeof L==='undefined'){el('kMapB').innerHTML='<div class="note">Peta tidak dapat dimuat.</div>';return;}
  var m=petaKosong('kMapB');window._BMAP=m;tombolLayarPenuh(m,el('kMapB').closest('.card'));
  var g=L.layerGroup().addTo(m);if(PL&&PL.ruas!==0)PETA.ruas.forEach(function(r){if(dalamCakupan(r,cak))L.polyline(garisRuas(r),{color:'#9E9E9E',weight:2,opacity:.8}).addTo(g);});
  gambarJJ(true);
  legendaPeta(m,lgS('Kondisi jembatan (klik untuk saring)')+legJb+'<div class="note" style="margin-top:4px">titik bergaris hitam = rusak berat / kritis'+(KS.bn!==0&&window._BN&&window._BN.L.length?' · cincin merah = bottleneck (&lt; '+f2(bnBatas(),1)+' m)':'')+'</div>');
}
function gambarJJ(fit){
  var m=window._BMAP;if(!m)return;if(window._BG)m.removeLayer(window._BG);window._BG=L.layerGroup().addTo(m);var b=[];
  window._JS.L.forEach(function(j){var key=j.k==null?'n':j.k;if(!KS.jk[key])return;
    L.circleMarker([j.lat,j.lon],{radius:j.box?4:(j.k>=4?8:6),color:j.k>=4?'#000':'#fff',weight:j.k>=4?1.5:1,fillColor:j.k==null?'#94A3B8':KJ[j.k],fillOpacity:1}).addTo(window._BG).bindPopup(popJbt(j),{maxWidth:320});b.push([j.lat,j.lon]);});
  if(KS.bn!==0&&window._BN)window._BN.L.forEach(function(d){L.circleMarker([d.j.lat,d.j.lon],{radius:12,color:'#DC2626',weight:3,fill:false}).addTo(window._BG).bindPopup(popJbt(d.j)+'<br><b style="color:#DC2626">Bottleneck: lebar '+f2(d.lb,1)+' m</b>',{maxWidth:320});});
  if(fit&&b.length)m.fitBounds(b,{padding:[15,15]});
}
function zoomJbt(id){var j=PETA.jbt.filter(function(x){return x.id===id;})[0];if(!j||!window._BMAP)return;window._BMAP.setView([j.lat,j.lon],15);el('kMapB').scrollIntoView({behavior:'smooth',block:'center'});setTimeout(function(){L.popup({maxWidth:320}).setLatLng([j.lat,j.lon]).setContent(popJbt(j)).openOn(window._BMAP);},350);}
function unduhJJ(){
  var S=window._JS;
  unduhXlsx('Kondisi_jembatan.xlsx',[
    {nama:'Per grup',baris:[['Grup','Jumlah'].concat(KJN.map(function(n,i){return i+' '+n;})).concat(['Tidak ada data','% mantap'])].concat(S.grp.map(function(x){return [x.nama,x.n].concat(x.k).concat([x.kn,x.pm]);}))},
    {nama:'Per ruas',baris:[['Link ID','Ruas','PPK','Jumlah'].concat(KJN.map(function(n,i){return i+' '+n;})).concat(['Tidak ada data','% mantap'])].concat(S.ruas.map(function(x){return [x.id,x.nama,x.ppk,x.n].concat(x.k).concat([x.kn,x.pm]);}))},
    {nama:'Bottleneck',baris:[['No','ID','Nama','PPK','Ruas','KM','Panjang m','Lebar lantai m','Lebar dikoreksi','Bangunan atas','Bangunan bawah','Kondisi','Status DED','Usulan panjang m','Usulan lebar m','Keterangan']].concat((window._BN?window._BN.L:[]).map(function(d,i){var r=d.r;return [i+1,d.j.id,d.j.n,d.j.ppk,d.j.r,d.j.km,d.j.p,d.lb,d.kor?'ya':'',r.bangunan_atas||d.j.ba||'',r.bangunan_bawah||'',d.j.k,r.status_ded||'',r.usulan_panjang||'',r.usulan_lebar||'',r.keterangan||''];}))},
    {nama:'Jembatan',baris:[['ID','No','Nama','Box/deker','Ruas','PPK','Lokasi KM','Panjang m','Bentang','Lebar m','Tipe bangunan atas','Tahun','Kondisi','Keterangan kondisi','Inspeksi terakhir','BA','LNT','BB','DAS','OP','UT','GR','LB','Lintang','Bujur']].concat(S.L.map(function(j){return [j.id,j.no,j.n,j.box?'ya':'',j.r,j.ppk,j.km,j.p,j.bt,j.lb,j.ba,j.th,j.k,j.k==null?'Tidak ada data':KJN[j.k],j.ins||'Tidak ada data'].concat(j.el||[]).concat([j.lat,j.lon]);}))}]);
}

/* ================================================================ v4.11 JEMBATAN BOTTLENECK (lebar lantai kendaraan BMS + kurasi REF_JBT_BOTTLENECK) */
var BN_K=['a','b','c','d','n'],BN_N={a:'> 7 m',b:'6 – 7 m',c:'5 – 6 m',d:'< 5 m',n:'Data lebar belum ada'},BN_C={a:'#00B050',b:'#2E75B6',c:'#E8A317',d:'#DC2626',n:'#94A3B8'};
var FTJ={img:{},daftar:null};
function bnBatas(){return +(M&&M.batasBottleneck)||5;}
function normJ(s){return String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');}
function bnKurasi(){var o={id:{},nm:{}};(M.jbtKurasi||[]).forEach(function(r){if(r.id_jembatan!==''&&r.id_jembatan!=null)o.id[String(r.id_jembatan).trim()]=r;if(r.nama)o.nm[normJ(r.nama)]=r;});return o;}
function bnKelas(lb){return !(lb>0)?'n':lb>7?'a':lb>=6?'b':lb>=5?'c':'d';}
function bnHitung(cak){
  var K=bnKurasi(),bt=bnBatas(),L0=(PETA.jbt||[]).filter(function(j){return jbtDalam(j,cak)&&!j.box;}),grp={},urut=[],tot={nama:'TOTAL',n:0,c:{a:0,b:0,c:0,d:0,n:0}},daftar=[],semua=[];
  L0.forEach(function(j){var r=K.id[String(j.id)]||K.nm[normJ(j.n)]||null;if(r&&/^(y|ya|yes|1|true|x)$/i.test(String(r.kecualikan||'').trim()))return;
    var lb=r&&r.lebar_koreksi!==''&&r.lebar_koreksi!=null&&!isNaN(+String(r.lebar_koreksi).replace(',','.'))?+String(r.lebar_koreksi).replace(',','.'):(+j.lb||0),k=bnKelas(lb),g=cak==='ntt'?((ruasMeta()[j.r]||{}).sat||'Lainnya'):(j.ppk||'–');
    var x=grp[g];if(!x){x=grp[g]={nama:g,n:0,c:{a:0,b:0,c:0,d:0,n:0}};urut.push(g);}x.n++;x.c[k]++;tot.n++;tot.c[k]++;semua.push({j:j,lb:lb,k:k,kor:!!(r&&r.lebar_koreksi!==''&&r.lebar_koreksi!=null)});
    if(lb>0&&lb<bt)daftar.push({j:j,lb:lb,kor:!!(r&&r.lebar_koreksi!==''&&r.lebar_koreksi!=null),r:r||{}});});
  daftar.sort(function(a,b){return a.lb-b.lb||(b.j.p||0)-(a.j.p||0);});
  var G=urut.map(function(k){return grp[k];}).sort(function(a,b){return String(a.nama).localeCompare(String(b.nama));});
  G.forEach(function(x){x.bn=daftar.filter(function(d){return (cak==='ntt'?((ruasMeta()[d.j.r]||{}).sat||'Lainnya'):(d.j.ppk||'–'))===x.nama;}).length;});
  return {G:G,tot:tot,L:daftar,A:semua,bt:bt,kur:(M.jbtKurasi||[]).length};}
function bnHtml(cak){var B=bnHitung(cak),bt=B.bt;window._BN=B;
  var th=BN_K.map(function(k){return '<th class="r"><i class="lsd" style="background:'+BN_C[k]+'"></i>'+(k==='n'?'<span class="pl">Data lebar </span>belum ada':BN_N[k].replace(/ /g,''))+'</th>';}).join('');
  var row=function(x,tot){return '<tr class="'+(tot?'tot':'')+(x.bn&&!tot?' bnr':'')+'"><td><b>'+esc(x.nama).replace(/^PPK /,'<span class="pl">PPK </span>')+'</b></td><td class="r">'+x.n+'</td>'+BN_K.map(function(k){return '<td class="r'+(k==='d'&&x.c[k]?' neg':'')+'">'+(x.c[k]||'–')+'</td>';}).join('')+'</tr>';};
  var nBox=(PETA.jbt||[]).filter(function(j){return jbtDalam(j,cak)&&j.box;}).length;
  var h='<div class="card" id="jbBn" style="margin-top:10px"><h3>Jembatan bottleneck <span class="note" style="font-style:normal">lebar lantai kendaraan &lt; '+f2(bt,1)+' m · populasi '+B.tot.n+' jembatan non-box ('+nBox+' box/deker dikecualikan dari analisis lebar lantai) · sumber BMS'+(B.kur?' + kurasi ('+B.kur+' baris)':'')+'</span></h3>'+
    '<div class="grid g3"><div><div style="height:230px;position:relative"><canvas id="bnP"></canvas><div class="dc"><b>'+B.L.length+'</b>bottleneck</div></div></div>'+
    '<div class="x50Span2"><div class="tbl"><table><tr><th>'+(cak==='ntt'?'Satker':'PPK')+'</th><th class="r">Jembatan</th>'+th+'</tr>'+B.G.map(function(x){return row(x);}).join('')+row(B.tot,1)+'</table></div>'+
    '<div class="note" style="margin-top:4px">Tabel lebar lantai ini menghitung <b>'+B.tot.n+' jembatan utama</b> (tanpa '+nBox+' struktur box culvert/deker yang ikut pada total KPI di atas). Baris berbingkai merah = ada jembatan bottleneck.</div></div></div>';
  h+='<div class="lbl" style="margin-top:10px">Daftar jembatan bottleneck ('+B.L.length+')'+(B.L.length?' <label class="plc" style="font-weight:normal"><input type="checkbox" '+(KS.bn!==0?'checked':'')+' onchange="KS.bn=this.checked?1:0;gambarJJ()">sorot di peta</label>':'')+'</div>';
  var tampil=KS.bnAll?B.L:B.L.slice(0,12);
  h+=B.L.length?'<div class="bnl">'+tampil.map(function(d,i){var j=d.j,r=d.r;return '<div class="bni" onclick="zoomJbt(\''+j.id+'\')"><div class="bnh"><b>'+(i+1)+'. '+esc(j.n)+'</b> <span class="chip" style="background:#DC2626;color:#fff">'+f2(d.lb,1)+' m'+(d.kor?' (koreksi)':'')+'</span></div>'+
      '<div class="note">'+esc(j.ppk||'')+' · ruas '+j.r+(j.km&&String(j.km)!=='0'?' · KM '+esc(j.km):'')+' · panjang '+f2(j.p,1)+' m · '+esc(r.bangunan_atas||j.ba||'–')+(r.bangunan_bawah?' / '+esc(r.bangunan_bawah):'')+(j.k!=null?' · kondisi '+j.k+' '+KJN[j.k]:'')+'</div>'+
      '<div class="note">DED: <b>'+esc(r.status_ded||'–')+'</b> · usulan: <b>'+(r.usulan_panjang||r.usulan_lebar?esc((r.usulan_panjang||'–')+' m × '+(r.usulan_lebar||'–')+' m'):'–')+'</b>'+(r.keterangan?' · '+esc(r.keterangan):'')+'</div>'+
      '<div class="bnf" id="bnf_'+j.id+'">'+[0,1,2,3].map(function(){return '<div class="bnph">foto</div>';}).join('')+'</div></div>';}).join('')+'</div>'+(B.L.length>12?'<div style="margin-top:6px"><button class="btn sm" onclick="KS.bnAll=KS.bnAll?0:1;renderJembatan();setTimeout(function(){el(\'jbBn\').scrollIntoView()},50)">'+(KS.bnAll?'Tampilkan 12 teratas':'Tampilkan semua ('+B.L.length+')')+'</button></div>':'')
    :'<div class="note">Tidak ada jembatan dengan lebar lantai &lt; '+f2(bt,1)+' m pada cakupan ini.</div>';
  return h+'</div>';}
function jbPanggil(fn,args){return new Promise(function(res,rej){if(GS){var r=google.script.run.withSuccessHandler(res).withFailureHandler(rej);r[fn].apply(r,[CRED()].concat(args));return;}res('{}');});}
function muatFotoBn(){var B=window._BN;if(!B||!B.L.length)return;var L2=B.L.slice(0,40);
  jbPanggil('getFotoJbt',[L2.map(function(d){return {id:String(d.j.id),nama:d.j.n};})]).then(function(s){var o=JSON.parse(s||'{}'),ids=[],pilih={};
    L2.forEach(function(d){var F=(o[d.j.id]||[]).slice().sort(function(a,b){return String(b.t).localeCompare(String(a.t));}).slice(0,4);pilih[d.j.id]=F;F.forEach(function(f){if(!FTJ.img[f.id])ids.push(f.id);});});
    FTJ.pilih=pilih;
    var grup=[];for(var i=0;i<ids.length;i+=12)grup.push(ids.slice(i,i+12));
    var isi=function(){Object.keys(pilih).forEach(function(id){var d=el('bnf_'+id);if(!d)return;var F=pilih[id];if(!F.length){d.innerHTML='<div class="bnph wide">foto belum ada di folder "Foto Jembatan PJN 2"</div>';return;}
      d.innerHTML=F.map(function(f){return FTJ.img[f.id]?'<img src="'+FTJ.img[f.id]+'" title="'+esc(f.nama)+'">':'<div class="bnph">…</div>';}).join('')+[0,1,2,3].slice(F.length).map(function(){return '<div class="bnph">–</div>';}).join('');});};
    isi();
    return grup.reduce(function(pr,g){return pr.then(function(){return jbPanggil('getFotoJbtGambar',[g,320]).then(function(s){var x=JSON.parse(s||'{}');Object.keys(x).forEach(function(k){FTJ.img[k]=x[k];});isi();});});},Promise.resolve());
  }).catch(function(e){console.warn('foto jembatan',e);});}
function bnPie(){var B=window._BN;if(!B)return;chart('bnP',{type:'doughnut',data:{labels:BN_K.map(function(k){return BN_N[k];}),datasets:[{data:BN_K.map(function(k){return B.tot.c[k];}),backgroundColor:BN_K.map(function(k){return BN_C[k];}),borderColor:'#fff',borderWidth:2}]},
  options:{cutout:'58%',onClick:function(e,els){if(els.length)donatBn(els[0].index);},plugins:{legend:{position:'bottom'},tooltip:{callbacks:{label:function(c){return c.label+': '+c.raw+' jembatan ('+f2(B.tot.n?c.raw/B.tot.n*100:0,1)+'%)';}}}}}});}

/* ================================================================ v4.12: tabel popup donat, segmen per kondisi, daftar jembatan tersaring, sorot di peta kartu */
function popTabel(judul,kol,rows,klik,nama,xls){window._PT={klik:klik,xls:xls,nama:nama};
  bukaKecil('<h3>'+judul+' <span class="note" style="font-style:normal">('+rows.length+')</span> '+(xls?'<button class="btn sm" onclick="unduhPT()">⬇ Excel</button>':'')+'</h3>'+
    (rows.length?'<div class="tbl" style="max-height:62vh"><table><tr>'+kol.map(function(k){return '<th'+(k.r?' class="r"':'')+'>'+k.h+'</th>';}).join('')+'</tr>'+
      rows.map(function(r,i){return '<tr style="cursor:pointer" onclick="ptKlik('+i+')">'+r.map(function(v,j){return '<td'+(kol[j].r?' class="r"':'')+'>'+v+'</td>';}).join('')+'</tr>';}).join('')+'</table></div><div class="note" style="margin-top:4px">Klik baris untuk menuju lokasinya di peta.</div>'
    :'<div class="note">Tidak ada data.</div>'));}
function ptKlik(i){var P=window._PT;tutup3();if(P&&P.klik)setTimeout(function(){P.klik(i);},60);}
function unduhPT(){var P=window._PT;if(P&&P.xls)unduhXlsx(P.nama.replace(/[^\w\-]+/g,'_')+'.xlsx',[{nama:'Data',baris:P.xls}]);}
/* donat kondisi jembatan */
function donatJbt(i){var S=window._JS;if(!S)return;var k=i<6?i:null,L2=S.L.filter(function(j){return k==null?j.k==null:j.k===k;}).sort(function(a,b){return (b.p||0)-(a.p||0);});
  var nm=k==null?'Tidak ada data':k+' '+KJN[k];
  popTabel('Jembatan kondisi <span class="chip" style="background:'+(k==null?'#94A3B8':KJ[k])+';color:#fff">'+nm+'</span>',[{h:'Nama'},{h:'Ruas'},{h:'PPK'},{h:'Panjang (m)',r:1},{h:'Lebar (m)',r:1},{h:'Inspeksi'}],
    L2.map(function(j){return ['<b>'+esc(j.n)+'</b>'+(j.box?' <span class="note">box</span>':''),j.r,esc(j.ppk||''),f2(j.p,1),j.lb?f2(j.lb,1):'–',j.ins?tg(j.ins):'–'];}),
    function(x){zoomJbt(L2[x].id);},'Jembatan_kondisi_'+nm,[['ID','Nama','Ruas','PPK','Panjang m','Lebar m','Kondisi','Inspeksi','Lintang','Bujur']].concat(L2.map(function(j){return [j.id,j.n,j.r,j.ppk,j.p,j.lb,nm,j.ins||'',j.lat,j.lon];})));}
/* donat kelas lebar (bottleneck) */
function donatBn(i){var B=window._BN;if(!B)return;var k=BN_K[i],L2=B.A.filter(function(d){return d.k===k;}).sort(function(a,b){return a.lb-b.lb;});
  popTabel('Jembatan lebar lantai <span class="chip" style="background:'+BN_C[k]+';color:#fff">'+BN_N[k]+'</span>',[{h:'Nama'},{h:'Ruas'},{h:'PPK'},{h:'Panjang (m)',r:1},{h:'Lebar (m)',r:1},{h:'Kondisi'}],
    L2.map(function(d){var j=d.j;return ['<b>'+esc(j.n)+'</b>',j.r,esc(j.ppk||''),f2(j.p,1),d.lb?f2(d.lb,1)+(d.kor?' *':''):'–',j.k==null?'–':j.k+' '+KJN[j.k]];}),
    function(x){zoomJbt(L2[x].j.id);},'Jembatan_lebar_'+BN_N[k],[['ID','Nama','Ruas','PPK','Panjang m','Lebar m','Lebar dikoreksi','Kondisi','Lintang','Bujur']].concat(L2.map(function(d){return [d.j.id,d.j.n,d.j.r,d.j.ppk,d.j.p,d.lb,d.kor?'ya':'',d.j.k,d.j.lat,d.j.lon];})));}
/* segmen jalan per kondisi (segmen 100 m berurutan dengan kondisi sama digabung) */
function segKondisi(per,cak,set){var meta=ruasMeta(),out=[];
  Object.keys(KON.ruas||{}).forEach(function(id){var r=meta[id],k=KON.ruas[id];if(!r||!dalamCakupan(r,cak)||!k.v[per])return;var a=k.v[per],run=null,pv=perSebelum(per),b=pv&&k.v[pv]?k.v[pv]:null;
    var tutup=function(){if(run){run.iri=run.iriS/run.km;out.push(run);run=null;}};
    for(var i=0;i<k.n;i++){var c=kelasDari(a[i]);if(!c||set.indexOf(c)<0){tutup();continue;}var l=(k.l[i]||100)/1000,pr=KON.prog&&KON.prog.d[id]&&KON.prog.d[id][i];
      if(run&&run.k===c&&run.b===i){run.b=i+1;run.km+=l;run.iriS+=a[i]/10*l;if(b&&b[i]>80)run.burukLalu++;if(pr&&run.prog.indexOf(pr[1])<0)run.prog.push(pr[1]);}
      else{tutup();run={id:id,nama:r.nama,ppk:r.ppk,k:c,a:i,b:i+1,km:l,iriS:a[i]/10*l,burukLalu:b&&b[i]>80?1:0,prog:pr?[pr[1]]:[]};}}
    tutup();});
  return out.sort(function(x,y){return String(x.id).localeCompare(String(y.id))||x.a-y.a;});}
function donatJalan(i){var S=window._KS;if(!S)return;var set=KS.mode==='kondisi'?[KLS[i]]:(i===0?['B','S']:['RR','RB']),per=S.per,L2=segKondisi(per,cakAwal(),set).sort(function(a,b){return b.km-a.km;});
  var nm=KS.mode==='kondisi'?KJLN[KLS[i]]:(i===0?'Mantap':'Tidak mantap');
  popTabel('Segmen jalan <b>'+nm+'</b> · IRI '+esc(per),[{h:'Ruas'},{h:'PPK'},{h:'STA'},{h:'Panjang (km)',r:1},{h:'IRI rata²',r:1},{h:'Kondisi'}],
    L2.map(function(s){return ['<b>'+s.id+'</b> '+esc(trunc(s.nama,30)),esc(s.ppk||''),staTeks(s.a)+' – '+staTeks(s.b),f2(s.km,2),f2(s.iri,1),'<span class="chip" style="background:'+KJL[s.k]+';color:#fff">'+KJLN[s.k]+'</span>'];}),
    function(x){var s=L2[x];zoomSegR(s.id,s.a,s.b,s);},'Segmen_'+nm+'_'+per,[['Link ID','Ruas','PPK','STA dari','STA ke','Panjang km','IRI rata2','Kondisi']].concat(L2.map(function(s){return [s.id,s.nama,s.ppk,staTeks(s.a),staTeks(s.b),s.km,s.iri,KJLN[s.k]];})));}
function donatLsr(i){var st=LSR_ST[i],L2=(window._LSL||[]).filter(function(t){return t.st===st;});
  popTabel('Titik longsoran <span class="chip" style="background:'+LSR_C[st]+';color:#fff">'+LSR_N[st]+'</span>',[{h:'Lokasi'},{h:'Ruas'},{h:'PPK'},{h:'Panjang (m)',r:1},{h:st==='belum'?'Rencana · DED':'Penanganan'}],
    L2.map(function(t){return ['<b>'+esc(lsrJudul(t))+'</b>',esc(trunc(lsrRuasNama(t),34)),esc(t.ppk||''),t.p?f2(t.p,0):'–',esc(st==='belum'?lsrRencanaTeks(t):lsrIsiTeks(t))||'–'];}),
    function(x){zoomLsr(L2[x].i);},'Longsoran_'+LSR_N[st],[['ID','Lokasi','Ruas','PPK','Panjang m','Status','Penanganan','Rencana/DED','Lintang','Bujur']].concat(L2.map(function(t){return [t.id,lsrJudul(t),lsrRuasNama(t),t.ppk,t.p,LSR_N[t.st],lsrIsiTeks(t),lsrRencanaTeks(t),t.lat,t.lon];})));}
/* sorot segmen di peta kemantapan */
function zoomSegR(id,a,b,s){var T=titikSta(id),m=window._KMAP;if(!T||!m)return;var p=[];for(var i=a;i<=b;i++)if(T[i])p.push(T[i]);if(!p.length)return;
  if(window._KSH)m.removeLayer(window._KSH);window._KSH=L.layerGroup().addTo(m);
  L.polyline(p,{color:'#FFEB3B',weight:12,opacity:.8}).addTo(window._KSH);L.polyline(p,{color:s?KJL[s.k]:'#DC2626',weight:5}).addTo(window._KSH);
  if(p.length>1)m.fitBounds(p,{padding:[40,40],maxZoom:16});else m.setView(p[0],15);
  var mid=p[Math.floor(p.length/2)],r=ruasMeta()[id]||{};el('kMapJ').scrollIntoView({behavior:'smooth',block:'center'});
  setTimeout(function(){L.popup({maxWidth:320}).setLatLng(mid).setContent('<b>'+esc(r.nama||id)+'</b><br>Ruas '+id+' · '+esc(r.ppk||'')+'<br>STA '+staTeks(a)+' – '+staTeks(b)+(s?'<br>'+KJLN[s.k]+' · '+f2(s.km,2)+' km · IRI rata² '+f2(s.iri,1)+(s.prog&&s.prog.length?'<br>Penanganan: '+esc(s.prog.join(', ')):''):'')+arahLink(mid[0],mid[1])).openOn(m);},400);}
/* tabel segmen per kondisi di halaman Kemantapan */
function segTabelHtml(){var P=KON.periode||[];if(!KS.segPer||P.indexOf(KS.segPer)<0)KS.segPer=P[P.length-1];if(!KS.sf)KS.sf={B:0,S:0,RR:1,RB:1};
  return '<div class="card" style="margin-top:10px" id="kSegC"><h3>Segmen per kondisi <button class="btn sm" onclick="unduhSeg()">⬇ Excel</button></h3>'+
    '<div class="kbar" style="margin-bottom:6px">IRI <select onchange="KS.segPer=this.value;isiSegTabel()">'+P.slice().reverse().map(function(p,i){return '<option value="'+p+'" '+(p===KS.segPer?'selected':'')+'>'+p+(i?'':' (terakhir)')+'</option>';}).join('')+'</select> '+
    KLS.map(function(c){return '<label class="plc"><input type="checkbox" '+(KS.sf[c]?'checked':'')+' onchange="KS.sf.'+c+'=this.checked?1:0;isiSegTabel()"><i style="background:'+KJL[c]+'"></i>'+KJLN[c]+'</label>';}).join('')+
    ' <select id="kSegR" onchange="KS.segR=this.value;isiSegTabel()" style="max-width:240px"></select></div><div id="kSeg"></div></div>';}
function isiSegTabel(){if(!el('kSeg'))return;var PP=KON.periode||[];if(!KS.segPer||PP.indexOf(KS.segPer)<0)KS.segPer=PP[PP.length-1];var set=KLS.filter(function(c){return KS.sf[c];}),cak=cakAwal(),A=segKondisi(KS.segPer,cak,set);
  var rs={};A.forEach(function(s){rs[s.id]=s.id+' '+s.nama;});if(KS.segR&&!rs[KS.segR])KS.segR='';
  el('kSegR').innerHTML='<option value="">Semua ruas</option>'+Object.keys(rs).sort().map(function(k){return '<option value="'+k+'" '+(k===KS.segR?'selected':'')+'>'+esc(trunc(rs[k],40))+'</option>';}).join('');
  if(KS.segR)A=A.filter(function(s){return s.id===KS.segR;});window._SEG=A;
  var km=A.reduce(function(t,s){return t+s.km;},0);
  el('kSeg').innerHTML='<div class="note" style="margin-bottom:4px">'+A.length+' segmen · '+f2(km,2)+' km · segmen 100 m berurutan dengan kondisi sama digabung · klik baris untuk menuju peta'+(KS.segPer!==periodeAktif()?' (peta menampilkan IRI '+esc(periodeAktif())+')':'')+'</div>'+
    (A.length?'<div class="tbl" style="max-height:420px"><table><tr><th>Ruas</th><th class="hph">PPK</th><th>STA</th><th class="r">km</th><th class="r">IRI rata²</th><th>Kondisi</th><th class="hph">Penanganan '+(KON.prog&&KON.prog.tahun||'')+'</th></tr>'+
      A.slice(0,600).map(function(s,i){return '<tr style="cursor:pointer" onclick="var s=window._SEG['+i+'];zoomSegR(s.id,s.a,s.b,s)"><td><b>'+s.id+'</b> '+esc(trunc(s.nama,32))+'</td><td class="hph">'+esc(s.ppk||'')+'</td><td>'+staTeks(s.a)+' – '+staTeks(s.b)+'</td><td class="r">'+f2(s.km,2)+'</td><td class="r">'+f2(s.iri,1)+'</td><td><span class="chip" style="background:'+KJL[s.k]+';color:#fff">'+KJLN[s.k]+'</span></td><td class="hph">'+esc(s.prog.join(', ')||'–')+'</td></tr>';}).join('')+'</table></div>'+(A.length>600?'<div class="note">600 pertama ditampilkan; lengkap di unduhan Excel.</div>':'')
    :'<div class="note">Tidak ada segmen dengan kondisi terpilih.</div>');}
function unduhSeg(){var A=window._SEG||[];unduhXlsx('Segmen_kondisi_'+KS.segPer+'.xlsx',[{nama:'Segmen',baris:[['Link ID','Ruas','PPK','STA dari','STA ke','Panjang km','IRI rata2 '+KS.segPer,'Kondisi','Penanganan']].concat(A.map(function(s){return [s.id,s.nama,s.ppk,staTeks(s.a),staTeks(s.b),s.km,s.iri,KJLN[s.k],s.prog.join(', ')];}))}]);}
/* daftar jembatan tersaring */
function isiJbList(){if(!el('jbList'))return;var S=window._JS,f=KS.fk==null?'':KS.fk,q=(KS.fq||'').toLowerCase(),thKini=(M&&M.tahun)||new Date().getFullYear();
  var Lj=S.L.filter(function(j){return (f===''||(f==='n'?j.k==null:f==='3-5'?j.k>=3:f==='4-5'?j.k>=4:f==='belum'?!j.ins:f==='lama'?(j.ins&&+String(j.ins).slice(0,4)<=thKini-2):String(j.k)===f))&&(!q||String(j.n).toLowerCase().indexOf(q)>=0||String(j.id).indexOf(q)>=0);}).sort(function(a,b){return (b.k==null?-1:b.k)-(a.k==null?-1:a.k)||(b.p||0)-(a.p||0);});
  var nLama=S.L.filter(function(j){return j.ins&&+String(j.ins).slice(0,4)<=thKini-2;}).length;
  el('jbList').innerHTML='<div class="note" style="margin:2px 0 4px">'+Lj.length+' jembatan · klik baris untuk menuju peta'+(nLama?' · <span class="wrn"><b>'+nLama+' jembatan</b> dengan inspeksi lama (≤ '+(thKini-2)+')</span>':'')+'</div><div class="tbl" style="max-height:460px"><table><tr><th>Nama</th><th class="hph">ID / No</th><th>Ruas</th><th>PPK</th><th class="hph">KM</th><th class="r">Panjang</th><th class="r hph">Bentang</th><th class="hph">Tipe</th><th class="r">Kondisi</th><th class="hph">Inspeksi</th><th class="hph">Paket</th></tr>'+
    Lj.map(function(j){var pk=PETA.paket?Object.keys(PETA.paket).filter(function(k){var x=PETA.paket[k];return x.jbt===j.id||(x.ruas&&x.ruas.indexOf(j.r)>=0&&j.k>=3);}):[];
      var thIns=j.ins?+String(j.ins).slice(0,4):0,insLama=thIns&&thIns<=thKini-2;
      return '<tr style="cursor:pointer" onclick="zoomJbt(\''+j.id+'\')"><td><b>'+esc(j.n)+'</b>'+(j.box?' <span class="note">box/deker</span>':'')+'</td><td class="hph">'+j.id+' / '+esc(j.no)+'</td><td>'+j.r+'</td><td>'+esc(j.ppk||'')+'</td><td class="hph">'+esc(j.km||'')+'</td><td class="r">'+f2(j.p,1)+'</td><td class="r hph">'+(j.bt||'–')+'</td><td class="hph">'+esc(j.ba||'')+'</td>'+
        '<td class="r"><span class="chip" style="background:'+(j.k==null?'#94A3B8':KJ[j.k])+';color:#fff">'+(j.k==null?'–':j.k+' '+KJN[j.k])+'</span></td><td class="hph">'+(j.ins?tg(j.ins)+(insLama?' <span class="chip c-warn" title="Perlu pemutakhiran inspeksi BMS">lama</span>':''):'<i class="note">Tidak ada data</i>')+'</td><td class="hph">'+pk.map(function(k){return '<a href="javascript:void(0)" onclick="event.stopPropagation();kartu(\''+k+'\')">'+k+'</a>';}).join(' ')+'</td></tr>';}).join('')+'</table></div>';}
function jbFilterHtml(){var f=KS.fk==null?'':KS.fk,o=function(v,l){return '<option value="'+v+'" '+(f===v?'selected':'')+'>'+l+'</option>';};
  return '<div class="kbar" style="margin-top:10px"><b class="lbl" style="margin:0">Daftar jembatan</b> <select onchange="KS.fk=this.value;isiJbList()">'+o('','Semua kondisi')+o('4-5','Kritis & Rusak Berat (4–5)')+o('3-5','Tidak mantap (3–5)')+o('belum','Belum Inspeksi (tanpa tanggal)')+o('lama','Inspeksi lama (≥ 2 thn)')+KJN.map(function(n,i){return o(String(i),i+' '+n);}).join('')+o('n','Tidak ada data')+'</select> '+
    '<input type="search" placeholder="cari nama / ID" value="'+esc(KS.fq||'')+'" oninput="KS.fq=this.value;clearTimeout(window._jbT);window._jbT=setTimeout(isiJbList,250)" style="max-width:180px"></div><div id="jbList"></div>';}
/* kartu paket: sorot ruas / segmen / titik di peta kartu */
function kartuPeta(){var m=window._KMP;if(!m||!el('kMap'))return null;if(window._KMPS)m.removeLayer(window._KMPS);window._KMPS=L.layerGroup().addTo(m);el('kMap').scrollIntoView({behavior:'smooth',block:'center'});return m;}
function sorotRuasKartu(id){var r=(PETA.ruas||[]).filter(function(x){return x.id===id;})[0],m=kartuPeta();if(!r||!m)return;var g=garisRuas(r),b=[];
  g.forEach(function(l){L.polyline(l,{color:'#FFEB3B',weight:12,opacity:.75}).addTo(window._KMPS);L.polyline(l,{color:'#1F3864',weight:4}).addTo(window._KMPS);b=b.concat(l);});
  if(b.length){m.fitBounds(b,{padding:[20,20]});var mid=b[Math.floor(b.length/2)];setTimeout(function(){L.popup({maxWidth:300}).setLatLng(mid).setContent(popRuas(r)+arahLink(mid[0],mid[1])).openOn(m);},450);}}
function sorotSegKartu(id,hm){var T=titikSta(id),m=kartuPeta();if(!T||!m)return;var p=[T[hm],T[hm+1]].filter(function(x){return x;});if(!p.length)return;
  L.polyline(p.length>1?p:[p[0],p[0]],{color:'#FFEB3B',weight:14,opacity:.85}).addTo(window._KMPS);m.setView(p[0],16);
  setTimeout(function(){L.popup({maxWidth:300}).setLatLng(p[0]).setContent(popSegmen(id,{lat:p[0][0],lng:p[0][1]})).openOn(m);},450);}
function sorotTitikKartu(lat,lon,html){var m=kartuPeta();if(!m)return;L.circleMarker([lat,lon],{radius:14,color:'#FFEB3B',weight:5,fill:false}).addTo(window._KMPS);m.setView([lat,lon],16);
  setTimeout(function(){L.popup({maxWidth:300}).setLatLng([lat,lon]).setContent(html).openOn(m);},450);}
function sorotJbtKartu(id){var j=(PETA.jbt||[]).filter(function(x){return x.id===id;})[0];if(j)sorotTitikKartu(j.lat,j.lon,popJbt(j));}
function sorotLsrKartu(id){var t=lsrGab().filter(function(x){return x.id===id;})[0];if(t)sorotTitikKartu(t.lat,t.lon,popLsr(t));}

/* ================================================================ v4.14 REKONSILIASI SP2D vs REALISASI iEMON */
function keuPaket(kd){tutup3();tutup();PKT=kd;go('keuangan');}
function kurvaPaket(kd){tutup3();kartu(kd);setTimeout(function(){var c=el('kK');if(c)c.scrollIntoView({behavior:'smooth',block:'center'});},700);}
function sp2dKartu(kd){tutup3();kartu(kd);setTimeout(function(){var c=el('kSp2d');if(c)c.scrollIntoView({behavior:'smooth',block:'center'});},700);}
function bolehTerimaRekon(){return !GS||(SES&&(SES.peran==='admin'||SES.peran==='pimpinan'));}
function rekonSp2d(kd,fokus){var p=M.paket.filter(function(x){return x.kode===kd;})[0];if(!p)return;var K=M.keuangan||{},BL=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  var awal=K.spmAwal?new Date(K.spmAwal):null,akhir=K.spmAkhir?new Date(K.spmAkhir):null,m0=awal?awal.getMonth():0,tgD=new Date(M.tglData),mD=tgD.getFullYear()>M.tahun?11:tgD.getMonth();
  var pk=(p.kurva&&p.kurva.pk)||[],realBln=BL.map(function(_,i){var c=pk[i]||0,pr=i?(pk[i-1]||0):0;return i>mD?null:(c-pr)/100*p.pagu;});
  var sp=p.spmBulan||[],periode=p.real-p.rbase,tol=p.rekonTol||Math.max(1e6,5/100*Math.max(periode,p.sp2d));
  var kum=0,kumS=0,rows=[],mulaiBeda=null;
  for(var i=m0;i<=mD;i++){var r=i===m0?Math.max(0,(pk[i]||0)/100*p.pagu-p.rbase):realBln[i]||0;kum+=r;kumS+=sp[i]||0;var d=kumS-kum;if(mulaiBeda===null&&Math.abs(d)>tol)mulaiBeda=i;rows.push([BL[i],r,sp[i]||0,kumS-kum]);}
  var sebab=[];
  if(akhir&&tgD-akhir>2*864e5)sebab.push('Tabel SPM hanya berisi SP2D s.d. <b>'+tg(K.spmAkhir)+'</b>, sedangkan data iEmon per <b>'+tg(M.tglData)+'</b>. SP2D yang terbit setelah '+tg(K.spmAkhir)+' belum masuk tabel SPM → unduh ulang tabel SPM terbaru.');
  if(p.selRek<0)sebab.push('Realisasi iEmon <b>lebih besar</b> dari SP2D: kemungkinan realisasi sudah diinput di iEmon sebelum SP2D terbit, atau SP2D tercatat dengan kode paket lain.');
  if(p.selRek>0)sebab.push('SP2D <b>lebih besar</b> dari realisasi iEmon: kemungkinan realisasi keuangan di iEmon belum diperbarui setelah SP2D terbit.');
  if(p.spProses)sebab.push('Ada SPM belanja paket ini yang <b>belum ber-SP2D</b> (dalam proses): Rp '+M_(p.spProses)+'.');
  if(p.spNon)sebab.push('Ada SP2D <b>non-belanja</b> (UP/TUP/potongan) dengan kode paket ini: Rp '+M_(p.spNon)+' – tidak dihitung sebagai belanja.');
  if(p.rbase>0&&awal)sebab.push('Realisasi sebelum '+tg(K.spmAwal)+' (Rp '+M_(p.rbase)+', mis. uang muka awal tahun) tidak dibandingkan karena tabel SPM baru mulai tanggal itu.');
  var st=p.r2terima?'<div class="msg ok" style="margin:6px 0">✓ <b>Penjelasan diterima</b> oleh '+esc(p.r2terima.oleh)+' ('+tg(p.r2terima.tgl)+') untuk selisih Rp '+M_(p.r2terima.selisih)+': '+esc(p.r2terima.alasan)+'<br><span class="note">Peringatan R2 menjadi info dan tidak mengurangi skor. Batal otomatis bila selisih berubah > Rp '+M_(tol)+'.</span></div>'
    :p.r2batal?'<div class="msg err" style="margin:6px 0">Penjelasan '+esc(p.r2batal.oleh)+' ('+tg(p.r2batal.tgl)+') untuk selisih Rp '+M_(p.r2batal.selisih)+' <b>batal otomatis</b> karena selisih sekarang Rp '+M_(p.selRek)+'.</div>':'';
  var dS=p.daftarSp2d||[];
  bukaKecil('<h3>Rekonsiliasi SP2D – '+esc(p.kode)+'</h3><div class="note">'+esc(p.nama)+' · '+esc(ppkPendek(p.ppk))+'</div>'+st+
    '<div class="lbl" style="margin-top:8px">Ringkasan hitungan</div><div class="tbl"><table class="rkt">'+
    '<tr><td>Realisasi keuangan iEmon (per '+tg(M.tglData)+')</td><td class="r">'+rp(p.real)+'</td></tr>'+
    '<tr><td>− realisasi sebelum tabel SPM ('+(awal?tg(K.spmAwal):'–')+')</td><td class="r">'+rp(p.rbase)+'</td></tr>'+
    '<tr class="tot"><td>= Realisasi iEmon pada periode tabel SPM</td><td class="r">'+rp(periode)+'</td></tr>'+
    '<tr class="tot"><td>Σ SP2D belanja di tabel SPM ('+p.nSp2d+' SP2D, s.d. '+(akhir?tg(K.spmAkhir):'–')+')</td><td class="r">'+rp(p.sp2d)+'</td></tr>'+
    '<tr><td><b>Selisih SP2D − realisasi</b></td><td class="r"><b class="'+(p.r2&&!p.r2terima?'neg':'')+'">'+rp(p.selRek)+'</b></td></tr>'+
    '<tr><td class="note">Toleransi (maks Rp 1 juta atau '+(M.param&&M.param.rekon||5)+'%)</td><td class="r note">'+rp(tol)+'</td></tr></table></div>'+
    '<div class="lbl" style="margin-top:8px">Per bulan (kumulatif sejak tabel SPM)</div><div class="tbl" style="max-height:260px"><table><tr><th>Bulan</th><th class="r">Realisasi iEmon</th><th class="r">SP2D</th><th class="r">Selisih kumulatif</th></tr>'+
    rows.map(function(r,i){var b=Math.abs(r[3])>tol;return '<tr'+(b?' style="background:#FDECEA"':'')+'><td>'+r[0]+(i===0&&p.rbase?' <span class="note">(sejak '+tg(K.spmAwal)+')</span>':'')+'</td><td class="r">'+f2(r[1],0)+'</td><td class="r">'+f2(r[2],0)+'</td><td class="r'+(b?' neg':'')+'">'+f2(r[3],0)+'</td></tr>';}).join('')+'</table></div>'+
    (mulaiBeda!==null?'<div class="note">Selisih melewati toleransi mulai bulan <b>'+BL[mulaiBeda]+'</b> – periksa SP2D/realisasi bulan itu.</div>':'')+
    '<div class="lbl" style="margin-top:8px">Kemungkinan penyebab</div><ul class="rks">'+(sebab.map(function(x){return '<li>'+x+'</li>';}).join('')||'<li>Tidak ada petunjuk otomatis.</li>')+'</ul>'+
    '<div class="lbl" id="rkDaftar" style="margin-top:8px">Daftar SP2D ('+dS.length+') <button class="btn sm" onclick="unduhSp2dPaket(\''+kd+'\')">⬇ Excel</button></div><div class="tbl" style="max-height:240px"><table><tr><th>Tanggal</th><th>No SP2D</th><th>Akun</th><th class="r">Nilai</th></tr>'+
    (dS.map(function(s){return '<tr><td>'+tg(s.tgl)+'</td><td>'+esc(s.no)+'</td><td class="note">'+(s.akun||[]).map(function(a){return esc(a[0])+(s.akun.length>1?': '+f2(a[1],0):'');}).join('<br>')+'</td><td class="r">'+f2(s.nil,0)+'</td></tr>';}).join('')||'<tr><td colspan="4" class="note">Belum ada SP2D di tabel SPM</td></tr>')+'</table></div>'+
    '<div class="kbar" style="margin-top:10px;flex-wrap:wrap;gap:6px"><button class="btn sm" onclick="sp2dKartu(\''+kd+'\')">📄 SP2D di kartu paket</button><button class="btn sm" onclick="keuPaket(\''+kd+'\')">💰 Halaman Keuangan</button><button class="btn sm" onclick="kurvaPaket(\''+kd+'\')">📈 Kurva S paket</button>'+
      ((p.flags||[]).indexOf('R2')>=0&&typeof bukaTL==='function'?'<button class="btn sm" onclick="tutup3();bukaTL(\''+kd+'\',\'R2\')">✎ Tindak lanjut</button>':'')+
      (bolehTerimaRekon()&&p.r2&&!p.r2info?(p.r2terima?'<button class="btn sm o" onclick="terimaRekon(\''+kd+'\',1)">Batalkan penjelasan</button>':'<button class="btn sm g" onclick="formTerimaRekon(\''+kd+'\')">✓ Penjelasan diterima…</button>'):'')+'</div>');
  if(fokus==='daftar')setTimeout(function(){var e=el('rkDaftar');if(e)e.scrollIntoView({block:'start'});},100);}
function unduhSp2dPaket(kd){var p=M.paket.filter(function(x){return x.kode===kd;})[0];var R=[['Tanggal','No SP2D','Akun','Nilai akun','Nilai SP2D']];(p.daftarSp2d||[]).forEach(function(s){(s.akun&&s.akun.length?s.akun:[['',s.nil]]).forEach(function(a,i){R.push([s.tgl,s.no,a[0],a[1],i?'':s.nil]);});});unduhXlsx('SP2D_'+kd+'.xlsx',[{nama:'SP2D',baris:R}]);}
function formTerimaRekon(kd){var p=M.paket.filter(function(x){return x.kode===kd;})[0];
  bukaKecil('<h3>Penjelasan diterima – '+esc(kd)+'</h3><div class="note">Selisih sekarang <b>'+rp(p.selRek)+'</b>. Setelah disimpan, peringatan R2 menjadi info dan tidak memotong skor (berlaku pada Perbarui data berikutnya). Penanda batal otomatis bila selisih berubah melebihi toleransi.</div>'+
    '<textarea id="rkAl" rows="4" style="width:100%;margin-top:8px" placeholder="mis. SP2D termin 5 tgl 20 Nov belum masuk tabel SPM; sudah dicek di SPAN"></textarea><div id="rkMsg"></div>'+
    '<div style="text-align:right;margin-top:8px"><button class="btn" onclick="rekonSp2d(\''+kd+'\')">Batal</button> <button class="btn g" onclick="terimaRekon(\''+kd+'\')">Simpan</button></div>');}
function terimaRekon(kd,batal){var p=M.paket.filter(function(x){return x.kode===kd;})[0],al=batal?'':(el('rkAl')?el('rkAl').value.trim():'');
  if(!batal&&al.length<10){el('rkMsg').innerHTML='<div class="msg err">Tuliskan penjelasan minimal 10 karakter.</div>';return;}
  var ok=function(s){var o=JSON.parse(s||'{}');if(batal){delete p.r2terima;}else p.r2terima={alasan:al,oleh:o.oleh||'Anda',tgl:o.tgl||new Date().toISOString().slice(0,10),selisih:p.selRek};
    rekonSp2d(kd);toast(batal?'Penjelasan dibatalkan':'Penjelasan diterima – berlaku penuh pada Perbarui data berikutnya');};
  if(GS){google.script.run.withSuccessHandler(ok).withFailureHandler(function(e){alert(e.message||e);}).simpanRekonTerima(CRED(),{kode:kd,selisih:p.selRek,alasan:al,batal:batal?1:0});return;}
  ok('{"oleh":"Admin Uji"}');}

/* ---------- unduh xlsx (ExcelJS dari CDN) */
function muatSkrip(urls){return new Promise(function(res,rej){var i=0;(function next(){if(i>=urls.length){rej(new Error('Pustaka tidak dapat dimuat – periksa koneksi internet.'));return;}var s=document.createElement('script');s.src=urls[i++];s.onload=res;s.onerror=next;document.head.appendChild(s);})();});}
function pakaiExcelJS(){return window.ExcelJS?Promise.resolve():muatSkrip(['https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js','https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js']);}
function unduhBlob(nama,blob){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nama;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},4000);}
function unduhXlsx(nama,sheets){
  pakaiExcelJS().then(function(){
    var wb=new ExcelJS.Workbook();wb.creator='SASANDO';
    sheets.forEach(function(s){var ws=wb.addWorksheet(s.nama.slice(0,31)),h0=(s.baris[0]||[]).map(function(x){return /lintang|bujur|^lat|^lon|latitude|longitude|koordinat/i.test(String(x||''));});s.baris.forEach(function(r,ri){ws.addRow(r.map(function(v,ci){return v===undefined?null:(typeof v==='number'?(ri&&h0[ci]?v:Math.round(v*1000)/1000):v);}));});h0.forEach(function(k,ci){if(k){var c=ws.getColumn(ci+1);c.numFmt='0.000000##########';}});/* v4.61: koordinat tidak dibulatkan – seluruh desimal sumber */
      ws.getRow(1).font={bold:true,color:{argb:'FFFFFFFF'}};ws.getRow(1).fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF1F3864'}};ws.views=[{state:'frozen',ySplit:1}];
      ws.columns.forEach(function(c,i){var w=10;c.eachCell({includeEmpty:false},function(x){w=Math.max(w,Math.min(50,String(x.value==null?'':x.value).length+2));});c.width=h0[i]?Math.max(w,16):w;});});
    return wb.xlsx.writeBuffer();
  }).then(function(buf){unduhBlob(nama,new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));})
  .catch(function(e){alert(e.message||e);});
}

/* ================================================================ BERANDA: ringkasan kemantapan + peta pekerjaan */
/* v4.7: Beranda – peta (½) + ringkasan pelaksanaan (½) di atas; kemantapan di paling bawah */
function berandaAtasHtml(pk){
  return '<div class="grid g2 batas" style="margin-top:12px">'+
    '<div class="card bcard"><h3>Kurva S keuangan &amp; fisik (kumulatif %)<a href="#kurva">detail ›</a></h3><div style="height:300px"><canvas id="cK"></canvas></div>'+legKurva()+'</div>'+
    berandaPelaksanaanHtml(pk)+'</div>';
}
function berandaPelaksanaanHtml(pk){
  var kel=pk.filter(function(p){return p.kontraktual;});
  var tahap=function(t){return kel.filter(function(p){return tahapOf(p)===t;});};
  var bel=kel.filter(function(p){return p.bk;});
  var tl=[['Total kontraktual','kontraktual',kel,'pagu Rp '+M_(sum(kel,'pagu')),'#17A2B8'],
    ['Terkontrak','terkontrak',tahap('Terkontrak'),'nilai kontrak Rp '+M_(sum(tahap('Terkontrak'),'nilaiKontrak')),'#28A745'],
    ['Persiapan kontrak','persiapan',tahap('Persiapan Kontrak'),'','#6F42C1'],['Proses lelang','lelang',tahap('Proses Lelang'),'','#E0A800'],['Belum lelang','belum',tahap('Belum Lelang'),'','#6C757D']];
  var swk=pk.filter(function(p){return p.kel==='Swakelola';}),dkm=pk.filter(function(p){return /dukman/i.test(p.kel);}),wf=function(L){var g=sum(L,'pagu');return g?L.reduce(function(a,p){return a+p.fis*p.pagu;},0)/g:0;};
  return '<div class="card bcard bplk"><h3>Pelaksanaan Kontraktual &amp; Swakelola <span class="note" style="font-style:normal">klik kotak untuk daftar paket</span></h3><div class="lbl">Kontraktual</div><div class="plk">'+
     tl.map(function(t){return '<div onclick="go(\'paket\',\''+t[1]+'\')" style="cursor:pointer;background:'+t[4]+'"><div class="t">'+t[0]+'</div><div class="n">'+t[2].length+' <small>paket</small></div><div class="s">'+t[3]+'</div></div>';}).join('')+'</div>'+
     (bel.length?'<div class="note" style="margin-top:6px">'+bel.length+' paket kontraktual belum terkontrak – klik kotak Persiapan / Proses lelang / Belum lelang untuk melihat daftarnya.</div>':'<div class="note" style="margin-top:6px">Semua paket kontraktual sudah berkontrak.</div>')+
     '<div class="lbl" style="margin-top:12px">Swakelola &amp; non-kontraktual</div><div class="rwk">'+[['Swakelola','swakelola',swk,'#6D28D9'],['Dukman &amp; Duknis','dukman',dkm,'#64748B']].map(function(t){return '<div style="background:'+t[3]+'" onclick="go(\'paket\',\''+t[1]+'\')"><div class="t">'+t[0]+'</div><div class="n">'+t[2].length+' <small style="font-size:12px">paket</small></div><div class="s">pagu Rp '+M_(sum(t[2],'pagu'))+' · realisasi Rp '+M_(sum(t[2],'real'))+' · fisik '+f2(wf(t[2]))+'%</div></div>';}).join('')+'</div></div>';
}
function berandaKemHtml(){
  return '<div class="card" style="margin-top:12px"><h3>Kemantapan Jalan &amp; Jembatan <span class="note" style="font-style:normal">klik blok / baris PPK untuk detail</span></h3><div id="bKon"><div class="load"><div class="spin"></div>Memuat…</div></div></div>';
}
function berandaKondisiHtml(){
  return '<div class="grid g2" style="margin-top:12px">'+
    '<div class="card bcard"><h3>Kemantapan Jalan &amp; Jembatan <span class="note" style="font-style:normal">klik blok / baris PPK untuk detail</span></h3><div id="bKon" style="flex:1"><div class="load"><div class="spin"></div>Memuat…</div></div></div>'+
    '<div class="card klik bcard" onclick="go(\'peta\')" title="Buka menu Peta"><h3>Peta Pekerjaan Satker <span class="note" style="font-style:normal">buka peta ›</span></h3><div id="bMap" class="bmap"></div><div id="bMapL" class="note"></div></div></div>';
}
function berandaKondisiIsi(){
  muatKP(function(){
    if(VIEW!=='beranda'||!el('bKon'))return;
    var cak=PPK==='Semua PPK'?'w2':ppkPendek(PPK),h='';
    var okJ=KON&&!KON.kosong&&(KON.periode||[]).length,okB=PETA&&!PETA.kosong&&PETA.jbt;
    var SJ=okJ?statJalan(KON.periode[KON.periode.length-1],cak):null,SB=okB?statJembatan(cak):null;
    var baris=function(L,ambang,warna,hal){return (L||[]).map(function(g){var v=g.pm;return '<div class="bkr2" title="Buka '+esc(g.nama)+'" onclick="event.stopPropagation();KS.cak=\''+esc(g.nama)+'\';go(\''+hal+'\')"><span>'+esc(g.nama)+'</span><div class="bar"><i style="width:'+(v==null?0:v)+'%;background:'+(v!=null&&v<ambang?'#DC2626':warna)+'"></i></div><b style="color:'+(v!=null&&v<ambang?'#DC2626':'#262626')+'">'+(v==null?'–':f2(v,1)+'%')+'</b></div>';}).join('');};
    h+='<div class="bkon2"><div class="bkb" onclick="go(\'kemantapan\')"><div class="bkt"><b>Jalan</b><span>'+(SJ?'IRI '+SJ.per+' · '+f2(SJ.tot.km,0)+' km':'')+'</span></div>'+
      (SJ&&SJ.tot.km?'<div class="bkin"><div class="dw"><canvas id="bdJ"></canvas><div class="dc"><b>'+f2(SJ.tot.pm,1)+'%</b>mantap</div></div><div>'+baris(SJ.grp,90,'#2E75B6','kemantapan')+'</div></div>'+
        '<div class="bksub">'+(SJ.tot.pmP!=null?'<b class="'+(SJ.tot.pm<SJ.tot.pmP?'neg':'pos')+'">'+(SJ.tot.pm<SJ.tot.pmP?'▼ ':'▲ ')+f2(Math.abs(SJ.tot.pm-SJ.tot.pmP),1)+' poin</b> dari '+SJ.prev+' · ':'')+'tidak mantap '+f2(SJ.tot.km-SJ.tot.m,1)+' km · merah &lt; 90%</div>':'<div class="note">Data IRI belum ada.</div>')+'</div>'+
      '<div class="bkb" onclick="go(\'jembatan\')"><div class="bkt"><b>Jembatan</b><span>'+(SB?'BMS · '+SB.tot.n+' jembatan':'')+'</span></div>'+
      (SB?'<div class="bkin"><div class="dw"><canvas id="bdB"></canvas><div class="dc"><b>'+(SB.tot.pm==null?'–':f2(SB.tot.pm,1)+'%')+'</b>mantap</div></div><div>'+baris(SB.grp,80,'#16A34A','jembatan')+'</div></div>'+
        '<div class="bksub">tidak mantap (3–5): <b class="neg">'+(SB.tot.k[3]+SB.tot.k[4]+SB.tot.k[5])+'</b> jembatan'+(SB.tot.kn?' · tanpa nilai '+SB.tot.kn:'')+' · merah &lt; 80%</div>':'<div class="note">Data BMS belum ada.</div>')+'</div></div>';
    h+=d1PengingatHtml();el('bKon').innerHTML=h;x7PindahKon();
    if(SJ&&SJ.tot.km)chart('bdJ',{type:'doughnut',data:{labels:KLS.map(function(c){return KJLN[c];}),datasets:[{data:KLS.map(function(c){return SJ.tot[c];}),backgroundColor:KLS.map(function(c){return KJL[c];}),borderColor:'#fff',borderWidth:2}]},options:{cutout:'68%',maintainAspectRatio:true,aspectRatio:1,plugins:{legend:{display:false},tooltip:{callbacks:{label:function(c){return c.label+': '+f2(c.raw,1)+' km';}}}}}});
    if(SB)chart('bdB',{type:'doughnut',data:{labels:KJN.concat(['Tidak ada data']),datasets:[{data:SB.tot.k.concat([SB.tot.kn]),backgroundColor:KJ.concat(['#94A3B8']),borderColor:'#fff',borderWidth:2}]},options:{cutout:'68%',maintainAspectRatio:true,aspectRatio:1,plugins:{legend:{display:false}}}});
    // peta pekerjaan
    if(typeof L==='undefined'||!el('bMap'))return;
    if(window._BMAP){try{window._BMAP.remove();}catch(e){}window._BMAP=null;}
    var m=L.map('bMap',{zoomControl:false,dragging:false,scrollWheelZoom:false,doubleClickZoom:false,boxZoom:false,keyboard:false,touchZoom:false,attributionControl:false,preferCanvas:true});window._BMAP=m;tileOSM(m);
    var b=[];if(PETA&&PETA.ruas)PETA.ruas.forEach(function(r){if(r.w2&&ppkCocok(r.ppk)){garisRuas(r).forEach(function(l){L.polyline(l,{color:PPKC[r.ppk]||'#1F77B4',weight:3,opacity:.7,interactive:false}).addTo(m);b.push(l[0],l[l.length-1]);});}});
    var cnt={};M.paket.filter(function(p){return p.lintang&&p.bujur&&inPPK(p.ppk);}).forEach(function(p){var s=statusPaket(p);cnt[s.st]=(cnt[s.st]||0)+1;
      var g=garisPaket(p.kode);g.forEach(function(l){L.polyline(l,{color:s.c,weight:6,opacity:.9,interactive:false}).addTo(m);});
      L.circleMarker([p.lintang,p.bujur],{radius:7,color:'#fff',weight:2,fillColor:s.c,fillOpacity:1,interactive:false}).addTo(m);b.push([p.lintang,p.bujur]);});
    if(b.length)m.fitBounds(b,{padding:[10,10]});
    var ro=null;if(window.ResizeObserver){ro=new ResizeObserver(function(){if(window._BMAP!==m||!m._container||!document.body.contains(m._container))return;m.invalidateSize();if(b.length)m.fitBounds(b,{padding:[10,10]});});ro.observe(el('bMap'));}   /* v6.22: peta mengikuti ukuran kartu */
    el('bMapL').innerHTML=Object.keys(cnt).map(function(k){return esc(k)+': <b>'+cnt[k]+'</b>';}).join(' · ')+' · klik peta untuk membuka menu Peta';
    CH.push({destroy:function(){try{if(ro)ro.disconnect();m.remove();}catch(e){}}});
  });
}

/* ================================================================ KARTU PAKET: kondisi jalan & jembatan */
function kartuKondisi(p){
  if(!el('kKon'))return;
  muatKP(function(){
    if(!el('kKon'))return;
    var x=PETA.paket&&PETA.paket[p.kode],h='';
    var ruas=x&&x.ruas?x.ruas:[],kon=x&&x.kon;
    if(!ruas.length&&!(x&&x.jbt)){el('kKon').innerHTML='<div class="note">Lokasi paket bukan ruas (lihat sheet PAKET_RUAS).</div>';return;}
    if(kon){h+='<div class="kv" style="grid-template-columns:auto 1fr auto 1fr">'+
      '<div>Mantap '+kon.per+'</div><div><b>'+f2(kon.km?kon.mantap/kon.km*100:0,1)+'%</b> ('+f2(kon.mantap,2)+' / '+f2(kon.km,2)+' km)</div>'+
      '<div>'+(kon.prev?'Mantap '+kon.prev:'')+'</div><div>'+(kon.prev&&kon.kmPrev?f2(kon.mantapPrev/kon.kmPrev*100,1)+'%':'')+'</div>'+
      '<div>Memburuk</div><div class="'+(kon.kmBuruk?'neg':'')+'">'+f2(kon.kmBuruk,1)+' km ('+kon.memburuk.length+' segmen)</div><div>Membaik</div><div class="pos">'+f2(kon.membaik,1)+' km</div></div>';}
    // segmen tidak mantap pada ruas paket
    var per=KON.periode?KON.periode[KON.periode.length-1]:null,pv=per?perSebelum(per):null,seg=[],meta=ruasMeta();
    if(per)ruas.forEach(function(id){var k=KON.ruas[id];if(!k||!k.v[per])return;for(var i=0;i<k.n;i++){var v=k.v[per][i];if(v>80){var w=pv&&k.v[pv]?k.v[pv][i]:-1,pr=KON.prog&&KON.prog.d[id]&&KON.prog.d[id][i];seg.push([id,i,v/10,w>=0?w/10:null,pr?pr[1]:'']);}}});
    if(seg.length)h+='<div class="lbl" style="margin-top:6px">Segmen tidak mantap '+per+' ('+seg.length+' × 100 m)</div><div class="tbl" style="max-height:220px"><table><tr><th>Ruas</th><th>STA</th><th class="r">IRI</th><th>Kondisi</th><th class="r">'+(pv||'')+'</th><th>Penanganan</th></tr>'+
      seg.map(function(s){var c=kelasDari(s[2]*10);return '<tr style="cursor:pointer" title="klik untuk menuju peta" onclick="sorotSegKartu(\''+s[0]+'\','+s[1]+')"><td>'+s[0]+'</td><td><a onclick="event.stopPropagation()" href="javascript:bukaStrip(\''+s[0]+'\','+(Math.floor(s[1]/15)+1)+')">'+staTeks(s[1])+' – '+staTeks(s[1]+1)+'</a></td><td class="r">'+f2(s[2],2)+'</td><td><span class="chip" style="background:'+KJL[c]+';color:#fff">'+KJLN[c]+'</span></td><td class="r">'+(s[3]==null?'–':f2(s[3],2)+(s[3]<=8?' <span class="neg">▼</span>':''))+'</td><td>'+esc(s[4]||'–')+'</td></tr>';}).join('')+'</table></div>';
    else if(per)h+='<div class="note pos" style="margin-top:6px">Semua segmen ruas paket mantap pada '+per+'.</div>';
    var jb=(PETA.jbt||[]).filter(function(j){return (ruas.indexOf(j.r)>=0||(x&&x.jbt===j.id))&&j.k!=null&&j.k>=3;});
    if(jb.length)h+='<div class="lbl" style="margin-top:6px">Jembatan tidak mantap (kondisi 3–5) di ruas paket</div><table>'+jb.map(function(j){return '<tr style="cursor:pointer" onclick="sorotJbtKartu(\''+j.id+'\')"><td><b>'+esc(j.n)+'</b> <span class="note">'+j.id+'</span></td><td>'+j.r+'</td><td class="r">'+f2(j.p,1)+' m</td><td><span class="chip" style="background:'+KJ[j.k]+';color:#fff">'+j.k+' '+KJN[j.k]+'</span></td><td>'+(j.ins?tg(j.ins):'<i class="note">Tidak ada data</i>')+'</td></tr>';}).join('')+'</table>';
    var TR=ruas.length?trenRuasPaket(ruas).filter(function(x){return x.pm!=null;}):[];
    if(TR.length>1)h+='<div class="lbl" style="margin-top:10px">Tren % mantap ruas paket per periode survei</div><div style="height:200px"><canvas id="kTrn"></canvas></div>';
    if(ruas.length)h+='<div style="margin-top:8px">Strip map: '+ruas.map(function(id){return '<a class="chip c-blue" href="javascript:bukaStrip(\''+id+'\',1)">'+id+' '+esc(String((meta[id]||{}).nama||'').slice(0,28))+'</a>';}).join(' ')+'</div>';
    el('kKon').innerHTML=h||'<div class="note">Data kondisi belum ada.</div>';
    if(TR.length>1&&typeof Chart!=='undefined'&&el('kTrn'))CHK.push(new Chart(el('kTrn'),{type:'line',data:{labels:TR.map(function(x){return x.per;}),datasets:[{label:'% mantap',data:TR.map(function(x){return x.pm;}),borderColor:'#1F3864',backgroundColor:'#1F3864',borderWidth:2.5,pointRadius:3}]},
      options:{maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{callbacks:{label:function(c){var x=TR[c.dataIndex];return f2(x.pm,1)+'% mantap · '+f2(x.km,1)+' km tersurvei';}}}},scales:{y:{suggestedMin:60,max:100,ticks:{callback:function(v){return v+'%';}}}}}}));
  });
}

/* ================================================================ LAPISAN PETA: kondisi & penanganan */
function lapisKondisiPeta(){
  var m=window._MAP;if(!m)return;var g=lapis('kon'),g2=lapis('pen');
  if(!PL.kon&&!PL.pen)return;
  muatKondisi(function(){
    if(!window._MAP||KON.kosong)return;var cak=PL.mode==='w2'?(PPK==='Semua PPK'?'w2':ppkPendek(PPK)):'ntt',per=PL.per&&KON.periode.indexOf(PL.per)>=0?PL.per:KON.periode[KON.periode.length-1];
    if(PL.kon)gambarKondisi(g,per,cak,{B:1,S:1,RR:1,RB:1},'kondisi',function(id,ll){KS.per=per;L.popup({maxWidth:320}).setLatLng(ll).setContent(popSegmen(id,ll)).openOn(m);});
    if(PL.pen&&KON.prog){var meta=ruasMeta();Object.keys(KON.prog.d).forEach(function(id){if(!dalamCakupan(meta[id],cak))return;var T=titikSta(id);if(!T)return;var d=KON.prog.d[id];
      Object.keys(d).forEach(function(hm){hm=+hm;var a=T[hm]||T[hm+1],b=T[hm+1];if(!a||!b)return;L.polyline([a,b],{color:PROGC[d[hm][0]]||'#6D28D9',weight:9,opacity:.55}).addTo(g2).bindTooltip('Penanganan '+(KON.prog.tahun||'')+': '+esc(d[hm][1])+' · STA '+staTeks(hm),{sticky:true});});});}
  });
}

/* ================================================================ STRIP MAP (v4.1)
 * Tampilan memakai SMRender / SMExport dari aplikasi "PJN Strip Map" (atas izin pemiliknya). */
var SMX={daftar:null,L:null,P:null,ppk:'',id:'',res:null,hal:0,mode:'satu',zoom:'fit',cache:{}};
function smPanggil(fn,arg,ujiUrl){return new Promise(function(res,rej){
  var selesai=false,tm=setTimeout(function(){if(!selesai){selesai=true;rej(new Error('Waktu muat habis (>30 detik). Klik Muat ulang untuk mencoba lagi.'));}},30000);
  var ok=function(v){if(!selesai){selesai=true;clearTimeout(tm);res(v);}},err=function(e){if(!selesai){selesai=true;clearTimeout(tm);rej(e&&e.message?e:new Error(String(e)));}};
  if(GS){var r=google.script.run.withSuccessHandler(ok).withFailureHandler(err);r[fn].apply(r,[CRED()].concat(arg||[]));}
  else fetch(ujiUrl).then(function(x){if(!x.ok)throw new Error(ujiUrl+' tidak ada (mode uji)');return x.text();}).then(ok).catch(err);});}
function bukaStrip(id,hal){tutup();tutup2();SMX.id=String(id);SMX.hal=Math.max(0,(hal||1)-1);SMX.res=null;go('strip');}
V.strip=function(){
  /* v6.32: muat instan daftar & tata letak Strip map dari cache lokal (SWR), segarkan di latar belakang */
  if(!SMX.daftar){try{var cd=localStorage.getItem('sasando_sm_daftar_v1');if(cd)SMX.daftar=JSON.parse(cd);}catch(e){}}
  if(!SMX.L){try{var cl=localStorage.getItem('sasando_sm_layout_v1');if(cl){SMX.L=x7Layout(JSON.parse(cl));SMX.P=SMRender.prepare(SMX.L);if(!el('smcss')){var st0=document.createElement('style');st0.id='smcss';st0.textContent=SMRender.CSS;document.head.appendChild(st0);}}}catch(e){}}
  if(SMX.daftar&&SMX.L){
    stripUI();
    if(!SMX._swr){SMX._swr=1;smPanggil('getStripDaftar',[],'strip_idx.json').then(function(t){try{localStorage.setItem('sasando_sm_daftar_v1',t);}catch(e){}SMX.daftar=JSON.parse(t);}).catch(function(){});}
    return;
  }
  el('main').innerHTML='<div class="card"><div class="load"><div class="spin"></div><div id="smProg">Tahap 1/2: Memuat daftar ruas & tata letak strip map…</div><button class="btn sm o" style="margin-top:8px" onclick="SMX.daftar=null;SMX.L=null;try{localStorage.removeItem(\'sasando_sm_daftar_v1\');localStorage.removeItem(\'sasando_sm_layout_v1\');}catch(e){}V.strip()">↻ Muat ulang</button></div></div>';
  var tugas=[];
  if(!SMX.daftar)tugas.push(smPanggil('getStripDaftar',[],'strip_idx.json').then(function(t){try{localStorage.setItem('sasando_sm_daftar_v1',t);}catch(e){}SMX.daftar=JSON.parse(t);var p=el('smProg');if(p)p.textContent='Tahap 2/2: Daftar '+SMX.daftar.length+' ruas dimuat, menyiapkan tata letak…';}));
  if(!SMX.L)tugas.push(smPanggil('getStripLayout',[],'layout.json').then(function(t){try{localStorage.setItem('sasando_sm_layout_v1',t);}catch(e){}SMX.L=x7Layout(JSON.parse(t));SMX.P=SMRender.prepare(SMX.L);if(!el('smcss')){var st=document.createElement('style');st.id='smcss';st.textContent=SMRender.CSS;document.head.appendChild(st);}}));
  Promise.all(tugas).then(function(){if(VIEW!=='strip')return;stripUI();}).catch(function(e){el('main').innerHTML='<div class="card"><h3>Strip map</h3><div class="msg err">'+esc(e.message)+'</div><div style="margin-top:8px"><button class="btn sm" onclick="SMX.daftar=null;SMX.L=null;V.strip()">↻ Muat ulang</button></div></div>';});
};
function stripUI(){
  var D=SMX.daftar||[];
  if(!D.length){el('main').innerHTML='<div class="card"><h3>Strip map</h3><div class="msg err">Strip map belum dibuat. Admin: unggah file IRI per lajur (mis. "IRI 2026 S1.xlsx") ke folder Referensi Peta PJN 2 lalu jalankan menu Perbarui peta.</div></div>';return;}
  if(!SMX.ppk&&PPK!=='Semua PPK')SMX.ppk=ppkPendek(PPK);
  if(SMX.id){var r0=D.filter(function(r){return r.id===SMX.id;})[0];if(r0&&SMX.ppk&&r0.ppk!==SMX.ppk)SMX.ppk='';}
  var ppks=D.map(function(r){return r.ppk;}).filter(function(v,i,a){return v&&a.indexOf(v)===i;}).sort();
  var L2=D.filter(function(r){return !SMX.ppk||r.ppk===SMX.ppk;});
  var h='<div class="card"><div class="kbar"><b>Strip Map</b> <select onchange="SMX.ppk=this.value;SMX.id=\'\';SMX.res=null;stripUI()"><option value="">Semua PPK ('+D.length+' ruas)</option>'+ppks.map(function(p){return '<option '+(p===SMX.ppk?'selected':'')+'>'+p+'</option>';}).join('')+'</select>'+
    ' <select id="smR" onchange="if(this.value){SMX.id=this.value;SMX.hal=0;SMX.res=null;stripMuat();}"><option value="">Pilih ruas ('+L2.length+')</option>'+L2.map(function(r){return '<option value="'+r.id+'" '+(r.id===SMX.id?'selected':'')+'>'+esc(r.no)+'  '+esc(r.nama)+' ('+f2(r.lap,2)+' km)</option>';}).join('')+'</select></div>'+
    '<div id="smHead"></div><div id="smTools" class="smtools" hidden></div></div><div id="smDesk" class="smdesk"></div>';
  el('main').innerHTML=h;
  if(!SMX.id&&L2.length){var ak=null;try{ak=localStorage.getItem('sm_ruas');}catch(e){}var r1=L2.filter(function(r){return r.id===ak;})[0]||L2[0];SMX.id=r1.id;if(el('smR'))el('smR').value=SMX.id;}   // v4.9: langsung tampilkan ruas terakhir / pertama
  if(SMX.id){try{localStorage.setItem('sm_ruas',SMX.id);}catch(e){}stripMuat();}
  else el('smDesk').innerHTML='<div class="card"><div class="note">Pilih PPK lalu ruas. Strip map dibuat dari RNI, IRI per lajur, BMS, DATA PPK, Road Program dan Road Proposal di folder Referensi Peta PJN 2.</div></div>';
}
function stripMuat(){
  try{localStorage.setItem('sm_ruas',SMX.id);}catch(e){}
  var id=SMX.id,r=(SMX.daftar||[]).filter(function(x){return x.id===id;})[0];
  if(!r){el('smDesk').innerHTML='<div class="card"><div class="msg err">Ruas '+esc(id)+' tidak ada di strip map (hanya ruas PJN Wilayah II).</div></div>';return;}
  el('smHead').innerHTML='<div class="smh"><span class="smno">'+esc(r.no)+'</span><b>'+esc(r.nama)+'</b><span class="note">Panjang SK '+f2(r.sk,3)+' km · lapangan '+f2(r.lap,3)+' km · '+r.hal+' halaman · '+esc(r.ppk)+(r.namaPpk&&r.namaPpk!==r.ppk?' – '+esc(r.namaPpk):'')+' · kondisi IRI '+r.th+' semester '+r.sm+' · '+r.jbt+' jembatan</span></div>';
  el('smDesk').innerHTML='<div class="card"><div class="load"><div class="spin"></div><div>Memuat gambar strip map '+esc(r.no)+' ('+r.hal+' halaman)…</div><button class="btn sm o" style="margin-top:8px" onclick="delete SMX.cache[\''+esc(id)+'\'];stripMuat()">↻ Muat ulang ruas ini</button></div></div>';
  var per=SMX.per||'',ck=id+(per?'|'+per:'');var got=SMX.cache[ck]?Promise.resolve(SMX.cache[ck]):(per?smPanggil('getStripPer',[id,per],'strip_'+id+'_'+per+'.json'):smPanggil('getStrip',[id],'strip_'+id+'.json')).then(function(t){return JSON.parse(t);});
  got.then(function(res){if(SMX.id!==id||VIEW!=='strip')return;SMX.cache[ck]=res;SMX.res=res;SMX.hal=Math.min(SMX.hal,res.nPages-1);stripAlat();stripGambar();})
    .catch(function(e){el('smDesk').innerHTML='<div class="card"><div class="msg err">'+esc(e.message)+'</div><div style="margin-top:8px"><button class="btn sm" onclick="delete SMX.cache[\''+esc(id)+'\'];stripMuat()">↻ Coba lagi</button></div></div>';});
}
function stripAlat(){
  var res=SMX.res,t=el('smTools');t.hidden=false;
  t.innerHTML='<button class="btn sm" onclick="stripHal(-1)" '+(SMX.hal<=0?'disabled':'')+'>‹</button>'+
    '<select onchange="SMX.hal=+this.value;stripAlat();stripGambar()">'+Array.apply(null,{length:res.nPages}).map(function(_,i){return '<option value="'+i+'" '+(i===SMX.hal?'selected':'')+'>Halaman '+(i+1)+' dari '+res.nPages+'</option>';}).join('')+'</select>'+
    '<button class="btn sm" onclick="stripHal(1)" '+(SMX.hal>=res.nPages-1?'disabled':'')+'>›</button>'+
    '<span class="seg kseg"><a class="'+(SMX.mode==='satu'?'on':'')+'" onclick="SMX.mode=\'satu\';stripAlat();stripGambar()">Satu halaman</a><a class="'+(SMX.mode==='semua'?'on':'')+'" onclick="SMX.mode=\'semua\';stripAlat();stripGambar()">Semua halaman</a></span>'+
    '<button class="btn sm" onclick="stripZoom(-0.1)">−</button><span class="note" id="smZ"></span><button class="btn sm" onclick="stripZoom(0.1)">+</button><button class="btn sm" onclick="SMX.zoom=\'fit\';stripSkala()">Lebar layar</button>'+
    '<span style="flex:1"></span><button class="btn sm" onclick="stripCetak()">🖶 Cetak</button><button class="btn sm" id="smPdf" onclick="stripPdf()">⬇ PDF</button><button class="btn sm acc" id="smXls" onclick="stripExcel()">⬇ Excel</button><button class="btn sm" onclick="riwayatRuas(SMX.id)">🗂 Riwayat 2022–2025</button>'+
    (res.dropped&&res.dropped.length?'<div class="note" style="width:100%">Jembatan tidak tergambar: '+res.dropped.map(function(d){return esc(d.nama)+(d.page?' (hal. '+d.page+')':'');}).join(', ')+'</div>':'');
}
function stripHal(d){SMX.hal=Math.max(0,Math.min(SMX.res.nPages-1,SMX.hal+d));stripAlat();stripGambar();}
function stripGambar(){
  var res=SMX.res,P=SMX.P,d=el('smDesk');if(!d||!res)return;
  if(SMX.mode!=='semua'||res.nPages<=2){
    var idx=SMX.mode==='semua'?Array.apply(null,{length:res.nPages}).map(function(_,i){return i;}):[SMX.hal];
    d.innerHTML=idx.map(function(i){return '<div class="smwrap"><div class="smscale">'+SMRender.pageHtml(P,res.pages[i])+'</div></div>';}).join('');
    stripSkala();return;
  }
  /* v6.32: render progresif – halaman 1 langsung tampil, sisa halaman menyusul tanpa membekukan layar */
  var tok=(SMX._rgTok=(SMX._rgTok||0)+1);
  d.innerHTML='<div class="smwrap"><div class="smscale">'+SMRender.pageHtml(P,res.pages[0])+'</div></div>';
  stripSkala();
  var k=1;
  (function lanjut(){
    if(SMX._rgTok!==tok||VIEW!=='strip'||SMX.mode!=='semua'||SMX.res!==res)return;
    var frag='';for(var j=0;j<2&&k<res.nPages;j++,k++)frag+='<div class="smwrap"><div class="smscale">'+SMRender.pageHtml(P,res.pages[k])+'</div></div>';
    if(frag){d.insertAdjacentHTML('beforeend',frag);stripSkala();}
    if(k<res.nPages)(window.requestAnimationFrame||setTimeout)(lanjut,16);
  })();
}
function stripSkalaNow(){var d=el('smDesk');if(!d)return 1;var w=d.clientWidth-4;return SMX.zoom==='fit'?Math.min(1.2,w/SMX.P.width):SMX.zoom;}
function stripZoom(d){SMX.zoom=Math.max(0.2,Math.min(2,Math.round((stripSkalaNow()+d)*10)/10));stripSkala();}
function stripSkala(){var s=stripSkalaNow(),P=SMX.P;document.querySelectorAll('.smwrap').forEach(function(w){w.style.width=Math.ceil(P.width*s)+'px';w.style.height=Math.ceil(P.height*s)+'px';w.firstChild.style.transform='scale('+s+')';});if(el('smZ'))el('smZ').textContent=Math.round(s*100)+'%';}
window.addEventListener('resize',function(){if(VIEW==='strip'&&SMX.res&&SMX.zoom==='fit')stripSkala();});
function stripCetak(){
  var res=SMX.res,P=SMX.P,a=el('smPrint');if(!a){a=document.createElement('div');a.id='smPrint';document.body.appendChild(a);}
  a.innerHTML=res.pages.map(function(pg){return '<div class="smpp">'+SMRender.pageHtml(P,pg)+'</div>';}).join('');
  document.body.classList.add('smcetak');setTimeout(function(){window.print();},80);
}
window.addEventListener('afterprint',function(){document.body.classList.remove('smcetak');if(el('smPrint'))el('smPrint').innerHTML='';});
function stripNama(){var r=(SMX.daftar||[]).filter(function(x){return x.id===SMX.id;})[0]||{};return 'StripMap_'+(r.no||SMX.id)+'_'+String(r.nama||'').replace(/[^\w\-]+/g,'_').slice(0,40);}
function stripExcel(){
  var b=el('smXls');b.disabled=true;b.textContent='Menyiapkan…';
  pakaiExcelJS().then(function(){return SMExport.buildXlsx(window.ExcelJS,SMX.L,SMX.res);}).then(function(buf){unduhBlob(stripNama()+'.xlsx',new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));})
    .catch(function(e){alert(e.message||e);}).then(function(){b.disabled=false;b.textContent='⬇ Excel';});
}
/* PDF: tiap halaman strip map digambar ke kanvas (html2canvas) lalu disusun A4 landscape (jsPDF) */
function stripPdf(){
  var b=el('smPdf'),res=SMX.res,P=SMX.P;b.disabled=true;
  muatSkrip(['https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js','https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js']).catch(function(){})
  .then(function(){return window.html2canvas?null:Promise.reject(new Error('Pustaka html2canvas tidak dapat dimuat.'));})
  .then(function(){return window.jspdf?null:muatSkrip(['https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js','https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js']);})
  .then(function(){
    var pdf=new window.jspdf.jsPDF({orientation:'landscape',unit:'mm',format:'a4',compress:true}),W=297,H=210,m=6;
    var box=document.createElement('div');box.style.cssText='position:fixed;left:-20000px;top:0;background:#fff';document.body.appendChild(box);
    var i=0;
    var satu=function(){
      if(i>=res.nPages){box.remove();pdf.save(stripNama()+'.pdf');return Promise.resolve();}
      b.textContent='PDF '+(i+1)+'/'+res.nPages+'…';
      box.innerHTML=SMRender.pageHtml(P,res.pages[i]);ratakanRot(box.firstChild);
      return window.html2canvas(box.firstChild,{scale:1.4,backgroundColor:'#ffffff',logging:false}).then(function(cv){
        var r=Math.min((W-2*m)/P.width,(H-2*m)/P.height),w=P.width*r,h=P.height*r;
        if(i)pdf.addPage('a4','landscape');
        pdf.addImage(cv.toDataURL('image/jpeg',0.9),'JPEG',(W-w)/2,(H-h)/2,w,h);
        /* v4.24: titik referensi sudah tercetak di kepala tiap halaman (format strip map) */
        i++;return satu();});
    };
    return satu();
  }).catch(function(e){alert((e&&e.message)||e);}).then(function(){b.disabled=false;b.textContent='⬇ PDF';});
}

/* ================================================================ v4.2: legenda di dalam peta, ikon, label STA, riwayat */
function togLeg(h){var b=h.nextSibling,buka=b.style.display==='none';b.style.display=buka?'block':'none';h.parentNode.dataset.buka=buka?'1':'0';h.lastChild.textContent=buka?'▴':'▾';}
function legendaPeta(map,html,ringkas){
  if(!map)return;var hp=window.innerWidth<=820;
  if(!map._leg){var c=L.control({position:hp?'bottomleft':'topright'});
    c.onAdd=function(){var d=L.DomUtil.create('div','lgc'+(hp?' hp':'')+(ringkas?' rk':''));d.dataset.buka=(hp||ringkas)?'0':'1';L.DomEvent.disableClickPropagation(d);L.DomEvent.disableScrollPropagation(d);return d;};
    c.addTo(map);map._leg=c;}
  var d=map._leg.getContainer(),buka=d.dataset.buka==='1';
  d.innerHTML='<div class="lgh" onclick="togLeg(this)"><span>Legenda</span><span>'+(buka?'▴':'▾')+'</span></div><div class="lgb" style="display:'+(buka?'block':'none')+'">'+html+'</div>';
}
function lgS(t){return '<div class="lgs">'+t+'</div>';}
function lgI(c,t,bentuk){return '<div class="lgi"><i style="background:'+c+(bentuk==='bulat'?';border-radius:50%':bentuk==='garis'?';height:5px;border-radius:2px':'')+'"></i><span>'+t+'</span></div>';}
function lgIk(svg,t){return '<div class="lgi">'+svg+'<span>'+t+'</span></div>';}
var STC={KRITIS:'#DC2626',Terlambat:'#E8A317','Sesuai / Lebih Cepat':'#2E75B6','Selesai':'#00B050','Belum Kontrak':'#64748B','Swakelola':'#6D28D9'};

/* ikon SVG: AMP (mesin pencampur aspal), Quarry (tumpukan material), Batching plant (silo + molen) */
var GLY={
  amp:'<rect x="3.5" y="4" width="4" height="10" rx="1" fill="#fff"/><path d="M3.5 4 5.5 2 7.5 4z" fill="#fff"/><rect x="9" y="9" width="9" height="5" rx="2.5" fill="#fff"/><rect x="15" y="3" width="2" height="6" fill="#fff"/><rect x="2.5" y="15.5" width="17" height="2" fill="#fff"/><rect x="5" y="17.5" width="1.6" height="3" fill="#fff"/><rect x="16" y="17.5" width="1.6" height="3" fill="#fff"/>',
  quarry:'<path d="M1.5 20 7 11.5l2.5 3L13 8l9.5 12z" fill="#fff"/><circle cx="7.5" cy="17" r="1.3" fill="#795548"/><circle cx="12.5" cy="15" r="1.4" fill="#795548"/><circle cx="16" cy="18" r="1.2" fill="#795548"/><circle cx="11" cy="18.6" r="1" fill="#795548"/>',
  bp:'<rect x="3" y="5" width="5" height="9" rx="1" fill="#fff"/><path d="M3 14h5l-2.5 3z" fill="#fff"/><ellipse cx="15" cy="11" rx="5.5" ry="3.5" transform="rotate(-20 15 11)" fill="#fff"/><rect x="2" y="18" width="19" height="2" fill="#fff"/><circle cx="8" cy="20.5" r="1.4" fill="#fff"/><circle cx="17" cy="20.5" r="1.4" fill="#fff"/>'
};
function svgIkon(jenis,warna,uk){uk=uk||26;return '<svg width="'+uk+'" height="'+uk+'" viewBox="0 0 24 24" style="display:block"><circle cx="12" cy="12" r="11.3" fill="'+warna+'" stroke="#fff" stroke-width="1.4"/><g transform="translate(2.4 2.2) scale(.8)">'+GLY[jenis]+'</g></svg>';}
function ikonMat(jenis,warna){return L.divIcon({className:'mik',iconSize:[23,23],iconAnchor:[11,11],popupAnchor:[0,-10],html:svgIkon(jenis,warna,23)});}
function warnaMat(jenis,a){return jenis==='quarry'?'#795548':jenis==='bp'?'#1F3864':ASTC[a&&a.st||'na'];}

/* label STA: zoom ≥ 14 tiap km, zoom ≥ 16 tiap 100 m */
function labelSta(map,grp,sumber,boleh){
  grp.clearLayers();if(!map||!sumber)return;var z=map.getZoom();if(z<13)return;var lang=z>=16?1:z>=15?5:10;
  var bd=map.getBounds().pad(0.05),n=0;
  Object.keys(sumber).some(function(id){
    if(boleh&&!boleh(id))return false;var s=sumber[id];if(!s._d)s._d=dekode(s.g);
    for(var i=0;i<s._d.length;i++){var h=s.s[i],km=h%10===0;if(h%lang!==0)continue;var p=s._d[i];if(!bd.contains(p))continue;
      L.circleMarker(p,{radius:km?3.5:2.5,color:'#222',weight:1,fillColor:km?'#fff':'#bbb',fillOpacity:1,interactive:false}).addTo(grp);
      L.marker(p,{interactive:false,keyboard:false,icon:L.divIcon({className:'stal'+(km?' km':''),iconSize:null,html:'<span>'+staTeks(h)+'</span>'})}).addTo(grp);
      if(++n>450)return true;}
    return false;});
}

/* riwayat strip map PDF 2022–2025 */
var RIW=null,RIW_CB=[];
function muatRiwayat(cb){
  if(RIW){cb(RIW);return;}RIW_CB.push(cb);if(RIW_CB.length>1)return;
  var ok=function(s){try{RIW=typeof s==='string'?JSON.parse(s):s;}catch(e){RIW={daftar:[]};}var c=RIW_CB;RIW_CB=[];c.forEach(function(f){try{f(RIW);}catch(e){console.error(e);}});};
  if(GS)google.script.run.withSuccessHandler(ok).withFailureHandler(function(){ok({daftar:[]});}).getRiwayat(CRED());
  else fetch('riwayat.json').then(function(r){return r.text();}).then(ok).catch(function(){ok({daftar:[]});});
}
function riwayatUntuk(ruas,kode){return (RIW&&RIW.daftar||[]).filter(function(x){return (kode&&x.paket.indexOf(kode)>=0)||x.ruas.some(function(r){return ruas.indexOf(r)>=0;});})
  .sort(function(a,b){return String(b.tahun).localeCompare(String(a.tahun))||a.nama.localeCompare(b.nama);});}
function riwayatHtml(L2){
  if(!L2.length)return '<div class="note">Belum ada file riwayat untuk ruas ini.</div>';
  var adaUrl=L2.some(function(x){return x.url;});
  window._RIWL=L2;
  return '<table>'+L2.map(function(x,i){return '<tr><td style="white-space:nowrap"><b>'+esc(x.tahun||'–')+'</b></td><td>'+(x.url?'<a href="javascript:void(0)" onclick="lihatPdf('+i+')" title="Pratinjau PDF">📄 '+esc(x.nama)+'</a>':'<span class="note">📄 '+esc(x.nama)+'</span>')+(x.catatan?' <span class="note">'+esc(x.catatan)+'</span>':'')+'</td><td>'+esc(x.ppk)+'</td></tr>';}).join('')+'</table>'+
    (adaUrl?'':'<div class="note">File belum dapat dibuka: unggah folder PDF ke Google Drive "Riwayat Strip Map PJN 2" (bagikan "siapa saja yang punya link") atau isi kolom url di sheet RIWAYAT_STRIP.</div>');
}
function riwayatRuas(id){
  muatRiwayat(function(){var r=(PETA&&PETA.ruas||[]).filter(function(x){return x.id===id;})[0]||{};
    modal2('<h2 style="margin-top:0">Riwayat strip map – '+esc(id)+' '+esc(r.nama||'')+'</h2>'+riwayatHtml(riwayatUntuk([id])));});
}

/* PDF strip map: teks tegak (label STA) digambar ulang dengan transform agar terbaca html2canvas */
function ratakanRot(page){
  page.querySelectorAll('.sm-rot').forEach(function(d){
    var s=d.firstChild;if(!s||!s.textContent)return;
    var pr=d.getBoundingClientRect(),r=s.getBoundingClientRect();
    var cx=r.left+r.width/2-pr.left,cy=r.top+r.height/2-pr.top,cs=getComputedStyle(s);
    var n=document.createElement('span');n.textContent=s.textContent;
    n.style.cssText='position:absolute;left:'+cx+'px;top:'+cy+'px;white-space:nowrap;writing-mode:horizontal-tb;max-width:none;max-height:none;display:block;line-height:1;transform:translate(-50%,-50%) rotate(-90deg);';
    d.style.overflow='visible';d.replaceChild(n,s);
  });
}

/* rekap: unduh Excel (berformat) dan PDF */
function rekapBaris(){
  return RK.rows.map(function(r){var dk=r.keu-r.rk,df=r.fis-r.rf;return {cls:r.cls,v:[r.kode,r.nama,r.kel,r.pagu,r.nilai||null,r.nilai?r.nilai/(r.paguKon||r.pagu)*100:null,r.nilai?(r.paguKon-r.nilai):null,r.rk,r.real,r.keu,dk,r.keu-r.fis,r.rf,r.fis,df,r.nilai?((r.realKon!==undefined?r.realKon:r.real)/r.nilai*100):null,r.status||'',r.pagu-r.real,r.warn||null]};});
}
var REKAP_H=['Kode','PPK / Paket'+'','Kelompok','Pagu (Rp)','Nilai kontrak (Rp)','Kontrak % pagu','Sisa lelang (Rp)','Ren keu (%)','Real keu (Rp)','Real keu (%)','Dev keu','Keu − Fis','Ren fisik (%)','Real fisik (%)','Dev fisik','Real thd kontrak (%)','Status kontrak','Belum realisasi (Rp)','Peringatan'];
function rekapJudul(){return 'Rekapitulasi Progres '+(PPK==='Semua PPK'?'Satker '+(M.satkerNama||'PJN Wilayah II NTT'):ppkPendek(PPK))+(RK.kel?' – '+RK.kel:'')+' – TA '+M.tahun;}
function rekapExcel(){
  var B=rekapBaris();
  pakaiExcelJS().then(function(){
    var wb=new ExcelJS.Workbook();wb.creator='SASANDO';var ws=wb.addWorksheet('Rekap progres',{pageSetup:{orientation:'landscape',paperSize:9,fitToPage:true,fitToWidth:1,fitToHeight:0},views:[{state:'frozen',ySplit:4,xSplit:2}]});
    ws.addRow([rekapJudul()]);ws.getRow(1).font={bold:true,size:14,color:{argb:'FF1F3864'}};
    ws.addRow(['Data iEmon '+tg(M.tglData)+' · laporan '+tg(M.tglLap)+' · dibuat '+new Date().toLocaleString('id-ID')]);ws.getRow(2).font={italic:true,size:9,color:{argb:'FF595959'}};
    ws.addRow([]);var hr=ws.addRow(REKAP_H);
    hr.eachCell(function(c){c.font={bold:true,color:{argb:'FFFFFFFF'}};c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF1F3864'}};c.alignment={wrapText:true,vertical:'middle',horizontal:'center'};});hr.height=32;
    var fmt=[null,null,null,'#,##0','#,##0','0.00','#,##0','0.00','#,##0','0.00','+0.00;-0.00;0.00','+0.00;-0.00;0.00','0.00','0.00','+0.00;-0.00;0.00','0.00',null,'#,##0','0'];
    B.forEach(function(b){var row=ws.addRow(b.v.map(function(v){return v===undefined?null:v;}));
      row.eachCell({includeEmpty:true},function(c,i){if(fmt[i-1])c.numFmt=fmt[i-1];c.font={size:10,bold:b.cls==='rS'||b.cls==='rP',italic:b.cls==='rI',color:{argb:b.cls==='rI'?'FF595959':'FF000000'}};
        if(b.cls==='rS')c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFD9E1F2'}};else if(b.cls==='rP')c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFEDF2F9'}};
        if((i===11||i===15)&&typeof c.value==='number'&&c.value<0)c.font=Object.assign({},c.font,{color:{argb:'FFC00000'},bold:true});});
      if(b.cls==='rI')row.getCell(2).alignment={indent:2};});
    [7,46,18,16,16,9,14,9,16,9,8,8,9,9,8,10,16,16,9].forEach(function(w,i){ws.getColumn(i+1).width=w;});
    ws.autoFilter={from:{row:4,column:1},to:{row:4,column:REKAP_H.length}};
    return wb.xlsx.writeBuffer();
  }).then(function(buf){unduhBlob('Rekap_progres_'+M.tglLap+'.xlsx',new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));}).catch(function(e){alert(e.message||e);});
}
function rekapPdf(){
  var B=rekapBaris();
  (window.jspdf?Promise.resolve():muatSkrip(['https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js','https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js']))
  .then(function(){var d=new window.jspdf.jsPDF({orientation:'landscape',unit:'mm',format:'a4'});return d.autoTable?null:muatSkrip(['https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js','https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.2/dist/jspdf.plugin.autotable.min.js']);})
  .then(function(){
    var d=new window.jspdf.jsPDF({orientation:'landscape',unit:'mm',format:'a4'}),Mx=function(v){return v==null?'–':f2(v/1e6,0);},P2=function(v){return v==null?'–':f2(v);},S2=function(v){return v==null?'–':sgn(v);};
    var head=[['Kode','PPK / Paket','Kelompok','Pagu (Jt)','Kontrak (Jt)','Ren keu','Real keu','Dev keu','Ren fis','Real fis','Dev fis','Status','Belum real. (Jt)','Prg']];
    var body=B.map(function(b){var v=b.v;return [v[0],v[1],v[2],Mx(v[3]),Mx(v[4]),P2(v[7]),P2(v[9]),S2(v[10]),P2(v[12]),P2(v[13]),S2(v[14]),v[16],Mx(v[17]),v[18]||''];});
    d.autoTable({head:head,body:body,startY:20,theme:'grid',styles:{font:'helvetica',fontSize:7,cellPadding:1.2,overflow:'linebreak'},headStyles:{fillColor:[31,56,100],textColor:255,fontSize:7.2,halign:'center'},
      columnStyles:{0:{cellWidth:11},1:{cellWidth:72},2:{cellWidth:24},3:{halign:'right'},4:{halign:'right'},5:{halign:'right'},6:{halign:'right'},7:{halign:'right'},8:{halign:'right'},9:{halign:'right'},10:{halign:'right'},12:{halign:'right'},13:{halign:'center'}},
      didParseCell:function(x){if(x.section!=='body')return;var b=B[x.row.index];if(b.cls==='rS'){x.cell.styles.fillColor=[217,225,242];x.cell.styles.fontStyle='bold';}else if(b.cls==='rP'){x.cell.styles.fillColor=[237,242,249];x.cell.styles.fontStyle='bold';}else if(b.cls==='rI'){x.cell.styles.textColor=[89,89,89];x.cell.styles.fontStyle='italic';}
        if((x.column.index===7||x.column.index===10)&&/^-/.test(String(x.cell.raw)))x.cell.styles.textColor=[192,0,0];},
      didDrawPage:function(){d.setFontSize(12);d.setTextColor(31,56,100);d.text(rekapJudul(),10,10);d.setFontSize(8);d.setTextColor(90);d.text('Data iEmon '+tg(M.tglData)+' · laporan '+tg(M.tglLap)+' · SASANDO',10,15);d.text('hal. '+d.internal.getNumberOfPages(),287,205,{align:'right'});},margin:{left:8,right:8,top:20}});
    d.save('Rekap_progres_'+M.tglLap+'.pdf');
  }).catch(function(e){alert((e&&e.message)||e);});
}

function kartuRiwayat(p){
  if(!el('kRiw'))return;
  muatPeta(function(){muatRiwayat(function(){if(!el('kRiw'))return;var x=PETA&&PETA.paket&&PETA.paket[p.kode],ruas=x&&x.ruas?x.ruas:[];
    var L2=riwayatUntuk(ruas,p.kode);
    el('kRiw').innerHTML=(ruas.length?'<div class="note" style="margin-bottom:4px">Ruas paket: '+ruas.join(', ')+' · file strip map PDF per tahun (penanganan yang sudah dilakukan)</div>':'')+riwayatHtml(L2);});});
}

/* ================================================================ v4.3: jam header, status data otomatis, callout donut */
var HARI=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
function ymdLokal(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
/* ---------- v4.21: umur data sampai detik (berjalan) */
function x1Durasi(ms,pendek){if(!(ms>=0))return '–';var t=Math.floor(ms/1000),h=Math.floor(t/86400),j=Math.floor(t%86400/3600),m=Math.floor(t%3600/60),dt=t%60,p=function(x){return ('0'+x).slice(-2);};
  var hp=window.innerWidth<=600||pendek;return hp?(h?h+'h ':'')+p(j)+'j '+p(m)+'m '+p(dt)+'d':(h?h+' hari ':'')+j+' jam '+p(m)+' menit '+p(dt)+' detik';}
function x1Tgl(t){if(!t)return null;var d=new Date(/T/.test(t)?t:String(t).slice(0,10)+'T00:00:00');return isNaN(d)?null:d;}
function x1Umur(t,hari){var d=x1Tgl(t);if(!d)return hari==null?'–':hari+' hr';return '<span class="x1um" data-t="'+d.getTime()+'" title="'+esc(x1Durasi(Date.now()-d.getTime()))+' sejak '+esc(x6Jam(t))+'">'+x1Durasi(Date.now()-d.getTime(),1)+'</span>';}
setInterval(function(){var n=Date.now();document.querySelectorAll('.x1um').forEach(function(e){var v=x1Durasi(n-(+e.dataset.t),1);if(e.textContent!==v)e.textContent=v;});},1000);
/* ---------- v4.22: versi aktif (web & data model) di bagian bawah menu */
var VERSI_WEB=(function(){var m=String(window.SAS_APP||'').match(/sasando-(\d+(?:\.\d+)*)-/);return m?m[1]:'?';})();
function x2VersiHtml(){var vm=(M&&M.versi)||'?',beda=String(vm).split('.').slice(0,2).join('.')!==VERSI_WEB.split('.').slice(0,2).join('.');
  return '<div class="x2ver" title="Versi tampilan web (Index.html) dan versi data model (Model.gs saat Perbarui data terakhir)">SASANDO <b>v'+VERSI_WEB+'</b><br><span class="note">data model v'+esc(vm)+'</span>'+(beda?'<br><span class="neg" style="font-size:12px">versi berbeda – jalankan Perbarui data / deploy ulang</span>':'')+'</div>';}
function jamHeader(){
  if(!M||!el('hSub')||document.body.classList.contains('nolog'))return;
  var d=new Date(M.tglData),n=new Date(),p2=function(x){return ('0'+x).slice(-2);};
  var t='Data iEmon '+d.getDate()+' '+BLN[d.getMonth()]+' '+d.getFullYear()+' '+p2(d.getHours())+':'+p2(d.getMinutes())+
    ' · Hari ini '+HARI[n.getDay()]+', '+n.getDate()+' '+BLN[n.getMonth()]+' '+n.getFullYear()+' '+p2(n.getHours())+':'+p2(n.getMinutes())+':'+p2(n.getSeconds());
  if(M.tglLap&&String(M.tglLap).slice(0,10)!==ymdLokal(n))t+=' · rencana s.d. '+tg(M.tglLap);
  el('hSub').textContent=t;
}
setInterval(jamHeader,1000);

/* data baru: cek saat web dibuka + tiap 3 menit; tab yang terbuka memuat data baru sendiri */
var ST={jalan:false,proses:false,info:null,tunda:false};
function toast(html,lama,kls){var t=el('toast');if(!t){t=document.createElement('div');t.id='toast';document.body.appendChild(t);}
  t.innerHTML=html;t.className='on'+(kls?' '+kls:'');clearTimeout(t._h);if(lama!==0)t._h=setTimeout(function(){t.className='';},lama||6000);}
function statusPanggil(cek,ok,gagal){
  if(GS)google.script.run.withSuccessHandler(ok).withFailureHandler(gagal||function(){}).getStatus(CRED(),!!cek);
  else fetch('status.json').then(function(r){return r.ok?r.json():{dibuat:M.dibuat};}).then(ok).catch(function(){ok({dibuat:M.dibuat});});
}
function cekStatus(awal){
  if(!M||ST.jalan)return;ST.jalan=true;
  statusPanggil(false,function(r){ST.jalan=false;ST.info=r||{};
    if(r&&r.dibuat&&M.dibuat&&r.dibuat!==M.dibuat){muatUlang();return;}
    if(r&&(r.ada||r.berjalan)&&!ST.proses){prosesBaru(r.berjalan);return;}
    if(awal&&VIEW==='beranda')render();
  },function(){ST.jalan=false;});
}
function prosesBaru(sudahJalan){
  ST.proses=true;
  toast('<span class="spin s"></span> Data baru terdeteksi di Google Drive – sedang diperbarui…',0);
  var selesai=function(r){ST.proses=false;
    if(r&&r.gagal){toast('Pembaruan otomatis gagal: '+esc(r.gagal),12000);return;}
    if(r&&r.berjalan){setTimeout(function(){ST.proses=true;statusPanggil(false,function(x){ST.proses=false;if(x&&x.dibuat!==M.dibuat)muatUlang();else if(x&&x.berjalan)selesai({berjalan:true});else toast('',1);});},20000);return;}
    muatUlang();};
  if(sudahJalan)selesai({berjalan:true});
  else statusPanggil(true,selesai,function(e){ST.proses=false;toast('Pembaruan otomatis gagal: '+esc(e.message||e),12000);});
}
function muatUlang(paksa){
  var terbuka=function(id){return el(id)&&el(id).style.display==='flex';};
  if(!paksa&&(terbuka('modal')||terbuka('ftLb')||terbuka('modal2'))){ST.tunda=true;toast('Data baru · <a onclick="muatUlang(1)">Muat</a>',0,'baru');return;}
  ST.tunda=false;
  /* v6.10 butir 2: pembaruan otomatis menjaga posisi gulir; tidak menutup galeri yang sedang terbuka */
  var gY=window.scrollY,mEl=el('main'),mY=mEl?mEl.scrollTop:0;
  var ok=function(o){var m=o.model||o;if(o.sesi)SES=o.sesi;var lama=M&&M.tglData;tutup();tutup2();init(m);
    setTimeout(function(){window.scrollTo(0,gY);var m2=el('main');if(m2)m2.scrollTop=mY;},300);
    toast('✓ Data diperbarui'+(lama&&lama!==m.tglData?' ke iEmon '+tg(m.tglData):'')+'.',5000);};
  var t0v610=Date.now();if(GS)google.script.run.withSuccessHandler(function(s){try{console.info('[SASANDO v'+(typeof VERSI_WEB!=='undefined'?VERSI_WEB:'')+'] getModel '+(Date.now()-t0v610)+' ms');}catch(e){}ok(JSON.parse(s));}).getModel(CRED());
  else fetch('model.json').then(function(r){return r.json();}).then(ok);
}
setInterval(function(){if(document.visibilityState==='visible')cekStatus(false);},180000);
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&M&&ST.info&&Date.now()-(ST.t||0)>60000){ST.t=Date.now();cekStatus(false);}});
function infoAdminStatus(){
  var r=ST.info;if(!r||!SES||(SES.peran!=='admin'&&SES.login))return '';
  var h='';
  if(r.err)h+='<div class="msg err" style="margin:0 0 10px">Pembaruan otomatis terakhir gagal: '+esc(r.err)+'</div>';
  if(r.janggal&&r.janggal.length)h+='<div class="msg err" style="margin:0 0 10px;background:#FFF2CC;color:#7F3F00"><b>Periksa nama file di folder unduhan</b> (tanggal diambil dari 6 angka di depan nama, format yymmdd, mis. 261125_Paket.xlsx):<br>'+r.janggal.map(esc).join('<br>')+'</div>';
  return h;
}

/* label persen pada irisan donut (callout); irisan kecil diberi garis ke luar */
var CALLOUT={id:'callout',afterDatasetsDraw:function(ch,args,opt){
  var ds=ch.data.datasets[0],meta=ch.getDatasetMeta(0);if(!ds||!meta||!meta.data)return;
  var tot=ds.data.reduce(function(s,v){return s+(+v||0);},0);if(!tot)return;
  var c=ch.ctx,min=(opt&&opt.min)||4,fs=(opt&&opt.font)||10,kiri=[],kanan=[];c.save();
  meta.data.forEach(function(a,i){var v=+ds.data[i]||0,pct=v/tot*100;if(pct<0.3||(meta.hidden)||(a.hidden))return;
    var p=a.getProps(['x','y','startAngle','endAngle','innerRadius','outerRadius'],true),m=(p.startAngle+p.endAngle)/2,t=f2(pct,pct<10?1:0)+'%';
    if(pct>=min){var r=(p.innerRadius+p.outerRadius)/2;c.font='bold '+fs+'px Arial';c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';
      c.lineWidth=2.5;c.strokeStyle='rgba(0,0,0,.35)';c.strokeText(t,p.x+Math.cos(m)*r,p.y+Math.sin(m)*r);c.fillText(t,p.x+Math.cos(m)*r,p.y+Math.sin(m)*r);}
    else (Math.cos(m)>=0?kanan:kiri).push({p:p,m:m,t:t,w:ds.backgroundColor[i]});});
  [kanan,kiri].forEach(function(L,sisi){var y0=-1e9;L.sort(function(a,b){return Math.sin(a.m)-Math.sin(b.m);}).forEach(function(o){var p=o.p,R=p.outerRadius;
    var x1=p.x+Math.cos(o.m)*R,y1=p.y+Math.sin(o.m)*R,y2=Math.max(p.y+Math.sin(o.m)*(R+10),y0+fs+2);y0=y2;var x2=p.x+(sisi?-1:1)*(R+12);
    c.strokeStyle='#888';c.lineWidth=1;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.lineTo(x2+(sisi?-6:6),y2);c.stroke();
    c.font='bold '+fs+'px Arial';c.fillStyle='#333';c.textAlign=sisi?'right':'left';c.textBaseline='middle';c.fillText(o.t,x2+(sisi?-8:8),y2);});});
  c.restore();}};
function urutPPK(nama){var L=(M.ppk||[]).map(function(p){return ppkPendek(p.nama);}),i=L.indexOf(nama);return i<0?99:i;}

/* ================================================================ v4.3: rincian alokasi (total, sisa pagu, deviasi) */
function alokBaris(x){
  return x.isi.map(function(y){var p=M.paket.filter(function(z){return z.kode===y.kode;})[0]||{},o={kode:y.kode,nama:y.nama,pagu:y.pagu,real:y.real};
    if(ALOK==='jenis'){var its=M.item.filter(function(i){return i.paket===y.kode&&(i.jenis||'(lainnya)')===x.nama;}),g=sum(its,'pagu'),w=function(k){return g?its.reduce(function(s,i){return s+i[k]*i.pagu;},0)/g:0;};
      o.rk=w('rk');o.fis=w('fis');o.rf=w('rf');}
    else{o.rk=p.rk||0;o.fis=p.fis||0;o.rf=p.rf||0;}
    o.keu=o.pagu?o.real/o.pagu*100:0;return o;});
}

/* ================================================================ v4.3: pesimis per paket */
function pesDetilPaket(kd){
  var p=M.paket.filter(function(x){return x.kode===kd;})[0];if(!p)return;
  var k=M.kontrak.filter(function(x){return x.kode===kd;})[0],ms=p.mingguSisa||0;
  var fp=k&&k.nilai>0&&p.fis<99.995?Math.min(100,p.fis+Math.max(0,k.laju||0)*ms):null;
  var sebab=p.progManual!=null?'ditetapkan manual':p.progPes>=p.progOpt-0.005?'sama dengan optimis':(fp!==null&&p.progPes<p.progTren-0.005?'laju fisik kontrak':'tren keuangan 3 bulan');
  var h='<h2 style="margin:0 0 4px;padding-right:46px">Prognosis '+p.kode+' – '+esc(p.nama)+'</h2>'+
    '<div class="grid g3" style="margin:10px 0">'+kpiK('Optimis',f2(p.progOpt)+'%','batas serapan akhir TA','#D97706')+kpiK('Pesimis',f2(p.progPes)+'%','penentu: '+sebab,'#64748B')+kpiK('Berisiko tidak terserap','Rp '+M_(p.pagu*(p.progOpt-p.progPes)/100),f2(p.progOpt-p.progPes)+'% pagu','#DC2626')+'</div>'+
    (p.progManual!=null?'<div class="card" style="border-left:4px solid #D97706"><b>Prognosis ditetapkan manual: '+f2(p.progManual)+'%</b>'+(p.progCatatan?' – '+esc(p.progCatatan):'')+'<div class="note">Diisi admin di sheet REF_PAKET kolom prognosis_manual; menggantikan hitungan otomatis (optimis = pesimis).</div></div>':
    '<div class="card"><table><tr><th>Langkah</th><th class="r">Nilai</th></tr>'+
      '<tr><td>Keuangan saat ini</td><td class="r">'+f2(p.keu)+'%</td></tr>'+
      '<tr><td>Laju keuangan rata-rata 3 bulan terakhir</td><td class="r">'+f2(p.rateTren)+' %/bulan</td></tr>'+
      '<tr><td>(1) Tren keuangan s.d. 31 Des (maks. batas serapan '+f2(p.teff)+'%)</td><td class="r"><b>'+f2(p.progTren)+'%</b></td></tr>'+
      (fp!==null?'<tr><td>Fisik saat ini · laju fisik aktual kontrak</td><td class="r">'+f2(p.fis)+'% · '+f2(k.laju||0)+' %/minggu</td></tr><tr><td>(2) Proyeksi fisik 31 Des ('+f2(ms,1)+' minggu tersisa)</td><td class="r"><b>'+f2(fp)+'%</b></td></tr>':'<tr><td colspan="2" class="note">(2) Laju fisik kontrak tidak dipakai (bukan paket berkontrak atau fisik sudah 100%).</td></tr>')+
      '<tr class="rS"><td>Pesimis = nilai terkecil dari (1) dan (2), tidak lebih rendah dari keuangan saat ini</td><td class="r">'+f2(p.progPes)+'%</td></tr></table></div>');
  modal2(h);
}

/* ================================================================ v4.3: FOTO DOKUMENTASI PAKET
 * 3 foto terbaik dipilih otomatis dari skor mutu (ketajaman, pencahayaan, kontras, resolusi) yang dihitung di browser,
 * foto kembar (sidik dHash mirip) hanya diambil satu, dan dipilih menyebar dari awal–tengah–terbaru. ★ = foto utama (diutamakan). */
var FT={kode:'',L:[],boleh:false,img:{},folder:''};
function ftPanggil(fn,args){return new Promise(function(res,rej){
  if(GS){var r=google.script.run.withSuccessHandler(res).withFailureHandler(rej);r[fn].apply(r,[CRED()].concat(args));return;}
  // mode uji: foto/foto.json + berkas lokal
  if(fn==='getFoto')fetch('foto/foto.json').then(function(x){return x.ok?x.json():{};}).then(function(o){res(JSON.stringify({boleh:true,folder:'',daftar:o[args[0]]||[]}));}).catch(function(){res('{"boleh":true,"daftar":[]}');});
  else if(fn==='getFotoGambar'){var o={};args[0].forEach(function(id){o[id]='foto/'+id;});res(JSON.stringify(o));}
  else res(true);});}
function ftGambar(ids,uk){
  var perlu=ids.filter(function(id){return !FT.img[id+'_'+uk];}),grup=[];
  for(var i=0;i<perlu.length;i+=8)grup.push(perlu.slice(i,i+8));
  return grup.reduce(function(pr,g){return pr.then(function(){return ftPanggil('getFotoGambar',[g,uk]).then(function(s){var o=JSON.parse(s);Object.keys(o).forEach(function(id){FT.img[id+'_'+uk]=o[id];});});});},Promise.resolve())
    .then(function(){var o={};ids.forEach(function(id){o[id]=FT.img[id+'_'+uk];});return o;});
}
function muatGambar(src){return new Promise(function(res,rej){var im=new Image();im.onload=function(){res(im);};im.onerror=rej;im.src=src;});}
/* skor mutu 0–100 dan sidik 64-bit dari gambar */
function nilaiFoto(im,wAsli,hAsli){
  var W=256,r=Math.min(1,W/Math.max(im.width,im.height)),w=Math.max(8,Math.round(im.width*r)),h=Math.max(8,Math.round(im.height*r));
  var cv=document.createElement('canvas');cv.width=w;cv.height=h;var c=cv.getContext('2d');c.drawImage(im,0,0,w,h);
  var d=c.getImageData(0,0,w,h).data,g=new Float32Array(w*h),sum=0,sq=0,clip=0;
  for(var i=0;i<w*h;i++){var v=(0.299*d[i*4]+0.587*d[i*4+1]+0.114*d[i*4+2])/255;g[i]=v;sum+=v;sq+=v*v;if(v<0.03||v>0.97)clip++;}
  var n=w*h,mean=sum/n,sd=Math.sqrt(Math.max(0,sq/n-mean*mean)),ls=0,ls2=0,m=0;
  for(var y=1;y<h-1;y++)for(var x=1;x<w-1;x++){var k=y*w+x,L=4*g[k]-g[k-1]-g[k+1]-g[k-w]-g[k+w];ls+=L;ls2+=L*L;m++;}
  var lv=m?ls2/m-Math.pow(ls/m,2):0;
  var tajam=Math.min(1,Math.log10(1+lv*1e4)/2.6),cahaya=Math.max(0,1-Math.abs(mean-0.5)*2.2),kontras=Math.min(1,sd/0.22),
      res=Math.min(1,Math.min(wAsli||im.width,hAsli||im.height)/900),lanskap=(wAsli||im.width)>=(hAsli||im.height)?1:0;
  var s=100*(0.45*tajam+0.22*cahaya+0.15*kontras+0.12*res+0.06*lanskap)-35*(clip/n);
  // dHash 9x8
  var cv2=document.createElement('canvas');cv2.width=9;cv2.height=8;var c2=cv2.getContext('2d');c2.drawImage(im,0,0,9,8);var e=c2.getImageData(0,0,9,8).data,bits='';
  for(var yy=0;yy<8;yy++)for(var xx=0;xx<8;xx++){var a=e[(yy*9+xx)*4]+e[(yy*9+xx)*4+1]+e[(yy*9+xx)*4+2],b=e[(yy*9+xx+1)*4]+e[(yy*9+xx+1)*4+1]+e[(yy*9+xx+1)*4+2];bits+=a>b?'1':'0';}
  var hex='';for(var q=0;q<64;q+=4)hex+=parseInt(bits.slice(q,q+4),2).toString(16);
  return {s:Math.round(Math.max(0,Math.min(100,s))),h:hex,d:{tajam:45*tajam,cahaya:22*cahaya,kontras:15*kontras,res:12*res,lanskap:6*lanskap,clip:35*(clip/n),w:wAsli||im.width,hh:hAsli||im.height}};
}
function jarakHash(a,b){if(!a||!b||a.length!==b.length)return 64;var n=0;for(var i=0;i<a.length;i++){var x=parseInt(a[i],16)^parseInt(b[i],16);while(x){n+=x&1;x>>=1;}}return n;}
function tglFoto(x){return x.t||x.dibuat||x.ubah||'';}
function pilihTerbaik(L,n){
  n=n||3;var mirip=function(a,set){return set.some(function(b){return jarakHash(a.h,b.h)<=10;});},pil=[];
  L.filter(function(x){return x.u;}).sort(function(a,b){return (b.s||0)-(a.s||0);}).forEach(function(x){if(pil.length<n&&!mirip(x,pil))pil.push(x);});
  var sisa=L.filter(function(x){return pil.indexOf(x)<0;}).sort(function(a,b){return tglFoto(a).localeCompare(tglFoto(b));});
  if(pil.length<n&&sisa.length){var k=n-pil.length,bin=[];for(var i=0;i<k;i++)bin.push(sisa.slice(Math.floor(i*sisa.length/k),Math.floor((i+1)*sisa.length/k)));
    bin.forEach(function(B){var c=B.slice().sort(function(a,b){return (b.s||0)-(a.s||0)||tglFoto(b).localeCompare(tglFoto(a));}).filter(function(x){return !mirip(x,pil);})[0];if(c)pil.push(c);});}
  sisa.slice().sort(function(a,b){return (b.s||0)-(a.s||0);}).forEach(function(x){if(pil.length<n&&pil.indexOf(x)<0&&!mirip(x,pil))pil.push(x);});
  sisa.slice().sort(function(a,b){return (b.s||0)-(a.s||0);}).forEach(function(x){if(pil.length<n&&pil.indexOf(x)<0)pil.push(x);});
  return pil.sort(function(a,b){return tglFoto(a).localeCompare(tglFoto(b));});
}
function kartuFoto(p){
  if(!el('kFoto'))return;FT.kode=p.kode;
  ftPanggil('getFoto',[p.kode]).then(function(s){
    if(!el('kFoto')||FT.kode!==p.kode)return;var o=JSON.parse(s);FT.L=o.daftar||[];FT.boleh=!!o.boleh;FT.folder=o.folder||'';
    var tanpa=FT.L.filter(function(x){return x.s===undefined||x.s===null||!x.h;});
    if(!tanpa.length)return;   // hitung skor foto yang belum dinilai (mis. ditaruh langsung di Drive)
    return ftGambar(tanpa.map(function(x){return x.id;}),320).then(function(img){
      return Promise.all(tanpa.map(function(x){return img[x.id]?muatGambar(img[x.id]).then(function(im){var v=nilaiFoto(im);x.s=v.s;x.h=v.h;x.baru=1;}).catch(function(){x.s=0;}):null;}));
    }).then(function(){var up=tanpa.filter(function(x){return x.baru;}).map(function(x){return {id:x.id,s:x.s,h:x.h};});if(up.length)ftPanggil('simpanMetaFoto',[p.kode,up]).catch(function(){});});
  }).then(function(){gambarFotoKartu();}).catch(function(e){if(el('kFoto'))el('kFoto').innerHTML='<div class="msg err">Foto tidak dapat dimuat: '+esc(e.message||e)+'</div>';});
}
function gambarFotoKartu(){
  var b=el('kFoto');if(!b)return;var nF=innerWidth>=1600?4:3,L=FT.L,top=pilihTerbaik(L,nF);   // v4.14: 4 foto di layar lebar
  var alat=FT.boleh?'<label class="btn sm acc" style="cursor:pointer">+ Unggah foto<input type="file" accept="image/*" multiple hidden onchange="unggahFotoPilih(this.files)"></label>':'';
  if(!L.length){b.innerHTML='<div class="ftbar">'+alat+'</div><div class="note">Belum ada foto dokumentasi. '+(FT.boleh?'Unggah dari tombol di atas atau taruh foto di folder Drive "Foto Paket PJN 2 / '+esc(FT.kode)+'".':'')+'</div><div id="ftProg"></div>';return;}
  b.innerHTML='<div class="ftbar">'+alat+'<button class="btn sm" onclick="galeriFoto()">Lihat semua ('+L.length+')</button>'+(FT.folder?'<a class="note" target="_blank" href="'+esc(FT.folder)+'">folder Drive ›</a>':'')+'<span class="note">'+nF+' foto terbaik dipilih otomatis (★ = foto utama) · klik foto untuk melihat utuh</span></div><div id="ftProg"></div>'+
    '<div class="ftg ftn'+nF+'">'+top.map(function(x){return '<figure onclick="lihatFoto(\''+x.id+'\')"><div class="ftw"><img id="fi_'+x.id+'" alt=""><span class="ftsk">'+(x.u?'★ ':'')+'</span></div><figcaption><b>'+tgF(tglFoto(x))+'</b> '+esc(x.ket||'')+'</figcaption></figure>';}).join('')+'</div>';
  ftGambar(top.map(function(x){return x.id;}),800).then(function(o){Object.keys(o).forEach(function(id){var i=el('fi_'+id);if(i&&o[id])i.src=o[id];});});
}
function tgF(s){return s?tg(String(s).slice(0,10)):'–';}
/* v4.14: penjelasan skor foto */
function infoSkorFoto(){bukaKecil('<h3>Cara menilai skor foto (0–100)</h3><div class="note">Skor dihitung otomatis dari <b>kualitas gambar</b> saat foto diunggah – bukan dari isi/relevansi foto. Gunakan ★ untuk menetapkan foto utama.</div>'+
  '<div class="tbl" style="margin-top:6px"><table><tr><th>Kriteria</th><th class="r">Bobot</th><th>Artinya</th></tr><tr><td>Ketajaman</td><td class="r">45</td><td>Tidak kabur / goyang (ketegasan tepi objek)</td></tr><tr><td>Pencahayaan</td><td class="r">22</td><td>Tidak terlalu gelap / terang (terbaik kecerahan sedang)</td></tr><tr><td>Kontras</td><td class="r">15</td><td>Ada beda terang-gelap yang cukup, tidak datar/berkabut</td></tr><tr><td>Resolusi</td><td class="r">12</td><td>Nilai penuh bila sisi terpendek ≥ 900 px</td></tr><tr><td>Orientasi</td><td class="r">6</td><td>Lanskap (mendatar) diutamakan untuk paparan</td></tr><tr><td>Pengurang</td><td class="r">s.d. −35</td><td>Banyak bagian hitam pekat / putih terbakar</td></tr></table></div>'+
  '<div style="margin-top:6px"><span class="ftsc b" style="position:static">≥ 70</span> baik &nbsp; <span class="ftsc c" style="position:static">50–69</span> cukup &nbsp; <span class="ftsc k" style="position:static">&lt; 50</span> kurang</div>'+
  '<div class="lbl" style="margin-top:8px">Cara memilih foto terbaik di kartu paket</div><ol style="margin:4px 0 0 18px;padding:0;font-size:14px"><li>Foto ★ (foto utama) selalu dipilih lebih dulu.</li><li>Foto yang sangat mirip satu sama lain tidak dipilih bersamaan.</li><li>Sisanya disebar ke awal, tengah, dan akhir pekerjaan agar progres terlihat; di tiap rentang dipilih skor tertinggi.</li><li>Laptop/HP menampilkan 3 foto, layar lebar (≥ 1600 px) 4 foto.</li></ol>');}
function rinciSkorFoto(id){var x=FT.L.filter(function(y){return y.id===id;})[0]||{},src=FT.img[id+'_320']||FT.img[id+'_800'];
  var tampil=function(d){var b=function(l,v,m){return '<tr><td>'+l+'</td><td class="r">'+f2(v,1)+'</td><td class="r note">/ '+m+'</td></tr>';};
    bukaKecil('<h3>Rincian skor foto: '+(x.s!=null?x.s:'–')+'</h3><div class="note">'+tgF(tglFoto(x))+' '+esc(x.ket||'')+'</div>'+(d?'<div class="tbl" style="margin-top:6px"><table>'+b('Ketajaman',d.tajam,45)+b('Pencahayaan',d.cahaya,22)+b('Kontras',d.kontras,15)+b('Resolusi',d.res,12)+b('Orientasi (lanskap)',d.lanskap,6)+'<tr><td>Pengurang (hitam/putih pekat)</td><td class="r neg">−'+f2(d.clip,1)+'</td><td class="r note">/ 35</td></tr></table></div><div class="note">Dihitung ulang dari gambar pratinjau – bisa berbeda ±2 dari skor tersimpan. <a href="javascript:void(0)" onclick="infoSkorFoto()">ⓘ cara menilai</a></div>':'<div class="note">Gambar belum dimuat.</div>'));};
  if(!src){tampil(null);return;}muatGambar(src).then(function(im){tampil(nilaiFoto(im,x.w||null,x.hh||null).d);}).catch(function(){tampil(null);});}
function galeriFoto(){
  var L=FT.L.slice().sort(function(a,b){return tglFoto(b).localeCompare(tglFoto(a));});
  modal2('<h2 style="margin:0 0 6px;padding-right:46px">Foto dokumentasi '+esc(FT.kode)+' ('+L.length+')</h2><div class="note" style="margin-bottom:8px">Urut terbaru · angka = skor mutu otomatis (<a href="javascript:void(0)" onclick="infoSkorFoto()">ⓘ cara menilai skor foto</a>; klik angka untuk rincian) · klik foto untuk melihat utuh'+(FT.boleh?' · ★ jadikan utama, ✎ keterangan, ⇄ ganti, 🗑 hapus (ke Sampah Drive, bisa dipulihkan 30 hari)':'')+'</div>'+
    '<div class="ftall">'+L.map(function(x){return '<figure><div class="ftw" onclick="lihatFoto(\''+x.id+'\')"><img id="fg_'+x.id+'" alt=""><span class="ftsk">'+(x.u?'★':'')+'</span>'+(x.s!=null?'<a class="ftsc '+(x.s>=70?'b':x.s>=50?'c':'k')+'" onclick="event.stopPropagation();rinciSkorFoto(\''+x.id+'\')" title="rincian skor">'+x.s+'</a>':'')+'</div><figcaption><b>'+tgF(tglFoto(x))+'</b> '+esc(x.ket||'')+(x.by?' <span class="note">· '+esc(x.by)+'</span>':'')+
      (FT.boleh?'<div class="ftact"><a onclick="utamaFoto(\''+x.id+'\')" title="foto utama">'+(x.u?'★':'☆')+'</a><a onclick="ketFoto(\''+x.id+'\')" title="keterangan">✎</a><label title="ganti foto">⇄<input type="file" accept="image/*" hidden onchange="unggahFotoPilih(this.files,\''+x.id+'\')"></label><a onclick="hapusFotoKlik(\''+x.id+'\')" title="hapus">🗑</a></div>':'')+'</figcaption></figure>';}).join('')+'</div>');
  ftGambar(L.map(function(x){return x.id;}),320).then(function(o){Object.keys(o).forEach(function(id){var i=el('fg_'+id);if(i&&o[id])i.src=o[id];});});
}
/* v6.10 butir 9: pratinjau foto di jendela kecil dalam aplikasi (bukan tab baru), dengan zoom & layar penuh */
var FB_SC=1;
function fbSkala(sk){FB_SC=Math.max(.1,Math.min(8,sk));var im=el('fbImg');if(im&&im.getAttribute('data-nat')){im.style.width=Math.round(parseFloat(im.getAttribute('data-nat'))*FB_SC)+'px';}var z=el('fbPct');if(z)z.textContent=Math.round(FB_SC*100)+'%';}
/* v6.27: geser ke foto sebelum/sesudah (tombol, panah keyboard, usap) – daftar diambil dari foto sekelompok di halaman */
var FB_ASAL=null,FB_NAV=null;
document.addEventListener('click',function(e){var t=e.target;if(!t||!t.closest||t.closest('#fbZ'))return;FB_ASAL=t.closest('[onclick]');},true);
function fbNavDom(){var a=FB_ASAL;if(!a||!a.getAttribute||!document.contains(a))return null;var nm=String(a.getAttribute('onclick')).split('(')[0],w=a.parentElement,L=[];
  for(var i=0;w&&i<4;i++,w=w.parentElement){L=[].filter.call(w.querySelectorAll('[onclick]'),function(x){return String(x.getAttribute('onclick')).split('(')[0]===nm&&(x.tagName==='IMG'||x.querySelector('img'));});if(L.length>1)break;}
  var k=L.indexOf(a);if(L.length<2||k<0)return null;return {i:k,n:L.length,ke:function(j){L[j].click();}};}
function fbGeser(d){var N=FB_NAV;if(N)N.ke((N.i+d+N.n)%N.n);}
function fbPasangNav(){var b=el('fbZ');if(!b)return;[].forEach.call(b.querySelectorAll('.fbNv'),function(x){x.remove();});if(!FB_NAV)return;
  [['p','‹','left',-1],['n','›','right',1]].forEach(function(c){var x=document.createElement('button');x.className='fbNv';x.textContent=c[1];x.title=c[3]<0?'Foto sebelumnya':'Foto sesudahnya';
    x.style.cssText='position:absolute;top:50%;'+c[2]+':10px;transform:translateY(-50%);width:44px;height:64px;border:0;border-radius:8px;background:rgba(0,0,0,.55);color:#fff;font:600 30px system-ui;cursor:pointer;z-index:2';
    x.onclick=function(e){e.stopPropagation();fbGeser(c[3]);};b.appendChild(x);});
  var h=document.createElement('div');h.className='fbNv';h.textContent=(FB_NAV.i+1)+' / '+FB_NAV.n;h.style.cssText='position:absolute;bottom:10px;left:50%;transform:translateX(-50%);color:#fff;background:rgba(0,0,0,.55);border-radius:10px;padding:2px 10px;font:600 12px system-ui';b.appendChild(h);}
document.addEventListener('keydown',function(e){var b=el('fbZ');if(!b||b.style.display==='none')return;if(e.key==='ArrowLeft')fbGeser(-1);else if(e.key==='ArrowRight')fbGeser(1);});
function fotoBesar(src,judul){var b=el('fbZ');if(!b){b=document.createElement('div');b.id='fbZ';b.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.88);display:none;flex-direction:column;align-items:center';document.body.appendChild(b);
    b.onclick=function(e){var t=e.target,k=t.getAttribute&&t.getAttribute('data-k');if(t===b||k==='x'){b.style.display='none';if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen();return;}
      if(k==='+'||k==='-'){fbSkala(FB_SC*(k==='+'?1.25:.8));}else if(k==='100'){fbSkala(1);}else if(k==='f'){if(b.requestFullscreen)b.requestFullscreen();}};}
  FB_SC=1;var bt='background:#222;color:#fff;border:1px solid #555;border-radius:6px;padding:4px 10px;font:600 13px system-ui;cursor:pointer';
  b.innerHTML='<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:center;padding:8px;color:#fff;font:600 12px system-ui;max-width:96vw"><button data-k="-" style="'+bt+'">－</button><span id="fbPct" style="min-width:48px;text-align:center">100%</span><button data-k="+" style="'+bt+'">＋</button><button data-k="100" style="'+bt+'">1:1</button><button data-k="f" style="'+bt+'">⛶ Layar penuh</button><button data-k="x" style="'+bt+'">✕ Tutup</button><span style="opacity:.85;max-width:60vw;overflow:hidden;text-overflow:ellipsis">'+esc(judul||'')+'</span></div>'+
    '<div id="fbWrap" style="display:flex;overflow:auto;width:100%;flex:1;min-height:0;cursor:grab;touch-action:none"><img id="fbImg" alt="" referrerpolicy="no-referrer" src="'+esc(src||'')+'" style="display:block;margin:auto;flex:0 0 auto;background:#000;max-width:none"></div>';
  var im=el('fbImg');
  /* v6.11: skala = % dari ukuran asli (1:1 = 100%); awal: muat di layar; geser (drag) untuk melihat bagian lain */
  im.onload=function(){var n=im.naturalWidth||1;im.setAttribute('data-nat',n);var w=el('fbWrap');fbSkala(Math.min(w.clientWidth/n,w.clientHeight/(im.naturalHeight||1)));};
  var wr=el('fbWrap'),dr=null;
  wr.onpointerdown=function(e){dr={x:e.clientX,y:e.clientY,l:wr.scrollLeft,t:wr.scrollTop};if(wr.setPointerCapture)wr.setPointerCapture(e.pointerId);wr.style.cursor='grabbing';};
  wr.onpointermove=function(e){if(!dr)return;wr.scrollLeft=dr.l-(e.clientX-dr.x);wr.scrollTop=dr.t-(e.clientY-dr.y);};
  wr.onpointerup=function(e){if(dr&&e.pointerType==='touch'&&wr.scrollWidth<=wr.clientWidth+2){var dx=e.clientX-dr.x;if(Math.abs(dx)>60)fbGeser(dx<0?1:-1);}dr=null;wr.style.cursor='grab';};wr.onpointercancel=function(){dr=null;wr.style.cursor='grab';};
  FB_NAV=fbNavDom();fbPasangNav();
  b.style.display='flex';
  /* v6.28: layar penuh sejak dibuka (bila browser mengizinkan; iPhone memakai lapisan penuh) */
  try{if(!document.fullscreenElement&&b.requestFullscreen){var pr=b.requestFullscreen();if(pr&&pr.then)pr.then(function(){setTimeout(function(){if(im.onload&&im.complete&&im.naturalWidth)im.onload();},150);},function(){});}}catch(e){}}
function lihatFoto(id){
  var x=FT.L.filter(function(y){return y.id===id;})[0]||{};
  var pre=FT.img[id+'_1600']||FT.img[id+'_800']||'';fotoBesar(pre,tgF(tglFoto(x))+' '+(x.ket||''));
  ftGambar([id],1600).then(function(o){var z=el('fbImg');if(z&&o[id])z.src=o[id];});
}
/* unggah: perkecil ke 1600 px JPEG, baca tanggal EXIF, hitung skor & sidik */
function exifTanggal(buf){try{var v=new DataView(buf);if(v.getUint16(0)!==0xFFD8)return '';var o=2;
  while(o<v.byteLength-4){var mk=v.getUint16(o),ln=v.getUint16(o+2);if(mk===0xFFE1&&v.getUint32(o+4)===0x45786966){var t=o+10,le=v.getUint16(t)===0x4949,g16=function(p){return v.getUint16(p,le);},g32=function(p){return v.getUint32(p,le);};
      var cari=function(ifd,tag){var n=g16(t+ifd);for(var i=0;i<n;i++){var e=t+ifd+2+i*12;if(g16(e)===tag)return e;}return 0;};
      var e0=cari(g32(t+4),0x8769),dt='';if(e0){var e1=cari(g32(e0+8),0x9003);if(e1){var off=t+g32(e1+8);for(var k=0;k<19;k++)dt+=String.fromCharCode(v.getUint8(off+k));}}
      if(!dt){var e2=cari(g32(t+4),0x0132);if(e2){var of2=t+g32(e2+8);for(var q=0;q<19;q++)dt+=String.fromCharCode(v.getUint8(of2+q));}}
      var m=dt.match(/^(\d{4}):(\d{2}):(\d{2})/);return m?m[1]+'-'+m[2]+'-'+m[3]:'';}
    if((mk&0xFF00)!==0xFF00)break;o+=2+ln;}}catch(e){}return '';}
function siapkanFoto(f){return new Promise(function(res,rej){
  var rd=new FileReader();rd.onerror=function(){rej(new Error('File tidak terbaca'));};
  rd.onload=function(){var t=exifTanggal(rd.result),url=URL.createObjectURL(f);
    muatGambar(url).then(function(im){var W=1600,r=Math.min(1,W/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*r);cv.height=Math.round(im.height*r);
      cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);var v=nilaiFoto(im,im.width,im.height);URL.revokeObjectURL(url);
      res({nama:f.name,data:cv.toDataURL('image/jpeg',0.82),meta:{s:v.s,h:v.h,t:t||ymdLokal(new Date(f.lastModified||Date.now()))}});})
    .catch(function(){URL.revokeObjectURL(url);rej(new Error(f.name+': format tidak didukung browser ini (gunakan JPG/PNG)'));});};
  rd.readAsArrayBuffer(f.slice(0,262144));});}
function hapusFotoKlik(id){if(!confirm('Hapus foto ini? (dipindah ke Sampah Drive, bisa dipulihkan 30 hari)'))return;
  ftPanggil('hapusFoto',[id]).then(function(){FT.L=FT.L.filter(function(x){return x.id!==id;});galeriFoto();gambarFotoKartu();}).catch(function(e){alert(e.message||e);});}
function utamaFoto(id){var x=FT.L.filter(function(y){return y.id===id;})[0];if(!x)return;x.u=x.u?0:1;
  ftPanggil('simpanMetaFoto',[FT.kode,[{id:id,u:x.u}]]).then(function(){galeriFoto();gambarFotoKartu();}).catch(function(e){alert(e.message||e);});}
function ketFoto(id){var x=FT.L.filter(function(y){return y.id===id;})[0];if(!x)return;var t=prompt('Keterangan foto (mis. STA 12+300, pekerjaan lapis AC-WC):',x.ket||'');if(t===null)return;x.ket=t.slice(0,200);
  ftPanggil('simpanMetaFoto',[FT.kode,[{id:id,ket:x.ket}]]).then(function(){galeriFoto();gambarFotoKartu();}).catch(function(e){alert(e.message||e);});}

/* ================================================================ v4.3: pratinjau PDF riwayat */
function idDrive(u){var m=String(u||'').match(/\/d\/([\w-]{20,})|[?&]id=([\w-]{20,})/);return m?(m[1]||m[2]):'';}
function lihatPdf(i){
  var x=(window._RIWL||[])[i];if(!x)return;var id=idDrive(x.url);
  if(!id){window.open(x.url,'_blank');return;}
  modal2('<h2 style="margin:0 0 6px;padding-right:46px;font-size:16px">'+esc(x.nama)+'</h2><div class="note" style="margin-bottom:6px">'+esc(x.tahun||'')+' · '+esc(x.ppk||'')+' · <a target="_blank" href="'+esc(x.url)+'">buka di tab baru ›</a></div>'+
    '<iframe src="https://drive.google.com/file/d/'+id+'/preview" style="width:100%;height:78vh;border:1px solid #ddd;border-radius:8px" allow="autoplay"></iframe>');
}

/* ================================================================ v4.3: tren kemantapan ruas paket */
function trenRuasPaket(ruas){
  return (KON.periode||[]).map(function(per){var km=0,m=0;ruas.forEach(function(id){var k=KON.ruas[id];if(!k||!k.v[per])return;
    for(var i=0;i<k.n;i++){var v=k.v[per][i];if(v<0)continue;var l=(k.l[i]||100)/1000;km+=l;if(v<=80)m+=l;}});return {per:per,pm:km?m/km*100:null,km:km};});
}

/* ================================================================ v4.3: peta layar penuh + tinggi mengikuti layar */
function tombolLayarPenuh(map,target){
  var C=L.Control.extend({options:{position:'topleft'},onAdd:function(){var a=L.DomUtil.create('a','lpb');a.href='#';a.title='Layar penuh';a.innerHTML='⛶';a.setAttribute('role','button');
    L.DomEvent.on(a,'click',function(e){L.DomEvent.stop(e);layarPenuh(map,target,a);});return (function(){var d=L.DomUtil.create('div','leaflet-bar');d.appendChild(a);return d;})();}});
  map.addControl(new C());
}
function layarPenuh(map,t,a){
  var on=!t.classList.contains('fsx');
  var atur=function(v){t.classList.toggle('fsx',v);document.body.classList.toggle('fsbody',v);if(a){a.innerHTML=v?'✕':'⛶';a.title=v?'Keluar layar penuh':'Layar penuh';}setTimeout(function(){if(map._mapPane&&map._container&&document.body.contains(map._container))map.invalidateSize();},120);};   // v4.19: aman bila kartu sudah ditutup
  if(on){atur(true);if(t.requestFullscreen&&!/iPhone|iPad/.test(navigator.userAgent))t.requestFullscreen().catch(function(){});}
  else{atur(false);if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(function(){});}
  t._fsAtur=atur;
}
document.addEventListener('fullscreenchange',function(){if(!document.fullscreenElement)document.querySelectorAll('.fsx').forEach(function(t){if(t._fsAtur)t._fsAtur(false);});});
document.addEventListener('keydown',function(e){if(e.key==='Escape')document.querySelectorAll('.fsx').forEach(function(t){if(t._fsAtur)t._fsAtur(false);});});
function tinggiPetaUtama(){
  var m=el('map');if(!m||VIEW!=='peta'||m.closest('.fsx'))return;
  if(window.innerWidth<=820){m.style.height='';return;}
  var top=m.getBoundingClientRect().top+window.scrollY,h=Math.max(420,window.innerHeight-top-44);
  m.style.height=h+'px';if(window._MAP)window._MAP.invalidateSize();
}
window.addEventListener('resize',function(){clearTimeout(window._tpH);window._tpH=setTimeout(tinggiPetaUtama,150);});

/* ================================================================ v4.4: akses PPK, log akses, peringkat, laju & kejar PHO */
function terbatas(){return !!(M&&M.terbatas);}
function milikSaya(ppk){return !terbatas()||ppk===M.terbatas.nama;}

/* ---------- kartu paket PPK lain (ringkas) */
function kartuLain(p){
  tutup2();killChk();
  el('mBody').innerHTML='<h2 style="margin:0 0 4px;padding-right:46px">'+p.kode+' – '+esc(p.nama)+'</h2><div class="note" style="margin-bottom:10px">'+ppkPendek(p.ppk)+' · '+esc(p.kel)+'</div>'+
    '<div class="grid g4">'+kpiK('Keuangan',f2(p.keu)+'%','rencana '+f2(p.rk)+'% · deviasi <b class="'+(p.devKeu<0?'neg':'pos')+'">'+sgn(p.devKeu)+'</b>','#2E75B6')+kpiK('Fisik',f2(p.fis)+'%','rencana '+f2(p.rf)+'% · deviasi <b class="'+(p.dev<0?'neg':'pos')+'">'+sgn(p.dev)+'</b>','#16A34A')+
    kpiK('Pagu','Rp '+M_(p.pagu),'realisasi Rp '+M_(p.real),'#D97706')+kpiK('Skor kesehatan',Math.round(p.skor),esc(p.kat||''),skorCol(p.skor))+'</div>'+
    '<div class="msg inf" style="margin-top:12px">Rincian paket (kontrak, peringatan, foto, SP2D, lingkup) hanya dapat dibuka oleh '+ppkPendek(p.ppk)+'. Anda dapat membandingkan angka ringkas dan peringkat PPK.</div>';
  el('modal').style.display='flex';el('modal').scrollTop=0;document.body.style.overflow='hidden';
}

/* ---------- penjelasan melayang (hover di desktop, sentuh di HP) */
function tipAttr(html){return ' class="tip" data-tip="'+esc(html)+'" tabindex="0"';}
(function(){
  var box=null,tampil=function(t){if(!box){box=document.createElement('div');box.id='tipF';document.body.appendChild(box);}
    box.innerHTML=t.getAttribute('data-tip');box.style.display='block';var r=t.getBoundingClientRect(),w=Math.min(340,window.innerWidth-16);box.style.maxWidth=w+'px';
    var x=Math.max(8,Math.min(window.innerWidth-box.offsetWidth-8,r.left)),y=r.bottom+6;if(y+box.offsetHeight>window.innerHeight-8)y=Math.max(8,r.top-box.offsetHeight-6);box.style.left=x+'px';box.style.top=y+'px';},
    sembunyi=function(){if(box)box.style.display='none';};
  document.addEventListener('mouseover',function(e){var t=e.target.closest&&e.target.closest('.tip');if(t)tampil(t);});
  document.addEventListener('mouseout',function(e){var t=e.target.closest&&e.target.closest('.tip');if(t)sembunyi();});
  document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('.tip');if(t){e.stopPropagation();tampil(t);}else sembunyi();},true);
  window.addEventListener('scroll',sembunyi,true);
})();
function tglD(s){return s?new Date(String(s).slice(0,10)+'T00:00:00'):null;}
function hariAntara(a,b){return Math.round((tglD(b)-tglD(a))/864e5);}
function lajuTipAktual(k){
  if(k.laju==null)return 'Laju aktual belum dapat dihitung (kontrak belum mulai atau data belum cukup).';
  var mg=k.lajuHari?k.lajuHari/7:null;
  return '<b>Laju fisik aktual '+f2(k.laju)+' %/minggu</b><br>'+(k.lajuRef!=null&&mg?'= (fisik kini '+f2(k.fis)+'% − fisik '+tg(k.lajuDari)+' '+f2(k.lajuRef)+'%) ÷ '+f2(mg,1)+' minggu':'= kenaikan fisik ± 2 bulan terakhir dibagi jumlah minggu')+
    '<br><span class="note">Dihitung dari posisi fisik iEmon akhir bulan ke-2 sebelum bulan data (atau sejak SPMK bila lebih baru).</span>';
}
function lajuTipPerlu(k){
  if(k.lajuPerlu==null)return k.lewatPho||k.k1?'Tanggal selesai kontrak ('+tg(k.selesai)+') sudah lewat – tidak ada lagi sisa waktu untuk dibagi.':'Laju yang diperlukan belum dapat dihitung.';
  var mg=hariAntara(String(M.tglData).slice(0,10),k.selesai)/7;
  return '<b>Laju yang diperlukan '+f2(k.lajuPerlu)+' %/minggu</b><br>= (100% − '+f2(k.fis)+'%) ÷ '+f2(mg,1)+' minggu tersisa s.d. '+tg(k.selesai)+
    (k.laju>0?'<br>Perlu <b>'+f2(k.lajuPerlu/k.laju,1)+'×</b> laju aktual saat ini.':'');
}
function lajuHtml(k){
  return 'aktual <span'+tipAttr(lajuTipAktual(k))+'>'+f2(k.laju,2)+'</span> · perlu <b'+tipAttr(lajuTipPerlu(k))+' style="'+(k.lajuPerlu>5?'color:#DC2626':'')+'">'+f2(k.lajuPerlu,2)+'</b> %/minggu';
}
/* bukti peringatan dalam HTML: K1/K2/L1 mendapat penjelasan laju + tombol grafik */

/* ---------- waktu kontrak */
function waktuKontrak(k){
  if(!k.mulai||!k.selesai)return null;var hi=String(M.tglLap).slice(0,10),tot=hariAntara(k.mulai,k.selesai)+1,pakai=Math.max(0,hariAntara(k.mulai,hi)+1);
  return {tot:tot,pakai:pakai,sisa:tot-pakai,pp:tot?pakai/tot*100:0,sp:tot?(tot-pakai)/tot*100:0,fho:k.fho?hariAntara(hi,k.fho):null};
}
function waktuHtml(k){
  var w=waktuKontrak(k);if(!w)return '<div>Waktu kontrak</div><div>–</div>';
  return '<div>Total waktu kontrak</div><div><b>'+w.tot+' hari</b> ('+tg(k.mulai)+' – '+tg(k.selesai)+')</div>'+
    '<div>Waktu terpakai</div><div><b>'+Math.min(w.pakai,w.tot)+' hari</b> · <b>'+f2(Math.min(100,w.pp))+'%</b></div>'+
    '<div>Sisa waktu</div><div>'+(x6Selesai(k)?x6SelesaiChip(k):w.sisa>=0?'<b>'+w.sisa+' hari</b> · <b>'+f2(w.sp)+'%</b>':'<b class="neg">Lewat '+(-w.sisa)+' hari</b> · terpakai '+f2(w.pp)+'%')+(w.fho!=null&&w.fho>=0?' <span class="note">· FHO '+w.fho+' hari lagi</span>':'')+'</div>'+
    '<div>Waktu vs fisik</div><div><div class="wvf"><span>waktu</span><div class="bar"><i style="width:'+Math.min(100,w.pp)+'%;background:#64748B"></i></div><b>'+f2(Math.min(100,w.pp),1)+'%</b></div>'+
      '<div class="wvf"><span>fisik</span><div class="bar"><i style="width:'+Math.min(100,k.fis||0)+'%;background:'+((k.fis||0)>=w.pp?'#16A34A':'#DC2626')+'"></i></div><b>'+f2(k.fis,1)+'%</b></div>'+
      '<span class="note">'+((k.fis||0)>=Math.min(100,w.pp)?'Fisik mendahului waktu.':'Fisik tertinggal '+f2(Math.min(100,w.pp)-(k.fis||0),1)+' poin dari waktu terpakai.')+'</span></div>';
}

/* ---------- grafik kejar target PHO */
var VLINES={id:'vlines',afterDatasetsDraw:function(ch,a,opt){var L=opt&&opt.lines;if(!L||!ch.scales.x)return;var c=ch.ctx,ar=ch.chartArea;c.save();
  L.forEach(function(v,j){if(v.i==null)return;var x=ch.scales.x.getPixelForValue(v.i);if(isNaN(x))return;c.strokeStyle=v.color;c.lineWidth=2;c.setLineDash(v.dash||[]);c.beginPath();c.moveTo(x,ar.top);c.lineTo(x,ar.bottom);c.stroke();c.setLineDash([]);
    c.font='bold 11px Arial';c.fillStyle=v.color;c.textAlign=x>ar.right-90?'right':'left';c.fillText(v.label,x+(x>ar.right-90?-4:4),ar.top+12+j*13);});c.restore();}};
function senin(d){var x=new Date(d);x.setHours(0,0,0,0);var w=(x.getDay()+6)%7;x.setDate(x.getDate()-w);return x;}
function tglPendek(d){return d.getDate()+' '+BLN[d.getMonth()];}
function seriKejar(p,k){
  var hari=tglD(String(M.tglData).slice(0,10)),TA=+M.tahun,mulai=tglD(k.mulai)||new Date(TA,0,1),awalTA=new Date(TA,0,1),start=senin(mulai<awalTA?awalTA:mulai),selesai=tglD(k.selesai);
  // titik kumulatif: akhir bulan (perkiraan dari data bulanan), riwayat posisi data (aktual), posisi kini
  var pts=[{d:start,v:0,a:false}],pf=(p.kurva&&p.kurva.pf)||[];
  for(var i=0;i<12;i++){var e=new Date(TA,i+1,0);if(e>=hari||pf[i]==null)break;if(e>start)pts.push({d:e,v:pf[i],a:false});}
  (M.tren||[]).filter(function(r){return r.ppk==='PKT:'+p.kode;}).forEach(function(r){var d=tglD(r.tgl);if(d&&d>start&&d<hari)pts.push({d:d,v:+r.fis,a:true});});
  pts.push({d:hari,v:k.fis!=null?k.fis:p.fis,a:true});
  pts.sort(function(a,b){return a.d-b.d;});
  var dedup=[];pts.forEach(function(q){var l=dedup[dedup.length-1];if(l&&Math.abs(q.d-l.d)<3*864e5){if(q.a||!l.a)dedup[dedup.length-1]=q;}else dedup.push(q);});pts=dedup;
  var nilai=function(d){if(d<=pts[0].d)return pts[0].v;for(var j=1;j<pts.length;j++)if(d<=pts[j].d){var a=pts[j-1],b=pts[j];return a.v+(b.v-a.v)*(d-a.d)/(b.d-a.d);}return pts[pts.length-1].v;};
  var aktual=function(d0,d1){return pts.some(function(q){return q.a&&q.d>=new Date(d0-3*864e5)&&q.d<=new Date(+d1+3*864e5);});};
  var fis=k.fis!=null?k.fis:p.fis,laju=k.laju>0?k.laju:0,prediksi=laju?new Date(+hari+(100-fis)/laju*7*864e5):null;
  var akhir=new Date(Math.max(+(selesai||hari),prediksi?Math.min(+prediksi,+hari+104*7*864e5):0,+hari)+14*864e5);
  var W=[];for(var d=new Date(start);d<=akhir;d=new Date(+d+7*864e5))W.push(d);
  var rf=(p.kurva&&p.kurva.rf)||[],renc=function(d){if(d.getFullYear()>TA)return 100;var m=d.getMonth(),a=m?rf[m-1]||0:0,b=rf[m]==null?a:rf[m],n=new Date(TA,m+1,0).getDate();return a+(b-a)*d.getDate()/n;};
  var iKini=-1,iPho=null,iPred=null;
  W.forEach(function(d,i){var e=new Date(+d+7*864e5);if(hari>=d&&hari<e)iKini=i;if(selesai&&selesai>=d&&selesai<e)iPho=i;if(prediksi&&prediksi>=d&&prediksi<e)iPred=i;});
  var lewat=selesai&&selesai<=hari,perlu=k.lajuPerlu;
  var S={lab:W.map(tglPendek),bAkt:[],bPer:[],bTgt:[],cAkt:[],cRen:[],cKej:[],cPro:[],iKini:iKini,iPho:iPho,iPred:iPred,prediksi:prediksi,lewat:lewat,fis:fis,laju:laju,perlu:perlu,selesai:selesai,hari:hari};
  W.forEach(function(d,i){var e=new Date(Math.min(+d+7*864e5,+hari));
    if(i<=iKini){var inc=nilai(e)-nilai(d);if(aktual(d,e)){S.bAkt.push(inc);S.bPer.push(null);}else{S.bAkt.push(null);S.bPer.push(inc);}S.cAkt.push(nilai(e));S.bTgt.push(null);}
    else{S.bAkt.push(null);S.bPer.push(null);S.cAkt.push(null);S.bTgt.push(!lewat&&perlu&&selesai&&d<selesai?perlu*Math.min(1,(selesai-d)/(7*864e5)):null);}
    S.cRen.push(Math.min(100,renc(new Date(+d+7*864e5))));
    var wk=(+d+7*864e5-hari)/(7*864e5);
    S.cKej.push(i>=iKini&&!lewat&&selesai&&perlu!=null?Math.min(100,fis+Math.max(0,wk)*perlu):null);
    S.cPro.push(i>=iKini&&laju?Math.min(100,fis+Math.max(0,wk)*laju):null);});
  return S;
}
function grafikPHO(kd){
  var p=M.paket.filter(function(x){return x.kode===kd;})[0],k=M.kontrak.filter(function(x){return x.kode===kd;})[0];if(!p||!k||k.lain)return;
  var S=seriKejar(p,k),mundur=S.prediksi&&S.selesai?Math.round((S.prediksi-S.selesai)/864e5):null;
  var ring='<div class="grid g4" style="margin:8px 0">'+kpiK('Fisik kini',f2(S.fis)+'%','data iEmon '+tg(M.tglData),'#16A34A')+
    kpiK('Laju aktual',f2(k.laju)+' %/minggu','<span'+tipAttr(lajuTipAktual(k))+'>cara hitung ⓘ</span>','#2E75B6')+
    kpiK('Laju yang diperlukan',S.lewat?'–':f2(S.perlu)+' %/minggu',S.lewat?'PHO sudah lewat':(k.laju>0?f2(S.perlu/k.laju,1)+'× laju aktual · ':'')+'<span'+tipAttr(lajuTipPerlu(k))+'>ⓘ</span>','#D97706')+
    kpiK('Perkiraan 100%',S.prediksi?tg(S.prediksi.toISOString().slice(0,10)):'–',S.prediksi?(mundur>0?'<b class="neg">mundur '+mundur+' hari</b> dari PHO '+tg(k.selesai):'<b class="pos">'+(-mundur)+' hari sebelum PHO</b>'):'fisik tidak bergerak – tidak dapat diperkirakan','#DC2626')+'</div>';
  modal2('<h2 style="margin:0 0 4px;padding-right:46px">Grafik kejar PHO – '+p.kode+'</h2><div class="note">'+esc(p.nama)+' · PHO (selesai kontrak) '+tg(k.selesai)+' · sisa '+(x6Selesai(k)?x6SelesaiChip(k):S.lewat?'<b class="neg">lewat '+(-hariAntara(String(M.tglData).slice(0,10),k.selesai))+' hari</b>':hariAntara(String(M.tglData).slice(0,10),k.selesai)+' hari')+'</div>'+ring+
    '<div class="card"><div style="height:min(56vh,440px)"><canvas id="cPho"></canvas></div>'+
    '<div class="leg" style="margin-top:6px"><span><i style="background:#2E75B6"></i>Progres mingguan aktual</span><span><i style="background:#9DC3E6"></i>Progres mingguan perkiraan (dari data bulanan)</span><span><i style="background:#F4B183"></i>Target mingguan yang harus dikejar</span>'+
    '<span><i style="background:#1F3864;height:3px"></i>Fisik kumulatif</span><span><i style="background:#94A3B8;height:3px"></i>Rencana kumulatif</span><span><i style="background:#D97706;height:3px"></i>Jalur kejar PHO</span><span><i style="background:#DC2626;height:3px"></i>Proyeksi laju saat ini</span></div>'+
    '<div class="note" style="margin-top:6px">Garis tegak: <b style="color:#555">hari ini</b> · <b style="color:#16A34A">PHO target</b> · <b style="color:#DC2626">perkiraan 100% bila laju tetap</b>. iEmon menyimpan fisik per bulan; minggu tanpa riwayat posisi data dihitung dari kenaikan bulanan dibagi rata (warna muda). Riwayat makin rapat sejak pembaruan otomatis v4.3.</div></div>');
  setTimeout(function(){
    var L=[{i:S.iKini,label:'hari ini',color:'#555',dash:[4,4]}];if(S.iPho!=null)L.push({i:S.iPho,label:'PHO '+tglPendek(S.selesai),color:'#16A34A'});if(S.iPred!=null)L.push({i:S.iPred,label:'perkiraan '+tglPendek(S.prediksi)+(mundur>0?' (+'+mundur+' hr)':''),color:'#DC2626'});
    ch2('cPho',{type:'bar',data:{labels:S.lab,datasets:[
      {type:'bar',label:'Mingguan aktual',data:S.bAkt,backgroundColor:'#2E75B6',yAxisID:'y',stack:'w'},
      {type:'bar',label:'Mingguan perkiraan',data:S.bPer,backgroundColor:'#9DC3E6',yAxisID:'y',stack:'w'},
      {type:'bar',label:'Target mingguan',data:S.bTgt,backgroundColor:'#F4B183',yAxisID:'y',stack:'w'},
      {type:'line',label:'Fisik kumulatif',data:S.cAkt,borderColor:'#1F3864',backgroundColor:'#1F3864',borderWidth:2.5,pointRadius:0,yAxisID:'y1'},
      {type:'line',label:'Rencana kumulatif',data:S.cRen,borderColor:'#94A3B8',borderWidth:1.5,pointRadius:0,yAxisID:'y1'},
      {type:'line',label:'Jalur kejar PHO',data:S.cKej,borderColor:'#D97706',borderWidth:2,borderDash:[6,4],pointRadius:0,yAxisID:'y1'},
      {type:'line',label:'Proyeksi laju saat ini',data:S.cPro,borderColor:'#DC2626',borderWidth:2,borderDash:[2,3],pointRadius:0,yAxisID:'y1'}]},
      plugins:[VLINES],options:{maintainAspectRatio:false,interaction:{mode:'index',intersect:false},plugins:{vlines:{lines:L},legend:{display:false},tooltip:{callbacks:{label:function(c){return c.raw==null?null:c.dataset.label+': '+f2(c.raw)+'%';}}}},
        scales:{x:{stacked:true,ticks:{maxRotation:0,autoSkip:true,maxTicksLimit:14}},y:{stacked:true,position:'left',title:{display:true,text:'% per minggu'},beginAtZero:true},y1:{position:'right',min:0,max:100,grid:{drawOnChartArea:false},title:{display:true,text:'kumulatif %'}}}}});},40);
}

/* ---------- peringkat PPK */
var PRK_NAMA={fis:'Deviasi fisik',keu:'Deviasi keuangan',kes:'Skor kesehatan',per:'Peringatan per paket',kem:'Kemantapan jalan',kib:'Kelengkapan KIBIMA',sip:'SIPAKAR',pbj:'Kelengkapan SIPBJ'};
/* v4.22: kelengkapan SIPBJ per PPK = rata-rata tertimbang pagu dari (tahapan SIPBJ selesai ÷ tahapan) × 100 paket berpengadaan; paket tidak terdaftar = 0; tanpa data SIPBJ → komponen dilewati */
function x2PbjPpk(){var o={};if(!(window.X6&&X6().sipbj))return o;M.paket.forEach(function(p){if(!p.sipbj||p.sipbj.err)return;var t=p.sipbj.tahap||[],v=p.sipbj.tidak?0:t.length?t.filter(function(x){return x[1];}).length/t.length*100:null;if(v==null)return;var g=o[p.ppk]=o[p.ppk]||{s:0,w:0,n:0,P:[]};g.s+=v*p.pagu;g.w+=p.pagu;g.n++;g.P.push({kode:p.kode,v:v,tidak:!!p.sipbj.tidak,sel:t.filter(function(x){return x[1];}).length,tot:t.length});});Object.keys(o).forEach(function(k){o[k].v=o[k].w?o[k].s/o[k].w:null;});return o;}
function kemPerPpkBaru(){var o={};try{if(window.KON&&!KON.kosong&&KON.periode&&KON.periode.length){var P=KON.periode,S=statJalan(P[P.length-1],'w2'),S0=P.length>1?statJalan(P[P.length-2],'w2'):null,b={};if(S0)S0.grp.forEach(function(g){b[g.nama]=g.pm;});
  S.grp.forEach(function(g){var d=b[g.nama]!=null?g.pm-b[g.nama]:0;o[g.nama]=0.5*g.pm+0.5*Math.max(0,Math.min(100,50+5*d));});}}catch(e){xvGagal('kemantapan baru',e);}return o;}   /* v6.6 D7 */
function kemPerPpk(){var o={};try{if(window.KON&&!KON.kosong&&KON.periode&&KON.periode.length){var S=statJalan(KON.periode[KON.periode.length-1],'w2');S.grp.forEach(function(g){o[g.nama]=g.pm;});}}catch(e){}return o;}
function hitungPeringkat(){
  var D=M.peringkatDasar||[],B=Object.assign({},M.peringkatBobot||{kes:30,fis:25,keu:20,kem:5,kib:10,per:5,sip:5}),kem=kemPerPpk(),lalu=M.peringkatLalu,pbj=x2PbjPpk();
  if(B.pbj==null){B.kes=Math.max(0,(B.kes||0)-5);B.pbj=5;}   /* v4.22: 5 poin dari skor kesehatan → kelengkapan SIPBJ */
  var baru=!!(M.peringkatBobotLama),kemB=baru?kemPerPpkBaru():kem,BL=Object.assign({},M.peringkatBobotLama||{});if(baru&&BL.pbj==null){BL.kes=Math.max(0,(BL.kes||0)-5);BL.pbj=5;}   /* v6.6 D */
  var totalB=function(B,n,k){var s=0,w=0;Object.keys(B).forEach(function(c){var v=c==='kem'?k:n[c];if(v==null||isNaN(v))return;s+=B[c]*v;w+=B[c];});return w?s/w:0;};
  var total=function(n,k){return totalB(B,n,k);};
  var R=D.map(function(x){var nm=ppkPendek(x.nama),k=kemB[nm];var n=Object.assign({},x.n,{kem:k==null?null:k});
    n.pbj=pbj[x.nama]==null?null:pbj[x.nama].v;x={nama:x.nama,n:n,d0:x};
    var o={nama:nm,full:x.nama,d:x.d0,n:n,tot:total(n,k),pbjD:pbj[x.nama]};
    if(baru&&x.d0.nLama){var kl=kem[nm];o.totLama=totalB(BL,Object.assign({},x.d0.nLama,{pbj:n.pbj}),kl==null?null:kl);}
    if(lalu&&lalu.data&&lalu.data[x.nama]){var ld=Object.assign({},lalu.data[x.nama]);if(baru){ld.kes=ld.kesNP!=null?ld.kesNP:n.kes;delete ld.per;}delete ld.kesNP;/* v6.6: riwayat dihitung dengan aturan baru agar panah tidak lompat palsu */o.lalu=total(Object.assign({kib:x.n.kib,sip:x.n.sip,pbj:n.pbj},ld),k);}/* v4.11/4.15: KIBIMA & SIPAKAR minggu lalu = nilai kini */return o;});
  R.sort(function(a,b){return b.tot-a.tot;});R.forEach(function(o,i){o.rank=i+1;});
  var RL=R.filter(function(o){return o.lalu!=null;}).slice().sort(function(a,b){return b.lalu-a.lalu;});RL.forEach(function(o,i){o.rankLalu=i+1;});
  var naik=R.filter(function(o){return o.lalu!=null&&o.tot-o.lalu>0.5;}).sort(function(a,b){return (b.tot-b.lalu)-(a.tot-a.lalu);})[0];
  R.forEach(function(o){o.lencana=[];if(o.rank===1)o.lencana.push('🏆 PPK terbaik minggu ini');if(naik&&naik===o)o.lencana.push('🚀 Paling naik');});
  return {R:R,B:B,lalu:lalu,adaKem:Object.keys(kem).length>0};
}
function panahRank(o){if(o.rankLalu==null)return '<span class="note">–</span>';var d=o.rankLalu-o.rank;return d>0?'<b class="pos">▲'+d+'</b>':d<0?'<b class="neg">▼'+(-d)+'</b>':'<span class="note">=</span>';}
function penurun(o){
  var B=hitungPeringkat().B,best=null,bv=-1;Object.keys(B).forEach(function(c){var v=o.n[c];if(v==null)return;var r=B[c]*(100-v)/100;if(r>bv){bv=r;best=c;}});
  if(!best)return null;var pk=M.paket.filter(function(p){return p.ppk===o.full&&!p.lain;}),tot=sum(pk,'pagu'),det='';
  if(best==='fis'||best==='keu'){var k=best==='fis'?'dev':'devKeu',x=pk.slice().sort(function(a,b){return a.pagu*a[k]-b.pagu*b[k];})[0];if(x&&x[k]<0)det='deviasi '+(best==='fis'?'fisik':'keuangan')+' paket '+x.kode+' '+sgn(x[k])+'% (bobot '+f2(tot?x.pagu/tot*100:0,1)+'%)';}
  else if(best==='kes'){var y=pk.slice().sort(function(a,b){return a.skor-b.skor;})[0];if(y)det='skor kesehatan paket '+y.kode+' '+Math.round(y.skor)+(y.alasan?' ('+y.alasan.split(';')[0]+')':'');}
  else if(best==='per'){var z=pk.slice().sort(function(a,b){return (b.flags.filter(bukanPengingat).length+b.nWarn)-(a.flags.filter(bukanPengingat).length+a.nWarn);})[0];if(z)det='paket '+z.kode+': '+(z.flags.filter(bukanPengingat).length+z.nWarn)+' peringatan';}
  else if(best==='kib'){var q=pk.map(function(p){return {p:p,o:kbP(p.kode)};}).filter(function(x){return x.o&&x.o.dokKeb;}).sort(function(a,b){return (b.o.dokKeb-b.o.dokReal)-(a.o.dokKeb-a.o.dokReal);})[0];if(q)det='paket '+q.p.kode+' baru '+q.o.dokReal+'/'+q.o.dokKeb+' dokumen KIBIMA';}
  else if(best==='kem'){try{var S=statJalan(KON.periode[KON.periode.length-1],o.nama),r=S.ruas.slice().sort(function(a,b){return a.pm-b.pm;})[0];if(r)det='ruas '+r.id+' '+r.nama+' mantap '+f2(r.pm,1)+'%';}catch(e){}}
  return {c:best,poin:bv,det:det};
}
function peringkatHtml(ringkas){
  var P=hitungPeringkat(),R=P.R;if(!R.length)return '<div class="note">Data peringkat belum tersedia (jalankan Perbarui data dengan script v4.4).</div>';
  var cols=['kes','fis','keu','kem','kib','sip','pbj','per'].filter(function(c){return P.B[c]!=null;});   /* v6.6: 'per' dihapus */
  return '<table class="prk"><tr><th>#</th><th>PPK</th><th class="r">Skor</th>'+(ringkas?'':cols.map(function(c){return '<th class="r">'+PRK_NAMA[c]+'<br><span class="note">bobot '+P.B[c]+'%</span></th>';}).join(''))+'<th class="c">vs minggu lalu</th><th>Lencana</th></tr>'+
    R.map(function(o){var saya=terbatas()&&o.full===M.terbatas.nama;
      return '<tr class="'+(saya?'saya':'')+'" style="cursor:pointer" onclick="go(\'peringkat\')"><td><b style="font-size:16px">'+o.rank+'</b></td><td><b>'+esc(o.nama)+'</b>'+(saya?' <span class="chip c-blue">Anda</span>':'')+'</td>'+
        '<td class="r" style="min-width:110px"><b style="font-size:16px">'+f2(o.tot,1)+'</b><div class="bar"><i style="width:'+o.tot+'%;background:'+(o.rank===1?'#16A34A':'#2E75B6')+'"></i></div></td>'+
        (ringkas?'':cols.map(function(c){var v=o.n[c];return '<td class="r">'+(v==null?'–':f2(v,1))+'</td>';}).join(''))+
        '<td class="c">'+panahRank(o)+(o.lalu!=null?' <span class="note">'+sgn(o.tot-o.lalu,1)+'</span>':'')+'</td><td style="font-size:12px">'+o.lencana.join('<br>')+'</td></tr>';}).join('')+'</table>'+
    (P.lalu?'<div class="note">Dibanding posisi '+tg(P.lalu.tgl)+'.</div>':'<div class="note">Perbandingan minggu lalu tersedia setelah ± 1 minggu pembaruan data dengan v4.4.</div>')+(P.adaKem?'':'<div class="note">Kemantapan jalan belum dimuat – skor sementara dari 4 komponen.</div>');
}
function posisiHtml(){
  if(!terbatas())return '';var P=hitungPeringkat(),o=P.R.filter(function(x){return x.full===M.terbatas.nama;})[0];if(!o)return '';
  var t=penurun(o);
  return '<div class="card pos1" onclick="go(\'peringkat\')"><div class="pn">#'+o.rank+'<small> dari '+P.R.length+'</small></div><div><b>Posisi '+esc(o.nama)+'</b> · skor '+f2(o.tot,1)+' '+panahRank(o)+(o.lencana.length?' · '+o.lencana.join(' · '):'')+
    (t?'<div style="margin-top:3px">Penurun skor terbesar: <b>'+PRK_NAMA[t.c]+'</b> (−'+f2(t.poin,1)+' poin)'+(t.det?' – '+esc(t.det):'')+'</div>':'')+'</div></div>';
}
function isiPeringkat(){muatKP(function(){if(el('bRank'))el('bRank').innerHTML=peringkatHtml(true);if(el('bPos'))el('bPos').innerHTML=posisiHtml();});}
V.peringkat=function(){
  el('main').innerHTML='<div class="card"><div class="load"><div class="spin"></div>Menghitung peringkat…</div></div>';
  muatKP(function(){if(VIEW!=='peringkat')return;var P=hitungPeringkat();
    var h=posisiHtml()+'<div class="card"><h3>Papan peringkat PPK</h3>'+peringkatHtml(false)+'</div>';
    h+='<div class="card" style="margin-top:12px"><h3>Cara penilaian</h3><table><tr><th>Komponen</th><th class="r">Bobot</th><th>Nilai 0–100</th></tr>'+
      '<tr><td>Deviasi fisik PPK</td><td class="r">35%</td><td>100 + 10 × deviasi (deviasi ≥ 0 → 100; −10% → 0)</td></tr>'+
      '<tr><td>Deviasi keuangan PPK</td><td class="r">25%</td><td>100 + 5 × deviasi (deviasi ≥ 0 → 100; −20% → 0)</td></tr>'+
      '<tr><td>Skor kesehatan paket</td><td class="r">20%</td><td>rata-rata skor kesehatan paket, tertimbang pagu</td></tr>'+
      '<tr><td>Peringatan per paket</td><td class="r">10%</td><td>100 − 25 × (jumlah peringatan paket + item ÷ jumlah paket); 4 per paket → 0</td></tr>'+
      '<tr><td>Kemantapan jalan</td><td class="r">10%</td><td>% mantap ruas PPK pada survei IRI terakhir</td></tr></table>'+
      '<div class="note">Skor = Σ (bobot × nilai) ÷ Σ bobot. Panah membandingkan peringkat dengan posisi data ± 7 hari sebelumnya. Lencana: 🏆 peringkat 1 · 🚀 kenaikan skor terbesar (> 0,5 poin).</div></div>';
    h+='<div class="card" style="margin-top:12px"><h3>Angka mentah</h3><table><tr><th>PPK</th><th class="r">Deviasi fisik</th><th class="r">Deviasi keuangan</th><th class="r">Skor kesehatan</th><th class="r">Paket</th><th class="r">Peringatan</th><th class="r">Peringatan K</th><th class="r">% mantap</th><th>Penurun terbesar</th></tr>'+
      P.R.map(function(o){var t=penurun(o);return '<tr><td><b>'+esc(o.nama)+'</b></td><td class="r '+(o.d.devFis<0?'neg':'')+'">'+sgn(o.d.devFis)+'</td><td class="r '+(o.d.devKeu<0?'neg':'')+'">'+sgn(o.d.devKeu)+'</td><td class="r">'+f2(o.d.kes,1)+'</td><td class="r">'+o.d.nPaket+'</td><td class="r">'+o.d.nPer+'</td><td class="r">'+o.d.nK+'</td><td class="r">'+(o.n.kem==null?'–':f2(o.n.kem,1))+'</td><td style="font-size:12px">'+(t?PRK_NAMA[t.c]+' (−'+f2(t.poin,1)+')'+(t.det&&(!terbatas()||o.full===M.terbatas.nama)?' – '+esc(t.det):''):'–')+'</td></tr>';}).join('')+'</table></div>';
    el('main').innerHTML=h;});
};

/* ---------- log akses: satu baris per kunjungan, detak tiap 5 menit selama tab aktif */
var LOGA={id:null,aktif:0,hal:{},t:Date.now(),baruLogin:false};
function perangkatTeks(){var u=navigator.userAgent,hp=/Android|iPhone|iPad|Mobile/i.test(u)?'HP':'Desktop',b=/Edg\//.test(u)?'Edge':/Chrome\//.test(u)?'Chrome':/Firefox\//.test(u)?'Firefox':/Safari\//.test(u)?'Safari':'Browser';return hp+' · '+b+' · '+window.innerWidth+'px';}
function logMulai(){
  if(LOGA.id||!GS)return;LOGA.id='…';
  google.script.run.withSuccessHandler(function(id){LOGA.id=id;}).withFailureHandler(function(){LOGA.id=null;}).mulaiKunjungan(CRED(),{perangkat:perangkatTeks(),login:LOGA.baruLogin,hal:VIEW});
}
function logHal(v){LOGA.hal[v]=(LOGA.hal[v]||0)+1;}
setInterval(function(){if(document.visibilityState==='visible')LOGA.aktif+=15;},15000);
function logDetak(){if(!GS||!LOGA.id||LOGA.id==='…')return;google.script.run.withFailureHandler(function(){}).detak(CRED(),LOGA.id,LOGA.aktif,LOGA.hal);}
setInterval(function(){if(document.visibilityState==='visible')logDetak();},300000);
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')logDetak();});


/* v6.26 butir 5: pilih semester IRI di strip map */
function stripSemPilih(v){SMX.per=v;stripMuat();}
if(typeof stripAlat==='function')stripAlat=(function(f){return function(){f.apply(this,arguments);var t=el('smTools');if(!t)return;var tulis=function(S){if(!S||!(S.lain||[]).length||el('smSem'))return;t.insertAdjacentHTML('afterbegin','<select id="smSem" title="Periode kondisi IRI" onchange="stripSemPilih(this.value)"><option value="">IRI '+esc(S.terbaru)+' (terbaru)</option>'+S.lain.map(function(p){return '<option value="'+esc(p)+'"'+(SMX.per===p?' selected':'')+'>IRI '+esc(p)+'</option>';}).join('')+'</select>');};
  if(SMX.sem)tulis(SMX.sem);else smPanggil('getStripSemester',[],'strip_sem.json').then(function(x){SMX.sem=JSON.parse(x);tulis(SMX.sem);}).catch(function(){SMX.sem={lain:[]};});};})(stripAlat);
