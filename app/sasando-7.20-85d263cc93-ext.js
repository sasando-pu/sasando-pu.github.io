/* ===== v6.50: Lazy-load modul berat DIPA & Revisi + pembaca PDF RKAKL (dimuat via muatExt) ===== */
/* v4.79 pembaca PDF RKAKL (Rincian Kertas Kerja Satker) di browser – pdf.js; hasil = baris s.d. item + PPK + blokir */
async function xdRkBaca(doc){
  var TH=/^\d{1,3}(?:,\d{3})+$/,num=function(s){return +String(s).replace(/[^\d]/g,'')||0;};
  var LV=[['prog',/^\d{3}\.\d{2}\.[A-Z0-9]{2}$/],['ro',/^\d{4}\.[A-Z]{3}\.\d{3}$/],['ro',/^\d{4}\.\d{3}\.\d{3}$/],['kro',/^\d{4}\.[A-Z]{3}$/],['kro',/^\d{4}\.\d{3}$/],['keg',/^\d{4}$/],['akun',/^\d{6}$/],['kmp',/^\d{3}$/],['skmp',/^[A-Z]{1,2}$/]];
  var cur={prog:'',keg:'',kro:'',ro:'',kmp:'',skmp:'',akun:''},ppk='',akv={},sdA={},items=[],alok=null,ta='',rev=null,tgl='',satker='';
  var bersih=function(s){return String(s||'').replace(/\[[^\]]*\]?/g,'').replace(/\s+/g,' ').trim();};
  for(var p=1;p<=doc.numPages;p++){var pg=await doc.getPage(p),tc=await pg.getTextContent(),T=tc.items.filter(function(i){return i.str.trim();}).map(function(i){return {x:i.transform[4],y:i.transform[5],s:i.str.trim(),w:i.width};});
    var semua=T.map(function(t){return t.s;}).join(' ');
    if(!tgl){var mt=semua.match(/(\d{1,2}\s+(?:Januari|Februari|Maret|April|Mei|Juni|Juli|Agustus|September|Oktober|November|Desember)\s+20\d\d)/);if(mt&&/Kupang|Jakarta|,/.test(semua))tgl=mt[1];}
    if(rev==null){var mr=semua.match(/Revisi\s*(?:ke\s*)?[-:]?\s*(\d{1,2})\b/i);if(mr)rev=+mr[1];}
    if(semua.indexOf('RINCIAN KERTAS KERJA')<0)continue;
    var mta=semua.match(/RINCIAN KERTAS KERJA SATKER T\.A\.\s*(\d{4})/);if(mta)ta=mta[1];var ms=semua.match(/UNIT KERJA\s*\((\d{6})\)/);if(ms)satker=ms[1];
    var tA=T.filter(function(t){return t.s==='ALOKASI';})[0];if(tA){var tv=T.filter(function(t){return Math.abs(t.y-tA.y)<2&&TH.test(t.s);})[0];if(tv)alok=num(tv.s);}
    var hY=0;T.forEach(function(t){if(t.s==='(1)'||t.s==='(2)')hY=Math.max(hY,t.y);});
    var yTtd=-1;T.forEach(function(t){if(/^Catatan|KUASA PENGGUNA|^NIP\b|^(Kupang|Jakarta)\s*,/.test(t.s))yTtd=Math.max(yTtd,t.y);});   /* v4.79: blok tanda tangan diabaikan */
    var R={};T.forEach(function(t){if(t.y>=hY-1||t.y<=yTtd+1)return;if(/^Catatan|^\d\. [*UP] =|KUASA PENGGUNA|^Kupang|^NIP/.test(t.s))return;var k=Math.round(t.y);(R[k]=R[k]||[]).push(t);});
    var Y=Object.keys(R).map(Number).sort(function(a,b){return b-a;}),rows=Y.map(function(y){var L=R[y].sort(function(a,b){return a.x-b.x;});return {y:y,L:L};});
    /* klasifikasi baris */
    rows.forEach(function(r){var L=r.L,f=L[0];r.code=null;r.lv=null;
      if(f.x<80){for(var i=0;i<LV.length;i++)if(LV[i][1].test(f.s)){r.lv=LV[i][0];r.code=f.s;break;}}
      r.txtS=L.filter(function(t){return t.x>=80&&t.x<95&&!TH.test(t.s)&&t.s!=='>'&&t.s!=='-';}).map(function(t){return t.s;}).join(' ');
      r.txtI=L.filter(function(t){return t.x>=95&&t.x<285;}).map(function(t){return t.s;}).join(' ');
      var j=L.filter(function(t){return t.x+t.w>440&&t.x<530&&TH.test(t.s);});r.jml=j.length?num(j[j.length-1].s):null;
      r.blk=L.some(function(t){return t.x>=525&&/\*/.test(t.s);});r.sd=(L.filter(function(t){return t.x>=540&&/^(RM|PLN|PNBP|SBSN|PDN|BLU|HLN|HDN|SBN)$/.test(t.s);})[0]||{}).s||'';
      r.ppk=L.some(function(t){return t.s==='>'&&t.x<95;});r.dash=L.some(function(t){return t.s==='-'&&t.x<97;});
      r.kppn=/^\(KPPN|^Lokasi\s*:|^JUMLAH /.test(r.txtS);});
    /* gabung teks nama terbungkus ke baris kode/item terdekat (±9 pt) */
    var dekat=function(i,uji){var best=-1,bd=9.5;for(var j=Math.max(0,i-4);j<Math.min(rows.length,i+5);j++){if(j===i||!uji(rows[j]))continue;var d=Math.abs(rows[j].y-rows[i].y);if(d<bd){bd=d;best=j;}}return best;};
    rows.forEach(function(r,i){r.namaS=[];r.namaI=[];});
    rows.forEach(function(r,i){if(r.code||r.ppk||r.kppn)return;
      if(r.txtS&&r.jml==null){var j=dekat(i,function(o){return !!o.code&&o.lv!=='akun';});if(j>=0)rows[j].namaS.push([r.y,r.txtS]);}
      if(r.txtI&&r.jml==null){var j2=dekat(i,function(o){return o.jml!=null&&!o.code&&!o.ppk;});if(j2>=0)rows[j2].namaI.push([r.y,r.txtI]);}});
    rows.forEach(function(r){
      if(r.code){var nm=bersih([[r.y,r.txtS]].concat(r.namaS).sort(function(a,b){return b[0]-a[0];}).map(function(a){return a[1];}).join(' ')),kd=r.code,val=r.jml||0;
        if(r.lv==='prog')cur={prog:kd+' - '+nm,keg:'',kro:'',ro:'',kmp:'',skmp:'',akun:''};
        else if(r.lv==='keg'){cur.keg=kd+' - '+nm;cur.kro=cur.ro=cur.kmp=cur.skmp=cur.akun='';}
        else if(r.lv==='kro'){cur.kro=kd.split('.').pop()+' - '+nm;cur.ro=cur.kmp=cur.skmp=cur.akun='';}
        else if(r.lv==='ro'){cur.ro=kd.split('.').pop()+' - '+nm;cur.kmp=cur.skmp=cur.akun='';}
        else if(r.lv==='kmp'){cur.kmp=kd+' - '+nm;cur.skmp=cur.akun='';}
        else if(r.lv==='skmp'){cur.skmp=kd+' - '+nm;cur.akun='';}
        else if(r.lv==='akun'){cur.akun=kd+' - '+nm;ppk='';var k=[cur.keg,cur.kro,cur.ro,cur.kmp,cur.skmp,cur.akun].join('\u0001');akv[k]=(akv[k]||0)+val;sdA[k]=r.sd||sdA[k]||'RM';}
        return;}
      if(r.ppk){var g=r.L.filter(function(t){return t.x>95&&t.x<285;}).map(function(t){return t.s;}).join(' '),m=g.match(/PPK\s*(\d+\.\d+)/);ppk=m?'PPK '+m[1]:(/Satker/i.test(g)?'Satker Induk':g.slice(0,40));return;}
      if(!cur.akun||r.kppn||r.jml==null)return;
      var nm2=String([[r.y,r.txtI]].concat(r.namaI).sort(function(a,b){return b[0]-a[0];}).map(function(a){return a[1];}).join(' ')).replace(/\s+/g,' ').trim();
      if(!nm2&&!r.dash)return;
      items.push({k:[cur.keg,cur.kro,cur.ro,cur.kmp,cur.skmp,cur.akun].join('\u0001'),p:ppk||'Satker Induk',n:nm2,v:r.jml,b:r.blk,prog:cur.prog});});
  }
  var S={};items.forEach(function(x){if(akv[x.k]!=null)S[x.k]=(S[x.k]||0)+x.v;});var out=[],tanpa=[];
  items.forEach(function(x){if(akv[x.k]==null||Math.abs(S[x.k]-akv[x.k])>=1)return;var k=x.k.split('\u0001');out.push(k.concat([k[5].slice(0,2),sdA[x.k]||'RM',x.v,x.b?x.v:0,x.prog,'',x.p,x.n.slice(0,160)]));});
  var prog=cur.prog;Object.keys(akv).forEach(function(kk){if(Math.abs((S[kk]||0)-akv[kk])>=1){var k=kk.split('\u0001');tanpa.push(k[5]);out.push(k.concat([k[5].slice(0,2),sdA[kk]||'RM',akv[kk],0,prog,'','','(rincian item tidak terbaca)']));}});
  var tot=out.reduce(function(s,r){return s+r[8];},0);
  return {ta:ta,rev:rev,tgl:tgl,satker:satker,alok:alok,total:tot,blokir:out.reduce(function(s,r){return s+r[9];},0),tanpa:tanpa,akun:Object.keys(akv).length,rows:out};
}

/* ------------------------------------------------ item 7: notifikasi revisi baru (Quick Report tanpa rincian item) */
function xdBaruList(){return Object.keys(XD_I).filter(function(k){var x=XD_I[k];return !x.it&&(x.rk||1)===1&&+k.slice(0,4)>=2025;}).sort();}
function xdBanner(){var e=el('xdBan');if(!e)return;var L=xdBaruList();if(!L.length||!xdAdmin()||xdJuri()){e.innerHTML='';return;}
  e.innerHTML='<div class="msg warn" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span style="font-size:20px">🔔</span><div style="flex:1;min-width:220px"><b>'+L.map(function(k){return k.slice(0,4)+' '+xdRev(k.split('_')[1]);}).join(', ')+'</b> terdeteksi dari SAKTI (Quick Report, rincian s.d. akun). Unggah <b>Form A + Form B + RKAKL</b> revisi tersebut supaya rincian sampai item, PPK, dan blokir tersedia.</div><button class="btn" onclick="xdUnggahPilih()">⬆ Unggah PDF RKAKL</button></div>';}
/* ------------------------------------------------ pohon (dari v4.78, diperluas: blokir, realisasi iEmon, paket) */
var XD_LV=['','Kegiatan','KRO','RO','Komponen','Sub komp.','Akun','Item'];
function xdItemAda(S){return !!(S&&S.rows&&S.rows.some(function(r){return r.length>13&&r[13];}));}
function xdPohon(S,ppkF){var N={},det=xdItemAda(S),nm=S.names||{};
  S.rows.forEach(function(r){var pp=det?xdPpkN(r[12]):'';if(ppkF&&det&&pp!==ppkF)return;var a=+r[8]||0,bl=+r[9]||0,seg=[xdSeg(r[0]),xdSeg(r[1]),xdSeg(r[2]),xdSeg(r[3]),xdSeg(r[4]),xdSeg(r[5])],key='',par='';
    for(var l=1;l<=7;l++){if(l===7&&!det)break;var s=l<7?seg[l-1]:(pp+' · '+String(r[13]||'').trim());key=key?key+'|'+s:s;
      var x=N[key]||(N[key]={k:key,l:l,p:par,s:s,a:0,b:0,ppk:{}});x.a+=a;x.b+=bl;if(pp)x.ppk[pp]=1;
      if(!x.n){if(l===7)x.n=String(r[13]||'');else x.n=nm[seg[l-1]]||xqNama(r[l-1])||'';}
      par=key;}});return N;}
function xdGabung(A0,B0,ppkF){var A=xdPohon(A0,ppkF),B=xdPohon(B0,ppkF),K={},O={},maxL=xdItemAda(A0)&&xdItemAda(B0)?7:6;
  Object.keys(A).concat(Object.keys(B)).forEach(function(k){K[k]=1;});
  Object.keys(K).forEach(function(k){var a=A[k],b=B[k],x=b||a;if(x.l>maxL)return;var s=a?a.a:0,j=b?b.a:0;O[k]={k:k,l:x.l,p:x.p,s:x.s,n:(b&&b.n)||(a&&a.n)||'',sem:s,jad:j,d:j-s,bl:b?b.b:0,blA:a?a.b:0,baru:!a,hapus:!b,ppk:Object.keys(Object.assign({},a?a.ppk:{},b?b.ppk:{})),anak:[]};});
  Object.keys(O).forEach(function(k){var x=O[k];if(x.p&&O[x.p])O[x.p].anak.push(k);});
  return {O:O,akar:Object.keys(O).filter(function(k){return !O[k].p;}),maxL:maxL};}
/* item 10 & 11: peta iEmon (TA berjalan) per kode pohon: pagu, realisasi, paket */
function xdIemon(){var R={};if(!M||!M.item||String(M.tahun)!==String(XD.ta))return null;
  M.item.forEach(function(i){var k=String(i.komp||'').split('.');if(k.length<4)return;var segs=[k[0],k[1],k[2],k[3],i.paket];
    for(var l=1;l<=5;l++){var key=segs.slice(0,l).join('|'),o=R[key]||(R[key]={pg:0,rl:0,pk:{}});o.pg+=+i.pagu||0;o.rl+=+i.real||0;if(l>=3)o.pk[i.paket]=1;}});
  return R;}
function xdPaket(kd){return (M&&M.paket||[]).filter(function(p){return p.kode===kd;})[0];}
/* ------------------------------------------------ item 9: usulan label otomatis */
function xdLabelAuto(SA,SB){if(!SA||!SB)return '';var G=xdGabung(SA,SB,''),O=G.O,tA=0,tB=0,bA=0,bB=0;G.akar.forEach(function(k){tA+=O[k].sem;tB+=O[k].jad;bA+=O[k].blA;bB+=O[k].bl;});
  var d=tB-tA,ro=Object.keys(O).filter(function(k){return O[k].l===3&&Math.abs(O[k].d)>=1;}),kroB=Object.keys(O).filter(function(k){return O[k].l===2&&O[k].baru;}),L=[];
  if(kroB.length)L.push('KRO baru '+kroB.map(function(k){return O[k].s;}).join(', '));
  if(Math.abs(d)>=1)L.push(d<0?'Pemotongan pagu':'Penambahan pagu');else if(ro.length>1)L.push('Pergeseran antar-RO');else if(ro.length===1)L.push('Pergeseran dalam RO');
  if(bB<bA-1)L.push(bB<1?'Buka blokir':'Buka blokir sebagian');else if(bB>bA+1)L.push('Blokir');
  var ak={};Object.keys(O).forEach(function(k){var x=O[k];if(x.l===6&&Math.abs(x.d)>=1)ak[x.s.slice(0,2)]=1;});
  if(!L.length&&Object.keys(ak).length)L.push('Pergeseran antar-akun');if(!L.length)L.push('Revisi administrasi (pagu tetap)');return L.join(' · ');}
/* ================================================ TAB RINGKASAN */
function xdRingkas(){var e=el('xdIsi'),L=xdDaftar(),adm=xdAdmin()&&!xdJuri(),ts=xdTahun(),curTa=xdCurTa();if(!e)return;
  var selHtml='<select class="q" id="xdTaSel" style="font-size:20px;font-weight:700;margin-top:2px" onchange="window._xdUserTa=1;window._xdUserTaFor=\''+esc(curTa)+'\';XD.ta=this.value;XD.a=XD.b=\'\';xdSimpan();V.dipa()">'+ts.map(function(t){return '<option value="'+esc(t)+'"'+(t===XD.ta?' selected':'')+'>'+esc(t)+'</option>';}).join('')+'</select>';
  if(!L.length){
    var adaLain=ts.filter(function(t){return t!==XD.ta&&xdDaftar(t).length>0;});
    var thLain=adaLain.length?adaLain[adaLain.length-1]:'';
    var hasSaktiTa=!!(XN_S&&String(XN_S._ta||'')===String(XD.ta)&&(XN_S.revisi||XN_S.rpd||XN_S.pok||XN_S.qr||XN_S.arsip||XN_S.notif));
    var hero0='<div class="card" style="background:linear-gradient(135deg,var(--side),var(--bar));color:#fff;padding:18px 20px">'+
      '<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;align-items:center"><div><div style="color:#DCE6F2;font-size:12px;letter-spacing:.08em">DIPA SATKER PJN WILAYAH II NTT · TA</div>'+selHtml+'</div>'+(adm?xdTombolAdmin(1):'')+'</div>'+
      '<div style="margin-top:12px;color:#DCE6F2;font-size:13px">Belum ada arsip DIPA / revisi untuk <b>TA '+esc(XD.ta)+'</b>'+(hasSaktiTa?' (sebagian tabel SAKTI TA '+esc(XD.ta)+' sudah masuk, namun snapshot Quick Report / PDF RKAKL belum tersedia)':' — menunggu kiriman SAKTI TA '+esc(XD.ta)+' atau unggahan PDF RKAKL TA '+esc(XD.ta))+'.</div></div>';
    var refHtml='';
    if(hasSaktiTa){
      var sList=[['rpd','RPD Halaman III'],['revisi','Riwayat revisi DIPA'],['arsip','Arsip data revisi'],['tahap','Tahap usulan revisi'],['notif','Notifikasi SAKTI'],['pok','POK']].filter(function(k){return XN_S[k[0]];});
      refHtml+='<div class="card" style="margin-top:12px;border-left:4px solid #16A34A"><h3>✓ Data SAKTI TA '+esc(XD.ta)+' yang Sudah Masuk</h3><div style="display:flex;gap:8px;flex-wrap:wrap;margin:8px 0">'+sList.map(function(k){var o=XN_S[k[0]];return '<span class="chip" style="background:#DCFCE7;color:#166534"><b>'+esc(k[1])+'</b> · '+((o.rows&&o.rows.length)||0)+' baris</span>';}).join('')+'</div><button class="btn o" onclick="xdTab(\'status\')">🗂 Lihat rincian tabel SAKTI TA '+esc(XD.ta)+'</button></div>';
    }
    if(typeof M!=='undefined'&&M&&String(M.tahun)===String(XD.ta)&&M.paket&&M.paket.length){
      var pgTot=M.paket.reduce(function(a,p){return a+(+p.pagu||0);},0);
      var byPpk={};M.paket.forEach(function(p){var k=p.ppk||'Lainnya';byPpk[k]=byPpk[k]||{n:0,pg:0};byPpk[k].n++;byPpk[k].pg+=(+p.pagu||0);});
      refHtml+='<div class="card" style="margin-top:12px;border-left:4px solid #E8A317"><h3>📊 Referensi Pagu Awal TA '+esc(XD.ta)+' (dari iEmon / Penganggaran '+esc(XD.ta)+')</h3>'+
        '<div class="note" style="margin-bottom:8px">Sambil menunggu kiriman SAKTI TA '+esc(XD.ta)+' / PDF RKAKL <code>Rev-00</code>, berikut pagu awal yang sudah terbaca dari iEmon: <b>Rp '+xdM(pgTot)+' M</b> ('+M.paket.length+' paket).</div>'+
        '<div style="display:flex;gap:8px;flex-wrap:wrap">'+Object.keys(byPpk).sort().map(function(k){return '<span class="chip" style="background:#FEF3C7;color:#92400E"><b>'+esc(k)+'</b>: Rp '+xdM(byPpk[k].pg)+' M ('+byPpk[k].n+' pkt)</span>';}).join('')+'</div></div>';
    }
    var saran='<div class="card" style="margin-top:12px;border-left:4px solid #2E75B6">'+
      '<h3>📥 Data DIPA &amp; SAKTI TA '+esc(XD.ta)+' Belum Tersedia</h3>'+
      '<p style="margin:6px 0 10px;color:var(--mut)">Halaman ini kini otomatis mengikuti tahun anggaran pada header (<b>TA '+esc(XD.ta)+'</b>) sehingga tidak mencampur angka TA sebelumnya. Untuk melengkapi data DIPA TA '+esc(XD.ta)+', lakukan salah satu langkah berikut:</p>'+
      '<ol style="margin:0 0 12px 18px;line-height:1.7">'+
      '<li><b>Unggah PDF RKAKL TA '+esc(XD.ta)+'</b> (Form A + Form B + RKAKL <code>Rev-00</code>) untuk langsung memunculkan pagu per PPK, blokir, dan garis waktu revisi.</li>'+
      '<li><b>Ambil lewat Bookmark SAKTI TA '+esc(XD.ta)+':</b> login portal <b>sakti.kemenkeu.go.id</b> dengan memilih <b>TA '+esc(XD.ta)+'</b> (pastikan pojok kanan atas tertulis <code>OPERATOR SATKER 693918 '+esc(XD.ta)+'</code>), lalu klik bookmark <b>⇪ Kirim ke SASANDO › Ambil semua data SAKTI</b>.</li>'+
      '<li><b>Klik "Muat ulang arsip"</b> bila berkas PDF/snapshot TA '+esc(XD.ta)+' sudah ada di folder Drive data SASANDO.</li></ol>'+
      '<div style="display:flex;gap:8px;flex-wrap:wrap">'+
      (adm?'<button class="btn" onclick="xdUnggahPilih()">⬆ Unggah PDF RKAKL TA '+esc(XD.ta)+'</button><button class="btn o" onclick="ikUnggahPilih()" title="Rencana per bulan untuk deviasi IKPA">Unggah PDF DIPA petikan (Halaman III)</button><button class="btn o" onclick="xdTab(\'status\')">🗂 Status data SAKTI</button><button class="btn o" onclick="xdBangun()">📥 Muat ulang arsip</button>':'')+
      (thLain?'<button class="btn o" onclick="window._xdUserTa=1;window._xdUserTaFor=\''+esc(curTa)+'\';XD.ta=\''+esc(thLain)+'\';XD.a=XD.b=\'\';xdSimpan();V.dipa()">📂 Lihat arsip DIPA TA '+esc(thLain)+'</button>':'')+
      '</div></div>';
    e.innerHTML=hero0+refHtml+saran;return;}
  var x0=xdX(L[0]),xn=xdX(L[L.length-1]),net=xn.t-x0.t;
  var hero='<div class="card" style="background:linear-gradient(135deg,var(--side),var(--bar));color:#fff;padding:18px 20px">'+
    '<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;align-items:center"><div><div style="color:#DCE6F2;font-size:12px;letter-spacing:.08em">DIPA SATKER PJN WILAYAH II NTT · TA</div>'+selHtml+'</div>'+(adm?xdTombolAdmin(1):'')+'</div>'+
    '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px;margin-top:14px">'+
    [['Pagu terakhir · '+xdRev(L[L.length-1]),'Rp '+xdM(xn.t)+' M',xdLabel(L[L.length-1])],['Jumlah revisi',String(L.length-1),'sejak DIPA awal '+(x0.tg||'')],
     ['Perubahan dari DIPA awal',(net>=0?'▲ ':'▼ ')+'Rp '+xdM(Math.abs(net))+' M',x0.t?f2(net/x0.t*100,1)+'% dari Rp '+xdM(x0.t)+' M':''],
     ['Blokir aktif','Rp '+xdM(xn.bl||0)+' M',(xn.it?'dari rincian item RKAKL':'Quick Report s.d. akun')]].map(function(k){return '<div><div style="color:#DCE6F2;font-size:12px">'+esc(k[0])+'</div><div style="font-size:28px;font-weight:800;line-height:1.2;color:#B45309">'+esc(k[1])+'</div><div style="color:#DCE6F2;font-size:12px">'+esc(k[2]||'')+'</div></div>';}).join('')+'</div></div>';
  var tl='<div class="card"><h3>🗓 Garis waktu revisi TA '+esc(XD.ta)+'</h3><div class="note">Klik kartu untuk membuka pergeseran revisi itu terhadap revisi sebelumnya.</div><div style="display:flex;gap:10px;overflow-x:auto;padding:8px 2px 4px">'+
    L.map(function(h,i){var x=xdX(h),p=i?xdX(L[i-1]):null,d=p?x.t-p.t:0,lb=xdLabel(h);return '<div onclick="XD.a=\''+(i?L[i-1]:h)+'\';XD.b=\''+h+'\';xdTab(\'geser\')" style="cursor:pointer;min-width:150px;max-width:180px;flex:0 0 auto;border:1px solid var(--line);border-top:4px solid '+(!p?'var(--side)':d>0?'var(--ok)':d<0?'var(--bad)':'#94A3B8')+';border-radius:12px;padding:8px 10px;background:#fff">'+
      '<div style="font-weight:800">'+xdRev(h)+'</div><div class="note">'+esc(x.tg||x.d||'')+'</div><div style="font-size:12px;min-height:30px">'+esc(trunc(lb||(i?'(belum ada label)':'DIPA awal'),48))+'</div>'+
      '<div style="font-weight:700">Rp '+xdM(x.t)+' M</div><div class="'+(d>0?'ok':d<0?'neg':'note')+'" style="font-size:12px">'+(p?(d?(d>0?'▲ ':'▼ ')+xdM(Math.abs(d))+' M':'= pagu tetap'):'awal')+'</div>'+(x.bl?'<div class="note">blokir '+xdM(x.bl)+' M</div>':'')+(x.it?'':'<div class="chip" style="background:#FEF3C7">s.d. akun</div>')+'</div>';}).join('')+'</div></div>';
  var wf='<div class="card"><h3>💧 Waterfall pagu: DIPA awal → '+xdRev(L[L.length-1])+'</h3><div style="height:280px"><canvas id="xdWf"></canvas></div></div>';
  e.innerHTML=hero+tl+'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(380px,1fr));gap:12px">'+wf+'<div class="card" id="xdPpkC"><h3>👷 Pergeseran per PPK · '+(L.length>1?xdRev(L[L.length-2])+' → ':'')+xdRev(L[L.length-1])+'</h3><div class="load"><div class="spin"></div>Memuat…</div></div></div><div id="xdBlokirC"></div><div id="xdRpdC"></div>';
  xdWaterfall('xdWf',L);
  if(typeof window.v47DipaEkstra==='function')setTimeout(function(){window.v47DipaEkstra(XD.ta,L[L.length-1],xn);},40);
  if(L.length>1){var xdBw=new Promise(function(r){setTimeout(function(){r('waktu');},30000);});Promise.race([Promise.all([xqSnap(XD.ta,L[L.length-2]),xqSnap(XD.ta,L[L.length-1])]),xdBw]).then(function(p){if(p==='waktu')throw new Error('Server belum menjawab setelah 30 detik');xdPpkKartu(p[0],p[1],L[L.length-2],L[L.length-1]);if(typeof window.v47BlokirKartu==='function')window.v47BlokirKartu(p[1],XD.ta,L[L.length-1]);}).catch(function(er){var e=el('xdPpkC');if(e)e.innerHTML='<h3>👷 Per PPK</h3><div class="msg warn">Gagal memuat: '+pesanGagal(er)+'</div><button class="btn" onclick="render()">↻ Coba lagi</button>';});}
  else{el('xdPpkC').innerHTML='<h3>👷 Per PPK</h3><div class="note">Baru satu revisi.</div>';xqSnap(XD.ta,L[L.length-1]).then(function(s0){if(typeof window.v47BlokirKartu==='function')window.v47BlokirKartu(s0,XD.ta,L[L.length-1]);}).catch(function(){});}}
function xdTombolAdmin(gelap){var st=gelap?'background:#fff;color:var(--side)':'';return '<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn" style="'+st+'" onclick="xdUnggahPilih()">⬆ Unggah PDF RKAKL</button><button class="btn" style="'+st+'" onclick="ikUnggahPilih()">Unggah PDF DIPA petikan (Halaman III)</button><button class="btn" style="'+st+'" onclick="xdBangun()">📥 Muat ulang arsip</button><span id="xdM" style="align-self:center"></span></div><input type="file" id="xdF" accept=".pdf" multiple style="display:none" onchange="xdUnggah(this)">';}
function xdWaterfall(id,L){var D=[],lab=[],col=[];L.forEach(function(h,i){var t=xdX(h).t/1e9;if(!i){D.push([0,t]);col.push('#14274A');}else{var p=xdX(L[i-1]).t/1e9;D.push([p,t]);col.push(t>=p?'#16A34A':'#DC2626');}lab.push(xdRev(h));});
  var tn=xdX(L[L.length-1]).t/1e9;D.push([0,tn]);col.push('#E8A317');lab.push('Akhir');
  return chart(id,{type:'bar',data:{labels:lab,datasets:[{data:D,backgroundColor:col,borderRadius:3}]},options:{maintainAspectRatio:false,animation:false,plugins:{legend:{display:false},tooltip:{callbacks:{label:function(c){var v=c.raw;return c.dataIndex&&c.dataIndex<L.length?'Δ '+f2(v[1]-v[0],2)+' M → '+f2(v[1],2)+' M':'Rp '+f2(v[1],2)+' M';},afterLabel:function(c){return c.dataIndex<L.length?xdLabel(L[c.dataIndex]):'';}}}},scales:{y:{beginAtZero:false,ticks:{callback:function(v){return v+' M';}}}}}});}
/* item 12: kartu PPK saya / per PPK */
function xdPpkKartu(SA,SB,a,b){var e=el('xdPpkC');if(!e)return;if(!SA||!SB){e.innerHTML='<h3>👷 Per PPK</h3><div class="msg warn">Snapshot belum terbaca.</div>';return;}
  if(!xdItemAda(SA)||!xdItemAda(SB)){e.innerHTML='<h3>👷 Per PPK</h3><div class="note">Rincian per PPK butuh RKAKL s.d. item untuk '+xdRev(a)+' dan '+xdRev(b)+'.'+(xdAdmin()?' Unggah PDF RKAKL.':'')+'</div>';return;}
  var P={},it=function(S,k){S.rows.forEach(function(r){var p=xdPpkN(r[12])||'Satker Induk',o=P[p]||(P[p]={s:0,j:0,bl:0});o[k]+=+r[8]||0;if(k==='j')o.bl+=+r[9]||0;});};it(SA,'s');it(SB,'j');
  var saya=xdPpkSaya(),G=saya?xdGabung(SA,SB,saya):null,h='<h3>👷 '+(saya?esc(saya)+' · ':'Per PPK · ')+xdRev(a)+' → '+xdRev(b)+'</h3>';
  if(saya){var o=P[saya]||{s:0,j:0,bl:0},d=o.j-o.s,T=Object.keys(G.O).map(function(k){return G.O[k];}).filter(function(x){return x.l===G.maxL&&Math.abs(x.d)>=1;}).sort(function(p,q){return Math.abs(q.d)-Math.abs(p.d);}).slice(0,5);
    h+='<div style="display:flex;gap:16px;flex-wrap:wrap;margin:6px 0"><div><div class="note">Pagu '+esc(saya)+'</div><div style="font-size:28px;font-weight:800">Rp '+xdM(o.j)+' M</div></div><div><div class="note">Selisih</div><div style="font-size:28px;font-weight:800" class="'+(d>=0?'ok':'neg')+'">'+(d>=0?'▲ ':'▼ ')+f2(Math.abs(d)/1e6,0)+' jt</div></div>'+(o.bl?'<div><div class="note">Blokir</div><div style="font-size:28px;font-weight:800">'+f2(o.bl/1e6,0)+' jt</div></div>':'')+'</div>'+
      '<h4 style="margin:8px 0 4px">5 item berubah terbesar</h4>'+(T.length?'<div class="tbl"><table>'+T.map(function(x){return '<tr><td>'+esc(trunc(x.n,70))+'<div class="note">'+esc(x.k.split('|').slice(1,6).join('.'))+'</div></td><td class="r '+(x.d>0?'ok':'neg')+'">'+(x.d>0?'▲ ':'▼ ')+f2(Math.abs(x.d)/1e6,0)+' jt</td></tr>';}).join('')+'</table></div>':'<div class="note">Tidak ada item '+esc(saya)+' yang berubah.</div>')+
      '<div style="margin-top:6px"><a class="cara" onclick="XD.a=\''+a+'\';XD.b=\''+b+'\';xdTab(\'geser\')">Buka pohon lengkap ›</a></div>';}
  else{var K=Object.keys(P).sort(),mx=Math.max.apply(null,K.map(function(k){return Math.abs(P[k].j-P[k].s);}).concat([1]));
    h+='<div class="tbl"><table><tr><th>PPK</th><th class="r">Semula (M)</th><th class="r">Menjadi (M)</th><th>Selisih (jt)</th></tr>'+K.map(function(k){var o=P[k],d=o.j-o.s,w=Math.round(Math.abs(d)/mx*60);
      return '<tr style="cursor:pointer" onclick="XD.ppk=\''+k+'\';XD.a=\''+a+'\';XD.b=\''+b+'\';xdTab(\'geser\')"><td><b>'+esc(k)+'</b></td><td class="r">'+xdM(o.s)+'</td><td class="r">'+xdM(o.j)+'</td><td><div style="display:flex;align-items:center;gap:6px"><div style="width:62px;display:flex;justify-content:'+(d<0?'flex-end':'flex-start')+'"><div style="height:10px;width:'+w+'px;background:'+(d<0?'var(--bad)':'var(--ok)')+';border-radius:3px"></div></div><span class="'+(d>0?'ok':d<0?'neg':'')+'">'+(Math.abs(d)<1?'–':(d>0?'▲ ':'▼ ')+f2(Math.abs(d)/1e6,0))+'</span></div></td></tr>';}).join('')+'</table></div><div class="note">Klik baris untuk membuka pohon PPK itu.</div>'+xdPpkIemon(P,K,b);}
  e.innerHTML=h;}
/* v6.75 butir 4: pagu per PPK menurut RKAKL dan iEmon berdampingan, supaya bedanya tidak dikira salah hitung */
function xdPpkIemon(P,K,b){if(!M||String(M.tahun)!==String(XD.ta)||PPK!=='Semua PPK')return '';var I={};(M.paket||[]).forEach(function(p){if(p.lain)return;var k=xdPpkN(p.ppk)||'Satker Induk';I[k]=(I[k]||0)+(+p.pagu||0);});
  var KK=K.concat(Object.keys(I).filter(function(k){return K.indexOf(k)<0;})).sort(),tS=0,tI=0,beda=0,isi=KK.map(function(k){var s=P[k]?P[k].j:0,i=I[k]||0;tS+=s;tI+=i;if(Math.abs(s-i)>=1)beda++;return '<tr><td>'+esc(k)+'</td><td class="r">'+f2(s,0)+'</td><td class="r">'+f2(i,0)+'</td><td class="r">'+(Math.abs(s-i)<1?'–':sgn(s-i,0))+'</td></tr>';}).join('');
  if(!beda)return '<div class="note">Pagu per PPK sama dengan iEmon per '+tg(M.tglData)+'.</div>';
  return '<details style="margin-top:8px"><summary>Beda dengan pagu iEmon ('+beda+' PPK)</summary><div class="tbl"><table><tr><th>PPK</th><th class="r">RKAKL '+xdRev(b)+' (Rp)</th><th class="r">iEmon '+tg(M.tglData)+' (Rp)</th><th class="r">Selisih (Rp)</th></tr>'+isi+'<tr class="tot"><td>Total</td><td class="r">'+f2(tS,0)+'</td><td class="r">'+f2(tI,0)+'</td><td class="r">'+(Math.abs(tS-tI)<1?'–':sgn(tS-tI,0))+'</td></tr></table></div><div class="note">'+(Math.abs(tS-tI)<1?'Totalnya sama. Bedanya hanya pembagian: RKAKL memakai penanda PPK di tiap item, iEmon memakai PPK paket, sehingga item dukungan milik satu paket bisa tercatat di PPK atau Satker Induk.':'Totalnya juga berbeda, biasanya karena salah satu sumber belum memuat revisi terakhir. Bandingkan tanggal keduanya.')+'</div></details>';}

/* ================================================ TAB PERGESERAN */
function xdGeser(){var e=el('xdIsi'),L=xdDaftar(),ts=xdTahun(),adm=xdAdmin()&&!xdJuri();if(!e)return;
  var opt=function(v){return L.map(function(h){var x=xdX(h),lb=xdLabel(h);return '<option value="'+h+'"'+(h===v?' selected':'')+'>'+xdRev(h)+(x.tg?' · '+esc(x.tg):'')+(lb?' · '+esc(trunc(lb,28)):'')+'</option>';}).join('');};
  var h='<div class="card"><h3>🔀 Pergeseran anggaran antar-revisi DIPA</h3>';
  if(L.length<2)h+='<div class="msg warn">Baru '+L.length+' revisi tersimpan untuk TA '+esc(XD.ta)+'.</div>';
  h+='<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:end">'+
    '<label><div class="lbl">TA</div><select class="q" onchange="XD.ta=this.value;XD.a=XD.b=\'\';xdSimpan();V.dipa()">'+ts.map(function(t){return '<option'+(t===XD.ta?' selected':'')+'>'+t+'</option>';}).join('')+'</select></label>'+
    (L.length>=2?'<label><div class="lbl">Semula</div><select class="q" id="xdA" onchange="XD.a=this.value;xdSimpan();xdMuat()">'+opt(XD.a)+'</select></label><span style="padding-bottom:8px">→</span>'+
    '<label><div class="lbl">Menjadi</div><select class="q" id="xdB" onchange="XD.b=this.value;xdSimpan();xdMuat()">'+opt(XD.b)+'</select></label>'+
    '<button class="btn" onclick="var p=xdDaftar(),i=p.indexOf(XD.b);if(i>0){XD.a=p[i-1];el(\'xdA\').value=XD.a;xdSimpan();xdMuat();}">↺ revisi sebelumnya</button>'+
    '<button class="btn" onclick="var p=xdDaftar();XD.a=p[0];XD.b=p[p.length-1];el(\'xdA\').value=XD.a;el(\'xdB\').value=XD.b;xdSimpan();xdMuat()">DIPA awal → terakhir</button>':'')+'</div>';
  h+='<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">'+L.map(function(hh){var x=xdX(hh),lb=xdLabel(hh);return '<span class="chip" style="background:'+(hh===XD.b?'#FEF3C7':'#EEF1F5')+'" title="'+esc((x.src||'')+(x.tg?' · '+x.tg:''))+'"><b>'+xdRev(hh)+'</b>&nbsp;'+(lb?esc(trunc(lb,30))+' · ':'')+'Rp '+xdM(x.t)+' M'+(x.it?'':' <i>(s.d. akun)</i>')+(adm?' <a class="cara" onclick="xdLabelUbah(\''+hh+'\')">✎</a>':'')+'</span>';}).join('')+'</div>';
  if(adm)h+='<div style="margin-top:10px">'+xdTombolAdmin()+'</div>';
  if(xdStruk(XD.ta))h+='<div class="msg inf" style="margin-top:8px">⚠ TA '+esc(XD.ta)+' memakai <b>struktur lama</b> (Output/Sub output, sebelum redesain 2021): tingkat “KRO” = Output dan “RO” = Sub output.</div>';
  e.innerHTML=h+'</div><div id="xdGIsi"></div>';if(L.length>=2)xdMuat();}
function xdMuat(){var e=el('xdGIsi');if(!e)return;if(!XD.a||!XD.b||XD.a===XD.b){e.innerHTML='<div class="card"><div class="note">Pilih dua revisi yang berbeda.</div></div>';return;}
  e.innerHTML='<div class="card"><div class="load"><div class="spin"></div>Memuat '+xdRev(XD.a)+' dan '+xdRev(XD.b)+'…</div></div>';
  Promise.all([xqSnap(XD.ta,XD.a),xqSnap(XD.ta,XD.b)]).then(function(p){if(VIEW!=='dipa'||XD.tab!=='geser')return;if(!p[0]||!p[1]){e.innerHTML='<div class="card"><div class="msg warn">Snapshot '+xdRev(!p[0]?XD.a:XD.b)+' tidak terbaca.</div></div>';return;}XD_A=p[0];XD_B=p[1];XD.buka={};xdRender();});}
function xdCocok(x){if(XD.ubah&&Math.abs(x.d)<1&&Math.abs(x.bl-x.blA)<1)return false;if(XD.ro&&x.l>=3&&x.k.split('|').slice(0,3).join('.')!==XD.ro)return false;
  if(XD.akun&&x.l>=6&&x.k.split('|')[5].indexOf(XD.akun)!==0)return false;if(XD.cari){var q=XD.cari.toLowerCase();if((x.k+' '+x.n).toLowerCase().indexOf(q)<0)return false;}return true;}
function xdRender(){var e=el('xdGIsi');if(!e)return;var saya=xdPpkSaya(),ppkF=saya||XD.ppk,G=xdGabung(XD_A,XD_B,ppkF),O=G.O,adaItem=G.maxL===7,IE=xdIemon(),Lr=xdDaftar(),akhir=XD.b===Lr[Lr.length-1];
  var tA=0,tB=0,bB=0;G.akar.forEach(function(k){tA+=O[k].sem;tB+=O[k].jad;bB+=O[k].bl;});
  var ppkL={};[XD_A,XD_B].forEach(function(S){if(xdItemAda(S))S.rows.forEach(function(r){var p=xdPpkN(r[12]);if(p)ppkL[p]=1;});});
  var roL=Object.keys(O).filter(function(k){return O[k].l===3;}).sort();
  var lolos={};Object.keys(O).forEach(function(k){var x=O[k];if(x.l>=3&&xdCocok(x)){var c=k;while(c){lolos[c]=1;c=O[c]&&O[c].p;}}});
  var aktif=XD.ro||XD.akun||XD.cari,baris=[];
  var jalan=function(k){var x=O[k];if(!lolos[k])return;baris.push(x);var buka=XD.buka[k]!=null?XD.buka[k]:(aktif?x.l<G.maxL:x.l<3);if(buka)x.anak.sort(function(p,q){return Math.abs(O[q].d)-Math.abs(O[p].d)||(p<q?-1:1);}).forEach(jalan);};
  G.akar.sort().forEach(jalan);
  var pct=function(x){return x.sem?f2(x.d/x.sem*100,1):(x.jad?'baru':'–');};
  var top=Object.keys(O).map(function(k){return O[k];}).filter(function(x){return x.l===G.maxL&&Math.abs(x.d)>=1&&(!XD.ro||x.k.split('|').slice(0,3).join('.')===XD.ro);});
  var naik=top.filter(function(x){return x.d>0;}).sort(function(a,b){return b.d-a.d;}).slice(0,10),turun=top.filter(function(x){return x.d<0;}).sort(function(a,b){return a.d-b.d;}).slice(0,10);
  var la=xdLabel(XD.a),lb=xdLabel(XD.b),adm=xdAdmin()&&!xdJuri(),usul=!lb&&adm?xdLabelAuto(XD_A,XD_B):'';
  var kp=function(j,v,s,c){return '<div style="flex:1;min-width:170px"><div class="note">'+j+'</div><div style="font-size:28px;font-weight:800" class="'+(c||'')+'">'+v+'</div>'+(s?'<div class="note">'+s+'</div>':'')+'</div>';};
  var h='<div class="card"><div style="display:flex;gap:12px;flex-wrap:wrap">'+kp('Semula · '+xdRev(XD.a)+(la?' · '+esc(trunc(la,30)):''),'Rp '+xdM(tA)+' M')+kp('Menjadi · '+xdRev(XD.b)+(lb?' · '+esc(trunc(lb,30)):''),'Rp '+xdM(tB)+' M')+
    kp('Selisih',(tB-tA>=0?'▲ ':'▼ ')+'Rp '+xdM(Math.abs(tB-tA))+' M',tA?f2((tB-tA)/tA*100,2)+'% · naik '+naik.length+' / turun '+turun.length+' '+XD_LV[G.maxL].toLowerCase():'',tB-tA>=0?'ok':'neg')+(bB?kp('Blokir di '+xdRev(XD.b),'Rp '+xdM(bB)+' M'):'')+'</div>'+
    (usul?'<div class="msg inf" style="margin-top:8px">🏷 Usulan label '+xdRev(XD.b)+': <b>'+esc(usul)+'</b> <button class="btn" onclick="xdLabelSimpan(\''+XD.b+'\','+JSON.stringify(usul).replace(/"/g,'&quot;')+')">✓ Pakai</button> <a class="cara" onclick="xdLabelUbah(\''+XD.b+'\')">ubah…</a></div>':'')+
    (adaItem?'':'<div class="note" style="margin-top:6px">Salah satu revisi hanya s.d. akun (Quick Report) – pohon berhenti di akun. Unggah PDF RKAKL untuk rincian item.</div>')+
    (saya?'<div class="note" style="margin-top:6px">Akun PPK: hanya item <b>'+esc(saya)+'</b>.</div>':XD.ppk?'<div class="note" style="margin-top:6px">Filter: <b>'+esc(XD.ppk)+'</b> <a class="cara" onclick="XD.ppk=\'\';xdRender()">hapus</a></div>':'')+
    (xdStruk(XD.ta)?'<div class="note" style="margin-top:6px">Struktur lama: KRO = Output, RO = Sub output.</div>':'')+'<div id="xdUji" class="note" style="margin-top:6px"></div></div>';
  /* treemap + batang dua arah per RO */
  var RO=Object.keys(O).map(function(k){return O[k];}).filter(function(x){return x.l===3&&Math.abs(x.d)>=1;}).sort(function(a,b){return Math.abs(b.d)-Math.abs(a.d);});
  if(RO.length)h+='<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(380px,1fr));gap:12px"><div class="card"><h3>🧩 Ke mana dana berpindah (per RO)</h3><div class="note">Luas kotak = besar selisih; hijau naik, merah turun. Klik untuk menyaring pohon.</div><div id="xdTm" style="position:relative;height:280px;margin-top:6px"></div></div>'+
    '<div class="card"><h3>↔ Selisih per RO (Rp juta)</h3><div style="height:'+Math.max(200,Math.min(RO.length,15)*24+40)+'px"><canvas id="xdDv"></canvas></div></div></div>';
  h+='<div class="card"><h3>Naik & turun terbesar <span class="note" style="font-style:normal">per '+XD_LV[G.maxL].toLowerCase()+'</span></h3><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:12px">'+
    [['▲ 10 kenaikan terbesar',naik,'ok'],['▼ 10 penurunan terbesar',turun,'neg']].map(function(z){return '<div><h4 style="margin:4px 0">'+z[0]+'</h4>'+(z[1].length?'<div class="tbl"><table><tr><th>Uraian</th><th class="r">Selisih (jt)</th><th class="r">%</th></tr>'+z[1].map(function(x){var p=x.k.split('|');return '<tr><td><b>'+esc(trunc(x.n||x.s,70))+'</b><div class="note">'+esc(p.slice(0,Math.min(p.length,6)).join('.'))+(x.ppk.length?' · '+esc(x.ppk.join(', ')):'')+'</div></td><td class="r '+z[2]+'">'+f2(Math.abs(x.d)/1e6,0)+'</td><td class="r">'+pct(x)+'</td></tr>';}).join('')+'</table></div>':'<div class="note">tidak ada</div>')+'</div>';}).join('')+'</div></div>';
  var kolIE=!!IE&&akhir;
  h+='<div class="card"><h3>🌳 Pohon anggaran '+xdRev(XD.a)+' → '+xdRev(XD.b)+'</h3><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:end;margin-bottom:8px">'+
    (saya?'':'<label><div class="lbl">PPK</div><select class="q" onchange="XD.ppk=this.value;xdRender()"><option value="">Semua</option>'+Object.keys(ppkL).sort().map(function(p){return '<option'+(p===XD.ppk?' selected':'')+'>'+esc(p)+'</option>';}).join('')+'</select></label>')+
    '<label><div class="lbl">RO</div><select class="q" style="max-width:260px" onchange="XD.ro=this.value;xdRender()"><option value="">Semua RO</option>'+roL.map(function(k){var v=k.split('|').join('.');return '<option value="'+v+'"'+(v===XD.ro?' selected':'')+'>'+esc(v+' '+trunc(O[k].n,40))+'</option>';}).join('')+'</select></label>'+
    '<label><div class="lbl">Akun (awalan)</div><input class="q" style="width:110px" value="'+esc(XD.akun)+'" placeholder="mis. 52, 5241" onchange="XD.akun=this.value.trim();xdRender()"></label>'+
    '<label><div class="lbl">Cari uraian</div><input class="q" style="width:180px" value="'+esc(XD.cari)+'" placeholder="ruas, ATK…" onchange="XD.cari=this.value.trim();xdRender()"></label>'+
    '<label style="padding-bottom:8px"><input type="checkbox"'+(XD.ubah?' checked':'')+' onchange="XD.ubah=this.checked?1:0;xdRender()"> hanya yang berubah</label>'+
    '<a class="cara" style="padding-bottom:8px" onclick="xdBukaSemua(1)">bentang semua</a><a class="cara" style="padding-bottom:8px" onclick="xdBukaSemua(0)">ringkas</a></div>'+
    (kolIE?'<div class="note" style="margin-bottom:6px">Kolom <b>Realisasi</b> & <b>Sisa</b> dari iEmon (data '+esc(M.tglDataLokal||'')+') untuk RO/komponen/sub komponen; sub komponen menampilkan paket iEmon terkait.</div>':'')+
    '<div class="tbl"><table class="xdT"><tr><th>Kode / uraian</th><th class="r">Semula (jt)</th><th class="r">Menjadi (jt)</th><th class="r">Selisih (jt)</th><th class="r">%</th><th class="r">Blokir (jt)</th>'+(kolIE?'<th class="r">Realisasi (jt)</th><th class="r">Sisa (jt)</th>':'')+'</tr>'+
    baris.slice(0,1500).map(function(x){var buka=XD.buka[x.k]!=null?XD.buka[x.k]:(aktif?x.l<G.maxL:x.l<3),ada=x.anak.length&&x.l<G.maxL,mx=Math.max(Math.abs(tB-tA),1),seg=x.k.split('|'),ie=kolIE&&x.l>=3&&x.l<=5?IE[seg.slice(0,x.l).join('|')]:null;
      var bar=x.l<=4&&Math.abs(x.d)>=1?'<div style="height:3px;margin-top:2px;width:'+Math.min(100,Math.round(Math.abs(x.d)/Math.max.apply(null,RO.map(function(r){return Math.abs(r.d);}).concat([mx]))*100))+'%;background:'+(x.d>0?'var(--ok)':'var(--bad)')+';border-radius:2px"></div>':'';
      var pk='';if(kolIE&&x.l===5){var p=xdPaket(x.s);if(p)pk='<div class="note">📦 '+esc(trunc(p.nama,60))+' · fisik '+f2(p.fis,1)+'% · keu '+f2(p.keu,1)+'%'+(Math.abs(x.d)>=1?' · <b>'+(x.d>0?'pagu bertambah':'pagu berkurang')+'</b>':'')+'</div>';}
      if(kolIE&&x.l===3&&ie&&Math.abs(x.d)>=1){var np=Object.keys(ie.pk).length;pk='<div class="note">dampak: '+np+' paket iEmon · realisasi '+f2(x.jad?ie.rl/x.jad*100:0,1)+'% dari pagu baru</div>';}
      return '<tr style="'+(x.l<=3?'font-weight:600;':'')+(x.l===3?'background:rgba(27,42,65,.05)':'')+'"><td style="padding-left:'+(4+(x.l-1)*14)+'px">'+(ada?'<a class="cara" style="text-decoration:none" onclick="xdTog(\''+esc(x.k).replace(/\'/g,"\\'")+'\','+(buka?0:1)+')">'+(buka?'▾':'▸')+'</a> ':'<span style="opacity:.3">·</span> ')+
        '<span class="note" style="font-style:normal">'+XD_LV[x.l]+'</span> '+(x.l<7?'<b>'+esc(x.s)+'</b> ':'')+esc(trunc(x.n,90))+(x.l===7&&x.ppk.length?' <span class="chip">'+esc(x.ppk[0])+'</span>':'')+(x.baru?' <span class="chip" style="background:#DCFCE7">baru</span>':x.hapus?' <span class="chip" style="background:#FEE2E2">hilang</span>':'')+bar+pk+'</td>'+
        '<td class="r">'+f2(x.sem/1e6,0)+'</td><td class="r">'+f2(x.jad/1e6,0)+'</td><td class="r '+(x.d>0?'ok':x.d<0?'neg':'')+'">'+(Math.abs(x.d)<1?'–':(x.d>0?'▲ ':'▼ ')+f2(Math.abs(x.d)/1e6,0))+'</td><td class="r">'+(Math.abs(x.d)<1?'':pct(x))+'</td>'+
        '<td class="r">'+(x.bl?f2(x.bl/1e6,0):'')+(Math.abs(x.bl-x.blA)>=1?' <span class="note">('+(x.bl>x.blA?'+':'−')+f2(Math.abs(x.bl-x.blA)/1e6,0)+')</span>':'')+'</td>'+
        (kolIE?'<td class="r">'+(ie?f2(ie.rl/1e6,0):'')+'</td><td class="r '+(ie&&x.jad-ie.rl<0?'neg':'')+'">'+(ie?f2((x.jad-ie.rl)/1e6,0):'')+'</td>':'')+'</tr>';}).join('')+
    (baris.length>1500?'<tr><td colspan="8" class="note">… '+(baris.length-1500)+' baris lagi – persempit filter.</td></tr>':'')+(baris.length?'':'<tr><td colspan="8" class="note">Tidak ada baris yang cocok dengan filter.</td></tr>')+'</table></div></div>';
  e.innerHTML=h;xdUji();
  if(RO.length){xdTreemap(el('xdTm'),RO.slice(0,30));var R2=RO.slice(0,15);chart('xdDv',{type:'bar',data:{labels:R2.map(function(x){return x.k.split('|').slice(1).join('.');}),datasets:[{data:R2.map(function(x){return +(x.d/1e6).toFixed(0);}),backgroundColor:R2.map(function(x){return x.d>=0?'#16A34A':'#DC2626';}),borderRadius:3}]},
    options:{indexAxis:'y',maintainAspectRatio:false,animation:false,plugins:{legend:{display:false},tooltip:{callbacks:{afterLabel:function(c){return trunc(R2[c.dataIndex].n,60);}}}},scales:{x:{ticks:{callback:function(v){return f2(v,0);}}}}}});}}
function xdTog(k,v){XD.buka[k]=v;xdRender();}
function xdBukaSemua(v){var G=xdGabung(XD_A,XD_B,xdPpkSaya()||XD.ppk);XD.buka={};Object.keys(G.O).forEach(function(k){XD.buka[k]=v?1:(G.O[k].l<3?1:0);});xdRender();}
/* treemap sederhana (bagi dua berulang menurut jumlah) */
function xdTreemap(box,L){if(!box)return;var W=box.clientWidth||600,H=box.clientHeight||280,out=[];
  var bagi=function(A,x,y,w,h){if(!A.length)return;if(A.length===1){out.push([A[0],x,y,w,h]);return;}var tot=A.reduce(function(s,r){return s+Math.abs(r.d);},0),acc=0,i=0;
    while(i<A.length-1&&acc+Math.abs(A[i].d)<=tot/2){acc+=Math.abs(A[i].d);i++;}if(i===0){acc=Math.abs(A[0].d);i=1;}var f=acc/tot;
    if(w>=h){bagi(A.slice(0,i),x,y,w*f,h);bagi(A.slice(i),x+w*f,y,w*(1-f),h);}else{bagi(A.slice(0,i),x,y,w,h*f);bagi(A.slice(i),x,y+h*f,w,h*(1-f));}};
  bagi(L,0,0,W,H);
  box.innerHTML=out.map(function(o){var r=o[0],k=r.k.split('|').join('.'),kecil=o[3]<70||o[4]<34;return '<div onclick="XD.ro=\''+k+'\';xdRender()" title="'+esc(k+' '+r.n+' · '+(r.d>0?'+':'−')+f2(Math.abs(r.d)/1e6,0)+' jt')+'" style="position:absolute;left:'+o[1]+'px;top:'+o[2]+'px;width:'+Math.max(0,o[3]-2)+'px;height:'+Math.max(0,o[4]-2)+'px;background:'+(r.d>=0?'#16A34A':'#DC2626')+';opacity:'+(0.55+0.45*Math.min(1,Math.abs(r.d)/Math.abs(L[0].d)))+';color:#fff;border-radius:8px;padding:4px 6px;box-sizing:border-box;overflow:hidden;cursor:pointer;font-size:12px;line-height:1.25">'+(kecil?'':'<b>'+esc(r.k.split('|').slice(1).join('.'))+'</b><br>'+esc(trunc(r.n,40))+'<br><b>'+(r.d>0?'▲ ':'▼ ')+xdM(Math.abs(r.d))+' M</b>')+'</div>';}).join('');}
/* item 1 (v4.78): uji kecocokan RKAKL (arsip/PDF) dengan Quick Report SAKTI per akun */
function xdUji(){var e=el('xdUji');if(!e||!GS)return;var hs=[XD.a,XD.b].filter(function(h){var x=xdX(h);return x.it&&x.qr;});if(!hs.length)return;
  Promise.all(hs.map(function(h){return Promise.all([xqSnap(XD.ta,h),xqSnap(XD.ta,h+'_qr')]);})).then(function(P){var t=[];
    P.forEach(function(p,i){if(!p[0]||!p[1])return;var ag=function(S){var o={};S.rows.forEach(function(r){var k=[0,1,2,3,4,5].map(function(j){return xdSeg(r[j]);}).join('.');o[k]=(o[k]||0)+(+r[8]||0);});return o;};var a=ag(p[0]),b=ag(p[1]),K={},beda=0;
      Object.keys(a).concat(Object.keys(b)).forEach(function(k){K[k]=1;});Object.keys(K).forEach(function(k){if(Math.abs((a[k]||0)-(b[k]||0))>=1)beda++;});
      t.push(xdRev(hs[i])+': '+(beda?'<span class="neg">'+beda+' akun berbeda dari Quick Report SAKTI</span>':'<span class="ok">✓ cocok dengan Quick Report SAKTI ('+Object.keys(K).length+' akun)</span>'));});
    if(t.length&&el('xdUji'))el('xdUji').innerHTML='Uji kecocokan RKAKL: '+t.join(' · ');});}
/* label alasan (admin) */
function xdLabelUbah(h){var v=prompt('Label alasan '+xdRev(h)+' (mis. potong pagu, pergeseran antar-RO, buka blokir):',xdLabel(h));if(v==null)return;xdLabelSimpan(h,v);}
function xdLabelSimpan(h,v){if(!GS){xdX(h).la=v;V.dipa();return;}google.script.run.withSuccessHandler(function(){xdX(h).la=v;if(XN_S&&XN_S._snap)XN_S._snap=XD_I;V.dipa();}).withFailureHandler(function(e){alert(pesanPolos(e));}).simpanLabelRevisi(CRED(),XD.ta,h,v);}
function xdBangun(){var e=el('xdM');if(e)e.innerHTML=' memuat…';google.script.run.withSuccessHandler(function(s){var o=JSON.parse(s);XN_S=null;XQ_SNAP={};xdMuatIdx(function(){V.dipa();setTimeout(function(){var e2=el('xdM');if(e2)e2.innerHTML=' <span class="ok">✓ '+o.n+' snapshot ('+o.tahun.join(', ')+')</span>';},50);});}).withFailureHandler(function(x){if(e)e.innerHTML=' <span class="neg">'+pesanGagal(x)+'</span>';}).bangunArsipSakti(CRED());}
/* ================================================ item 4 & 8: unggah PDF RKAKL (dibaca di browser) + pratinjau selisih */
function xdPdfJs(cb){if(window.pdfjsLib)return cb();var s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
  s.onload=function(){pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';cb();};s.onerror=function(){alert('Pustaka pembaca PDF tidak termuat (cdnjs). Periksa koneksi.');};document.head.appendChild(s);}
function xdUnggahPilih(){var f=el('xdF');if(!f){el('main').insertAdjacentHTML('beforeend','<input type="file" id="xdF" accept=".pdf" multiple style="display:none" onchange="xdUnggah(this)">');f=el('xdF');}f.value='';f.click();}
var XD_UP=[];
function xdUnggah(inp){var F=[].slice.call(inp.files||[]);if(!F.length)return;XD_UP=[];
  el('mBody').innerHTML='<h3>⬆ Unggah PDF RKAKL</h3><div id="xdUpL"><div class="load"><div class="spin"></div>Memuat pembaca PDF…</div></div>';el('modal').style.display='flex';
  xdPdfJs(function(){var i=0,lanjut=function(){if(i>=F.length){xdPratinjau();return;}var f=F[i++];el('xdUpL').innerHTML='<div class="load"><div class="spin"></div>Membaca '+esc(f.name)+' ('+i+'/'+F.length+')…</div>';
    f.arrayBuffer().then(function(buf){return pdfjsLib.getDocument({data:new Uint8Array(buf)}).promise;}).then(xdRkBaca).then(function(o){o.berkas=f.name;
      var mr=f.name.match(/Rev(?:isi)?\s*_?0*(\d{1,2})\b/i);if(mr)o.rev=+mr[1];else if(/Awal/i.test(f.name))o.rev=0;
      var mt=f.name.match(/\((\d{1,2} \w+ \d{4})\)/);if(mt)o.tgl=mt[1];o.h=o.rev!=null?'B'+('0'+o.rev).slice(-2):'';XD_UP.push(o);lanjut();})
    .catch(function(e){XD_UP.push({berkas:f.name,err:pesanPolos(e)});lanjut();});};lanjut();});}
function xdPratinjau(){var b=el('xdUpL');if(!b)return;
  var bandingkan=XD_UP.filter(function(o){return !o.err&&o.ta&&o.h;}).map(function(o){var k=o.ta+'_'+o.h,ada=XD_I[k],prev=Object.keys(XD_I).filter(function(x){return x.indexOf(o.ta+'_')===0&&x.split('_')[1]<o.h;}).sort().pop();
    return Promise.all([ada?xqSnap(o.ta,o.h):null,prev?xqSnap(o.ta,prev.split('_')[1]):null]).then(function(p){o.lama=p[0];o.prevH=prev?prev.split('_')[1]:'';o.prev=p[1];});});
  Promise.all(bandingkan).then(function(){var h='<div class="note">Periksa hasil baca sebelum disimpan. PDF ditolak bila jumlah rincian ≠ ALOKASI. Snapshot lama dengan kode sama tidak dihapus (disimpan sebagai berkas cadangan), dan Quick Report disimpan sebagai pembanding.</div>';
    h+='<div class="tbl"><table><tr><th>Berkas</th><th>TA · Revisi</th><th class="r">Jumlah rincian (M)</th><th class="r">Alokasi (M)</th><th class="r">Item</th><th class="r">Blokir (M)</th><th>Dibanding yang tersimpan</th><th>Status</th></tr>'+
      XD_UP.map(function(o,i){if(o.err)return '<tr><td>'+esc(o.berkas)+'</td><td colspan="7" class="neg">Gagal dibaca: '+esc(o.err)+'</td></tr>';
        var ok=o.alok&&Math.abs(o.total-o.alok)<1&&o.ta&&o.h,nItem=o.rows.filter(function(r){return r[13]&&r[13].indexOf('(rincian')<0;}).length,beda='';
        if(o.lama){var ag=function(S){var m={};S.rows.forEach(function(r){var k=[0,1,2,3,4,5].map(function(j){return xdSeg(r[j]);}).join('.');m[k]=(m[k]||0)+(+r[8]||0);});return m;},A=ag(o.lama),B=ag(o),K={},n=0;Object.keys(A).concat(Object.keys(B)).forEach(function(k){K[k]=1;});Object.keys(K).forEach(function(k){if(Math.abs((A[k]||0)-(B[k]||0))>=1)n++;});
          var dt=o.total-(o.lama.total||o.lama.rows.reduce(function(s,r){return s+(+r[8]||0);},0));beda='menimpa '+esc(xdRev(o.h))+' ('+esc(o.lama.sumber||'')+'): '+(n?'<span class="neg">'+n+' akun berbeda</span>':'<span class="ok">✓ semua akun sama</span>')+(Math.abs(dt)>=1?' · Δ total '+f2(dt/1e6,0)+' jt':'')+(xdItemAda(o.lama)?'':' · <b>menambah rincian item</b>');}
        else beda='<span class="ok">revisi baru</span>'+(o.prev?' · vs '+xdRev(o.prevH)+': '+(o.total-o.prev.rows.reduce(function(s,r){return s+(+r[8]||0);},0)>=0?'▲ ':'▼ ')+xdM(Math.abs(o.total-o.prev.rows.reduce(function(s,r){return s+(+r[8]||0);},0)))+' M':'');
        o.usul=o.prev?xdLabelAuto(o.prev,o):'';o.ok=!!ok;
        return '<tr><td>'+esc(trunc(o.berkas,60))+(o.tanpa.length?'<div class="note">'+o.tanpa.length+' akun tanpa rincian item: '+esc(o.tanpa.slice(0,3).join('; '))+'</div>':'')+'</td>'+
          '<td>'+(o.ta||'?')+' · <select class="q" onchange="XD_UP['+i+'].h=this.value">'+Array.apply(null,{length:30}).map(function(_,j){var hh='B'+('0'+j).slice(-2);return '<option value="'+hh+'"'+(hh===o.h?' selected':'')+'>'+xdRev(hh)+'</option>';}).join('')+'</select><div class="note">'+esc(o.tgl||'')+'</div></td>'+
          '<td class="r">'+xdM(o.total)+'</td><td class="r">'+(o.alok?xdM(o.alok):'?')+'</td><td class="r">'+nItem+'</td><td class="r">'+(o.blokir?xdM(o.blokir):'–')+'</td><td>'+beda+(o.usul?'<div class="note">🏷 usulan label: '+esc(o.usul)+'</div>':'')+'</td>'+
          '<td>'+(ok?'<span class="ok">✓ siap</span>':'<span class="neg">✗ ditolak'+(o.alok?' (rincian ≠ alokasi)':' (alokasi tidak terbaca)')+'</span>')+'</td></tr>';}).join('')+'</table></div>';
    var n=XD_UP.filter(function(o){return o.ok;}).length;
    h+='<div style="margin-top:10px;display:flex;gap:8px;align-items:center"><button class="btn"'+(n?'':' disabled')+' onclick="xdUnggahSimpan()">💾 Simpan '+n+' revisi</button><button class="btn" onclick="tutup()">Batal</button><span id="xdUpM"></span></div>';
    b.innerHTML=h;});}
function xdUnggahSimpan(){var L=XD_UP.filter(function(o){return o.ok;}),G={};L.forEach(function(o){(G[o.ta]=G[o.ta]||[]).push({h:o.h,rows:o.rows,tgl:o.tgl,label:o.usul||'',berkas:o.berkas,alok:o.alok});});
  var ts=Object.keys(G),i=0,hasil=[],m=el('xdUpM'),lanjut=function(){if(i>=ts.length){m.innerHTML='<span class="ok">✓ '+hasil.join(' · ')+'</span>';XN_S=null;XQ_SNAP={};setTimeout(function(){tutup();XD.tab='ringkas';V.dipa();},1500);return;}
    var t=ts[i++];m.innerHTML='<span class="spin" style="display:inline-block;width:12px;height:12px"></span> menyimpan TA '+t+'…';
    google.script.run.withSuccessHandler(function(s){var o=JSON.parse(s);hasil.push(o.ta+': '+o.rev.join(', '));lanjut();}).withFailureHandler(function(e){m.innerHTML='<span class="neg">Gagal: '+pesanGagal(e)+'</span>';}).simpanSnapImpor(CRED(),JSON.stringify({ta:t,rev:G[t]}));};
  if(!GS){alert('Mode pratinjau: tidak tersimpan.');return;}lanjut();}
/* ================================================ TAB RIWAYAT TAHUNAN (item 13: penanda struktur lama) */
function xdTahunan(){var e=el('xdIsi');if(!e)return;var Y={},N={};Object.keys(XD_I).sort().forEach(function(k){var t=k.slice(0,4);Y[t]=Object.assign({h:k.split('_')[1]},XD_I[k]);N[t]=(N[t]||0)+1;});var th=Object.keys(Y).sort(),J={'51':'Pegawai','52':'Barang','53':'Modal'};
  if(!th.length){e.innerHTML='<div class="card"><div class="note">Belum ada arsip.</div></div>';return;}
  e.innerHTML='<div class="card"><h3>📈 Tren pagu '+th[0]+'–'+th[th.length-1]+' (revisi terakhir tiap tahun)</h3><div class="note">Kode satker 498654 (s.d. 2024) dan 693918 (sejak 2025) digabung. Tahun bertanda <b>▨ struktur lama</b> (s.d. 2020) memakai Output/Sub output – dibandingkan per jenis belanja saja.</div><div style="height:300px"><canvas id="xdTr"></canvas></div></div>'+
    '<div class="card"><div class="tbl"><table><tr><th>Tahun</th><th>Struktur</th><th>Revisi terakhir</th><th class="r">Jml revisi</th><th class="r">Pagu (M)</th><th class="r">Modal 53</th><th class="r">Barang 52</th><th class="r">Pegawai 51</th><th class="r">Blokir</th><th>Kode satker</th><th></th></tr>'+
    th.map(function(y){var x=Y[y];return '<tr><td><b>'+y+'</b></td><td>'+(xdStruk(y)?'<span class="chip" style="background:#E5E7EB">▨ lama (Output)</span>':'<span class="chip" style="background:#DBEAFE">KRO/RO</span>')+'</td><td>'+xdRev(x.h)+(x.la||x.lb?' <span class="note">'+esc(trunc(x.la||x.lb,24))+'</span>':'')+'</td><td class="r">'+N[y]+'</td><td class="r"><b>'+xdM(x.t)+'</b></td><td class="r">'+((x.jb||{})['']?'–':xdM((x.jb||{})['53']||0))+'</td><td class="r">'+((x.jb||{})['']?'–':xdM((x.jb||{})['52']||0))+'</td><td class="r">'+((x.jb||{})['']?'–':xdM((x.jb||{})['51']||0))+'</td><td class="r">'+(x.bl?xdM(x.bl):'–')+'</td><td>'+(+y<2025?'498654':'693918')+'</td><td><a class="cara" onclick="XD.ta=\''+y+'\';XD.a=XD.b=\'\';xdTab(\'ringkas\')">buka ›</a></td></tr>';}).join('')+'</table></div></div>';
  chart('xdTr',{type:'bar',data:{labels:th.map(function(y){return xdStruk(y)?y+' ▨':y;}),datasets:Object.keys(J).map(function(j,i){return {label:J[j]+' ('+j+')',data:th.map(function(y){return ((Y[y].jb||{})[j]||0)/1e9;}),backgroundColor:th.map(function(y){var c=['#64748B','#2E75B6','#DC2626'][i];return xdStruk(y)?c+'88':c;}),stack:'s'};})},
    options:{maintainAspectRatio:false,animation:false,plugins:{legend:{position:'bottom'},tooltip:{callbacks:{footer:function(c){var y=th[c[0].dataIndex];return (xdStruk(y)?'Struktur lama (Output/Sub output)':'Struktur KRO/RO')+' · '+(+y<2025?'498654':'693918');}}}},scales:{y:{stacked:true,ticks:{callback:function(v){return v+' M';}}},x:{stacked:true}}}});}

function slideGeser(C,nmK,TA){if(!XD_A||!XD_B)return null;var G=xdGabung(XD_A,XD_B,''),O=G.O,tA=0,tB=0;G.akar.forEach(function(k){tA+=O[k].sem;tB+=O[k].jad;});
  var e=latarIsi(C,'INFORMASI DIPA · '+nmK,J('PERGESERAN ANGGARAN',xdRev(XD.a)+' → '+xdRev(XD.b)));var la=xdLabel(XD.a),lb=xdLabel(XD.b);e=e.concat(pil(0.97,1.55,(la||xdRev(XD.a))+' → '+(lb||xdRev(XD.b)),9));
  e=e.concat(kpiBox(0.9,2.4,4.4,1.9,'SEMULA '+xdRev(XD.a),'Rp '+M_(tA),la),kpiBox(0.9,4.45,4.4,1.9,'MENJADI '+xdRev(XD.b),'Rp '+M_(tB),lb,PR.Y),kpiBox(0.9,6.5,4.4,1.9,'SELISIH',(tB-tA>=0?'▲ ':'▼ ')+'Rp '+M_(Math.abs(tB-tA)),tA?f2((tB-tA)/tA*100,2)+'% dari semula':'',tB-tA<0?PR.M:PR.N));
  var R=Object.keys(O).map(function(k){return O[k];}).filter(function(x){return x.l===3&&Math.abs(x.d)>=1;}).sort(function(a,b){return Math.abs(b.d)-Math.abs(a.d);}).slice(0,12);
  if(R.length)e.push(eKotak(5.6,2.4,13.6,4.0,'FFFFFF',{alpha:0.9,r:0.1}),{t:'img',x:5.7,y:2.45,w:13.4,h:3.9,data:grafikPng({type:'bar',data:{labels:R.map(function(x){return x.k.split('|').slice(1).join('.');}),datasets:[{label:'Selisih (Rp M)',data:R.map(function(x){return +(x.d/1e9).toFixed(2);}),backgroundColor:R.map(function(x){return x.d>=0?'#1F3864':'#DC2626';})}]},options:{plugins:{legend:{display:false},title:{display:true,text:'Selisih per RO (Rp miliar)',font:{size:22}}},scales:{x:{ticks:{font:{size:18}}},y:{ticks:{font:{size:18}}}}}},1800,520)});
  var T=Object.keys(O).map(function(k){return O[k];}).filter(function(x){return x.l===G.maxL&&Math.abs(x.d)>=1;}).sort(function(a,b){return Math.abs(b.d)-Math.abs(a.d);}).slice(0,8);
  e.push(T.length?eTabel(5.6,6.6,['Uraian','RO / akun','PPK','Semula (Rp)','Menjadi (Rp)','Selisih (Rp)'],[4.6,2.6,1.3,1.7,1.7,1.7],T.map(function(x){var p=x.k.split('|');return [trunc(x.n||x.s,60),p.slice(1,3).join('.')+' · '+(p[5]||''),x.ppk.join(', ').replace('PPK ',''),rb(x.sem),rb(x.jad),{v:(x.d>0?'+':'−')+rb(Math.abs(x.d)),b:1,c:x.d<0?PR.M:PR.N}];}),{size:10.5,rowH:0.42,rata:['l','l','c','r','r','r']}):eTeks(5.6,7,13,1,'Tidak ada perubahan.',{size:20,color:PR.A}));
  return e;}
function slideGeserTh(C,nmK,TA){var L=xdDaftar(XD.ta);if(L.length<2)return null;var x0=xdX(L[0]),xn=xdX(L[L.length-1]),net=xn.t-x0.t;
  var e=latarIsi(C,'INFORMASI DIPA · '+nmK,J('RIWAYAT REVISI DIPA','TA '+XD.ta+' · '+(L.length-1)+' revisi'));
  e=e.concat(kpiBox(0.9,2.0,4.4,1.7,'DIPA AWAL','Rp '+M_(x0.t),x0.tg||''),kpiBox(0.9,3.85,4.4,1.7,'PAGU '+xdRev(L[L.length-1]),'Rp '+M_(xn.t),xdLabel(L[L.length-1]),PR.Y),kpiBox(0.9,5.7,4.4,1.7,'PERUBAHAN BERSIH',(net>=0?'▲ ':'▼ ')+'Rp '+M_(Math.abs(net)),x0.t?f2(net/x0.t*100,1)+'%':'',net<0?PR.M:PR.N));
  var D=[],col=[],lab=[];L.forEach(function(h,i){var t=xdX(h).t/1e9;if(!i){D.push([0,t]);col.push('#1F3864');}else{var p=xdX(L[i-1]).t/1e9;D.push([p,t]);col.push(t>=p?'#16A34A':'#DC2626');}lab.push(xdRev(h));});
  e.push(eKotak(5.6,2.0,13.6,4.6,'FFFFFF',{alpha:0.9,r:0.1}),{t:'img',x:5.7,y:2.05,w:13.4,h:4.5,data:grafikPng({type:'bar',data:{labels:lab,datasets:[{data:D,backgroundColor:col}]},options:{plugins:{legend:{display:false},title:{display:true,text:'Waterfall pagu (Rp miliar)',font:{size:22}}},scales:{x:{ticks:{font:{size:18}}},y:{beginAtZero:false,ticks:{font:{size:18}}}}}},1800,600)});
  e.push(eTabel(5.6,6.8,['Revisi','Tanggal','Alasan','Pagu (Rp)','Δ (Rp)'],[1.3,2.2,5.6,2.3,2.2],L.slice(-8).map(function(h){var i=L.indexOf(h),x=xdX(h),d=i?x.t-xdX(L[i-1]).t:0;return [xdRev(h),x.tg||'',trunc(xdLabel(h)||(i?'':'DIPA awal'),70),rb(x.t),i?{v:(d>=0?'+':'−')+rb(Math.abs(d)),b:1,c:d<0?PR.M:PR.N}:'–'];}),{size:10.5,rowH:0.4,rata:['c','l','l','r','r']}));
  return e;}

/* ================================================================ v7.02 butir 38, v7.04 butir 40-44: IKPA – empat nilai per tahun, nilai yang sedang berjalan, dan riwayat (Keuangan › IKPA). Tidak masuk skor kesehatan maupun Peringkat PPK.
   Rumus: PER-5/PB/2024 beserta lampirannya. Semua hitungan ada di fungsi ik* tanpa DOM supaya bisa diuji (_alat/uji_v704.js) */
var IK_IND=[['Revisi DIPA',10],['Deviasi Halaman III DIPA',15],['Penyerapan anggaran',20],['Belanja kontraktual',10],['Penyelesaian tagihan',10],['Pengelolaan UP dan TUP',10],['Capaian output',25]],
  IK_TARGET={2025:{52:[15,50,65,90],53:[10,40,60,90]},0:{52:[15,50,70,90],53:[10,40,70,90]}},IK_JB=[52,53],IK_NJ={52:'Barang',53:'Modal'},IK_BLN3=['Jan–Mar','Apr–Jun','Jul–Sep','Okt–Des'],
  /* triwulan 1: TA 2024 belum dinilai (aturan baru terbit Mei 2024); TA 2025 semua satker diberi 100 karena efisiensi anggaran (ND-163/PB.2/2025) */
  IK_TW1={2024:null,2025:100},IK={ta:0,d:null,err:'',tw:0};
function ikKat(v){return v==null?'':v>=95?'Sangat baik':v>=89?'Baik':v>=70?'Cukup':'Kurang';}
function ikCol(v){return v==null?'#64748B':v>=95?'#16A34A':v>=89?'#2E75B6':v>=70?'#B45309':'#DC2626';}
function ikDua(v){return v==null?null:Math.round(v*100)/100;}
function ikSum(a){return (a||[]).reduce(function(s,v){return s+(+v||0);},0);}
function ikSatker(r){return r.kode==='693918'||r.kode==='498654';}
/* nilai akhir = jumlah bobot x nilai, dibagi bobot indikator yang terisi, dikurangi dispensasi SPM */
function ikBobot(v){return IK_IND.reduce(function(s,q,i){return s+(v[i]!=null?q[1]:0);},0);}
function ikTotal(v,disp){var s=0,b=ikBobot(v);IK_IND.forEach(function(q,i){if(v[i]!=null)s+=v[i]*q[1];});return b?ikDua(s/b-(+disp||0)):null;}
function ikAkhir(r){return r?(r.akhir!=null?r.akhir:ikTotal(r.v,r.disp)):null;}
function ikTargetTa(ta,isi){return isi||IK_TARGET[ta]||IK_TARGET[0];}
/* nilai resmi satker sendiri untuk tahun dan triwulan itu. Tidak pernah mengambil tahun lain */
function ikResmi(D,ta,tw){return (D.resmi||[]).filter(function(r){return ikSatker(r)&&r.ta===+ta&&r.tw===+tw;})[0]||null;}
function ikTwKini(m){var d=new Date(String(m.tglData||'').slice(0,10)+'T00:00:00'),y=+m.tahun;if(isNaN(d)||d.getFullYear()>y)return 4;if(d.getFullYear()<y)return 0;return Math.floor(d.getMonth()/3)+1;}
/* v7.10 butir 3: triwulan menurut kalender. Data TA itu bisa belum dikirim walau triwulannya sudah berjalan */
function ikTwKal(y){var d=new Date();return d.getFullYear()===+y?Math.floor(d.getMonth()/3)+1:0;}
/* banyaknya bulan yang sudah penuh menurut tanggal data */
function ikBulanPenuh(m){var d=new Date(String(m.tglData||'').slice(0,10)+'T00:00:00'),y=+m.tahun,b;if(isNaN(d)||d.getFullYear()>y)return 12;if(d.getFullYear()<y)return 0;b=d.getMonth();return new Date(y,b+1,0).getDate()===d.getDate()?b+1:b;}
/* data yang disusun sebelum v7.04 belum memisahkan jenis belanja per bulan: dipisah menurut kode output (awalan R = modal) bila jumlahnya cocok, selain itu menurut porsi realisasi */
function ikJbKasar(m){var K=m.keuangan||{},jb=(m.satker||{}).jb||{pagu:[],real:[]},p=[+jb.pagu[1]||0,+jb.pagu[2]||0],rl=[+jb.real[1]||0,+jb.real[2]||0],L=(m.item||[]).filter(function(i){return /^R/.test(String(i.kode||'').split('.')[4]||'');}),cocok=Math.abs(ikSum(L.map(function(i){return i.pagu;}))-p[1])<=0.03*(p[0]+p[1]),po=rl[0]+rl[1]?rl[1]/(rl[0]+rl[1]):0,r={52:[],53:[]},s={52:[],53:[]};
  for(var b=0;b<12;b++){var t=(K.bulanReal||[])[b],a=t==null?null:cocok?ikSum(L.map(function(i){var k=i.pk||[];return ((+k[b]||0)-(b?+k[b-1]||0:0))/100*i.pagu;})):t*po,q=+(K.bulanSp2d||[])[b]||0,f=t?Math.max(0,Math.min(1,a/t)):po;r[53].push(a);r[52].push(t==null?null:t-a);s[53].push(q*f);s[52].push(q*(1-f));}
  return {r:r,s:s};}
/* realisasi per bulan dan jenis belanja: SP2D bila daftarnya sudah mencakup bulan itu, lalu angka yang terkunci di Halaman III revisi sesudahnya, terakhir progres iEmon. Data yang belum memisahkan jenis belanja mendahulukan Halaman III */
function ikReal(m,D){var K=m.keuangan||{},ks=!K.bulanJb,J=K.bulanJb||ikJbKasar(m),y=+m.tahun,aw=String(K.spmAwal||''),ab=!aw?99:+aw.slice(0,4)<y?0:+aw.slice(5,7)-(+aw.slice(8,10)>15?0:1),ak=String(K.spmAkhir||''),akb=!ak?0:+ak.slice(0,4)>y?12:+ak.slice(5,7),o={52:[],53:[],asal:[]};
  for(var b=0;b<12;b++){var sp=(+J.s[52][b]||0)+(+J.s[53][b]||0),h=(D.rev||[]).filter(function(r){return r.h&&r.t&&(+r.t.slice(0,4)-y)*12+(+r.t.slice(5,7))>=b+3;}).pop(),x=b>=ab&&b<akb&&sp>0&&!(ks&&h)?[ks?'SP2D, dipisah menurut porsi':'SP2D',J.s[52][b],J.s[53][b]]:h?['Halaman III revisi '+h.n,h.h[52][b],h.h[53][b]]:['progres iEmon',J.r[52][b],J.r[53][b]];
    o[52].push(+x[1]||0);o[53].push(+x[2]||0);o.asal.push(x[0]);}
  return o;}
function ikRevSampai(D,t,perluH){return (D.rev||[]).filter(function(r){return r.t&&r.t<=t&&(!perluH||r.h);}).pop()||null;}
/* pagu efektif (tanpa blokir) per jenis belanja: revisi yang berlaku pada akhir triwulan; triwulan berjalan memakai pagu data terbaru */
function ikPagu(m,D,q,tw){var r=q<tw?ikRevSampai(D,m.tahun+'-'+['03-31','06-30','09-30','12-31'][q-1]):null,jb=((m.satker||{}).jb||{}).pagu||[],bl={52:0,53:0};
  if(r)return {52:r.p[52]-(r.bl||{})[52],53:r.p[53]-(r.bl||{})[53],ket:r.n?'revisi '+r.n:'DIPA awal'};
  ((m.keuangan||{}).akun||[]).forEach(function(a){var j=String(a.akun).slice(0,2);if(bl[j]!=null)bl[j]+=+a.blokir||0;});
  return {52:(+jb[1]||0)-bl[52],53:(+jb[2]||0)-bl[53],ket:q<tw?'pagu akhir tahun':'pagu terakhir'};}
/* penyerapan: tiap triwulan ditimbang per jenis belanja terhadap targetnya, lalu dirata-rata sampai triwulan itu */
function ikSerap(m,D,tw){var T=ikTargetTa(+m.tahun,D.target),R=ikReal(m,D),jr=((m.satker||{}).jb||{}).real||[],o=[];
  for(var q=1;q<=4;q++){var P=ikPagu(m,D,Math.min(q,Math.max(tw,1)),tw),t=P[52]+P[53],x={q:q,pagu:P,t:{52:T[52][q-1],53:T[53][q-1]},tg:t?(P[52]*T[52][q-1]+P[53]*T[53][q-1])/t:null};
    if(q<=tw){x.kum={};x.n={};x.pc={};IK_JB.forEach(function(j,i){x.kum[j]=q===tw&&jr[i+1]!=null?+jr[i+1]:ikSum(R[j].slice(0,q*3));x.pc[j]=P[j]>0?x.kum[j]/P[j]*100:null;x.n[j]=P[j]>0?Math.min(100,x.pc[j]/x.t[j]*100):null;});
      x.nilai=t>0?((x.n[52]||0)*P[52]+(x.n[53]||0)*P[53])/t:null;x.kurang={52:Math.max(0,P[52]*x.t[52]/100-x.kum[52]),53:Math.max(0,P[53]*x.t[53]/100-x.kum[53])};
      if(q===1&&IK_TW1[+m.tahun]!==undefined){x.khusus=1;x.nilai=IK_TW1[+m.tahun];}}
    o.push(x);}
  return o;}
function ikRata(L,q){var A=L.slice(0,q).filter(function(x){return x.nilai!=null;});return A.length?ikSum(A.map(function(x){return x.nilai;}))/A.length:null;}
/* deviasi Halaman III: Januari sampai November, rencana dari revisi terakhir yang terbit sampai batas pemutakhiran triwulan itu */
function ikDeviasi(m,D){var R=ikReal(m,D),n=Math.min(11,ikBulanPenuh(m)),L=[],K=[1,2,3,4].map(function(q){return ikRevSampai(D,D.batas[q-1],1);});
  for(var b=0;b<n;b++){var q=Math.floor(b/3)+1,k=K[q-1],x={b:b,q:q,asal:R.asal[b]};L.push(x);if(!k)continue;var w={},t=0;x.rv=k.n;x.ren={};x.real={};x.d={};
    IK_JB.forEach(function(j){w[j]=ikSum(k.h[j]);t+=w[j];x.ren[j]=k.h[j][b];x.real[j]=R[j][b];x.d[j]=x.ren[j]>0?Math.min(100,Math.abs(x.real[j]-x.ren[j])/x.ren[j]*100):x.real[j]>1e6?100:0;});
    x.dev=t?(x.d[52]*w[52]+x.d[53]*w[53])/t:0;if(q===1&&IK_TW1[+m.tahun]===100){x.dev=0;x.khusus=1;}}
  return {L:L,kunci:K};}
function ikDevNilai(V,q){var A=V.L.filter(function(x){return x.q<=q;});if(!A.length||A.some(function(x){return x.dev==null;}))return null;var r=ikSum(A.map(function(x){return x.dev;}))/A.length;return {rata:r,nilai:r<=5?100:Math.max(0,100-r)};}
/* revisi yang dihitung = pagu satker tetap; per semester 0-1 kali = 110, 2 kali = 100, 3 kali atau lebih = 50 */
function ikRevDipa(m,D,q){var y=+m.tahun,L=(D.rev||[]).slice().sort(function(a,b){return a.n-b.n;}),ak=y+'-'+['03-31','06-30','09-30','12-31'][q-1],mu=IK_TW1[y]===100?y+'-04-01':y+'-01-01',S=[[],[]],tanpa=0;if(L.length<1)return null;
  L.forEach(function(r,i){if(!i)return;var a=L[i-1],tetap=Math.abs(r.p[52]+r.p[53]-a.p[52]-a.p[53])<5e4;if(!r.t){if(tetap)tanpa++;return;}if(!tetap||r.t<mu||r.t>ak)return;S[+r.t.slice(5,7)<=6?0:1].push(r);});
  var sk=function(n){return n<=1?110:n===2?100:50;},a=sk(S[0].length),b=sk(S[1].length);return {S:S,sk:q<=2?[a]:[a,b],nilai:Math.min(100,q<=2?a:(a+b)/2),tanpa:tanpa};}
/* belanja kontraktual: kontrak dini 40, akselerasi belanja modal 40 (kontrak Rp50-200 juta sekali bayar, tidak tercatat di sini sehingga bobotnya dialihkan), distribusi 20 */
function ikKontrak(m,q){var y=+m.tahun,ak=y+'-'+['03-31','06-30','09-30','12-31'][q-1],A=(m.kontrak||[]).filter(function(k){return atTerkontrak_(k)&&/^\d{4}/.test(k.tglKontrak||'')&&k.tglKontrak<=ak;}),J=A.filter(function(k){return (+k.nilai||0)>5e7&&!(/^MYC/.test(k.jenis||'')||String(k.selesai||'').slice(0,4)>String(y)||+String(k.tglKontrak).slice(0,4)<y-1);}),jl=function(f){return J.filter(f).length;},
  o={n:J.length,jamak:A.length-J.length,dini:jl(function(k){return k.tglKontrak<y+'-01-01';}),tw1:jl(function(k){return k.tglKontrak>=y+'-01-01'&&k.tglKontrak<=y+'-03-31';}),sd2:jl(function(k){return k.tglKontrak<=y+'-06-30';})};
  if(!o.n){o.nilai=null;return o;}o.pc=o.sd2/o.n*100;o.dist=o.pc>75?100:o.pc>50?80:o.pc>25?60:o.pc>0?50:0;var nd=o.dini+o.tw1;o.skDini=nd?(o.dini*120+o.tw1*110)/nd:null;o.nilai=Math.min(100,o.skDini==null?o.dist:(o.skDini*40+o.dist*20)/60);return o;}
/* nilai hitungan satu triwulan. Tagihan, UP dan TUP, capaian output, dan deviasi yang tidak bisa dihitung memakai nilai resmi triwulan terakhir di tahun yang sama; bila tidak ada, tidak dibobot */
function ikHitung(m,D){var tw=ikTwKini(m),S=ikSerap(m,D,tw),V=ikDeviasi(m,D),o={tw:tw,S:S,V:V,q:{}};
  for(var q=1;q<=tw;q++){var rv=ikRevDipa(m,D,q),dv=ikDevNilai(V,q),kt=ikKontrak(m,q),x={q:q,rv:rv,dv:dv,kt:kt,v:[rv?rv.nilai:null,dv?dv.nilai:null,ikRata(S,q),kt.nilai,null,null,null].map(ikDua),dari:[0,0,0,0,0,0,0],disp:0,hitung:null},ru=null;x.hitung=x.v.slice();
    /* pagar uji balik: bila deviasi hitungan berbeda lebih dari 2 dengan nilai resmi di triwulan yang sudah terisi, hitungannya tidak dipakai */
    for(var k=1;k<=q;k++){var u=ikResmi(D,m.tahun,k),h=ikDevNilai(V,k);if(u&&u.v[1]!=null&&h)ru={tw:k,resmi:u.v[1],hitung:ikDua(h.nilai)};}
    if(ru)x.ujiDev=ru;if(ru&&Math.abs(ru.resmi-ru.hitung)>2){x.v[1]=null;x.devTolak=ru;}
    /* deviasi yang belum bisa dihitung atau ditolak pagar memakai nilai resmi terakhir juga, supaya nilainya tidak tampak lebih baik daripada yang sebenarnya */
    [1,4,5,6].forEach(function(i){if(i===1&&x.v[1]!=null)return;for(var t=q;t>=1;t--){var r=ikResmi(D,m.tahun,t);if(r&&r.v[i]!=null){x.v[i]=r.v[i];x.dari[i]=t;break;}}});
    for(var z=q;z>=1;z--){var rz=ikResmi(D,m.tahun,z);if(rz){x.disp=rz.disp||0;break;}}
    if(q===1&&IK_TW1[+m.tahun]===100){x.v=x.v.map(function(){return 100;});x.dari=x.dari.map(function(){return 0;});x.nasional=1;}
    x.bobot=ikBobot(x.v);x.total=x.bobot<40?null:ikTotal(x.v,x.disp);o.q[q]=x;}
  return o;}
/* v7.05 butir 3: sebab nilai triwulan yang lewat bergeser pada 24 Desember 2026. Dulu realisasi per bulan dipisah menurut porsi atau diambil dari Halaman III revisi terakhir; sejak data memisahkan jenis belanja, dipakai SP2D per akun. Cara lama dihitung ulang dari data yang sama supaya bedanya hanya karena sumbernya */
function ikSebab(m,D,H){if(+m.tahun!==2026||!(m.keuangan||{}).bulanJb)return null;var L=JSON.parse(JSON.stringify({tahun:m.tahun,tglData:m.tglData,satker:{jb:(m.satker||{}).jb},item:m.item,kontrak:m.kontrak,keuangan:m.keuangan}));delete L.keuangan.bulanJb;var A=ikHitung(L,D),o=[];for(var q=1;q<=H.tw;q++){var a=A.q[q],b=H.q[q];if(a&&b&&a.total!=null&&b.total!=null)o.push({q:q,lama:a.total,baru:b.total,dl:a.dv?ikDua(a.dv.nilai):null,db:b.dv?ikDua(b.dv.nilai):null});}return o.some(function(x){return Math.abs(x.lama-x.baru)>0.01;})?o:null;}
function ikSebabHtml(m,D,H){var L=ikSebab(m,D,H);if(!L)return '';return '<details style="margin-top:10px" id="ikSebab"><summary style="cursor:pointer"><b>Kenapa nilai triwulan yang sudah lewat berubah pada 24 Desember 2026</b></summary><div style="margin:8px 0">Realisasi per bulan sekarang diambil dari daftar SP2D menurut akun belanja. Sebelumnya data belum memisahkan belanja barang dan modal per bulan, jadi dipakai angka Halaman III revisi terakhir atau pembagian menurut porsi. Aturan penilaiannya tidak berubah.</div><div class="tbl"><table><tr><th>Triwulan</th><th class="r">Deviasi, cara lama</th><th class="r">Deviasi, sekarang</th><th class="r">Nilai, cara lama</th><th class="r">Nilai, sekarang</th></tr>'+L.map(function(x){return '<tr><td>'+x.q+'</td><td class="r">'+f2(x.dl,2)+'</td><td class="r">'+f2(x.db,2)+'</td><td class="r">'+f2(x.lama,2)+'</td><td class="r"><b>'+f2(x.baru,2)+'</b></td></tr>';}).join('')+'</table></div></details>';}
function ikMuat(){if(IK.d&&IK.ta===+M.tahun)return true;IK.ta=+M.tahun;IK.d=null;IK.err='';if(!GS){IK.d={ta:IK.ta,resmi:[],rev:[],target:null,batas:[1,2,3,4].map(function(q){return atIkpaBatas_(IK.ta,q);}),admin:SES&&SES.peran==='admin'?1:0};return true;}
  var ta=IK.ta;google.script.run.withSuccessHandler(function(s){if(IK.ta!==ta)return;try{IK.d=JSON.parse(s);}catch(e){sasCatch('ikMuat',e);IK.err='Data IKPA tidak terbaca.';}if(VIEW==='ikpa')render();}).withFailureHandler(function(e){if(IK.ta!==ta)return;IK.err=pesanGagal(e,'Data IKPA belum bisa dimuat.');if(VIEW==='ikpa')render();}).getIkpa(CRED());return false;}
window._renderIkpa=function(){var m=el('main');if(!ikMuat()){m.innerHTML='<div class="card">'+(IK.err?'<div class="msg warn">'+IK.err+'</div><button class="btn sm" style="margin-top:8px" onclick="IK.ta=0;render()">Coba lagi</button>':'<div class="load"><div class="spin"></div>Memuat IKPA…</div>')+'</div>';return;}
  m.innerHTML=ikHalaman();ikGambarRiwayat();if(IK.d.admin)ikIsiForm();};
function ikHalaman(){var D=IK.d,y=+M.tahun,H=y>=2024?ikHitung(M,D):{tw:ikTwKini(M),q:{}},h='';
  h+='<div class="card"><h3>IKPA TA '+y+' <span class="note" style="font-style:normal">Indikator Kinerja Pelaksanaan Anggaran, dinilai empat kali setahun</span></h3>'+ikKartuTw(D,H,y)+'</div>';
  if(y<2024)h+='<div class="card" style="margin-top:12px"><div class="note" style="font-style:normal">Penilaian sebelum TA 2024 memakai aturan lain, jadi yang ditampilkan hanya nilai akhir resmi.</div></div>';
  else if(!H.tw)h+='<div class="card" style="margin-top:12px"><h3>'+(ikTwKal(y)?'Triwulan '+ikTwKal(y)+' berjalan, belum ada data '+y:'Belum berjalan')+'</h3><div class="note" style="font-style:normal">Batas pemutakhiran rencana Halaman III TA '+y+': '+D.batas.map(function(b,i){return 'triwulan '+(i+1)+' '+tg(b);}).join(', ')+'. DIPA hasil revisi harus sudah terbit sebelum tanggal itu.</div></div>';
  else h+=ikJalanHtml(D,H)+ikTabelHtml(D,H)+ikRinciHtml(D,H)+ikUjiHtml(D,H);
  h+=ikRiwayatHtml(D,H)+ikBandingHtml(D,y);if(D.admin)h+=ikFormHtml();return h;}
/* empat kartu triwulan tahun yang dibuka */
function ikKartuTw(D,H,y){return '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(132px,1fr));gap:10px;margin-top:10px">'+[1,2,3,4].map(function(q){var r=ikResmi(D,y,q),x=H.q[q],n=ikAkhir(r),c=ikCol(n!=null?n:x&&x.total),jl=q===H.tw&&!taTutup();
  var isi=n!=null?'<div class="n" style="color:'+c+'">'+f2(n,2)+'</div><div class="s"><b>'+ikKat(n)+'</b>, nilai resmi</div>':x&&x.total!=null?'<div class="n" style="color:'+c+'">≈ '+f2(x.total,1)+'</div><div class="s">'+(x.nasional?'semua satker diberi 100 karena efisiensi':'perkiraan dari '+x.bobot+' bobot')+'. Nilai resmi belum diisi</div>':'<div class="n" style="color:#64748B">–</div><div class="s">'+(q>H.tw?(q<=ikTwKal(y)?(q<ikTwKal(y)?'':'berjalan, ')+'belum ada data '+y:'belum berjalan'):'nilai resmi belum diisi')+'</div>';
  return '<div class="card kpi ikTw" style="margin:0;border-left-color:'+c+(jl?';background:var(--graf-r1)':'')+'"><div class="t">Triwulan '+q+' <span style="font-weight:400;color:#64748B">'+IK_BLN3[q-1]+(jl?', berjalan':'')+'</span></div>'+isi+'</div>';}).join('')+'</div>';}
function ikHilang(v){return IK_IND.map(function(q,i){return {n:q[0],b:q[1],i:i,h:v[i]==null?0:q[1]*(100-v[i])/100};}).sort(function(a,b){return b.h-a.h;})[0];}
/* nilai yang sedang berjalan: angka, sampai tanggal berapa, dan berapa bobot yang terhitung */
function ikJalanHtml(D,H){var x=H.q[H.tw],r=ikResmi(D,M.tahun,H.tw);if(r&&ikBobot(r.v)===100)return '';var mx=ikHilang(x.v),s=H.S[H.tw-1],kr=s.kurang?s.kurang[52]+s.kurang[53]:0,sa=[];
  if(kr>=1e6)sa.push('Cairkan '+IK_JB.filter(function(j){return s.kurang[j]>=1e6;}).map(function(j){return '<b>'+gRp(s.kurang[j],1)+'</b> belanja '+IK_NJ[j].toLowerCase();}).join(' dan ')+' lagi supaya target penyerapan triwulan '+H.tw+' tercapai.');
  if(x.devTolak)sa.push('Deviasi Halaman III hasil hitungan ('+f2(x.devTolak.hitung,2)+') berbeda lebih dari 2 dengan nilai resmi triwulan '+x.devTolak.tw+' ('+f2(x.devTolak.resmi,2)+'), jadi yang dipakai nilai resminya sampai sebabnya ditemukan.');
  if(!x.dv)sa.push('Deviasi Halaman III belum bisa dihitung karena rencana per bulan dari DIPA petikan belum ada.'+(x.dari[1]?' Yang dipakai nilai resmi triwulan '+x.dari[1]+'.':''));
  if(x.v.slice(4).some(function(v){return v==null;}))sa.push('Penyelesaian tagihan, UP dan TUP, serta capaian output hanya ada di OMSPAN. Sesudah satu triwulan TA '+M.tahun+' diisi, ketiganya ikut dihitung.');
  return '<div class="card" style="margin-top:12px" id="ikJalan"><h3>'+(taTutup()?'Perkiraan akhir TA '+M.tahun:'Nilai yang sedang berjalan')+' <span class="chip c-warn">perkiraan, bukan angka OMSPAN</span></h3><div class="grid g3" style="margin:10px 0">'+kpiK('Triwulan '+H.tw+(String(M.tglData).slice(0,4)>String(M.tahun)?', setahun penuh':' sampai '+tg(M.tglData)),x.total==null?'–':f2(x.total,2),ikKat(x.total)+', dari '+x.bobot+' bobot',ikCol(x.total))+kpiK('Paling banyak mengurangi',mx.h>0.004?esc(mx.n):'tidak ada',mx.h>0.004?'hilang '+f2(mx.h,2)+' dari '+mx.b+' poin':'semua penuh','#B45309')+kpiK('Batas sangat baik','95',x.total>=95?'sudah tercapai':'kurang '+f2(95-x.total,2)+' poin','#1F3864')+'</div>'+
    (sa.length?'<ul style="margin:6px 0 0;padding-left:18px">'+sa.map(function(t){return '<li style="margin:4px 0">'+t+'</li>';}).join('')+'</ul>':'')+'</div>';}
function ikTabelHtml(D,H){var y=+M.tahun,R=[1,2,3,4].map(function(q){return ikResmi(D,y,q);}),sel=function(q,i){var r=R[q-1],x=H.q[q];if(r&&r.v[i]!=null)return '<b style="color:'+ikCol(r.v[i])+'">'+f2(r.v[i],2)+'</b>';if(q>H.tw)return '';if(!r&&x&&x.v[i]!=null)return '<span style="white-space:nowrap;color:'+ikCol(x.v[i])+'">≈ '+f2(x.v[i],2)+'</span>'+(x.dari[i]?'<div class="note" style="font-style:normal">resmi TW '+x.dari[i]+'</div>':'');return '<span class="note">–</span>';},
  ak=function(q){var r=R[q-1],x=H.q[q],n=ikAkhir(r);return n!=null?'<b style="color:'+ikCol(n)+'">'+f2(n,2)+'</b>':q<=H.tw&&x&&x.total!=null?'<b style="white-space:nowrap;color:'+ikCol(x.total)+'">≈ '+f2(x.total,2)+'</b>':'';},bb=function(q){return R[q-1]?ikBobot(R[q-1].v)||'':q<=H.tw&&H.q[q]?H.q[q].bobot:'';},A=[1,2,3,4];
  return '<div class="card" style="margin-top:12px"><h3>Tujuh indikator, empat triwulan</h3><div class="tbl" style="margin-top:8px"><table id="ikTbl"><tr><th>Indikator</th>'+A.map(function(q){return '<th class="r">TW '+q+(q===H.tw&&!taTutup()?'<br>berjalan':'')+'</th>';}).join('')+'</tr>'+IK_IND.map(function(k,i){return '<tr><td>'+esc(k[0])+' <span class="note" style="font-style:normal;white-space:nowrap">bobot '+k[1]+'</span></td>'+A.map(function(q){return '<td class="r">'+sel(q,i)+'</td>';}).join('')+'</tr>';}).join('')+
    (R.some(function(r){return r&&r.disp;})?'<tr><td>Pengurang dispensasi SPM</td>'+R.map(function(r){return '<td class="r">'+(r&&r.disp?'−'+f2(r.disp,2):'')+'</td>';}).join('')+'</tr>':'')+'<tr style="border-top:2px solid var(--graf-abu)"><td><b>Nilai akhir</b></td>'+A.map(function(q){return '<td class="r">'+ak(q)+'</td>';}).join('')+'</tr><tr><td class="note" style="font-style:normal">Bobot yang terisi</td>'+A.map(function(q){return '<td class="r note" style="font-style:normal">'+bb(q)+'</td>';}).join('')+'</tr></table></div><div class="note" style="font-style:normal">Angka tebal = nilai resmi. Tanda ≈ = perkiraan SASANDO. Setiap triwulan dihitung sejak Januari. Sangat baik mulai 95, baik 89, cukup 70.</div></div>';}
function ikLipat(judul,nilai,isi,buka){return '<details class="ikR"'+(buka?' open':'')+' style="border-top:1px solid var(--line);padding:8px 0"><summary style="cursor:pointer"><b>'+judul+'</b> <span style="float:right;color:'+ikCol(nilai)+';font-weight:700">'+(nilai==null?'–':f2(nilai,2))+'</span></summary><div style="margin-top:8px">'+isi+'</div></details>';}
function ikRinciHtml(D,H){var y=+M.tahun,tw=H.tw,x=H.q[tw],jt=function(v){return f2(v/1e6,0);},pc=function(v){return v==null?'–':f2(v,1)+'%';},h='<div class="card" style="margin-top:12px"><h3>Cara menghitungnya</h3>';
  /* deviasi */
  var V=H.V,ku=V.kunci.map(function(k,i){return 'triwulan '+(i+1)+' '+(k?(k.n?'revisi '+k.n:'DIPA awal')+' ('+tg(k.t)+')':tg(D.batas[i])>''&&M.tglData.slice(0,10)<D.batas[i]?'belum dikunci':'belum ada');}).join(', '),
    dv='<p style="margin:0 0 8px">'+(x.dv?'Rata-rata deviasi '+f2(x.dv.rata,2)+'% selama '+V.L.length+' bulan. Nilai penuh bila paling banyak 5%.':'Belum bisa dihitung. Admin mengunggah PDF DIPA petikan tiap revisi lewat formulir di bawah.')+(x.dv&&!x.ujiDev?' <span class="chip c-warn">belum diuji dengan nilai resmi</span>':'')+'</p>';
  if(V.L.some(function(b){return b.dev!=null;}))dv+='<div class="tbl"><table><tr><th>Bulan</th><th class="r">Rencana barang (juta)</th><th class="r">Realisasi</th><th class="r">Rencana modal (juta)</th><th class="r">Realisasi</th><th class="r">Deviasi</th><th>Rencana dari</th><th>Realisasi dari</th></tr>'+V.L.map(function(b){return '<tr><td>'+BLN[b.b]+'</td>'+(b.dev==null?'<td colspan="7" class="note">rencana belum ada</td>':'<td class="r">'+jt(b.ren[52])+'</td><td class="r">'+jt(b.real[52])+'</td><td class="r">'+jt(b.ren[53])+'</td><td class="r">'+jt(b.real[53])+'</td><td class="r '+(b.dev>5?'neg':'')+'"><b>'+f2(b.dev,1)+'%</b></td><td style="white-space:nowrap">'+(b.khusus?'disesuaikan nasional':b.rv?'revisi '+b.rv:'DIPA awal')+'</td><td style="white-space:nowrap">'+esc(b.asal)+'</td>')+'</tr>';}).join('')+'</table></div>';
  dv+='<div class="note" style="font-style:normal">Rencana yang dipakai: '+ku+'. Desember tidak dinilai. Deviasi tiap bulan ditimbang menurut pagu barang dan modal.</div>'+ikSebabHtml(M,D,H);
  /* penyerapan */
  var S=H.S,sr='<div class="tbl"><table><tr><th>Triwulan</th><th class="r">Barang, target</th><th class="r">Realisasi</th><th class="r">Modal, target</th><th class="r">Realisasi</th><th class="r">Nilai triwulan</th><th>Pagu yang dipakai</th></tr>'+S.map(function(s){return '<tr'+(s.q===tw?' style="background:var(--graf-r1)"':'')+'><td>'+s.q+'</td><td class="r">'+s.t[52]+'%</td><td class="r">'+(s.pc?pc(s.pc[52]):'')+'</td><td class="r">'+s.t[53]+'%</td><td class="r">'+(s.pc?pc(s.pc[53]):'')+'</td><td class="r"><b style="color:'+ikCol(s.nilai)+'">'+(s.nilai==null?(s.khusus?'tidak dinilai':''):f2(s.nilai,2))+'</b></td><td style="white-space:nowrap">'+(s.khusus&&s.nilai!=null?'disesuaikan nasional':s.pc?esc(s.pagu.ket)+', '+gRp(s.pagu[52]+s.pagu[53],1):'')+'</td></tr>';}).join('')+'</table></div><div class="note" style="font-style:normal">Nilai penyerapan = rata-rata nilai triwulan yang sudah berjalan. Pagu yang diblokir tidak ikut dihitung.</div>';
  /* kontraktual */
  var K=x.kt,kt=K.n?'<ul style="margin:0;padding-left:18px"><li>Kontrak dini: '+(K.skDini==null?'tidak ada kontrak sampai 31 Maret':K.dini+' kontrak sebelum 1 Januari (120), '+K.tw1+' kontrak 1 Januari sampai 31 Maret (110). Nilai '+f2(K.skDini,1))+'.</li><li>Distribusi: '+K.sd2+' dari '+K.n+' kontrak ('+f2(K.pc,1)+'%) ditandatangani sampai 30 Juni. Nilai '+K.dist+'.</li><li>Akselerasi belanja modal (kontrak Rp50 juta sampai Rp200 juta yang dibayar sekaligus) tidak tercatat di SASANDO, jadi bobotnya dialihkan ke dua komponen di atas.</li></ul>'+(K.jamak?'<div class="note" style="font-style:normal">'+K.jamak+' kontrak tahun jamak tidak ikut dinilai.</div>':''):'Belum ada kontrak tahun tunggal di atas Rp50 juta.';
  /* revisi */
  var r=x.rv,rd=r?'<ul style="margin:0;padding-left:18px">'+r.sk.map(function(n,i){return '<li>Semester '+(i+1)+': '+(r.S[i].length?r.S[i].length+' revisi yang dihitung ('+r.S[i].map(function(a){return 'revisi '+a.n+(a.lb?' '+esc(a.lb):'')+', '+tg(a.t);}).join('; ')+')':'tidak ada revisi yang dihitung')+'. Nilai '+n+'.</li>';}).join('')+'</ul><div class="note" style="font-style:normal">Yang dihitung hanya revisi dengan pagu satker tetap. Per semester: paling banyak 1 kali = 110, 2 kali = 100, 3 kali atau lebih = 50; nilai akhirnya paling tinggi 100.'+(r.tanpa?' '+r.tanpa+' revisi belum ada tanggalnya dan belum dihitung.':'')+'</div>':'Daftar revisi TA '+y+' belum ada.';
  return h+ikLipat('Deviasi Halaman III DIPA',x.dv?ikDua(x.dv.nilai):null,dv,1)+ikLipat('Penyerapan anggaran',x.hitung[2],sr,1)+ikLipat('Belanja kontraktual',x.hitung[3],kt)+ikLipat('Revisi DIPA',x.hitung[0],rd)+'<div class="note" style="font-style:normal;margin-top:6px">Dasar: PER-5/PB/2024. Selisih fisik dan keuangan per RO, penyebab capaian output tidak terkonfirmasi, ada di <a href="javascript:void(0)" onclick="XCV=\'ro\';go(\'kepatuhan\')">Kepatuhan, Rapor kinerja RO</a>.</div></div>';}
/* uji balik: hitungan dibandingkan dengan nilai resmi di triwulan yang sudah terisi */
function ikUjiHtml(D,H){var L=[];for(var q=1;q<=H.tw;q++){var r=ikResmi(D,M.tahun,q),x=H.q[q];if(!r||!x)continue;[0,1,2,3].forEach(function(i){if(r.v[i]!=null&&(x.hitung[i]!=null||i===1))L.push([q,IK_IND[i][0],r.v[i],x.hitung[i]]);});}if(!L.length)return '';
  return '<div class="card" style="margin-top:12px" id="ikUji"><details><summary style="cursor:pointer"><b>Seberapa dekat perkiraan dengan nilai resmi</b></summary><div class="tbl" style="margin-top:8px"><table><tr><th>Triwulan</th><th>Indikator</th><th class="r">Resmi</th><th class="r">Hitungan</th><th class="r">Selisih</th></tr>'+L.map(function(a){var d=a[3]==null?null:ikDua(a[3]-a[2]);return '<tr><td>'+a[0]+'</td><td>'+esc(a[1])+'</td><td class="r">'+f2(a[2],2)+'</td><td class="r">'+(a[3]==null?'belum bisa':f2(a[3],2))+'</td><td class="r '+(d!=null&&Math.abs(d)>2?'neg':'')+'">'+(d==null?'–':(d>0?'+':'')+f2(d,2))+'</td></tr>';}).join('')+'</table></div></details></div>';}
/* riwayat: nilai resmi semua tahun, ditambah perkiraan tahun yang dibuka */
function ikRiwayat(D,H){var y=+M.tahun,A=(D.resmi||[]).filter(ikSatker),t0=A.length?Math.min.apply(null,A.map(function(r){return r.ta;}).concat(y)):y,t1=A.length?Math.max.apply(null,A.map(function(r){return r.ta;}).concat(y)):y,o=[];for(var t=t0;t<=t1;t++)for(var q=1;q<=4;q++){var n=ikAkhir(ikResmi(D,t,q)),x=t===y?H.q[q]:null;o.push({ta:t,q:q,r:n,k:n==null&&x&&x.total!=null?x.total:null});}return o;}
function ikRiwayatHtml(D,H){var L=ikRiwayat(D,H);if(!L.some(function(x){return x.r!=null||x.k!=null;}))return '';var T=L.map(function(x){return x.ta;}).filter(function(v,i,a){return a.indexOf(v)===i;}).reverse();
  return '<div class="card" style="margin-top:12px" id="ikRiw"><h3>Riwayat IKPA</h3><div id="ikG" style="margin-top:6px"></div><div class="tbl" style="margin-top:8px"><table><tr><th>Tahun</th><th class="r">TW 1</th><th class="r">TW 2</th><th class="r">TW 3</th><th class="r">TW 4</th></tr>'+T.map(function(t){return '<tr><td>'+t+'</td>'+L.filter(function(x){return x.ta===t;}).map(function(x){return '<td class="r">'+(x.r!=null?'<b style="color:'+ikCol(x.r)+'">'+f2(x.r,2)+'</b>':x.k!=null?'<span style="white-space:nowrap">≈ '+f2(x.k,2)+'</span>':'-')+'</td>';}).join('')+'</tr>';}).join('')+'</table></div><div class="note" style="font-style:normal">Tebal = nilai resmi, ≈ = perkiraan tahun yang sedang dibuka, tanda - = belum diisi. Tahun sebelum 2024 memakai aturan penilaian lain, jadi tidak setara.</div></div>';}
function ikRiwayatGambar(L,w){var h=210,kl=34,kn=14,at=14,bw=40,V=L.map(function(x){return x.r!=null?x.r:x.k;}).filter(function(v){return v!=null;}),mn=Math.max(0,Math.floor((Math.min.apply(null,V.concat(89))-3)/5)*5),X=function(i){return kl+(w-kl-kn)*(i+0.5)/L.length;},Y=function(v){return at+(h-at-bw)*(100-v)/(100-mn);},b=[],s=[],j=[],lb=w/L.length;
  [mn,89,95,100].forEach(function(v){b.push(gL(kl,Y(v),w-kn,Y(v),1,v===95?'#16A34A':GW.garis,v===95||v===89?'4 4':''));b.push(gT(kl-6,Y(v)+4,String(v),{a:'end',z:12}));});
  L.forEach(function(x,i){var p=[X(i),Y(x.r!=null?x.r:x.k==null?0:x.k)];if(lb>=26||x.q===1)b.push(gT(X(i),h-22,lb>=26?'TW'+x.q:'',{a:'middle',z:12}));if(x.q===1){b.push(gT(X(i)-lb/2+4,h-6,String(x.ta),{z:12,w:700}));if(i)b.push(gL(X(i)-lb/2,at,X(i)-lb/2,h-4,1,GW.garis));}
    if(x.r!=null){if(s.length)b.push(gP([s,p],'#1F3864',2));s=p;}else s=[];if(x.k!=null||x.r!=null){if(j.length&&(x.k!=null||j.k))b.push(gP([j,p],'#B45309',2,'5 4'));j=p;j.k=x.k!=null;}else j=[];});
  L.forEach(function(x,i){var v=x.r!=null?x.r:x.k;if(v==null)return;b.push(gO(X(i),Y(v),x.r!=null?'#1F3864':'#B45309'));if(lb>=30)b.push(gT(X(i),Y(v)>at+16?Y(v)-10:Y(v)+20,f2(v,1),{a:'middle',z:12,w:700}));});
  return gS(w,h,b,'Riwayat IKPA per triwulan');}
function ikGambarRiwayat(){var g=el('ikG');if(!g)return;var D=IK.d,H=+M.tahun>=2024?ikHitung(M,D):{tw:0,q:{}};var L=ikRiwayat(D,H),A=L.filter(function(x){return x.r!=null||x.k!=null;}),v=function(x){return x.r!=null?x.r:x.k;},z=A[A.length-1];if(!A.length)return;   /* v7.07 butir 14 */
  g.innerHTML=gmWadah('ikGr','Riwayat IKPA',{k:'Terakhir '+f2(v(z),2)+' pada triwulan '+z.q+' TA '+z.ta+(z.r!=null?'':' (perkiraan)'),gaya:[{n:'Tabung bambu',a:'Satu tabung satu triwulan. Biru = nilai resmi, jingga = perkiraan, garis emas = batas sangat baik (95).',g:function(w,x){var n=Math.max(4,Math.floor(w/44)),B=A.slice(-n);return gmBambu(w,x,B.map(function(q){return {t:'TW'+q.q,s:q.q===1||q===B[0]?String(q.ta):'',v:v(q),r:95,c:q.r!=null?'#2E75B6':'#F0922B',tebal:q===z,ket:'Triwulan '+q.q+' TA '+q.ta+': '+f2(v(q),2)+(q.r!=null?', nilai resmi':', perkiraan')};}),{sub:1,h:230});}}],lama:function(w){return ikRiwayatGambar(L,w);},lamaL:function(){return [['#1F3864','Nilai resmi'],['#B45309','Perkiraan']];},tabel:function(){return {h:['Triwulan','Nilai','Sumber'],r:A.slice().reverse().map(function(q){return ['TW '+q.q+' TA '+q.ta,f2(v(q),2),q.r!=null?'nilai resmi':'perkiraan'];})};}});gPasang();}
/* satker lain: hanya triwulan terakhir tahun yang dibuka yang datanya memang ada */
function ikBandingHtml(D,y){for(var q=4;q>=1;q--){var L=D.resmi.filter(function(x){return x.ta===y&&x.tw===q;}).map(function(x){return {x:x,t:ikAkhir(x)};}).sort(function(a,b){return b.t-a.t;});if(L.length>=2)break;}if(q<1)return '';
  return '<div class="card" style="margin-top:12px" id="ikBand"><h3>Satker Bina Marga di NTT, triwulan '+q+' TA '+y+'</h3><div class="tbl"><table><tr><th>Satker</th>'+IK_IND.map(function(k){return '<th class="r">'+esc(k[0])+'</th>';}).join('')+'<th class="r">Nilai akhir</th></tr>'+L.map(function(o){return '<tr'+(ikSatker(o.x)?' style="background:#FEF3C7;font-weight:700"':'')+'><td>'+esc(o.x.nama)+' <span class="note">'+esc(o.x.kode)+'</span></td>'+o.x.v.map(function(v){return '<td class="r" style="color:'+ikCol(v)+'">'+(v==null?'–':f2(v,2))+'</td>';}).join('')+'<td class="r"><b>'+f2(o.t,2)+'</b></td></tr>';}).join('')+'</table></div><div class="note" style="font-style:normal">Sumber: '+esc(L[0].x.sumber||'OMSPAN')+'.</div></div>';}
/* ---- formulir admin: empat triwulan sekaligus, bisa ditempel dari OMSPAN atau Excel */
var IK_BRS=IK_IND.map(function(k){return k[0];}).concat(['Pengurang dispensasi SPM','Nilai akhir OMSPAN']);
function ikAngka(s){s=String(s==null?'':s).replace(/[%\s]/g,'');if(s===''||s==='-'||s==='–')return '';if(s.indexOf(',')>=0)s=s.replace(/\./g,'').replace(',','.');var n=+s;return isNaN(n)?NaN:n;}
/* teks yang ditempel (baris dipisah enter, kolom dipisah tab) → [{i,q,v}] mulai dari kotak yang dipilih */
function ikUrai(t,i0,q0){var o=[];String(t).replace(/\r/g,'').replace(/\n+$/,'').split('\n').forEach(function(b,i){b.split('\t').forEach(function(s,k){var n=ikAngka(s);if(i0+i<IK_BRS.length&&q0+k<=4&&n!==''&&!isNaN(n))o.push({i:i0+i,q:q0+k,v:n});});});return o;}
function ikKolom(L,q){var v=IK_IND.map(function(_,i){var n=L[i];return n===''||n==null?null:n;}),ak=L[8]===''||L[8]==null?null:L[8],h=ikTotal(v,L[7]||0);return {v:v,disp:L[7]||0,akhir:ak,hitung:h,beda:ak!=null&&h!=null?ikDua(h-ak):null,isi:v.some(function(n){return n!=null;})||ak!=null,kosong:v.filter(function(n){return n==null;}).length};}
function ikFormHtml(){var T=ikTargetTa(+M.tahun,IK.d.target),D=IK.d,inp=function(id,v,w,x){return '<input id="'+id+'" inputmode="decimal" value="'+esc(v==null?'':String(v))+'" style="width:'+(w||80)+'px" '+(x||'')+'>';},ada=(D.rev||[]).filter(function(r){return r.h;}).map(function(r){return r.n;});
  return '<div class="card" style="margin-top:12px" id="ikForm"><details><summary style="cursor:pointer"><b>Isi nilai IKPA TA '+M.tahun+' (admin)</b></summary><div class="note" style="font-style:normal;margin:8px 0">Salin dari OMSPAN, menu MONEVPA. Klik satu kotak lalu tempel untuk mengisi beberapa baris atau kolom sekaligus. Kolom yang kosong tidak disimpan.</div><div style="display:flex;flex-wrap:wrap;gap:8px 12px"><label class="note" style="font-style:normal">Kode satker<br>'+inp('ikKd','693918',90,'onchange="ikIsiForm()"')+'</label><label class="note" style="font-style:normal">Nama satker<br>'+inp('ikNm','PJN Wilayah II NTT',190)+'</label><label class="note" style="font-style:normal">Sumber<br>'+inp('ikSr','OMSPAN',150)+'</label></div>'+
    '<div class="tbl" style="margin-top:8px"><table><tr><th>Indikator</th><th class="r">Bobot</th><th>TW 1</th><th>TW 2</th><th>TW 3</th><th>TW 4</th></tr>'+IK_BRS.map(function(n,i){return '<tr><td>'+esc(n)+'</td><td class="r">'+(i<7?IK_IND[i][1]:'')+'</td>'+[1,2,3,4].map(function(q){return '<td>'+inp('ikN'+i+'_'+q,'',70,'aria-label="'+esc(n)+' triwulan '+q+'" oninput="ikJumlah()" onpaste="ikTempel(event,'+i+','+q+')"')+'</td>';}).join('')+'</tr>';}).join('')+'<tr><td><b>Jumlah hitungan</b></td><td></td>'+[1,2,3,4].map(function(q){return '<td id="ikJ'+q+'"></td>';}).join('')+'</tr></table></div><button class="btn sm" style="margin-top:10px" onclick="ikSimpanNilai(this)">Simpan nilai yang berubah</button>'+
    '<h4 style="margin:18px 0 4px">Halaman III dari PDF DIPA petikan</h4><div class="note" style="font-style:normal">Rencana per bulan sudah ada untuk '+(ada.length?'revisi '+ada.join(', '):'belum satu revisi pun')+'. Unggah PDF DIPA petikan setiap kali revisi terbit, paling lambat sebelum triwulan dinilai. Beberapa berkas dan beberapa tahun boleh sekaligus.</div><button class="btn sm o" style="margin-top:8px" onclick="ikUnggahPilih()">Unggah PDF DIPA petikan</button>'+
    '<h4 style="margin:18px 0 4px">Target penyerapan TA '+M.tahun+' per triwulan (%)</h4><div class="note" style="font-style:normal">Ubah hanya bila ada surat penyesuaian dari Ditjen Perbendaharaan.</div><div style="margin-top:6px">Barang '+T[52].map(function(v,i){return inp('ikT52'+i,v,56,'aria-label="Target barang triwulan '+(i+1)+'"');}).join(' ')+'</div><div style="margin-top:6px">Modal '+T[53].map(function(v,i){return inp('ikT53'+i,v,56,'aria-label="Target modal triwulan '+(i+1)+'"');}).join(' ')+'</div><button class="btn sm o" style="margin-top:8px" onclick="ikSimpan(this,\'target\')">Simpan target</button>'+
    '<h4 style="margin:18px 0 4px">Batas pemutakhiran rencana Halaman III TA '+M.tahun+'</h4><div class="note" style="font-style:normal">Bawaan hari kerja ke-10 bulan Februari, April, Juli, dan Oktober. Ubah bila ada pengumuman perpanjangan.</div><div style="margin-top:6px;display:flex;gap:8px;flex-wrap:wrap">'+D.batas.map(function(t,i){return '<input type="date" id="ikB'+i+'" value="'+esc(t)+'" aria-label="Batas triwulan '+(i+1)+'">';}).join('')+'</div><button class="btn sm o" style="margin-top:8px" onclick="ikSimpan(this,\'batas\')">Simpan batas</button><div id="ikMsg"></div></details></div>';}
function ikAda(kode){var o={};[1,2,3,4].forEach(function(q){var r=(IK.d.resmi||[]).filter(function(x){return x.kode===kode&&x.ta===+M.tahun&&x.tw===q;})[0];o[q]=r?r.v.map(function(v){return v==null?'':v;}).concat([r.disp||'',r.akhir==null?'':r.akhir]):IK_BRS.map(function(){return '';});});return o;}
function ikIsiForm(){var kd=String((el('ikKd')||{}).value||'').replace(/\D/g,''),A=ikAda(kd),nm=(IK.d.resmi||[]).filter(function(x){return x.kode===kd;})[0];if(!el('ikN0_1'))return;if(nm)el('ikNm').value=nm.nama;[1,2,3,4].forEach(function(q){A[q].forEach(function(v,i){el('ikN'+i+'_'+q).value=v===''?'':String(v).replace('.',',');});});ikJumlah();}
function ikBacaForm(q){return IK_BRS.map(function(_,i){return ikAngka((el('ikN'+i+'_'+q)||{}).value);});}
function ikJumlah(){[1,2,3,4].forEach(function(q){var L=ikBacaForm(q),e=el('ikJ'+q);if(!e)return;if(L.some(function(v){return v!==''&&(isNaN(v)||v<0||v>100);})){e.innerHTML='<span class="neg">bukan 0–100</span>';return;}var k=ikKolom(L,q);e.innerHTML=k.hitung==null?'':'<b>'+f2(k.hitung,2)+'</b>'+(k.beda==null?'':Math.abs(k.beda)<=0.011?' <span class="ok">cocok</span>':' <span class="neg">selisih '+f2(Math.abs(k.beda),2)+'</span>')+(k.kosong?'<div class="note" style="font-style:normal">'+k.kosong+' kosong</div>':'');});}
function ikTempel(ev,i,q){var t=(ev.clipboardData||window.clipboardData||{getData:function(){return '';}}).getData('text');if(!/[\t\n]/.test(t))return;ev.preventDefault();ikUrai(t,i,q).forEach(function(x){el('ikN'+x.i+'_'+x.q).value=String(x.v).replace('.',',');});ikJumlah();}
function ikSimpanNilai(b){var kd=String((el('ikKd')||{}).value||'').replace(/\D/g,''),A=ikAda(kd),x={jenis:'resmi',ta:M.tahun,kode:kd,nama:(el('ikNm')||{}).value||'',sumber:(el('ikSr')||{}).value||'OMSPAN',tw:{}},tanya=[],salah=0;
  [1,2,3,4].forEach(function(q){var L=ikBacaForm(q);if(L.some(function(v){return v!==''&&(isNaN(v)||v<0||v>100);})){salah=q;return;}var k=ikKolom(L,q);if(!k.isi||JSON.stringify(L)===JSON.stringify(A[q]))return;if(k.kosong)tanya.push('Triwulan '+q+': '+k.kosong+' indikator kosong.');if(k.beda!=null&&Math.abs(k.beda)>0.011)tanya.push('Triwulan '+q+': jumlah hitungan '+f2(k.hitung,2)+' berbeda dengan nilai akhir OMSPAN '+f2(k.akhir,2)+'.');x.tw[q]={v:k.v.map(function(v){return v==null?'':v;}),disp:k.disp,akhir:k.akhir==null?'':k.akhir};});
  if(salah){toast('Triwulan '+salah+': nilai harus angka 0 sampai 100.',3500);return;}if(!Object.keys(x.tw).length){toast('Belum ada nilai yang berubah.',2500);return;}if(tanya.length&&!confirm(tanya.join('\n')+'\n\nTetap simpan?'))return;ikKirim(b,x,'✓ Triwulan '+Object.keys(x.tw).join(', ')+' tersimpan.');}
function ikSimpan(b,jenis){var v=function(id){return (el(id)||{}).value||'';},x={jenis:jenis,ta:M.tahun};if(jenis==='batas')x.b=[0,1,2,3].map(function(i){return v('ikB'+i);});else x.t={52:[0,1,2,3].map(function(i){return v('ikT52'+i);}),53:[0,1,2,3].map(function(i){return v('ikT53'+i);})};ikKirim(b,x,'✓ Tersimpan.');}
function ikKirim(b,x,ok,lanjut){if(!GS){toast('Mode uji: tidak disimpan.',2500);return;}var t0=b.textContent;b.disabled=true;b.textContent='Menyimpan…';google.script.run.withSuccessHandler(function(s){try{var d=JSON.parse(s);if(+d.ta===+M.tahun){IK.ta=+M.tahun;IK.d=d;}else IK.ta=0;}catch(e){sasCatch('ikKirim',e);IK.ta=0;}if(lanjut){lanjut();return;}toast(ok,2800);if(VIEW==='ikpa')render();}).withFailureHandler(function(e){b.disabled=false;b.textContent=t0;var g=el('ikUM')||el('ikMsg'),p=pesanGagal(e,'Belum tersimpan. Isian Anda masih ada di layar.');if(g)g.innerHTML='<div class="msg err" style="margin-top:8px">'+p+'</div>';else toast(p,4000);}).simpanIkpa(CRED(),x);}
/* ---- v7.04 butir 42: Halaman III dibaca dari PDF DIPA petikan di peramban, berkasnya tidak dikirim ke mana pun */
var IK_UP=[];
/* baris teks (urut dari atas) → {ta, n, t, 52, 53}. Baris pertama "BELANJA BARANG" dan "BELANJA MODAL" di Halaman III = jumlah satker */
function ikHal3Baris(L){var s=L.join('\n'),i=-1,o={},ang=function(b){return (b.match(/(?:^|[^\d.])(\d{1,3}(?:\.\d{3})*)(?=[^\d.]|$)/g)||[]).map(function(x){return +x.replace(/[^\d]/g,'');});},m;
  if((m=s.match(/TAHUN ANGGARAN\s*:?\s*(20\d\d)/i)))o.ta=+m[1];if((m=s.match(/Revisi\s*ke\s*[:\-]?\s*(\d{1,2})/i)))o.n=+m[1];if((m=s.match(/Tanggal\s*:\s*(\d{1,2})\s+([A-Za-z]+)\s+(20\d\d)/)||s.match(/Jakarta\s*,\s*(?:Tanggal\s*:?\s*)?(\d{1,2})\s+([A-Za-z]+)\s+(20\d\d)/i))){var b=['jan','feb','mar','apr','mei','jun','jul','agu','sep','okt','nov','des'].indexOf(m[2].slice(0,3).toLowerCase());if(b>=0)o.t=m[3]+'-'+('0'+(b+1)).slice(-2)+'-'+('0'+m[1]).slice(-2);}
  for(var k=0;k<L.length;k++)if(/III\.\s*RENCANA\s+PENARIKAN\s+DANA/i.test(L[k])){i=k;break;}if(i<0){o.err='Halaman III tidak ditemukan.';return o;}
  [['j',/^\s*RENCANA\s+PENARIKAN\s+DANA(?=\s+\d)/i],[52,/^\s*BELANJA\s+BARANG(?=\s+\d)/i],[53,/^\s*BELANJA\s+MODAL(?=\s+\d)/i]].forEach(function(c){for(var k=i+1;k<L.length;k++)if(c[1].test(L[k])){var a=ang(L[k].replace(c[1],''));if(a.length>=13){o[c[0]]=a.slice(0,13);break;}}});
  if(!o[52]&&!o[53]){o.err='Baris belanja barang dan modal tidak terbaca.';return o;}var nol=function(){return Array.apply(null,Array(13)).map(function(){return 0;});};o[52]=o[52]||nol();o[53]=o[53]||nol();if(o.n==null)o.n=0;
  var cek=function(a){return Math.abs(ikSum(a.slice(0,12))-a[12])<=12;};if(!cek(o[52])||!cek(o[53]))o.err='Jumlah 12 bulan tidak sama dengan kolom jumlah.';else if(o.j&&Math.abs(o.j[12]-o[52][12]-o[53][12])>12)o.err='Barang ditambah modal tidak sama dengan jumlah satker.';else if(!o.ta||!o.t)o.err='Tahun anggaran atau tanggal terbit tidak terbaca.';return o;}
/* halaman lampiran DIPA diputar 90 derajat: baris dibaca menurut arah tulisannya */
async function ikHal3Baca(doc){var L=[];for(var p=1;p<=doc.numPages;p++){var pg=await doc.getPage(p),it=(await pg.getTextContent()).items,B=[],kini=null;it.filter(function(x){return String(x.str).trim();}).map(function(x){var t=x.transform,pt=Math.abs(t[0])<0.01;return {b:pt?t[4]:-t[5],k:pt?t[5]:t[4],s:x.str};}).sort(function(a,b){return a.b-b.b;}).forEach(function(x){if(!kini||x.b-kini.b>2.5){kini={b:x.b,L:[]};B.push(kini);}kini.L.push(x);});B.forEach(function(g){L.push(g.L.sort(function(a,b){return a.k-b.k;}).map(function(x){return x.s;}).join('  '));});}return ikHal3Baris(L);}
function ikUnggahPilih(){var f=el('ikF');if(!f){document.body.insertAdjacentHTML('beforeend','<input type="file" id="ikF" accept=".pdf" multiple style="display:none" onchange="ikUnggah(this)">');f=el('ikF');}f.value='';f.click();}
function ikUnggah(inp){var F=[].slice.call(inp.files||[]);if(!F.length)return;IK_UP=[];el('mBody').innerHTML='<h3>Halaman III dari PDF DIPA petikan</h3><div id="ikUpL"><div class="load"><div class="spin"></div>Memuat pembaca PDF…</div></div>';el('modal').style.display='flex';
  xdPdfJs(function(){var i=0,lanjut=function(){if(i>=F.length){ikPratinjau();return;}var f=F[i++],e=el('ikUpL');if(e)e.innerHTML='<div class="load"><div class="spin"></div>Membaca '+esc(f.name)+' ('+i+' dari '+F.length+')…</div>';f.arrayBuffer().then(function(b){return pdfjsLib.getDocument({data:new Uint8Array(b)}).promise;}).then(ikHal3Baca).then(function(o){o.berkas=f.name;IK_UP.push(o);lanjut();}).catch(function(er){IK_UP.push({berkas:f.name,err:pesanPolos(er)});lanjut();});};lanjut();});}
function ikPratinjau(){var b=el('ikUpL');if(!b)return;var n=IK_UP.filter(function(o){return !o.err;}).length,ju=function(a){return a?gRp(a[12]*1000,2):'';};b.innerHTML='<div class="tbl"><table><tr><th>Berkas</th><th>TA</th><th>Revisi</th><th>Terbit</th><th class="r">Barang</th><th class="r">Modal</th><th>Keterangan</th></tr>'+IK_UP.map(function(o){return '<tr><td style="overflow-wrap:anywhere">'+esc(o.berkas)+'</td><td>'+(o.ta||'')+'</td><td>'+(o.n==null?'':o.n?'revisi '+o.n:'DIPA awal')+'</td><td>'+(o.t?tg(o.t):'')+'</td><td class="r">'+ju(o[52])+'</td><td class="r">'+ju(o[53])+'</td><td>'+(o.err?'<span class="neg">'+esc(o.err)+'</span>':'<span class="ok">terbaca</span>')+'</td></tr>';}).join('')+'</table></div><div id="ikUM"></div><div style="display:flex;gap:8px;margin-top:10px"><button class="btn"'+(n?'':' disabled')+' onclick="ikUnggahSimpan(this)">Simpan '+n+' revisi</button><button class="btn o" onclick="tutup()">Batal</button></div>';}
function ikUnggahSimpan(b){var G={},T;IK_UP.forEach(function(o){if(!o.err)(G[o.ta]=G[o.ta]||[]).push([o.n,o.t,o[52].slice(0,12),o[53].slice(0,12)]);});T=Object.keys(G);var jalan=function(){var ta=T.shift();if(!ta){tutup();toast('✓ Halaman III tersimpan.',2800);if(VIEW==='ikpa')render();return;}b.disabled=false;ikKirim(b,{jenis:'hal3',ta:+ta,L:G[ta]},'',jalan);};jalan();}
/* ===== v7.05 butir 18: kartu tambahan yang dipasang sesudah halaman tampil. Dipindah utuh dari src/08.js, dipanggil lewat kartuExt() ===== */
/* v6.48: SIPBJ lima tahap, kecocokan iEmon, KIBIMA per skema, SIPAKAR, impor CSV Posko, sorotan IJD */
(function(){
  function _salin48(txt,okMsg){
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(txt).then(function(){if(typeof toast==='function')toast(okMsg||'✓ Disalin ke clipboard.');}).catch(function(){prompt('Salin teks:',txt);});
    }else prompt('Salin teks:',txt);
  }
  function _csvBaris48(line){
    var out=[],cur='',q=false;
    for(var i=0;i<line.length;i++){
      var ch=line[i];
      if(ch==='"'){if(q&&line[i+1]==='"'){cur+='"';i++;}else q=!q;}
      else if((ch===','||ch===';')&&!q){out.push(cur.trim());cur='';}
      else cur+=ch;
    }
    out.push(cur.trim());return out;
  }
  function _bukaModal48(judul,bodyHtml,onSimpan,btnLabel){
    var ex=el('v48Mod');if(ex)ex.remove();
    var ov=document.createElement('div');ov.id='v48Mod';
    ov.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:14px';
    ov.innerHTML='<div style="background:#fff;border-radius:14px;max-width:740px;width:100%;max-height:86vh;display:flex;flex-direction:column;box-shadow:0 20px 50px rgba(0,0,0,.3);overflow:hidden">'+
      '<div style="background:#14274A;color:#fff;padding:12px 16px;display:flex;justify-content:space-between;align-items:center"><b>'+esc(judul)+'</b><button type="button" id="v48ModX" style="background:none;border:0;color:#fff;font-size:18px;cursor:pointer">✕</button></div>'+
      '<div style="padding:14px 16px;overflow:auto;flex:1">'+bodyHtml+'</div>'+
      '<div style="padding:10px 16px;border-top:1px solid #E2E8F0;display:flex;justify-content:flex-end;gap:8px;background:#F8FAFC">'+
      '<button type="button" class="btn sm o" id="v48ModB">Batal</button>'+
      (onSimpan?'<button type="button" class="btn sm acc" id="v48ModOk">'+esc(btnLabel||'💾 Simpan Massal')+'</button>':'')+
      '</div></div>';
    document.body.appendChild(ov);
    el('v48ModX').onclick=el('v48ModB').onclick=function(){ov.remove();};
    if(onSimpan)el('v48ModOk').onclick=function(){onSimpan(ov,el('v48ModOk'));};
  }
  /* #7a: Impor Batch CSV Posko (koordinat titik rawan/lubang & status lalin harian) */
  window.v48ImporPoskoCsv=function(){
    var inp=document.createElement('input');inp.type='file';inp.accept='.csv,text/csv';
    inp.onchange=function(){
      var f=inp.files&&inp.files[0];if(!f)return;
      var rd=new FileReader();
      rd.onload=function(){
        var lines=String(rd.result||'').replace(/^\uFEFF/,'').split(/\r?\n/).filter(function(l){return l.trim();});
        if(lines.length<2){alert('File CSV kosong atau hanya berisi header.');return;}
        var hdr=_csvBaris48(lines[0]).map(function(s){return s.toLowerCase();});
        var ix=function(re){for(var i=0;i<hdr.length;i++)if(re.test(hdr[i]))return i;return -1;};
        var iId=ix(/^id$/),iPsk=ix(/posko/),iPpk=ix(/ppk/),iJn=ix(/jenis|tipe/),iLat=ix(/lat|lintang/),iLon=ix(/lon|bujur/),iSta=ix(/sta/),iSt=ix(/status|lalin/),iKet=ix(/ket|catatan/);
        var per=(window.PSK&&PSK.periode&&PSK.periode[0])||(M&&'NATARU '+M.tahun)||'NATARU';
        var items=[];
        for(var r=1;r<lines.length;r++){
          var c=_csvBaris48(lines[r]);
          var lat=iLat>=0?c[iLat]:'',lon=iLon>=0?c[iLon]:'',st=iSt>=0?c[iSt]:'',id=iId>=0?c[iId]:'';
          if(!lat&&!lon&&!st&&!id)continue;
          items.push({id:id||'',posko:iPsk>=0?c[iPsk]:'',ppk:iPpk>=0?c[iPpk]:'',jenis:iJn>=0?c[iJn]:'rawan',lintang:lat,bujur:lon,sta:iSta>=0?c[iSta]:'',status:st,keterangan:iKet>=0?c[iKet]:''});
        }
        if(!items.length){alert('Tidak ada baris titik Posko valid yang terdeteksi di CSV.');return;}
        var body='<div class="note" style="margin-bottom:8px">Terbaca <b>'+items.length+' titik Posko</b> dari <code>'+esc(f.name)+'</code> (periode: <b>'+esc(per)+'</b>). Pratinjau 20 baris pertama:</div>'+
          '<div class="tbl"><table><tr><th>ID</th><th>PPK</th><th>Jenis</th><th>STA</th><th>Koordinat</th><th>Status / Lalin</th></tr>'+
          items.slice(0,20).map(function(x){return '<tr><td>'+esc(x.id||'(baru)')+'</td><td>'+esc(x.ppk||'-')+'</td><td>'+esc(x.jenis)+'</td><td>'+esc(x.sta||'-')+'</td><td>'+esc((x.lintang||'-')+', '+(x.bujur||'-'))+'</td><td>'+esc(x.status||'-')+'</td></tr>';}).join('')+'</table></div>';
        _bukaModal48('⬆ Pratinjau Impor Batch CSV Posko ('+items.length+' baris)',body,function(ov,btn){
          if(!GS){alert('Impor batch memerlukan koneksi server Apps Script.');return;}
          btn.disabled=true;btn.textContent='Menyimpan…';
          google.script.run.withSuccessHandler(function(){
            ov.remove();
            if(typeof toast==='function')toast('✓ '+items.length+' titik Posko berhasil diimpor.');
            if(typeof V.posko==='function')V.posko();
          }).withFailureHandler(function(e){
            btn.disabled=false;btn.textContent='💾 Simpan Massal';
            alert('Gagal impor CSV Posko: '+pesanPolos(e));
          }).simpanTitikPosko(CRED(),{periode:per,file:f.name,titik:items});
        },'💾 Simpan '+items.length+' Titik Posko');
      };
      rd.readAsText(f);
    };
    inp.click();
  };
  function v48ApplyView(){
    try{
      var m=el('main');if(!m||!window.M)return;
      var X=(M&&M.ekstra)||{};

      /* #3: SIPBJ V2 — Funnel 5 Fase Pengadaan, Checklist SIPASTI, & 3 Modul Klarifikasi/SIMPK */
      if((VIEW==='sipbj'||VIEW==='pengadaan')&&!el('v48SipbjFunnel')){
        var S=(X.sipbjTh&&X.sipbjTh[String(M.tahun)])||X.sipbj;
        if(S){
          var d=S.dash||{};
          var nEmon=+d['Paket Emon']||(S.daftar||[]).length||0;
          var nReg=+d['Paket Terdaftar SIPBJ']||(S.daftar||[]).filter(function(r){return /^terdaftar/i.test(r[7]||'')||r.terdaftar;}).length||0;
          var nTug=+d['Paket Ditugaskan']||0,nUsl=+d['Paket Diusulkan']||0;
          var nPrs=+d['Paket Tahapan Persiapan Pengadaan']||0,nPem=+d['Paket Tahapan Persiapan Pemilihan']||0;
          var pctKpa=String(d['Progress Pengisian Paket KPA']||'0 %');
          /* v6.58 butir 3: tahap 3–5 dihitung dari TABEL tahapan per paket (sumber yang sama dengan menu Pengadaan), bukan dari angka dashboard SIPBJ yang bisa 0 saat tabel ✓ */
          var _isAktF=String(S.tahun||M.tahun)===String(M.tahun);
          var _RSf=_isAktF?sipbjRingkas():null,_rowsF=_isAktF?_RSf.reg.map(function(q){return q.sipbj;}):(S.daftar||[]).filter(function(o){return o.terdaftar&&o.x;}).map(function(o){return o.x;});
          var _adaTbl=_rowsF.some(function(x){return x&&x.tahap&&x.tahap.length>=5;});
          var _selT=function(i){return _rowsF.filter(function(x){return x&&x.tahap&&x.tahap[i]&&x.tahap[i][1];}).length;};
          var _den=_isAktF?_RSf.K.length:nEmon;
          var fases=_adaTbl?[
            [_isAktF?'1. Paket kontraktual iEmon':'1. Paket eMon',_den,'#14274A'],
            ['2. Terdaftar SIPBJ',_isAktF?_rowsF.length:nReg,'#2E75B6'],
            ['3. Persiapan pemilihan selesai',_selT(2),'#0D9488'],
            ['4. Pelaksanaan pemilihan selesai',_selT(3),'#D97706'],
            ['5. Kontrak iEmon tercatat',_selT(4),'#16A34A']
          ]:[
            ['1. Paket eMon',nEmon,'#14274A'],
            ['2. Terdaftar SIPBJ',nReg,'#2E75B6'],
            ['3. Ditugaskan / Diusulkan',Math.max(nTug,nUsl),'#0D9488'],
            ['4. Persiapan Pengadaan',nPrs,'#D97706'],
            ['5. Persiapan Pemilihan',nPem,'#16A34A']
          ];
          var _catF=_adaTbl?'<div class="note" style="margin-top:6px">Tahap 3–5 dihitung dari tabel tahapan per paket di bawah (paket terdaftar'+(_isAktF&&typeof SES!=='undefined'?', mengikuti filter PPK':'')+'). Dashboard SIPBJ mencatat: ditugaskan <b>'+nTug+'</b> · diusulkan <b>'+nUsl+'</b> · persiapan pengadaan <b>'+nPrs+'</b> · persiapan pemilihan <b>'+nPem+'</b>.</div>'+(_isAktF?sipbjLainHtml(_RSf):''):'';
          var pkObj=S.paket||{},pkKeys=Object.keys(pkObj),nSipasti=0,nSipOk=0;
          pkKeys.forEach(function(k){
            var p=pkObj[k]||{};
            var sp=p.sipasti||[];
            if(sp.length){nSipasti++;var ok=sp.some(function(t){return (t.r||[]).length>0;});if(ok)nSipOk++;}
          });
          var kl=S.klar||{},klR=function(k){return (kl[k]&&(kl[k].r||kl[k].rows))||[];},klN=function(L){return L.filter(function(r){return !/dibalas/i.test(r.join(' '));}).length;};   /* v7.00 butir 11: nama isiannya klar, baris di r */
          var kPers=klR('personil'),kAlat=klR('peralatan'),kSimpk=klR('simpk'),kTot=kPers.length+kAlat.length+kSimpk.length,kBlm=klN(kPers)+klN(kAlat)+klN(kSimpk);
          var html='<div class="card" id="v48SipbjFunnel" style="margin-bottom:12px;border-left:4px solid #2E75B6">'+
            '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">'+
              '<h3 style="margin:0">📊 Funnel 5 Fase Pengadaan SIPBJ V2 (TA '+esc(S.tahun||M.tahun)+')</h3>'+
              '<span class="chip '+(parseFloat(pctKpa)>=50?'c-ok':'c-warn')+'">Progress Pengisian KPA: <b>'+esc(pctKpa)+'</b></span>'+
            '</div>'+
            '<div style="height:'+(fases.length*44+30)+'px;margin-top:10px"><canvas id="v48C"></canvas></div>'+
            _catF+
            (!_adaTbl&&nPrs>0&&nPem===0?'<div class="msg warn" style="margin-top:8px">⚠ <b>Bottleneck Terdeteksi:</b> '+nPrs+' paket masih tertahan di <b>Persiapan Pengadaan</b> dan belum ada (<code>0</code>) yang masuk <b>Persiapan Pemilihan</b>. Segera lengkapi dokumen RPP &amp; SIPASTI.</div>':'')+
            '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;font-size:12.5px">'+
              (pkKeys.length?'<span class="chip c-inf">📄 Dokumen SIPASTI terbaca: <b>'+nSipOk+'/'+pkKeys.length+' paket</b></span>':'')+
              '<span class="chip '+(kPers.length?'c-warn':'c-ok')+'">👤 Klarifikasi Personil: <b>'+kPers.length+'</b></span>'+
              '<span class="chip '+(kAlat.length?'c-warn':'c-ok')+'">🚜 Klarifikasi Peralatan: <b>'+kAlat.length+'</b></span>'+
              '<span class="chip '+(kSimpk.length?'c-warn':'c-ok')+'">🔍 Reviu SIMPK: <b>'+kSimpk.length+'</b></span>'+
            '</div>'+
            '<div class="note" style="margin-top:6px">'+(kTot?'Daftar klarifikasi di akun SIPBJ berisi <b>'+kTot+' surat</b>, <b>'+kBlm+'</b> di antaranya belum dibalas. Daftar ini milik portal dan memuat surat instansi lain, jadi periksa nomor suratnya di SIPBJ.':S.klar?'Daftar klarifikasi di SIPBJ kosong pada '+x6Jam(S.tgl)+'.':'Daftar klarifikasi belum ikut terkirim dari SIPBJ.')+'</div>'+
          '</div>';
          m.insertAdjacentHTML('afterbegin',html);
          chart('v48C',{gm:{n:_adaTbl?_den:nEmon},type:'bar',data:{labels:fases.map(function(f){return f[0];}),datasets:[{label:'Paket',data:fases.map(function(f){return f[1];}),backgroundColor:fases.map(function(f){return f[2];})}]},options:{indexAxis:'y',maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{beginAtZero:true,ticks:{precision:0}}}}});   /* v7.07 butir 15 */
        }
      }

      /* #4a: iEmon Konsistensi Data Resmi & Kepatuhan Tematik (di Data/Kualitas & Kepatuhan) */
      /* v7.02 butir 37: memakai Cek Data Satker dan Kinerja RO, dua halaman iEmon yang memang berisi data */
      if((VIEW==='data'||VIEW==='kualitas'||VIEW==='kepatuhan')&&!el('v48IeKonsis')&&(X.cekIe||(X.ro||[]).length)){
        var ck=X.cekIe||{},ts=M.satker||{},ro2=(X.ro||[]).filter(function(r){return r.lvl==='ro';}),rl=atRoSelisih_(X.ro).filter(function(o){return o.lewat;}).length,tm=X.ieTematik||{},cpt=tm.caput&&!tm.caput.menu&&tm.caput.n?tm.caput.n:0,
          bd=function(a,b2,tol){return a==null||b2==null?null:Math.abs(a-b2)<=tol;},ch=function(ok,t){return '<span class="chip '+(ok==null?'c-mut':ok?'c-ok':'c-warn')+'">'+t+'</span>';},kF=bd(ck.fis,ts.fis,0.05),kK=bd(ck.keu,ts.keu,0.05);
        m.insertAdjacentHTML('beforeend','<div class="card" id="v48IeKonsis" style="margin-top:12px"><h3 style="margin:0 0 6px">Kecocokan dengan iEmon <span class="note" style="font-style:normal">Cek Data Satker dan Kinerja RO · '+x6Jam(X.tgl&&X.tgl.iemonx)+'</span></h3><div style="display:flex;gap:8px;flex-wrap:wrap">'+
          (ck.fis!=null?ch(kF,'Fisik iEmon <b>'+f2(ck.fis)+'%</b>, SASANDO '+f2(ts.fis)+'%'):'')+(ck.keu!=null?ch(kK,'Keuangan iEmon <b>'+f2(ck.keu)+'%</b>, SASANDO '+f2(ts.keu)+'%'):'')+(ck.belumRenFis?ch(false,'<b>'+f2(ck.belumRenFis,0)+' paket</b> belum mengisi rencana fisik'):'')+
          (ro2.length?ch(!rl,'<b>'+rl+' dari '+ro2.length+' RO</b> melewati batas selisih fisik dan keuangan'):'')+(cpt?ch(null,'Capaian output iEmon <b>'+cpt+' baris</b>'):'')+'</div>'+
          (kF===false||kK===false?'<div class="note" style="margin-top:6px;font-style:normal">Angka bisa berbeda bila kedua halaman iEmon dibaca pada waktu yang berbeda.</div>':'')+'</div>');
      }

      /* #4b: iEmon Paket Bencana di Posko & #7a: Tombol Impor CSV Posko */
      if(VIEW==='posko'){
        if(!el('v48BtnImpPosko')){
          var bar=m.querySelector('.kbar')||m.querySelector('.card');
          if(bar)bar.insertAdjacentHTML('beforeend',' <button type="button" class="btn sm acc" id="v48BtnImpPosko" onclick="v48ImporPoskoCsv()">⬆ Impor CSV Posko</button>');
        }
        if(!el('v48IeBencana')&&X.ieTematik&&X.ieTematik.bencana&&X.ieTematik.bencana.r&&X.ieTematik.bencana.r.length){
          var bn=X.ieTematik.bencana;
          var hB='<div class="card" id="v48IeBencana" style="margin-top:12px;border-left:4px solid #DC2626">'+
            '<h3 style="margin:0 0 6px">🌋 Sandingan Paket Tanggap Bencana (iEmon · '+bn.n+' baris)</h3>'+
            '<div class="tbl"><table><tr>'+((bn.h&&bn.h.length?bn.h:['Kode','Uraian','Pagu','Realisasi']).slice(0,5).map(function(h){return '<th>'+esc(h)+'</th>';}).join(''))+'</tr>'+
            bn.r.slice(0,10).map(function(r){return '<tr>'+r.slice(0,5).map(function(c){return '<td>'+esc(c)+'</td>';}).join('')+'</tr>';}).join('')+'</table></div></div>';
          m.insertAdjacentHTML('beforeend',hB);
        }
      }

      /* #5a: KIBIMA Sandingan Progres per Skema Pengadaan (di ◈ KIBIMA) */
      if((VIEW==='kibima'||VIEW==='dokumen')&&!el('v48KibSkema')&&X.kibSkema){
        var sk=X.kibSkema,keys=[['kontraktual','Kontraktual'],['ekatalog','E-Katalog'],['swakelola','Swakelola'],['lelang','Status Lelang']].filter(function(k){return sk[k[0]]&&sk[k[0]].r&&sk[k[0]].r.length;});
        if(keys.length){
          var hK='<div class="card" id="v48KibSkema" style="margin-top:12px;border-left:4px solid #1F3864">'+
            '<h3 style="margin:0 0 8px">📊 Sandingan Progres per Skema Pengadaan (KIBIMA)</h3>'+
            '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px">'+
            keys.map(function(k){
              var o=sk[k[0]];
              return '<div style="border:1px solid #E2E8F0;border-radius:10px;padding:8px 10px;background:#F8FAFC"><b style="color:#14274A">'+esc(k[1])+'</b>'+
                '<div class="tbl" style="margin-top:6px"><table><tr>'+(o.h.slice(0,4).map(function(h){return '<th>'+esc(h)+'</th>';}).join('')||'<th>Uraian</th><th>Nilai</th>')+'</tr>'+
                o.r.slice(0,5).map(function(r){return '<tr>'+r.slice(0,Math.max(2,Math.min(4,o.h.length||4))).map(function(c){return '<td>'+esc(c)+'</td>';}).join('')+'</tr>';}).join('')+'</table></div></div>';
            }).join('')+'</div></div>';
          m.insertAdjacentHTML('beforeend',hK);
        }
      }

      /* #5b: KIBIMA Pengaduan & Pemeriksaan Khusus (di Kepatuhan & Peringatan) */
      if((VIEW==='kepatuhan'||VIEW==='peringatan')&&!el('v48KibRisiko')&&(X.kibPengaduan||X.kibRiksus)){
        var pg=X.kibPengaduan||{n:0,ntt:[]},rk=X.kibRiksus||{n:0,ntt:[]};
        var nNtt=(pg.ntt||[]).length+(rk.ntt||[]).length;
        var hR='<div class="card" id="v48KibRisiko" style="margin-top:10px;border-left:4px solid '+(nNtt?'#DC2626':'#16A34A')+'">'+
          '<h3 style="margin:0 0 6px">⚖ Pantauan Pengaduan &amp; Pemeriksaan Khusus (KIBIMA)</h3>'+
          '<div style="display:flex;gap:8px;flex-wrap:wrap">'+
            '<span class="chip '+((pg.ntt||[]).length?'c-bad':'c-ok')+'">Pengaduan BPJN NTT: <b>'+(pg.ntt||[]).length+'</b> (nasional '+pg.n+')</span>'+
            '<span class="chip '+((rk.ntt||[]).length?'c-bad':'c-ok')+'">Pemeriksaan Khusus BPJN NTT: <b>'+(rk.ntt||[]).length+'</b> (nasional '+rk.n+')</span>'+
          '</div>'+
          (nNtt?'<div class="note" style="margin-top:6px">Segera verifikasi tindak lanjut pada portal KIBIMA (data pribadi pelapor tidak disimpan di SASANDO).</div>':'<div class="note" style="margin-top:6px">✓ Nihil catatan Pengaduan maupun Pemeriksaan Khusus untuk Satker PJN II NTT.</div>')+
        '</div>';
        m.insertAdjacentHTML('beforeend',hR);
      }

      /* #6: SIPAKAR — Status Pembayaran Upah (Invoice), Log Perubahan Item, & Ketertiban Input */
      if(VIEW==='padatkarya'&&!el('v48SpEkstra')&&M.sipakar&&M.sipakar.ringkas){
        var rk=M.sipakar.ringkas;
        if(rk.bayar||rk.notif||rk.input){
          var by=rk.bayar,nf=rk.notif,ip=rk.input;
          var hS='<div class="card" id="v48SpEkstra" style="margin-top:12px;border-left:4px solid #6D28D9">'+
            '<h3 style="margin:0 0 8px">💳 Pembayaran Upah, Ketertiban Input, &amp; Log Perubahan Item (SIPAKAR)</h3>'+
            '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px">'+
              (by?'<span class="chip '+(by.belum?'c-warn':'c-ok')+'">Invoice Upah: <b>'+by.lunas+'/'+by.n+' lunas</b>'+(by.belum?' ('+by.belum+' belum bayar)':'')+'</span>':'<span class="chip c-mut">Invoice Upah: belum ada data</span>')+
              (nf?'<span class="chip c-inf">Log Perubahan Item: <b>'+nf.tot+' aktivitas</b></span>':'')+
            '</div>'+
            (ip&&ip.length?'<div style="margin-bottom:8px"><b>Ketertiban Input Harian per PPK:</b><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">'+ip.map(function(x){return '<span class="chip '+(+x[1]>=80?'c-ok':'c-warn')+'">'+esc(x[0])+': <b>'+esc(x[1])+'%</b></span>';}).join('')+'</div></div>':'')+
            (nf&&nf.items&&nf.items.length?'<div class="tbl"><table><tr><th>Waktu</th><th>Aktivitas</th><th>Rincian Item / Paket</th></tr>'+nf.items.slice(0,8).map(function(x){return '<tr><td style="white-space:nowrap">'+esc(x[2])+'</td><td><b>'+esc(x[0])+'</b></td><td>'+esc(x[1])+'</td></tr>';}).join('')+'</table></div>':'')+
          '</div>';
          m.insertAdjacentHTML('beforeend',hS);
        }
      }

      /* #7b: Rekap Progres Gate 27/27 per PPK (di Data › Kualitas / Perbarui) */
      if((VIEW==='data'||VIEW==='kualitas'||VIEW==='perbarui')&&!el('v48GatePpk')&&M.paket&&M.paket.length){
        var ppks=['PPK 2.1','PPK 2.2','PPK 2.3','PPK 2.4','PPK 2.5'];
        var hG='<div class="card" id="v48GatePpk" style="margin-top:12px;border-left:4px solid #14274A">'+
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">'+
            '<h3 style="margin:0">🎯 Kelengkapan data lapangan per PPK</h3>'+
            '<div style="display:flex;gap:6px;flex-wrap:wrap">'+
              '<button type="button" class="btn sm o" onclick="go(\'jembatan\')">🌉 Jembatan (BMS)</button>'+
              '<button type="button" class="btn sm o" onclick="go(\'longsor\')">⛰ Longsoran</button>'+
              '<button type="button" class="btn sm o" onclick="go(\'posko\')">🚨 Posko (CSV)</button>'+
            '</div>'+
          '</div>'+
          '<div class="note" style="margin:6px 0">Tiga modul lapangan kini sama-sama mendukung <b>Impor Batch CSV</b> &amp; edit cepat di tabelnya: <b>Jembatan (tgl BMS)</b>, <b>Longsoran (status)</b>, dan <b>Posko (koordinat &amp; lalin)</b>.</div>'+
          '<div style="display:flex;gap:6px;flex-wrap:wrap">'+ppks.map(function(p){
            var np=(M.paket||[]).filter(function(q){return !q.lain&&ppkPendek(q.ppk)===p;}).length;   /* v6.58: nama PPK di data = 'PPK 2.x Provinsi NTT' (sebelumnya == gagal → selalu 0) */
            return '<span class="chip c-inf"><b>'+p+'</b> · '+np+' pkt aktif</span>';
          }).join('')+'</div></div>';
        m.insertAdjacentHTML('beforeend',hG);
      }

      /* #8a: Kartu Sorotan Percepatan Serapan Kontraktual IJD (di Keuangan) — v6.52 deteksi resmi p.kel/p.jenis/7996 */
      if(VIEW==='keuangan'&&!taTutup()&&!el('v48IjdCard')&&M.paket&&M.paket.length){
        var ijd=M.paket.filter(function(p){return inPPK(p.ppk)&&(p.ijd||/\bIJD\b|Inpres\s+Jalan/i.test((p.kel||'')+' '+(p.jenis||'')+' '+(p.nama||''))||/\.7996\./.test(String(p.kode||''))||String(p.kdgiat||'')==='7996');});
        if(ijd.length){
          var pg=ijd.reduce(function(a,p){return a+(+p.pagu||0);},0);
          var rl=ijd.reduce(function(a,p){return a+(+p.real||((+p.pagu||0)*(+p.keu||0)/100));},0);
          var pct=pg?(rl/pg*100):0;
          var srt=ijd.slice().sort(function(a,b){return (a.keu||0)-(b.keu||0);});
          var hI='<div class="card" id="v48IjdCard" style="margin-bottom:12px;border-left:4px solid '+(pct<60?'#DC2626':'#2E75B6')+'">'+
            '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">'+
              '<h3 style="margin:0">🛣 Sorotan Percepatan Serapan Kontraktual IJD ('+ijd.length+' paket · '+f2(pct,2)+'%)</h3>'+
              '<button type="button" class="btn sm acc" id="v48IjdSalin">📋 Salin Ringkasan Percepatan IJD</button>'+
            '</div>'+
            '<div class="note" style="margin:4px 0 8px">Total Pagu IJD: <b>Rp '+f2(pg/1e9,2)+' M</b> · Realisasi Keuangan: <b>Rp '+f2(rl/1e9,2)+' M ('+f2(pct,2)+'%)</b></div>'+
            '<div class="tbl"><table><tr><th>PPK</th><th>Paket IJD</th><th class="r">Pagu (M)</th><th class="r">Keu %</th><th class="r">Fisik %</th></tr>'+
            srt.map(function(p){return '<tr><td><b>'+esc(p.ppk)+'</b></td><td>'+esc(trunc(p.nama,58))+'</td><td class="r">'+f2((+p.pagu||0)/1e9,2)+'</td><td class="r"><b style="color:'+((p.keu||0)<60?'#DC2626':'#16A34A')+'">'+f2(p.keu||0,2)+'%</b></td><td class="r">'+f2(p.fis||0,2)+'%</td></tr>';}).join('')+'</table></div></div>';
          m.insertAdjacentHTML('afterbegin',hI);
          el('v48IjdSalin').onclick=function(){
            var txt='*Sorotan Percepatan Serapan IJD · Satker PJN II NTT (TA '+M.tahun+')*\nTotal: '+ijd.length+' paket · Pagu Rp '+f2(pg/1e9,2)+' M · Serapan '+f2(pct,2)+'%\n'+
              srt.map(function(p,i){return (i+1)+'. ['+p.ppk+'] '+p.nama+' — Keu '+f2(p.keu||0,2)+'% · Fisik '+f2(p.fis||0,2)+'%';}).join('\n');
            _salin48(txt,'✓ Ringkasan Percepatan Serapan IJD disalin.');
          };
        }
      }

      /* #8b: Tautan Tindak Lanjut Cepat per Sumber & Salin Pengingat Semua Sumber per PPK (di Peringatan) */
      if(VIEW==='peringatan'&&!el('v48PerBar')){
        var hP='<div class="card" id="v48PerBar" style="margin-bottom:12px;border-left:4px solid #E8A317">'+
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">'+
            '<b style="color:#14274A">⚡ Tautan Tindak Lanjut Cepat per Sumber</b>'+
            '<button type="button" class="btn sm acc" id="v48PerSalinAll">📋 Salin Pengingat per PPK (Semua Sumber)</button>'+
          '</div>'+
          '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">'+
            '<button type="button" class="btn sm o" onclick="go(\'pengadaan\')">📋 SIPBJ (PB2/PB4)</button>'+
            '<button type="button" class="btn sm o" onclick="go(\'keuangan\')">💰 Keuangan &amp; IJD</button>'+
            '<button type="button" class="btn sm o" onclick="go(\'kibima\')">◈ KIBIMA (&lt;80% / MR)</button>'+
            '<button type="button" class="btn sm o" onclick="go(\'padat\')">👷 Padat Karya (PK3)</button>'+
            '<button type="button" class="btn sm o" onclick="go(\'kontrak\')">Kontrak hampir habis</button>'+
          '</div></div>';
        m.insertAdjacentHTML('afterbegin',hP);
        el('v48PerSalinAll').onclick=function(){
          var byPpk={};
          (M.paket||[]).filter(function(p){return inPPK(p.ppk);}).forEach(function(p){
            var w=(p.why||[]).slice(0,3);
            if(w.length){byPpk[p.ppk]=byPpk[p.ppk]||[];byPpk[p.ppk].push(p.nama.slice(0,48)+': '+w.join('; '));}
          });
          var ks=Object.keys(byPpk).sort();
          var txt='*Pengingat Tindak Lanjut Semua Sumber · Satker PJN II NTT (TA '+M.tahun+')*\n'+
            (ks.length?ks.map(function(k){return '\n*'+k+'* ('+byPpk[k].length+' paket):\n'+byPpk[k].slice(0,8).map(function(s,i){return '  '+(i+1)+'. '+s;}).join('\n');}).join('\n'):'✓ Tidak ada peringatan aktif pada filter saat ini.');
          _salin48(txt,'✓ Pengingat semua sumber per PPK disalin.');
        };
      }
    }catch(e){sasCatch('08:2187',e);}
  }
  window.v48ApplyView=v48ApplyView;
})();
/* v6.49: rekonsiliasi 3 arah dan pembanding */
(function(){
  var _salin49=function(txt,msg){
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(function(){toast(msg);}).catch(function(){prompt('Salin teks:',txt);});
    else prompt('Salin teks:',txt);
  };
  var _n49=function(s){
    s=String(s==null?'':s).replace(/[^\d,.\-]/g,'');
    if(!s)return null;
    if(s.indexOf(',')>=0&&s.indexOf('.')>=0)s=s.replace(/\./g,'').replace(',','.');
    else if(s.indexOf(',')>=0)s=s.replace(',','.');
    var v=parseFloat(s);return isFinite(v)?v:null;
  };
  function v49ApplyView(){
    try{
      var m=el('main');if(!m||!M)return;
      var ek=M.ekstra||{};

      /* #1a: Pengayaan iEmon BPJN NTT di Pembanding BPJN NTT (Kinerja Output KRO + Drill-Down Tender Satker) */
      if(VIEW==='banding'&&!el('v49BalaiWrap')){
        var D=typeof xbData==='function'?xbData():null;
        var H=D&&D.H?D.H:{};
        var hB='<div id="v49BalaiWrap">';
        if(H.kout&&H.kout.rows&&H.kout.rows.length){
          var kr=H.kout.rows.filter(function(r){var j=(r||[]).join(' ');return !/^NO\b|Program\/Kegiatan/i.test(j)&&r.length>=6;});
          var totPg=M.paket?M.paket.reduce(function(a,p){return a+(+p.pagu||0);},0):0;
          var totBl=0;
          /* v6.73 butir 6: pagu ditulis ribuan bertitik (1.028.982.345 ribu rupiah); _n49 membacanya 1,029 */
          var nRb=function(s){return +String(s==null?'':s).split(',')[0].replace(/[^\d]/g,'')||0;};
          kr.forEach(function(r){if(/TOTAL/i.test(r.join(' '))){var v=nRb(r[5]);if(v)totBl=v*1000;}});
          var porsi=totBl?(totPg/totBl*100):0;if(porsi>100)porsi=0;
          hB+='<div class="card" style="margin-top:12px;border-left:4px solid #2E75B6">'+
            '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px">'+
              '<h3 style="margin:0">📊 Kinerja Output Bulanan Tingkat BPJN NTT (per KRO)</h3>'+
              (porsi?'<span class="pill" style="background:#EFF6FF;color:#1D4ED8">Porsi Pagu PJN II: <b>'+f2(porsi,1)+'%</b> dari BPJN NTT</span>':'')+
            '</div>'+
            '<div class="note" style="margin:4px 0 8px">Sumber: iEmon BPJN NTT › Kinerja Output Bulanan ('+kr.length+' baris Program/Kegiatan/KRO).</div>'+
            '<div class="tbl"><table><tr><th>Kode</th><th>Program / Kegiatan / Output (KRO)</th><th class="r">Vol</th><th class="r">Pagu (Rp Rb)</th><th class="r">Real. (Rp Rb)</th><th class="r">Keu %</th><th class="r">Fisik %</th></tr>'+
            kr.slice(0,22).map(function(r){
              var isTot=/TOTAL/i.test(r.join(' '));
              return '<tr'+(isTot?' style="font-weight:700;background:#F1F5F9"':'')+'><td><b>'+esc(r[1]||'')+'</b></td><td>'+esc(trunc(r[2]||'',58))+'</td><td class="r">'+esc((r[3]||'')+' '+(r[4]||''))+'</td><td class="r">'+esc(r[5]||'')+'</td><td class="r">'+esc(r[6]||'')+'</td><td class="r"><b>'+esc(r[8]||r[7]||'')+'</b></td><td class="r">'+esc(r[10]||r[9]||'')+'</td></tr>';
            }).join('')+'</table></div></div>';
        }else if(D){
          hB+='<div class="card" style="margin-top:12px;border-left:4px solid #94A3B8"><div class="note"><b>ℹ Data Kinerja Output &amp; Kurva Rencana BPJN NTT belum masuk.</b> Pasang ulang bookmark <b>Kirim ke SASANDO</b> 1× lalu klik di tab iEmon akun <b>BPJN NTT</b> agar sandingan KRO, Kurva Rencana Balai, &amp; rincian tender antar-satker NTT tampil otomatis.</div></div>';
        }
        if(H.tender&&H.tender.sat&&H.tender.sat.rows&&H.tender.sat.rows.length){
          var ts=H.tender.sat;
          var trw=ts.rows.filter(function(r){return r.length>=4&&!/^NO\b|KONTRAKTUAL/i.test(r.join(' '));});
          hB+='<div class="card" style="margin-top:12px;border-left:4px solid #E8A317">'+
            '<h3 style="margin:0 0 6px">📋 Sandingan Pelaksanaan Tender / Lelang Antar-Satker BPJN NTT (TA '+M.tahun+')</h3>'+
            '<div class="note" style="margin-bottom:6px">Sumber: iEmon BPJN NTT › Pelaksanaan Tender/Seleksi (drill-down satker BPJN NTT).</div>'+
            '<div class="tbl"><table><tr><th>Satker</th><th class="r">Kontraktual (Pkt)</th><th class="r">Pagu (Rp Rb)</th><th class="r">Terkontrak (Pkt)</th><th class="r">Nilai Kontrak</th><th class="r">Proses / Belum</th></tr>'+
            trw.map(function(r){
              var kita=/WILAYAH\s+II|693918|498654/i.test(r.join(' '));
              var tot=/TOTAL/i.test(r.join(' '));
              return '<tr'+(kita?' style="background:#FFF4CC;font-weight:700"':tot?' style="font-weight:700;background:#F1F5F9"':'')+'><td>'+esc(r[1]||r[0]||'')+(kita?' ★':'')+'</td><td class="r">'+esc(r[2]||'')+'</td><td class="r">'+esc(r[3]||'')+'</td><td class="r">'+esc(r[4]||'')+'</td><td class="r">'+esc(r[6]||'')+'</td><td class="r">'+esc((r[8]||'0')+' / '+(r[10]||'0'))+'</td></tr>';
            }).join('')+'</table></div></div>';
        }
        hB+='</div>';
        m.insertAdjacentHTML('beforeend',hB);
      }

      /* #1b: Garis pembanding "Kurva Rencana BPJN NTT" di Kurva S */
      if(VIEW==='kurva'){
        try{
          var D2=typeof xbData==='function'?xbData():null;
          var rt=D2&&D2.H&&D2.H.rout&&D2.H.rout.rows?D2.H.rout.rows:null;
          var C0=GMC.m_kS,ds0=C0&&C0.cfg&&C0.cfg.data.datasets,tb=[];   /* v7.07 butir 6: lewat gmTambah, supaya ikut di semua gaya */
          if(rt&&ds0&&el('kS')&&!ds0.some(function(ds){return /BPJN NTT/.test(ds.label||'');})){
            var rowTot=rt.filter(function(r){return /TOTAL|Program Infrastruktur Konektivitas/i.test((r||[]).join(' '));})[0];
            if(rowTot){
              var nums=[];
              for(var ci=6;ci<rowTot.length;ci++){var v=_n49(rowTot[ci]);if(v!=null&&v>=0&&v<=105)nums.push(v);}
              var arrKeu=nums.slice(0,12),arrFis=nums.length>=24?nums.slice(12,24):null;
              if(arrKeu.length>=6&&(KVM==='both'||KVM==='keu')){
                tb.push({type:'line',label:'Rencana keuangan BPJN NTT (%)',data:arrKeu,borderColor:'#D97706',borderDash:[6,3],borderWidth:2,pointRadius:2,tension:.2,fill:false});
              }
              if(arrFis&&arrFis.length>=6&&(KVM==='both'||KVM==='fis')){
                tb.push({type:'line',label:'Rencana fisik BPJN NTT (%)',data:arrFis,borderColor:'#0D9488',borderDash:[3,3],borderWidth:2,pointRadius:2,tension:.2,fill:false});
              }
              gmTambah('kS',tb);
              /* v7.00 butir 40: kedua garis masuk legenda */
              var lg=el('kS').closest('.card').querySelector('.leg');if(lg&&!lg.querySelector('.lgB'))tb.filter(function(d){return /BPJN NTT/.test(d.label||'');}).forEach(function(d){lg.insertAdjacentHTML('beforeend','<span class="lgB"><i style="height:0;border-top:3px dashed '+d.borderColor+';background:none"></i>'+esc(d.label.replace(' (%)',''))+'</span>');});
            }
          }
        }catch(ex){sasCatch('08:2312',ex);}
      }

      /* #2: Panel Transisi Wajib Email Akun Lapangan (H-13 menuju 1 Jan 2027) di Pemakaian & Dampak / Lapangan */
      if((VIEW==='dampak'||VIEW==='lapangan')&&SES&&SES.peran==='admin'&&!el('v49EmailH13')){   /* v7.02 butir 23: pesan untuk admin saja */
        var BT=lapBatas(),sisaH=Math.max(0,BT.sisa);   /* v6.79 butir 2: mengikuti pengaturan admin */
        var lapAk=(M.lapangan&&M.lapangan.akun)||[];
        var noEm=lapAk.filter(function(a){return !a.email||!/^[^@\s]+@[^@\s]+/.test(a.email);});
        var LT=window._LAP_TOTAL,totAk=LT?LT.akun:lapAk.length,sdh=Math.max(0,LT?LT.bertaut:(totAk-noEm.length)),pctEm=totAk?Math.round(sdh*100/totAk):0;if(LT)noEm=new Array(LT.tanpaEmail);   /* v6.57 */
        var kr=!BT.grace&&sisaH<=14,wr=kr?'#DC2626':'#D97706';
        var hE='<div class="card" id="v49EmailH13" style="margin-bottom:12px;border-left:4px solid '+wr+';background:'+(kr?'#FEF2F2':'#FFFBEB')+'">'+
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">'+
            '<div><b style="color:'+wr+'">⏳ Wajib email akun Lapangan: '+(BT.grace?'masa tenggang aktif (batas '+BT.tgl+' belum diberlakukan)':sisaH>0?'H-'+sisaH+' menuju '+BT.tgl:'batas '+BT.tgl+' sudah lewat, akun tanpa email terkunci sampai email ditautkan')+'</b>'+
            '<div class="note" style="margin-top:2px">'+(lapAk.length?sdh+'/'+totAk+' akun sudah bertaut email ('+pctEm+'%) · <b>'+noEm.length+' akun belum bertaut email</b>':'Pantau pengaitan email akun lapangan'+(BT.grace||BT.lewat?'':' sebelum '+BT.tgl)+' agar akses Kamera &amp; Jelajah tidak terhenti.')+'</div></div>'+
            '<button type="button" class="btn sm acc" id="v49SalinEm">📋 Salin Pengingat Migrasi Email</button>'+
          '</div>'+
          (lapAk.length?'<div style="height:8px;background:#E2E8F0;border-radius:6px;overflow:hidden;margin-top:8px"><div style="height:100%;width:'+pctEm+'%;background:'+(pctEm>=80?'#16A34A':wr)+'"></div></div>':'')+
        '</div>';
        m.insertAdjacentHTML('afterbegin',hE);
        el('v49SalinEm').onclick=function(){
          var txt='*Pengingat Wajib Kaitkan Email Akun SASANDO Lapangan'+(BT.grace?'':BT.lewat?' (batas '+BT.tgl+' sudah lewat)':' (H-'+sisaH+' menuju '+BT.tgl+')')+'*\n'+(BT.grace?'Akun tanpa email masih bisa dipakai selama masa tenggang.':'Mulai '+BT.tgl+' fitur akun tanpa email ditutup sampai email ditautkan.')+' Mohon rekan lapangan membuka SASANDO Lapangan → klik tombol "✉ Kaitkan Email Sekarang" agar foto & riwayat tetap aman.'+(noEm.length?'\n\nDaftar belum bertaut email ('+noEm.length+' akun):\n'+noEm.slice(0,25).map(function(a,i){return (i+1)+'. '+(a.nama||a.id||'Tanpa nama')+(a.instansi?' ('+a.instansi+')':'');}).join('\n'):'');
          _salin49(txt,'✓ Pesan pengingat migrasi email disalin.');
        };
      }

      /* #3: Rekonsiliasi 3 Arah (SPAN/SAKTI vs iEmon vs RKAKL) & Rincian Blokir per PPK di DIPA & Keuangan */
      window.v49RekonTulis=function(){var m=el('main'),ek=(M&&M.ekstra)||{};if(m&&(VIEW==='dipa'||VIEW==='keuangan')&&!el('v49Rekon3')){
        var pgIe=(M.paket||[]).reduce(function(a,p){return a+(+p.pagu||0);},0);
        var rlIe=(M.paket||[]).reduce(function(a,p){return a+(+p.real||0);},0);
        var ef=ek.efek||null;
        var pgEf=ef&&ef.paguEf!=null?ef.paguEf:pgIe;
        var blkr=ef&&ef.blokir?ef.blokir:0;
        var pgSakti=(typeof XD!=='undefined'&&XD&&XD.snap&&XD.snap.total&&String(XD.ta)===String(M.tahun))?XD.snap.total:paguSakti71();   /* v6.71 butir 6: hanya dari data SAKTI; angka tabel iEmon tidak boleh menggantikan */
        var sel1=pgSakti!=null?(pgIe-pgSakti):null;
        /* v6.75 butir 4: tiap pagu menyebut sumber & tanggalnya; selisih dijelaskan */
        var ixS=saktiIdx71(),kyS=Object.keys(ixS).filter(function(k){return new RegExp('^'+M.tahun+'_B\\d+$').test(k);}).sort(function(a,b){return +a.split('_B')[1]-(+b.split('_B')[1]);}).pop(),snS=kyS?ixS[kyS]:null,tgIe=M.tglData?tg(M.tglData):'–',tgSk=snS?(snS.tg||(snS.d?tg(snS.d):'')):'';
        var hR='<div class="card" id="v49Rekon3" style="margin-bottom:12px;border-left:4px solid #1F3864">'+
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">'+
            '<h3 style="margin:0">⚖ Rekonsiliasi 3 Arah (SAKTI/RKAKL vs iEmon vs Pagu Efektif) · TA '+M.tahun+(PPK!=='Semua PPK'?' <span class="note" style="font-style:normal">angka satker, tidak mengikuti filter '+esc(ppkPendek(PPK))+'</span>':'')+'</h3>'+
            '<button type="button" class="btn sm o" id="v49RekonSalin">📋 Salin Ringkasan</button>'+
          '</div>'+
          '<div class="gg4r">'+
            '<div class="card" style="padding:8px 10px"><div class="note">Pagu iEmon</div><b>Rp '+f2(pgIe/1e9,2)+' M</b><div class="note">per '+tgIe+' · real. '+f2(pgIe?rlIe/pgIe*100:0,2)+'%</div></div>'+
            '<div class="card" style="padding:8px 10px"><div class="note">Pagu Efektif</div><b>Rp '+f2(pgEf/1e9,2)+' M</b><div class="note">Blokir: Rp '+f2(blkr/1e9,2)+' M</div></div>'+
            '<div class="card" style="padding:8px 10px"><div class="note">Pagu SAKTI/RKAKL</div><b>'+(pgSakti!=null?'Rp '+f2(pgSakti/1e9,2)+' M':saktiKet71()[0])+'</b><div class="note">'+(sel1==null?saktiKet71()[1]:(snS?'Rev-'+esc(kyS.split('_B')[1])+(tgSk?' · '+esc(tgSk):'')+' · ':'')+(Math.abs(sel1)<1?'sama dengan iEmon':'selisih Rp '+f2(sel1/1e9,2)+' M'))+'</div></div>'+
            '<div class="card" style="padding:8px 10px"><div class="note">Item Berblokir/Selisih</div><b>'+((ef&&ef.beda)?ef.beda.length:0)+' item</b><div class="note">'+(blkr>0?'Perlu pantau buka blokir':'✓ Tidak ada blokir aktif')+'</div></div>'+
          '</div></div>';
        m.insertAdjacentHTML('afterbegin',hR);
        el('v49RekonSalin').onclick=function(){
          var txt='*Rekonsiliasi 3 Arah TA '+M.tahun+' · Satker PJN II NTT*\n- Pagu iEmon: Rp '+f2(pgIe/1e9,2)+' M (Realisasi '+f2(pgIe?rlIe/pgIe*100:0,2)+'%)\n- Pagu Efektif: Rp '+f2(pgEf/1e9,2)+' M (Blokir: Rp '+f2(blkr/1e9,2)+' M)\n- Pagu SAKTI/RKAKL: '+(pgSakti!=null?'Rp '+f2(pgSakti/1e9,2)+' M (Selisih Rp '+f2(sel1/1e9,2)+' M)':'Belum tersedia');
          _salin49(txt,'✓ Ringkasan Rekonsiliasi 3 Arah disalin.');
        };
      }};window.v49RekonTulis();

      /* #4: KIBIMA Monitoring v6.49 (Peta Beban Penyedia Jasa, Sandingan Nasional, Pustaka Regulasi) */
      if(VIEW==='kibima'&&!el('v49KibMon')){
        var kbRows=(M.kibima&&M.kibima.rows)||[];
        var byRek={};
        kbRows.forEach(function(r){
          var nm=String(r.rekanan||'').trim();if(!nm||nm==='-')return;
          var x=byRek[nm]=byRek[nm]||{nm:nm,n:0,val:0,fis:0,kritis:0};
          x.n++;x.val+=(+r.nilai_kontrak||0);x.fis+=(+r.progres_fis||0);if(r.kritis)x.kritis++;
        });
        var rekList=Object.keys(byRek).map(function(k){var x=byRek[k];x.avgFis=x.n?x.fis/x.n:0;return x;}).sort(function(a,b){return b.n-a.n||b.val-a.val;});
        var kKon=ek.kibKontraktor,kNas=ek.kibNasional,kReg=ek.kibRegulasi;
        if(rekList.length||kKon||kNas||kReg){
          var hK='<div class="card" id="v49KibMon" style="margin-top:12px;border-left:4px solid #6D28D9">'+
            '<h3 style="margin:0 0 8px">🏗 Pengayaan Monitoring KIBIMA (Penyedia Jasa, Sandingan Nasional, &amp; Regulasi)</h3>';
          if(rekList.length){
            hK+='<div class="note" style="margin-bottom:6px"><b>Peta Beban Penyedia Jasa Aktif Satker PJN II</b> ('+rekList.length+' penyedia · '+rekList.filter(function(x){return x.n>1;}).length+' memegang &gt;1 paket):</div>'+
              '<div class="tbl"><table><tr><th>Penyedia Jasa</th><th class="r">Jml Paket</th><th class="r">Total Nilai Kontrak</th><th class="r">Rerata Fisik</th><th class="r">Status</th></tr>'+
              rekList.slice(0,12).map(function(x){return '<tr><td><b>'+esc(trunc(x.nm,48))+'</b></td><td class="r">'+(x.n>1?'<b style="color:#B45309">'+x.n+' pkt</b>':x.n)+'</td><td class="r">Rp '+f2(x.val/1e9,2)+' M</td><td class="r">'+f2(x.avgFis,1)+'%</td><td class="r">'+(x.kritis?'<span class="neg">⚠ '+x.kritis+' kritis</span>':'<span class="pos">✓ Normal</span>')+'</td></tr>';}).join('')+'</table></div>';
          }
          if(kNas&&kNas.r&&kNas.r.length){
            hK+='<div class="note" style="margin:10px 0 4px"><b>🇮🇩 Sandingan Nasional Ditjen Bina Marga (KIBIMA /dash):</b></div>'+
              '<div class="tbl"><table>'+(kNas.h&&kNas.h.length?'<tr>'+kNas.h.map(function(h){return '<th>'+esc(h)+'</th>';}).join('')+'</tr>':'')+
              kNas.r.slice(0,8).map(function(rw){return '<tr>'+rw.map(function(c){return '<td>'+esc(c)+'</td>';}).join('')+'</tr>';}).join('')+'</table></div>';
          }
          if(kReg&&kReg.r&&kReg.r.length){
            hK+='<div class="note" style="margin:10px 0 4px"><b>📚 Pustaka Regulasi &amp; SOP KIBIMA ('+kReg.r.length+' entri):</b></div><ul style="margin:4px 0 0 18px;font-size:12px">'+
              kReg.r.slice(0,10).map(function(x){var lb=(x.t||[]).join(' · ');return '<li>'+(x.u?'<a href="https://kibima.binamarga.pu.go.id/'+(x.u.replace(/^\//,''))+'" target="_blank" rel="noopener">'+esc(lb)+'</a>':esc(lb))+'</li>';}).join('')+'</ul>';
          }
          hK+='</div>';
          m.insertAdjacentHTML('beforeend',hK);
        }
      }

      /* #7: Panduan & Checklist Lengkapi Arsip Tahun Lama di Riwayat 2021-2027 */
      if(VIEW==='riwayat'&&!el('v49ArsipGuide')){
        var ar=M.arsip||{};
        var ths=['2021','2022','2023','2024','2025'];
        var kurang=ths.filter(function(t){var x=ar[t];return !x||!x.kurva||!(x.paket&&x.paket.length);});
        var hA='<div class="card" id="v49ArsipGuide" style="margin-top:12px;border-left:4px solid #E8A317">'+
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">'+
            '<h3 style="margin:0">📂 Panduan &amp; Checklist Kelengkapan Arsip Historis (2021–2025)</h3>'+
            '<button type="button" class="btn sm o" id="v49ArsipSalin">📋 Salin Checklist Arsip</button>'+
          '</div>'+
          '<div class="note" style="margin:4px 0 8px">'+(kurang.length?'Tahun dengan kertas kerja belum penuh: <b>'+kurang.join(', ')+'</b>. Lengkapi lewat bookmark iEmon → <i>Ambil Arsip Tahun Lain</i> atau unggah kertas kerja ke folder Drive arsip.':'✓ Seluruh arsip historis 2021–2025 sudah memiliki data paket &amp; kurva.')+'</div>'+
          '<div style="display:flex;gap:6px;flex-wrap:wrap">'+
            ths.map(function(t){var ok=kurang.indexOf(t)<0;return '<span class="pill" style="background:'+(ok?'#DCFCE7':'#FEF3C7')+';color:'+(ok?'#166534':'#92400E')+'">'+(ok?'✓ ':'⚠ ')+'TA '+t+(ok?' Lengkap':' Perlu dilengkapi')+'</span>';}).join('')+
          '</div></div>';
        m.insertAdjacentHTML('beforeend',hA);
        el('v49ArsipSalin').onclick=function(){
          var txt='*Checklist Kelengkapan Arsip Historis SASANDO (2021–2025)*\n'+ths.map(function(t){return (kurang.indexOf(t)<0?'[✓]':'[ ]')+' TA '+t+(kurang.indexOf(t)<0?' — Lengkap':' — Perlu ambil ulang lewat Bookmark iEmon (Arsip Tahun Lain)');}).join('\n');
          _salin49(txt,'✓ Checklist arsip historis disalin.');
        };
      }
    }catch(e){sasCatch('08:2430',e);}
  }
  window.v49ApplyView=v49ApplyView;
})();
/* v6.50: tutup buku dan kesiapan TA berikutnya */
(function(){
  function _salin50(txt,okMsg){
    try{
      if(navigator.clipboard&&navigator.clipboard.writeText){
        navigator.clipboard.writeText(txt).then(function(){toast(okMsg||'✓ Disalin ke papan klip.',3000);});
        return;
      }
    }catch(e){sasCatch('08:2459',e);}
    var ta=document.createElement('textarea');ta.value=txt;document.body.appendChild(ta);ta.select();
    try{document.execCommand('copy');toast(okMsg||'✓ Disalin ke papan klip.',3000);}catch(e){toast('Gagal menyalin.',2500);}
    document.body.removeChild(ta);
  }
  /* #7: Preset Dual-TA Paparan Pimpinan ("Evaluasi Akhir Tahun 2026 & Kesiapan 2027") */
  window.v50PresetDualTa=function(){
    var m=el('main');if(!m)return;
    var cbs=m.querySelectorAll('input[type="checkbox"]');
    var n=0;
    cbs.forEach(function(cb){
      var txt=(cb.parentNode&&cb.parentNode.textContent||'').toLowerCase();
      var pilih=/sampul|ringkas|eksekutif|keuangan|serapan|progres|ijd|kibima|pengadaan|sipbj|rencana|2027|kemantapan|jembatan|longsor|posko|peringatan|kesimpulan|penutup/.test(txt);
      if(cb.checked!==pilih){cb.checked=pilih;cb.dispatchEvent(new Event('change',{bubbles:true}));}
      if(pilih)n++;
    });
    toast('✓ Preset Dual-TA "Evaluasi Akhir Tahun 2026 & Kesiapan 2027" diterapkan ('+n+' slide).',3500);
  };
  function v50ApplyView(){
    try{
      if(!M||typeof VIEW==='undefined')return;
      var m=el('main');if(!m)return;
      var pkts=(M.paket||[]).filter(function(p){return inPPK(p.ppk);});
      var X=M.ekstra||{};

      /* #1: Panel "Siaga Tutup Buku TA 2026" di Beranda & Keuangan */
      if(VIEW==='keuangan'&&M.faseTa!=='persiapan'&&!taTutup()&&!el('v50TutupBuku')&&pkts.length){   /* v7.01 butir 10: di Keuangan sepanjang tahun, dilipat di bawah kartu sisa pagu; di Beranda diganti pop-up */
        var th=String(M.tahun||'2026');
        var batasMs=new Date(th+'-12-31T23:59:59+08:00').getTime();
        var sisaHari=Math.max(0,selisihHari(th+'-12-31'));   /* v6.56: selisih kalender dari hari ini */
        var totPagu=0,totReal=0,byPpk={},ijdPkts=[],pho14=[],gapTop=[];
        var nowMs=Date.now();
        pkts.forEach(function(p){
          var pg=+p.pagu||0,rl=+p.real||(pg*(+p.keu||0)/100);
          totPagu+=pg;totReal+=rl;
          var pk=ppkPendek(p.ppk||'Lainnya');
          var g=byPpk[pk]||(byPpk[pk]={ppk:pk,n:0,pagu:0,real:0,fisW:0});
          g.n++;g.pagu+=pg;g.real+=rl;g.fisW+=(+p.fis||0)*pg;
          if(p.ijd||/\bIJD\b|Inpres\s+Jalan/i.test((p.kel||'')+' '+(p.jenis||'')+' '+(p.nama||''))||/\.7996\./.test(String(p.kode||''))||String(p.kdgiat||'')==='7996')ijdPkts.push(p);
          var gap=(+p.fis||0)-(+p.keu||0);
          if(gap>=8&&pg>0)gapTop.push({p:p,gap:gap,sisa:Math.max(0,pg-rl)});
        });
        /* v6.52: hitung Kontrak Siaga PHO <= 14 hari dari M.kontrak (k.selesai), kecualikan fisik >= 99,995% */
        var _pMap50={};(M.paket||[]).forEach(function(q){if(q.kode)_pMap50[q.kode]=q;});
        (M.kontrak||[]).forEach(function(k){
          if(!k||!k.selesai||!inPPK(k.ppk))return;
          var q=_pMap50[k.kode];
          if(q&&q.fis>=99.995)return;
          var dP=new Date(String(k.selesai).slice(0,10)+'T00:00:00').getTime();
          if(!isNaN(dP)){var h=Math.ceil((dP-nowMs)/86400000);if(h>=-30&&h<=14)pho14.push({k:k,p:q||k,h:h});}
        });
        var sisaTot=Math.max(0,totPagu-totReal);
        var lelTot=Math.min(sisaTot,gLelang(pkts)),bisaTot=Math.max(0,sisaTot-lelTot),habisTB=bisaTot<Math.max(1e7,totPagu*0.0005);   /* v7.07 butir 2 */
        var lajuHari=sasLajuHarian(bisaTot,sisaHari);
        var ijdPg=ijdPkts.reduce(function(a,p){return a+(+p.pagu||0);},0);
        var ijdRl=ijdPkts.reduce(function(a,p){return a+(+p.real||((+p.pagu||0)*(+p.keu||0)/100));},0);
        var ijdPct=ijdPg?(ijdRl/ijdPg*100):0,ijdL=gLelang(ijdPkts),ijdB=Math.max(0,ijdPg-ijdRl-ijdL),ijdS=ijdB>=1e5?'Masih bisa dicairkan '+gRpS(ijdB):ijdL?'Sisanya '+gRpS(ijdL)+' sisa lelang':'Terserap semua';
        gapTop.sort(function(a,b){return b.sisa-a.sisa;});
        var ppkRows=Object.keys(byPpk).sort(function(a,b){return urutPPK(a)-urutPPK(b);}).map(function(k){return byPpk[k];});
        var masaTB=gMasaTutup();   /* v7.10 butir 7: tutup buku hanya Oktober sampai 15 Januari untuk TA yang sedang ditutup */
        var hTB='<div class="card" id="v50TutupBuku" style="margin-top:12px;border-left:4px solid '+(!masaTB?'#2E75B6':sisaHari<=14?'#DC2626':'#E8A317')+'">'+
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">'+
            '<h3 style="margin:0">'+(masaTB?'⏳ Siaga Tutup Buku TA '+esc(th)+' '+(sisaHari>0?'(H-'+sisaHari+' menuju 31 Des)':'(Akhir TA)'):'Rincian per PPK TA '+esc(th))+'</h3>'+
            '<div style="display:flex;gap:6px;flex-wrap:wrap">'+
              (masaTB?'<button type="button" class="btn sm acc" id="v50SalinTB">📋 Salin Laporan Siaga Tutup Buku</button>':'')+
              '<button type="button" class="btn sm o" onclick="go(\'kontrak\')">📅 Siaga PHO ('+pho14.length+')</button>'+
            '</div>'+
          '</div>'+
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;margin:10px 0">'+
            '<div style="background:'+(habisTB?'#F0FDF4;border:1px solid #BBF7D0':!masaTB?'#E3ECF7;border:1px solid #C3D6EC':'#FEF2F2;border:1px solid #FECACA')+';border-radius:10px;padding:8px 10px"><div class="note">Masih bisa dicairkan</div><div style="font-size:18px;font-weight:800;color:'+(habisTB?'#15803D':!masaTB?'#1F4E86':'#DC2626')+'">'+gRpS(bisaTot)+'</div><div class="note">Sisa pagu '+gRpS(sisaTot)+(lelTot?', sisa lelang '+gRpS(lelTot):'')+(habisTB?'':' · laju <b>'+gRpS(lajuHari)+'/hari</b>')+'</div></div>'+
            '<div style="background:#EFF6FF;border:1px solid #BFDBFE;border-radius:10px;padding:8px 10px"><div class="note">Serapan Keuangan TA '+esc(th)+'</div><div style="font-size:18px;font-weight:800;color:#1D4ED8">'+f2(totPagu?(totReal/totPagu*100):0,2)+'%</div><div class="note">Rp '+f2(totReal/1e9,2)+' M / '+f2(totPagu/1e9,2)+' M</div></div>'+
            '<div style="background:#FFFBEB;border:1px solid #FDE68A;border-radius:10px;padding:8px 10px"><div class="note">Serapan Khusus IJD ('+ijdPkts.length+' pkt)</div>'+(ijdPkts.length?'<div style="font-size:18px;font-weight:800;color:'+(ijdPct<70?'#DC2626':'#16A34A')+'">'+f2(ijdPct,2)+'%</div><div class="note">'+ijdS+'</div>':'<div style="font-size:18px;font-weight:800;color:#64748B">–</div><div class="note">tidak ada paket IJD</div>')+'</div>'+
            '<div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:8px 10px"><div class="note">Kontrak Siaga PHO (≤ 14 hr)</div><div style="font-size:18px;font-weight:800;color:#14274A">'+pho14.length+' paket</div><div class="note">Gap Fisik–Keu ≥ 8%: <b>'+gapTop.length+' pkt</b></div></div>'+
          '</div>'+
          '<div class="tbl"><table><tr><th>PPK</th><th class="r">Pkt</th><th class="r">Keu %</th><th class="r">Fisik %</th><th class="r">Masih bisa dicairkan</th><th class="r">Sisa lelang</th><th class="r">Target laju/hari</th></tr>'+
          ppkRows.map(function(g){
            var kPct=g.pagu?(g.real/g.pagu*100):0,fPct=g.pagu?(g.fisW/g.pagu):0,lel=gLelang(pkts.filter(function(p){return ppkPendek(p.ppk||'Lainnya')===g.ppk;})),sisa=Math.max(0,g.pagu-g.real-lel),lj=sasLajuHarian(sisa,sisaHari);
            return '<tr><td><b>'+esc(g.ppk)+'</b></td><td class="r">'+g.n+'</td><td class="r"><b'+(masaTB?' style="color:'+(kPct<80?'#DC2626':'#16A34A')+'"':'')+'>'+f2(kPct,2)+'%</b></td><td class="r">'+f2(fPct,2)+'%</td><td class="r">'+gRpS(sisa)+'</td><td class="r">'+(lel?gRpS(lel):'–')+'</td><td class="r"><b>'+gRpS(lj)+'</b></td></tr>';
          }).join('')+'</table></div>'+
          (gapTop.length?'<div class="note" style="margin-top:6px"><b>Prioritas Penagihan SPM/SP2D (Fisik jauh di atas Keuangan):</b> '+gapTop.slice(0,4).map(function(x){return esc(ppkPendek(x.p.ppk))+' – '+esc(trunc(x.p.nama,36))+' (Fis '+f2(x.p.fis||0,1)+'% vs Keu '+f2(x.p.keu||0,1)+'%, sisa Rp '+f2(x.sisa/1e9,2)+' M)';}).join(' · ')+'</div>':'')+
        '</div>';
        (el('gSisaD')||m).insertAdjacentHTML('beforeend',hTB);
        if(masaTB)el('v50SalinTB').onclick=function(){
          var txt='*Laporan Siaga Tutup Buku TA '+th+' · Satker PJN II NTT* (H-'+sisaHari+')\n'+
            '• Serapan Satker: '+f2(totPagu?(totReal/totPagu*100):0,2)+'% (Rp '+f2(totReal/1e9,2)+' M / '+f2(totPagu/1e9,2)+' M) · Masih bisa dicairkan '+gRpS(bisaTot)+(habisTB?'':' (laju '+gRpS(lajuHari)+'/hari)')+(lelTot?' · Sisa lelang '+gRpS(lelTot)+', di luar nilai kontrak':'')+'\n'+
            (ijdPkts.length?'• Khusus IJD ('+ijdPkts.length+' pkt): '+f2(ijdPct,2)+'% ('+gyHuruf1(ijdS)+')\n':'')+
            '• Kontrak Siaga PHO ≤ 14 hari: '+pho14.length+' paket\n'+
            ppkRows.map(function(g){var kPct=g.pagu?(g.real/g.pagu*100):0,fPct=g.pagu?(g.fisW/g.pagu):0,lel=gLelang(pkts.filter(function(p){return ppkPendek(p.ppk||'Lainnya')===g.ppk;})),sisa=Math.max(0,g.pagu-g.real-lel);return '  - '+g.ppk+': Keu '+f2(kPct,2)+'% · Fisik '+f2(fPct,2)+'% · Masih bisa dicairkan '+gRpS(sisa);}).join('\n');
          _salin50(txt,'✓ Laporan Siaga Tutup Buku TA '+th+' disalin.');
        };
      }

      /* #2: Matriks "Kesiapan Pelaksanaan TA 2027" Lintas Sumber (Beranda & SIPBJ saat TA 2027) */
      if((VIEW==='beranda'&&el('gBer')||VIEW==='sipbj'||VIEW==='pengadaan')&&taBaru()&&!el('v50Siap27')){
        var th27=String(M.tahun||'2027');
        var S27=(X.sipbjTh&&X.sipbjTh[th27])||X.sipbj||{};
        var daf27=S27.daftar||[];
        var ppks=['PPK 2.1','PPK 2.2','PPK 2.3','PPK 2.4','PPK 2.5'];
        var map27={};ppks.forEach(function(p){map27[p]={ppk:p,ieN:0,iePg:0,sbReg:0,sbBlm:0,sbPro:0};});
        var RS27=sipbjRingkas();   /* v6.75 butir 7: dari paket kontraktual yang cocok, bukan menebak tulisan PPK di baris SIPBJ */
        (M.paket||[]).forEach(function(p){
          var k=ppkPendek(p.ppk||'');if(!map27[k])map27[k]={ppk:k,ieN:0,iePg:0,sbReg:0,sbBlm:0,sbPro:0};
          map27[k].ieN++;map27[k].iePg+=(+p.pagu||0);if(!p.kontraktual)return;
          if(RS27.reg.indexOf(p)>=0){map27[k].sbReg++;if(p.sipbj.tahap&&p.sipbj.tahap[2]&&p.sipbj.tahap[2][1])map27[k].sbPro++;}else if(RS27.bel.indexOf(p)>=0)map27[k].sbBlm++;
        });
        var rows27=Object.keys(map27).filter(function(k){return inPPK(k)&&(map27[k].ieN>0||map27[k].sbReg>0||map27[k].sbBlm>0);}).sort(function(a,b){return urutPPK(a)-urutPPK(b);}).map(function(k){return map27[k];});
        var totIeN=rows27.reduce(function(a,r){return a+r.ieN;},0),totIePg=rows27.reduce(function(a,r){return a+r.iePg;},0);
        var totReg=rows27.reduce(function(a,r){return a+r.sbReg;},0),totBlm=rows27.reduce(function(a,r){return a+r.sbBlm;},0);
        var sakAda=paguSakti71()!=null;
        var h27='<div class="card" id="v50Siap27" style="margin-top:12px;border-left:4px solid #2E75B6">'+
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">'+
            '<h3 style="margin:0">🚀 Matriks Kesiapan Pelaksanaan TA '+esc(th27)+' (Lintas Sumber)</h3>'+
            '<div style="display:flex;gap:6px;flex-wrap:wrap">'+
              '<button type="button" class="btn sm acc" id="v50Salin27">📋 Salin Ringkasan Rakor Awal Tahun</button>'+
              '<button type="button" class="btn sm o" onclick="go(\'dipa\')">📑 DIPA &amp; SAKTI '+esc(th27)+'</button>'+
              (VIEW==='beranda'?'<button type="button" class="btn sm o" onclick="go(\'pengadaan\')">📋 SIPBJ V2</button>':'')+
            '</div>'+
          '</div>'+
          '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:8px 0">'+
            '<span class="chip c-inf">iEmon '+esc(th27)+': <b>'+totIeN+' paket · Rp '+f2(totIePg/1e9,2)+' M</b></span>'+
            '<span class="chip '+(totReg?'c-ok':'c-warn')+'">SIPBJ Terdaftar: <b>'+totReg+'</b>'+(totBlm?' · Belum: '+totBlm:'')+'</span>'+
            '<span class="chip '+(sakAda?'c-ok':'c-mut')+'">SAKTI/DIPA '+esc(th27)+': <b>'+(sakAda?'pagu Rp '+M_(paguSakti71()):'lihat menu DIPA')+'</b></span>'+
          '</div>'+
          '<div class="tbl"><table><tr><th>PPK</th><th class="r">Paket iEmon</th><th class="r">Pagu Awal (M)</th><th class="r">SIPBJ Terdaftar</th><th class="r">Belum Daftar</th><th class="r">Proses/Lelang</th></tr>'+
          rows27.map(function(r){
            return '<tr><td><b>'+esc(r.ppk)+'</b></td><td class="r">'+r.ieN+'</td><td class="r">'+f2(r.iePg/1e9,2)+'</td><td class="r"><b style="color:'+(r.sbReg?'#16A34A':'#64748B')+'">'+r.sbReg+'</b></td><td class="r"><b style="color:'+(r.sbBlm?'#DC2626':'#16A34A')+'">'+r.sbBlm+'</b></td><td class="r">'+r.sbPro+'</td></tr>';
          }).join('')+'</table></div></div>';
        if(VIEW==='beranda')pTaruh('v50Bnd',h27,3.7,5.7);else m.insertAdjacentHTML('beforeend',h27);
        el('v50Salin27').onclick=function(){
          var txt='*Ringkasan Kesiapan Pelaksanaan TA '+th27+' · Satker PJN II NTT*\n'+
            '• iEmon '+th27+': '+totIeN+' paket · Total Pagu Rp '+f2(totIePg/1e9,2)+' M\n'+
            '• Pengadaan SIPBJ V2: '+totReg+' terdaftar'+(totBlm?', '+totBlm+' belum terdaftar':'')+'\n'+
            '• SAKTI/DIPA '+th27+': '+(sakAda?'Tersedia':'Menunggu unggah RKAKL / bookmark SAKTI')+'\n'+
            rows27.map(function(r){return '  - '+r.ppk+': '+r.ieN+' pkt (Rp '+f2(r.iePg/1e9,2)+' M) · SIPBJ '+r.sbReg+' terdaftar / '+r.sbBlm+' belum';}).join('\n');
          _salin50(txt,'✓ Ringkasan Rakor Awal Tahun '+th27+' disalin.');
        };
      }

      /* #3: Pusat "Aksi Cepat PPK" (1 Layar BMS + Longsoran + Posko menuju Gate 27/27) */
      if((VIEW==='data'||VIEW==='kualitas'||VIEW==='perbarui')&&!el('v50AksiPpk')&&(!(SES&&SES.login)||SES.peran==='admin'||SES.peran==='ppk'||SES.peran==='staf_ppk')){   /* v6.60 butir 11: tidak di Beranda; pimpinan/juri/tamu tidak melihatnya */
        var ppkList=['Semua PPK','PPK 2.1','PPK 2.2','PPK 2.3','PPK 2.4','PPK 2.5'];
        var defPpk=(typeof PPK!=='undefined'&&PPK&&PPK!=='Semua')?PPK:'Semua PPK';
        var hAksi='<div class="card" id="v50AksiPpk" style="margin-top:12px;border-left:4px solid #16A34A">'+
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">'+
            '<h3 style="margin:0">⚡ Aksi cepat PPK: jembatan, longsoran, dan posko</h3>'+
            '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">'+
              '<select id="v50PpkSel" name="v50PpkSel" class="q" style="width:auto;padding:4px 8px;font-size:12px">'+
                ppkList.map(function(p){return '<option value="'+esc(p)+'"'+(p===defPpk?' selected':'')+'>'+esc(p)+'</option>';}).join('')+
              '</select>'+
              '<button type="button" class="btn sm acc" id="v50SalinGate">Salin pengingat</button>'+
            '</div>'+
          '</div>'+
          '<div class="note" style="margin:6px 0 8px">Unduh templat CSV siap isi atau lompat langsung ke layar edit cepat &amp; impor massal untuk menuntaskan kelengkapan <b>Tanggal Inspeksi BMS</b>, <b>Status Penanganan Longsoran</b>, dan <b>Koordinat/Lalin Posko</b>:</div>'+
          '<div style="display:flex;gap:6px;flex-wrap:wrap">'+
            '<button type="button" class="btn sm o" onclick="if(typeof v44TemplatBmsCsv===\'function\')v44TemplatBmsCsv();else go(\'jembatan\')">⬇ CSV BMS Jembatan</button>'+
            '<button type="button" class="btn sm o" onclick="if(typeof v46TemplatLsrCsv===\'function\')v46TemplatLsrCsv();else go(\'longsor\')">⬇ CSV Titik Longsoran</button>'+
            '<button type="button" class="btn sm o" onclick="if(typeof v46TemplatPoskoCsv===\'function\')v46TemplatPoskoCsv();else go(\'posko\')">⬇ CSV Koordinat Posko</button>'+
            '<button type="button" class="btn sm o" onclick="go(\'jembatan\')">🌉 Buka Jembatan</button>'+
            '<button type="button" class="btn sm o" onclick="go(\'longsor\')">⛰ Buka Longsoran</button>'+
            '<button type="button" class="btn sm o" onclick="go(\'posko\')">🚨 Buka Posko</button>'+
          '</div></div>';
        m.insertAdjacentHTML('beforeend',hAksi);
        el('v50SalinGate').onclick=function(){
          var pSel=(el('v50PpkSel')&&el('v50PpkSel').value)||'Semua PPK';
          var txt='*Pengingat kelengkapan data lapangan SASANDO · '+pSel+'*\n'+
            'Mohon bantuan melengkapi 3 data lapangan berikut di SASANDO (bisa edit inline ✏️ atau impor batch CSV):\n'+
            '1. *Kondisi Jembatan:* isi Tanggal Inspeksi BMS yang masih kosong.\n'+
            '2. *Titik Longsoran:* perbarui status penanganan titik berstatus "Belum diisi".\n'+
            '3. *Posko & Siaga Bencana:* lengkapi koordinat titik rawan/lubang & status lalu lintas harian.\n'+
            '4. *KIBIMA & Akun Lapangan:* dorong kelengkapan dokumen ≥ 80%, Profil Risiko (MR), dan tautkan email akun SASANDO Lapangan'+(lapBatas().grace||lapBatas().lewat?'':' sebelum '+lapBatas().tgl)+'.\n'+
            'Akses langsung: https://sasando-pu.github.io/';
          _salin50(txt,'✓ Pengingat untuk '+pSel+' disalin.');
        };
      }

      /* #7: Tombol Preset Dual-TA di Paparan Pimpinan */
      if(VIEW==='paparan'&&!el('v50PreDual')){
        var bP=el('v46Pre27')||el('p40LoadPre')||el('p40SavePre');
        if(bP)bP.insertAdjacentHTML('afterend',' <button type="button" class="btn sm o" id="v50PreDual" onclick="v50PresetDualTa()" title="Pilih slide Evaluasi Akhir Tahun 2026 & Kesiapan 2027" style="font-size:12px;padding:5px 10px">📊 Preset Dual-TA 26⇄27</button>');
      }

      /* #5b: Kartu Kelola Cache & Kapasitas Offline di Pasang di HP (PWA) */
      if(VIEW==='pasang'&&!el('v50CacheCard')){
        var hC='<div class="card" id="v50CacheCard" style="margin-top:12px;border-left:4px solid #0D9488">'+
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">'+
            '<h3 style="margin:0">🧹 Kapasitas &amp; Pembersihan Cache Offline</h3>'+
            '<div style="display:flex;gap:6px;flex-wrap:wrap">'+
              '<button type="button" class="btn sm o" id="v50CekCache">🔍 Hitung Ukuran Cache</button>'+
              '<button type="button" class="btn sm o" id="v50BersihCache" style="color:#DC2626">🗑 Bersihkan Cache Usang</button>'+
            '</div>'+
          '</div>'+
          '<div id="v50CacheInfo" class="note" style="margin-top:6px">Snapshot offline v6.50 kini menyimpan <b>Beranda, Paket, Peringatan, Rekap PPK, Jadwal Kontrak/PHO, &amp; KIBIMA</b> terpisah per TA (<code>2026 ⇄ 2027</code>).</div>'+
        '</div>';
        m.insertAdjacentHTML('beforeend',hC);
        var cekFn=function(){
          var inf=el('v50CacheInfo');if(!inf)return;
          var lsBytes=0,nKey=0;
          try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i)||'';nKey++;lsBytes+=(k.length+(localStorage.getItem(k)||'').length)*2;}}catch(e){sasCatch('08:2665',e);}
          var tx='<b>LocalStorage:</b> '+nKey+' kunci ('+f2(lsBytes/1024,1)+' KB). ';
          if(navigator.storage&&navigator.storage.estimate){
            navigator.storage.estimate().then(function(est){
              var u=(est&&est.usage)||0,q=(est&&est.quota)||0;
              inf.innerHTML=tx+'<b>Total Cache &amp; IndexedDB Perangkat:</b> '+f2(u/1048576,2)+' MB'+(q?' / '+f2(q/1048576,0)+' MB':'')+'.';
            }).catch(function(){inf.innerHTML=tx;});
          }else{inf.innerHTML=tx;}
        };
        el('v50CekCache').onclick=cekFn;
        el('v50BersihCache').onclick=function(){
          var removed=0;
          try{
            Object.keys(localStorage).forEach(function(k){
              if(/^sasando_dipa_snap|^sas_cache_|^xg_/.test(k)){localStorage.removeItem(k);removed++;}
            });
          }catch(e){sasCatch('08:2681',e);}
          if(window.caches&&caches.keys){
            caches.keys().then(function(ks){
              var old=ks.filter(function(k){return k.indexOf('v651')<0&&/^sasando-/.test(k);});
              return Promise.all(old.map(function(k){removed++;return caches.delete(k);}));
            }).finally(function(){
              toast('✓ Cache usang dibersihkan ('+removed+' entri).',3000);cekFn();
            });
          }else{toast('✓ Cache sementara dibersihkan ('+removed+' entri).',3000);cekFn();}
        };
        cekFn();
      }
    }catch(e){sasCatch('08:2693',e);}
  }
  window.v50ApplyView=v50ApplyView;
})();
/* v6.53: rincian SP2D, simulasi serapan, PHO */
(function(){
  function _salin53(t,okMsg){
    try{
      if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(function(){toast(okMsg||'✓ Disalin.',2600);}).catch(function(){prompt('Salin teks:',t);});}
      else prompt('Salin teks:',t);
    }catch(e){prompt('Salin teks:',t);}
  }
  function _isIjd53(p){
    return /\bIJD\b|Inpres\s+Jalan/i.test(String((p&&p.kel)||'')+' '+String((p&&p.jenis)||'')+' '+String((p&&p.nama)||''))||String((p&&p.kdgiat)||'')==='7996';
  }
  function _fmtRp53(v){return 'Rp '+Math.round(v||0).toLocaleString('id-ID');}
  /* #2: Tabel Detail Realisasi SP2D Interaktif di Menu Keuangan */
  var _SP53={ppk:'',paket:'',lingkup:'',akun:'',dari:'',sampai:'',cari:'',urut:'tgl_desc',semua:false};
  function _kumpulSp2d53(){
    var out=[],P=paketTerpilih();
    P.forEach(function(p){
      (p.daftarSp2d||[]).forEach(function(s){
        var akList=(s.akun||[]).map(function(a){return String(a[0]||'');}).filter(Boolean);
        var kompStr=s.komp?String(s.komp):'';
        var ling=String(p.kel||'Lainnya')+(kompStr?' · '+kompStr:'');
        out.push({
          tgl:String(s.tgl||''),d:s.d||0,no:String(s.no||'–'),nospm:String(s.nospm||''),
          ppk:String(p.ppk||'–'),kode:String(p.kode||''),paket:String(p.nama||''),
          kel:String(p.kel||'Lainnya'),komp:kompStr,lingkup:ling,
          akun:akList.join(', '),akunArr:akList,ur:String(s.ur||''),
          nil:+s.nil||0,jd:s.jd?1:0
        });
      });
    });
    return out;
  }
  function _renderSp2dDetail53(m){
    if(el('v53Sp2dCard')||!sp2dAda())return;
    var all=_kumpulSp2d53();
    var card='<div class="card" id="v53Sp2dCard" style="margin-top:12px;border-left:4px solid #2E75B6">'+
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">'+
        '<h3 style="margin:0">🧾 Detail Realisasi SP2D Terbit <span class="note" style="font-style:normal">('+all.length+' SP2D · tanggal, paket, lingkup/komponen, &amp; akun)</span></h3>'+
        '<div style="display:flex;gap:6px;flex-wrap:wrap">'+
          '<button type="button" class="btn sm o" id="v53SpCepatAll">Semua</button>'+
          '<button type="button" class="btn sm o" id="v53SpCepat30">30 Hari Terakhir</button>'+
          '<button type="button" class="btn sm o" id="v53SpCepatDes">Desember</button>'+
          '<button type="button" class="btn sm acc" id="v53SpCsv">⬇ Ekspor CSV</button>'+
        '</div>'+
      '</div>'+
      (all.length?
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:6px;margin:10px 0 8px">'+
          '<select id="v53SpPpk" class="q" aria-label="Filter PPK SP2D"><option value="">Semua PPK</option></select>'+
          '<select id="v53SpPkt" class="q" aria-label="Filter Paket SP2D"><option value="">Semua Paket</option></select>'+
          '<select id="v53SpLing" class="q" aria-label="Filter Lingkup/Komponen SP2D"><option value="">Semua Lingkup / Komponen</option></select>'+
          '<select id="v53SpAkun" class="q" aria-label="Filter Akun SP2D"><option value="">Semua Akun</option></select>'+
          '<select id="v53SpUrut" class="q" aria-label="Urutkan SP2D">'+
            '<option value="tgl_desc">Urut: Tanggal terbaru</option>'+
            '<option value="tgl_asc">Urut: Tanggal terlama</option>'+
            '<option value="nil_desc">Urut: Nilai terbesar</option>'+
            '<option value="nil_asc">Urut: Nilai terkecil</option>'+
            '<option value="pkt_asc">Urut: Paket A–Z</option>'+
            '<option value="ling_asc">Urut: Lingkup/Komponen A–Z</option>'+
            '<option value="no_asc">Urut: No. SP2D</option>'+
          '</select>'+
        '</div>'+
        '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:8px">'+
          '<label style="font-size:12px;color:#475569;display:inline-flex;align-items:center;gap:4px">Dari <input type="date" id="v53SpDari" class="q" style="width:auto;padding:4px 6px"></label>'+
          '<label style="font-size:12px;color:#475569;display:inline-flex;align-items:center;gap:4px">s.d. <input type="date" id="v53SpSampai" class="q" style="width:auto;padding:4px 6px"></label>'+
          '<input type="search" id="v53SpCari" class="q" style="flex:1;min-width:180px" placeholder="🔍 Cari No. SP2D, nama paket, komponen, akun…">'+
          '<button type="button" class="btn sm o" id="v53SpReset">Reset</button>'+
        '</div>'+
        '<div id="v53SpRingkas" style="font-size:12.5px;background:#F1F5F9;border-radius:8px;padding:7px 10px;margin-bottom:8px"></div>'+
        '<div id="v53SpTbl"></div>'
        :'<div class="note" style="margin-top:8px">Belum ada rincian SP2D untuk TA '+esc(String((M&&M.tahun)||''))+' (data SP2D masuk otomatis dari tabel SPM iEmon).</div>')+
    '</div>';
    m.insertAdjacentHTML('beforeend',card);
    if(!all.length)return;

    var gP=PPK==='Semua PPK'?'':PPK;if(_SP53.pg!==gP||_SP53.ta!==M.tahun){_SP53.ppk=gP;_SP53.paket='';_SP53.pg=gP;_SP53.ta=M.tahun;}   /* v7.03 butir 14: ikut saringan PPK di atas */
    var uniq=function(arr){var s={};arr.forEach(function(v){if(v)s[v]=1;});return Object.keys(s).sort();};
    var isiSel=function(id,vals,cur){var e=el(id);if(!e)return;var h0=e.options[0].textContent;e.innerHTML='<option value="">'+esc(h0)+'</option>'+vals.map(function(v){return '<option value="'+esc(v)+'"'+(cur===v?' selected':'')+'>'+esc(v)+'</option>';}).join('');};
    isiSel('v53SpPpk',uniq(all.map(function(x){return x.ppk;})),_SP53.ppk);
    if(gP){el('v53SpPpk').innerHTML='<option value="'+esc(gP)+'">'+esc(ppkPendek(gP))+'</option>';el('v53SpPpk').title='Mengikuti saringan PPK di bagian atas';}
    isiSel('v53SpPkt',uniq(all.map(function(x){return (x.kode?x.kode+' · ':'')+x.paket;})),_SP53.paket);
    isiSel('v53SpLing',uniq(all.map(function(x){return x.lingkup;})),_SP53.lingkup);
    var akAll=[];all.forEach(function(x){(x.akunArr||[]).forEach(function(a){akAll.push(a);});});
    isiSel('v53SpAkun',uniq(akAll),_SP53.akun);
    el('v53SpUrut').value=_SP53.urut;el('v53SpDari').value=_SP53.dari;el('v53SpSampai').value=_SP53.sampai;el('v53SpCari').value=_SP53.cari;

    var totAll=all.reduce(function(a,x){return a+x.nil;},0);
    var lastFiltered=[];
    function draw(){
      var q=String(_SP53.cari||'').toLowerCase().trim();
      var L=all.filter(function(x){
        if(_SP53.ppk&&x.ppk!==_SP53.ppk)return false;
        if(_SP53.paket&&((x.kode?x.kode+' · ':'')+x.paket)!==_SP53.paket)return false;
        if(_SP53.lingkup&&x.lingkup!==_SP53.lingkup)return false;
        if(_SP53.akun&&x.akunArr.indexOf(_SP53.akun)<0)return false;
        if(_SP53.dari&&x.tgl&&x.tgl<_SP53.dari)return false;
        if(_SP53.sampai&&x.tgl&&x.tgl>_SP53.sampai)return false;
        if(q&&(x.no+' '+x.paket+' '+x.kode+' '+x.lingkup+' '+x.akun+' '+x.ppk+' '+x.ur).toLowerCase().indexOf(q)<0)return false;
        return true;
      });
      var u=_SP53.urut;
      L.sort(function(a,b){
        if(u==='tgl_asc')return (a.d-b.d)||a.no.localeCompare(b.no);
        if(u==='nil_desc')return (b.nil-a.nil)||(b.d-a.d);
        if(u==='nil_asc')return (a.nil-b.nil)||(b.d-a.d);
        if(u==='pkt_asc')return a.paket.localeCompare(b.paket)||(b.d-a.d);
        if(u==='ling_asc')return a.lingkup.localeCompare(b.lingkup)||(b.d-a.d);
        if(u==='no_asc')return a.no.localeCompare(b.no);
        return (b.d-a.d)||b.no.localeCompare(a.no);
      });
      lastFiltered=L;
      var totF=L.reduce(function(a,x){return a+x.nil;},0),pct=totAll?totF/totAll*100:0;
      el('v53SpRingkas').innerHTML='Menampilkan <b>'+L.length+'</b> dari '+all.length+' SP2D · Total nilai: <b style="color:#14274A">'+_fmtRp53(totF)+'</b> (<b>'+f2(totF/1e9,2)+' M</b> · '+f2(pct,1)+'% dari total SP2D)'+(function(){var J=L.filter(function(x){return x.jd;}),r=J.reduce(function(a,x){return a+x.nil;},0);return J.length?'<br>Sudah terbit '+_fmtRp53(totF-r)+' · <span class="chip c-warn">'+J.length+' SP2D terjadwal</span> '+_fmtRp53(r)+' (tanggalnya sesudah hari ini)':'';})();
      var lim=_SP53.semua?L.length:Math.min(L.length,100);
      var tb=el('v53SpTbl');
      if(!L.length){tb.innerHTML='<div class="note">Tidak ada SP2D yang cocok dengan filter.</div>';return;}
      tb.innerHTML='<div class="tbl"><table><tr><th>Tanggal</th><th>No. SP2D</th><th>PPK</th><th>Paket</th><th>Lingkup / Komponen</th><th>Akun</th><th class="r">Nilai (Rp)</th></tr>'+
        L.slice(0,lim).map(function(x){
          return '<tr><td style="white-space:nowrap"><b>'+esc(x.tgl||'–')+'</b>'+(x.jd?'<br>'+jdChip(x):'')+'</td><td style="white-space:nowrap;font-family:monospace;font-size:12px">'+esc(x.no)+'</td><td style="white-space:nowrap">'+esc(x.ppk)+'</td><td><b>'+esc(x.kode)+'</b> '+esc(x.paket)+(x.ur?'<br><span class="note">'+esc(x.ur)+'</span>':'')+'</td><td><span class="chip c-blue" style="font-size:12px">'+esc(x.kel)+'</span>'+(x.komp?'<br><span class="note">Komp: '+esc(x.komp)+'</span>':'')+'</td><td style="font-size:12px">'+esc(x.akun||'–')+'</td><td class="r" style="white-space:nowrap"><b>'+Math.round(x.nil).toLocaleString('id-ID')+'</b></td></tr>';
        }).join('')+'</table></div>'+
        (L.length>lim?'<div style="margin-top:8px;text-align:center"><button type="button" class="btn sm o" id="v53SpMore">Tampilkan semua '+L.length+' SP2D</button></div>':'');
      if(el('v53SpMore'))el('v53SpMore').onclick=function(){_SP53.semua=true;draw();};
    }
    el('v53SpPpk').onchange=function(){_SP53.ppk=this.value;_SP53.semua=false;draw();};
    el('v53SpPkt').onchange=function(){_SP53.paket=this.value;_SP53.semua=false;draw();};
    el('v53SpLing').onchange=function(){_SP53.lingkup=this.value;_SP53.semua=false;draw();};
    el('v53SpAkun').onchange=function(){_SP53.akun=this.value;_SP53.semua=false;draw();};
    el('v53SpUrut').onchange=function(){_SP53.urut=this.value;draw();};
    el('v53SpDari').onchange=function(){_SP53.dari=this.value;_SP53.semua=false;draw();};
    el('v53SpSampai').onchange=function(){_SP53.sampai=this.value;_SP53.semua=false;draw();};
    el('v53SpCari').oninput=function(){_SP53.cari=this.value;_SP53.semua=false;draw();};
    el('v53SpReset').onclick=function(){_SP53={pg:gP,ta:M.tahun,ppk:gP,paket:'',lingkup:'',akun:'',dari:'',sampai:'',cari:'',urut:'tgl_desc',semua:false};['v53SpPpk','v53SpPkt','v53SpLing','v53SpAkun','v53SpDari','v53SpSampai','v53SpCari'].forEach(function(id){if(el(id))el(id).value='';});if(gP)el('v53SpPpk').value=gP;el('v53SpUrut').value='tgl_desc';draw();};
    el('v53SpCepatAll').onclick=function(){_SP53.dari='';_SP53.sampai='';el('v53SpDari').value='';el('v53SpSampai').value='';draw();};
    el('v53SpCepat30').onclick=function(){var n=new Date(),d0=new Date(n.getTime()-30*864e5);var iso=ymdLokal;_SP53.dari=iso(d0);_SP53.sampai=iso(n);el('v53SpDari').value=_SP53.dari;el('v53SpSampai').value=_SP53.sampai;draw();};
    el('v53SpCepatDes').onclick=function(){var th=(M&&M.tahun)||new Date().getFullYear();_SP53.dari=th+'-12-01';_SP53.sampai=th+'-12-31';el('v53SpDari').value=_SP53.dari;el('v53SpSampai').value=_SP53.sampai;draw();};
    el('v53SpCsv').onclick=function(){
      var csv='Tanggal_SP2D,No_SP2D,PPK,Kode_Paket,Nama_Paket,Kelompok_Lingkup,Komponen,Akun,Nilai_Rp\n'+
        lastFiltered.map(function(x){return [x.tgl,x.no,x.ppk,x.kode,x.paket,x.kel,x.komp,x.akun,Math.round(x.nil)].map(function(v){return '"'+String(v||'').replace(/"/g,'""')+'"';}).join(',');}).join('\n');
      var bl=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'});var a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download='SASANDO_Detail_SP2D_'+((M&&M.tahun)||'')+'.csv';a.click();
    };
    draw();
  }
  /* #5: Ringkasan Delta Perubahan Otomatis Pasca-Kirim Bookmark */
  function _renderDeltaKiriman53(m,ringkasMode){
    var d=M&&M.deltaKiriman;if(!d||!(d.ringkas&&d.ringkas.length))return;
    var id=ringkasMode?'v53DeltaBeranda':'v53DeltaData',RK=d.ringkas.filter(function(x){return !/^SP2D terbit .*\(kini 0\)/.test(x);}).map(function(x){return x.replace(/(\d)\.(\d\d)(?=%| M)/g,'$1,$2');});   /* v7.00 butir 20, 32: juga untuk potret lama yang tersimpan */
    if(!RK.length)return;
    if(el(id))return;
    if(ringkasMode){
      if(!d.ubah||taTutup())return;
      var h='<div class="card" id="'+id+'" style="margin-bottom:10px;padding:9px 12px;border-left:4px solid #0EA5E9;background:#F0F9FF">'+
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;font-size:12.5px">'+
          '<span><b>🔄 Perubahan kiriman terakhir:</b> '+RK.slice(0,3).map(esc).join(' · ')+'</span>'+
          '<a class="chip c-blue" style="cursor:pointer" onclick="v60DeltaBuka()">Lihat detail ›</a>'+
        '</div></div>';
      m.insertAdjacentHTML('afterbegin',h);
      return;
    }
    var badge=d.ubah?(d.tidakBerubahTerakhir?'<span class="chip c-mut">Kiriman terakhir stabil (perubahan terakhir tercatat)</span>':'<span class="chip c-ok">✓ Ada perubahan baru</span>'):'<span class="chip c-mut">Stabil</span>';
    var h2='<div class="card" id="'+id+'" style="margin-bottom:12px;border-left:4px solid #0EA5E9">'+
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px">'+
        '<h3 style="margin:0">🔄 Apa yang Berubah di Kiriman Terakhir? (TA '+esc(String((M&&M.tahun)||''))+')</h3>'+badge+
      '</div>'+
      '<div class="note" style="margin:4px 0 6px">Waktu pembaruan: '+esc(d.waktu?tg(d.waktu):'–')+(d.lalu?' · dibanding '+esc(tg(d.lalu)):'')+'</div>'+
      '<ul style="margin:0 0 0 18px;padding:0;font-size:13px">'+RK.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul>'+
    '</div>';
    m.insertAdjacentHTML('afterbegin',h2);
  }
  /* #6a: Simulasi Target Serapan Akhir Tahun (What-If Tutup Buku 2026) di Keuangan */
  function _renderWhatIf53(m){
    if(el('v53WhatIfCard')||!M||M.faseTa==='persiapan'||!taSiaga()||new Date().getFullYear()!==+M.tahun)return;   /* v6.76 butir 5: 1 Okt – 31 Des TA yang dibuka; sesudahnya tidak ada lagi pencairan TA itu */
    var P=paketTerpilih();
    var paguTot=P.reduce(function(a,p){return a+(+p.pagu||0);},0);
    var realTot=P.reduce(function(a,p){return a+(+p.real||0);},0);
    if(!paguTot)return;
    var prior=P.filter(function(p){var sisa=(+p.pagu||0)-(+p.real||0);return sisa>1e7&&(_isIjd53(p)||((+p.fis||0)-(+p.keu||0)>=5));})
      .sort(function(a,b){return ((+b.pagu-+b.real)-(+a.pagu-+a.real));}).slice(0,12);
    if(!prior.length)return;
    var h='<div class="card" id="v53WhatIfCard" style="margin-top:12px;border-left:4px solid #16A34A">'+
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">'+
        '<h3 style="margin:0">🧮 Simulasi Target Serapan Akhir Tahun (What-If Tutup Buku '+M.tahun+')</h3>'+
        '<button type="button" class="btn sm acc" id="v53WiSalin">📋 Salin Skenario Serapan</button>'+
      '</div>'+
      '<div class="note" style="margin:4px 0 8px">Centang paket IJD / gap Fisik–Keu yang diproyeksikan cair SPM/SP2D sebelum 31 Des '+M.tahun+' untuk melihat proyeksi serapan akhir tahun:</div>'+
      '<div id="v53WiOut" style="background:#F0FDF4;border:1px solid #BBF7D0;border-radius:8px;padding:8px 10px;margin-bottom:8px;font-size:13px"></div>'+
      '<div class="tbl"><table><tr><th style="width:28px">✓</th><th>Paket</th><th>PPK</th><th class="r">Fisik %</th><th class="r">Keu %</th><th class="r">Sisa Pagu (M)</th></tr>'+
        prior.map(function(p,i){
          var sisa=Math.max(0,(+p.pagu||0)-(+p.real||0));
          return '<tr><td><input type="checkbox" class="v53WiChk" data-i="'+i+'" data-s="'+sisa+'" checked></td><td><b>'+esc(p.kode)+'</b> '+esc(p.nama)+(_isIjd53(p)?' <span class="chip c-warn" style="font-size:12px">IJD</span>':'')+'</td><td style="white-space:nowrap">'+esc(p.ppk)+'</td><td class="r">'+f2(p.fis,1)+'</td><td class="r">'+f2(p.keu,1)+'</td><td class="r"><b>'+f2(sisa/1e9,2)+'</b></td></tr>';
        }).join('')+'</table></div></div>';
    m.insertAdjacentHTML('beforeend',h);
    var lastTxt='';
    function hitung(){
      var tambah=0,nSel=0,nmSel=[];
      [].slice.call(m.querySelectorAll('.v53WiChk')).forEach(function(cb){
        if(cb.checked){tambah+=+cb.dataset.s||0;nSel++;var p=prior[+cb.dataset.i];if(p)nmSel.push(p.kode);}
      });
      var kiniPct=realTot/paguTot*100,proyReal=realTot+tambah,proyPct=proyReal/paguTot*100,sisaAkhir=Math.max(0,paguTot-proyReal);
      el('v53WiOut').innerHTML='Posisi saat ini: <b>'+f2(kiniPct,2)+'%</b> ('+f2(realTot/1e9,2)+' M) → Proyeksi bila <b>'+nSel+' paket</b> cair (+'+f2(tambah/1e9,2)+' M): <b style="color:#15803D;font-size:15px">'+f2(proyPct,2)+'%</b> ('+f2(proyReal/1e9,2)+' M · sisa '+f2(sisaAkhir/1e9,2)+' M)';
      lastTxt='*Simulasi Serapan Tutup Buku TA '+M.tahun+' ('+(PPK==='Semua PPK'?'Satker PJN II NTT':ppkPendek(PPK))+')*\n• Posisi kini: '+f2(kiniPct,2)+'% (Rp '+f2(realTot/1e9,2)+' M / Rp '+f2(paguTot/1e9,2)+' M)\n• Skenario pencairan '+nSel+' paket prioritas ('+nmSel.join(', ')+'): +Rp '+f2(tambah/1e9,2)+' M\n• Proyeksi akhir tahun: *'+f2(proyPct,2)+'%* (sisa Rp '+f2(sisaAkhir/1e9,2)+' M)';
    }
    [].slice.call(m.querySelectorAll('.v53WiChk')).forEach(function(cb){cb.onchange=hitung;});
    el('v53WiSalin').onclick=function(){_salin53(lastTxt,'✓ Skenario serapan akhir tahun disalin.');};
    hitung();
  }
  /* #6b: kontrak yang masanya habis ≤ 30 hari (v7.00 butir 31: menggantikan kartu v47PhoPanel yang tidak pernah tampil) */
  function _renderPhoChecklist53(m){
    if(el('v53PhoCard')||!M||M.faseTa==='persiapan'||taTutup())return;   /* v6.76 butir 2: TA berjalan (s.d. 15 Jan), bukan tahun tetap */
    var now=new Date(new Date().setHours(0,0,0,0)),pBy={};(M.paket||[]).forEach(function(p){pBy[p.kode]=p;});
    var rows=(M.kontrak||[]).filter(function(k){
      var p=pBy[k.kode];if(!p||p.lain||!inPPK(p.ppk))return false;   /* v6.76 butir 2: 'Semua PPK' dulu tidak pernah cocok */
      if(!k.selesai||!(k.nilai>0))return false;
      var dt=new Date(String(k.selesai).slice(0,10)+'T00:00:00');if(isNaN(dt))return false;
      var sisa=Math.ceil((dt-now)/864e5);
      return sisa<=30&&sisa>=-30;
    }).map(function(k){
      var p=pBy[k.kode]||{},dt=new Date(String(k.selesai).slice(0,10)+'T00:00:00'),sisa=Math.ceil((dt-now)/864e5);
      return {kode:k.kode,nama:p.nama||k.nama||'',ppk:p.ppk||'',selesai:String(k.selesai).slice(0,10),sisa:sisa,fis:+p.fis||0,keu:+p.keu||0,dokPct:null};
    }).sort(function(a,b){return a.sisa-b.sisa;});
    if(!rows.length)return;
    var h='<div class="card" id="v53PhoCard" style="margin-bottom:12px;border-left:4px solid #D97706">'+
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">'+
        '<h3 style="margin:0">Kontrak berakhir ≤ 30 hari dan kesiapan PHO ('+rows.length+' kontrak)</h3>'+
        '<button type="button" class="btn sm acc" id="v53PhoSalin">📋 Salin Checklist PHO</button>'+
      '</div>'+
      '<div class="tbl" style="margin-top:8px"><table><tr><th>Paket</th><th>PPK</th><th>Akhir Kontrak</th><th class="r">Fisik %</th><th class="r">Keu %</th><th class="r">Dok KIBIMA</th><th>Status Siaga</th></tr>'+
        rows.map(function(r){
          var st=r.fis>=99.995?'<span class="chip c-ok">Selesai fisik · Siap PHO</span>':r.sisa<0?'<span class="chip c-bad">Lewat '+Math.abs(r.sisa)+' hr</span>':'<span class="chip c-warn">H-'+r.sisa+' hr</span>';
          return '<tr><td><b>'+esc(r.kode)+'</b> '+esc(r.nama)+'</td><td style="white-space:nowrap">'+esc(ppkPendek(r.ppk))+'</td><td style="white-space:nowrap">'+tg(r.selesai)+'</td><td class="r">'+f2(r.fis,1)+'</td><td class="r">'+f2(r.keu,1)+'</td><td class="r" data-pho="'+esc(r.kode)+'">…</td><td>'+st+'</td></tr>';
        }).join('')+'</table></div></div>';
    m.insertAdjacentHTML('afterbegin',h);
    el('v53PhoSalin').onclick=function(){
      var txt='*Kesiapan PHO, kontrak berakhir ≤ 30 hari · TA '+M.tahun+' · '+(PPK==='Semua PPK'?'Satker':ppkPendek(PPK))+'*\n'+rows.map(function(r,i){return (i+1)+'. '+r.kode+' ('+ppkPendek(r.ppk)+') · Akhir '+tg(r.selesai)+' · Fisik '+f2(r.fis,1)+'% · Keu '+f2(r.keu,1)+'%'+(r.dokPct!=null?' · Dok KIBIMA '+f2(r.dokPct,0)+'%':'');}).join('\n');
      _salin53(txt,'✓ Checklist PHO disalin.');
    };
    /* v6.76 butir 2: kelengkapan dokumen dari kartu kendali KIBIMA (dulu membaca ekstra.kbmDok yang tidak ada → selalu "–") */
    x1KbdMuat(function(){var D={};((KBD&&KBD.paket)||[]).forEach(function(o){if(o.kode&&o.totEf)D[o.kode]=o.adaEf/o.totEf*100;});
      rows.forEach(function(r){r.dokPct=D[r.kode]!=null?D[r.kode]:null;var c=m.querySelector('[data-pho="'+r.kode+'"]');if(c)c.innerHTML=r.dokPct==null?'–':'<b class="'+(r.dokPct<80?'neg':'pos')+'">'+f2(r.dokPct,0)+'%</b>';});});
  }
  /* #7: Pantauan Target Kontrak Awal Januari & Filter Bottleneck TA 2027 */
  function _renderTa27Bot53(m){
    if(el('v53Bot27Card')||!M||!taBaru()||+M.tahun<2027)return;   /* v6.76 butir 5: TA persiapan s.d. batas awal tahun */
    var sp=(M.ekstra&&M.ekstra.sipbj)||{},dft=(sp.daftar||[]);
    var RS=sipbjRingkas(),P=RS.K,belum=RS.bel;
    if(!P.length)return;
    var pers=P.filter(function(p){return p.sipbj&&!p.sipbj.tidak&&p.sipbj.pb3;});
    var h='<div class="card" id="v53Bot27Card" style="margin-bottom:12px;border-left:4px solid #7C3AED">'+
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">'+
        '<h3 style="margin:0">🚀 Pantauan Target Kontrak Awal Januari &amp; Bottleneck TA '+M.tahun+'</h3>'+
        '<button type="button" class="btn sm acc" id="v53Bot27Salin">📋 Salin Ringkasan Bottleneck '+M.tahun+'</button>'+
      '</div>'+
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:8px 0">'+
        '<span class="chip c-blue">Paket kontraktual iEmon: <b>'+P.length+'</b></span>'+
        '<span class="chip c-ok">Terdaftar SIPBJ: <b>'+RS.reg.length+'</b></span>'+
        '<span class="chip '+(belum.length?'c-bad':'c-ok')+'">Belum Terdaftar SIPBJ: <b>'+belum.length+'</b></span>'+
        '<span class="chip c-warn">Tertahan RPP/Persiapan: <b>'+pers.length+'</b></span>'+
      '</div>'+
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">'+
        '<button type="button" class="btn sm on" id="v53B27All">Semua ('+P.length+')</button>'+
        '<button type="button" class="btn sm o" id="v53B27Bel">Belum Terdaftar ('+belum.length+')</button>'+
        '<button type="button" class="btn sm o" id="v53B27Per">Tertahan Persiapan ('+pers.length+')</button>'+
      '</div><div id="v53B27Tbl"></div>'+sipbjLainHtml(RS)+'</div>';
    m.insertAdjacentHTML('afterbegin',h);
    function drawB(mode){
      [['v53B27All','all'],['v53B27Bel','bel'],['v53B27Per','per']].forEach(function(x){var b=el(x[0]);if(b){b.classList.toggle('on',x[1]===mode);b.classList.toggle('o',x[1]!==mode);}});
      var L=mode==='bel'?belum:mode==='per'?pers:P;
      el('v53B27Tbl').innerHTML=L.length?'<div class="tbl"><table><tr><th>Paket TA '+M.tahun+'</th><th>PPK</th><th class="r">Pagu (M)</th><th>Status SIPBJ &amp; Target Kontrak Jan</th></tr>'+
        L.slice(0,30).map(function(p){
          var st=!p.sipbj||p.sipbj.tidak?'<span class="chip c-bad">Belum terdaftar SIPBJ</span>':p.sipbj.pb3?'<span class="chip c-warn">'+esc(p.sipbj.pb3)+'</span>':'<span class="chip c-ok">✓ Siap / Proses pemilihan</span>';
          return '<tr><td><b>'+esc(p.kode)+'</b> '+esc(p.nama)+'</td><td style="white-space:nowrap">'+esc(p.ppk)+'</td><td class="r">'+f2(atPaguKon_(p)/1e9,2)+'</td><td>'+st+'</td></tr>';
        }).join('')+'</table></div>':'<div class="note">Tidak ada paket pada kategori ini.</div>';
    }
    el('v53B27All').onclick=function(){drawB('all');};
    el('v53B27Bel').onclick=function(){drawB('bel');};
    el('v53B27Per').onclick=function(){drawB('per');};
    el('v53Bot27Salin').onclick=function(){
      var txt='*Pantauan Bottleneck & Target Kontrak Awal Januari TA '+M.tahun+'*\n• Paket kontraktual iEmon '+M.tahun+': '+P.length+'\n• Belum terdaftar SIPBJ ('+belum.length+'): '+(belum.map(function(p){return p.kode+' ('+p.ppk+')';}).join(', ')||'nihil')+'\n• Tertahan RPP/Persiapan ('+pers.length+'): '+(pers.map(function(p){return p.kode+' ('+p.ppk+')';}).join(', ')||'nihil');
      _salin53(txt,'✓ Ringkasan Bottleneck TA '+M.tahun+' disalin.');
    };
    drawB('all');
  }
  /* #8: Diagnostik Versi Bookmark & Kesehatan Cache Perangkat di Data > Perbarui */
  function _renderDiag53(m){
    if(el('v53DiagCard'))return;
    var vWeb=(typeof VERSI_WEB!=='undefined'&&VERSI_WEB)||'6.53';
    var vSrv=(M&&M.versiServer)||'–',vDat=(M&&M.versi)||'–',taAkt=String((M&&M.tahun)||'');
    var lsKeys=0,lsBytes=0;try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(/sasando|sas_|emon/i.test(k)){lsKeys++;lsBytes+=(localStorage.getItem(k)||'').length;}}}catch(e){sasCatch('08:3410',e);}
    var h='<div class="card" id="v53DiagCard" style="margin-top:12px;border-left:4px solid #14274A">'+
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">'+
        '<h3 style="margin:0">🩺 Diagnostik Versi Bookmark &amp; Kesehatan Cache Perangkat</h3>'+
        '<button type="button" class="btn sm o" id="v53ResetCacheTa">⟳ Segarkan Cache TA '+esc(taAkt)+'</button>'+
      '</div>'+
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;margin-top:8px;font-size:12.5px">'+
        '<div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:8px 10px"><div class="note">Sinkronisasi Versi</div><b>Web v'+esc(vWeb)+' · Server v'+esc(vSrv)+' · Data v'+esc(vDat)+'</b></div>'+
        '<div style="background:#FFFBEB;border:1px solid #FDE68A;border-radius:8px;padding:8px 10px"><div class="note">Bookmark Kirim ke SASANDO</div><b>Wajib pasang ulang 1× di v6.55</b> <span class="note">(whitelist akun admin iEmon)</span></div>'+
        '<div style="background:#F0FDF4;border:1px solid #BBF7D0;border-radius:8px;padding:8px 10px"><div class="note">Cache Lokal Perangkat</div><b>'+lsKeys+' kunci · ~'+Math.round(lsBytes/1024)+' KB</b></div>'+
      '</div></div>';
    m.insertAdjacentHTML('beforeend',h);
    el('v53ResetCacheTa').onclick=function(){
      try{
        ['sasando_dipa_snap_v2_'+taAkt,'sasando_off_snap_'+taAkt].forEach(function(k){localStorage.removeItem(k);});
        if(typeof _V47_TA_MEM!=='undefined')delete _V47_TA_MEM[taAkt];
        if(typeof xgCacheDel==='function')xgCacheDel('model_'+taAkt);
      }catch(e){sasCatch('08:3427',e);}
      toast('✓ Cache lokal TA '+taAkt+' dibersihkan. Memuat data segar…',2500);
      if(typeof load==='function')load();
    };
  }
  function v53ApplyView(){
    try{
      if(!M)return;
      var m=el('main');if(!m)return;
      if(VIEW==='data'){_renderDeltaKiriman53(m,false);_renderDiag53(m);}
      if(VIEW==='keuangan'){_renderSp2dDetail53(m);_renderWhatIf53(m);}
      if(VIEW==='kontrak'){_renderPhoChecklist53(m);_renderTa27Bot53(m);}
      if(VIEW==='pengadaan')_renderTa27Bot53(m);
    }catch(e){sasCatch('08:3442',e);}
  }
  window.v53ApplyView=v53ApplyView;
})();
/* v6.55: SP2D per bulan dan akun, aset per ruas */
(function(){
  /* ---------- 3. PENGAYAAN DETAIL SP2D (GRAFIK TREN & REKAP AKUN BELANJA) ---------- */
  function _renderSp2dPlus55(m){
    if(el('v55Sp2dPlus')||!M)return;
    /* v6.56: sumber = p.daftarSp2d (dibentuk Model.gs), bukan M.spm/M.sp2d yang tidak ada */
    var byBln={}, byAkun={}, byPpk={}, tot=0, nSp=0;
    paketTerpilih().forEach(function(p){
      (p.daftarSp2d||[]).forEach(function(r){
        var v=+r.nil||0;if(!v)return;
        nSp++;tot+=v;
        var tg=String(r.tgl||'').slice(0,7)||'Lain';
        byBln[tg]=(byBln[tg]||0)+v;
        (r.akun||[]).forEach(function(a){var ak=String(a[0]||'Lainnya').slice(0,6);byAkun[ak]=(byAkun[ak]||0)+(+a[1]||0);});
        var pk=ppkPendek(p.ppk||'Satker');
        byPpk[pk]=(byPpk[pk]||0)+v;
      });
    });
    if(!tot)return;
    var blns=Object.keys(byBln).sort().slice(-8);
    var mxB=Math.max.apply(null,blns.map(function(b){return byBln[b];}))||1;
    var akList=Object.keys(byAkun).sort(function(a,b){return byAkun[b]-byAkun[a];}).slice(0,8);
    var pkList=Object.keys(byPpk).sort(function(a,b){return urutPPK(a)-urutPPK(b);});
    var h='<div class="card" id="v55Sp2dPlus" style="margin-top:12px;border-left:4px solid #2E75B6">'+
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">'+
        '<h3 style="margin:0">📈 Tren Pencairan SP2D &amp; Rekap Akun Belanja</h3>'+
        '<button type="button" class="btn sm acc" id="v55CopySp2d">📋 Salin Rekap SP2D</button>'+
      '</div>'+
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;margin-top:10px">'+
        '<div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:10px">'+
          '<div style="font-size:12px;font-weight:700;color:#14274A;margin-bottom:8px">Tren Pencairan Bulanan (8 Bulan Terakhir)</div>'+
          '<div style="height:190px"><canvas id="v55Sp"></canvas></div></div>'+
        '<div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:10px">'+
          '<div style="font-size:12px;font-weight:700;color:#14274A;margin-bottom:6px">Rekap per Akun Belanja (Top 8)</div>'+
          '<div class="tbl"><table><tr><th>Akun</th><th class="r">Nilai (Rp M)</th><th class="r">Porsi</th></tr>'+
            akList.map(function(ak){return '<tr><td><code>'+esc(ak)+'</code></td><td class="r">'+f2(byAkun[ak]/1e9,2)+'</td><td class="r">'+f2(byAkun[ak]/tot*100,1)+'%</td></tr>';}).join('')+
          '</table></div></div>'+
      '</div></div>';
    var tgt=el('v53Sp2dCard')||m;
    if(tgt===m)m.insertAdjacentHTML('beforeend',h);else tgt.insertAdjacentHTML('afterend',h);
    chart('v55Sp',{type:'bar',data:{labels:blns.map(function(b){var q=b.split('-');return q[1]?BLN[+q[1]-1]:b;}),datasets:[{label:'SP2D (miliar)',data:blns.map(function(b){return byBln[b]/1e9;}),backgroundColor:'#2E75B6'}]},options:{maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true}}}});
    if(el('v55CopySp2d'))el('v55CopySp2d').onclick=function(){
      var txt='*Rekap Realisasi SP2D TA '+M.tahun+' (Total Rp '+f2(tot/1e9,2)+' M)*\n'+
        'Per PPK:\n'+pkList.map(function(pk){return '• '+pk+': Rp '+f2(byPpk[pk]/1e9,2)+' M';}).join('\n')+'\n'+
        'Top Akun Belanja:\n'+akList.slice(0,5).map(function(ak){return '• '+ak+': Rp '+f2(byAkun[ak]/1e9,2)+' M ('+f2(byAkun[ak]/tot*100,1)+'%)';}).join('\n');
      _salin55(txt,'✓ Rekap SP2D per PPK & Akun Belanja disalin.');
    };
  }
  /* ---------- 4. SANDINGAN TERPADU ASET PER RUAS & DELTA IRI S2 vs S1 ---------- */
  var _v55Muat=0;
  function _renderAsetDanDeltaIri55(m){
    /* v6.56: data nyata = KON (kondisi IRI, via statJalan), PETA.jbt, PETA.lsr, pskTitik(); sebelumnya membaca KND/JBT/LSR yang tidak pernah ada */
    if(typeof KON==='undefined'||!KON||typeof PETA==='undefined'||!PETA){
      if(!_v55Muat&&typeof muatKP==='function'){_v55Muat=1;try{muatKP(function(){_v55Muat=0;if(VIEW==='kemantapan'){var mm=el('main');if(mm)setTimeout(function(){_renderAsetDanDeltaIri55(mm);},300);}});}catch(e){_v55Muat=0;}}
      return;
    }
    if(KON.kosong)return;
    if(typeof PSK==='undefined'||!PSK){if(!_v55Muat){_v55Muat=1;muatPosko(function(){_v55Muat=0;if(VIEW==='kemantapan'&&PSK)_renderAsetDanDeltaIri55(el('main'));});}if(typeof PSK==='undefined'||!PSK)return;}   /* v7.00 butir 29: titik rawan Posko dimuat dulu, supaya tidak tertulis "0 dari 0 titik" */
    var pers=(typeof periodeList_==='function')?periodeList_():[];
    var pNow=pers[pers.length-1]||'';
    if(!pNow)return;
    var cak=(typeof cakAwal==='function')?cakAwal():'w2';
    var S0=statJalan(pNow,cak);
    var pPrev=S0.prev||'';
    var jbtAll=PETA.jbt||[],lsrAll=PETA.lsr||[];
    var pskT=(typeof PSK!=='undefined'&&PSK&&typeof pskTitik==='function')?pskTitik():[];
    var nm=function(x){return String(x||'').toLowerCase().replace(/[^a-z0-9]/g,'');};
    var rows=[];
    (S0.ruas||[]).forEach(function(o){
      var id=String(o.id);
      var jR=jbtAll.filter(function(j){return String(j.r)===id&&!j.box;});
      var jKos=jR.filter(function(j){return !j.ins;}).length,jRus=jR.filter(function(j){return j.k!=null&&j.k>=3;}).length;
      var lR=lsrAll.filter(function(l){return String(l.rid||'')===id||(!l.rid&&l.ruas&&o.nama&&nm(l.ruas).indexOf(nm(o.nama))>=0);});
      var lKos=lR.filter(function(l){return !l.st||l.st==='kosong';}).length,lBlm=lR.filter(function(l){return l.st==='belum';}).length;
      var pRl=pskT.filter(function(t){return t.jenis!=='lubang'&&(String(t.rid||'')===id||(!t.rid&&t.ruas&&o.nama&&nm(t.ruas).length>3&&nm(o.nama).indexOf(nm(t.ruas))>=0));});var pR=pRl.length;   /* v6.57: cocokkan rid, lalu nama ruas; hanya titik rawan (lubang dihitung terpisah) */
      var delta=(o.pmP!==null&&o.pmP!==undefined)?(o.pm-o.pmP):0;
      var skorPrio=Math.round((100-o.pm)*1.5+jRus*3+lBlm*4+pR*2+(delta<0?Math.abs(delta)*2:0));
      rows.push({id:id,nama:o.nama||('Ruas '+id),ppk:ppkPendek(o.ppk||'–'),km:o.km,pct:o.pm,prevPct:(o.pmP===null||o.pmP===undefined)?null:o.pmP,delta:delta,jN:jR.length,jKos:jKos,jRus:jRus,lN:lR.length,lKos:lKos,lBlm:lBlm,pR:pR,prio:skorPrio});
    });
    if(!rows.length)return;

    /* 4a: Sandingan Terpadu Aset per Ruas */
    if(!el('v55AsetRuas')){
      var topA=rows.slice().sort(function(a,b){return b.prio-a.prio;});
      var hA='<div class="card" id="v55AsetRuas" style="margin-top:12px;border-left:4px solid #16A34A">'+
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">'+
          '<div><h3 style="margin:0">🛣 Sandingan Terpadu Aset per Ruas (IRI · BMS · Longsoran · Posko)</h3>'+
          '<div class="note">Urut skor prioritas: jalan tidak mantap, jembatan rusak (kondisi 3–5), longsoran belum ditangani, titik rawan, dan penurunan IRI. Data yang belum diisi ditandai kuning dan tidak menaikkan skor.</div></div>'+
          '<div style="display:flex;gap:6px;flex-wrap:wrap">'+
            '<button type="button" class="btn sm o" onclick="go(\'jembatan\')">⌒ Jembatan</button>'+
            '<button type="button" class="btn sm o" onclick="go(\'longsor\')">⛰ Longsoran</button>'+
            '<button type="button" class="btn sm o" onclick="go(\'posko\')">🏠 Posko</button>'+
            '<button type="button" class="btn sm acc" id="v55CsvAset">⬇ Ekspor CSV</button>'+
          '</div></div>'+
        '<div class="tbl" style="margin-top:8px"><table><tr><th>Ruas</th><th>PPK</th><th class="r">Mantap ('+esc(pNow)+')</th><th class="r">Jembatan (rusak)</th><th class="r">Longsoran (belum ditangani)</th><th class="r">Titik rawan</th><th class="r">Data belum diisi</th><th class="r">Skor</th></tr>'+
          topA.slice(0,25).map(function(x){
            var wP=x.pct<85?'#DC2626':x.pct<92?'#D97706':'#16A34A';
            return '<tr><td><b>'+esc(x.id)+'</b> · '+esc(trunc(x.nama,32))+'</td><td>'+esc(x.ppk)+'</td>'+
              '<td class="r" style="font-weight:700;color:'+wP+'">'+f2(x.pct,1)+'%</td>'+
              '<td class="r">'+x.jN+(x.jRus?' <span style="color:#DC2626">('+x.jRus+')</span>':'')+'</td>'+
              '<td class="r">'+x.lN+(x.lBlm?' <span style="color:#DC2626">('+x.lBlm+')</span>':'')+'</td>'+
              '<td class="r">'+x.pR+'</td><td class="r">'+(x.jKos||x.lKos?'<span style="color:#B45309">'+[x.jKos?x.jKos+' inspeksi jembatan':'',x.lKos?x.lKos+' status longsoran':''].filter(String).join(', ')+'</span>':'–')+'</td>'+
              '<td class="r"><b>'+x.prio+'</b></td></tr>';
          }).join('')+
        '</table></div>'+(function(){var tot=pskL().map(function(p){return pskHitung(p,pskT);}).reduce(function(a,h){return a+PSK_RW.reduce(function(b,j){return b+h.rawan[j].n;},0);},0),pet=rows.reduce(function(q,x){return q+x.pR;},0);return '<div class="note" style="margin-top:6px">Posko/Rawan = titik rawan posko yang terhubung ke ruas: <b>'+pet+'</b> dari <b>'+tot+'</b> titik'+(tot>pet?' ('+(tot-pet)+' belum terhubung ke ruas karena belum berkoordinat; lengkapi di menu Posko)':'')+'.</div>';})()+'</div>';
      m.insertAdjacentHTML('beforeend',hA);
      if(el('v55CsvAset'))el('v55CsvAset').onclick=function(){
        var csv=['No_Ruas,Nama_Ruas,PPK,Panjang_KM,Mantap_Pct,Jembatan,Jembatan_Rusak,BMS_Kosong,Longsoran,Longsor_Belum_Ditangani,Longsor_Belum_Isi,Titik_Posko,Skor_Prioritas']
          .concat(topA.map(function(x){return [x.id,'"'+x.nama.replace(/"/g,'""')+'"',x.ppk,x.km.toFixed(2),x.pct.toFixed(2),x.jN,x.jRus,x.jKos,x.lN,x.lBlm,x.lKos,x.pR,x.prio].join(',');})).join('\r\n');
        unduh('SASANDO_Sandingan_Aset_Ruas_'+(M&&M.tahun||'2026')+'.csv',csv);
        toast('✓ CSV Sandingan Aset per Ruas diekspor ('+topA.length+' ruas)',2600);
      };
    }

    /* 4b: Delta Otomatis IRI Semester Terbaru vs Sebelumnya (Kesiapan 2026 S2) */
    if(!el('v55IriDelta')&&pPrev){
      var naik=rows.filter(function(x){return x.prevPct!==null&&x.delta>0.05;}).length;
      var turun=rows.filter(function(x){return x.prevPct!==null&&x.delta<-0.05;}).sort(function(a,b){return a.delta-b.delta;});
      var tetap=rows.length-naik-turun.length;
      var hD='<div class="card" id="v55IriDelta" style="margin-top:12px">'+
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">'+
          '<div><h3 style="margin:0">📊 Delta Kemantapan IRI ('+esc(pNow)+' vs '+esc(pPrev)+')</h3>'+
          '<div class="note">Dua periode survei terakhir yang tersedia di SASANDO · Membaik: <b style="color:#15803D">'+naik+'</b> · Tetap: <b>'+tetap+'</b> · Menurun: <b style="color:#DC2626">'+turun.length+'</b></div></div>'+
          '<button type="button" class="btn sm acc" id="v55CsvDelta">⬇ Ekspor CSV Delta IRI</button>'+
        '</div>'+
        (turun.length?'<div class="tbl" style="margin-top:8px"><table><tr><th>Ruas Prioritas Penurunan</th><th>PPK</th><th class="r">'+esc(pPrev)+'</th><th class="r">'+esc(pNow)+'</th><th class="r">Delta</th></tr>'+
          turun.slice(0,15).map(function(x){
            return '<tr><td><b>'+esc(x.id)+'</b> · '+esc(trunc(x.nama,34))+'</td><td>'+esc(x.ppk)+'</td><td class="r">'+f2(x.prevPct,1)+'%</td><td class="r">'+f2(x.pct,1)+'%</td><td class="r" style="color:#DC2626;font-weight:700">'+f2(x.delta,1)+'%</td></tr>';
          }).join('')+'</table></div>':'<div class="msg inf" style="margin-top:8px">Tidak ada ruas yang mengalami penurunan kemantapan pada perbandingan '+esc(pNow)+' vs '+esc(pPrev)+'.</div>')+
      '</div>';
      m.insertAdjacentHTML('beforeend',hD);
      if(el('v55CsvDelta'))el('v55CsvDelta').onclick=function(){
        var csv=['No_Ruas,Nama_Ruas,PPK,Periode_Lalu,Mantap_Lalu,Periode_Kini,Mantap_Kini,Delta_Pct,Status']
          .concat(rows.map(function(x){
            var st=x.delta>0.05?'Membaik':x.delta<-0.05?'Menurun':'Tetap';
            return [x.id,'"'+x.nama.replace(/"/g,'""')+'"',x.ppk,pPrev,(x.prevPct!==null?x.prevPct.toFixed(2):''),pNow,x.pct.toFixed(2),x.delta.toFixed(2),st].join(',');
          })).join('\r\n');
        unduh('SASANDO_Delta_IRI_'+pNow.replace(/\s+/g,'_')+'.csv',csv);
        toast('✓ CSV Delta IRI diekspor ('+rows.length+' ruas)',2600);
      };
    }
  }
  window.v55ApplyExt=function(){
    try{
      if(!M)return;
      var m=el('main');if(!m)return;
      if(VIEW==='keuangan')_renderSp2dPlus55(m);
      if(VIEW==='kemantapan')_renderAsetDanDeltaIri55(m);
    }catch(e){sasCatch('v55ApplyExt',e);}
  };
})();
/* ===== SASANDO v6.51: Lazy-load modul berat Laporan PDF Tutup Buku 2026 & Kesiapan 2027 + Ekspor CSV Terarah =====
   Dimuat on-demand melalui muatExt() (bagian dari bundel -ext.js) agar bundel inti awal tetap ramping. */
(function(){
  function _csvEsc(v){
    var s=String(v==null?'':v).replace(/\r?\n/g,' ');
    return /[",;]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;
  }
  function _unduhCsv(nama,rows){
    var bom='\uFEFF';
    var isi=bom+rows.map(function(r){return r.map(_csvEsc).join(',');}).join('\r\n');
    var b=new Blob([isi],{type:'text/csv;charset=utf-8;'});
    if(typeof unduhBlob==='function'){unduhBlob(b,nama);return;}
    var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=nama;
    document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},1000);
  }

  /* #7: Cetak PDF 1-Klik "Ringkasan Tutup Buku 2026 & Kesiapan 2027" (jsPDF + autoTable A4 Landscape) */
  window.v51CetakPdfTutupBukuExt=function(){
    if(!M){toast('Data belum siap.',2500);return;}
    var th=String(M.tahun),siap=taBaru(),thS=siap?th:String(+th+1),nmP=siap?'Kesiapan TA '+th:'Tutup Buku '+th+' & Kesiapan '+thS;   /* v7.10 butir 7: tahun mengikuti TA yang dibuka */
    toast('⏳ Menyiapkan PDF Ringkasan '+nmP+'…',2500);
    var muat=function(cb){
      if(window.jspdf&&window.jspdf.jsPDF){cb();return;}
      if(typeof muatSkrip==='function'){
        muatSkrip('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',function(){
          muatSkrip('https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js',cb);
        });
      }else{toast('Library PDF tidak tersedia (offline).',3000);}
    };
    muat(function(){
      try{
        var jsPDF=window.jspdf&&window.jspdf.jsPDF;
        if(!jsPDF){toast('Gagal memuat jsPDF.',3000);return;}
        var doc=new jsPDF({orientation:'landscape',unit:'mm',format:'a4'});
        var pkts=(M.paket||[]).filter(function(p){return inPPK(p.ppk);});
        var nowStr=new Date().toLocaleString('id-ID',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
        var batasMs=new Date(th+'-12-31T23:59:59+08:00').getTime();
        var sisaHari=Math.max(0,selisihHari(th+'-12-31'));   /* v6.56 */

        /* Header Navy */
        doc.setFillColor(20,39,74);doc.rect(0,0,297,22,'F');
        doc.setTextColor(255,255,255);doc.setFontSize(14);doc.setFont(undefined,'bold');
        doc.text('SASANDO — RINGKASAN '+(siap?'KESIAPAN TA '+th:'SIAGA TUTUP BUKU TA '+th+' & KESIAPAN TA '+thS),14,10);
        doc.setFontSize(9);doc.setFont(undefined,'normal');
        doc.text((M.satkerNama||'Satker PJN Wilayah II Provinsi NTT')+' · Dicetak: '+nowStr+' WITA · Filter: '+(PPK||'Semua PPK'),14,17);

        /* Hitung agregat */
        var totPg=0,totRl=0,totFisW=0,byPpk={},ijdPg=0,ijdRl=0,ijdN=0,pho14=0,gapTop=[];
        var nowMs=Date.now();
        pkts.forEach(function(p){
          var pg=+p.pagu||0,rl=+p.real||(pg*(+p.keu||0)/100);
          totPg+=pg;totRl+=rl;totFisW+=(+p.fis||0)*pg;
          var pk=ppkPendek(p.ppk||'Lainnya');
          var g=byPpk[pk]||(byPpk[pk]={ppk:pk,n:0,pagu:0,real:0,fisW:0});
          g.n++;g.pagu+=pg;g.real+=rl;g.fisW+=(+p.fis||0)*pg;
          if(p.ijd||/\bIJD\b|Inpres\s+Jalan/i.test((p.kel||'')+' '+(p.jenis||'')+' '+(p.nama||''))||/\.7996\./.test(String(p.kode||''))||String(p.kdgiat||'')==='7996'){ijdN++;ijdPg+=pg;ijdRl+=rl;}
          var gap=(+p.fis||0)-(+p.keu||0);
          if(gap>=8&&pg>0)gapTop.push({p:p,gap:gap,sisa:Math.max(0,pg-rl)});
        });
        /* v6.52: Siaga PHO <= 14 hari dari M.kontrak (k.selesai), kecualikan fisik >= 99,995% */
        var _pMapPdf={};(M.paket||[]).forEach(function(q){if(q.kode)_pMapPdf[q.kode]=q;});
        (M.kontrak||[]).forEach(function(k){
          if(!k||!k.selesai||!inPPK(k.ppk))return;
          var q=_pMapPdf[k.kode];
          if(q&&q.fis>=99.995)return;
          var dP=new Date(String(k.selesai).slice(0,10)+'T00:00:00').getTime();
          if(!isNaN(dP)){var h=Math.ceil((dP-nowMs)/86400000);if(h>=-30&&h<=14)pho14++;}
        });
        var sisaTot=Math.max(0,totPg-totRl),lelTot=Math.min(sisaTot,gLelang(pkts)),bisaTot=Math.max(0,sisaTot-lelTot),laju=sasLajuHarian(bisaTot,sisaHari);   /* v7.07 butir 2 */
        var keuPct=totPg?(totRl/totPg*100):0,fisPct=totPg?(totFisW/totPg):0,ijdPct=ijdPg?(ijdRl/ijdPg*100):0;

        /* 4 Kotak KPI Ringkas */
        var kpis=[
          ['Realisasi Keuangan TA '+th, f2(keuPct,2)+'%', 'Rp '+f2(totRl/1e9,2)+' M / Rp '+f2(totPg/1e9,2)+' M'],
          ['Realisasi Fisik TA '+th, f2(fisPct,2)+'%', pkts.length+' paket aktif · H-'+sisaHari+' ke 31 Des'],
          ['Masih Bisa Dicairkan', gRpS(bisaTot), 'Sisa pagu '+gRpS(sisaTot)+(lelTot?', sisa lelang '+gRpS(lelTot):' · laju '+gRpS(laju)+'/hari')],
          ['Serapan IJD & Siaga PHO', 'IJD '+f2(ijdPct,2)+'%', ijdN+' pkt IJD · '+pho14+' kontrak PHO <=14 hr']
        ];
        kpis.forEach(function(k,i){
          var x=14+i*69;
          doc.setFillColor(244,246,250);doc.setDrawColor(203,213,225);doc.roundedRect(x,26,65,18,2,2,'FD');
          doc.setTextColor(100,116,139);doc.setFontSize(8);doc.setFont(undefined,'normal');doc.text(k[0],x+3,31);
          doc.setTextColor(20,39,74);doc.setFontSize(12);doc.setFont(undefined,'bold');doc.text(k[1],x+3,37.5);
          doc.setTextColor(71,85,105);doc.setFontSize(7.5);doc.setFont(undefined,'normal');doc.text(k[2],x+3,42);
        });

        /* Tabel 1: Rekap Progres per PPK */
        var ppkRows=Object.keys(byPpk).sort(function(a,b){return urutPPK(a)-urutPPK(b);}).map(function(k){
          var g=byPpk[k],kp=g.pagu?(g.real/g.pagu*100):0,fp=g.pagu?(g.fisW/g.pagu):0,ss=Math.max(0,g.pagu-g.real-gLelang(pkts.filter(function(p){return ppkPendek(p.ppk||'Lainnya')===k;}))),lj=sasLajuHarian(ss,sisaHari);
          return [g.ppk, String(g.n), 'Rp '+f2(g.pagu/1e9,2)+' M', f2(kp,2)+'%', f2(fp,2)+'%', gRpS(ss), gRpS(lj)];
        });
        doc.setTextColor(20,39,74);doc.setFontSize(10);doc.setFont(undefined,'bold');
        doc.text('1. Rekap Progres & Target Laju Serapan Harian per PPK (TA '+th+')',14,50);
        if(typeof doc.autoTable==='function'){
          doc.autoTable({
            startY:53,
            head:[['PPK','Paket','Pagu','Keuangan %','Fisik %','Bisa Dicairkan','Target Laju/Hari']],
            body:ppkRows,
            theme:'grid',
            headStyles:{fillColor:[20,39,74],textColor:255,fontSize:8.5},
            styles:{fontSize:8.5,cellPadding:2.2},
            columnStyles:{1:{halign:'right'},2:{halign:'right'},3:{halign:'right'},4:{halign:'right'},5:{halign:'right'},6:{halign:'right'}}
          });
        }
        var yPos=(doc.lastAutoTable&&doc.lastAutoTable.finalY?doc.lastAutoTable.finalY:95)+8;

        /* Tabel 2: Prioritas Penagihan Gap Fisik-Keu >= 8% */
        gapTop.sort(function(a,b){return b.sisa-a.sisa;});
        if(gapTop.length&&yPos<165){
          doc.setTextColor(20,39,74);doc.setFontSize(10);doc.setFont(undefined,'bold');
          doc.text('2. Prioritas Percepatan Penagihan SPM/SP2D (Gap Fisik - Keuangan >= 8%)',14,yPos);
          if(typeof doc.autoTable==='function'){
            doc.autoTable({
              startY:yPos+3,
              head:[['PPK','Nama Paket','Fisik %','Keu %','Gap %','Sisa Pagu']],
              body:gapTop.slice(0,8).map(function(x){
                return [ppkPendek(x.p.ppk),trunc(x.p.nama,62),f2(x.p.fis||0,1)+'%',f2(x.p.keu||0,1)+'%','+'+f2(x.gap,1)+'%','Rp '+f2(x.sisa/1e9,2)+' M'];
              }),
              theme:'grid',
              headStyles:{fillColor:[180,83,9],textColor:255,fontSize:8},
              styles:{fontSize:8,cellPadding:2},
              columnStyles:{2:{halign:'right'},3:{halign:'right'},4:{halign:'right'},5:{halign:'right'}}
            });
          }
          yPos=(doc.lastAutoTable&&doc.lastAutoTable.finalY?doc.lastAutoTable.finalY:yPos+35)+8;
        }

        /* Bagian 3: Ringkasan kesiapan TA berikutnya (dari SIPBJ TA itu / Multi-TA) */
        var X=M.ekstra||{};
        var S27=(X.sipbjTh&&X.sipbjTh[thS])||(th===thS?X.sipbj:null);
        var mt=window.V45_MT_CACHE&&window.V45_MT_CACHE.daftar;
        var d27=mt?mt.filter(function(x){return String(x.th)===thS;})[0]:null;
        if(yPos>178){doc.addPage();yPos=18;}
        doc.setTextColor(20,39,74);doc.setFontSize(10);doc.setFont(undefined,'bold');
        doc.text('3. Ringkasan Kesiapan Pelaksanaan TA '+thS+' (Lintas Sumber)',14,yPos);
        doc.setFontSize(8.5);doc.setFont(undefined,'normal');doc.setTextColor(51,65,85);
        var l27=[];
        if(d27&&d27.iemon)l27.push('iEmon TA '+thS+': '+(d27.iemon.nPaket||0)+' paket · Pagu Rp '+f2((d27.iemon.pagu||0)/1e9,2)+' M');
        if(S27&&S27.daftar)l27.push('Pengadaan SIPBJ V2 TA '+thS+': '+(S27.daftar.filter(function(o){return o.terdaftar;}).length+' dari '+S27.daftar.length+' baris terdaftar'));
        if(d27&&d27.sakti)l27.push('SAKTI/DIPA TA '+thS+': '+(d27.sakti.ada?(d27.sakti.n+' snapshot masuk'):'Menunggu kiriman SAKTI/RKAKL'));
        doc.text(l27.length?l27.join('   |   '):'Buka TA '+thS+' di pemilih header untuk memuat rincian paket & pengadaan TA '+thS+'.',14,yPos+6);

        var tglFile=ymdLokal(new Date());
        doc.save('SASANDO_Ringkasan_'+(siap?'Kesiapan_TA'+th:'TutupBuku_'+th+'_Kesiapan'+thS)+'_'+tglFile+'.pdf');
        toast('✓ PDF Ringkasan '+nmP+' berhasil diunduh.',3500);
      }catch(e){toast('Gagal membuat PDF: '+pesanPolos(e),3500);}
    });
  };

  /* #8: Ekspor CSV Terarah Fitur Baru v6.48-v6.49 (Penyedia Jasa, MR KIBIMA, SIPBJ Funnel, Invoice SIPAKAR) */
  window.v51UnduhCsvExt=function(jenis){
    if(!M){toast('Data belum siap.',2500);return;}
    var th=String(M.tahun||'2026'),tgl=ymdLokal(new Date()),X=M.ekstra||{};
    if(jenis==='penyedia'){
      var kbRows=(M.kibima&&M.kibima.rows)||[],byRek={};
      kbRows.forEach(function(r){
        var nm=String(r.rekanan||'').trim();if(!nm||nm==='-')return;
        var x=byRek[nm]=byRek[nm]||{nm:nm,n:0,val:0,fis:0,kritis:0,ppks:{}};
        x.n++;x.val+=(+r.nilai_kontrak||0);x.fis+=(+r.progres_fis||0);if(r.kritis)x.kritis++;
        if(r.kdppk)x.ppks[ppkPendek(r.kdppk)]=1;
      });
      var list=Object.keys(byRek).map(function(k){var x=byRek[k];x.avgFis=x.n?x.fis/x.n:0;return x;}).sort(function(a,b){return b.n-a.n||b.val-a.val;});
      if(!list.length){toast('Belum ada data penyedia jasa KIBIMA.',2500);return;}
      var rows=[['Penyedia Jasa','Jumlah Paket','PPK','Total Nilai Kontrak (Rp)','Rerata Fisik (%)','Paket Kritis']];
      list.forEach(function(x){rows.push([x.nm,x.n,Object.keys(x.ppks).join('; '),Math.round(x.val),x.avgFis.toFixed(2),x.kritis]);});
      _unduhCsv('SASANDO_Beban_Penyedia_KIBIMA_'+th+'_'+tgl+'.csv',rows);
      toast('✓ CSV Beban Penyedia Jasa ('+list.length+' penyedia) diunduh.',3000);
      return;
    }
    if(jenis==='mr'){
      var kb=(M.kibima&&M.kibima.rows)||[];
      if(!kb.length){toast('Belum ada data KIBIMA untuk checklist MR.',2500);return;}
      var rows=[['PPK','Kode Paket','Nama Paket','Status MR (Profil Risiko)','Kelengkapan Dok (%)','Status Kritis']];
      kb.forEach(function(r){
        var mr=r.mr_terisi?'Terisi':'Belum diisi (0%)';
        rows.push([ppkPendek(r.kdppk||''),r.kdpaket||'',r.nmpaket||'',mr,r.persen_dokumen_total!=null?r.persen_dokumen_total:'',r.kritis?'Kritis':'Normal']);
      });
      _unduhCsv('SASANDO_Checklist_MR_KIBIMA_'+th+'_'+tgl+'.csv',rows);
      toast('✓ CSV Checklist Profil Risiko (MR) KIBIMA ('+kb.length+' paket) diunduh.',3000);
      return;
    }
    if(jenis==='sipbj_funnel'){
      var S=(X.sipbjTh&&X.sipbjTh[th])||X.sipbj||{};
      var daf=S.daftar||[];
      if(!daf.length){toast('Belum ada data paket SIPBJ TA '+th+'.',2500);return;}
      var rows=[['Tahun','No','Detail Paket SIPBJ','Status Terdaftar']];
      daf.forEach(function(r,i){
        var txt=Array.isArray(r)?r.join(' | '):JSON.stringify(r);
        var reg=Array.isArray(r)?String(r[7]||''):(r.terdaftar?'Terdaftar':'Belum');
        rows.push([th,i+1,txt,reg]);
      });
      _unduhCsv('SASANDO_SIPBJ_Funnel_'+th+'_'+tgl+'.csv',rows);
      toast('✓ CSV SIPBJ V2 TA '+th+' ('+daf.length+' baris) diunduh.',3000);
      return;
    }
    if(jenis==='sipakar_inv'){
      var sp=M.sipakar||{};
      var inv=(X.sipakarBayar&&X.sipakarBayar.rows)||sp.pembayaran||[];
      var pk=sp.paket||[];
      var rows=[['PPK','Paket / Keterangan','Status / Realisasi','Nilai / HOK']];
      if(inv.length){
        inv.forEach(function(r){rows.push(Array.isArray(r)?r.slice(0,4):[r.ppk||'',r.paket||r.nama||'',r.status||'',r.nilai||r.total||'']);});
      }else if(pk.length){
        pk.forEach(function(r){rows.push([r.ppk||'',r.nama||r.paket||'',r.status||('Fisik '+(r.fis||0)+'%'),r.hok||r.upah||'']);});
      }else{toast('Belum ada data pembayaran/paket SIPAKAR TA '+th+'.',2500);return;}
      _unduhCsv('SASANDO_SIPAKAR_Pembayaran_'+th+'_'+tgl+'.csv',rows);
      toast('✓ CSV Pembayaran/Paket SIPAKAR diunduh.',3000);
    }
  };
})();
/* v6.38: modul paparan pimpinan (lazy-load aman via muatExt) */
window.__SAS_EXT_OK=1;
var LIVVIC_URL=['https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/livvic/','https://raw.githubusercontent.com/google/fonts/main/ofl/livvic/'];
function ambilBuf(urls){var i=0;return new Promise(function(res,rej){(function next(){if(i>=urls.length){rej(new Error('gagal'));return;}var u=urls[i++];fetch(u).then(function(r){if(!r.ok)throw 0;return r.arrayBuffer();}).then(res).catch(next);})();});}
function muatLivvic(){
  if(PPR.livvic!==undefined)return Promise.resolve(PPR.livvic);
  var bat=new Promise(function(res){setTimeout(function(){res(null);},20000);});
  var kerja=(window.fontkit?Promise.resolve():muatSkrip(['https://cdn.jsdelivr.net/npm/@pdf-lib/fontkit@1.1.1/dist/fontkit.umd.min.js','https://unpkg.com/@pdf-lib/fontkit@1.1.1/dist/fontkit.umd.min.js']))
    .then(function(){return Promise.all(['Regular','Bold','Italic','BoldItalic'].map(function(v){return ambilBuf(LIVVIC_URL.map(function(u){return u+'Livvic-'+v+'.ttf';}));}));})
    .then(function(B){return {r:B[0],b:B[1],i:B[2],bi:B[3]};}).catch(function(){return null;});
  return Promise.race([kerja,bat]).then(function(x){PPR.livvic=x;return x;});
}
/* gambar → JPEG terpotong (cover) dengan rasio w/h */
function potongGambar(src,rasio,maks){return muatGambar(src).then(function(im){var W=im.width,H=im.height,sw=W,sh=H;if(W/H>rasio)sw=H*rasio;else sh=W/rasio;
  var cw=Math.min(maks||1200,Math.round(sw)),ch=Math.round(cw/rasio),cv=document.createElement('canvas');cv.width=cw;cv.height=ch;var c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,cw,ch);
  c.drawImage(im,(W-sw)/2,(H-sh)/2,sw,sh,0,0,cw,ch);return cv.toDataURL('image/jpeg',0.85);});}

/* grafik di kanvas tersembunyi → PNG */
function grafikPng(cfg,w,h){
  var box=document.createElement('div');box.style.cssText='position:fixed;left:-5000px;top:0;width:'+w+'px;height:'+h+'px';var cv=document.createElement('canvas');cv.width=w;cv.height=h;box.appendChild(cv);document.body.appendChild(box);
  var url='';try{cfg.options=cfg.options||{};cfg.options.animation=false;cfg.options.responsive=false;cfg.options.devicePixelRatio=1;var c=new Chart(cv,cfg);url=cv.toDataURL('image/png');try{c.destroy();}catch(e){if(typeof sasCatch=='function')sasCatch('ext_paparan',e);}}catch(e){console.error(e);}
  box.remove();return url;
}
function cfgPie(lab,val,col,fs,cut){return {type:cut?'doughnut':'pie',data:{labels:lab,datasets:[{data:val,backgroundColor:col,borderColor:'#fff',borderWidth:3}]},plugins:[CALLOUT],options:{cutout:cut||0,layout:{padding:46},plugins:{callout:{min:5,font:fs||24},legend:{display:false}}}};}
function cfgKurvaR(k){var lab=BLN.slice(0,12);return {type:'line',data:{labels:lab,datasets:[
  {label:'Rencana keuangan',data:k.rk,borderColor:'#334155',borderDash:[8,6],borderWidth:3,pointRadius:0},{label:'Realisasi keuangan',data:k.pk,borderColor:'#2E75B6',borderWidth:5,pointRadius:5,pointBackgroundColor:'#2E75B6'},
  {label:'Rencana fisik',data:k.rf,borderColor:'#94A3B8',borderDash:[8,6],borderWidth:3,pointRadius:0},{label:'Realisasi fisik',data:k.pf,borderColor:'#16A34A',borderWidth:5,pointRadius:5,pointBackgroundColor:'#16A34A'}]},
  options:{plugins:{legend:{position:'bottom',labels:{font:{size:22},boxWidth:40,padding:24}}},scales:{y:{min:0,max:100,ticks:{font:{size:20},callback:function(v){return v+'%';}},grid:{color:'#DDDDDD'}},x:{ticks:{font:{size:20}},grid:{display:false}}}}};}
/** v5.0: target panjang penanganan per paket (sumber: iEmon / kontrak / long segment) */
function pprTargetTeks(p,k){
  k=k||(M.kontrak||[]).filter(function(x){return x.kode===p.kode;})[0]||{};
  var parts=[];
  if(k.targetJalan>0)parts.push(f2(k.targetJalan,2)+' km jalan');
  if(k.targetJbt>0)parts.push(f2(k.targetJbt,1)+' m jembatan');
  if(k.targetLongsor>0)parts.push(f2(k.targetLongsor,1)+' m longsoran');
  if(!parts.length&&k.targetTeks)parts.push(String(k.targetTeks).trim());
  if(!parts.length&&p.vol>0&&p.sat)parts.push(f2(p.vol,2)+' '+p.sat);
  if(!parts.length){
    var ls=((M.ekstra&&M.ekstra.lsr)||[]).filter(function(x){return x.nama&&p.nama&&String(x.nama).toLowerCase().indexOf(String(p.nama).toLowerCase().slice(0,20))>=0;})[0];
    if(ls&&ls.target)parts.push(ls.target);
  }
  return parts.length?parts.join(' · '):'–';
}
function slideTargetPanjang(C,cak,nmK,TA){
  var L=paketCak(cak).slice().sort(function(x,y){return urutPPK(ppkPendek(x.ppk))-urutPPK(ppkPendek(y.ppk))||y.pagu-x.pagu;});
  var kmBy={},rows=[];
  (M.kontrak||[]).forEach(function(k){kmBy[k.kode]=k;});
  var totKm=0,totJbt=0,totLsr=0;
  L.forEach(function(p,i){
    var k=kmBy[p.kode]||{},tgt=pprTargetTeks(p,k);
    if(k.targetJalan>0)totKm+=k.targetJalan;
    if(k.targetJbt>0)totJbt+=k.targetJbt;
    if(k.targetLongsor>0)totLsr+=k.targetLongsor;
    rows.push([String(i+1),ppkPendek(p.ppk).replace('PPK ',''),p.nama,tgt,rb(p.pagu),f2(p.fis)+'%',f2(p.keu)+'%']);
  });
  var e=latarIsi(C,'INFORMASI PENTING · '+nmK,J('PANJANG TARGET PENANGANAN PER PAKET','TA. '+TA));
  e=e.concat(pil(0.97,1.55,'Sumber: iEmon per '+tg(M.tglData)+(totKm?' · Total jalan '+f2(totKm,2)+' km':'')+(totJbt?' · Jembatan '+f2(totJbt,1)+' m':''),12.5));
  if(rows.length){
    e.push(eTabel(0.85,2.35,['No','PPK','Nama Paket','Target Penanganan (iEmon)','Pagu (Rp)','Fisik','Keu'],[0.55,0.85,8.2,3.7,2.45,1.25,1.25],rows,{size:10.5,rowH:0.46,headH:0.42,rata:['c','c','l','l','r','r','r']}));
  } else {
    e.push(eTeks(1.2,3,17,1,'Belum ada paket pada cakupan ini.',{size:20,color:PR.A}));
  }
  return e;
}

/* ---------- elemen dasar */
function J(t,aksen){return aksen?[{s:t+' '},{s:aksen,color:PR.Y}]:[{s:t}];}
function eTeks(x,y,w,h,s,o){o=o||{};var e={t:'teks',x:x,y:y,w:w,h:h,s:s};Object.keys(o).forEach(function(k){e[k]=o[k];});return e;}
function eKotak(x,y,w,h,fill,o){o=o||{};var e={t:'kotak',x:x,y:y,w:w,h:h,fill:fill};Object.keys(o).forEach(function(k){e[k]=o[k];});return e;}
function kakiRun(kaki){var k=String(kaki||'').trim(),i=k.indexOf(' ');return i<0?[{s:k}]:[{s:k.slice(0,i)},{s:k.slice(i),color:PR.Y}];}
function satkerNm(){return 'Satker PJN Wilayah II Provinsi NTT';}
window._ext_latarIsi=function(C,label,judul){
  var A=C.A,e=[];
  e.push(A.latar?{t:'img',x:0,y:0,w:PR.W,h:PR.H,data:A.latar,fit:'isi'}:eKotak(0,0,PR.W,PR.H,'F4F5F7'));
  e.push(eKotak(0,4.07,0.48,7.18,PR.Y),eKotak(19.52,0,0.48,7.35,PR.N));
  e.push(A.logo_pu?{t:'img',x:0.18,y:0.09,w:2.79,h:0.56,data:A.logo_pu}:eTeks(0.25,0.12,4,0.5,'KEMENTERIAN PEKERJAAN UMUM',{size:13,bold:true,color:PR.N}));
  e.push(eTeks(5.4,0.16,13.9,0.5,label,{size:20,bold:true,color:'8C8C8C',align:'right'}));
  e.push(eTeks(3.4,0.6,15.9,0.8,judul,{size:30,bold:true,color:PR.N,align:'right'}));
  e.push(eTeks(14.2,10.55,5.6,0.62,kakiRun(C.I.kaki).concat([{s:satkerNm(),br:1,size:12,bold:false,italic:false,color:PR.N}]),{size:14,bold:true,italic:true,color:PR.N,align:'right'}));
  return e;
}
function pil(x,y,s,w){return [eKotak(x,y,w||5.2,0.62,PR.N,{r:0.16}),eTeks(x,y,w||5.2,0.62,s,{size:17,color:'FFFFFF',align:'center',valign:'middle'})];}
function statusTeks(){var d=new Date(M.tglData),j=('0'+d.getHours()).slice(-2)+'.'+('0'+d.getMinutes()).slice(-2);return 'Status '+tg(M.tglData)+' / '+j+' WITA';}
window._ext_sampulDasar=function(C,judul,o){
  o=o||{};var A=C.A,e=[];
  e.push(A.sampul?{t:'img',x:0,y:0,w:PR.W,h:PR.H,data:A.sampul,fit:'isi'}:eKotak(0,0,PR.W,PR.H,PR.N));
  if(!A.sampul)e.push(eKotak(0,7.0,PR.W,0.08,PR.Y));
  e.push(eKotak(14.74,0,5.26,1.29,'F2F2F2'),eKotak(14.09,0,1.29,1.29,'F2F2F2',{elips:1}));
  e.push(A.logo_kemenpu?{t:'img',x:14.44,y:0.19,w:5.31,h:0.9,data:A.logo_kemenpu}:eTeks(14.6,0.3,5.2,0.7,'KEMENTERIAN PEKERJAAN UMUM',{size:16,bold:true,color:PR.N,align:'right'}));
  e.push(eTeks(5.0,1.6,14.6,4.6,judul,{size:o.size||48,bold:true,italic:true,color:'FFFFFF',align:'right',valign:'bottom',lh:1.12}));
  e.push(eTeks(5.0,6.3,14.6,0.6,o.sub||satkerNm(),{size:20,color:PR.Y,align:'right'}));
  e.push(eTeks(10.4,9.95,9.35,0.7,C.I.tempat,{size:22,color:'FFFFFF',align:'right'}));
  if(A.sampul&&C.I.kredit)e.push(eTeks(0.15,10.35,7.5,0.8,C.I.kredit,{size:12,bold:true,color:'FFFFFF',valign:'bottom'}));
  return e;
}
/* tabel: kolom = baris kepala (array, atau array of array untuk 2 baris); sel = string | {v,c,b,f,al,cs,i} */
function eTabel(x,y,kolom,lebar,rows,o){o=o||{};return {t:'tabel',x:x,y:y,w:lebar.reduce(function(a,b){return a+b;},0),kolom:Array.isArray(kolom[0])?kolom:[kolom],lebar:lebar,rows:rows,
  size:o.size||11,rowH:o.rowH||0.4,headH:o.headH||o.rowH||0.45,rata:o.rata||[],kepala:o.kepala||{fill:PR.N,color:'FFFFFF'},zebra:o.zebra||['FFFFFF','FFF6DB'],garis:o.garis||'BFBFBF'};}
function kpiBox(x,y,w,h,judul,nilai,ket,warna){warna=warna||PR.N;return [eKotak(x,y,w,h,'FFFFFF',{line:warna,lw:1.5}),eKotak(x,y,w,0.48,warna),eTeks(x+0.12,y,w-0.24,0.48,judul,{size:14,bold:true,color:warna===PR.Y?PR.N:'FFFFFF',valign:'middle'}),
  eTeks(x+0.15,y+0.55,w-0.3,0.75,nilai,{size:28,bold:true,color:PR.N}),eTeks(x+0.15,y+1.28,w-0.3,Math.max(0.3,h-1.35),ket||'',{size:13,color:'595959'})];}

/* ---------- penyusun slide */
window._ext_susunPaparan=function(cak,pilih,data){
  var C={A:(data.aset||{}),I:data.isian},S=[],sat=cak==='Semua PPK',nmS=sat?satkerNm():ppkPendek(cak)+' · '+satkerNm(),nmK=sat?'SATKER PJN WILAYAH II PROVINSI NTT':ppkPendek(cak).toUpperCase()+' PROVINSI NTT';
  var a=dgnPPK(cak,agg),L=paketCak(cak),TA=String(M.tahun),ada=function(id){return pilih.indexOf(id)>=0;};
  var tambah=function(e){S.push(e);};
  // sampul
  if(ada('sampul')){var w=String(C.I.acara||'').trim().split(/\s+/),kuning=w.length>=3?w.slice(0,-2).join(' '):w.join(' '),putih=w.length>=3?w.slice(-2).join(' '):'';
    tambah(sampulDasar(C,[{s:'PAPARAN'},{s:kuning,br:1,color:PR.Y}].concat(putih?[{s:putih,br:1}]:[]),{sub:nmS+' · kualitas data '+x7Skor()+'/100'}));}
  // outline
  var bagAktif=PPR_BAG.filter(function(b){return b.isi.some(ada);});
  if(ada('outline')&&bagAktif.length){var runs=[];bagAktif.forEach(function(b,i){runs.push({s:(i+1)+'.  '+b.outline+' TA. '+TA,br:i?1:0,bold:true,size:26});
      b.isi.filter(ada).forEach(function(id){runs.push({s:'        •  '+PPR_SUB[id],br:1,size:21,bold:false});});});
    var e=[C.A.latar?{t:'img',x:0,y:0,w:PR.W,h:PR.H,data:C.A.latar,fit:'isi'}:eKotak(0,0,PR.W,PR.H,'F4F5F7'),
      data.outline?{t:'img',x:0,y:0,w:6.2,h:PR.H,data:data.outline,fit:'isi'}:eKotak(0,0,6.2,PR.H,PR.N),eKotak(6.2,4.07,0.3,7.18,PR.Y),eKotak(19.52,0,0.48,7.35,PR.N)];
    if(C.A.logo_pu)e.push(eKotak(0.1,0.05,2.95,0.64,'FFFFFF',{alpha:0.75,r:0.08}),{t:'img',x:0.18,y:0.09,w:2.79,h:0.56,data:C.A.logo_pu});
    e.push(eTeks(7.6,0.7,10,1.2,'OUTLINE',{size:54,bold:true,color:PR.N}),eTeks(7.7,2.3,11.6,7.9,runs,{size:24,color:PR.N,lh:1.35}));
    e.push(eTeks(14.2,10.55,5.6,0.62,kakiRun(C.I.kaki).concat([{s:satkerNm(),br:1,size:12,bold:false,italic:false,color:PR.N}]),{size:14,bold:true,italic:true,color:PR.N,align:'right'}));
    tambah(e);}
  var pembatas=function(b){var r=[];b.judul.forEach(function(t,i){r.push({s:t,br:i?1:0});});r.push({s:'TA '+TA,br:1,color:PR.Y});tambah(sampulDasar(C,r,{sub:nmS}));};

  /* ===== 1. INFORMASI UMUM: DIPA satker, alokasi, revisi, pembanding balai */
  if(PPR_BAG[0].isi.some(ada))pembatas(PPR_BAG[0]);
  if(ada('alokasi')){var G=dgnPPK(cak,function(){return alokGrup('kel');}),tot=sum(G,'pagu'),e=latarIsi(C,'INFORMASI UMUM · '+nmK,J('ALOKASI ANGGARAN & DIPA SATKER','TA. '+TA));
    e.push({t:'img',x:0.9,y:1.5,w:8.6,h:5.9,data:grafikPng(cfgPie(G.map(function(x){return x.nama;}),G.map(function(x){return x.pagu;}),G.map(function(x,i){return PIE[i%PIE.length];}),26),1200,820)});
    e.push(eTeks(9.6,2.2,9.6,1.9,'TOTAL ANGGARAN '+(sat?'SATKER\nPJN II NTT':ppkPendek(cak).toUpperCase()+'\nSATKER PJN II NTT')+' T.A. '+TA+' SEBESAR',{size:30,bold:true,color:PR.N,align:'right',valign:'bottom'}));
    e.push(eKotak(10.2,4.25,9.0,0.95,PR.N),eTeks(10.2,4.25,9.0,0.95,'Rp. '+rb(tot)+',-',{size:38,bold:true,color:'FFFFFF',align:'center',valign:'middle'}));
    e.push(eTeks(9.6,5.3,9.6,0.9,'Realisasi Rp '+rb(sum(G,'real'))+' ('+pct(tot?sum(G,'real')/tot*100:0)+')\nData iEmon '+tg(M.tglData),{size:15,bold:true,color:PR.N,align:'right'}));
    e.push(eTabel(3.6,7.45,['Uraian','Jml Paket','Pagu (Rp)','Bobot (%)',''],[4.3,1.3,3.0,1.6,0.7],G.map(function(x,i){return [x.nama,String(x.isi.length),rb(x.pagu),f2(tot?x.pagu/tot*100:0,2),{v:'',f:PIE[i%PIE.length].slice(1)}];})
      .concat([[{v:'Total',b:1},{v:String(sum(G.map(function(x){return {n:x.isi.length};}),'n')),b:1},{v:rb(tot),b:1},{v:'100,00',b:1},'']]),{size:13,rowH:0.4,rata:['l','c','r','r','c'],kepala:{fill:'BDD7EE',color:PR.N},zebra:['FFFFFF','F2F2F2']}));
    tambah(e);}
  if(ada('geser')&&typeof slideGeser==='function'){var sg479=slideGeser(C,nmK,TA);if(sg479)tambah(sg479);}
  if(ada('geserth')&&typeof slideGeserTh==='function'){var st479=slideGeserTh(C,nmK,TA);if(st479)tambah(st479);}
  if(ada('balai')){var sb=slideBalai(C,nmK);if(sb)tambah(sb);}
  if(ada('radar')){var sr=slideRadar(C,nmK);if(sr)tambah(sr);}

  /* ===== 2. INFORMASI PENTING: progres fisik & keuangan, kurva S, target panjang, kemantapan, longsoran */
  if(PPR_BAG[1].isi.some(ada))pembatas(PPR_BAG[1]);
  if(ada('progres')){var e=latarIsi(C,'INFORMASI PENTING · '+nmK,J('PROGRES FISIK DAN KEUANGAN','TA. '+TA));e=e.concat(pil(0.97,1.55,statusTeks()));
    var bar=function(o,nm,tebal){var bl=o.blokir!=null?o.blokir:0;return [{v:nm,b:tebal},rb(o.pagu),rb(bl),f2(o.rk),{v:f2(o.keu),b:1},{v:sgn(o.devKeu!=null?o.devKeu:o.keu-o.rk),c:(o.devKeu!=null?o.devKeu:o.keu-o.rk)<0?PR.M:PR.H2},rb(o.real),f2(o.rf),{v:f2(o.fis),b:1},{v:sgn(o.devFis!=null?o.devFis:o.dev),c:(o.devFis!=null?o.devFis:o.dev)<0?PR.M:PR.H2},f2(o.progOpt)];};
    var blk=function(LL){return sum(LL,'blokir');},Ls={};L.forEach(function(p){(Ls[p.ppk]||(Ls[p.ppk]=[])).push(p);});
    var tot=Object.assign({},a,{blokir:blk(L)}),R=[bar(tot,sat?'SATKER PJN WILAYAH II NTT':ppkPendek(cak),1).map(function(c){var v=typeof c==='object'?c:{v:c};v.f='DDE5F2';v.b=1;return v;})];
    if(sat)M.ppk.forEach(function(g){R.push(bar(Object.assign({},g,{blokir:blk(Ls[g.nama]||[])}),g.nama));});
    else L.slice().sort(function(x,y){return y.pagu-x.pagu;}).slice(0,L.length>6?5:6).forEach(function(p){R.push(bar(p,trunc(p.nama,44)));});
    if(!sat&&L.length>6)R.push([{v:'… '+(L.length-5)+' paket lain – lihat slide Progres Paket',i:1,cs:11,c:'595959'}]);
    e.push(eTabel(0.9,2.4,[['PPK / PAKET','PAGU (Rp)','BLOKIR (Rp)',{v:'KEUANGAN',cs:4},{v:'FISIK',cs:3},'PROGNOSIS'],['','','','Ren (%)','Real (%)','Dev (%)','Real (Rp)','Ren (%)','Real (%)','Dev (%)','(%)']],
      [4.4,2.15,1.85,1.15,1.15,1.1,2.15,1.15,1.15,1.1,1.25],R,{size:11.5,rowH:0.42,headH:0.4,rata:['l','r','r','r','r','r','r','r','r','r','r']}));
    var pieP=function(v){return grafikPng(cfgPie(['Realisasi','Sisa'],[v,Math.max(0,100-v)],['#'+PR.N,'#'+PR.Y],24),700,700);};
    e.push(eTeks(0.9,6.25,4.6,0.45,'Progres Keuangan e-Mon',{size:16,bold:true,color:PR.N,align:'center'}),{t:'img',x:1.05,y:6.7,w:4.3,h:3.35,data:pieP(a.keu)},
      eTeks(5.6,6.25,4.6,0.45,'Progres Fisik e-Mon',{size:16,bold:true,color:PR.N,align:'center'}),{t:'img',x:5.75,y:6.7,w:4.3,h:3.35,data:pieP(a.fis)},
      eTeks(0.9,10.05,9.3,0.4,[{s:'■ ',color:PR.N},{s:'Realisasi      '},{s:'■ ',color:PR.Y},{s:'Sisa'}],{size:14,color:PR.T,align:'center'}));
    var sisa=a.pagu-a.real,rows=[['TOTAL PAGU ANGGARAN TA '+TA,'Rp '+M_(a.pagu)],['REALISASI KEUANGAN','Rp '+M_(a.real)+' ('+pct(a.keu)+')'],['REALISASI FISIK',pct(a.fis)],
      ['SISA ALOKASI ANGGARAN','Rp '+M_(sisa)+' ('+pct(a.pagu?sisa/a.pagu*100:0)+')'],['BLOKIR','Rp '+M_(tot.blokir)+' ('+pct(a.pagu?tot.blokir/a.pagu*100:0)+')'],[taTutup()?'SERAPAN AKHIR':'PROGNOSIS (optimis)','Rp '+M_(a.pagu*a.progOpt/100)+' ('+pct(a.progOpt)+')']];
    rows.forEach(function(r,i){var y=6.3+i*0.6,n=i%2===0;e.push(eKotak(10.6,y,8.6,0.56,n?PR.N:PR.Y),eTeks(10.75,y,4.6,0.56,r[0],{size:14,bold:true,color:n?'FFFFFF':PR.N,valign:'middle'}),eTeks(15.2,y,3.9,0.56,': '+r[1],{size:15,bold:true,color:n?PR.Y:PR.N,valign:'middle'}));});
    tambah(e);}
  if(ada('kurva')){var e=latarIsi(C,'INFORMASI PENTING · '+nmK,J('KURVA S KEUANGAN DAN FISIK','TA. '+TA));e=e.concat(pil(0.97,1.55,statusTeks()));
    e.push(eKotak(0.9,2.35,13.0,7.9,'FFFFFF',{alpha:0.85,r:0.1}),{t:'img',x:1.0,y:2.45,w:12.8,h:7.7,data:grafikPng(cfgKurvaR(a.kurva),1700,1020)});
    e=e.concat(kpiBox(14.3,2.35,4.9,2.4,'KEUANGAN',pct(a.keu),'Rencana '+pct(a.rk)+' · deviasi '+sgn(a.devKeu)+'%'),kpiBox(14.3,4.95,4.9,2.4,'FISIK',pct(a.fis),'Rencana '+pct(a.rf)+' · deviasi '+sgn(a.devFis)+'%',PR.H2),
      kpiBox(14.3,7.55,4.9,2.7,taTutup()?'SERAPAN AKHIR TA':'PROGNOSIS AKHIR TA',pct(a.progOpt),(taTutup()?'Tidak terserap Rp '+M_(a.pagu-a.real):'Pesimis '+pct(a.progPes))+'\nRencana diinterpolasi s.d. '+tg(M.tglLap)));
    tambah(e);}
  if(ada('grafik'))(data.grafik||[]).forEach(function(g){var e=latarIsi(C,'INFORMASI PENTING · '+nmK,J(g.judul.toUpperCase(),/TA \d{4}/.test(g.judul)?'':'TA. '+TA)),sk=Math.min(18.0/g.w,7.6/g.h),w=g.w*sk,h=g.h*sk;   /* v7.00 butir 95 */
    e.push(eTeks(0.9,1.5,18.2,0.5,(g.sub?g.sub+' ':'')+'Data iEmon '+tg(M.tglData)+'.',{size:14,color:PR.T}),eKotak(0.9,2.15,18.2,8.0,'FFFFFF',{alpha:0.94,r:0.1}),{t:'img',x:10-w/2,y:2.3+(7.7-h)/2,w:w,h:h,data:g.img});tambah(e);});
  if(ada('targetPanjang'))tambah(slideTargetPanjang(C,cak,nmK,TA));
  if(ada('kemantapan')){
    var K=data.kem,e=latarIsi(C,'INFORMASI PENTING · '+nmK,J('KEMANTAPAN JALAN DAN JEMBATAN','TA. '+TA));
    if(!K)e.push(eTeks(1.2,3,17,1,'Data kemantapan (IRI/BMS) belum tersedia di SASANDO.',{size:22,color:PR.A}));
    else{
      e.push(eKotak(0.9,1.55,8.95,0.55,PR.N),eTeks(1.05,1.55,8.7,0.55,[{s:'JALAN NASIONAL'},{s:'   IRI '+K.per+' · '+f2(K.J.tot.km,1)+' km',bold:false,size:15,color:PR.Y}],{size:18,bold:true,color:'FFFFFF',valign:'middle'}));
      e.push({t:'img',x:0.9,y:2.2,w:3.9,h:3.9,data:K.dJ},eTeks(0.9,3.65,3.9,1,[{s:f2(K.J.tot.pm,2)+'%',size:30},{s:'mantap',br:1,size:15,bold:false}],{bold:true,color:PR.N,align:'center',valign:'middle'}));
      e.push(eTabel(5.1,2.45,['Kondisi','Panjang (km)','%'],[2.0,1.6,1.05],KLS.map(function(c){return [{v:'■ '+KJLN[c],c:KJL[c].slice(1),b:1},f2(K.J.tot[c],2),f2(K.J.tot.km?K.J.tot[c]/K.J.tot.km*100:0,2)];}).concat([[{v:'Mantap (B+S)',b:1},{v:f2(K.J.tot.m,2),b:1},{v:f2(K.J.tot.pm,2),b:1}]]),{size:13,rowH:0.5,rata:['l','r','r']}));
      e.push(eTabel(0.9,6.45,['PPK','Baik','Sedang','R. ringan','R. berat','Total km','% Mantap'],[1.5,1.2,1.2,1.25,1.2,1.25,1.35],K.J.grp.map(function(g){return [{v:g.nama,b:1},f2(g.B,2),f2(g.S,2),f2(g.RR,2),f2(g.RB,2),f2(g.km,2),{v:f2(g.pm,2),b:1,c:g.pm<90?PR.M:PR.N}];}),{size:12,rowH:0.44,rata:['l','r','r','r','r','r','r']}));
      e.push(eKotak(10.25,1.55,8.95,0.55,PR.N),eTeks(10.4,1.55,8.7,0.55,[{s:'JEMBATAN'},{s:'   BMS · '+K.B.tot.n+' jembatan',bold:false,size:15,color:PR.Y}],{size:18,bold:true,color:'FFFFFF',valign:'middle'}));
      e.push({t:'img',x:10.25,y:2.2,w:3.9,h:3.9,data:K.dB},eTeks(10.25,3.65,3.9,1,[{s:K.B.tot.pm==null?'–':f2(K.B.tot.pm,2)+'%',size:30},{s:'mantap',br:1,size:15,bold:false}],{bold:true,color:PR.N,align:'center',valign:'middle'}));
      e.push(eTabel(14.45,2.3,['Nilai BMS','Jumlah'],[3.2,1.45],KJN.map(function(n,i){return [{v:'■ '+i+' '+n,c:KJ[i].slice(1),b:1},String(K.B.tot.k[i])];}).concat(K.B.tot.kn?[['Tanpa nilai',String(K.B.tot.kn)]]:[]),{size:12,rowH:0.42,rata:['l','r']}));
      e.push(eTabel(10.25,6.45,['PPK','Jumlah','Mantap 0–2','Tdk mantap 3–5','Tanpa nilai','% Mantap'],[1.5,1.25,1.5,1.75,1.4,1.55],K.B.grp.map(function(g){return [{v:g.nama,b:1},String(g.n),String(g.k[0]+g.k[1]+g.k[2]),String(g.k[3]+g.k[4]+g.k[5]),String(g.kn),{v:g.pm==null?'–':f2(g.pm,2),b:1,c:g.pm!=null&&g.pm<80?PR.M:PR.N}];}),{size:12,rowH:0.44,rata:['l','r','r','r','r','r']}));
      e.push(eTeks(0.9,9.75,13,0.75,'Jalan: mantap = Baik + Sedang (IRI ≤ 8), merah bila < 90%'+(K.J.tot.pmP!=null?' · perubahan dari '+K.prev+': '+sgn(K.J.tot.pm-K.J.tot.pmP,2)+' poin':'')+'. Jembatan: mantap = nilai BMS 0–2, merah bila < 80%.',{size:12,italic:true,color:'404040'}));}
    tambah(e);}
  if(ada('longsor'))tambah(slideLongsor(C,data.lsr,nmK,TA));
  if(ada('lsrRiwayat')&&data.lsrR)slideRiwayatLsr(C,nmK).forEach(tambah);

  /* ===== 3. PROGRES (TABEL): tabel progres paket, peringkat PPK, peringatan, prognosis */
  if(PPR_BAG[2].isi.some(ada))pembatas(PPR_BAG[2]);
  if(ada('tabel')){var T=[],grp={};L.forEach(function(p){(grp[p.ppk]||(grp[p.ppk]=[])).push(p);});
    Object.keys(grp).sort(function(x,y){return urutPPK(ppkPendek(x))-urutPPK(ppkPendek(y));}).forEach(function(g){var Lg=grp[g].sort(function(x,y){return String(x.nama).localeCompare(String(y.nama));}),o=dgnPPK(g,agg);
      T.push([{v:g.toUpperCase(),cs:2,b:1,f:'DDE5F2'},{v:rb(o.pagu),b:1,f:'DDE5F2'},{v:f2(o.rk),b:1,f:'DDE5F2'},{v:f2(o.keu),b:1,f:'DDE5F2'},{v:sgn(o.devKeu),b:1,f:'DDE5F2',c:o.devKeu<0?PR.M:PR.H2},{v:rb(o.real),b:1,f:'DDE5F2'},{v:f2(o.rf),b:1,f:'DDE5F2'},{v:f2(o.fis),b:1,f:'DDE5F2'},{v:sgn(o.devFis),b:1,f:'DDE5F2',c:o.devFis<0?PR.M:PR.H2},{v:f2(o.progOpt),b:1,f:'DDE5F2'},{v:'',f:'DDE5F2'}]);
      Lg.forEach(function(p,j){T.push([String(j+1),p.nama,rb(p.pagu),f2(p.rk),f2(p.keu),{v:sgn(p.devKeu),c:p.devKeu<0?PR.M:PR.H2},rb(p.real),f2(p.rf),f2(p.fis),{v:sgn(p.dev),c:p.dev<0?PR.M:PR.H2},f2(p.progOpt),{v:skorPk(p),b:1,c:skorPkCol(p).slice(1)}]);});});
    var per=15,hal=Math.max(1,Math.ceil(T.length/per));
    for(var i=0;i<hal;i++){var e=latarIsi(C,'PROGRES PEKERJAAN · '+nmK,J('PROGRES PAKET','TA. '+TA+(hal>1?' ('+(i+1)+'/'+hal+')':'')));e=e.concat(pil(0.97,1.55,statusTeks()));
      e.push(eTabel(0.85,2.4,[['No','PPK / NAMA PAKET','PAGU (Rp)',{v:'KEUANGAN',cs:4},{v:'FISIK',cs:3},'PROGNOSIS','SKOR'],['','','','Ren (%)','Real (%)','Dev (%)','Real (Rp)','Ren (%)','Real (%)','Dev (%)','(%)','']],
        [0.5,6.0,1.95,0.95,0.95,0.95,1.95,0.95,0.95,0.95,1.1,0.85],T.slice(i*per,(i+1)*per),{size:10.5,rowH:0.47,headH:0.38,rata:['c','l','r','r','r','r','r','r','r','r','r','c']}));
      tambah(e);}}
  if(ada('peringkat')&&(M.peringkatDasar||[]).length&&!ppkBelumDinilai()){var P=hitungPeringkat(),Rk=P.R,mx=Math.max.apply(null,Rk.map(function(o){return o.tot;})),mn=Math.min.apply(null,Rk.map(function(o){return o.tot;}));
    var e=latarIsi(C,'PROGRES PEKERJAAN',J('PERINGKAT PPK','TA. '+TA));e=e.concat(pil(0.97,1.55,statusTeks()));
    var urut=[3,1,0,2,4].filter(function(i){return Rk[i];}).map(function(i){return Rk[i];}),lw=2.7,gap=0.45,x0=(PR.W-urut.length*(lw+gap)+gap)/2;
    urut.forEach(function(o,j){var Lg=LOGAM[o.rank-1]||LOGAM[4],h=1.6+(mx>mn?(o.tot-mn)/(mx-mn):1)*3.6,x=x0+j*(lw+gap),y=8.6-h,saya=!sat&&o.full===cak;
      e.push(eKotak(x,y,lw,h,Lg[1].slice(1),{line:saya?PR.N:null,lw:saya?4:0}),eTeks(x,y+0.12,lw,0.9,String(o.rank),{size:44,bold:true,color:'FFFFFF',align:'center'}),
        eTeks(x,y-1.3,lw,0.7,f2(o.tot,1),{size:30,bold:true,color:PR.N,align:'center'}),
        eTeks(x,y-0.62,lw,0.55,(o.rankLalu!=null?(o.rankLalu>o.rank?'naik '+(o.rankLalu-o.rank):o.rankLalu<o.rank?'turun '+(o.rank-o.rankLalu):'tetap'):'')+(o.lencana.length?' · '+o.lencana.map(function(l){return l.replace(/^\S+\s/,'');}).join(', '):''),{size:12,color:'404040',align:'center'}),
        eTeks(x,8.7,lw,0.55,o.nama+(saya?' (Anda)':''),{size:20,bold:true,color:PR.N,align:'center'}));});
    e.push(eKotak(x0-0.3,8.6,urut.length*(lw+gap)-gap+0.6,0.07,PR.N));
    var ket=sat?(function(){var B=M.peringkatBobot||{};return 'Skor = kesehatan '+B.kes+'% · deviasi fisik '+B.fis+'% · deviasi keuangan '+B.keu+'% · kemantapan '+B.kem+'%'+(B.kib?' · kelengkapan KIBIMA '+B.kib+'%':'')+(B.sip?' · SIPAKAR '+B.sip+'%':'')+(B.pbj?' · SIPBJ '+B.pbj+'%':'')+(B.per!=null?' · peringatan '+B.per+'%':'')+'.';})():(function(){var o=Rk.filter(function(x){return x.full===cak;})[0];if(!o)return '';var t=penurun(o);return ppkPendek(cak)+' peringkat '+o.rank+' dari '+Rk.length+' (skor '+f2(o.tot,1)+'). '+(t?'Penurun skor terbesar: '+PRK_NAMA[t.c]+' (-'+f2(t.poin,1)+' poin)'+(t.det?' – '+t.det:'')+'.':'');})();
    e.push(eTeks(1.5,9.45,17,0.9,ket,{size:15,italic:true,color:'404040',align:'center'}));
    tambah(e);}
  if(ada('peringatan')){var Pw=L.filter(function(p){return p.flags.length||(p.kat!=='Sehat'&&!p.blm);}).sort(function(x,y){return x.skor-y.skor;}),rows=[];
    Pw.forEach(function(p,idx){var fl=p.flags,bel=fl.filter(function(c){return tlBelum(p.kode,c);}).length,last=fl.map(function(c){return tlInfo(p.kode,c).last;}).filter(function(x){return x&&x.km;}).sort(function(x,y){return x.t<y.t?1:-1;})[0];
      rows.push([String(idx+1),p.nama,ppkPendek(p.ppk),{v:skorPk(p),b:1,c:skorPkCol(p).slice(1)},trunc(fl.map(function(c){return c+' '+rulesLabel(c);}).join('; ')||p.alasan||'–',120),
        (function(){var tgs=fl.map(function(c){return tlInfo(p.kode,c);}).filter(function(i){return i.aktif;}).sort(function(a,b){return a.sisa-b.sisa;})[0],ek=tgs?'\n'+(tgs.sisa<0?'lewat tenggat '+(-tgs.sisa)+' hari':'tenggat '+tgP(tgs.tg))+(tgs.pj?' · PJ '+tgs.pj:''):'';return fl.length?(bel?{v:bel+' dari '+fl.length+' belum ditangani'+ek,c:PR.M,b:1}:{v:'semua ditangani'+ek,c:tgs&&tgs.sisa<0?PR.M:PR.H2,b:1}):'–';})(),last?trunc(last.oleh+': '+last.km,150):'–']);});
    var per=11,hal=Math.max(1,Math.ceil(rows.length/per));
    for(var i=0;i<hal;i++){var e=latarIsi(C,'PROGRES PEKERJAAN · '+nmK,J('PAKET PERLU PERHATIAN','& TINDAK LANJUT'+(hal>1?' ('+(i+1)+'/'+hal+')':'')));e=e.concat(pil(0.97,1.55,statusTeks()));
      if(rows.length)e.push(eTabel(0.85,2.4,['No','Nama Paket','PPK','Skor','Peringatan / penyebab','Tindak lanjut','Komentar terakhir'],[0.55,4.55,1.1,0.75,4.3,1.9,5.2],rows.slice(i*per,(i+1)*per),{size:10.5,rowH:0.66,rata:['c','l','c','c','l','l','l']}));
      else e.push(eTeks(1.2,3,17,1,'Semua paket sehat dan tanpa peringatan.',{size:22,color:PR.H2,bold:true}));
      tambah(e);}}
  if(ada('prognosis')&&!taTutup()){var R=L.map(function(p){return {p:p,r:p.pagu*(p.progOpt-p.progPes)/100};}).filter(function(x){return x.r>1e6;}).sort(function(x,y){return y.r-x.r;}).slice(0,10);
    var e=latarIsi(C,'PROGRES PEKERJAAN · '+nmK,J('PROGNOSIS AKHIR','TA. '+TA));e=e.concat(pil(0.97,1.55,statusTeks()));
    e=e.concat(kpiBox(0.9,2.4,5.9,2.1,'OPTIMIS',pct(a.progOpt),'Rp '+M_(a.pagu*a.progOpt/100)+' terserap'),kpiBox(7.1,2.4,5.9,2.1,'PESIMIS',pct(a.progPes),'Rp '+M_(a.pagu*a.progPes/100)+' terserap',PR.Y),
      kpiBox(13.3,2.4,5.9,2.1,'BERISIKO TIDAK TERSERAP','Rp '+M_(a.pagu*(a.progOpt-a.progPes)/100),pct(a.progOpt-a.progPes)+' dari pagu',PR.M));
    e.push(R.length?eTabel(0.9,4.8,['No','Nama Paket','PPK','Pagu (Rp)','Optimis (%)','Pesimis (%)','Berisiko (Rp)'],[0.6,8.4,1.3,2.3,1.5,1.5,2.7],R.map(function(x,idx){return [String(idx+1),x.p.nama,ppkPendek(x.p.ppk),rb(x.p.pagu),f2(x.p.progOpt),f2(x.p.progPes),{v:rb(x.r),b:1,c:PR.M}];}),{size:12,rowH:0.46,rata:['c','l','c','r','r','r','r']})
      :eTeks(0.9,5,18,1,'Tidak ada paket dengan selisih prognosis berarti.',{size:20,color:PR.A}));
    e.push(eTeks(0.9,10.0,13,0.5,'Optimis: setiap item mencapai batas serapannya. Pesimis: tren 3 bulan & laju fisik aktual.',{size:12,italic:true,color:'404040'}));
    tambah(e);}

  /* ===== 4. PER PAKET: Executive summary per paket & Grafik Kejar PHO (langsung nama paket tanpa kode JK/JF) */
  if(PPR_BAG[3].isi.some(ada))pembatas(PPR_BAG[3]);
  if(ada('exsum'))(data.ex||[]).forEach(function(o){tambah(slideExsum(C,o));});
  if(ada('pho'))(data.pho||[]).forEach(function(o){var e=latarIsi(C,'LAPORAN PER PAKET · '+ppkPendek(o.p.ppk),J('GRAFIK KEJAR PHO',trunc(o.p.nama,58)));
    e.push(eTeks(0.9,1.5,18.3,0.5,o.p.nama+' · '+ppkPendek(o.p.ppk)+' · rencana PHO '+tg(o.k.selesai),{size:15,bold:true,color:PR.N}));
    e.push(eKotak(0.9,2.1,13.2,8.2,'FFFFFF',{alpha:0.88,r:0.1}),{t:'img',x:1.0,y:2.2,w:13.0,h:8.0,data:o.img});
    e=e.concat(kpiBox(14.4,2.1,4.8,1.9,'FISIK KINI',pct(o.S.fis),''),kpiBox(14.4,4.15,4.8,1.9,'LAJU AKTUAL',f2(o.k.laju)+' %/minggu',''),
      kpiBox(14.4,6.2,4.8,1.9,'LAJU DIPERLUKAN',o.S.lewat?'PHO lewat':f2(o.S.perlu)+' %/minggu','',PR.Y),kpiBox(14.4,8.25,4.8,2.05,'PERKIRAAN 100%',o.S.prediksi?tgP(ymdLokal(o.S.prediksi)):'–',o.mundur>0?'mundur '+o.mundur+' hari dari PHO':'',PR.M));
    tambah(e);});

  /* ===== 5. POSKO: Data posko jalur & kesiapan NATARU */
  if((ada('posko')&&data.psk)||(ada('nataru')&&PSK&&PSK.nataru))pembatas(PPR_BAG[4]);
  if(ada('posko')&&data.psk)slidePosko(C,data.psk,nmK).forEach(tambah);
  if(ada('nataru')&&PSK&&PSK.nataru)slideNataru(C,nmK,TA).forEach(tambah);

  /* ===== 6. LAINNYA DARI APLIKASI: Pengadaan, SIPBJ, Capaian/RO, SIPAKAR, KIBIMA, Bottleneck */
  if(PPR_BAG[5].isi.some(ada))pembatas(PPR_BAG[5]);
  if(ada('pengadaan')){
    var KO=M.kontrak.filter(function(k){return sat||k.ppk===cak;}),adaK={};KO.forEach(function(k){adaK[k.kode]=1;});
    L.filter(function(p){return p.kontraktual&&!adaK[p.kode];}).forEach(function(p){KO.push({kode:p.kode,nama:p.nama,ppk:p.ppk,tahap:tahapOf(p),pagu:atPaguKon_(p)});});
    KO.sort(function(x,y){return urutPPK(ppkPendek(x.ppk))-urutPPK(ppkPendek(y.ppk))||String(x.nama).localeCompare(String(y.nama));});
    var baris=KO.map(function(k){var t=k.tahap==='Terkontrak'||(!k.tahap&&k.nilai);return [ppkPendek(k.ppk).replace('PPK ',''),k.nama,rb(k.paguAwal||k.pagu),k.penawaran&&k.paguAwal?f2(k.penawaran/k.paguAwal*100,2):'–',
      t?(k.penyedia||'–'):{v:k.tahap||'Belum terkontrak',i:1,c:PR.M},t?rb(k.nilai):'–',t?tgP(k.tglKontrak):'–',t?(k.nomor||'–'):'–',t?tgP(k.mulai):'–',t?(k.noSpmk||'–'):'–',t?tgP(k.selesai):'–',t&&k.masa?String(k.masa):'–'];});
    var per=13,hal=Math.max(1,Math.ceil(baris.length/per));
    for(var i=0;i<hal;i++){var e=latarIsi(C,'LAINNYA DARI APLIKASI · '+nmK,J('STATUS PENGADAAN','TA. '+TA+(hal>1?' ('+(i+1)+'/'+hal+')':''))),R=baris.slice(i*per,(i+1)*per);
      if(i===hal-1)R=R.concat([[{v:'',b:1},{v:'TOTAL ('+KO.length+' paket)',b:1},{v:rb(sum(KO.map(function(k){return {v:k.paguAwal||k.pagu||0};}),'v')),b:1},'',{v:'',b:1},{v:rb(atNilaiKontrak_(KO)),b:1},'','','','','','']]);
      e.push(eTabel(0.85,1.55,[['PPK','Paket','Pagu awal (Rp)','Penawaran (%)','Penyedia jasa','Nilai kontrak (Rp)','Tgl kontrak','Nomor kontrak','Tgl SPMK','Nomor SPMK','Rencana PHO','Masa (hari)']],
        [0.6,3.9,1.65,1.0,1.95,1.65,1.05,2.0,1.05,2.0,1.05,0.75],R,{size:9.5,rowH:0.6,headH:0.6,rata:['c','l','r','r','l','r','c','l','c','l','c','c']}));
      if(!KO.length)e.push(eTeks(1.2,3,17,1,'Tidak ada paket kontraktual.',{size:20,color:PR.A}));
      tambah(e);}}
  if(ada('sipbj'))slideSipbj(C,TA,cak,nmK).forEach(tambah);
  if(ada('capaian'))slideCapaian(C,TA,nmK).forEach(tambah);
  if(ada('raporRo')){var sro=slideRaporRo(C,TA,nmK);if(sro)tambah(sro);}
  if(ada('padatkarya')&&data.sp)tambah(slidePadatKarya(C,data.sp,TA));
  if(ada('pkbanding')&&data.sp)tambah(slideBandingPk(C,data.sp,TA));
  if(ada('sipakar')&&data.sp)tambah(slideSipakarKibima(C,data.sp,data.kib,TA));
  if(ada('kibima')&&data.kib)slideKibima(C,data.kib,cak,sat,nmK,TA).forEach(tambah);
  if(ada('ipkib')&&X6().ip){var I=X6().ip,e=latarIsi(C,'KIBIMA · '+nmK,J('INDEX PRESTASI','KIBIMA')),bn=(I.balai||[]).filter(function(b){return b.kpi!=null;}).sort(function(x,y){return y.kpi-x.kpi;}),ib=-1;bn.forEach(function(b,i){if(ib<0&&(b.sel||/NTT/.test(b.nm)))ib=i;});   /* v7.00 butir 43 */
    e=e.concat(pil(0.97,1.55,'Data KIBIMA '+x6Jam(I.t),6.2),kpiBox(0.9,2.35,4.4,2.2,'SATKER PJN II',I.total==null?'–':f2(I.total,0),'dari 100'),kpiBox(0.9,4.75,4.4,2.2,'BPJN NTT',ib<0?'–':f2(bn[ib].kpi,1),ib<0?'':'peringkat '+(ib+1)+' dari '+bn.length+' balai',PR.Y));
    var rd=I.radar||{},dt=I.dist||{},pp=(sat?I.ppk||[]:(I.ppk||[]).filter(function(p){return p.ppk===cak;})).filter(function(p){return p.ppk;});
    e.push(eTeks(0.9,7.2,4.6,2.9,Object.keys(rd).map(function(k){return k+': '+f2(rd[k],0)+'%';}).join('\n')+'\n\n'+Object.keys(dt).map(function(k){return k+': '+dt[k]+' paket';}).join('\n'),{size:14,color:PR.T}));
    if(data.ipImg)e.push(eKotak(5.7,2.35,13.5,5.1,'FFFFFF',{alpha:0.94,r:0.1}),{t:'img',x:5.8,y:2.45,w:13.3,h:13.3*data.ipImg.h/data.ipImg.w,data:data.ipImg.url});else e.push(eTeks(5.7,2.5,13.4,0.8,'Grafik tren tampil sesudah dua kiriman KIBIMA.',{size:14,italic:true,color:PR.A}));
    if(pp.length)e.push(eTabel(5.7,7.7,['PPK','Fisik /30','Keuangan /30','Waktu /30','SOP /10','Index'],[3.5,2,2,2,2,2],pp.map(function(p){return [ppkPendek(p.ppk),f2(p.fis,1),f2(p.keu,1),f2(p.wkt,1),f2(p.sop,1),{v:p.total==null?'–':f2(p.total,1),b:1}];}),{size:12,rowH:0.4,rata:['l','r','r','r','r','r']}));tambah(e);}
  if(ada('kbdWajib')&&data.kbd)slideKbdWajib(C,nmK).forEach(tambah);
  if(ada('bottleneck')&&data.bn)slideBottleneck(C,data.bn,cak,nmK,TA).forEach(tambah);
  if(ada('penutup'))tambah(sampulDasar(C,[{s:'Terima Kasih'}],{size:60,sub:nmS}));
  return S;
}
/* ===== v4.13: slide DATA POSKO JALUR NATARU/LEBARAN (latar satelit peta_posko.jpg bila ada) */
function muatGbr(src){return new Promise(function(res,rej){var im=new Image();im.onload=function(){res(im);};im.onerror=rej;im.src=src;});}
function petaPoskoPng(P,T,bg,batas,tAr){tAr=tAr||1.07;
  var ikon={};var jenis=['posko','longsor','banjir','abrasi'];
  return Promise.all(jenis.map(function(j){var svg=svgIkon(j==='posko'?'rumah':j,j==='posko'?PJ_C.posko:PJ_C[j],64);return muatGbr('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.indexOf('xmlns')<0?svg.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"'):svg)).then(function(im){ikon[j]=im;}).catch(function(){});}))
  .then(function(){return bg?muatGbr(bg).catch(function(){return null;}):null;})
  .then(function(img){
    var b=null,bt=String(batas||'').split(/[,;\s]+/).map(Number).filter(function(x){return !isNaN(x)&&x!==0;});
    if(img&&bt.length===4)b={n:Math.max(bt[0],bt[2]),s:Math.min(bt[0],bt[2]),w:Math.min(bt[1],bt[3]),e:Math.max(bt[1],bt[3])};else img=null;
    if(!b){var pts=[];(PETA.ruas||[]).forEach(function(r){if(r.w2)garisRuas(r).forEach(function(l){for(var i=0;i<l.length;i+=5)pts.push(l[i]);});});P.forEach(function(p){pts.push([+p.lintang,+p.bujur]);});
      if(!pts.length)pts=[[-8.2,123.5],[-10.3,125.2]];var la=pts.map(function(p){return p[0];}),lo=pts.map(function(p){return p[1];});
      b={n:Math.max.apply(null,la),s:Math.min.apply(null,la),w:Math.min.apply(null,lo),e:Math.max.apply(null,lo)};var mx=(b.e-b.w)*0.05,my=(b.n-b.s)*0.05;b.n+=my;b.s-=my;b.w-=mx;b.e+=mx;
      b.s-=(b.n-b.s)*0.62;var cs=Math.cos((b.n+b.s)/2*Math.PI/180),gw=(b.e-b.w)*cs,gh=b.n-b.s;if(gw/gh<tAr){var dx=(gh*tAr/cs-(b.e-b.w))/2;b.w-=dx;b.e+=dx;}else{var dy=(gw/tAr-gh)/2;b.n+=dy;b.s-=dy;}}
    var cw=1800,ch=img?Math.round(cw*img.height/img.width):Math.round(cw/tAr);ch=Math.max(400,Math.min(2600,ch));
    var cv=document.createElement('canvas');cv.width=cw;cv.height=ch;var c=cv.getContext('2d');
    var X=function(lon){return (lon-b.w)/(b.e-b.w)*cw;},Y=function(lat){return (b.n-lat)/(b.n-b.s)*ch;};
    if(img)c.drawImage(img,0,0,cw,ch);else{c.fillStyle='#E9EEF2';c.fillRect(0,0,cw,ch);}
    var garis=function(r,warna,lw){garisRuas(r).forEach(function(l){c.beginPath();l.forEach(function(p,i){var x=X(p[1]),y=Y(p[0]);if(i)c.lineTo(x,y);else c.moveTo(x,y);});c.strokeStyle=warna;c.lineWidth=lw;c.lineJoin='round';c.stroke();});};
    if(!img)(PETA.ruas||[]).forEach(function(r){if(!r.w2)garis(r,'#B8C2CC',2);});
    (PETA.ruas||[]).forEach(function(r){if(r.w2){garis(r,'rgba(0,0,0,.35)',9);garis(r,'#F26B1D',6);}});
    var gb=function(j,lat,lon,uk){var x=X(lon),y=Y(lat);if(x<0||y<0||x>cw||y>ch)return;c.save();c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=6;if(ikon[j])c.drawImage(ikon[j],x-uk/2,y-uk/2,uk,uk);else{c.fillStyle=j==='posko'?PJ_C.posko:PJ_C[j];c.beginPath();c.arc(x,y,uk/2,0,7);c.fill();}c.restore();};
    T.forEach(function(t){if(t.jenis!=='lubang'&&t.status!=='tertangani')gb(t.jenis,t.lat,t.lon,42);});
    P.forEach(function(p){gb('posko',+p.lintang,+p.bujur,54);var x=X(+p.bujur)+30,y=Y(+p.lintang)-34,tx=String(p.ppk);c.font='bold 26px Arial';var w=c.measureText(tx).width+16;
      c.fillStyle='rgba(255,255,255,.92)';c.strokeStyle='#16A34A';c.lineWidth=3;c.beginPath();if(c.roundRect)c.roundRect(x,y,w,34,8);else c.rect(x,y,w,34);c.fill();c.stroke();c.fillStyle='#00602C';c.fillText(tx,x+8,y+26);});
    return {data:cv.toDataURL('image/jpeg',0.88),ar:cw/ch,satelit:!!img};});}
function judulPosko(per){var m=String(per).match(/^(\w+)\s+(\d{4})/);return m?['DATA POSKO JALUR',m[1].toUpperCase()+' TA '+m[2]]:['DATA POSKO',String(per)];}
function slidePosko(C,D,nmK){var S=[],jd=judulPosko(D.per);
  var slot=[{x:0.6,y:1.45,w:4.15,h:4.65,v:1},{x:0.6,y:6.2,w:4.15,h:4.65,v:1},{x:15.25,y:1.45,w:4.15,h:4.65,v:1},{x:15.25,y:6.2,w:4.15,h:4.65,v:1},{x:8.7,y:7.95,w:6.25,h:2.86,v:0}];
  var pref={'PPK 2.3':0,'PPK 2.4':1,'PPK 2.5':2,'PPK 2.2':3,'PPK 2.1':4},isi=[null,null,null,null,null],sisa=[];
  D.P.forEach(function(p){var i=pref[p.ppk];if(i!=null&&!isi[i])isi[i]=p;else sisa.push(p);});sisa=sisa.filter(function(p){var f=isi.indexOf(null);if(f>=0){isi[f]=p;return false;}return true;});
  var e=latarIsi(C,'POSKO & SIAGA BENCANA · '+nmK,J(jd[0],jd[1]));
  var mx=4.95,my=1.45,mw=10.1,mh=9.4,w=mw,h=w/D.peta.ar;if(h>mh){h=mh;w=h*D.peta.ar;}var x0=mx+(mw-w)/2,y0=my+(mh-h)/2;
  e.push(eKotak(x0-0.05,y0-0.05,w+0.1,h+0.1,'FFFFFF'),{t:'img',x:x0,y:y0,w:w,h:h,data:D.peta.data});
  if(!D.peta.satelit)e.push(eTeks(x0+0.1,y0+0.08,w-0.2,0.36,'Latar satelit: taruh peta_posko.jpg di folder Aset Paparan dan isi PETA_POSKO_BATAS di Pengaturan',{size:9,italic:true,color:'7F7F7F'}));
  e.push(eKotak(x0+0.12,y0+h-1.42,2.9,1.3,'FFFFFF',{alpha:0.88,r:0.08}),eTeks(x0+0.22,y0+h-1.4,2.8,1.26,[{s:'■ Posko / DRU',color:'00A04A'},{s:'■ Rawan longsor',br:1,color:'BF8F00'},{s:'■ Rawan banjir',br:1,color:'2E75B6'},{s:'■ Rawan abrasi',br:1,color:'7030A0'}],{size:10,bold:true}));
  isi.forEach(function(p,i){if(!p)return;var s=slot[i],h2=pskHitung(p,D.T),hd=(PPK_HD[p.ppk]||'#1F3864').slice(1),f=D.foto[p.id];
    var baris=[['Lokasi',(p.ruas||p.nama)+(p.sta?' STA '+p.sta:'')+' ('+(+p.lintang).toFixed(5)+', '+(+p.bujur).toFixed(5)+')'],['CP Posko',(p.cp_nama||'–')+(p.cp_hp?' ('+p.cp_hp+')':'')],['DRU',druTeks(p.dru,1)],['Lubang',lubangTeks(h2).replace(/<[^>]+>/g,'')],['Lokasi Rawan',rawanTeks(h2,1)]];
    var foto=function(x,y,w2,h3){if(f)e.push({t:'img',x:x,y:y,w:w2,h:h3,data:f});else e.push(eKotak(x,y,w2,h3,'D9D9D9'),eTeks(x,y,w2,h3,'foto posko belum ada',{size:10,italic:true,color:'7F7F7F',align:'center',valign:'middle'}));};
    var tabel=function(x,y,w2,rh,lw,sz){baris.forEach(function(r,k){var yy=y+k*rh;e.push(eKotak(x,yy,lw,rh,'F2F2F2',{line:'FFFFFF',lw:1}),eKotak(x+lw,yy,w2-lw,rh,k%2?'FFFFFF':'FBE5D6',{line:'FFFFFF',lw:1}),eTeks(x+0.05,yy,lw-0.08,rh,r[0],{size:sz,color:'262626',valign:'middle'}),eTeks(x+lw+0.05,yy,w2-lw-0.1,rh,trunc(r[1],i===4?80:70),{size:sz,color:'262626',valign:'middle'}));});};
    e.push(eKotak(s.x-0.06,s.y-0.06,s.w+0.12,s.h+0.12,'FFFFFF',{line:'D9D9D9',lw:0.75}));
    if(s.v){foto(s.x,s.y,s.w,1.75);e.push(eKotak(s.x,s.y+1.78,s.w,0.36,hd),eTeks(s.x,s.y+1.78,s.w,0.36,p.ppk+' Provinsi NTT',{size:12,bold:true,color:'FFFFFF',align:'center',valign:'middle'}));tabel(s.x,s.y+2.16,s.w,0.49,1.1,9);}
    else{foto(s.x,s.y,2.1,s.h);e.push(eKotak(s.x+2.16,s.y,s.w-2.16,0.34,hd),eTeks(s.x+2.16,s.y,s.w-2.16,0.34,p.ppk+' Provinsi NTT',{size:12,bold:true,color:'FFFFFF',align:'center',valign:'middle'}));tabel(s.x+2.16,s.y+0.36,s.w-2.16,0.5,1.0,9);}});
  S.push(e);
  if(sisa.length){e=latarIsi(C,'POSKO & SIAGA BENCANA · '+nmK,J(jd[0],jd[1]+' (lanjutan)'));
    e.push(eTabel(0.9,1.6,['PPK','Posko','Lokasi','CP Posko','DRU','Lubang','Lokasi rawan'],[1.2,3.2,3.6,2.9,2.0,2.8,2.6],sisa.map(function(p){var h2=pskHitung(p,D.T);return [p.ppk,p.nama,(p.ruas||'')+(p.sta?' STA '+p.sta:''),(p.cp_nama||'')+(p.cp_hp?' ('+p.cp_hp+')':''),druTeks(p.dru,1),lubangTeks(h2).replace(/<[^>]+>/g,''),rawanTeks(h2,1)];}),{size:11,rowH:0.6}));S.push(e);}
  return S;}
/* ===== v4.11: titik longsoran (bagian Kemantapan) */
function slideLongsor(C,D,nmK,TA){
  var e=latarIsi(C,'KONDISI KEMANTAPAN · '+nmK,J('TITIK LONGSORAN','TA. '+TA));
  if(!D||!D.A.length){e.push(eTeks(1.2,3,17,1,D?'Tidak ada titik longsoran pada cakupan ini.':'Data titik longsoran (KMZ) belum tersedia di SASANDO.',{size:22,color:PR.A}));return e;}
  var A=D.A,n=function(s){return A.filter(function(t){return t.st===s;}).length;};
  e.push(eKotak(0.9,1.55,5.3,8.6,'FFFFFF',{alpha:0.88,r:0.1}),{t:'img',x:1.0,y:1.6,w:5.1,h:5.1,data:D.pie},eTeks(1.0,3.6,5.1,1.1,[{s:String(A.length),size:34},{s:'titik',br:1,size:15,bold:false}],{bold:true,color:PR.N,align:'center',valign:'middle'}));
  e.push(eTabel(1.05,6.8,['Status','Titik','%'],[2.85,0.95,1.2],LSR_ST.map(function(s){return [{v:'■ '+LSR_N[s],c:LSR_C[s].slice(1),b:1},String(n(s)),f2(n(s)/A.length*100,1)];}),{size:12,rowH:0.44,rata:['l','r','r']}));
  var G=lsrGrup(A,function(t){return t.ppk;}).sort(function(a,b){return a.nama.localeCompare(b.nama);}),tot={nama:'Total',n:A.length,p:A.reduce(function(s,t){return s+(t.p||0);},0),s:{}};LSR_ST.forEach(function(s){tot.s[s]=n(s);});
  e.push(eTabel(6.6,1.6,['PPK','Permanen','Semi perm.','Sementara','Belum ditangani','Belum diisi','Total','Panjang (m)'],[1.55,1.45,1.5,1.5,1.95,1.45,1.15,1.75],
    G.map(function(x){return [{v:x.nama,b:1}].concat(LSR_ST.map(function(s){return s==='belum'&&x.s[s]?{v:String(x.s[s]),b:1,c:PR.M}:String(x.s[s]||'–');})).concat([{v:String(x.n),b:1},f2(x.p,0)]);})
    .concat([[{v:'Total',b:1}].concat(LSR_ST.map(function(s){return {v:String(tot.s[s]),b:1};})).concat([{v:String(tot.n),b:1},{v:f2(tot.p,0),b:1}])]),{size:12,rowH:0.44,rata:['l','r','r','r','r','r','r','r']}));
  var B=A.filter(function(t){return t.st==='belum';}).sort(function(a,b){return (b.p||0)-(a.p||0);}),yb=1.6+0.45+(G.length+1)*0.44+0.35;
  e.push(eKotak(6.6,yb,12.3,0.5,PR.M),eTeks(6.75,yb,12,0.5,'BELUM DITANGANI ('+B.length+' titik)'+(B.length>10?' – 10 terpanjang':''),{size:15,bold:true,color:'FFFFFF',valign:'middle'}));
  if(B.length)e.push(eTabel(6.6,yb+0.55,['No','Lokasi','Ruas','PPK','Panjang (m)','Rencana · DED'],[0.5,3.3,3.3,1.0,1.2,3.0],B.slice(0,10).map(function(t,i){var x=t.isi||{};return [String(i+1),trunc(lsrJudul(t),38),trunc(lsrRuasNama(t),38),(t.ppk||'–').replace('PPK ',''),t.p?f2(t.p,0):'–',{v:trunc((x.rencana?x.rencana+(x.rencana_tahun?' '+x.rencana_tahun:''):'–')+(x.ded?' · DED '+x.ded.toLowerCase():'')+(x.survei_p2jn==='Ya'?' · disurvei':''),44),c:x.rencana?PR.N:PR.A}];}),{size:11,rowH:0.38,rata:['c','l','l','c','r','l'],kepala:{fill:'BDD7EE',color:PR.N}}));
  else e.push(eTeks(6.75,yb+0.6,12,0.6,'Tidak ada titik berstatus belum ditangani.',{size:15,italic:true,color:PR.A}));
  e.push(eTeks(0.9,10.25,13,0.4,'Sumber: KMZ Monitoring Longsoran PJN 2 NTT. "Belum diisi" = jenis penanganan kosong di KMZ.',{size:11,italic:true,color:'404040'}));
  return e;}
/* ===== v4.11: KIBIMA (3 slide) */
var KB_Q={Q1:'Dokumen < 80%',Q2:'Belum ada personel UKI tervalidasi',Q3:'Permasalahan belum ditanggapi > 14 hari',Q4:'Denda / kritis / putus / daftar hitam'};
function slideKibima(C,D,cak,sat,nmK,TA){var S=[],t=D.tot,pc=t.keb?t.real/t.keb*100:0;
  var e=latarIsi(C,'KIBIMA · SATKER PJN WILAYAH II NTT',J('STATUS PENGUNGGAHAN DOKUMEN','KIBIMA'));e=e.concat(pil(0.97,1.55,'Data KIBIMA '+kbTgl(),6.2));
  e.push(eKotak(0.9,2.35,13.4,5.75,'FFFFFF',{alpha:0.9,r:0.1}),{t:'img',x:1.0,y:2.4,w:13.2,h:5.65,data:D.img});
  e.push(eTabel(0.9,8.3,[''].concat(D.L.map(function(g){return g.nama;})),[2.2].concat(D.L.map(function(){return 11.2/D.L.length;})),
    [[{v:'■ Terupload',c:PR.N,b:1}].concat(D.L.map(function(g){return String(g.real);})),[{v:'■ Sisa',c:'BF9000',b:1}].concat(D.L.map(function(g){return String(Math.max(0,g.keb-g.real));})),
     [{v:'% terupload',b:1}].concat(D.L.map(function(g){var v=g.keb?g.real/g.keb*100:null;return {v:v==null?'–':f2(v,1)+'%',b:1,c:v!=null&&v<80?PR.M:PR.N};}))],{size:12,rowH:0.42,rata:['l'].concat(D.L.map(function(){return 'r';}))}));
  e.push(eKotak(14.8,2.35,4.4,4.4,PR.Y,{r:0.15}),eTeks(14.8,2.6,4.4,0.7,'Dokumen Terupload',{size:20,bold:true,color:PR.N,align:'center'}),eTeks(14.8,3.4,4.4,1.3,t.real+'/'+t.keb,{size:40,bold:true,color:PR.N,align:'center',valign:'middle'}),
    eTeks(14.8,4.75,4.4,0.8,'('+f2(pc,1)+'%)',{size:30,bold:true,color:PR.N,align:'center'}),eTeks(14.8,5.7,4.4,0.8,'seluruh Satker PJN II NTT',{size:13,color:PR.N,align:'center'}));
  S.push(e);
  // 2. kinerja & kepatuhan per PPK
  var P=M.paket.filter(function(p){return (sat||p.ppk===cak)&&kbP(p.kode);}),G={},urut=[];
  P.forEach(function(p){var o=kbP(p.kode),n=ppkPendek(p.ppk);if(!G[n]){G[n]={n:0,keb:0,real:0,uki:0,kpi:0,q:0,den:0,perm:0};urut.push(n);}var g=G[n];g.n++;g.keb+=o.dokKeb;g.real+=o.dokReal;g.uki+=o.uki;g.kpi+=o.kpi.total;g.q+=p.flags.filter(function(c){return /^Q\d/.test(c);}).length;if(o.denda||o.kritis||o.putus)g.den++;if(o.perm&&!o.tanggap)g.perm++;});
  urut.sort(function(a,b){return urutPPK(a)-urutPPK(b);});
  e=latarIsi(C,'KIBIMA · '+nmK,J('KINERJA & KEPATUHAN','PER PPK'));e=e.concat(pil(0.97,1.55,'Data KIBIMA '+kbTgl(),6.2));
  if(!urut.length)e.push(eTeks(1.2,3,17,1,'Tidak ada paket yang cocok dengan data KIBIMA.',{size:22,color:PR.A}));
  else{var R=urut.map(function(n){var g=G[n],v=g.keb?g.real/g.keb*100:null,kp=g.n?g.kpi/g.n:0;return [{v:n,b:1},String(g.n),{v:v==null?'–':f2(v,1)+'%',b:1,c:v!=null&&v<80?PR.M:PR.N},g.real+'/'+g.keb,{v:String(g.uki),c:g.uki?PR.N:PR.M},{v:f2(kp,1),b:1,c:kp<70?PR.M:PR.N},{v:String(g.q),c:g.q?PR.M:PR.N},{v:String(g.den),c:g.den?PR.M:PR.N},{v:String(g.perm),c:g.perm?PR.M:PR.N}];});
    e.push(eTabel(0.9,2.45,['PPK','Paket','% Dokumen','Terupload / dibutuhkan','Personel UKI valid','KPI KIBIMA (rata-rata)','Peringatan KIBIMA','Denda / kritis','Permasalahan belum ditanggapi'],[1.7,1.0,1.6,2.4,1.9,2.3,2.0,1.6,3.6],R,{size:13,rowH:0.55,headH:0.8,rata:['l','c','r','c','c','r','c','c','c']}));
    var img=grafikPng({type:'bar',data:{labels:urut,datasets:[{label:'KPI KIBIMA',data:urut.map(function(n){return G[n].n?G[n].kpi/G[n].n:0;}),backgroundColor:'#1F3864'},{label:'% dokumen',data:urut.map(function(n){return G[n].keb?G[n].real/G[n].keb*100:0;}),backgroundColor:'#E8A317'}]},
      options:{plugins:{legend:{position:'bottom',labels:{font:{size:20}}}},scales:{x:{ticks:{font:{size:20}}},y:{min:0,max:100,ticks:{font:{size:18}}}}}},1800,560);
    var yi=2.45+0.8+R.length*0.55+0.3,hi=Math.min(5.6,10.2-yi);e.push(eKotak(0.9,yi,18.1,hi,'FFFFFF',{alpha:0.9,r:0.1}),{t:'img',x:1.0,y:yi+0.05,w:17.9,h:hi-0.1});e[e.length-1].data=img;}
  e.push(eTeks(0.9,10.3,13,0.4,'Peringatan KIBIMA (Q1–Q4) hanya pengingat, tidak mengurangi skor kesehatan. Kelengkapan dokumen masuk peringkat PPK (bobot '+((M.peringkatBobot||{}).kib||10)+'%).',{size:11,italic:true,color:'404040'}));
  S.push(e);
  // 3. paket perlu tindakan (bila ada)
  var T=P.filter(function(p){return p.flags.some(function(c){return /^Q\d/.test(c);});}).sort(function(a,b){return urutPPK(ppkPendek(a.ppk))-urutPPK(ppkPendek(b.ppk))||String(a.kode).localeCompare(String(b.kode));});
  var per=11,hal=Math.ceil(T.length/per);
  for(var i=0;i<hal;i++){e=latarIsi(C,'KIBIMA · '+nmK,J('PAKET PERLU TINDAKAN','KIBIMA'+(hal>1?' ('+(i+1)+'/'+hal+')':'')));e=e.concat(pil(0.97,1.55,T.length+' paket · data KIBIMA '+kbTgl(),7.2));
    e.push(eTabel(0.9,2.45,['Kode','Paket','PPK','Dokumen','UKI','Temuan KIBIMA','Permasalahan / tanggapan'],[0.9,5.0,1.2,1.6,0.8,4.6,4.0],T.slice(i*per,(i+1)*per).map(function(p){var o=kbP(p.kode),v=kbPct(o);
      return [{v:p.kode,b:1},trunc(p.nama,70),ppkPendek(p.ppk).replace('PPK ',''),{v:(v==null?'–':f2(v,0)+'%')+' ('+o.dokReal+'/'+o.dokKeb+')',c:v!=null&&v<80?PR.M:PR.N},{v:String(o.uki),c:o.uki?PR.N:PR.M},
        {v:p.flags.filter(function(c){return /^Q\d/.test(c);}).map(function(c){return c+' '+KB_Q[c];}).join('; '),c:PR.M},o.perm?trunc(o.perm,70)+(o.tanggap?' → ditanggapi':' → belum ditanggapi'):'–'];}),{size:11,rowH:0.66,rata:['c','l','c','c','c','l','l']}));
    S.push(e);}
  return S;}
/* ===== v4.11: jembatan bottleneck */
function slideBottleneck(C,D,cak,nmK,TA){var S=[],B=D.B,per=7,hal=1,ttl=J('JEMBATAN','BOTTLENECK'),LP=B.L.slice().sort(function(a,b){return a.lb-b.lb||(+b.j.k||0)-(+a.j.k||0)||(b.j.p||0)-(a.j.p||0);});   // v4.16: 1 slide, 7 prioritas terburuk (lebar tersempit, kondisi terburuk, terpanjang)
  for(var h=0;h<hal;h++){var e=latarIsi(C,'KONDISI JEMBATAN · '+nmK,hal>1?J('JEMBATAN BOTTLENECK',h?'(lanjutan '+(h+1)+'/'+hal+')':'(1/'+hal+')'):ttl);
    e.push(eKotak(0.9,1.5,8.4,8.75,'FFFFFF',{alpha:0.88,r:0.1}),{t:'img',x:1.0,y:1.55,w:4.4,h:4.4,data:D.pie});
    e.push(eTabel(5.5,2.0,['Lebar lantai','Jml'],[2.6,1.0],BN_K.map(function(k){return [{v:'■ '+BN_N[k],c:BN_C[k].slice(1),b:1},String(B.tot.c[k])];}),{size:11,rowH:0.4,rata:['l','r']}));
    e.push(eTeks(5.5,4.55,3.7,1.2,[{s:String(B.L.length),size:30,color:PR.M},{s:' jembatan < '+f2(B.bt,1)+' m',size:14,bold:false}],{bold:true,color:PR.N}));
    var ty=6.1,rh=0.4,lb=[1.35,1.05,1.05,1.05,1.05,1.2,1.0];
    e.push(eTabel(1.0,ty,['PPK','> 7 m','6–7 m','5–6 m','< 5 m','Tdk ada','Total'],lb,B.G.map(function(x){return [{v:x.nama,b:1},String(x.c.a),String(x.c.b),String(x.c.c),{v:String(x.c.d),b:1,c:x.c.d?PR.M:PR.N},String(x.c.n),{v:String(x.n),b:1}];})
      .concat([[{v:'Total',b:1},{v:String(B.tot.c.a),b:1},{v:String(B.tot.c.b),b:1},{v:String(B.tot.c.c),b:1},{v:String(B.tot.c.d),b:1,c:PR.M},{v:String(B.tot.c.n),b:1},{v:String(B.tot.n),b:1}]]),{size:11,rowH:rh,headH:0.45,rata:['l','r','r','r','r','r','r']}));
    var tw=lb.reduce(function(a,b){return a+b;},0);
    B.G.forEach(function(x,i){if(!x.bn)return;var y=ty+0.45+i*rh;e.push(eKotak(0.97,y-0.02,tw+0.06,0.05,PR.M),eKotak(0.97,y+rh-0.03,tw+0.06,0.05,PR.M),eKotak(0.97,y-0.02,0.05,rh+0.04,PR.M),eKotak(1.0+tw-0.02,y-0.02,0.05,rh+0.04,PR.M));});
    e.push(eTeks(1.0,ty+0.45+(B.G.length+1)*rh+0.1,8.2,0.6,'Bingkai merah = PPK dengan jembatan bottleneck. Sumber lebar: BMS'+(B.kur?' + kurasi':'')+'; tanpa box/deker.',{size:10,italic:true,color:'404040'}));
    var L=LP.slice(0,per);if(LP.length>per)e.push(eTeks(9.6,10.42,9.6,0.4,'+'+(LP.length-per)+' jembatan bottleneck lain – lihat menu Kondisi jembatan di SASANDO',{size:10.5,italic:true,color:'404040',align:'right'}));
    if(!L.length)e.push(eTeks(9.7,3,9.5,1,'Tidak ada jembatan dengan lebar lantai < '+f2(B.bt,1)+' m.',{size:20,color:PR.A}));
    L.forEach(function(d,i){var j=d.j,r=d.r,y=1.5+i*1.27,F=(D.foto[j.id]||[]);
      e.push(eKotak(9.6,y,9.6,1.2,'FFFFFF',{alpha:0.9,line:'D9D9D9',lw:0.75}),eKotak(9.6,y,0.09,1.2,PR.M));
      e.push(eTeks(9.78,y+0.03,4.6,0.42,(h*per+i+1)+'. '+trunc(j.n,34),{size:13,bold:true,color:PR.N}),
        eTeks(9.78,y+0.42,4.6,0.78,[{s:'Lebar '+f2(d.lb,1)+' m',bold:true,color:PR.M},{s:' · '+ppkPendek(j.ppk||'')+' · P '+f2(j.p,1)+' m',color:'404040'},{s:(r.status_ded?'DED: '+r.status_ded:'')+(r.usulan_lebar?(r.status_ded?' · ':'')+'usulan '+(r.usulan_panjang||'–')+' × '+r.usulan_lebar+' m':'')||(r.bangunan_atas||j.ba||''),br:1,color:'595959'}],{size:10.5}));
      for(var q=0;q<4;q++){var x=14.45+q*1.17,f=F[q];if(f)e.push({t:'img',x:x,y:y+0.1,w:1.12,h:1.0,data:f,fit:'isi'});else e.push(eKotak(x,y+0.1,1.12,1.0,'E7E6E6'),eTeks(x,y+0.1,1.12,1.0,'foto',{size:9,italic:true,color:'8C8C8C',align:'center',valign:'middle'}));}});
    S.push(e);}
  return S;}
function tgP(s){if(!s)return '–';var d=new Date(String(s).slice(0,10)+'T00:00:00');return ('0'+d.getDate()).slice(-2)+'-'+BLN[d.getMonth()]+'-'+String(d.getFullYear()).slice(2);}
/* v6.20: Summary paket – 1 slide padat. Data SASANDO; bagian kosong diberi tanda. Semua elemen dapat diedit di PowerPoint. */
var TKN_KOSONG='Tidak ada data di SASANDO';
function tknSta(s){var m=String(s||'').trim().match(/^(\d+)\s*\+\s*(\d+(?:[.,]\d+)?)$/);if(m)return +m[1]*1000+ +m[2].replace(',','.');return NaN;}
function tknStaTeks(n){var k=Math.floor(n/1000),r=Math.round(n-k*1000);return k+'+'+('00'+r).slice(-3);}
function tknKoord(s){var a=String(s||'').split(',').map(function(v){return parseFloat(v);});return a.length===2&&Math.abs(a[0])<=12&&a[1]>100?a:null;}
function tknUrai(d){d=d||{};var baris=function(s){return String(s||'').split('\n').map(function(b){return b.split(';').map(function(v){return v.trim();});}).filter(function(a){return a[0];});};
  var angka=function(v){var n=parseFloat(String(v||'').replace(',','.'));return isNaN(n)?null:n;};
  return {seg:baris(d.segmen).map(function(a){return {a:tknSta(a[0]),b:tknSta(a[1]),ta:a[0]||'',tb:a[1]||'',ka:tknKoord(a[2]),kb:tknKoord(a[3]),kat:a[2]||'',kbt:a[3]||''};}),
    lapis:baris(d.lapis).map(function(a){return {nama:a[0],ok:String(a[1]||'').split(',').map(function(r){var p=r.split('-');return {a:tknSta(p[0]),b:tknSta(p[1])};}).filter(function(r){return r.b>r.a;})};}),
    jad:baris(d.jadwal).map(function(a){return {m:a[0],rf:angka(a[1]),af:angka(a[2]),rk:angka(a[3]),ak:angka(a[4])};}),
    item:baris(d.item).map(function(a){return a[0];})};}
function tknFotoCari(L,re){var F=L.filter(function(f){return re.test(String(f.ket||''));}).sort(function(a,b){return String(tglFoto(b)).localeCompare(String(tglFoto(a)));});return F[0]||null;}
function tknRe(s){return String(s).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}
/* peta: ubin OpenStreetMap; garis segmen + titik quarry/AMP terdekat */
function tknPeta(seg,garis,W,H){var G=seg.filter(function(s){return s.ka&&s.kb;});
  var Ln=(garis||[]).filter(function(l){return l&&l.length>1;});if(!Ln.length)Ln=G.map(function(s){return [s.ka,s.kb];});if(!Ln.length)return Promise.resolve(null);
  var mat=[];try{['quarry','amp'].forEach(function(j){((PETA&&PETA[j])||[]).forEach(function(o){var la=+(o.lat!=null?o.lat:(o.ll||[])[0]),lo=+(o.lon!=null?o.lon:(o.ll||[])[1]);if(!isFinite(la)||!isFinite(lo))return;var d=Math.hypot(la-Ln[0][0][0],lo-Ln[0][0][1]);if(d<0.15)mat.push({j:j,la:la,lo:lo,d:d,n:o.n||o.nama||j.toUpperCase()});});});}catch(e){if(typeof sasCatch=='function')sasCatch('ext_paparan',e);}
  mat=mat.sort(function(a,b){return a.d-b.d;}).slice(0,3);
  var P=[];Ln.forEach(function(l){P=P.concat(l);});G.forEach(function(s){P.push(s.ka,s.kb);});mat.forEach(function(m){P.push([m.la,m.lo]);});
  var X=function(lo,z){return (lo+180)/360*256*Math.pow(2,z);},Y=function(la,z){var r=la*Math.PI/180;return (1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*256*Math.pow(2,z);};
  var lo=P.map(function(p){return p[1];}),la=P.map(function(p){return p[0];}),z=16,x0,x1,y0,y1;
  for(;z>5;z--){x0=X(Math.min.apply(null,lo),z);x1=X(Math.max.apply(null,lo),z);y0=Y(Math.max.apply(null,la),z);y1=Y(Math.min.apply(null,la),z);if(x1-x0<W*0.75&&y1-y0<H*0.7)break;}
  var ox=(x0+x1)/2-W/2,oy=(y0+y1)/2-H/2,c=document.createElement('canvas');c.width=W;c.height=H;var g=c.getContext('2d');g.fillStyle='#E8EEF2';g.fillRect(0,0,W,H);
  var T=[];for(var tx=Math.floor(ox/256);tx<=Math.floor((ox+W)/256);tx++)for(var ty=Math.floor(oy/256);ty<=Math.floor((oy+H)/256);ty++)T.push([tx,ty]);
  return Promise.all(T.map(function(t){return new Promise(function(ok){var im=new Image(),w=setTimeout(ok,6000);im.crossOrigin='anonymous';im.onload=function(){clearTimeout(w);g.drawImage(im,t[0]*256-ox,t[1]*256-oy);ok();};im.onerror=function(){clearTimeout(w);ok();};im.src='https://tile.openstreetmap.org/'+z+'/'+t[0]+'/'+t[1]+'.png';});})).then(function(){
    var px=function(p){return [X(p[1],z)-ox,Y(p[0],z)-oy];};g.lineCap='round';g.lineJoin='round';
    Ln.forEach(function(l){[['#fff',11],['#E8A317',7]].forEach(function(v){g.strokeStyle=v[0];g.lineWidth=v[1];g.beginPath();l.forEach(function(q,i){var a=px(q);if(i)g.lineTo(a[0],a[1]);else g.moveTo(a[0],a[1]);});g.stroke();});});
    G.forEach(function(s,i){var a=px(s.ka),b=px(s.kb);[a,b].forEach(function(q){g.fillStyle='#DC2626';g.beginPath();g.arc(q[0],q[1],6,0,7);g.fill();});
      g.font='bold 17px Arial';g.lineWidth=4;g.strokeStyle='#fff';g.fillStyle='#111';[[a,'Seg '+(i+1)+' '+s.ta],[b,s.tb]].forEach(function(q){g.strokeText(q[1],q[0][0]+7,q[0][1]-5);g.fillText(q[1],q[0][0]+7,q[0][1]-5);});});
    mat.forEach(function(m){var q=px([m.la,m.lo]);g.fillStyle=m.j==='amp'?'#1D4ED8':'#B45309';g.beginPath();g.arc(q[0],q[1],7,0,7);g.fill();g.font='bold 15px Arial';g.lineWidth=4;g.strokeStyle='#fff';var t=(m.j==='amp'?'AMP ':'Quarry ')+trunc(m.n,22);g.strokeText(t,q[0]+10,q[1]+5);g.fillText(t,q[0]+10,q[1]+5);});
    g.font='11px Arial';g.fillStyle='#000';g.textAlign='right';g.fillText('© OpenStreetMap',W-6,H-6);
    try{return c.toDataURL('image/jpeg',0.88);}catch(e){return null;}});}
/* kumpulkan bahan satu paket */
function tknSiapkan(o){var p=o.p;
  return new Promise(function(res){if(!GS){res(window._TKN_UJI||{});return;}ftPanggil('getTeknisPaket',[p.kode]).then(function(s){res(JSON.parse(s||'{}'));}).catch(function(){res({});});})
    .then(function(d){o.tk=tknUrai(d);return ftPanggil('getFoto',[p.kode]).then(function(s){return (JSON.parse(s).daftar)||[];}).catch(function(){return [];});})
    .then(function(L){var items=o.tk.item.length?o.tk.item.slice(0,3):[];
      var baris=items.map(function(n){return {nama:n,f:['0','50','100'].map(function(v){return tknFotoCari(L,new RegExp(tknRe(n)+'.*(^|[^0-9])'+v+'\\s*%','i'));})};});
      var tip=tknFotoCari(L,/tipikal/i),lain=L.length?pilihTerbaik(L.filter(function(f){return !/tipikal/i.test(f.ket||'');}),3):[];
      var perlu=[];baris.forEach(function(b){b.f.forEach(function(f){if(f)perlu.push(f);});});if(!baris.length)perlu=lain.slice();if(tip)perlu.push(tip);
      return (perlu.length?ftGambar(perlu.map(function(f){return f.id;}),800):Promise.resolve({})).then(function(img){
        var pot=function(f,r){return f&&img[f.id]?potongGambar(img[f.id],r,500).catch(function(){return null;}):Promise.resolve(null);};
        return Promise.all(baris.map(function(b){return Promise.all(b.f.map(function(f){return pot(f,1.77);})).then(function(F){return {nama:b.nama,img:F};});})).then(function(B){o.dok=B;
          return Promise.all(lain.map(function(f){return pot(f,1.77);}));}).then(function(F){o.foto=F;o.tip=tip&&img[tip.id]?img[tip.id]:null;});});})
    .then(function(){return new Promise(function(res){muatPeta(function(){res();});});})
    .then(function(){return window.qrcode?null:muatSkrip(['https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js']).catch(function(){});})
    .then(function(){try{o.garis=garisPaket(p.kode);}catch(e){o.garis=[];}return tknPeta(o.tk.seg,o.garis,620,330).then(function(u){o.peta=u;}).catch(function(){o.peta=null;});});}
/* v6.21: QR, garis waktu kontrak, status foto progres iEmon */
function tknQr(teks){try{var q=qrcode(0,'M');q.addData(teks);q.make();var n=q.getModuleCount(),u=8,c=document.createElement('canvas');c.width=c.height=(n+4)*u;var g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.fillStyle='#000';
  for(var r=0;r<n;r++)for(var k=0;k<n;k++)if(q.isDark(r,k))g.fillRect((k+2)*u,(r+2)*u,u,u);return c.toDataURL('image/png');}catch(e){return null;}}
function tknTautanPeta(o){var s=((o.tk&&o.tk.seg)||[]).filter(function(x){return x.ka;})[0],q=s?s.ka:((o.garis||[]).filter(function(l){return l&&l.length;})[0]||[])[0];return q?'https://www.google.com/maps/search/?api=1&query='+q[0].toFixed(6)+','+q[1].toFixed(6):null;}
function tknWaktu(e,k,d,x,y,w,N,M2){var T=[['Kontrak',k.tglKontrak],['SPMK',k.tglSpmk],['Hari ini',d],['PHO',k.selesai]].map(function(a){var t=a[1]?new Date(a[1]):null;return {n:a[0],t:t&&!isNaN(t)?t:null};});
  e.push(eTeks(x,y,w,0.2,'Garis waktu kontrak'+(T.filter(function(a){return !a.t;}).length?' · belum ada: '+T.filter(function(a){return !a.t;}).map(function(a){return a.n;}).join(', '):''),{size:9,bold:true,color:N}));
  var A=T.filter(function(a){return a.t;});if(A.length<2)return;var mn=Math.min.apply(null,A.map(function(a){return +a.t;})),mx=Math.max.apply(null,A.map(function(a){return +a.t;}));if(!(mx>mn))return;
  var x0=x+0.55,L=w-1.1,px=function(t){return x0+(t-mn)/(mx-mn)*L;},ly=y+0.56;e.push(eKotak(x0,ly,L,0.05,'BFBFBF'));
  var now=T[2].t,s=T[1].t||T[0].t;if(now&&s&&now>s)e.push(eKotak(px(+s),ly,px(+now)-px(+s),0.05,N));
  A.forEach(function(a){var i=T.indexOf(a),atas=i===0||i===2,cx=px(+a.t),war=i===2?M2:i===3?'16A34A':N;e.push(eKotak(cx-0.05,ly-0.05,0.1,0.15,war),eTeks(cx-0.55,atas?y+0.22:y+0.66,1.1,0.26,a.n+' '+a.t.getDate()+'/'+(a.t.getMonth()+1)+'/'+String(a.t.getFullYear()).slice(2),{size:7.5,bold:i===2,color:war,align:'center'}));});}
function tknFotoIemon(e,p,x,y,w,N){var F=(M.ekstra||{}).foto,a=F&&F.paket&&F.paket[p.kode],D=(F&&F.f&&F.f[p.kode])||[];
  e.push(eTeks(x,y,1.45,0.38,'Foto iEmon',{size:9,bold:true,color:N,valign:'middle'}));
  if(!a){e.push(eTeks(x+1.5,y,w-1.5,0.38,TKN_KOSONG,{size:9,italic:true,color:'7F7F7F',valign:'middle'}));return;}
  var cw=(w-1.5)/5;[0,25,50,75,100].forEach(function(q,i){var ada=!!a[i],perlu=p.fis>=q&&(i===0||p.fis>0),t=D[i]&&D[i].t?new Date(D[i].t):null,cx=x+1.5+i*cw;
    e.push(eKotak(cx,y,cw-0.05,0.38,ada?'DCFCE7':perlu?'FDE2E2':'F2F2F2'),eTeks(cx,y,cw-0.05,0.38,q+'% '+(ada?(t&&!isNaN(t)?t.getDate()+'/'+(t.getMonth()+1):'ada'):'belum'),{size:8,bold:ada,color:ada?'166534':perlu?'B91C1C':'7F7F7F',align:'center',valign:'middle'}));});}
/* pemeriksaan sebelum paparan dibuat */
function tknCek(L){var out=[];(L||[]).forEach(function(o){var t=o.tk;if(!t)return;var m=[];
    t.seg.forEach(function(s,i){var n='segmen '+(i+1);if(!(s.b>s.a))m.push(n+': STA akhir tidak lebih besar dari STA awal');if(!s.ka||!s.kb)m.push(n+': koordinat belum lengkap/salah');else if(s.ka[0]===s.kb[0]&&s.ka[1]===s.kb[1])m.push(n+': koordinat awal = akhir');
      if(i&&s.a<t.seg[i-1].b)m.push(n+': tumpang tindih dengan segmen '+i);});
    if(!t.seg.length)m.push('segmen belum diisi');if(!t.jad.length)m.push('jadwal mingguan belum diisi (dipakai kurva bulanan)');if(!o.tip)m.push('foto "tipikal" belum ada');if(!t.item.length)m.push('item dokumentasi belum diisi');
    (o.dok||[]).forEach(function(b){if(b.img.some(function(x){return !x;}))m.push('foto 0/50/100% "'+b.nama+'" belum lengkap');});
    if(m.length)out.push(o.p.kode+': '+m.join('; '));});return out;}
function slideExsum(C,o){
  var p=o.p,k=o.k||{},A=C.A,e=[],N=PR.N,d=new Date(M.tglData),t=o.tk||tknUrai({}),ab='7F7F7F';
  var kosong=function(x,y,w,h,apa){e.push(eKotak(x,y,w,h,'F2F2F2',{line:'BFBFBF',lw:0.75}),eTeks(x,y,w,h,(apa?apa+'\n':'')+TKN_KOSONG,{size:9,italic:true,color:ab,align:'center',valign:'middle'}));};
  var judul=function(x,y,w,s){e.push(eKotak(x,y,w,0.3,N),eTeks(x,y,w,0.3,s,{size:10.5,bold:true,color:'FFFFFF',align:'center',valign:'middle'}));};
  e.push(eKotak(0,0,20,11.25,'FFFFFF'),eKotak(0,0,20,0.72,N),eKotak(0,0.72,20,0.06,PR.Y));
  e.push(eTeks(0.2,0.02,3.4,0.68,[{s:'SUMMARY PAKET'},{s:d.getDate()+' '+BLN[d.getMonth()]+' '+d.getFullYear(),br:1,size:10}],{size:13,bold:true,color:PR.Y,valign:'middle'}));
  e.push(eTeks(3.6,0.02,13.2,0.68,trunc(p.nama,110),{size:17,bold:true,color:'FFFFFF',align:'center',valign:'middle'}));
  e.push(A.logo_kemenpu?eKotak(16.95,0.06,2.9,0.6,'FFFFFF'):eKotak(16.95,0.06,2.9,0.6,N),A.logo_kemenpu?{t:'img',x:17.05,y:0.1,w:2.7,h:0.52,data:A.logo_kemenpu}:eTeks(16.95,0.06,2.9,0.6,'KEMENTERIAN PU',{size:11,bold:true,color:'FFFFFF',align:'center',valign:'middle'}));
  /* kiri */
  var lx=0.15,lw=6.0;judul(lx,0.86,lw,'Peta Lokasi');
  if(o.peta)e.push({t:'img',x:lx,y:1.18,w:lw,h:3.1,data:o.peta,fit:'isi'});else kosong(lx,1.18,lw,3.1,'Koordinat segmen');
  [['Kartu paket','https://sasando-pu.github.io/?paket='+encodeURIComponent(p.kode)],['Google Maps',tknTautanPeta(o)]].filter(function(q){return q[1];}).forEach(function(q,i){var u=window.qrcode?tknQr(q[1]):null;if(!u)return;var x=lx+lw-1.0-i*1.0,y=1.22;e.push(eKotak(x,y,0.95,1.15,'FFFFFF'),{t:'img',x:x+0.04,y:y+0.02,w:0.87,h:0.87,data:u},eTeks(x,y+0.9,0.95,0.22,q[0],{size:7,bold:true,color:N,align:'center'}));});
  if(t.seg.length)e.push(eTabel(lx,4.36,['STA Awal','STA Akhir','Panjang (m)','Koordinat Awal','Koordinat Akhir'],[0.8,0.8,0.8,1.8,1.8],t.seg.slice(0,3).map(function(s){return [s.ta,s.tb,s.b>s.a?rb(s.b-s.a):'–',s.kat||'–',s.kbt||'–'];}),{size:8,rowH:0.27,headH:0.3,rata:['c','c','c','c','c']}));
  else if((o.garis||[]).some(function(l){return l.length>1;})){var Gl=o.garis.filter(function(l){return l.length>1;}),km=function(l){return l.reduce(function(a,q,i){return i?a+kmJ(l[i-1],q):0;},0);},ko=function(q){return q[0].toFixed(5)+', '+q[1].toFixed(5);};
    var tot2=Gl.reduce(function(a,l){return a+km(l);},0),br=Gl.length<=3?Gl.map(function(l,i){return ['Bagian '+(i+1),f2(km(l))+' km',ko(l[0]),ko(l[l.length-1])];}):[[Gl.length+' bagian',f2(tot2)+' km',ko(Gl[0][0]),ko(Gl[Gl.length-1][Gl[Gl.length-1].length-1])]];
    e.push(eTabel(lx,4.36,['Lokasi (peta SASANDO)','Panjang','Koordinat Awal','Koordinat Akhir'],[1.5,0.9,1.8,1.8],br,{size:8,rowH:0.27,headH:0.3,rata:['c','c','c','c']}));
    e.push(eTeks(lx,5.3,lw,0.24,'STA segmen: '+TKN_KOSONG,{size:8,italic:true,color:ab}));}
  else kosong(lx,4.36,lw,1.1,'Segmen penanganan');
  judul(lx,5.6,lw,'Potongan Tipikal');if(o.tip)e.push({t:'img',x:lx,y:5.92,w:lw,h:1.38,data:o.tip});else kosong(lx,5.92,lw,1.38,'Gambar tipikal');
  var kp=[['Rn Fisik',pct(p.rf)],['Rl Fisik',pct(p.fis)],['Dev Fisik',sgn(p.dev)+'%'],['Rl Keu',pct(p.keu)],['Fisik − Keu',sgn(p.fis-p.keu)+'%']];
  kp.forEach(function(q,i){var x=lx+i*1.21;e.push(eKotak(x,7.38,1.16,0.3,N),eTeks(x,7.38,1.16,0.3,q[0],{size:9,bold:true,color:'FFFFFF',align:'center',valign:'middle'}),eKotak(x,7.68,1.16,0.5,'DCE3F0'),eTeks(x,7.68,1.16,0.5,q[1],{size:12,bold:true,color:(i===2||i===4)&&String(q[1]).charAt(0)!=='+'&&parseFloat(String(q[1]).replace(',','.').replace('−','-'))<0?PR.M:N,align:'center',valign:'middle'}));});
  /* tengah: identitas */
  var kon=!!(k.nilai&&k.tahap!=='Belum Lelang'&&k.tahap!=='Proses Lelang'&&k.tahap!=='Persiapan Kontrak'),v=function(x){return x?String(x):TKN_KOSONG;},kb=kbP(p.kode)||{};
  var R=[['Nama Paket',p.nama],['Pengguna Jasa','Kementerian PU, Ditjen Bina Marga, Satker PJN Wilayah II Provinsi NTT, '+p.ppk],['Penyedia Jasa',kon?v(k.penyedia):(p.kontraktual?v(k.tahap):'Swakelola')],['Konsultan Supervisi',v(kb.pengawas||k.pengawas)],['Sumber Dana','APBN TA '+M.tahun],
    ['Nilai Kontrak',kon?'Rp '+rb(k.nilai):'Pagu Rp '+rb(p.pagu)],['No/Tgl Kontrak',kon&&k.nomor?k.nomor+' · '+tg(k.tglKontrak):TKN_KOSONG],['Panjang Target',v(pprTargetTeks(p,k))],['No/Tgl SPMK',k.noSpmk?k.noSpmk+' · '+tg(k.tglSpmk):TKN_KOSONG],['Masa Pelaksanaan',k.masa?k.masa+' hari kalender':TKN_KOSONG],['Rencana PHO',k.selesai?tg(k.selesai):TKN_KOSONG],
    ['Masa Pemeliharaan',M.param&&M.param.masa?M.param.masa+' hari kalender':TKN_KOSONG],['Lokasi',t.seg.length?t.seg.map(function(s){return 'Sta '+s.ta+' – '+s.tb;}).join('; '):TKN_KOSONG]];
  e.push(eTabel(6.3,0.86,['No','Uraian','Keterangan'],[0.45,1.75,4.6],R.map(function(r,i){return [String(i+1),{v:r[0],b:1},trunc(r[1],120)];}),{size:9,rowH:0.37,headH:0.32,rata:['c','l','l'],zebra:['FFFFFF','EEF2F8']}));
  tknWaktu(e,k,M.tglData,6.3,6.03,6.8,N,PR.M);
  var fl=(p.flags||[]),PM=fl.slice(0,2).map(function(c){var h=(TL.by[p.kode+'|'+c]||[]).filter(function(x){return x.km;}).slice(-1)[0];return [trunc(rulesLabel(c),60),h?trunc(h.km,80):'Belum ada tindak lanjut'];});
  if(kb.perm)PM.unshift([trunc(kb.perm,60),trunc(kb.tanggap||'Belum ditanggapi',80)]);
  if(p.dev<0&&p.fis<99.995&&k.lajuPerlu!=null)PM.unshift(['Deviasi fisik '+sgn(p.dev)+'% (rencana '+pct(p.rf)+', realisasi '+pct(p.fis)+')','Percepatan: perlu '+f2(k.lajuPerlu)+'%/minggu'+(k.selesai?' sampai PHO '+tg(k.selesai):'')]);   /* v6.22 */if(!PM.length)PM=[['Tidak ada peringatan di SASANDO','–']];
  e.push(eTabel(6.3,7.0,['Permasalahan','Tindak Lanjut'],[3.0,3.8],PM.slice(0,2),{size:8.5,rowH:0.44,headH:0.28,rata:['l','l'],kepala:{fill:'BDD7EE',color:N},zebra:['FFFFFF','FFFFFF']}));
  /* kanan: kurva S */
  var rx=13.25,rw=6.6,J=t.jad,kv=p.kurva||{},lab,sf,sk,ket;
  if(J.length){lab=J.map(function(x){return x.m;});sf=[J.map(function(x){return x.rf;}),J.map(function(x){return x.af;})];sk=[J.map(function(x){return x.rk;}),J.map(function(x){return x.ak;})];ket='mingguan';}
  else{lab=BLN.slice(0,12);sf=[kv.rf||[],kv.pf||[]];sk=[kv.rk||[],kv.pk||[]];ket='bulanan';}
  var kurva=function(y,h,nm,S){judul(rx,y,rw,'Kurva S '+nm+' ('+ket+') – rencana vs realisasi (%)');
    if(!S[0].some(function(x){return x!=null;})){kosong(rx,y+0.32,rw,h,'Kurva '+nm);return;}
    var bersih=function(a){return lab.map(function(_,i){return a[i]==null?null:Math.round(a[i]*100)/100;});},a=bersih(S[0]),b=bersih(S[1]);
    var ds=function(dt,w){return {type:'line',data:dt,borderColor:w,backgroundColor:w,borderWidth:5,pointRadius:6};};
    e.push({t:'grafik',x:rx,y:y+0.32,w:rw,h:h,fit:'isi',lab:lab,seri:[['Rencana',a,'1F1F1F'],['Realisasi',b,'C0392B']],
      data:grafikPng({type:'line',data:{labels:lab,datasets:[ds(a,'#1F1F1F'),ds(b,'#C0392B')]},options:{plugins:{legend:{display:false}},scales:{x:{ticks:{font:{size:22}}},y:{min:0,max:100,ticks:{font:{size:22}}}}}},1320,Math.round(1320*h/rw))});};
  kurva(0.86,2.0,'Fisik',sf);kurva(3.24,1.5,'Keuangan',sk);
  /* dokumentasi */
  judul(rx,5.1,rw,'Dokumentasi Progres 0% – 50% – 100%');
  if(o.dok&&o.dok.length){['0%','50%','100%'].forEach(function(s,i){e.push(eTeks(rx+1.5+i*1.71,5.42,1.66,0.22,s,{size:9,bold:true,color:N,align:'center'}));});
    o.dok.slice(0,3).forEach(function(b,r){var y=5.66+r*0.72;e.push(eTeks(rx,y,1.45,0.69,b.nama,{size:9,bold:true,color:N,valign:'middle'}));
      b.img.forEach(function(u,i){var x=rx+1.5+i*1.71;if(u)e.push({t:'img',x:x,y:y,w:1.66,h:0.69,data:u,fit:'isi'});else kosong(x,y,1.66,0.69);});});}
  else{for(var i=0;i<3;i++){var u=(o.foto||[])[i];if(u)e.push({t:'img',x:rx+i*2.22,y:5.45,w:2.16,h:1.22,data:u,fit:'isi'});else kosong(rx+i*2.22,5.45,2.16,1.22,'Foto');}
    kosong(rx,6.75,rw,1.02,'Foto 0–50–100% per item pekerjaan');}
  tknFotoIemon(e,p,rx,7.84,rw,N);
  /* strip map */
  e.push(eKotak(0.15,8.32,19.7,2.83,'FAFAFA',{line:'BFBFBF',lw:0.75}),eTeks(0.3,8.36,10,0.3,'Strip Map Penanganan – Rencana vs Realisasi',{size:12,bold:true,color:N}),eTeks(10.3,8.36,9.4,0.3,'isi berwarna = rencana · kotak bergaris merah = realisasi',{size:9,color:ab,align:'right'}));
  var G=t.seg.filter(function(s){return s.b>s.a;}),Lp=t.lapis.slice(0,4);
  if(!G.length||!Lp.length){kosong(0.3,8.75,19.4,2.3,!G.length?'Segmen penanganan':'Jenis lapis pekerjaan');return e;}
  var tot=sum(G.map(function(s){return {n:s.b-s.a};}),'n'),sx=4.0,sw=15.6,jarak=G.length>1?0.15:0,sk2=(sw-jarak*(G.length-1))/tot,W=['E8A317','E67E22','404040','1F4E79'];
  var cur=sx;G.forEach(function(s,i){var w=(s.b-s.a)*sk2;s.x=cur;s.w=w;e.push(eTeks(cur,8.68,Math.max(w,2),0.24,'Seg '+(i+1)+': '+s.ta+' – '+s.tb,{size:8.5,color:'404040'}));cur+=w+jarak;});
  Lp.forEach(function(l,n){var y=8.95+n*0.54,pj=0;
    G.forEach(function(s){e.push(eKotak(s.x,y,s.w,0.22,W[n]),eKotak(s.x,y+0.25,s.w,0.22,'FFFFFF',{line:'C0392B',lw:1}));
      l.ok.forEach(function(r){var a=Math.max(r.a,s.a),b=Math.min(r.b,s.b);if(b>a){pj+=b-a;e.push(eKotak(s.x+(a-s.a)*sk2,y+0.25,(b-a)*sk2,0.22,'C0392B'));}});});
    e.push(eTeks(0.3,y,2.55,0.47,trunc(l.nama,34),{size:10,bold:true,color:N,valign:'middle'}),eTeks(2.85,y,1.1,0.47,[{s:'Rn '+rb(tot)+' m'},{s:'Rl '+rb(pj)+' m',br:1,color:'C0392B'}],{size:8.5,color:'404040',align:'right',valign:'middle'}));});
  return e;
}

/* formulir data teknis (dari kartu paket) */
window._ext_teknisPaket=function(kd){
  ftPanggil('getTeknisPaket',[kd]).then(function(s){var d=JSON.parse(s||'{}'),ro=d.boleh?'':' readonly';
    var f=function(id,lbl,cth,n){return '<div style="margin-top:10px"><b>'+lbl+'</b><div class="note">'+cth+'</div><textarea id="tk_'+id+'" rows="'+n+'" style="width:100%"'+ro+'>'+esc(d[id]||'')+'</textarea></div>';};
    modal2('<h2 style="margin:0 0 4px;padding-right:46px">Data teknis slide – '+esc(kd)+'</h2><div class="note">Satu baris per data, pisahkan dengan titik koma (;).'+(d.oleh?' Terakhir: '+esc(d.oleh)+' '+esc(d.tgl):'')+'</div>'+
      f('segmen','Segmen','STA awal; STA akhir; lintang,bujur awal; lintang,bujur akhir — contoh: 2+579; 4+911; -8.2070,124.7371; -8.2150,124.7360',3)+
      f('lapis','Lapis pekerjaan & realisasi (maks. 4)','Nama; rentang STA selesai, dipisah koma — contoh: Lapis Pondasi Agregat A; 2+579-3+200, 6+526-6+600',4)+
      f('jadwal','Jadwal mingguan (%)','Minggu; rencana fisik; realisasi fisik; rencana keu; realisasi keu — contoh: M1; 2,01; 2,06; 30; 30',6)+
      f('item','Item dokumentasi (maks. 3)','Satu nama per baris. Foto paket diberi keterangan: nama item + 0% / 50% / 100%. Gambar tipikal: unggah sebagai foto dengan keterangan "tipikal".',3)+
      (d.boleh?'<button class="btn" id="tkS" style="margin-top:12px">Simpan</button>':'<div class="note">Hanya baca.</div>'));
    if(el('tkS'))el('tkS').onclick=function(){var x={};['segmen','lapis','jadwal','item'].forEach(function(i){x[i]=el('tk_'+i).value;});el('tkS').disabled=true;
      ftPanggil('simpanTeknisPaket',[kd,x]).then(function(){toast('✓ Data teknis disimpan',3000);el('modal2').style.display='none';}).catch(function(err){el('tkS').disabled=false;alert(err.message||err);});};
  }).catch(function(err){alert('Gagal memuat data teknis: '+(err.message||err));});
}

/* data yang perlu dimuat dulu: aset, kemantapan, grafik PHO, foto executive summary */
function siapkanDataPaparan(cak,pilih,exKode){
  var data={isian:isianPpr()},L=paketCak(cak),ada=function(id){return pilih.indexOf(id)>=0;};
  var langkah=asetPaparan().then(function(o){data.aset=(o&&o.aset)||{};}).catch(function(){data.aset={};})
    .then(function(){if(ada('outline')&&data.aset.outline)return potongGambar(data.aset.outline,6.2/11.25,700).then(function(u){data.outline=u;}).catch(function(){});});
  if(ada('pho')){
    data.pho=L.filter(function(p){return !p.lain&&p.flags.some(function(c){return c==='K1'||c==='K2'||c==='L1';});}).map(function(p){var k=M.kontrak.filter(function(x){return x.kode===p.kode;})[0];if(!k)return null;var S=seriKejar(p,k);return {p:p,k:k,S:S,mundur:S.prediksi&&S.selesai?Math.round((S.prediksi-S.selesai)/864e5):-1e9};})
      .filter(function(x){return x;}).sort(function(a,b){return b.mundur-a.mundur;}).slice(0,3);
    data.pho.forEach(function(o){var S=o.S,L2=[{i:S.iKini,label:'hari ini',color:'#555',dash:[4,4]}];if(S.iPho!=null)L2.push({i:S.iPho,label:'PHO',color:'#16A34A'});if(S.iPred!=null)L2.push({i:S.iPred,label:'perkiraan 100%',color:'#DC2626'});
      o.img=grafikPng({type:'bar',data:{labels:S.lab,datasets:[{type:'bar',data:S.bAkt,backgroundColor:'#1F3864',yAxisID:'y',stack:'w'},{type:'bar',data:S.bPer,backgroundColor:'#C9D3DF',yAxisID:'y',stack:'w'},{type:'bar',data:S.bTgt,backgroundColor:'#E8A317',yAxisID:'y',stack:'w'},
        {type:'line',data:S.cAkt,borderColor:'#262626',borderWidth:4,pointRadius:0,yAxisID:'y1'},{type:'line',data:S.cRen,borderColor:'#94A3B8',borderWidth:3,pointRadius:0,yAxisID:'y1'},{type:'line',data:S.cKej,borderColor:'#E0A800',borderWidth:4,borderDash:[10,6],pointRadius:0,yAxisID:'y1'},{type:'line',data:S.cPro,borderColor:'#DC2626',borderWidth:4,borderDash:[4,5],pointRadius:0,yAxisID:'y1'}]},
        plugins:[VLINES,HLINES],options:{plugins:{legend:{display:false},vlines:{lines:L2},hlines:{lines:[{v:o.k.laju>0?o.k.laju:null,label:'laju aktual '+f2(o.k.laju),color:'#2E75B6',dash:[6,3]},{v:S.lewat?null:S.perlu,label:'laju diperlukan '+f2(S.perlu),color:'#E46C0A',dash:[2,2],atas:true}]}},
          scales:{x:{stacked:true,ticks:{maxTicksLimit:12,font:{size:17}}},y:{stacked:true,beginAtZero:true,suggestedMax:Math.max(o.k.laju||0,S.perlu||0)*1.35,title:{display:true,text:'% per minggu',font:{size:17}},ticks:{font:{size:16}}},y1:{position:'right',min:0,max:100,grid:{drawOnChartArea:false},ticks:{font:{size:16}}}}}},1700,1050);});
  }
  if(ada('kemantapan'))langkah=langkah.then(function(){return new Promise(function(res){muatKP(function(){try{if(KON&&!KON.kosong&&KON.periode&&KON.periode.length){var per=KON.periode[KON.periode.length-1],ck=cak==='Semua PPK'?'w2':ppkPendek(cak),J2=statJalan(per,ck),B=statJembatan(ck);
    data.kem={per:per,prev:KON.periode[KON.periode.length-2]||'',J:J2,B:B,dJ:grafikPng(cfgPie(KLS.map(function(c){return KJLN[c];}),KLS.map(function(c){return J2.tot[c];}),KLS.map(function(c){return KJL[c];}),24,'58%'),800,800),
      dB:grafikPng(cfgPie(KJN.concat(['Tidak ada data']),B.tot.k.concat([B.tot.kn]),KJ.concat(['#94A3B8']),24,'58%'),800,800)};}}catch(e){console.error(e);}res();});});});
  if(ada('grafik'))langkah=langkah.then(function(){return new Promise(function(res){muatKP(res);});}).then(function(){return gPaparan(cak);}).then(function(L3){data.grafik=L3;}).catch(function(e){sasCatch('paparan grafik',e);data.grafik=[];});   /* v7.00 butir 95 */
  if((ada('padatkarya')||ada('sipakar')||ada('pkbanding'))&&spAda())data.sp=spDataPaparan();   // v4.15
  if((ada('kibima')||ada('sipakar'))&&M.kibima){var KD=kbDokGrup();KD.img=grafikPng({type:'bar',data:{labels:KD.L.map(function(g){return g.nama;}),datasets:[{label:'Terupload',data:KD.L.map(function(g){return g.real;}),backgroundColor:'#1F3864',stack:'a'},{label:'Sisa',data:KD.L.map(function(g){return Math.max(0,g.keb-g.real);}),backgroundColor:'#E8A317',stack:'a'}]},
    options:{plugins:{legend:{position:'bottom',labels:{font:{size:22}}}},scales:{x:{stacked:true,ticks:{font:{size:22}}},y:{stacked:true,ticks:{font:{size:20},precision:0}}}}},1700,730);data.kib=KD;}
  if(ada('ipkib'))langkah=langkah.then(function(){var lm=PPK,sm=GR;GR={};PPK=cak;var h=gIpHtml(),j=GR.gIp?gPngData('gIp',640,1):null;PPK=lm;GR=sm;return j;}).then(function(u){data.ipImg=u;}).catch(function(e){sasCatch('paparan index',e);});
  if(ada('kbdWajib'))langkah=langkah.then(function(){return new Promise(function(res){x1KbdMuat(function(){data.kbd=!!(KBD&&(KBD.paket||[]).length);res();});});});   /* v4.23 */
  if(ada('lsrRiwayat'))langkah=langkah.then(function(){return new Promise(function(res){muatPetaL(function(){try{data.lsrR=x9RiwRekap().length>0;}catch(e){if(typeof sasCatch=='function')sasCatch('ext_paparan',e);}res();});});});   // v4.20
  if(ada('longsor')||ada('bottleneck'))langkah=langkah.then(function(){return new Promise(function(res){muatPetaL(function(){try{var ck=cak==='Semua PPK'?'':ppkPendek(cak);
    if(ada('longsor')&&PETA&&PETA.lsr){var A=lsrGab().filter(function(t){return !ck||t.ppk===ck;});data.lsr={A:A,pie:grafikPng(cfgPie(LSR_ST.map(function(s){return LSR_N[s];}),LSR_ST.map(function(s){return A.filter(function(t){return t.st===s;}).length;}),LSR_ST.map(function(s){return LSR_C[s];}),24,'58%'),800,800)};}
    if(ada('bottleneck')&&PETA&&PETA.jbt){var B=bnHitung(ck||'w2');data.bn={B:B,foto:{},pie:grafikPng(cfgPie(BN_K.map(function(k){return BN_N[k];}),BN_K.map(function(k){return B.tot.c[k];}),BN_K.map(function(k){return BN_C[k];}),22),800,800)};}}catch(e){console.error(e);}res();});});})
    .then(function(){if(!data.bn||!data.bn.B.L.length)return;var L2=data.bn.B.L.slice(0,35);pprProg('Foto jembatan bottleneck…');
      return jbPanggil('getFotoJbt',[L2.map(function(d){return {id:String(d.j.id),nama:d.j.n};})]).then(function(s){var o=JSON.parse(s||'{}'),pil2={},ids=[];
        L2.forEach(function(d){var F=(o[d.j.id]||[]).slice().sort(function(a,b){return String(b.t).localeCompare(String(a.t));}).slice(0,4);pil2[d.j.id]=F;F.forEach(function(f){ids.push(f.id);});});
        var grup=[],img={};for(var i=0;i<ids.length;i+=12)grup.push(ids.slice(i,i+12));
        return grup.reduce(function(pr,g){return pr.then(function(){return jbPanggil('getFotoJbtGambar',[g,400]).then(function(x){var y=JSON.parse(x||'{}');Object.keys(y).forEach(function(k){img[k]=y[k];});});});},Promise.resolve())
          .then(function(){return Promise.all(Object.keys(pil2).map(function(id){return Promise.all(pil2[id].map(function(f){return img[f.id]?potongGambar(img[f.id],1.12,320).catch(function(){return null;}):null;})).then(function(F){data.bn.foto[id]=F.filter(function(x){return x;});});}));});
      }).catch(function(e){console.warn('foto bottleneck',e);});});
  if(ada('nataru')&&!ada('posko'))langkah=langkah.then(function(){return new Promise(function(res){muatPosko(res);});});   // v4.18
  if(ada('posko'))langkah=langkah.then(function(){return new Promise(function(res){muatPetaP(function(){var per=PSK&&PSK.periode[PSK.periode.length-1];if(!per){res();return;}pprProg('Peta posko…');
      var ck=cak==='Semua PPK'?'':ppkPendek(cak),P=pskL(per).filter(function(p){return !ck||p.ppk===ck;}),T=pskTitik(per).filter(function(t){return !ck||t.ppk===ck;}),D={per:per,P:P,T:T,foto:{}};
      var bg=GS?new Promise(function(r2){google.script.run.withSuccessHandler(function(u){r2(u||'');}).withFailureHandler(function(){r2('');}).getPetaPosko(CRED());}):Promise.resolve(window._PETA_POSKO_UJI||'');
      bg.then(function(u){return petaPoskoPng(P,T,u,PSK.batas,10.1/9.4);}).then(function(pt){D.peta=pt;
        var ids=P.map(function(p){var F=fotoPsk(p);return F.length?F[0].id:null;}).filter(function(x){return x;});
        return new Promise(function(r3){ambilFotoPsk(ids,900,r3);});}).then(function(){
        return Promise.all(P.map(function(p){var F=fotoPsk(p),u=F.length?FPS[F[0].id]:(window._FOTO_POSKO_UJI||null);return u?potongGambar(u,4.15/1.75,700).then(function(d){D.foto[p.id]=d;}).catch(function(){}):null;}));})
      .then(function(){data.psk=D;res();}).catch(function(e){console.error(e);res();});});});});
  if(ada('exsum'))langkah=langkah.then(function(){
    var P=L.filter(function(p){return !p.lain&&exKode.indexOf(p.kode)>=0;}).sort(function(a,b){return urutPPK(ppkPendek(a.ppk))-urutPPK(ppkPendek(b.ppk))||String(a.kode).localeCompare(String(b.kode));}),hasil=[];
    return P.reduce(function(pr,p,n){return pr.then(function(){var o={p:p,k:M.kontrak.filter(function(x){return x.kode===p.kode;})[0]||null,foto:[]};hasil.push(o);pprProg('Summary paket '+(n+1)+'/'+P.length+': '+p.kode+'…');
      return tknSiapkan(o).catch(function(e){console.warn('summary',p.kode,e);});});},Promise.resolve()).then(function(){data.ex=hasil;});});
  return langkah.then(function(){return data;});
}

/* ---------- penggambar: PowerPoint */
function keWarna(c){return String(c||'000000').replace('#','');}
function runsDari(e){var R=Array.isArray(e.s)?e.s:[{s:String(e.s==null?'':e.s)}];return R;}
function gambarPptx(S,nama){
  var pp=new PptxGenJS();pp.defineLayout({name:'RAKOR',width:PR.W,height:PR.H});pp.layout='RAKOR';pp.author='SASANDO';pp.title='Paparan '+nama;
  S.forEach(function(E){var sl=pp.addSlide();sl.background={color:'FFFFFF'};
    E.forEach(function(e){
      if(e.t==='kotak'){var o={x:e.x,y:e.y,w:e.w,h:e.h,fill:{color:keWarna(e.fill)},line:e.line?{color:keWarna(e.line),width:e.lw||0.75}:{type:'none'}};if(e.alpha!=null)o.fill.transparency=Math.round((1-e.alpha)*100);
        if(e.r){o.rectRadius=e.r;}sl.addShape(e.elips?pp.ShapeType.ellipse:e.r?pp.ShapeType.roundRect:pp.ShapeType.rect,o);}
      else if(e.t==='teks'){var R=runsDari(e),arr=[];
        R.forEach(function(r){var op={color:keWarna(r.color||e.color),bold:r.bold!=null?!!r.bold:!!e.bold,italic:r.italic!=null?!!r.italic:!!e.italic,fontSize:r.size||e.size,fontFace:e.font==='A'?'Arial':PR.L};
          if(r.br&&arr.length)arr[arr.length-1].options.breakLine=true;
          String(r.s).split('\n').forEach(function(seg,j){if(j&&arr.length)arr[arr.length-1].options.breakLine=true;arr.push({text:seg,options:Object.assign({},op)});});});
        sl.addText(arr,{x:e.x,y:e.y,w:e.w,h:e.h,align:e.align||'left',valign:e.valign||'top',margin:2,lineSpacingMultiple:e.lh||1.0,fit:'shrink'});}
      else if(e.t==='grafik'){sl.addChart(pp.ChartType.line,e.seri.map(function(q){return {name:q[0],labels:e.lab,values:q[1]};}),{x:e.x,y:e.y,w:e.w,h:e.h,chartColors:e.seri.map(function(q){return q[2];}),showLegend:false,valAxisMinVal:0,valAxisMaxVal:100,catAxisLabelFontSize:8,valAxisLabelFontSize:8,lineSize:2,lineDataSymbolSize:5,displayBlanksAs:'gap'});}
      else if(e.t==='img'&&e.data){var d=typeof e.data==='string'?{url:e.data}:e.data,o={data:d.url.replace(/^data:/,''),x:e.x,y:e.y,w:e.w,h:e.h};
        if(e.fit!=='isi'){var dim=ukuranGambar(d.url);if(dim){var r=Math.min(e.w/dim.w,e.h/dim.h);o.w=dim.w*r;o.h=dim.h*r;o.x=e.x+(e.w-o.w)/2;o.y=e.y+(e.h-o.h)/2;}}sl.addImage(o);}
      else if(e.t==='tabel'){var rows=[];
        e.kolom.forEach(function(hr){rows.push(hr.map(function(c,j){var v=typeof c==='object'&&c?c:{v:c};var op={bold:true,color:keWarna(e.kepala.color),fill:{color:keWarna(e.kepala.fill)},align:'center',valign:'middle',fontSize:e.size};if(v.cs)op.colspan=v.cs;return {text:String(v.v==null?'':v.v),options:op};}));});
        e.rows.forEach(function(r,i){rows.push(r.map(function(c,j){var v=typeof c==='object'&&c?c:{v:c},op={color:keWarna(v.c||'262626'),bold:!!v.b,italic:!!v.i,align:v.al||(e.rata[j]==='c'?'center':e.rata[j]==='r'?'right':'left'),fill:{color:keWarna(v.f||e.zebra[i%2])},valign:'middle'};if(v.cs)op.colspan=v.cs;return {text:String(v.v==null?'':v.v),options:op};}));});
        sl.addTable(rows,{x:e.x,y:e.y,w:e.w,colW:e.lebar,fontFace:'Arial',fontSize:e.size,rowH:[].concat(e.kolom.map(function(){return e.headH;}),e.rows.map(function(){return e.rowH;})),border:{type:'solid',pt:0.5,color:e.garis},margin:0.04});}
    });});
  return pp.writeFile({fileName:'Paparan_'+nama.replace(/\s+/g,'_')+'_'+M.tglLap+'.pptx'});
}
var UKG={};
function ukuranGambar(url){if(UKG[url])return UKG[url];return null;}
function catatUkuran(S){var L=[];S.forEach(function(E){E.forEach(function(e){if((e.t==='img'||e.t==='grafik')&&e.data){var u=typeof e.data==='string'?e.data:e.data.url;if(!UKG[u])L.push(u);}});});
  return Promise.all(L.map(function(u){return muatGambar(u).then(function(im){UKG[u]={w:im.width,h:im.height};}).catch(function(){});}));}

/* ---------- penggambar: PDF (pdf-lib), 72 pt per inci */
function gambarPdf(S,nama,livvic){
  var Lb=PDFLib,rgb=function(h){h=keWarna(h);return Lb.rgb(parseInt(h.slice(0,2),16)/255,parseInt(h.slice(2,4),16)/255,parseInt(h.slice(4,6),16)/255);},K=72,Wp=PR.W*K,Hp=PR.H*K;
  return Lb.PDFDocument.create().then(function(doc){
    var SF=Lb.StandardFonts,std=[SF.Helvetica,SF.HelveticaBold,SF.HelveticaOblique,SF.HelveticaBoldOblique].map(function(f){return doc.embedFont(f);});
    var liv=null;if(livvic&&window.fontkit){try{doc.registerFontkit(window.fontkit);liv=[livvic.r,livvic.b,livvic.i,livvic.bi].map(function(b){return doc.embedFont(b,{subset:true});});}catch(e){liv=null;}}
    return Promise.all(std.concat(liv||[])).then(function(F){
      /* lebar tanpa kerning: drawText pdf-lib tidak memakai kerning, jadi lebar dihitung per huruf */
      var LBR=new Map(),lebarTeks=function(f,t,sz){var m=LBR.get(f);if(!m){m={};LBR.set(f,m);}var w=0;for(var c=0;c<t.length;c++){var ch=t[c];if(m[ch]==null){try{m[ch]=f.widthOfTextAtSize(ch,1000);}catch(er){m[ch]=500;}}w+=m[ch];}return w*sz/1000;};
      var FA=F.slice(0,4),FL=F.length>4?F.slice(4,8):FA,fon=function(e,r){var b=r.bold!=null?r.bold:e.bold,i=r.italic!=null?r.italic:e.italic;return (e.font==='A'?FA:FL)[(b?1:0)+(i?2:0)];};
      /* teks berrun: dipecah per kata, dibungkus sesuai lebar */
      var teks=function(pg,e,x,y,w,h){var R=runsDari(e),baris=[[]],lebar=[0],tinggi=[0];
        var tok=[];R.forEach(function(r){var f=fon(e,r),sz=r.size||e.size,col=r.color||e.color;if(r.br)tok.push({br:1});
          bersihPdf(r.s).split('\n').forEach(function(ln,li){if(li)tok.push({br:1});ln.split(/( +)/).forEach(function(t){if(t==='')return;tok.push({t:t,f:f,sz:sz,col:col,sp:/^ +$/.test(t)});});});});
        tok.forEach(function(k){var i=baris.length-1;if(k.br){baris.push([]);lebar.push(0);tinggi.push(0);return;}var tw=lebarTeks(k.f,k.t,k.sz);
          if(!k.sp&&lebar[i]+tw>w&&baris[i].length){baris.push([]);lebar.push(0);tinggi.push(0);i++;}
          if(k.sp&&!baris[i].length)return;baris[i].push({t:k.t,f:k.f,sz:k.sz,col:k.col,w:tw});lebar[i]+=tw;tinggi[i]=Math.max(tinggi[i],k.sz);});
        baris.forEach(function(b,i){while(b.length&&/^\s+$/.test(b[b.length-1].t)){lebar[i]-=b[b.length-1].w;b.pop();}if(!tinggi[i])tinggi[i]=(R[0].size||e.size);});
        var lh=e.lh||1.0,H=tinggi.reduce(function(s,v){return s+v*1.18*lh;},0);
        // susutkan bila tidak muat (meniru fit:'shrink')
        if(H>h+1&&!e._kecil){var f=Math.max(0.55,h/H*0.97),e2=Object.assign({},e,{_kecil:1,size:e.size*f,s:R.map(function(r){return Object.assign({},r,{size:(r.size||e.size)*f});})});return teks(pg,e2,x,y,w,h);}
        var yy=y+(e.valign==='middle'?Math.max(0,(h-H)/2):e.valign==='bottom'?Math.max(0,h-H):0);
        baris.forEach(function(b,i){var lt=tinggi[i]*1.18*lh,xx=e.align==='right'?x+w-lebar[i]:e.align==='center'?x+(w-lebar[i])/2:x,base=yy+lt*0.8;
          b.forEach(function(s){pg.drawText(s.t,{x:xx,y:Hp-base,size:s.sz,font:s.f,color:rgb(s.col)});xx+=s.w;});yy+=lt;});};
      var kotak=function(pg,e,x,y,w,h){var op={color:rgb(e.fill),opacity:e.alpha!=null?e.alpha:1,borderColor:e.line?rgb(e.line):undefined,borderWidth:e.line?(e.lw||0.75):0};
        if(e.elips){pg.drawEllipse({x:x+w/2,y:Hp-y-h/2,xScale:w/2,yScale:h/2,color:op.color,opacity:op.opacity});return;}
        if(e.r){var r=Math.min(e.r*K,w/2,h/2),p='M '+r+' 0 L '+(w-r)+' 0 Q '+w+' 0 '+w+' '+r+' L '+w+' '+(h-r)+' Q '+w+' '+h+' '+(w-r)+' '+h+' L '+r+' '+h+' Q 0 '+h+' 0 '+(h-r)+' L 0 '+r+' Q 0 0 '+r+' 0 Z';
          pg.drawSvgPath(p,{x:x,y:Hp-y,color:op.color,opacity:op.opacity,borderColor:op.borderColor,borderWidth:op.borderWidth});return;}
        pg.drawRectangle({x:x,y:Hp-y-h,width:w,height:h,color:op.color,opacity:op.opacity,borderColor:op.borderColor,borderWidth:op.borderWidth});};
      var cacheImg={};
      var tugas=Promise.resolve();
      S.forEach(function(E){tugas=tugas.then(function(){var pg=doc.addPage([Wp,Hp]);
        return E.reduce(function(pr,e){return pr.then(function(){var x=e.x*K,y=e.y*K,w=e.w*K,h=(e.h||0)*K;
          if(e.t==='kotak')kotak(pg,e,x,y,w,h);
          else if(e.t==='teks')teks(pg,e,x+2,y+2,w-4,h-2);
          else if((e.t==='img'||e.t==='grafik')&&e.data){var d=typeof e.data==='string'?{url:e.data}:e.data,emb=cacheImg[d.url]||(cacheImg[d.url]=(/^data:image\/jpe?g/.test(d.url)?doc.embedJpg(d.url.split(',')[1]):doc.embedPng(d.url.split(',')[1])));
            return emb.then(function(im){if(e.fit==='isi'){pg.drawImage(im,{x:x,y:Hp-y-h,width:w,height:h});return;}var r=Math.min(w/im.width,h/im.height),iw=im.width*r,ih=im.height*r;pg.drawImage(im,{x:x+(w-iw)/2,y:Hp-y-h+(h-ih)/2,width:iw,height:ih});});}
          else if(e.t==='tabel'){var cw=e.lebar.map(function(v){return v*K;}),yy=y,sel=function(c,j,xx,rh,isi,head,i){var v=typeof c==='object'&&c?c:{v:c},n=v.cs||1,ww=cw.slice(j,j+n).reduce(function(a,b){return a+b;},0);
                pg.drawRectangle({x:xx,y:Hp-yy-rh,width:ww,height:rh,color:rgb(head?e.kepala.fill:(v.f||e.zebra[i%2])),borderColor:rgb(e.garis),borderWidth:0.5});
                teks(pg,{s:String(v.v==null?'':v.v),size:e.size,bold:head||v.b,italic:v.i,color:head?e.kepala.color:(v.c||'262626'),align:head?'center':(v.al||(e.rata[j]==='c'?'center':e.rata[j]==='r'?'right':'left')),valign:'middle',font:'A'},xx+3,yy+1,ww-6,rh-2);return n;},
              baris=function(r,head,i){var xx=x,j=0,rh=(head?e.headH:e.rowH)*K;r.forEach(function(c){var n=sel(c,j,xx,rh,null,head,i);xx+=cw.slice(j,j+n).reduce(function(a,b){return a+b;},0);j+=n;});yy+=rh;};
            e.kolom.forEach(function(r){baris(r,true,0);});e.rows.forEach(function(r,i){baris(r,false,i);});}
        });},Promise.resolve());});});
      return tugas.then(function(){return doc.save();});
    });
  }).then(function(b){unduhBlob('Paparan_'+nama.replace(/\s+/g,'_')+'_'+M.tglLap+'.pdf',new Blob([b],{type:'application/pdf'}));});
}
/* ===== v6.46: Lazy-load modul berat Peta (17 lapisan) — dimuat via muatExt() saat menu Peta dibuka ===== */
window._renderPetaExt=function(){
  plBaca();
  var cb=function(k,lbl,warna){return '<label class="plc"><input type="checkbox" '+(PL[k]?'checked':'')+' onchange="PL.'+k+'=this.checked?1:0;plSimpan();gambarPeta()">'+(warna?'<i style="background:'+warna+'"></i>':'')+lbl+'</label>';};
  el('main').innerHTML='<div class="card plKartu">'+
    '<div class="plbar"><span class="seg"><a class="'+(PL.mode==='w2'?'on':'')+'" onclick="PL.mode=\'w2\';plSimpan();V.peta()">PJN II saja</a><a class="'+(PL.mode==='ntt'?'on':'')+'" onclick="PL.mode=\'ntt\';plSimpan();V.peta()">Seluruh NTT</a></span>'+
    cb('paket','Paket')+cb('ruas','Ruas jalan')+cb('ijd','IJD')+cb('jbt','Jembatan')+cb('box','Box/deker')+cb('sta','Label STA')+cb('amp','AMP')+cb('bp','Batching plant')+cb('quarry','Quarry')+cb('kon','Kondisi jalan (IRI)')+'<select id="plPer" name="plPer" onchange="PL.per=this.value;plSimpan();lapisKondisiPeta()" style="font-size:12px"></select>'+cb('pen','Penanganan (Road Program)')+cb('lsr','Titik longsoran')+cb('posko','Posko DRU (KMZ)')+cb('ujbt','Usulan jembatan')+cb('pos','Posko Nataru/Lebaran')+cb('rwn','Rawan bencana')+cb('lbg','Lubang')+'</div>'+
    '<div id="map"><div class="load"><div class="spin"></div>Memuat data peta…</div></div><div id="plLeg" class="note" style="margin-top:6px"></div></div>';
  if(typeof L==='undefined'){el('map').innerHTML='<div class="note">Peta tidak dapat dimuat (perlu koneksi internet).</div>';return;}
  muatPeta(function(){if(VIEW!=='peta'||!el('map'))return;window._MAP=petaLepas(window._MAP);el('map').innerHTML='';
    tinggiPetaUtama();var map=L.map('map',{preferCanvas:true}).setView([-9.3,124.6],8);tileOSM(map);window._MAP=map;CH.push({destroy:function(){petaLepas(map);}});window._LG={};tombolLayarPenuh(map,el('map').closest('.card'));
    var zl=map.getZoom();map.on('moveend',function(){if(PL.sta)gambarSta();});map.on('zoomend',function(){var z=map.getZoom();if((z<10)!==(zl<10)||(z<12)!==(zl<12))gambarJbt();if(z!==zl)plIkon();zl=z;});
    gambarPeta();
    var b=[];(M.paket||[]).forEach(function(p){if(p.lintang&&p.bujur&&inPPK(p.ppk))b.push([p.lintang,p.bujur]);});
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
/* ---------- v7.12 butir 5 (PEMILIK, A-124): ikon mengecil saat dilihat jauh, dan yang bertindih digabung menjadi satu ikon berangka supaya ruasnya tetap terlihat */
function plUk(){var z=window._MAP.getZoom();return z<9.5?15:z<11?18:z<13?21:23;}
/* T = [{la,lo,d}]. satu(d,uk) membuat penanda tunggal; ikon(L,uk) isi SVG ikon gabungan; nama(d) untuk daftar bila titiknya di tempat yang sama */
function plTaruh(g,T,satu,ikon,nama,ko){var m=window._MAP,uk=plUk(),G=[];T.forEach(function(t){if(!t.la||!t.lo)return;var p=m.latLngToLayerPoint([t.la,t.lo]),q=G.filter(function(k){return Math.abs(k.p.x-p.x)<uk*1.15&&Math.abs(k.p.y-p.y)<uk*1.15;})[0];if(q)q.L.push(t);else G.push({p:p,L:[t]});});
  /* v7.16 butir 4: klik ikon gabungan membuka info, daftar, dan tombol Pecah klaster yang sama dengan peta Titik longsoran */
  G.forEach(function(k){if(k.L.length===1){satu(k.L[0].d,uk).addTo(g);return;}var n=k.L.length,b=L.latLngBounds(k.L.map(function(t){return [t.la,t.lo];})),c=b.getCenter(),u=uk+3,o=Object.assign({satuan:'titik',nama:function(t){return nama(t.d);},klik:function(t){return 'plKe('+t.lat+','+t.lon+')';}},ko||{}),cl={n:n,lat:c.lat,lon:c.lng,cnt:{},items:k.L.map(function(t){return {lat:+t.la,lon:+t.lo,d:t.d};})};
    (o.K||[]).forEach(function(s){cl.cnt[s]=cl.items.filter(function(t){return o.kunci(t)===s;}).length;});
    L.marker(c,{title:n+' titik, klik untuk info dan memecah klaster',icon:L.divIcon({className:'mik plGb',iconSize:[u,u],iconAnchor:[u/2,u/2],html:ikon(k.L.map(function(t){return t.d;}),u)+'<b>'+n+'</b>'})}).addTo(g).on('click',function(){klBuka(m,cl,o);});});}
/* dari daftar isi klaster ke titiknya */
function plKe(la,lo){var m=window._MAP;if(!m)return;m.closePopup();klStk(m).push({c:m.getCenter(),z:m.getZoom()});m.setView([la,lo],Math.max(16,m.getZoom()));}
function plIkon(){var m=window._MAP;if(!m||!PETA)return;var w2=PL.mode==='w2',gL=lapis('lsr'),svgT=function(j,c){return function(L0,u){return svgIkon(j,typeof c==='function'?c(L0):c,u);};},dv=function(h,u){return L.divIcon({className:'mik',iconSize:[u,u],iconAnchor:[u/2,u/2],popupAnchor:[0,-u/2+1],html:h});};
  if(PL.lsr&&PETA.lsr)plTaruh(gL,lsrGab().filter(function(t){return ppkCocok(t.ppk);}).map(function(t){return {la:+t.lat,lo:+t.lon,d:t};}),function(t,u){return L.marker([t.lat,t.lon],{icon:ikonLsr(t,u)}).bindPopup(function(){return popLsr(t);},{maxWidth:320});},svgT('longsor',function(A){return A.some(function(t){return t.st==='belum';})?LSR_C.belum:A.filter(function(t){return t.st==='kosong';}).length*2>A.length?LSR_C.kosong:LSR_C.permanen;}),function(t){return lsrJudul(t);},{K:LSR_ST,N:LSR_N,C:LSR_C,kunci:function(t){return t.d.st;},satuan:'titik longsoran',ket:function(t){return lsrRuasNama(t.d)+', '+LSR_N[t.d.st].toLowerCase();}});
  if(PL.posko&&PETA.posko)plTaruh(gL,PETA.posko.filter(function(x){return ppkCocok(x.ppk);}).map(function(x){return {la:+x.lat,lo:+x.lon,d:x};}),function(x,u){return L.marker([x.lat,x.lon],{icon:dv(svgIkon('posko','#1F3864',u),u)}).bindPopup('<b>'+esc(x.n)+'</b><br>'+esc(x.ppk||'')+(x.ket?'<br>'+esc(x.ket):''));},svgT('posko','#1F3864'),function(x){return x.n;});
  if(PL.ujbt&&PETA.usulJbt)plTaruh(gL,PETA.usulJbt.map(function(x){return {la:+x.lat,lo:+x.lon,d:x};}),function(x,u){return L.marker([x.lat,x.lon],{icon:dv(svgIkon('ujbt','#6A1B9A',u),u)}).bindPopup('<b>Usulan jembatan</b><br>'+esc(x.n));},svgT('ujbt','#6A1B9A'),function(x){return x.n;});
  var gP=lapis('psk');
  if((PL.pos||PL.rwn||PL.lbg)&&PSK&&PSK.periode.length){var perT=PSK.periode[PSK.periode.length-1],JT={};
    if(PL.rwn||PL.lbg)pskTitik(perT).forEach(function(t){if(!ppkCocok(t.ppk))return;if(t.jenis==='lubang'?!PL.lbg:!PL.rwn)return;(JT[t.jenis]=JT[t.jenis]||[]).push({la:+t.lat,lo:+t.lon,d:t});});
    Object.keys(JT).forEach(function(j){plTaruh(gP,JT[j],function(t,u){return L.marker([t.lat,t.lon],{icon:ikonPsk(t.jenis,t.jenis==='lubang'?Math.max(12,u-5):u,t.status)}).bindPopup(popTitikP(t),{maxWidth:300});},function(A,u){return svgIkon(GLY[j]?j:'longsor',PJ_C[j]||'#64748B',u);},function(t){return (t.nama||t.ruas||'Titik')+(t.sta?', STA '+t.sta:'');});});
    if(PL.pos)pskL(perT).forEach(function(p){if(!ppkCocok(p.ppk))return;var mk=L.marker([+p.lintang,+p.bujur],{icon:ikonPsk('posko',plUk()+5),zIndexOffset:500}).addTo(gP).bindPopup(popPosko(p),{maxWidth:Math.min(330,innerWidth-145),minWidth:Math.min(260,innerWidth-150),autoPanPadding:[45,20]});mk.on('popupopen',function(){muatFotoPopup(p);});});}
  var gM=lapis('mat');
  ['quarry','bp','amp'].forEach(function(j){if(!PL[j]||!PETA[j])return;plTaruh(gM,PETA[j].filter(function(a){return !w2||dekatW2(a);}).map(function(a){return {la:+a.lat,lo:+a.lon,d:a};}),function(a,u){return L.marker([a.lat,a.lon],{icon:dv(svgIkon(j,warnaMat(j,a),u),u)}).bindPopup(popMat(a,j),{maxWidth:320});},svgT(j,function(A){return warnaMat(j,A[0]);}),function(a){return a.nama||j;});});
  var gPk=lapis('paket'),rp=plUk()<17?6.5:plUk()<20?8:10;
  if(PL.paket)(M.paket||[]).filter(function(p){return p.lintang&&p.bujur&&inPPK(p.ppk);}).forEach(function(p){var s=statusPaket(p);
    var mk=L.circleMarker([p.lintang,p.bujur],{radius:rp,color:'#fff',weight:2,fillColor:s.c,fillOpacity:.95}).addTo(gPk)
      .bindPopup('<b>'+p.kode+'</b> '+esc(p.nama)+'<br>'+esc(s.st)+' · fisik '+f2(p.fis)+'% · keu '+f2(p.keu)+'%<br><a href="javascript:kartu(\''+p.kode+'\')">buka kartu paket</a>'+arahLink(p.lintang,p.bujur));
    mk.on('popupopen',function(){var h=lapis('sorot');garisPaket(p.kode).forEach(function(l){L.polyline(l,{color:'#FFEB3B',weight:9,opacity:.75}).addTo(h);});h.eachLayer(function(x){x.bringToBack&&x.bringToBack();});});
    mk.on('popupclose',function(){lapis('sorot');});});}
window._gambarPetaExt=function(){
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
  if(PL.lsr&&PETA.lsr&&!LSI)muatLsi(function(){if(window._MAP)gambarPeta();});
  if((PL.pos||PL.rwn||PL.lbg)&&!PSK)muatPosko(function(){if(window._MAP)gambarPeta();});
  plIkon();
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
};
/* ================================================================ v7.11 butir 1-2 (PEMILIK, A-118 dan A-121): menu Peta sebagai satu peta ilustrasi dengan lima pilihan.
 * Jalan rusak, Jembatan rusak, Longsoran, Paket, AMP dan quarry. Peta lama dengan 17 lapisan tetap ada di pilihan keenam (ext_peta.js, tidak berubah).
 * Hitungannya memakai fungsi menu asalnya (statJalan, jbtDalam, lsrGab, lajurKelompok, dekatW2), jadi jumlahnya selalu sama dengan menu itu.
 * Latar pulau dan batas negara: gyLatar di papan_gaya.js. Alor dan Pantar digambar di kotak sendiri supaya ruas di Timor tampil lebih besar.
 * v7.12 butir 3 dan 4 (PEMILIK): petanya memakai mesin Leaflet yang sama dengan "Semua lapisan" (perbesar, perkecil, cubit, geser, layar penuh), sedangkan gambarnya tetap SVG dari berkas ini:
 * plzPL membuat proyeksi P dari keadaan Leaflet, lalu satu lapisan SVG (PLZ_LP) digambar ulang tiap peta selesai bergerak. Latar "OpenStreetMap" hanya mengganti daratan dengan ubin.
 * Tanpa Leaflet (belum pernah ada sinyal) gambarnya tetap tampil sebagai SVG diam lewat plzSvg. */
var PLZ={k:'',w:0,D:null,DB:null,G:{A:[],B:[]},n:0,W:{},m:null,mB:null,lp:null,lpB:null,rumah:1,rumahB:1};
var PLZ_JL='#4B5563';
function plzCak(){return PPK==='Semua PPK'?'w2':ppkPendek(PPK);}
/* JLN. GAJAH MADA (SOE) -> Jl. Gajah Mada (Soe); HENES - DAFALA -> Henes–Dafala */
function plzNama(s){s=String(s||'').replace(/\bBTS\.? KOTA\b/gi,'Kota').replace(/\bJLN\.?/gi,'Jl.').replace(/\bSP\./gi,'Sp.');
  return s.split(/\s+/).map(function(w){if(/^(Jl\.|Sp\.|Kota)$/.test(w))return w;if(/^\(?[IVX]+\)?$/.test(w)||/^PLBN$/i.test(w))return w.toUpperCase();return w.split('-').map(function(q){var b=q.charAt(0)==='('?1:0;return q.slice(0,b)+q.charAt(b).toUpperCase()+q.slice(b+1).toLowerCase();}).join('-');}).join(' ').replace(/ - /g,'–');}
function plzRuas(id){return ruasMeta()[id]||{id:id,nama:id};}
function plzHariIni(){return ymdLokal(new Date());}
/* sertifikat AMP dihitung terhadap hari ini, bukan terhadap hari data peta diproses */
function ampStatus(a){if(a.exp){var h=plzHariIni();if(a.exp<h)return 'habis';return selisihHari(a.exp)<=90?'segera':'ok';}return a.st==='ok'||a.st==='segera'||a.st==='habis'?a.st:'na';}
function plzKm(a,b){var x=(a[0]-b[0])*111.195,y=(a[1]-b[1])*111.195*Math.cos((a[0]+b[0])*Math.PI/360);return Math.sqrt(x*x+y*y);}
/* jarak garis lurus tiap titik ruas ke AMP bersertifikat terdekat; dihitung sekali per data peta dan per hari */
function plzAmp(){var h=plzHariIni();if(PETA._plA&&PETA._plA.h===h)return PETA._plA;var A=(PETA.amp||[]).filter(function(a){return /ok|segera/.test(ampStatus(a))&&a.lat&&a.lon;}),o={h:h,n:A.length,r:{}};
  PETA.ruas.forEach(function(r){if(!r.w2)return;var mx=0,am=null,g=garisRuas(r).map(function(l){return l.map(function(q){var d=1e9,c=null;A.forEach(function(a){var z=plzKm(q,[a.lat,a.lon]);if(z<d){d=z;c=a;}});if(c&&d>mx){mx=d;am=c;}return c?d:null;});});o.r[r.id]={g:g,mx:am?mx:null,am:am};});PETA._plA=o;return o;}

/* ---------- isi tiap pilihan. Hasil: j judul, s keterangan, L daftar [nama, keterangan, nilai, klik], lg legenda, T titik {la,lo,b bobot,...}, ke menu asal */
function plzData(k){
  var c=plzCak(),R=PETA.ruas.filter(function(r){return r.w2&&r.g&&ppkCocok(r.ppk);}),o={k:k,R:R,T:[],L:[],lg:[],s:''};
  if(k==='jalan'){
    var per=periodeList_().slice(-1)[0],S=statJalan(per,c),km=S.tot.RR+S.tot.RB,B={};
    S.seg.forEach(function(x){if(!B[x.id]||x.iri>B[x.id].iri)B[x.id]=x;});
    o.per=per;o.km=km;o.seg=S.seg;o.j=km>0?f2(km,1)+' km rusak':'Tidak ada jalan rusak';o.s='IRI '+per+', dari '+f2(S.tot.km,1)+' km';
    o.L=S.ruas.filter(function(r){return r.RR+r.RB>0.0005;}).sort(function(a,b){return b.RR+b.RB-a.RR-a.RB;}).map(function(r){return [plzNama(r.nama),r.ppk+(r.RB>0?', rusak berat '+f2(r.RB,1)+' km':''),f2(r.RR+r.RB,1)+' km',"bukaStrip('"+r.id+"',1,"+B[r.id].hm*100+")"];});
    o.lg=[[KJL.RR,'Rusak ringan'],[KJL.RB,'Rusak berat'],[PLZ_JL,'Mantap']];o.ke=['kemantapan','Buka Kemantapan jalan'];
  }else if(k==='jbt'){
    var J=(PETA.jbt||[]).filter(function(j){return jbtDalam(j,c);}),X=J.filter(function(j){return j.k!=null&&j.k>=3;}).sort(function(a,b){return b.k-a.k||(b.p||0)-(a.p||0);});
    o.n=X.length;o.j=X.length?X.length+' jembatan rusak':'Tidak ada jembatan rusak';o.s='dari '+J.length+' jembatan, box, dan deker';
    o.kecil=J.filter(function(j){return X.indexOf(j)<0&&j.lat&&j.lon;}).map(function(j){return {la:j.lat,lo:j.lon};});
    o.T=X.map(function(j){return {la:j.lat,lo:j.lon,b:j.k,j:j};});
    o.baris=function(t){var j=t.j;return [plzNama(j.n),plzNama(plzRuas(j.r).nama)+(j.p?', '+f2(j.p,1).replace(/,0$/,'')+' m':''),KJN[j.k]+' ('+j.k+')',"plzKet('jbt','"+esc(j.id)+"')"];};
    o.L=o.T.map(o.baris);o.BN=bnHitung(c).L;o.lg=[['#B45309','Rusak ringan'],[KJ[4],'Ada yang berat atau kritis'],['#fff','Mantap atau belum bernilai']];if(o.BN.length)o.lg.push([BN_W,o.BN.length+(innerWidth<700?' bottleneck (BN)':' bottleneck')+', lebar di bawah '+f2(bnBatas(),1)+' m','height:4px;width:18px;border-radius:2px']);o.ke=['jembatan','Buka Kondisi jembatan'];
  }else if(k==='lsr'){
    var sy=terbatas()?ppkPendek(M.terbatas.nama):'',A=lsrGab().filter(function(t){return ppkCocok(t.ppk)&&(!sy||t.ppk===sy);}),bl=A.filter(function(t){return t.st==='belum';}),ks=A.filter(function(t){return t.st==='kosong';}).length;
    o.n=A.length;o.j=!A.length?'Belum ada titik longsoran':bl.length?bl.length+' longsoran belum ditangani':'Tidak ada yang berstatus belum ditangani';o.s=A.length?'dari '+A.length+' titik'+(ks?', '+ks+' titik statusnya belum diisi':''):'';
    o.T=A.map(function(t){return {la:+t.lat,lo:+t.lon,b:t.st==='belum'?1:0,t:t};});
    o.baris=function(q){var t=q.t,m=t.rid?staDekat(t.rid,+t.lat,+t.lon):null;return [t.rid?plzNama(plzRuas(t.rid).nama):t.ruas||lsrJudul(t),(m!=null?'STA '+staTeks(m/100):lsrJudul(t))+(q.b?'':', '+LSR_N[t.st].toLowerCase()),t.p?f2(t.p,0)+' m':'belum diukur',"plzKet('lsr','"+esc(t.id)+"')"];};
    o.L=o.T.filter(function(q){return q.b;}).sort(function(a,b){return (b.t.p||0)-(a.t.p||0);}).map(o.baris);o.lg=[[GYW.merah,'Ada yang belum ditangani'],[GYW.abu,'Kebanyakan tanpa status'],[GYW.hijauT,'Kebanyakan sudah ditangani']];o.ke=['longsor','Buka Titik longsoran'];
  }else if(k==='paket'){
    var P=M.paket.filter(function(p){return inPPK(p.ppk);}),D=P.filter(function(p){return p.lintang&&p.bujur;}),kl=function(p){return lajurKelompok(p);},pr=P.filter(function(p){return kl(p)==='perlu';});
    o.n=D.length;o.j=pr.length?pr.length+' paket perlu tindakan':'Tidak ada paket yang perlu tindakan';o.s=D.length+' dari '+P.length+' paket punya titik lokasi';
    o.T=D.map(function(p){var g=kl(p);return {la:+p.lintang,lo:+p.bujur,b:g==='perlu'?3:g==='selesai'?1:2,p:p,c:g==='perlu'?GYW.merah:g==='selesai'?GYW.hijauT:g==='mulai'?GYW.abu:GYW.biru};});
    o.baris=function(q){var p=q.p;return [lajurNama(p),ppkPendek(p.ppk)+', '+LAJUR_N[kl(p)][0].toLowerCase(),f2(lajurFis(p).v)+'%',"kartu('"+p.kode+"')"];};
    o.L=(pr.length?pr:P.filter(function(p){return kl(p)!=='selesai';})).slice().sort(lajurUrut).map(function(p){return o.baris({p:p});});if(!pr.length&&o.L.length)o.ju='Belum selesai, yang terendah di atas';
    o.lg=[[GYW.merah,'Perlu tindakan'],[GYW.biru,'Berjalan'],[GYW.hijauT,'Selesai']];if(P.some(function(p){return kl(p)==='mulai';}))o.lg.push([GYW.abu,'Belum mulai']);o.ke=['paket','Buka daftar Paket'];
  }else{
    var am=plzAmp(),A2=(PETA.amp||[]).filter(dekatW2),Q=(PETA.quarry||[]).filter(dekatW2),J30=R.filter(function(r){return am.r[r.id]&&am.r[r.id].mx>30;}).sort(function(a,b){return am.r[b.id].mx-am.r[a.id].mx;}),nm=function(a){return String(a.nama||'').replace(/^PT\.? */,'');};
    o.n=A2.length;o.nq=Q.length;o.am=am;o.j=!am.n?'Tidak ada AMP bersertifikat':J30.length?J30.length+' ruas lebih dari 30 km dari AMP':'Semua ruas dalam 30 km dari AMP';o.s=A2.length+' AMP dan '+Q.length+' quarry dalam 30 km dari ruas PJN II. Jaraknya garis lurus ke AMP bersertifikat.';
    o.T=A2.map(function(a){return {la:a.lat,lo:a.lon,b:1,a:a,st:ampStatus(a)};});o.Q=Q.map(function(a){return {la:a.lat,lo:a.lon,a:a};});
    o.L=(J30.length?J30:R.filter(function(r){return am.r[r.id]&&am.r[r.id].mx!=null;}).sort(function(a,b){return am.r[b.id].mx-am.r[a.id].mx;})).map(function(r){var z=am.r[r.id];return [plzNama(r.nama),r.ppk+(z.am?', AMP '+nm(z.am):''),f2(z.mx,0)+' km',"bukaStrip('"+r.id+"',1,0)"];});
    o.lg=[[GYW.hijauT,'AMP, sertifikat berlaku'],[GYW.merah,'AMP, sertifikat habis'],[GYW.abu,'AMP, tanggal sertifikat kosong'],['#795548','Quarry'],[GYW.jingga,'Ruas 15 sampai 30 km dari AMP'],[GYW.merah,'Ruas lebih dari 30 km']];
  }
  return o;}

/* ---------- gambar */
/* dua pulau: Timor dan Alor-Pantar, dibedakan menurut lintang supaya berlaku untuk PPK mana pun */
function plzUtara(la){return la>-8.72;}
function plzPr(w,h,ru,T,pd){var ks=Math.cos(9.2*Math.PI/180),a0=1e9,a1=-1e9,c0=1e9,c1=-1e9,ik=function(la,lo){var X=lo*ks,Y=-la;a0=Math.min(a0,X);a1=Math.max(a1,X);c0=Math.min(c0,Y);c1=Math.max(c1,Y);};
  ru.forEach(function(r){garisRuas(r).forEach(function(l){l.forEach(function(q){ik(q[0],q[1]);});});});
  /* titik yang tersasar jauh (salah koordinat) tidak boleh mengecilkan seluruh peta */
  var b=[a0,a1,c0,c1],kosong=a0>a1,ada=0;T.forEach(function(t){var X=t.lo*ks,Y=-t.la;if(kosong||(X>b[0]-0.6&&X<b[1]+0.6&&Y>b[2]-0.6&&Y<b[3]+0.6)){ik(t.la,t.lo);ada++;}});if(a0>a1)return null;
  var lx=Math.max(0,0.16-(a1-a0))/2,ly=Math.max(0,0.16-(c1-c0))/2;a0-=lx;a1+=lx;c0-=ly;c1+=ly;
  var s=Math.min((w-pd[0]-pd[2])/(a1-a0),(h-pd[1]-pd[3])/(c1-c0)),ox=pd[0]+(w-pd[0]-pd[2]-(a1-a0)*s)/2,oy=pd[1]+(h-pd[1]-pd[3]-(c1-c0)*s)/2;
  return {w:w,h:h,s:s,luar:T.length-ada,x:function(lo){return ox+(lo*ks-a0)*s;},y:function(la){return oy+(-la-c0)*s;},la:function(y){return -((y-oy)/s+c0);},lo:function(x){return ((x-ox)/s+a0)/ks;},rasio:(c1-c0)/(a1-a0),d:function(X,Y,m){m=m||0;return X>-m&&X<w+m&&Y>-m&&Y<h+m;}};}
function plzGaris(P,L,e){var q=[];L.forEach(function(p,j){var x=P.x(p[1]),y=P.y(p[0]),z=q[q.length-1];if(!z||j===L.length-1||Math.abs(x-z[0])+Math.abs(y-z[1])>=(e||1.2))q.push([x,y]);});return q.length>1?'M'+q.map(function(p){return gyN(p[0])+' '+gyN(p[1]);}).join('L'):'';}
function plzHalus(c,w){return ' stroke="'+c+'" stroke-width="'+(w||4)+'" paint-order="stroke" stroke-linejoin="round"';}
function plzDasar(P,ru,judul,tebal){var s='';if(!P.osm){s=gyLatar(P.x,P.y,P.w,P.h,{riak:[[40,'#9DC5E0'],[24,'#AECFE6'],[10,'#C0DAEC']],e:1.1,batas:P.z>11?2.2:1.5});
  [['Timor Leste',125.17,-8.87,'#57524A','#DDD9CE'],['Timor Leste',124.3,-9.27,'#57524A','#DDD9CE'],['Timor Leste',125.13,-9.27,'#57524A','#DDD9CE'],['Laut Sawu',124.12,-9.03,'#1F4E6B','#8DB9D9'],['Selat Ombai',124.62,-8.5,'#1F4E6B','#8DB9D9']].forEach(function(q){var x=P.x(q[1]),y=P.y(q[2]);var V=P.v||[0,0,P.w,P.h];if(x>V[0]+42&&x<V[2]-42&&y>V[1]+(P.m?56:20)&&y<V[3]-24)s+=gyT(x,y,q[0],{z:13,c:q[3],a:'middle',x:' font-style="italic"'+plzHalus(q[4])});});}
  ru.forEach(function(r){var d=garisRuas(r).map(function(l){return plzGaris(P,l);}).join('');if(!d)return;
    s+='<g class="plzR" data-k="'+esc(plzNama(r.nama)+', '+r.ppk+'. Klik untuk menyusuri jalannya')+'" onclick="plzKeStrip(event,\''+r.id+'\')">'+gyP(d,{s:'transparent',w:20})+gyP(d,{s:'#fff',w:tebal+3.5})+gyP(d,{s:PLZ_JL,w:tebal})+'</g>';});
  return s;}
/* letak nama kota: dipakai untuk menulisnya dan untuk daerah yang dihindari kotak paket dan AMP */
function plzKota(P){return GY_KOTA.map(function(k){var x=P.x(k[1]),y=P.y(k[2]);if(!P.d(x,y,-10))return null;var n=k[0],a=n==='Kefamenanu'||n==='Betun'?'start':'end',l=pLebar(n,13,700)+14,dy=n==='Kefamenanu'?22:n==='Betun'?5:n==='Kalabahi'?-8:17;if(a==='end'&&x-l<4)a='start';else if(a==='start'&&x+l>P.w-4)a='end';var s=a==='start';
  return {n:n,x:x,y:y,a:a,tx:x+(s?11:-11),ty:y+dy,z:[s?x-7:x-l,Math.min(y-7,y+dy-13),s?x+l:x+7,Math.max(y+7,y+dy+4)]};}).filter(Boolean);}
function plzHias(P,judul){var s='',km=P.s>900?5:10,L=km/111.32*P.s;if(P.osm)return s;   /* tidak menangkap klik */
  plzKota(P).forEach(function(k){s+=gyR(k.x-4.5,k.y-4.5,9,9,'#fff',2,'',0,' stroke="'+GYW.navy+'" stroke-width="2"')+gyT(k.tx,k.ty,k.n,{z:13,w:700,c:GYW.navy,a:k.a,x:plzHalus('#F5EFDD')});});
  if(judul){var V=P.v||[0,0,P.w,P.h],jx=P.m?V[0]+54:10,jy=P.m?V[1]+10:10;s+=gyR(jx,jy,pLebar(judul,13,600)+24,28,'#fff',14,'',0,' stroke="rgba(20,39,74,.14)" stroke-width="1"')+gyT(jx+12,jy+18.5,judul,{z:13,w:600,c:GYW.navy});}
  if(P.m)return s;return s+'<path d="M'+gyN(P.w-14-L)+' '+(P.h-20)+'v5h'+gyN(L)+'v-5" fill="none" stroke="'+GYW.navy+'" stroke-width="1.6"/>'+gyT(P.w-14-L/2,P.h-21,km+' km',{z:12,w:600,c:GYW.navy,a:'middle',x:plzHalus('#F5EFDD',3)})+gyT(8,P.h-8,'© OpenStreetMap',{z:12,c:'#1F4E6B',x:plzHalus('#C0DAEC',3)});}
/* gabung titik yang jaraknya kurang dari jr piksel; yang paling berat menjadi pusatnya */
function plzRumpun(P,T,jr){var G=[];T.slice().sort(function(a,b){return b.b-a.b;}).forEach(function(t){var X=P.x(t.lo),Y=P.y(t.la);if(!P.d(X,Y))return;var g=G.filter(function(q){return Math.hypot(q.x-X,q.y-Y)<jr;})[0];if(g)g.L.push(t);else G.push({x:X,y:Y,L:[t]});});return G.sort(function(a,b){return a.L.length-b.L.length;});}
/* geser kotak yang bertumpuk; larang = kotak nama kota */
function plzUrai(P,K,lb,tg,larang){for(var n=0;n<280;n++){var gr=0;K.forEach(function(a,i){for(var j=i+1;j<K.length;j++){var c=K[j],dx=c.x-a.x,dy=c.y-a.y;if(Math.abs(dx)<lb&&Math.abs(dy)<tg){gr=1;var s;if(lb-Math.abs(dx)<tg-Math.abs(dy)){s=(lb-Math.abs(dx))/2*(dx>=0?1:-1);a.x-=s;c.x+=s;}else{s=(tg-Math.abs(dy))/2*(dy>=0?1:-1);a.y-=s;c.y+=s;}}}});
    K.forEach(function(a){(n<190?larang||[]:[]).forEach(function(z){var ox=Math.min(a.x+lb/2-z[0],z[2]-a.x+lb/2),oy=Math.min(a.y+tg/2-z[1],z[3]-a.y+tg/2);if(ox>0&&oy>0){gr=1;if(ox<oy)a.x+=ox*(a.x>(z[0]+z[2])/2?1:-1);else a.y+=oy*(a.y>(z[1]+z[3])/2?1:-1);}});var V=P.v&&a.x0>=P.v[0]&&a.x0<=P.v[2]&&a.y0>=P.v[1]&&a.y0<=P.v[3]?P.v:[0,0,P.w,P.h];a.x=Math.min(V[2]-lb/2-3,Math.max(V[0]+lb/2+3,a.x));a.y=Math.min(V[3]-tg/2-(P.m?6:26),Math.max(V[1]+tg/2+(P.judul?42:V===P.v&&innerWidth<700?56:4),a.y));});if(!gr)break;}return K;}
function plzLarang(P){return plzKota(P).map(function(k){return k.z;});}
var PLZ_PABRIK='<path d="M-10 9V-7h7v16M-9.4 -7l1.6-3h3.4l1.6 3M1 -9h4v11M-3 2h13v7H-3" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>',PLZ_BATU=[[-1,0.15],[-0.62,-0.72],[0.1,-1],[0.78,-0.62],[1,0.2],[0.55,0.9],[-0.55,0.92]];
/* tombol di atas peta: bisa diklik, disentuh, dan dibuka dengan Enter */
function plzTb(isi,ket,klik,x,y,i){return '<g class="plzT" role="button" tabindex="0" aria-label="'+esc(ket)+'" data-k="'+esc(ket)+'" onclick="'+esc(klik)+'" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();this.onclick(event)}" transform="translate('+gyN(x)+' '+gyN(y)+')">'+gyG(isi,'pop',i)+'</g>';}
function plzLapis(P,o,ru,hp){var s='',i=0,st=0.8,tb=hp?6:8,kt=P.k||'A',buka=function(L){return "plzBuka("+(PLZ.G[kt].push(L)-1)+",'"+kt+"')";};if(P.m)tb=P.tb;
  if(o.k==='jalan'){var dl={};ru.forEach(function(r){dl[r.id]=1;});[['RR',KJL.RR,tb],['RB',KJL.RB,tb+2]].forEach(function(q,z){var d={},pt='';o.seg.forEach(function(x){if(x.k!==q[0]||!dl[x.id])return;var t=titikSta(x.id),a=t&&(t[x.hm]||t[x.hm+1]),b=t&&(t[x.hm+1]||t[x.hm]);if(!a||!b)return;d[x.id]=(d[x.id]||'')+'M'+gyN(P.x(a[1]))+' '+gyN(P.y(a[0]))+'L'+gyN(P.x(b[1])+0.1)+' '+gyN(P.y(b[0]));});
      Object.keys(d).forEach(function(id){pt+=z?'':gyP(d[id],{s:'#fff',w:q[2]+5});});Object.keys(d).forEach(function(id){pt+='<g class="plzR" data-k="'+esc(plzNama(plzRuas(id).nama)+': '+KJLN[q[0]].toLowerCase()+'. Klik untuk melihat titiknya')+'" onclick="plzKeStrip(event,\''+id+'\',1)">'+gyP(d[id],{s:q[1],w:q[2],k:'muncul',i:6+z*10+(i++)*0.5})+'</g>';});s+=pt;});return s;}
  if(o.k==='jbt'){o.kecil.forEach(function(t){var X=P.x(t.lo),Y=P.y(t.la);if(P.d(X,Y))s+='<circle cx="'+gyN(X)+'" cy="'+gyN(Y)+'" r="2.6" fill="#fff" stroke="'+PLZ_JL+'" stroke-width="1"/>';});
    /* garis bottleneck di bawah rumpun, labelnya di atas dan menghindari rumpun; satu dua bottleneck cukup terlihat dari garisnya */
    var R=plzRumpun(P,o.T,hp?22:25),jr=function(g){return (hp?9:10)+Math.min(9,(g.L.length-1)*1.5);},LR=R.map(function(g){var r=jr(g)+2;return [g.x-r,g.y-r,g.x+r,g.y+r];}).concat(P.m?[[P.v[0],P.v[1],P.v[0]+52,P.v[1]+166],kt==='B'?[P.v[0]+50,P.v[1],P.v[0]+205,P.v[1]+46]:[P.v[2]-226,P.v[1],P.v[2],P.v[1]+(hp?58:50)]]:[]),BN=(o.BN||[]).filter(function(d){return ru.some(function(r){return r.id===d.j.r;});}),
      bn=bnSvg(BN,function(la,lo){return [P.x(lo),P.y(la)];},P.z>=BN_DEKAT,{larang:LR,min:3,kotak:P.v||[0,0,P.w,P.h],tampak:function(x,y){return P.d(x,y);},klik:function(d){return "plzKet('jbt','"+esc(d.j.id)+"')";},dekati:function(T){return "plzDekat("+JSON.stringify(T.map(function(t){return [+(+t.d.j.lat).toFixed(5),+(+t.d.j.lon).toFixed(5)];}))+",'"+kt+"')";}});
    s+=bn[0];R.forEach(function(g){var m=g.L.reduce(function(a,t){return Math.max(a,t.b);},0),n=g.L.length;s+=plzTb('<circle r="'+gyN(jr(g))+'" fill="'+(m>=4?KJ[4]:'#B45309')+'" stroke="#fff" stroke-width="2"/>'+gyT(0,4.6,String(n),{z:13,w:700,c:'#fff',a:'middle'}),n+' jembatan rusak di sini, terburuk '+KJN[m].toLowerCase(),buka(g.L),g.x,g.y,(i++)*st);});return s+bn[1];}
  if(o.k==='lsr'){plzRumpun(P,o.T,hp?23:27).forEach(function(g){var n=g.L.length,bl=g.L.filter(function(t){return t.t.st==='belum';}).length,ks=g.L.filter(function(t){return t.t.st==='kosong';}).length,r=(hp?10:11)+Math.min(10,(n-1)*1.1);
      s+=plzTb('<path d="M'+PLZ_BATU.map(function(q){return gyN(q[0]*r)+' '+gyN(q[1]*r);}).join('L')+'Z" fill="'+(bl?GYW.merah:ks*2>n?GYW.abu:GYW.hijauT)+'" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>'+gyT(0,4.6,String(n),{z:13,w:700,c:'#fff',a:'middle'}),n+' titik longsoran di sini'+(bl?', '+bl+' belum ditangani':'')+(ks?', '+ks+' belum berstatus':''),buka(g.L),g.x,g.y,(i++)*st);});return s;}
  var K=o.T.map(function(t){var X=P.x(t.lo),Y=P.y(t.la);return {x:X,y:o.k==='mat'?Y-(hp?20:26):Y,x0:X,y0:Y,t:t};}).filter(function(q){return P.d(q.x0,q.y0);}),kaki=function(){K.forEach(function(q){s+=gyP('M'+gyN(q.x0)+' '+gyN(q.y0)+'L'+gyN(q.x)+' '+gyN(q.y),{s:GYW.navy,w:1.6})+'<circle cx="'+gyN(q.x0)+'" cy="'+gyN(q.y0)+'" r="3" fill="'+GYW.navy+'"/>';});};
  if(o.k==='paket'){var lb=hp?36:42,tk=hp?26:30;plzUrai(P,K,lb+2,tk+2,plzLarang(P));kaki();K.sort(function(a,b){return a.t.b-b.t.b;}).forEach(function(q){var p=q.t.p,sg=String(atSingkat_(p,M.paket)||p.kode).slice(0,5);s+=plzTb(gyR(-lb/2,-tk/2,lb,tk,q.t.c,7,'',0,' stroke="#fff" stroke-width="2"')+gyT(0,4.6,sg,{z:Math.min(13,Math.floor((lb-4)/(sg.length*0.68))),w:700,c:'#fff',a:'middle'}),sg+' ('+p.kode+') '+lajurNama(p)+': fisik '+f2(lajurFis(p).v)+'%',"kartu('"+p.kode+"')",q.x,q.y,(i++)*st);});return s;}
  /* AMP dan quarry */
  var W={b:'',c:''};ru.forEach(function(r){var z=o.am.r[r.id];if(!z)return;garisRuas(r).forEach(function(l,j){var kn=null,L=[],tt=function(q){if(kn&&L.length)W[kn]+=plzGaris(P,q?L.concat([q]):L);L=[];};l.forEach(function(q,m){var d=z.g[j][m],w=d==null?null:d>30?'c':d>15?'b':null;if(w!==kn){tt(q);kn=w;}if(w)L.push(q);});tt();});});
  [['b',GYW.jingga],['c',GYW.merah]].forEach(function(q){if(W[q[0]])s+='<g pointer-events="none">'+gyP(W[q[0]],{s:'#fff',w:tb+4})+gyP(W[q[0]],{s:q[1],w:tb,k:'muncul',i:4})+'</g>';});
  o.Q.forEach(function(t,j){var X=P.x(t.lo),Y=P.y(t.la);if(P.d(X,Y,-4))s+=plzTb('<path d="M0 -9l9 15h-18z" fill="#795548" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/>','Quarry '+t.a.nama,"plzKet('quarry',"+PETA.quarry.indexOf(t.a)+")",X,Y,(i++)*st);});
  plzUrai(P,K,35,33,plzLarang(P));kaki();K.forEach(function(q){var a=q.t.a,e=q.t.st;s+=plzTb(gyR(-16,-15,32,30,e==='habis'?GYW.merah:e==='na'?GYW.abu:GYW.hijauT,7,'',0,' stroke="#fff" stroke-width="2"')+PLZ_PABRIK,'AMP '+a.nama+': '+(a.exp?(e==='habis'?'sertifikat habis ':'sertifikat sampai ')+tg(a.exp):ASTN[e].toLowerCase()),"plzKet('amp',"+PETA.amp.indexOf(a)+")",q.x,q.y,(i++)*st);});
  return s;}
function plzSvg(id,w,h,ru,o,T,judul,hp){var OT=o.T,OQ=o.Q,ot=Object.assign({},o,{T:T,Q:(OQ||[]).filter(function(t){return T._u==null||plzUtara(t.la)===T._u;})}),P=plzPr(w,h,ru,T.concat(ot.Q),hp?[16,judul?34:18,16,26]:[30,judul?46:30,30,34]);if(!P)return '';P.judul=judul;P.k=id==='plzB'?'B':'A';P.z=9;PLZ.W[id]=P;PLZ.luar+=P.luar;var kl=gyKlip('<rect width="'+w+'" height="'+h+'" rx="10"/>');
  return '<svg xmlns="http://www.w3.org/2000/svg" id="'+id+'_s" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" role="group" aria-label="'+esc('Peta '+(judul||'ruas PJN Wilayah II')+': '+o.j)+'" style="display:block">'+kl[1]+'<g clip-path="url(#'+kl[0]+')">'+plzDasar(P,ru,judul,hp?4:5.5)+(o.k==='jalan'?plzLapis(P,ot,ru,hp):'')+'<g pointer-events="none">'+plzHias(P,judul)+'</g>'+(o.k==='jalan'?'':plzLapis(P,ot,ru,hp))+'</g></svg>';}
/* ---------- peta bergerak (Leaflet) */
/* proyeksi Web Mercator dari keadaan peta, dengan pinggiran 25% di luar bingkai supaya geseran pendek tidak memperlihatkan tepi kosong. v = bagian yang terlihat */
function plzPL(m,kt){var z=m.getZoom(),sk=256*Math.pow(2,z),u=m.getSize(),px=Math.round(u.x*0.25),py=Math.round(u.y*0.25),o=m.containerPointToLayerPoint([-px,-py]),org=m.getPixelOrigin(),bx=org.x+o.x,by=org.y+o.y,w=u.x+2*px,h=u.y+2*py,ks=Math.cos(9.2*Math.PI/180),al=kt==='B';
  return {m:m,k:al?'B':'A',judul:al?'Alor dan Pantar':'',o:o,z:z,w:w,h:h,s:sk/360/ks,osm:!al&&plzOsm(),tb:Math.min(10,(innerWidth<700?4.5:5.5)+Math.max(0,z-9.5)*0.9),v:[px,py,px+u.x,py+u.y],
    x:function(lo){return (lo+180)/360*sk-bx;},y:function(la){var q=Math.sin(la*Math.PI/180);return (0.5-Math.log((1+q)/(1-q))/(4*Math.PI))*sk-by;},lo:function(x){return (x+bx)/sk*360-180;},la:function(y){var n=Math.PI-2*Math.PI*(y+by)/sk;return 180/Math.PI*Math.atan(0.5*(Math.exp(n)-Math.exp(-n)));},
    d:function(X,Y,t){t=t||0;return X>-t&&X<w+t&&Y>-t&&Y<h+t;}};}
function plzOsm(){return menuSimpan('sas_gaya').petaLatar==='osm'&&typeof L!=='undefined';}
/* nama ruas ditulis saat peta sudah dekat */
function plzNamaRuas(P,ru){if(P.z<11.5)return '';var K=[],s='';ru.forEach(function(r){var T=[];garisRuas(r).forEach(function(l){l.forEach(function(q){var x=P.x(q[1]),y=P.y(q[0]);if(x>P.v[0]+30&&x<P.v[2]-30&&y>P.v[1]+24&&y<P.v[3]-24)T.push([x,y]);});});if(T.length<4)return;var t=plzNama(r.nama),l=pLebar(t,13,600)+12,a=T[Math.floor(T.length/2)],y=a[1]+4,dk=T.filter(function(q){return Math.abs(q[1]-a[1])<12;}).map(function(q){return q[0];}),x=Math.min.apply(null,dk)-14-l/2;if(x-l/2<P.v[0]+(y<P.v[1]+190?52:4))x=Math.max.apply(null,dk)+16+l/2;
    if(K.some(function(k){return Math.abs(k[0]-x)<(k[2]+l)/2&&Math.abs(k[1]-y)<20;}))return;K.push([x,y,l]);s+=gyT(x,y,t,{z:13,w:600,c:GYW.navy,a:'middle',x:plzHalus(P.osm?'#fff':'#F5EFDD',4)});});return s;}
function plzIsi(P,o,id,judul){o=o||PLZ.D;var hp=innerWidth<700,ru=o.R,lap=plzLapis(P,o,ru,hp);
  return '<svg xmlns="http://www.w3.org/2000/svg" id="'+(id||'plzA')+'_s" width="'+P.w+'" height="'+P.h+'" viewBox="0 0 '+P.w+' '+P.h+'" role="group" aria-label="'+esc('Peta '+(judul||'ruas PJN Wilayah II')+': '+o.j)+'" style="display:block">'+plzDasar(P,ru,judul||'',P.tb)+(o.k==='jalan'?lap:'')+'<g pointer-events="none">'+plzHias(P,judul||'')+plzNamaRuas(P,ru)+'</g>'+(o.k==='jalan'?'':lap)+'</svg>';}
var PLZ_LP=null;
function plzLapisan(kt){kt=kt==='B'?'B':'A';if(!PLZ_LP)PLZ_LP=L.Layer.extend({
  initialize:function(k){this._kt=k==='B'?'B':'A';},
  getEvents:function(){var e={viewreset:this.gambar,moveend:this.gambar};if(this._zoomAnimated)e.zoomanim=this._anim;return e;},
  onAdd:function(){this._d=L.DomUtil.create('div','plzSv'+(this._zoomAnimated?' leaflet-zoom-animated':''));this.getPane().appendChild(this._d);this.gambar();},
  onRemove:function(){if(this._d)this._d.remove();this._d=null;},
  gambar:function(){var m=this._map,al=this._kt==='B',o=al?PLZ.DB:PLZ.D;if(!m||!this._d||!o||!m.getSize().x)return;var P=plzPL(m,this._kt);PLZ.G[this._kt]=[];PLZ.W[al?'plzB':'plzA']=P;this._d.innerHTML=plzIsi(P,o,al?'plzB':'plzA',al?'Alor dan Pantar':'');this._z=P.z;this._b=L.latLngBounds(m.layerPointToLatLng(P.o),m.layerPointToLatLng(P.o.add([P.w,P.h])));L.DomUtil.setPosition(this._d,P.o);},
  _anim:function(e){L.DomUtil.setTransform(this._d,this._map._latLngBoundsToNewLayerBounds(this._b,e.zoom,e.center).min,this._map.getZoomScale(e.zoom,this._z));}});return new PLZ_LP(kt);}
/* wilayah awal: ruas yang dipilih dan titiknya; titik yang tersasar jauh tidak ikut */
function plzBatas(ru,T){var b=L.latLngBounds([]);ru.forEach(function(r){garisRuas(r).forEach(function(l){l.forEach(function(q){b.extend(q);});});});var c=b.isValid()?b.pad(0):null;T.forEach(function(t){if(!t.la||!t.lo)return;if(!c||t.lo>c.getWest()-0.6&&t.lo<c.getEast()+0.6&&t.la>c.getSouth()-0.6&&t.la<c.getNorth()+0.6)b.extend([t.la,t.lo]);});return b;}
function plzRumah(kt){if(PLZ.stk)PLZ.stk[kt||'A']=[];var al=kt==='B',m=al?PLZ.mB:PLZ.m,B=al?PLZ.batasB:PLZ.batas;if(!m||!B||!B.isValid())return;PLZ[al?'pasB':'pas']=1;try{m.options.zoomSnap=!al&&plzOsm()?0.5:0;m.fitBounds(B,{paddingTopLeft:al?[52,44]:[innerWidth<700?22:52,50],paddingBottomRight:al?[18,22]:[24,30],animate:false,maxZoom:13});}finally{PLZ[al?'pasB':'pas']=0;m.options.zoomSnap=!al&&plzOsm()?1:0.5;}PLZ[al?'rumahB':'rumah']=1;plzGeser(kt);}
/* di HP, selama peta masih di tampilan awal, satu jari menggulir halaman; sesudah diperbesar satu jari menggeser peta */
function plzGeser(kt){var al=kt==='B',m=al?PLZ.mB:PLZ.m,rm=al?PLZ.rumahB:PLZ.rumah;if(!m||!m.dragging)return;if(L.Browser.mobile&&rm&&!m.getContainer().closest('.fsx'))m.dragging.disable();else m.dragging.enable();}
function plzUbin(){var m=PLZ.m;if(!m)return;if(PLZ.ubin){m.removeLayer(PLZ.ubin);PLZ.ubin=null;}var osm=plzOsm();m.getContainer().classList.toggle('plzOsm',osm);m.setMaxZoom(osm?18:15);if(m.attributionControl){m.attributionControl.removeAttribution(GY_SUMBER);if(!osm)m.attributionControl.addAttribution(GY_SUMBER);}
  if(osm){var ok=0,gg=0;PLZ.ubin=L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).on('tileload',function(){ok++;}).on('tileerror',function(){gg++;if(!ok&&gg>=4&&PLZ.ubin){toast('Latar OpenStreetMap tidak bisa dimuat. Peta memakai latar Ilustrasi.',4500);plzLatar('');}}).addTo(m);}
  [].forEach.call(m.getContainer().querySelectorAll('.plzLt button'),function(b){b.setAttribute('aria-pressed',String((b.getAttribute('data-l')==='osm')===osm));});}
function plzLatar(k){var S=menuSimpan('sas_gaya');if(k==='osm')S.petaLatar='osm';else delete S.petaLatar;menuSimpan('sas_gaya',S);plzUbin();plzGambar();}
function plzDekat(T,kt){var al=kt==='B'&&PLZ.mB,m=al?PLZ.mB:PLZ.m;if(!m||!T.length)return;PLZ[al?'rumahB':'rumah']=0;plzGeser(al?'B':'A');m.fitBounds(L.latLngBounds(T).pad(0.12),{maxZoom:15,padding:[44,44]});}
function plzRmKontrol(kt){return L.Control.extend({options:{position:'topleft'},onAdd:function(){var d=L.DomUtil.create('div','leaflet-bar'),b=L.DomUtil.create('a','plzRm',d);b.href='#';b.title='Kembali ke tampilan awal';b.setAttribute('role','button');b.setAttribute('aria-label',b.title);b.innerHTML='<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8l6-5.5L14 8M3.6 7v6.4h8.8V7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>';L.DomEvent.on(b,'click',function(e){L.DomEvent.stop(e);plzRumah(kt);});return d;}});}
function plzPeta(a){var m=PLZ.m;if(m&&m.getContainer()===a&&document.body.contains(a))return m;a.innerHTML='';
  m=PLZ.m=L.map(a,{zoomSnap:0.5,zoomDelta:1,minZoom:7,maxZoom:15,maxBounds:[[-11.4,121.9],[-7.45,128.1]],/* cukup luas untuk layar penuh di HP yang tinggi; bila lebih sempit Leaflet menggeser petanya sendiri */maxBoundsViscosity:0.8,attributionControl:true}).setView([-9.3,124.7],9);PLZ.ubin=null;m.attributionControl.setPrefix(false);L.control.scale({imperial:false,maxWidth:110,position:'bottomleft'}).addTo(m);CH.push({destroy:function(){petaLepas(m);if(PLZ.m===m){PLZ.m=null;PLZ.lp=null;}}});
  m.addControl(new (plzRmKontrol('A'))());tombolLayarPenuh(m,el('plz'));
  var Lt=L.Control.extend({options:{position:'topright'},onAdd:function(){var d=L.DomUtil.create('div','plzLt');d.setAttribute('role','group');d.setAttribute('aria-label','Latar peta');d.innerHTML='<button type="button" data-l="">Ilustrasi</button><button type="button" data-l="osm">OpenStreetMap</button>';L.DomEvent.disableClickPropagation(d);[].forEach.call(d.children,function(b){b.onclick=function(){plzLatar(b.getAttribute('data-l'));};});return d;}});m.addControl(new Lt());
  m.on('zoomstart dragstart',function(){if(!PLZ.pas&&PLZ.m===m)PLZ.rumah=0;});m.on('zoomend',function(){if(!PLZ.pas&&PLZ.m===m)plzGeser('A');});
  a.addEventListener('click',function(e){if(m.dragging&&m.dragging.enabled()&&m.dragging.moved()){e.stopPropagation();e.preventDefault();}},true);   /* lepas geseran bukan klik */
  m.on('resize',PLZ_UK);plzUbin();PLZ.lp=plzLapisan('A');return m;}
/* v7.13 butir 1 (M-02, PEMILIK): jendela Alor dan Pantar interaktif dengan +, -, Home, dan Layar penuh */
function plzPetaB(b){var m=PLZ.mB;if(m&&m.getContainer()===b&&document.body.contains(b))return m;b.innerHTML='';
  m=PLZ.mB=L.map(b,{zoomSnap:0.5,zoomDelta:1,minZoom:8,maxZoom:15,maxBounds:[[-8.85,123.4],[-7.75,125.8]],maxBoundsViscosity:0.8,attributionControl:true}).setView([-8.27,124.55],9.5);m.attributionControl.setPrefix(false);m.attributionControl.addAttribution(GY_SUMBER);L.control.scale({imperial:false,maxWidth:90,position:'bottomleft'}).addTo(m);CH.push({destroy:function(){petaLepas(m);if(PLZ.mB===m){PLZ.mB=null;PLZ.lpB=null;}}});
  m.addControl(new (plzRmKontrol('B'))());tombolLayarPenuh(m,b.parentNode);
  m.on('zoomstart dragstart',function(){if(!PLZ.pasB&&PLZ.mB===m)PLZ.rumahB=0;});m.on('zoomend',function(){if(!PLZ.pasB&&PLZ.mB===m)plzGeser('B');});
  b.addEventListener('click',function(e){if(m.dragging&&m.dragging.enabled()&&m.dragging.moved()){e.stopPropagation();e.preventDefault();}},true);
  m.on('resize',PLZ_UK);PLZ.lpB=plzLapisan('B');return m;}
/* sesudah data longsoran diubah: hitung ulang pilihan yang terbuka tanpa menggeser peta */
function plzMuatUlang(){if(!PLZ.D||!el('plz'))return;PLZ.D=plzData(PLZ.k);plzGambar();}
function plzTinggi(satu,ts,w,hp){var a=el('plzA');if(el('plz').classList.contains('fsx')){a.style.height='calc(100vh - 16px)';return;}var P0=plzPr(w,w,satu,ts,[30,30,30,34]),r=P0?P0.rasio:0.8,tMaks=hp?Math.round(w*1.25):Math.max(480,Math.min(760,innerHeight-190));a.style.height=Math.round(Math.max(hp?w*0.8:400,Math.min(tMaks,w*r+70)))+'px';}
function plzGambar(gerak){var a=el('plzA'),b=el('plzB'),o=PLZ.D;if(!a||!o)return;var w=Math.floor(a.parentNode.clientWidth),hp=innerWidth<700,lf=typeof L!=='undefined'&&L.map;if(w<60)return;PLZ.w=w;PLZ.G={A:[],B:[]};PLZ.luar=0;
  var bagi=function(L,u,la){var x=L.filter(function(t){return plzUtara(la(t))===u;});x._u=u;return x;},lr=function(r){var g=garisRuas(r)[0];return g[Math.floor(g.length/2)][0];},RT=bagi(o.R,false,lr),RA=bagi(o.R,true,lr),TT=bagi(o.T,false,function(t){return t.la;}),TA=bagi(o.T,true,function(t){return t.la;}),dua=RT.length&&RA.length&&!plzOsm();
  if(!RT.length&&!RA.length){if(PLZ.m)PLZ.m=petaLepas(PLZ.m);if(PLZ.mB){PLZ.mB=petaLepas(PLZ.mB);PLZ.lpB=null;}a.style.height='';a.innerHTML='<div class="note" style="padding:14px;font-style:normal">Belum ada ruas untuk '+esc(ppkPendek(PPK))+'. Pilih PPK lain di kanan atas.</div>';b.parentNode.classList.add('hide');plzDaftar();return;}
  b.parentNode.classList.toggle('hide',!dua);var semua=plzOsm(),satu=semua?o.R:RT.length?RT:RA,tq=(o.Q||[]).filter(function(t){return semua||plzUtara(t.la)===!RT.length;}),ts=semua?o.T:RT.length?TT:TA,tb=ts.concat(tq);   /* tb: titik yang ikut menentukan wilayah awal */
  if(dua){var wb=Math.floor(b.clientWidth||b.parentNode.clientWidth||w),QA=(o.Q||[]).filter(function(t){return plzUtara(t.la);});PLZ.DB=Object.assign({},o,{R:RA,T:TA,Q:QA});
    if(lf){b.style.height=b.parentNode.classList.contains('fsx')?'calc(100vh - 16px)':Math.max(210,Math.round(hp?wb*0.66:wb*0.56))+'px';var mB=plzPetaB(b);mB.invalidateSize({animate:false,pan:false});PLZ.batasB=plzBatas(RA,TA.concat(QA));if(PLZ.rumahB||gerak){plzRumah('B');}if(!mB.hasLayer(PLZ.lpB))PLZ.lpB.addTo(mB);else PLZ.lpB.gambar();}
    else{b.style.height='';b.innerHTML=plzSvg('plzB',wb,Math.round(hp?wb*0.62:wb*0.54),RA,o,TA,'Alor dan Pantar',hp);}
  }else{PLZ.DB=null;if(PLZ.mB){PLZ.mB=petaLepas(PLZ.mB);PLZ.lpB=null;}b.style.height='';b.innerHTML='';}
  plzTinggi(satu,tb,w,hp);
  if(lf){var m=plzPeta(a);m.invalidateSize({animate:false,pan:false});PLZ.batas=plzBatas(satu,tb);PLZ.luar+=o.T.filter(function(t){return t.la&&t.lo&&!PLZ.batas.contains([t.la,t.lo])&&!(dua&&plzUtara(t.la));}).length;if(PLZ.rumah||gerak){plzRumah('A');}if(!m.hasLayer(PLZ.lp))PLZ.lp.addTo(m);else PLZ.lp.gambar();}
  else{var h=parseInt(a.style.height,10)||480;a.innerHTML=plzSvg('plzA',w,h,satu,o,ts,RT.length?'':'Alor dan Pantar',hp);}
  [a,b].forEach(function(e){e.classList.remove('gAnim');if(gerak&&pAnimBisa()){e.classList.add('gAnim');setTimeout(function(){e.classList.remove('gAnim');},1950);}});plzDaftar();}
function plzBaris(q){return '<button type="button" class="plzI" onclick="'+esc(q[3])+'"><span><b>'+esc(q[0])+'</b><small>'+esc(q[1])+'</small></span><strong>'+esc(q[2])+'</strong></button>';}
/* daftar di samping: enam teratas, semua, atau isi satu rumpun yang diklik di peta */
function plzDaftar(mode,L,kt){var d=el('plzD'),o=PLZ.D;if(!d||!o)return;var h='',semua=mode==='semua',N=6;
  if(mode==='rumpun'){PLZ.R=L.map(function(t){return [t.la,t.lo];});PLZ.RL=L;PLZ.Rk=kt||'A';h='<h3 class="plzJ">'+(L.length+' '+(o.k==='jbt'?'jembatan rusak':'titik longsoran')+' di sini')+'</h3>'+plzStatus(L)+'<div class="plzKb"><button type="button" class="plzK" onclick="plzDaftar()">‹ Kembali</button>'+plzPecahTb(L)+'</div><div class="plzL">'+L.slice().sort(function(a,b){return b.b-a.b;}).map(function(t){return plzBaris(o.baris(t));}).join('')+'</div>';}
  else h='<h3 class="plzJ">'+esc(o.j)+'</h3>'+(o.s?'<p class="plzS2">'+esc(o.s)+(PLZ.luar?' '+PLZ.luar+' titik koordinatnya di luar peta ini.':'')+'</p>':'')+'<div class="plzG2">'+o.lg.map(function(q){return '<span><i style="background:'+q[0]+(q[0]==='#fff'?';border:1.5px solid '+PLZ_JL:'')+(q[2]?';'+q[2]:'')+'"></i>'+esc(q[1])+'</span>';}).join('')+'</div>'+(o.ju?'<p class="plzS2"><b>'+esc(o.ju)+'</b></p>':'')+'<div class="plzL">'+(semua?o.L:o.L.slice(0,N)).map(plzBaris).join('')+'</div>'+
    '<div class="plzF">'+(o.L.length>N?'<button type="button" class="plzK" onclick="plzDaftar('+(semua?'':"'semua'")+')">'+(semua?'Enam teratas saja':'Tampilkan semua ('+o.L.length+')')+'</button>':'')+(o.ke?'<button type="button" class="plzK" onclick="go(\''+o.ke[0]+'\')">'+esc(o.ke[1])+' ›</button>':'')+'</div>';
  d.innerHTML=h;}
/* v7.16 butir 4: jumlah per status dan tombol Pecah klaster; tombolnya tidak ada bila titiknya terlalu rapat untuk dipisah di perbesaran terdekat peta ini */
function plzStatus(L){var o=PLZ.D,G={},U=o.k==='jbt'?KJN.map(function(n,i){return [String(i),n,KJ[i]];}).concat([['n','Tidak ada data','#94A3B8']]):LSR_ST.map(function(s){return [s,LSR_N[s],LSR_C[s]];});L.forEach(function(t){var s=o.k==='jbt'?t.b==null?'n':String(t.b):t.t&&t.t.st;G[s]=(G[s]||0)+1;});return '<div class="klSt">'+U.filter(function(u){return G[u[0]];}).map(function(u){return '<span><i style="background:'+u[2]+'"></i>'+esc(u[1])+' <b>'+G[u[0]]+'</b></span>';}).join('')+'</div>';}
function plzPecahTb(L){if(!PLZ.m)return '';var a=L.map(function(t){return t.la;}),b=L.map(function(t){return t.lo;}),r=Math.max(Math.max.apply(null,a)-Math.min.apply(null,a),Math.max.apply(null,b)-Math.min.apply(null,b)),kt=PLZ.Rk||'A',st=(PLZ.stk&&PLZ.stk[kt]||[]).length;return (r*23301>30?'<button type="button" class="plzK" onclick="plzPecah()">Pecah klaster</button>':'')+(st?'<button type="button" class="plzK" onclick="plzMundur()">‹ Kembali satu tingkat</button>':'');}
function plzPecah(){var kt=PLZ.Rk||'A',m=kt==='B'&&PLZ.mB?PLZ.mB:PLZ.m;if(!m||!PLZ.R)return;PLZ.stk=PLZ.stk||{};(PLZ.stk[kt]=PLZ.stk[kt]||[]).push({c:m.getCenter(),z:m.getZoom()});tutup3();plzDekat(PLZ.R,kt);plzDaftarTb();if(innerWidth<1000&&!document.querySelector('.fsx')){var p=el(kt==='B'?'plzB':'plzA');if(p)p.scrollIntoView({behavior:'smooth',block:'center'});}}
function plzMundur(){var kt=PLZ.Rk||'A',m=kt==='B'&&PLZ.mB?PLZ.mB:PLZ.m,q=PLZ.stk&&PLZ.stk[kt]&&PLZ.stk[kt].pop();if(!m||!q)return;tutup3();m.setView(q.c,q.z);plzDaftarTb();}
/* tombol di panel ikut jumlah tingkat yang tersisa */
function plzDaftarTb(){var k=document.querySelector('#plzD .plzKb');if(k&&PLZ.RL)k.innerHTML='<button type="button" class="plzK" onclick="plzDaftar()">‹ Kembali</button>'+plzPecahTb(PLZ.RL);}
function plzBuka(i,kt){var L=PLZ.G[kt||'A'][i],o=PLZ.D;if(!L)return;if(L.length===1){new Function(o.baris(L[0])[3])();return;}plzDaftar('rumpun',L,kt||'A');var d=el('plzD'),b0=el('plzB')&&el('plzB').parentNode;if(!d)return;if((b0&&b0.classList.contains('fsx'))||(innerWidth<1000&&el('plz').classList.contains('fsx')))bukaKecil('<h3>'+L.length+' titik di sini</h3>'+plzStatus(L)+'<div class="plzKb">'+plzPecahTb(L)+'</div><div class="plzL">'+L.slice().sort(function(a,b){return b.b-a.b;}).map(function(t){return plzBaris(o.baris(t));}).join('')+'</div>');else if(innerWidth<1000)d.scrollIntoView({behavior:'smooth',block:'start'});}
/* keterangan satu titik: isi yang sama dengan jendela di peta lama, ditambah jalan ke strip map */
function plzKet(j,id){var h='',m=null,r='';if(j==='jbt'){var x=(PETA.jbt||[]).filter(function(q){return String(q.id)===String(id);})[0];if(!x)return;h=popJbt(x);r=x.w2?x.r:'';m=staDekat(x.r,x.lat,x.lon);}else if(j==='lsr'){lsrInfo(id);return;}else h=popMat(PETA[j][+id],j);
  bukaKecil(h+(r&&m!=null?'<div style="margin-top:8px"><button type="button" class="btn sm" onclick="tutup3();bukaStrip(\''+r+'\',1,'+m+')">Susuri jalan di STA '+staTeks(m/100)+'</button></div>':''));}
/* klik di garis ruas: buka strip map di titik terdekat (rusak=1: di segmen rusak terdekat) */
function plzKeStrip(e,id,rusak){var s=e.target.closest('svg'),P=s&&PLZ.W[s.id.replace('_s','')];if(!P){bukaStrip(id,1,0);return;}var b=s.getBoundingClientRect(),k=P.w/b.width,la=P.la((e.clientY-b.top)*k),lo=P.lo((e.clientX-b.left)*k),m=staDekat(id,la,lo);
  if(rusak&&m!=null&&PLZ.D.seg){var bd=1e9,c=m;PLZ.D.seg.forEach(function(x){if(x.id===id&&Math.abs(x.hm*100-m)<bd){bd=Math.abs(x.hm*100-m);c=x.hm*100;}});m=c;}bukaStrip(id,1,m||0);}
window._petaLensa=function(){var k=petaLensa();PLZ.k=k;PLZ.D=null;
  if(!el('plz'))el('main').innerHTML='<div id="plz" class="gC xlNoH"><div class="plzU"><div id="plzA"><div class="load"><div class="spin"></div>Memuat peta…</div></div></div><div class="plzV"><div class="plzB0 hide"><div id="plzB"></div></div><section class="card" id="plzD"><div class="note">Memuat…</div></section></div></div>';
  PLZ.rumah=PLZ.rumah||!PLZ.m?1:0;PLZ.rumahB=PLZ.rumahB||!PLZ.mB?1:0;var siap=function(){if(VIEW!=='peta'||PLZ.k!==k||!el('plz'))return;try{PLZ.D=plzData(k);plzGambar(PLZ.rumah);}catch(e){sasCatch('peta:'+k,e);if(PLZ.m)PLZ.m=petaLepas(PLZ.m);if(PLZ.mB){PLZ.mB=petaLepas(PLZ.mB);PLZ.lpB=null;}el('plzA').innerHTML='';el('plzB').parentNode.classList.add('hide');el('plzD').innerHTML='<div class="msg err">Pilihan ini gagal digambar. Buka "Semua lapisan" untuk peta lengkapnya.</div>';}},gagal=function(t){if(PLZ.m)PLZ.m=petaLepas(PLZ.m);if(PLZ.mB){PLZ.mB=petaLepas(PLZ.mB);PLZ.lpB=null;}el('plzA').innerHTML='';el('plzD').innerHTML='<div class="msg err">'+esc(t)+'</div>';};
  muatPeta(function(){if(VIEW!=='peta'||PLZ.k!==k||!el('plz'))return;if(PETA.kosong||!PETA.ruas)return gagal(PETA.err||'Data peta belum diproses.');
    if(k==='jalan')muatKondisi(function(){if(KON.kosong){if(el('plzD'))gagal(KON.err||'Data kondisi jalan belum ada.');return;}siap();});else if(k==='lsr')muatLsi(siap);else siap();});};
var PLZ_UK=null;   /* ukuran berubah: jendela, putaran HP, atau layar penuh (di iPhone layar penuh tidak mengirim resize jendela, jadi peta juga melapor sendiri) */
(function(){var t=0;PLZ_UK=function(){clearTimeout(t);t=setTimeout(function(){var a=el('plzA'),b=el('plzB'),q=el('plz');if(VIEW!=='peta'||!a||!PLZ.D)return;var fs=q.classList.contains('fsx'),fsB=!!(b&&b.parentNode&&b.parentNode.classList.contains('fsx')),w=a.parentNode.clientWidth;if(Math.abs(w-PLZ.w)>4||fs!==PLZ.fs||fsB!==PLZ.fsB){PLZ.fs=fs;PLZ.fsB=fsB;plzGambar();}},160);};window.addEventListener('resize',PLZ_UK);
  var s=document.createElement('style');s.textContent='#plz{display:grid;grid-template-columns:minmax(0,770fr) minmax(280px,434fr);gap:16px;align-items:start}#plzA,#plzB{border-radius:10px;overflow:hidden}#plzA.leaflet-container,#plzB.leaflet-container{background:#8DB9D9;font:inherit;isolation:isolate}#plzA.plzOsm{background:#ddd}#plzA .plzSv,#plzB .plzSv{position:absolute;left:0;top:0}#plzA .leaflet-control-attribution,#plzB .leaflet-control-attribution{font-size:12px;background:rgba(255,255,255,.8);padding:1px 6px}#plzA .leaflet-control-scale-line,#plzB .leaflet-control-scale-line{font-size:12px;font-weight:600;border-width:0 1.6px 1.6px;border-color:'+GYW.navy+';color:'+GYW.navy+';background:rgba(255,255,255,.75)}#plzA .plzRm,#plzB .plzRm{display:flex;align-items:center;justify-content:center;color:#1E293B}.plzLt{display:flex;background:#fff;border:1px solid var(--graf-abu,#94A3B8);border-radius:999px;padding:2px;box-shadow:0 1px 4px rgba(20,39,74,.18)}.plzLt button{min-height:32px;padding:0 12px;border:0;border-radius:999px;background:none;font:inherit;font-size:14px;font-weight:600;color:'+GYW.navy+';cursor:pointer}.plzLt button[aria-pressed=true]{background:'+GYW.navy+';color:#fff}.plzLt button:focus-visible{outline:3px solid #2E75B6;outline-offset:1px}.plzKb{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 10px}#plz.fsx{display:grid!important;grid-template-columns:minmax(0,1fr) 360px;align-items:start;overflow:hidden;background:#F4F6FA}#plz.fsx .plzV{max-height:calc(100vh - 16px);overflow-y:auto}#plz.fsx .plzL{max-height:none}#plz.fsx #plzA.leaflet-container{height:calc(100vh - 16px)!important;min-height:0!important}.plzB0.fsx{display:block!important;overflow:hidden!important;background:#F4F6FA!important;padding:8px!important}.plzB0.fsx #plzB.leaflet-container{height:calc(100vh - 16px)!important;min-height:0!important}#plzA .load{min-height:320px}.plzV{display:flex;flex-direction:column;gap:14px;min-width:0}#plz svg text{font-family:inherit}#plzD{margin:0}#plz .plzJ{margin:0;padding:0;border:0;font-size:20px;line-height:1.25;color:'+GYW.navy+'}.plzS2{margin:4px 0 0;font-size:14px;line-height:1.4;color:'+GYW.sub+'}'+
  '.plzG2{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:14px;padding:9px 0 10px}.plzG2 span{display:inline-flex;align-items:center;gap:6px}.plzG2 i{width:13px;height:13px;border-radius:3px;box-sizing:border-box;flex:none}.plzI{display:flex;align-items:center;gap:12px;width:100%;min-height:54px;padding:7px 2px;border:0;border-top:1px solid var(--line,#E3E8F0);background:none;font:inherit;color:inherit;text-align:left;cursor:pointer}.plzI:hover{background:var(--bg)}.plzI span{flex:1;min-width:0}.plzI b{display:block;font-size:14px;line-height:1.3;font-weight:600}.plzI small{display:block;font-size:14px;line-height:1.35;color:'+GYW.sub+'}.plzI strong{font-size:14px;white-space:nowrap}'+
  '.plzL{max-height:min(56vh,520px);overflow-y:auto}.plzF{display:flex;flex-wrap:wrap;gap:8px;border-top:1px solid var(--line,#E3E8F0);padding-top:10px}.plzK{min-height:36px;padding:0 14px;border:1px solid var(--graf-abu);border-radius:999px;background:#fff;font:inherit;font-size:14px;font-weight:600;color:'+GYW.navy+';cursor:pointer}.plzK:hover{background:var(--bg)}#plzD>.plzK{margin:8px 0 10px}.plzR,.plzT{cursor:pointer}.plzT:focus-visible{outline:3px solid '+GYW.navy+';outline-offset:2px;border-radius:8px}.plzI:focus-visible,.plzK:focus-visible{outline:3px solid #2E75B6;outline-offset:-1px}'+
  '@media(max-width:999px){#plz.fsx{grid-template-columns:minmax(0,1fr)}#plz.fsx .plzV{display:none}.plzLt button{min-height:40px}#plz{grid-template-columns:minmax(0,1fr);gap:12px}.plzL{max-height:none}.plzK{min-height:44px}}';document.head.appendChild(s);})();
/* ===== v6.60: Lazy-load modul Q&A (Solusi, Daftar Fitur, Pasang di HP, Feedback) – dimuat via muatExt() saat menu Q&A dibuka ===== */
(function(){
  /* ---------- 1. MENU BARU: Q&A (3 SUB-TAB) ---------- */
  var QA_SUBK='', QA_ISTC='', QA_TAB='solusi', QA_KAT='Semua', QA_MENU='', QA_FKAT='Semua', QA_CARI='', QA_FCARI='', QA_ADM=null, QA_ADM_ERR='', QA_ADM_MUAT=false, QA_AKAT='Semua', QA_ACARI='', QA_FB=null, QA_FB_ERR='', QA_FB_LOAD=false, QA_FB_ST='semua';

  /* v6.79 butir 8: topik umum. Aturan: cocok dengan kode, maks. 2-3 kalimat + langkah, tanpa cara mengambil/mengirim data (itu di QaAdmin.gs, hanya admin). {TA} {DEF} {BATAS} diisi saat tampil. */
  var QA_TEMPLATE=[
    /* Membaca angka & status */
    {kat:'Membaca angka & status',menu:['beranda','paket','peringatan'],tanya:'Apa arti Sehat, Perlu perhatian, dan Bermasalah?',jawab:'Itu skor kesehatan paket: 100 dikurangi potongan. Skor 80 ke atas Sehat, 60–79 Perlu perhatian, di bawah 60 Bermasalah.',solusi:['Paket kontrak yang data fisiknya tidak berubah lebih dari 30 hari tidak bisa berlabel Sehat, walau skornya 80 ke atas.','Buka kartu paket, lalu klik angka potongan (misalnya −5) untuk melihat aturannya.','Label ini bukan status kontrak. Status kontrak adalah Sesuai, Terlambat, atau Kritis.']},
    {kat:'Membaca angka & status',menu:['paket','peringatan'],tanya:'Kenapa skor paket turun padahal progresnya bagus?',jawab:'Skor juga dipotong oleh data yang tertinggal atau tidak cocok, bukan hanya oleh progres. Contohnya padat karya yang belum diperbarui, SP2D yang berbeda dari realisasi, atau data fisik yang tidak berubah 25 hari atau lebih.',solusi:['Buka kartu paket dan lihat daftar potongan di bagian skor kesehatan.','Perbaiki datanya di aplikasi asalnya, misalnya iEmon atau SIPAKAR. Skor ikut berubah pada data berikutnya.']},
    {kat:'Membaca angka & status',menu:['kontrak','peringatan','beranda'],tanya:'Apa beda Terlambat dan Kritis?',jawab:'Terlambat berarti fisik kontrak di bawah rencana. Kritis berarti deviasinya sudah melewati batas Permen PU 07/2011: lebih dari 10% saat rencana masih di bawah 70%, atau lebih dari 5% saat rencana sudah 70% ke atas.',solusi:['Batang Fisik di Beranda memisahkan keduanya: oranye Terlambat, merah Kritis.','Kontrak Kritis perlu rapat pembuktian (SCM).']},
    {kat:'Membaca angka & status',menu:['peringatan','beranda'],tanya:'Apa beda jumlah paket dan jumlah butir di peringatan?',jawab:'Lencana dan Beranda menghitung paket yang perlu perhatian atau bermasalah. Angka butir menghitung temuannya, jadi satu paket bisa punya beberapa butir.',solusi:['Pakai jumlah paket untuk melaporkan berapa paket yang perlu ditangani.','Klik satu temuan untuk membuka paketnya.']},
    {kat:'Membaca angka & status',menu:['peringatan'],tanya:'Apa beda peringatan merah dan perhatian kuning?',jawab:'Merah mengurangi skor kesehatan paket. Kuning hanya informasi dan tidak mengurangi skor.',solusi:['Dahulukan yang merah.','Kuning tetap perlu dirapikan, misalnya dokumen KIBIMA yang belum lengkap.']},
    {kat:'Membaca angka & status',menu:['beranda','paket','kurva'],tanya:'Dari mana persen rencana pada tanggal hari ini?',jawab:'iEmon hanya menyimpan rencana di akhir bulan. SASANDO menghitung rencana per tanggal dengan membagi rata selisih dua akhir bulan menurut jumlah hari.',solusi:['Klik tanda ⓘ di sebelah angka Rencana untuk melihat hitungannya.','Untuk gabungan beberapa paket, rencana ditimbang dengan pagu.']},
    {kat:'Membaca angka & status',menu:['beranda','keuangan'],tanya:'Apa arti prognosis optimis dan pesimis?',jawab:'Optimis memakai nilai kontrak, pagu, atau prognosis yang sudah diisi. Pesimis meneruskan laju sekarang sampai 31 Desember, lalu mengambil hasil yang paling kecil.',solusi:['Klik angka pesimis untuk melihat paket penyebab selisihnya.','Selisih keduanya adalah nilai yang berisiko tidak terserap.']},
    {kat:'Membaca angka & status',menu:['beranda','paket','keuangan'],tanya:'Bagaimana membaca deviasi plus dan minus?',jawab:'Deviasi adalah realisasi dikurangi rencana. Minus berarti tertinggal dari rencana, plus berarti lebih cepat.',solusi:['Deviasi fisik dan deviasi keuangan dihitung terpisah.','Bila fisik jauh di atas keuangan, biasanya ada tagihan yang belum diajukan.']},
    {kat:'Membaca angka & status',menu:['kontrak','paket'],tanya:'Apa itu "Prestasi belum dibayar"?',jawab:'Nilai pekerjaan yang sudah selesai tetapi belum dibayar pada tahun itu. Untuk kontrak tahun jamak, yang dipakai adalah nilai tahun berjalan, bukan seluruh nilai kontrak.',solusi:['Bila nilainya besar, periksa apakah termin berikutnya sudah diajukan.','Rinciannya ada di kartu paket, bagian Kontrak.']},
    {kat:'Membaca angka & status',menu:['keuangan','kontrak'],tanya:'Apa itu daftar "Dibayar penuh, fisik belum 100%"?',jawab:'Kontrak yang nilai tahun ini sudah dibayar seluruhnya, tetapi fisiknya di iEmon belum 100%. Nilai pekerjaan yang belum selesai adalah perkiraan: nilai kontrak dikali sisa fisik.',solusi:['Perbarui dulu fisiknya di iEmon. Barisnya hilang sendiri begitu fisik 100%.','Catat bukti jaminan atau rekening penampungan lewat tombol Catat bukti.','Daftar ini hanya terlihat oleh admin, pimpinan, dan PPK untuk paketnya sendiri. Skor paket tidak dipotong.']},
    {kat:'Membaca angka & status',menu:['beranda','paket','keuangan'],tanya:'Apa beda tanda "–" dan angka 0?',jawab:'Tanda "–" berarti datanya belum ada atau tidak berlaku. Angka 0 berarti datanya ada dan nilainya memang nol.',solusi:['Jangan membaca "–" sebagai nol di bahan paparan.','Bila menurut Anda datanya sudah ada, tanyakan lewat tab Tanya Admin.']},
    {kat:'Membaca angka & status',menu:['beranda','paket'],tanya:'Kenapa angka di SASANDO beda dengan yang baru saya lihat di iEmon?',jawab:'SASANDO menampilkan data dari kiriman terakhir, bukan langsung dari iEmon saat ini. Tanggal datanya tertulis di Beranda.',solusi:['Cocokkan dulu tanggal datanya.','Bila perlu angka terbaru, minta admin memperbarui data.']},
    {kat:'Membaca angka & status',menu:['beranda','banding','kibima','longsor','dipa'],tanya:'Kenapa dua kartu menulis angka yang berbeda untuk hal yang sama?',jawab:'Biasanya karena sumber, waktu pengambilan, atau cakupannya berbeda. Contohnya fisik di Pembanding memakai akun balai, sedangkan Beranda memakai akun satker.',solusi:['Baca keterangan di bawah kartunya: sumber, tanggal, dan cakupan ditulis di sana.','Bila tidak ada keterangannya, sampaikan lewat tab Tanya Admin.']},
    {kat:'Membaca angka & status',menu:['keuangan'],tanya:'Bagaimana membaca grafik Sisa pagu ada di mana?',jawab:'Panjang batang adalah sisa pagu paket, dibagi tiga: sudah dikerjakan tetapi belum dibayar, belum dikerjakan, dan sisa lelang. Sisa lelang adalah pagu di atas nilai kontrak, jadi tidak bisa dicairkan.',solusi:['Hitungannya: fisik dikali nilai kontrak dikurangi realisasi. Pekerjaan di luar kontrak memakai pagunya.','Pop-up di awal hari hanya muncul bila yang masih bisa dicairkan paling sedikit Rp 100 juta.','Klik batang untuk membuka kartu paket; tombol Tabel menampilkan angkanya.']},
    {kat:'Membaca angka & status',menu:['beranda','peringatan','kontrak'],tanya:'Kenapa paket tahun lama tidak lagi ditandai mendesak?',jawab:'Tahun anggaran ditutup setelah 15 Januari tahun berikutnya. Sesudah itu paketnya dinilai menurut keadaan 31 Desember, bukan hari ini.',solusi:['Angkanya tetap bisa dibuka lewat pilihan TA di bagian atas.','Bila ada data tahun lama yang salah, sampaikan ke admin.']},
    /* Peringkat PPK */
    {kat:'Peringkat PPK',menu:['peringkat'],tanya:'Bagaimana skor Peringkat PPK dihitung?',jawab:'Skor adalah gabungan tujuh komponen: deviasi fisik 30, deviasi keuangan 25, kesehatan paket 20, KIBIMA 10, SIPAKAR 5, SIPBJ 5, dan kemantapan jalan 5.',solusi:['Buka kartu Cara penilaian di menu Peringkat PPK untuk rumus tiap komponen.','Potongan karena deviasi tidak dihitung dua kali di komponen kesehatan paket.']},
    {kat:'Peringkat PPK',menu:['peringkat'],tanya:'Kenapa peringkat PPK turun padahal progresnya naik?',jawab:'Peringkat dibandingkan dengan PPK lain. Bila PPK lain naik lebih cepat, atau komponen lain turun, posisi bisa tetap turun.',solusi:['Lihat Nilai per komponen untuk mencari yang paling menurunkan skor.','Panah menunjukkan perubahan dari posisi sekitar 7 hari sebelumnya.']},
    {kat:'Peringkat PPK',menu:['peringkat'],tanya:'Apa arti "–" di salah satu komponen peringkat?',jawab:'Komponen itu tidak berlaku bagi PPK tersebut, jadi tidak dihitung dan bobotnya dibagi ke komponen lain. Data yang wajib tetapi belum diisi tetap bernilai 0.',solusi:['Paket yang tidak terdaftar di SIPBJ dianggap netral, bukan 0.','Bila datanya seharusnya ada, lengkapi di aplikasi asalnya.']},
    {kat:'Peringkat PPK',menu:['peringkat'],tanya:'Kenapa Peringkat PPK tidak tampil di tahun tertentu?',jawab:'Peringkat baru dihitung bila paket tahun itu sudah dibagi per PPK dan datanya cukup. Untuk tahun yang belum berjalan, belum ada progres yang bisa dinilai.',solusi:['Pilih tahun anggaran lain di bagian atas.','Bila tahun itu seharusnya sudah lengkap, sampaikan ke admin.']},
    {kat:'Peringkat PPK',menu:['peringkat'],tanya:'Kenapa nilai Peringkat PPK tahun arsip berbeda dengan versi lama?',jawab:'Komponen kemantapan di tahun arsip memakai survei IRI terakhir tahun itu, bukan survei terbaru. Titik terakhir riwayat skor juga selalu sama dengan papan peringkat.',solusi:['Keterangan survei yang dipakai tertulis di bawah papan.','Peringkat tahun berjalan tidak berubah karena aturan ini.']},
    {kat:'Peringkat PPK',menu:['peringkat','kibima'],tanya:'Apa beda Peringkat PPK dan Index Prestasi KIBIMA?',jawab:'Peringkat PPK dihitung SASANDO dari tujuh komponen. Index Prestasi adalah nilai resmi KIBIMA dan hanya ditampilkan sebagai pembanding.',solusi:['Untuk pembinaan internal, pakai Peringkat PPK.','Untuk melihat paket penyebab Index rendah, klik nama PPK di kartu Index Prestasi.']},
    {kat:'Peringkat PPK',menu:['peringkat'],tanya:'Bagaimana melewati atau memutar ulang animasi podium?',jawab:'Ketuk podiumnya untuk langsung melihat hasil akhir. Animasi penuh diputar sekali sehari di tiap perangkat, sesudah itu versi singkat 2 detik.',solusi:['Tekan Putar ulang di bawah podium untuk melihatnya lagi secara penuh.','Bila perangkat memilih mengurangi gerakan, podium langsung tampil jadi.']},
    /* Paket & kontrak */
    {kat:'Paket & kontrak',menu:['paket','rekap'],tanya:'Kenapa ada kode paket dengan tambahan angka, misalnya KP-2?',jawab:'Di tahun itu dua pekerjaan berbeda memakai kode huruf yang sama. SASANDO memisahkannya supaya nilainya tidak tercampur.',solusi:['Pekerjaan dengan pagu terbesar memakai kode asli.','Cari paket lewat namanya bila ragu.']},
    {kat:'Paket & kontrak',menu:['kontrak','pengadaan','beranda'],tanya:'Apa arti "Rencana di luar DIPA" dan "Kontrak tidak tercatat"?',jawab:'"Rencana di luar DIPA" adalah paket yang ada di daftar kontraktual iEmon tetapi belum ada di DIPA tahun itu, jadi tidak dihitung sebagai paket belum berkontrak. "Kontrak tidak tercatat" adalah paket yang fisiknya sudah 100% tetapi data kontraknya kosong di iEmon.',solusi:['Paket di luar DIPA masuk hitungan sendiri begitu pagunya ada di DIPA.','Kontrak yang tidak tercatat dilengkapi di iEmon oleh PPK atau admin.']},
    {kat:'Paket & kontrak',menu:['kontrak','paket','beranda'],tanya:'Kenapa kontrak tahun jamak yang fisiknya 100% tidak ditulis selesai?',jawab:'Persen fisik iEmon hanya untuk bagian tahun itu. Selama kontraknya masih berlanjut, statusnya ditulis "Bagian TA selesai" dan tidak dihitung sebagai kontrak selesai.',solusi:['Kartu paket menampilkan rantai kontraknya dari tahun ke tahun beserta realisasinya.','Statusnya menjadi selesai pada tahun ketika kontraknya benar-benar berakhir.']},
    {kat:'Paket & kontrak',menu:['paket','kontrak'],tanya:'Kenapa satu paket punya beberapa nomor kontrak?',jawab:'Paket itu dikerjakan dengan lebih dari satu kontrak, misalnya lanjutan dari tahun sebelumnya. Nilainya dijumlahkan dan tiap nomor tetap ditulis di kartu paket.',solusi:['Masa kontrak dihitung dari mulai paling awal sampai selesai paling akhir.','Nomor kontrak yang sama hanya dihitung sekali.']},
    {kat:'Paket & kontrak',menu:['paket','peringatan','kontrak'],tanya:'Kenapa paket yang belum berkontrak tidak langsung merah di awal tahun?',jawab:'Mulai TA 2027 skor belum dipotong sampai 31 Maret. Sesudah itu potongannya mulai 10 dan naik bertahap sampai 45 pada 1 Oktober.',solusi:['Untuk TA 2026 dan sebelumnya, aturan lama tetap dipakai.','Pantau rencana mulai kontraknya di Kontrak & kalender.']},
    {kat:'Paket & kontrak',menu:['kontrak'],tanya:'Kontrak mana yang harus segera disiapkan PHO-nya?',jawab:'Batang kontrak di Beranda menandai kuning kontrak yang segera berakhir. Kontrak & kalender menampilkan daftar periksa PHO untuk yang tinggal 14 hari atau kurang.',solusi:['Daftar ini mengikuti pilihan PPK di bagian atas.','Kontrak yang lewat tanggal dan fisiknya belum 100% dipotong 25 poin.']},
    {kat:'Paket & kontrak',menu:['kontrak'],tanya:'Kenapa tanggal mulai kontrak bertanda "dikoreksi"?',jawab:'Tanggal mulai di iEmon lebih awal daripada tanggal kontraknya, jadi tidak mungkin benar. SASANDO memakai tanggal SPMK atau tanggal kontrak.',solusi:['Klik tandanya untuk melihat tanggal mana yang dipakai.','PPK memperbaiki tanggal mulai di iEmon sesuai SPMK.']},
    {kat:'Paket & kontrak',menu:['paket'],tanya:'Kenapa saya tidak bisa membuka kartu paket PPK lain?',jawab:'Akun PPK dan staf PPK melihat rincian paket PPK-nya sendiri. Paket PPK lain hanya tampil nama, persen fisik, dan persen keuangan.',solusi:['Akun pimpinan dan admin bisa membuka semua paket.','Bila paket Anda sendiri tidak muncul, hubungi admin untuk memeriksa pembagian PPK.']},
    {kat:'Paket & kontrak',menu:['paket'],tanya:'Siapa yang boleh mengunggah atau menghapus foto paket?',jawab:'PPK dan staf PPK untuk paketnya sendiri, sedangkan admin untuk semua paket. Akun pimpinan hanya melihat.',solusi:['Buka kartu paket, bagian Foto dokumentasi, lalu klik Unggah foto.','Foto disimpan per tahun anggaran, jadi foto tahun ini tidak muncul di kartu tahun lama.']},
    {kat:'Paket & kontrak',menu:['peringatan'],tanya:'Siapa yang mengisi tindak lanjut peringatan?',jawab:'PPK dan staf PPK untuk paketnya sendiri, serta admin. Peran lain hanya membaca catatannya.',solusi:['Buka Peringatan, pilih paketnya, lalu isi tindak lanjut.','Tenggatnya hanya bisa diubah admin dan pimpinan.']},
    {kat:'Paket & kontrak',menu:['rekap'],tanya:'Bagaimana mencetak rekap progres?',jawab:'Rekap & prognosis bisa dicetak menjadi PDF A4 mendatar atau diunduh sebagai CSV.',solusi:['Pilih PPK dan tahun anggaran lebih dulu, karena isi cetakan mengikuti pilihan itu.','Tulis juga tanggal datanya bila dipakai sebagai bahan rapat.']},
    /* Keuangan & DIPA */
    {kat:'Keuangan & DIPA',menu:['keuangan'],tanya:'Kenapa realisasi keuangan di iEmon beda dengan total SP2D?',jawab:'Pencairan di SAKTI bisa lebih dulu tercatat daripada realisasi di iEmon. Pengembalian belanja juga membuat keduanya berbeda.',solusi:['Buka Keuangan, lalu lihat kartu Selisih SP2D vs Realisasi iEmon.','PPK bisa mengirim penjelasan. Setelah diterima, potongan skornya dibatalkan.']},
    {kat:'Keuangan & DIPA',menu:['keuangan','dipa'],tanya:'Kenapa pagu di iEmon beda dengan pagu di SAKTI?',jawab:'Revisi DIPA di SAKTI bisa belum masuk ke iEmon, atau kedua datanya diambil pada tanggal yang berbeda.',solusi:['Lihat kartu Rekonsiliasi 3 Arah. Tiap pagu mencantumkan sumber dan tanggalnya.','Untuk angka resmi anggaran, pakai DIPA revisi terakhir.']},
    {kat:'Keuangan & DIPA',menu:['dipa','keuangan'],tanya:'Apa itu blokir dan pagu efektif?',jawab:'Blokir adalah anggaran yang belum boleh dipakai. Pagu efektif adalah pagu dikurangi blokir.',solusi:['Rincian blokir ada di DIPA & Revisi.','Bila blokir dibuka, angkanya berubah setelah revisi DIPA terbit.']},
    {kat:'Keuangan & DIPA',menu:['dipa'],sub:['dipa/geser'],tanya:'Bagaimana melihat anggaran mana yang naik atau turun di suatu revisi?',jawab:'Buka DIPA & Revisi, lalu lihat kartu Pergeseran anggaran antar-revisi. Perubahannya ditampilkan per KRO, RO, komponen, dan PPK.',solusi:['Pilih dua revisi yang ingin dibandingkan.','Total pagu bisa tetap walau isinya bergeser.']},
    {kat:'Keuangan & DIPA',menu:['dipa'],tanya:'Apa arti deviasi Halaman III DIPA?',jawab:'Selisih antara rencana penarikan per bulan dan pencairan yang terjadi. Makin besar selisihnya, makin rendah nilainya.',solusi:['Nilai di SASANDO adalah perkiraan, bukan angka resmi OMSPAN.','Bila rencana sudah tidak sesuai, usulkan revisi Halaman III.']},
    {kat:'Keuangan & DIPA',menu:['keuangan','beranda'],tanya:'Kenapa ada dua target serapan per hari?',jawab:'Yang pertama memakai hari kalender, yang kedua hanya hari kerja (Senin–Jumat tanpa libur nasional dan cuti bersama). Sisa pagunya sama, tetapi pembaginya berbeda.',solusi:['Untuk memantau laju ke 31 Desember, pakai hari kalender.','Tanggal libur 2026 dan 2027 mengikuti SKB 3 Menteri; perubahannya diatur admin.']},
    {kat:'Keuangan & DIPA',menu:['keuangan'],tanya:'Apa gunanya Simulasi What-If?',jawab:'Untuk memperkirakan serapan akhir tahun bila tagihan paket tertentu cair. Centang paketnya dan angkanya langsung berubah.',solusi:['Simulasi ini tidak mengubah data.','Kartunya hanya tampil 1 Oktober sampai 31 Desember.']},
    {kat:'Keuangan & DIPA',menu:['beranda','keuangan'],tanya:'Kenapa kartu Siaga Tutup Buku tidak selalu ada?',jawab:'Kartu itu hanya tampil pada masa tutup buku, 1 Oktober sampai 15 Januari.',solusi:['Di luar masa itu, lihat kartu Kebutuhan serapan di menu Keuangan.']},
    /* Kurva S & pembanding */
    {kat:'Kurva S & pembanding',menu:['kurva'],tanya:'Kenapa Kurva S per lingkup kosong atau tidak lengkap?',jawab:'Grafik hanya menggambar lingkup yang dicentang. Untuk tahun lama, sebagian rencana atau riwayat bulanan memang tidak tersedia.',solusi:['Centang lingkup yang ingin dilihat, atau pilih semuanya.','Garis putus-putus abu-abu adalah rencana, biru keuangan, dan hijau fisik.']},
    {kat:'Kurva S & pembanding',menu:['banding'],tanya:'Kenapa angka PJN II di Pembanding BPJN beda sedikit dengan Beranda?',jawab:'Pembanding memakai data tingkat balai yang waktu ambilnya bisa berbeda dari data satker.',solusi:['Lihat waktu ambil di judul halaman Pembanding.','Untuk angka PJN II sendiri, pakai Beranda.']},
    /* Pengadaan (SIPBJ) */
    {kat:'Pengadaan (SIPBJ)',menu:['pengadaan'],tanya:'Bagaimana membaca funnel pengadaan?',jawab:'Angkanya menunjukkan berapa paket yang sudah sampai di tiap tahap: paket kontraktual, terdaftar di SIPBJ, persiapan pemilihan selesai, pelaksanaan selesai, dan kontrak tercatat.',solusi:['Selisih antar-tahap menunjukkan tempat paket tertahan.','Paket per tahapnya ada di tabel Tahapan pengadaan.']},
    {kat:'Pengadaan (SIPBJ)',menu:['pengadaan'],tanya:'Apa arti "Belum terdaftar" di SIPBJ?',jawab:'Paket kontraktual itu belum ditemukan di SIPBJ, atau namanya terlalu berbeda untuk dicocokkan. Ini hanya informasi dan tidak mengurangi skor.',solusi:['Periksa nama paket dan ID RUP-nya di SIPBJ.','Bila sudah terdaftar tetapi masih muncul, laporkan lewat tab Tanya Admin.']},
    /* KIBIMA */
    {kat:'KIBIMA',menu:['kibima'],tanya:'Apa beda KPI KIBIMA dan kelengkapan dokumen?',jawab:'KPI adalah nilai dari fisik 30, keuangan 30, waktu 30, dan SOP 10. Kelengkapan dokumen hanya menghitung berapa dokumen yang sudah diunggah dari yang dibutuhkan.',solusi:['Paket bisa punya KPI tinggi tetapi dokumennya belum lengkap.','Kelengkapan di bawah 80% ditandai merah.']},
    {kat:'KIBIMA',menu:['kibima'],tanya:'Dokumen sudah diunggah, kenapa masih dianggap kurang?',jawab:'"Wajib lengkap" menghitung dokumen wajib yang sudah ada berkasnya. "Terverifikasi" baru bertambah setelah UKI atau balai memeriksanya.',solusi:['Buka kartu kendali paket untuk melihat dokumen yang kurang.','Dokumen yang baru diunggah tampil setelah data KIBIMA diperbarui.']},
    {kat:'KIBIMA',menu:['kibima'],tanya:'Apa itu UKI dan apakah memengaruhi nilai?',jawab:'UKI memeriksa personel inti dan dokumen paket. Hasilnya tidak masuk nilai KPI, tetapi menjadi syarat kartu kendali.',solusi:['Lihat bagian UKI untuk paket yang personelnya belum tervalidasi.']},
    {kat:'KIBIMA',menu:['kibima'],tanya:'Kenapa pratinjau dokumen lama terbuka atau tidak bisa dibuka?',jawab:'Dokumen besar perlu waktu untuk disiapkan. Akun juri memang tidak bisa membuka dokumen.',solusi:['Tunggu sampai selesai, lalu coba sekali lagi bila gagal.','Bila tetap gagal, buka dokumennya langsung di KIBIMA.']},
    /* Padat karya */
    {kat:'Padat karya',menu:['padat'],tanya:'Apa itu HOK dan bagaimana persennya dihitung?',jawab:'HOK adalah hari orang kerja: satu orang bekerja satu hari. Persennya adalah HOK dari presensi dibagi HOK rencana.',solusi:['Lihat HOK per PPK di menu Padat karya.','HOK di atas 100% berarti hari kerja melebihi rencana.']},
    {kat:'Padat karya',menu:['padat','peringatan'],tanya:'Kenapa angka SIPAKAR beda dengan iEmon?',jawab:'Keduanya diisi terpisah. Selisih kecil hanya menjadi catatan, sedangkan selisih di atas 10 poin atau 100 orang-hari memotong skor 3 poin.',solusi:['Samakan isian realisasi di kedua aplikasi.','Untuk angka padat karya, SASANDO mengutamakan SIPAKAR.']},
    {kat:'Padat karya',menu:['padat'],tanya:'Kenapa ada peringatan rekening pekerja belum lengkap?',jawab:'Jumlah pekerja terdaftar lebih banyak daripada rekening yang sudah diisi. Ini hanya informasi.',solusi:['PPK melengkapi rekening pekerja di SIPAKAR.','SASANDO hanya menampilkan jumlahnya, bukan nama atau nomor rekening.']},
    /* Capaian & kepatuhan */
    {kat:'Capaian & kepatuhan',menu:['kepatuhan'],sub:['kepatuhan/capaian'],tanya:'Kenapa capaian output beda dengan progres fisik?',jawab:'Capaian output menghitung hasil per RO, misalnya km jalan atau meter jembatan. Progres fisik menghitung pekerjaan per paket.',solusi:['Satu RO bisa berisi beberapa paket.','Klik RO untuk melihat rinciannya.']},
    {kat:'Capaian & kepatuhan',menu:['kepatuhan'],tanya:'Apa isi menu Kepatuhan, capaian & rapor?',jawab:'Menu ini merangkum kelengkapan administrasi tiap PPK, capaian dan rapor per RO, serta profil risiko dari KIBIMA.',solusi:['Mulai dari baris yang merah atau kosong.','Profil risiko diisi PPK di KIBIMA.']},
    /* Jalan, jembatan & bencana */
    {kat:'Jalan, jembatan & bencana',menu:['kemantapan'],tanya:'Bagaimana persen mantap dihitung?',jawab:'Panjang jalan berkondisi Baik dan Sedang dibagi panjang yang disurvei. Baik berarti IRI sampai 4, Sedang sampai 8.',solusi:['IRI di atas 8 berarti rusak ringan, dan di atas 12 rusak berat.','Makin besar IRI, makin tidak rata jalannya.']},
    {kat:'Jalan, jembatan & bencana',menu:['kemantapan'],tanya:'Kenapa kemantapan suatu ruas turun dari survei sebelumnya?',jawab:'SASANDO membandingkan dua survei terakhir per ruas. Ruas yang memburuk ada di kartu Delta Kemantapan IRI.',solusi:['Lihat daftar segmen tidak mantap untuk mengetahui STA-nya.','Bandingkan dengan riwayat penanganan di Strip map.']},
    {kat:'Jalan, jembatan & bencana',menu:['jembatan'],tanya:'Apa arti jembatan mantap dan bottleneck?',jawab:'Mantap berarti nilai kondisinya 0 sampai 2. Bottleneck berarti lantai kendaraannya lebih sempit dari batas yang tertulis di kartu.',solusi:['Box culvert dan deker tidak dihitung sebagai bottleneck.','Di peta, bottleneck digambar sebagai garis merah melintang jalan, tepat di letak jembatannya. Angka di label adalah jumlahnya di ruas itu.']},
    {kat:'Jalan, jembatan & bencana',menu:['jembatan','longsor','posko'],tanya:'Bagaimana cara cepat melengkapi data jembatan, longsoran, dan posko?',jawab:'PPK bisa mengubah langsung per baris lewat ikon ✏️, atau mengisi banyak baris sekaligus dengan templat CSV.',solusi:['Unduh templatnya, isi kolom yang kosong, lalu impor kembali.','Periksa pratinjaunya sebelum menyimpan.']},
    {kat:'Jalan, jembatan & bencana',menu:['kemantapan'],tanya:'Apa arti "Rusak tanpa program efektif"?',jawab:'Ruas rusak yang tahun ini hanya mendapat pemeliharaan rutin, rutin kondisi, atau holding, sehingga kerusakannya belum ditangani penanganan utama. Panjangnya dihitung per PPK.',solusi:['Centang saringan itu untuk melihat ruas dan STA-nya.','Unduhannya memuat lembar rincian dan lembar per PPK, bisa dipakai untuk usulan penanganan.']},
    {kat:'Jalan, jembatan & bencana',menu:['longsor'],tanya:'Bagaimana memakai foto lapangan untuk mengisi status longsoran?',jawab:'Titik longsoran yang punya foto lapangan di dekatnya menampilkan jumlah dan tanggal foto terbarunya. Foto itu bisa dibuka dari kartu titik sebelum statusnya diisi.',solusi:['Pakai saringan "Belum diisi, sudah ada foto" untuk mengisi yang paling mudah lebih dulu.','Jarak foto ke titik ditulis supaya bisa dipastikan titiknya benar.']},
    {kat:'Jalan, jembatan & bencana',menu:['longsor'],tanya:'Apa arti warna titik longsoran?',jawab:'Hijau sudah ditangani permanen, biru semi permanen, kuning sementara, merah belum ditangani, dan abu-abu belum diisi.',solusi:['Klik titik di peta, di gambar, atau di daftar untuk melihat keterangannya.','PPK mengisi status titik yang masih abu-abu.']},
    {kat:'Jalan, jembatan & bencana',menu:['longsor','peta'],tanya:'Bagaimana mengubah data satu titik longsoran?',jawab:'Klik titiknya di peta, di gambar, atau di daftar, lalu tekan Ubah. Status, panjang, penanganan, rencana, dan lokasi ada di satu isian dengan satu tombol Simpan.',solusi:['Simpan dan lanjut membuka titik berikutnya yang belum lengkap.','PPK hanya bisa mengubah titik miliknya. Pimpinan, juri, dan tamu hanya bisa melihat.']},
    {kat:'Jalan, jembatan & bencana',menu:['longsor','jembatan','peta'],tanya:'Apa arti lingkaran berangka di peta, dan bagaimana membukanya?',jawab:'Lingkaran itu gabungan titik yang berdekatan. Angkanya jumlah titik, dan warna cincinnya menunjukkan bagian tiap status atau kondisi.',solusi:['Klik lingkarannya untuk melihat rincian dan daftar titiknya.','Tekan Pecah klaster untuk memisahkannya. Pecahannya bisa dibuka lagi sampai tinggal satu titik.','Tekan Kembali satu tingkat untuk mundur.']},
    {kat:'Jalan, jembatan & bencana',menu:['peta','jembatan','longsor','kemantapan','posko'],tanya:'Bagaimana mengembalikan peta ke tampilan awal?',jawab:'Tekan tombol rumah di kiri atas peta. Peta kembali menampilkan semua titik atau ruas menurut saringan yang sedang dipakai.',solusi:['Tombolnya juga ada saat peta dibuka satu layar penuh dan di HP.']},
    {kat:'Jalan, jembatan & bencana',menu:['peta'],tanya:'Bagaimana mengganti latar peta ke OpenStreetMap?',jawab:'Tekan OpenStreetMap di kanan atas peta. Pilihannya diingat di perangkat itu, dan Ilustrasi mengembalikannya.',solusi:['Latar OpenStreetMap perlu internet. Bila gagal dimuat, peta kembali ke Ilustrasi.','Garis pantai dan batas negara berasal dari OpenStreetMap dan bukan rujukan batas resmi.','Tombol rumah mengembalikan peta ke tampilan awal, tombol di bawahnya membuka layar penuh.']},
    {kat:'Jalan, jembatan & bencana',menu:['longsor','data'],tanya:'Ada dua titik longsoran di tempat yang sama, bagaimana menggabungkannya?',jawab:'Titik yang jaraknya 30 meter atau kurang ditampilkan sebagai calon titik sama. PPK bisa menggabungkan titik miliknya.',solusi:['Buka Data › Koreksi & tempat sampah, lalu pilih Calon titik sama.','Titik yang terhapus masih bisa dipulihkan dari Tempat sampah.']},
    {kat:'Jalan, jembatan & bencana',menu:['posko'],tanya:'Kenapa data posko berubah saat periode diganti?',jawab:'Data posko disimpan per masa siaga, misalnya Nataru atau Lebaran. Tiap periode punya posko, titik rawan, dan lubangnya sendiri.',solusi:['Pilih periodenya di bagian atas menu Posko.','Laporan piket yang disalin mengikuti periode itu.']},
    {kat:'Jalan, jembatan & bencana',menu:['posko'],tanya:'Kenapa titik rawan tidak muncul di peta posko?',jawab:'Titik itu belum punya koordinat, jadi hanya dihitung jumlahnya.',solusi:['Isi koordinatnya lewat Input Cepat dari HP di lokasi, atau klik peta.','Isi juga status lalu lintasnya setiap hari selama masa siaga.']},
    {kat:'Jalan, jembatan & bencana',menu:['strip'],tanya:'Bagaimana menyusuri jalan di Strip map?',jawab:'Gulir gambarnya ke samping, atau ke bawah di HP. Truk selalu di tengah, dan keterangannya mengikuti titik yang dilewati truk.',solusi:['Tekan Rusak berikutnya untuk melompat ke segmen rusak, atau Jalankan supaya bergerak sendiri.','Klik batang warna seluruh ruas untuk melompat jauh.','Untuk mencetak atau mengunduh PDF, PNG, dan Excel, pilih Format resmi.']},
    {kat:'Jalan, jembatan & bencana',menu:['peta'],tanya:'Apa arti jarak ke AMP di Peta?',jawab:'Jarak garis lurus dari titik terjauh di ruas ke AMP terdekat yang sertifikatnya masih berlaku. Jarak angkut lewat jalan lebih panjang.',solusi:['Jingga berarti 15 sampai 30 km, merah berarti lebih dari 30 km.','AMP yang sertifikatnya habis tetap digambar, tetapi tidak dihitung.']},
    {kat:'Jalan, jembatan & bencana',menu:['strip'],tanya:'Apa arti kode di Strip map format resmi?',jawab:'B baik, Sd sedang, RR rusak ringan, RB rusak berat, dan JT jalan tanah. Kode lain adalah jenis penanganan, misalnya RM rutin, Prev preventif, dan Rekon rekonstruksi.',solusi:['Arti lengkapnya ada di bawah gambar strip map.','STA adalah jarak dari awal ruas dalam km dan meter.']},
    {kat:'Jalan, jembatan & bencana',menu:['strip','peta'],tanya:'Kenapa Peta atau Strip map lama saat pertama dibuka?',jawab:'Datanya besar, jadi baru diambil ketika menunya dibuka. Sesudah itu perpindahannya lebih cepat.',solusi:['Tunggu sampai selesai dimuat.','Bila tetap kosong setelah sinyal terputus, muat ulang halaman.']},
    {kat:'Jalan, jembatan & bencana',menu:['peta'],tanya:'Kenapa ada data yang tidak tampil di Peta?',jawab:'Tiap pilihan di atas peta hanya menampilkan satu hal, misalnya Jalan rusak atau Longsoran. Data lain, seperti posko dan batching plant, ada di Semua lapisan.',solusi:['Pilih Semua lapisan, lalu centang yang dibutuhkan. Centangnya diingat di perangkat Anda.','Paket tanpa koordinat tidak bisa ditampilkan. Admin atau PPK mengisi titik lokasinya.']},
    /* Paparan & unduhan */
    {kat:'Paparan & unduhan',menu:['paparan'],tanya:'Kenapa ada tulisan "Tidak ada data di SASANDO" di slide?',jawab:'Datanya memang belum diisi di SASANDO. Tulisan itu sengaja ditampilkan supaya tidak terlewat.',solusi:['Lengkapi datanya di kartu paket, lalu buat slide lagi.','Atau ubah langsung di PowerPoint setelah diunduh.']},
    {kat:'Paparan & unduhan',menu:['paparan'],tanya:'Kenapa tampilan PowerPoint bergeser di laptop lain?',jawab:'Slide memakai huruf Livvic. Bila huruf itu tidak ada, PowerPoint menggantinya dan tata letaknya bergeser.',solusi:['Pasang huruf Livvic di laptop presentasi.','Atau unduh sebagai PDF supaya tampilannya tetap.']},
    {kat:'Paparan & unduhan',menu:['paparan','beranda','lapangan'],tanya:'Foto mana yang masuk ke Beranda dan paparan?',jawab:'Hanya foto Lapangan yang sudah diterima. Beranda menampilkan foto 30 hari terakhir.',solusi:['Foto yang masih menunggu diperiksa atau ditolak tidak ikut.','Untuk tahun lama, yang tampil adalah foto tahun itu.']},
    /* SASANDO Lapangan */
    {kat:'SASANDO Lapangan',menu:['lapangan'],tanya:'Apa arti warna tombol kamera hijau, kuning, dan merah?',jawab:'Warnanya mengikuti ketelitian GPS. Hijau sampai 6 meter, kuning sampai 18 meter, dan merah lebih dari 18 meter.',solusi:['Berdiri di tempat terbuka beberapa detik sampai hijau.','Pastikan izin lokasi akurat aktif untuk browser di HP.']},
    {kat:'SASANDO Lapangan',menu:['lapangan'],tanya:'Kenapa cap foto menulis jalan daerah (IJD), bukan jalan nasional?',jawab:'SASANDO memakai jalan yang paling dekat dengan posisi Anda. Bila jalan IJD lebih dekat, STA yang ditulis adalah STA IJD.',solusi:['Mendekatlah ke jalan yang ingin difoto.','Periksa nama ruas di layar sebelum memotret.']},
    {kat:'SASANDO Lapangan',menu:['lapangan'],tanya:'Kenapa cap foto menulis "Di luar ruas nasional"?',jawab:'Posisi Anda lebih dari 50 meter dari garis jalan nasional. STA yang ditulis adalah titik terdekat beserta jaraknya.',solusi:['Jarak dari as jalan juga ditulis bila lebih dari 15 meter.','STA ini perkiraan lapangan, bukan hasil ukur.']},
    {kat:'SASANDO Lapangan',menu:['lapangan'],tanya:'Bagaimana memakai tombol progres 0, 50, dan 100?',jawab:'Pilih kegiatannya dulu. Sesudah itu tombol Progres muncul di sebelahnya: ketuk, atau tahan lalu geser, pilih angkanya, lalu potret. Keduanya tercetak di cap foto.',solusi:['Laporan kejadian (longsor, lubang) tidak memakai progres, jadi tombolnya tidak tampil.','Mode Sekali untuk satu foto, Tahan untuk memakai angka yang sama terus, dan Urut untuk 0, 50, lalu 100 bergantian.','Mode Urut mulai dari kosong lagi setelah foto 100 atau setelah lama tidak memotret.']},
    {kat:'SASANDO Lapangan',menu:['lapangan'],tanya:'Bagaimana memotret otomatis tiap jarak tertentu?',jawab:'Tahan tombol Manual di kanan atas kamera, geser ke 1, 5, 10, 25, 50, atau 100 meter, lalu lepas. Bisa juga diketuk, lalu nyalakan Jepret otomatis. Kamera memotret sendiri setiap melewati jarak itu, di jalan nasional maupun jalan daerah (IJD).',solusi:['Berjalanlah perlahan dan jaga GPS tetap hijau.','Matikan setelah selesai: tahan tombol yang sama, geser ke Manual.']},
    {kat:'SASANDO Lapangan',menu:['lapangan'],tanya:'Kenapa foto Lapangan saya belum tampil?',jawab:'Foto dari pendaftar luar menunggu diperiksa admin atau PPK terkait. Foto dari akun SASANDO langsung diterima.',solusi:['Lihat statusnya di Foto saya.','Bila ditolak, alasannya tertulis di sana, misalnya buram atau salah lokasi.']},
    {kat:'SASANDO Lapangan',menu:['lapangan'],tanya:'Apakah kamera bisa dipakai tanpa sinyal?',jawab:'Bisa, asalkan data offline sudah diunduh. Foto disimpan di antrean HP dan terkirim sendiri saat tersambung WiFi.',solusi:['Unduh data offline sebelum berangkat.','Jangan pilih "Keluar & hapus dari HP ini" selama antrean belum kosong.']},
    {kat:'SASANDO Lapangan',menu:['lapangan'],tanya:'Apakah akun Lapangan baru harus menunggu persetujuan admin?',jawab:'Tidak. Setelah kode dari email dimasukkan, akun langsung bisa dipakai. Admin hanya memeriksa nama dan instansinya kemudian.',solusi:['Isi nama lengkap dan instansi yang benar supaya mudah dikenali.','Bila sebagian lapisan peta belum tampil, ketuk Perbarui data.']},
    {kat:'SASANDO Lapangan',menu:['lapangan'],tanya:'Kenapa foto Lapangan saya masih tertulis menunggu WiFi?',jawab:'Bawaannya foto dikirim saat HP tersambung WiFi, supaya paket data tidak terpakai. Fotonya aman di antrean HP.',solusi:['Sambungkan WiFi dan biarkan aplikasi terbuka sampai antrean kosong.','Di iPhone, ketuk tombol "Saya sudah di WiFi, kirim".','Pilihannya bisa diganti ke Sekarang juga atau Jangan unggah.']},
    {kat:'SASANDO Lapangan',menu:['lapangan'],tanya:'Kenapa saya diminta menautkan email di SASANDO Lapangan?',jawab:'Akun tanpa email hanya bisa dipakai sampai batas yang ditetapkan admin. {BATAS}',solusi:['Ketuk Kaitkan Email Sekarang, lalu masukkan kode 6 angka yang dikirim ke email.','Buat PIN 4–6 angka supaya berikutnya masuk lebih cepat. Foto lama tetap ikut.']},
    {kat:'SASANDO Lapangan',menu:['lapangan'],tanya:'PIN saya terkunci, apa yang harus dilakukan?',jawab:'PIN terkunci setelah salah lima kali. Akunnya tidak hilang.',solusi:['Masuk dengan kode yang dikirim ke email.','Setelah masuk, buat PIN baru.']},
    /* Akun, tahun & pencarian */
    {kat:'Akun, tahun & pencarian',menu:['beranda'],tanya:'Apa saja yang bisa dilakukan tiap jenis akun?',jawab:'Pimpinan melihat semua data. PPK dan staf PPK melihat dan melengkapi data PPK-nya sendiri. Juri dan tamu hanya membaca data yang dibuka untuk umum.',solusi:['Jenis akun Anda tertulis di samping nama, di bagian atas.','Bila jenisnya tidak sesuai, hubungi admin.']},
    {kat:'Akun, tahun & pencarian',menu:['beranda'],tanya:'Saya lupa kata sandi atau diminta masuk lagi, bagaimana?',jawab:'Kata sandi hanya bisa diganti admin. Bila aplikasi jarang dibuka, Anda memang diminta masuk lagi.',solusi:['Hubungi admin satker untuk kata sandi baru.','Di iPhone, tunggu 2–3 detik saat aplikasi baru dibuka sebelum masuk lagi.']},
    {kat:'Akun, tahun & pencarian',menu:['beranda'],tanya:'Bagaimana membuka data tahun anggaran lain?',jawab:'Klik pilihan TA di bagian atas, lalu pilih tahunnya. Seluruh menu ikut berganti ke tahun itu.',solusi:['Untuk kembali, klik tombol kembali di spanduk, atau pilih TA {DEF}.','Pilihan ini diingat di perangkat Anda.']},
    {kat:'Akun, tahun & pencarian',menu:['beranda','paket'],tanya:'Kenapa menu kosong setelah saya pindah tahun?',jawab:'Data tiap tahun disimpan terpisah. Bila sumbernya belum pernah diisi untuk tahun itu, menunya kosong.',solusi:['Coba tahun lain untuk memastikan.','Bila datanya seharusnya ada, sampaikan ke admin lewat tab Tanya Admin.']},
    {kat:'Akun, tahun & pencarian',menu:['beranda'],tanya:'Apa yang berubah pada 1 Januari?',jawab:'Setelah semua syaratnya terpenuhi, aplikasi langsung membuka tahun anggaran yang baru. Tahun sebelumnya tetap bisa dibuka lewat pilihan TA.',solusi:['Data tahun lama masih diperbarui sampai 15 Januari.','Kartu Sisa pekerjaan di Beranda menampilkan paket tahun lama yang belum selesai.']},
    {kat:'Akun, tahun & pencarian',menu:['beranda'],tanya:'Bagaimana cara tercepat mencari paket, ruas, atau jembatan?',jawab:'Tekan Ctrl+K atau klik ikon kaca pembesar, lalu ketik nama, kode, atau STA-nya.',solusi:['Ketik minimal dua huruf.','Topik Q&A juga ikut dicari.']},
    {kat:'Akun, tahun & pencarian',menu:['beranda'],tanya:'Bagaimana mendapat notifikasi di HP atau laptop?',jawab:'Klik ikon lonceng untuk melihat pemberitahuan. Notifikasi di layar perangkat harus diizinkan dulu.',solusi:['Klik Aktifkan notifikasi sistem, lalu pilih Izinkan.','Di HP, pasang dulu aplikasinya lewat tab Pasang di HP.']},
    {kat:'Akun, tahun & pencarian',menu:['pasang','tentang'],tanya:'Kenapa tampilan masih versi lama setelah ada pembaruan?',jawab:'Perangkat masih menyimpan versi sebelumnya.',solusi:['Tutup lalu buka lagi aplikasinya.','Di laptop, tekan Ctrl+Shift+R.','Nomor versi ada di bagian bawah menu.']},
    {kat:'Akun, tahun & pencarian',menu:['pasang'],tanya:'Kenapa tombol Pasang tidak muncul di HP?',jawab:'Tautannya dibuka dari dalam WhatsApp atau aplikasi lain, atau aplikasinya sudah terpasang.',solusi:['Buka sasando-pu.github.io langsung di Chrome, Samsung Internet, atau Safari.','Ikuti langkah untuk HP Anda di tab Pasang di HP.']},
    {kat:'Akun, tahun & pencarian',menu:['data'],tanya:'Apa arti skor kualitas data?',jawab:'Skor itu menilai apakah data SASANDO baru, lengkap, dan saling cocok. Ini bukan nilai kinerja paket atau PPK.',solusi:['Data yang dikirim 3 hari terakhir atau kurang dianggap segar.','Untuk tahun yang sudah tutup, yang dinilai hanya kelengkapannya, bukan umurnya.','Bila skornya rendah, baca angka terkait dengan hati-hati.']},
    {kat:'Akun, tahun & pencarian',menu:['dampak'],tanya:'Apa isi menu Pemakaian & Dampak?',jawab:'Menu ini menunjukkan seberapa sering SASANDO dipakai dan peringatan mana yang ditindaklanjuti. Angkanya tanpa nama orang.',solusi:['Aktivitas per nama hanya bisa dilihat admin.']},
    {kat:'Akun, tahun & pencarian',menu:['qa'],tanya:'Pertanyaan saya tidak ada di sini, ke mana bertanya?',jawab:'Buka tab Feedback & Tanya Admin, tulis pertanyaannya, dan lampirkan tangkapan layar bila perlu.',solusi:['Jawaban admin muncul di tab yang sama.','Hanya Anda dan admin yang melihatnya, kecuali admin menampilkannya untuk umum.']},
    /* Pengingat WA */
    {kat:'Pengingat WA',menu:['data','peringatan'],tanya:'Apakah pesan pengingat WA terkirim otomatis?',jawab:'Tidak. SASANDO membuka WhatsApp dengan pesan yang sudah terisi, dan Anda yang menekan Kirim. SASANDO hanya mencatat kapan tombolnya dibuka.',solusi:['Pilih tujuan, periksa isi pesannya, lalu klik Buka WhatsApp.','Di laptop, WhatsApp Web harus sudah masuk lebih dulu.']},
    {kat:'Pengingat WA',menu:['peringatan','data'],tanya:'Bagaimana mengirim WA ke Korlap?',jawab:'Admin dan PPK bisa memilih Korlap sebagai tujuan. Satu Korlap memegang semua paket PPK-nya, jadi pesannya berisi daftar paket PPK itu.',solusi:['Dari menu Peringatan, tekan tombol WA di baris paket untuk mengirim soal satu paket saja.','Bila Korlap tidak muncul, minta admin mengisi nomor dan jabatannya.']},
    {kat:'Akun, tahun & pencarian',menu:['beranda','data'],tanya:'Apa itu Lihat sebagai?',jawab:'Admin bisa melihat aplikasi seperti yang dilihat PPK, pimpinan, pengguna, atau juri. Selama mode ini aktif semua tombol simpan ditolak, jadi tidak ada data yang berubah.',solusi:['Tombolnya ada di samping nama admin di bagian atas.','Tekan Kembali sebagai admin untuk mengakhirinya.']},
    {kat:'Pengingat WA',menu:['data'],tanya:'Kenapa staf PPK tidak bisa membuka WhatsApp dari Pengingat WA?',jawab:'Staf PPK menyiapkan draf saja dan tidak melihat nomor. Pesan ke Kasatker dikirim oleh PPK.',solusi:['Lengkapi kendala dan tindak lanjut tiap paket, lalu salin drafnya.','Serahkan draf itu kepada PPK untuk dikirim.']},
    {kat:'Pengingat WA',menu:['data'],tanya:'Kenapa orang yang saya cari tidak muncul sebagai tujuan WA?',jawab:'Nomor atau jabatannya belum diisi di daftar kontak. Daftar itu hanya bisa diubah admin.',solusi:['Minta admin melengkapi nomor dan jabatannya.','Setelah itu, muat ulang SASANDO.']},
    /* ===== v7.02 butir 49: topik per sub menu, kendala sehari-hari, dan mulai memakai. sub = kunci sub tab (qaSub di src/07.js); untuk = peran yang didahulukan */
    {kat:'Mulai memakai SASANDO',menu:['beranda'],tanya:'Baru pertama kali memakai SASANDO, mulai dari menu mana?',jawab:'Mulai dari Beranda untuk gambaran satker, lalu Paket untuk melihat satu paket. Tiap halaman punya tombol Bantuan menu ini di kanan atas.',solusi:['Pilih tahun anggaran dan PPK di bagian atas layar.','Cari paket, ruas, atau bantuan lewat ikon kaca pembesar.']},
    {kat:'Mulai memakai SASANDO',menu:['peringatan','kontrak','paket'],untuk:['ppk','staf_ppk'],tanya:'Saya PPK, apa yang perlu diperiksa tiap minggu?',jawab:'Tiga hal: Peringatan untuk temuan paket Anda, Kontrak & kalender untuk kontrak yang hampir habis, dan KIBIMA untuk dokumen yang belum lengkap.',solusi:['Dahulukan peringatan merah karena mengurangi skor.','Isi tindak lanjut supaya pimpinan tahu apa yang sedang dikerjakan.','Periksa apakah progres di iEmon sudah berubah dalam 7 hari terakhir.']},
    {kat:'Mulai memakai SASANDO',menu:['paparan','beranda'],untuk:['pimpinan'],tanya:'Saya pimpinan, di mana ringkasan untuk rapat?',jawab:'Beranda memuat progres, jumlah paket bermasalah, dan peringkat PPK dalam satu halaman. Untuk bahan tayang, buka Paparan pimpinan.',solusi:['Lihat tanggal data di bagian atas sebelum menyebut angka.','Paparan bisa diunduh sebagai PowerPoint atau PDF.']},
    {kat:'Mulai memakai SASANDO',menu:['lapangan'],tanya:'Saya petugas lapangan, apa yang perlu disiapkan sebelum berangkat?',jawab:'Buka SASANDO Lapangan sekali saat masih ada sinyal supaya data ruas tersimpan di HP. Sesudah itu kamera dan peta tetap jalan tanpa sinyal.',solusi:['Pastikan akun sudah masuk dan izin lokasi serta kamera aktif.','Isi baterai penuh. GPS dan kamera boros daya.','Sesudah kembali, buka lagi aplikasinya saat tersambung WiFi supaya foto terkirim.']},
    /* Rekap & prognosis */
    {kat:'Kontrak & rekap',menu:['rekap'],tanya:'Kolom mana yang paling penting dibaca lebih dulu di Rekap?',jawab:'Baca kolom deviasi fisik dan deviasi keuangan lebih dulu. Warna latarnya menunjukkan paket yang tertinggal.',solusi:['Lanjutkan ke kolom Peringatan dan Status di sebelah kanan.','Baris biru tua adalah jumlah satker, baris biru muda jumlah per PPK.']},
    {kat:'Kontrak & rekap',menu:['rekap'],sub:['prognosis'],tanya:'Apa beda prognosis iEmon, prognosis manual, dan prognosis SASANDO?',jawab:'Prognosis iEmon adalah isian di iEmon dan hanya menjadi pembanding. SASANDO memakai isian manual bila ada; bila tidak, paket berkontrak dihitung dari nilai kontraknya dan swakelola dihitung 100% dari pagu.',solusi:['Kolom Dipakai menunjukkan dasar yang dipakai untuk tiap paket.','Selisih antara isian iEmon dan yang dipakai perlu ditanyakan ke PPK-nya.']},
    {kat:'Kontrak & rekap',menu:['rekap'],sub:['prognosis'],tanya:'Apa gunanya Simulasi percepatan di Prognosis?',jawab:'Untuk melihat kira-kira fisik akhir tahun bila laju naik beberapa poin per minggu. Hitungannya sederhana, yaitu laju tambahan dikali sisa minggu.',solusi:['Isi kenaikan laju yang masuk akal, misalnya 1 poin per minggu.','Hasilnya tidak disimpan dan tidak mengubah prognosis.']},
    {kat:'Kontrak & rekap',menu:['kontrak'],tanya:'Apa beda PHO, FHO, dan masa pemeliharaan?',jawab:'PHO adalah serah terima pertama saat pekerjaan selesai. Sesudah itu berjalan masa pemeliharaan, dan FHO adalah serah terima akhir saat masa itu habis.',solusi:['Tanggal PHO dan FHO tiap kontrak ada di Daftar kontrak.','Kontrak yang fisiknya 100% tetapi belum PHO ditulis menunggu PHO.']},
    {kat:'Kontrak & rekap',menu:['kontrak','peringatan'],tanya:'Kontrak berakhir 31 Desember tetapi belum 100%, apa yang ditampilkan sampai 15 Januari?',jawab:'SASANDO menulis "menunggu data akhir Desember" dan tidak memotong skornya sampai 15 Januari, karena progres akhir tahun biasanya baru diisi sesudah tahun berganti. Selama itu deviasi dibandingkan dengan rencana pada tanggal progresnya terakhir diisi.',solusi:['Isi progres per 31 Desember di iEmon, lalu perbarui SASANDO.','Mulai 16 Januari aturan biasa berlaku lagi.']},
    {kat:'Kontrak & rekap',menu:['paket','peringatan','kontrak'],tanya:'Kenapa laju yang diperlukan sekarang sama di semua kartu?',jawab:'Mulai versi 7.02 semua kartu menghitung laju dari sisa fisik dibagi sisa waktu sejak hari ini. Sebelumnya sebagian kartu menghitung dari tanggal data, sehingga angkanya berbeda.',solusi:['Arahkan kursor ke angka laju untuk melihat hitungannya.']},
    {kat:'Membaca angka & status',menu:['paket','beranda','rekap'],tanya:'Kenapa paket tahun depan bertuliskan "Belum dinilai"?',jawab:'Paket itu belum punya kontrak dan belum ada progres, jadi belum ada yang bisa dinilai. Skornya muncul sendiri begitu ada kontrak atau progres.',solusi:['Potongan skor untuk paket yang belum berkontrak baru berlaku sesudah 31 Maret.']},
    /* Keuangan */
    {kat:'Keuangan & DIPA',menu:['keuangan'],sub:['tren'],tanya:'Bagaimana membaca grafik Tren deviasi, dan kenapa ada tanggal yang kosong?',jawab:'Tiap titik adalah satu data paket iEmon yang pernah dikirim. Tanggal tanpa kiriman tidak punya titik, jadi bukan berarti deviasinya nol.',solusi:['Pita hijau adalah batas 5% ke atas dan ke bawah.','Klik nama PPK di keterangan grafik untuk menyorot garisnya.']},
    {kat:'Keuangan & DIPA',menu:['keuangan'],sub:['ikpa'],tanya:'Apa itu IKPA, dan kenapa ada nilai resmi dan perkiraan?',jawab:'IKPA adalah nilai pelaksanaan anggaran satker dari Kementerian Keuangan, terdiri dari tujuh indikator dan dinilai empat kali setahun. Nilai resmi disalin dari OMSPAN, sedangkan perkiraan bertanda ≈ dihitung SASANDO supaya arahnya terlihat sebelum triwulan berakhir.',solusi:['Pakai nilai resmi untuk laporan.','IKPA tidak mengurangi skor kesehatan paket atau Peringkat PPK.']},
    {kat:'Keuangan & DIPA',menu:['keuangan','dipa'],sub:['ikpa'],tanya:'Kenapa deviasi Halaman III tertulis belum bisa dihitung?',jawab:'Rencana penarikan per bulan dibaca dari PDF DIPA petikan. Bila PDF revisi yang berlaku di triwulan itu belum diunggah, deviasinya tidak dihitung dan bobotnya tidak ikut dibagi.',solusi:['Minta admin mengunggah PDF DIPA petikan tahun itu.','Bila tahun itu sudah punya nilai resmi, nilai itulah yang dipakai sementara.']},
    {kat:'Keuangan & DIPA',menu:['dipa'],sub:['dipa/tahun'],tanya:'Bagaimana membaca Riwayat DIPA?',jawab:'Tiap kartu adalah satu revisi DIPA dengan pagunya. Klik satu kartu untuk melihat anggaran yang bergeser dibanding revisi sebelumnya.',solusi:['Hijau berarti pagu naik, merah berarti turun.','DIPA awal ditulis B00, revisi berikutnya B01, B02, dan seterusnya.']},
    {kat:'Keuangan & DIPA',menu:['dipa'],sub:['riwayat/ruas','riwayat/paket','riwayat/ringkas','riwayat/komposisi','riwayat/status'],tanya:'Bagaimana melihat riwayat penanganan satu ruas sejak 2021?',jawab:'Buka DIPA & Revisi, tab Riwayat Paket, lalu pilih Riwayat ruas. Tiap baris satu ruas, tiap kolom satu tahun, dan angkanya pagu dalam miliar rupiah.',solusi:['Warna sel menunjukkan jenis penanganannya.','Sentuh selnya untuk melihat nama paket aslinya.']},
    {kat:'Keuangan & DIPA',menu:['dipa'],sub:['riwayat/anggaran'],tanya:'Kenapa nilai paket di Riwayat berbeda dengan menu Paket?',jawab:'Riwayat memuat dua sumber: rencana saat penganggaran dan pelaksanaan di akhir tahun. Satu paket bisa dipecah menjadi beberapa baris saat penganggaran, jadi jumlah baris dan nilainya tidak selalu sama.',solusi:['Untuk angka tahun berjalan, pakai menu Paket.','Penjelasan tiap kolom ada di bawah tabel Penganggaran vs pelaksanaan.']},
    {kat:'Keuangan & DIPA',menu:['dipa'],sub:['riwayat/ls'],tanya:'Kenapa sebagian long segment tidak punya panjang?',jawab:'Long segment yang satuannya bukan kilometer tidak ikut dijumlahkan ke panjang. Jumlahnya ditulis di sebelah jumlah long segment.',solusi:['Pagu tetap dihitung untuk semuanya.']},
    {kat:'Keuangan & DIPA',menu:['dipa'],sub:['rencana'],tanya:'Seberapa pasti paket di rencana tahun depan?',jawab:'Isinya pagu indikatif awal dari iEmon bagian Penganggaran, jadi nama paket, nilai, dan jumlahnya masih bisa berubah sampai DIPA terbit.',solusi:['Lihat tanggal pengambilan datanya di bawah judul.','Jangan dipakai sebagai angka final di laporan.']},
    {kat:'Keuangan & DIPA',menu:['dipa'],sub:['sakti','dipa/ringkas'],tanya:'Apa beda DIPA, POK, dan RPD?',jawab:'DIPA adalah dokumen pagu satker. POK merinci isinya sampai kegiatan dan akun, sedangkan RPD adalah rencana penarikan uangnya per bulan.',solusi:['Perubahan pagu dilihat di Pergeseran.','Rencana per bulan dilihat di bagian RPD dan POK.']},
    /* Kepatuhan */
    {kat:'Capaian & kepatuhan',menu:['kepatuhan'],sub:['kepatuhan/patuh'],tanya:'Apa yang dinilai di Kepatuhan PPK, dan bagaimana memperbaikinya?',jawab:'Kelengkapan foto progres di iEmon dan pengisian profil risiko di KIBIMA untuk tiap paket berkontrak. Ini soal kelengkapan administrasi, bukan mutu pekerjaan.',solusi:['Lengkapi foto yang tertulis kurang di iEmon.','Isi profil risiko di KIBIMA untuk paket yang belum terisi.']},
    {kat:'Capaian & kepatuhan',menu:['kepatuhan'],sub:['kepatuhan/patuh'],tanya:'Apa itu foto progres 0, 25, 50, 75, dan 100%?',jawab:'Foto wajib di iEmon untuk tiap tahap fisik. Satu tahap baru dihitung wajib bila fisik paketnya sudah mencapai tahap itu.',solusi:['Foto 0% wajib sejak SPMK.','Kontrak tahun jamak dinilai dari fisik kontrak keseluruhan, bukan fisik bagian tahun ini.','Foto di SASANDO Lapangan tidak otomatis masuk ke iEmon, jadi tetap diunggah di sana.']},
    {kat:'Capaian & kepatuhan',menu:['kepatuhan'],sub:['kepatuhan/ro'],tanya:'Apa itu RO dan KRO?',jawab:'KRO adalah kelompok keluaran kegiatan, dan RO adalah rinciannya, misalnya jenis penanganan jalan tertentu. Satu RO bisa dikerjakan beberapa paket.',solusi:['Kinerja RO adalah fisik realisasi dibagi fisik rencana.','Baris merah muda berarti kinerjanya di bawah 100.']},
    {kat:'Capaian & kepatuhan',menu:['kepatuhan'],sub:['kepatuhan/ro'],tanya:'Kenapa ada RO yang fisik dan keuangannya jauh berbeda?',jawab:'Biasanya pekerjaan sudah jalan tetapi tagihannya belum diajukan. Bila selisihnya lebih dari 5 poin untuk RO Prioritas Nasional atau 20 poin untuk RO lain, capaian outputnya berisiko tidak terkonfirmasi di OMSPAN.',solusi:['Klik kode paket di daftar untuk melihat penyebabnya.','Percepat tagihan, atau periksa lagi capaian yang diisi di SAKTI.']},
    {kat:'Capaian & kepatuhan',menu:['kepatuhan'],sub:['kepatuhan/kembali'],tanya:'Apa itu pengembalian dana, dan kenapa realisasi bisa berkurang?',jawab:'Pengembalian dana adalah belanja yang disetor kembali ke kas negara. Nilainya mengurangi realisasi, jadi realisasi bersih bisa lebih kecil daripada jumlah yang pernah dicairkan.',solusi:['Lihat paket dan nilainya di tabel Pengembalian dana.']},
    {kat:'Capaian & kepatuhan',menu:['kepatuhan','kibima'],sub:['kepatuhan/kritis'],tanya:'Apa beda paket kritis KIBIMA dan kontrak Kritis di SASANDO?',jawab:'Keduanya memakai batas deviasi 10% dan 5% dari Permen PU 07/2011, tetapi datanya berbeda. Daftar KIBIMA memakai data KIBIMA, sedangkan status Kritis di SASANDO memakai iEmon.',solusi:['Bila satu paket kritis di salah satu saja, bandingkan tanggal data dan progresnya.']},
    {kat:'Capaian & kepatuhan',menu:['kepatuhan','padat'],sub:['kepatuhan/pakar'],tanya:'Apa isi tab iEmon vs SIPAKAR?',jawab:'Perbandingan data padat karya paket yang sama di dua aplikasi, termasuk pekerjaan yang presensinya tidak berubah lebih dari 7 hari.',solusi:['Bila berbeda, perbaiki di aplikasi yang datanya tertinggal.']},
    /* Pembanding */
    {kat:'Kurva S & pembanding',menu:['banding'],sub:['banding/ringkas'],tanya:'Bagaimana membaca grafik radar antar satker?',jawab:'Makin jauh titik dari tengah, makin tinggi nilainya. Garis biru adalah PJN II, garis putus-putus adalah rata-rata BPJN NTT.',solusi:['Bila garis biru di dalam garis putus-putus, PJN II di bawah rata-rata untuk hal itu.','Angka persisnya ada di tabel sebelah grafik.']},
    {kat:'Kurva S & pembanding',menu:['banding'],sub:['banding/dipa'],tanya:'Apa yang dibandingkan di tab DIPA & revisi?',jawab:'Pagu awal, pagu sekarang, dan jumlah revisi tiap satker BPJN NTT. Baris kuning adalah PJN II.',solusi:['Revisi DIPA dan revisi POK dihitung terpisah.']},
    {kat:'Kurva S & pembanding',menu:['banding'],sub:['banding/ijd'],tanya:'Apa itu IJD, dan kenapa dipisah dari pekerjaan jalan nasional?',jawab:'IJD adalah Inpres Jalan Daerah, yaitu jalan milik pemerintah daerah yang ditangani dengan dana APBN. Dipisah karena jalannya bukan ruas nasional PJN II dan targetnya sendiri.',solusi:['Kolom laju perlu menunjukkan kecepatan yang dibutuhkan agar selesai tepat waktu.']},
    {kat:'Kurva S & pembanding',menu:['banding'],sub:['banding/ls'],tanya:'Apa itu long segment?',jawab:'Penanganan satu ruas panjang secara menerus dalam satu paket, dari pemeliharaan rutin sampai rekonstruksi, supaya kondisi seluruh ruas terjaga.',solusi:['Tanda muncul bila fisik lebih dari 10 poin di atas keuangan.']},
    {kat:'Kurva S & pembanding',menu:['banding'],sub:['banding/pakar'],tanya:'Bagaimana membaca Padat karya per paket di Pembanding?',jawab:'Tabelnya membandingkan target dan realisasi hari orang kerja tiap satker. Warna kuning berarti paket itu belum diperbarui di iEmon lebih dari 14 hari.',solusi:['Titik di peta ditempatkan di tengah kabupaten, bukan di lokasi pekerjaannya.']},
    {kat:'Kurva S & pembanding',menu:['banding'],sub:['banding/pdn'],tanya:'Bagaimana persen TKDN dihitung di sini?',jawab:'Rencana PDN adalah bagian belanja barang dan modal yang direncanakan memakai produk dalam negeri. Realisasi PDN dibagi pagu belanja yang sama.',solusi:['Angkanya dari iEmon akun balai.','Hijau berarti rencananya 90% ke atas.']},
    {kat:'Kurva S & pembanding',menu:['banding'],tanya:'Kenapa pembanding antar tahun tidak selalu lengkap?',jawab:'Pembanding hanya memuat tahun yang datanya pernah dikirim dari akun balai. Tahun tanpa kiriman dibiarkan kosong, bukan dianggap nol.',solusi:['Lihat tanggal pengambilan data di judul halaman.']},
    /* KIBIMA */
    {kat:'KIBIMA',menu:['kibima'],sub:['kibima/arsip'],tanya:'Bagaimana mencari satu dokumen kontrak dengan cepat?',jawab:'Buka KIBIMA & dokumen, tab Arsip Dokumen, lalu ketik nama dokumen, kode paket, atau PPK. Salah ketik sedikit dan singkatan tetap dikenali.',solusi:['Contoh: ketik DED untuk gambar desain, atau PHO untuk berita acara serah terima.','Di HP, tombol Dokumen ada di bilah bawah.']},
    {kat:'KIBIMA',menu:['kibima'],sub:['kibima/dok'],tanya:'Dari mana umur dokumen yang belum diunggah dihitung?',jawab:'Sejak SASANDO pertama kali mencatat dokumen wajib itu belum ada. KIBIMA tidak mengirim tanggal wajibnya, jadi umur sebenarnya bisa lebih lama.',solusi:['Dokumen yang paling lama belum diunggah ada di baris teratas.','Hitungannya berhenti sendiri begitu dokumennya terbaca sudah diunggah.']},
    {kat:'KIBIMA',menu:['kibima'],sub:['kibima/arsip','kibima/dok'],tanya:'Apa arti wajib belum ada dan belum diverifikasi?',jawab:'Wajib belum ada berarti dokumen itu diwajibkan tetapi berkasnya belum diunggah. Belum diverifikasi berarti berkasnya sudah ada tetapi belum diperiksa UKI atau Balai.',solusi:['Unggah dulu yang wajib belum ada.','Verifikasi dilakukan di KIBIMA, bukan di SASANDO.']},
    {kat:'KIBIMA',menu:['kibima'],sub:['kibima/kpi'],tanya:'Kenapa KPI KIBIMA paket saya rendah, dan bagian mana yang diperbaiki dulu?',jawab:'KPI terdiri dari fisik 30, keuangan 30, waktu 30, dan SOP 10. Tab Bedah KPI mengurutkan langkah yang paling cepat menambah nilai.',solusi:['Kerjakan yang bertanda cepat lebih dulu, biasanya dokumen yang belum diunggah.','Nilai berubah sesudah KIBIMA diperbarui dan datanya dikirim lagi.']},
    {kat:'KIBIMA',menu:['kibima','kontrak'],sub:['kibima/pho'],tanya:'Kapan PHO dicatat di KIBIMA, dan apa akibatnya bila terlambat?',jawab:'Sesudah berita acara PHO ditandatangani. Bila fisik sudah 100% tetapi tanggal PHO lewat dan belum dicatat, paketnya ditandai merah di tab PHO & penutupan.',solusi:['Catat berita acara dan tanggalnya di KIBIMA.','Bila PHO memang mundur, perbaiki tanggal rencananya lewat adendum yang sah.']},
    {kat:'KIBIMA',menu:['kibima'],sub:['kibima/uki'],tanya:'Apa yang harus dilakukan bila personel belum divalidasi UKI?',jawab:'Tab Validasi UKI menampilkan paket yang personel intinya belum divalidasi. Validasi tidak masuk hitungan KPI, tetapi menjadi syarat pemeriksaan.',solusi:['Minta validasi di KIBIMA untuk paket yang ada di antrean.']},
    {kat:'KIBIMA',menu:['kibima'],sub:['kibima/lelang'],tanya:'Apa arti angka HPS dan selisih hari di Lelang & HPS?',jawab:'HPS adalah harga perkiraan sendiri sebelum lelang. Selisih hari membandingkan tanggal kontrak dengan rencananya; angka positif berarti mundur.',solusi:['Nilai kontrak dibagi HPS menunjukkan seberapa jauh harga turun dari perkiraan.']},
    {kat:'KIBIMA',menu:['kibima'],sub:['kibima/posisi'],tanya:'Bagaimana membaca posisi BPJN NTT di antara balai lain?',jawab:'Balai diurutkan menurut persen keuangan dan persen fisik. Peringkat 1 adalah yang tertinggi.',solusi:['Yang dinilai adalah seluruh BPJN NTT, bukan hanya PJN II.','Riwayat harian di bawahnya menunjukkan naik turunnya.']},
    {kat:'KIBIMA',menu:['kibima'],sub:['kibima/basi'],tanya:'Apa arti "data basi" dan siapa yang memperbaruinya?',jawab:'Data basi berarti angka fisik, keuangan, dan dokumen paket itu di KIBIMA sudah lama tidak berubah. Yang memperbarui adalah PPK atau stafnya di KIBIMA.',solusi:['Kuning lebih dari 7 hari, merah lebih dari 14 hari.','Perbarui paketnya di KIBIMA, lalu tunggu data dikirim lagi.']},
    {kat:'KIBIMA',menu:['kibima'],sub:['kibima/monitor','kibima/lain'],tanya:'Apa isi tab Monitoring & Sandingan?',jawab:'Perbandingan data KIBIMA dengan iEmon untuk paket yang sama, revisi anggaran, dan usulan tahun jamak.',solusi:['Bila angkanya berbeda, periksa tanggal kedua datanya lebih dulu.']},
    /* Data */
    {kat:'Data & koreksi',menu:['data'],sub:['koreksi'],tanya:'Bagaimana membatalkan koreksi atau mengembalikan titik yang terhapus?',jawab:'Titik yang dihapus masuk Tempat sampah dan bisa dipulihkan. Koreksi pada satu titik bisa dibatalkan dari formulir titik itu, dan datanya kembali seperti sumber.',solusi:['Buka Data, tab Koreksi & tempat sampah.','PPK hanya bisa mengubah titik di PPK-nya sendiri.']},
    {kat:'Data & koreksi',menu:['data','jembatan','longsor','posko'],sub:['kualitas'],tanya:'Data lapangan apa yang harus dilengkapi PPK?',jawab:'Tanggal inspeksi jembatan, status penanganan longsoran, serta koordinat titik rawan dan lubang. Ketiganya diisi PPK sendiri dan paling sering masih kosong.',solusi:['Buka menu Jembatan, Titik longsoran, atau Posko, lalu tekan Tampilkan yang belum lengkap saja.']},
    {kat:'Data & koreksi',menu:['data'],sub:['perbarui','taarsip'],tanya:'Seberapa baru data yang saya lihat?',jawab:'Tanggal data iEmon tertulis di bagian atas layar. Tanggal tiap sumber lain ada di Data, tab Kualitas.',solusi:['Data dikirim oleh admin dan petugas, jadi tidak berubah sendiri tiap menit.','Minta admin memperbarui bila tanggalnya sudah lebih dari 3 hari.']},
    /* Lapangan */
    {kat:'SASANDO Lapangan',menu:['lapangan'],tanya:'Kenapa STA di foto meleset, dan bagaimana memperbaikinya?',jawab:'STA dihitung dari posisi GPS HP yang diproyeksikan ke garis ruas nasional. Bila GPS belum stabil, STA ikut bergeser.',solusi:['Tunggu sampai tombol kamera hijau sebelum memotret.','Berdiri di tempat terbuka, jauh dari tebing atau bangunan tinggi.','Foto yang STA-nya salah sebaiknya diambil ulang.']},
    {kat:'SASANDO Lapangan',menu:['lapangan'],tanya:'Bagaimana merekam video ber-STA?',jawab:'Di layar kamera, ketuk ikon kamera di ujung baris pilihan. Ikonnya menjadi video berwarna emas dan tombol rana menjadi merah. STA dan koordinat ikut tercetak di videonya.',solusi:['Video berukuran besar, jadi lebih baik dikirim saat tersambung WiFi.']},
    {kat:'SASANDO Lapangan',menu:['lapangan'],tanya:'Bagaimana memakai Mode Jelajah untuk menuju titik tertentu?',jawab:'Buka Jelajah, ketuk Tujuan, lalu pilih atau cari titiknya. Peta menunjukkan jarak dan arah dari posisi Anda.',solusi:['Garis ruas dan titik tujuan tetap tampil tanpa sinyal.','Biarkan aplikasi terbuka supaya posisi terus diperbarui.']},
    {kat:'SASANDO Lapangan',menu:['lapangan'],tanya:'Kenapa foto saya ditolak, dan apa yang harus dilakukan?',jawab:'Pemeriksa menulis alasannya, biasanya karena foto buram, STA tidak sesuai, atau bukan foto pekerjaan. Foto yang ditolak tidak masuk Beranda dan paparan.',solusi:['Buka Foto saya untuk membaca alasannya.','Ambil foto baru di lokasi yang sama, lalu kirim lagi.']},
    {kat:'SASANDO Lapangan',menu:['lapangan'],web:1,tanya:'Bagaimana membaca warna dan cincin di peta kepadatan foto?',jawab:'Warna area menunjukkan status yang paling banyak di tempat itu. Cincinnya dibagi menurut jumlah foto diterima, menunggu, dan ditolak, dan angka di tengah adalah jumlah fotonya.',solusi:['Klik areanya untuk melihat fotonya.','Bila Anda menyaring satu status, warnanya menjadi gradasi: makin pekat makin banyak foto.']},
    {kat:'SASANDO Lapangan',menu:['lapangan'],web:1,tanya:'Apa arti ruas "Belum terfoto"?',jawab:'Garis merah adalah tiap kilometer ruas nasional PJN II yang belum punya foto dalam rentang hari yang dipilih. Foto yang ditolak tidak dihitung.',solusi:['Ganti rentangnya menjadi 7, 30, atau 90 hari.','Pakai peta ini untuk menentukan rute pemotretan berikutnya.']},
    {kat:'Jalan, jembatan & bencana',menu:['posko'],tanya:'Apa itu DRU, dan siapa yang memperbarui jumlah alatnya?',jawab:'DRU adalah alat berat dan kendaraan siaga bencana di posko, misalnya ekskavator dan dump truck. Jumlahnya diperbarui admin atau PPK pemilik posko di formulir posko.',solusi:['Pilih periode siaga yang benar lebih dulu, karena tiap periode punya datanya sendiri.']},
    {kat:'Jalan, jembatan & bencana',menu:['peta'],tanya:'Bagaimana membuka peta SASANDO di Google Earth?',jawab:'Di menu Peta, tekan Unduh KMZ di kanan atas. Di HP tombolnya ada di menu titik tiga. Berkasnya bisa dibuka di Google Earth atau Google My Maps.',solusi:['Centang lapisan yang diperlukan saja supaya berkasnya ringan.']},
    {kat:'Akun, tahun & pencarian',menu:['tentang'],tanya:'Apa yang berubah di versi terbaru, dan di mana membacanya?',jawab:'Daftar perubahannya ada di menu Tentang SASANDO. Nomor versi yang sedang dipakai tertulis di bawah menu samping.',solusi:['Bila nomornya belum berubah sesudah ada pembaruan, muat ulang halamannya.']},
    /* Kendala */
    {kat:'Kendala yang sering terjadi',menu:['beranda'],tanya:'Layar kosong atau berputar terus, apa yang harus dicoba?',jawab:'Biasanya sambungan internet lambat atau halaman lama masih tersimpan. Data Anda di server tidak hilang.',solusi:['Tunggu 30 detik, lalu muat ulang halamannya.','Tutup aplikasinya dan buka lagi dari sasando-pu.github.io.','Bila tetap kosong, kirim tangkapan layar lewat Tanya Admin.']},
    {kat:'Kendala yang sering terjadi',menu:['beranda','data'],tanya:'Muncul tulisan "Server sedang sibuk", apakah isian saya hilang?',jawab:'Isian yang belum tersimpan biasanya masih ada di layar selama halamannya tidak ditutup.',solusi:['Tunggu sebentar, lalu tekan Simpan lagi.','Jangan memuat ulang sebelum isiannya disalin.','Sesudah berhasil, muncul tanda centang Tersimpan.']},
    {kat:'Kendala yang sering terjadi',menu:['peringatan','data'],tanya:'Saya sudah menekan Simpan, bagaimana memastikan datanya tersimpan?',jawab:'Tunggu tanda centang dengan tulisan Tersimpan atau Tercatat. Tanpa tanda itu, anggap belum tersimpan.',solusi:['Buka lagi halaman yang sama dan periksa isinya.']},
    {kat:'Kendala yang sering terjadi',menu:['rekap','paket'],tanya:'Tabel terpotong di HP, bagaimana melihat semua kolom?',jawab:'Geser tabelnya ke kiri dengan jari. Kolom lainnya ada di sebelah kanan.',solusi:['Putar HP ke posisi mendatar supaya lebih banyak kolom terlihat.','Untuk mencetak, lebih mudah memakai laptop.']},
    {kat:'Kendala yang sering terjadi',menu:['rekap','paparan'],tanya:'Tombol Unduh atau Cetak tidak bereaksi, kenapa?',jawab:'Browser sering menahan unduhan atau jendela baru dari aplikasi di dalam WhatsApp atau Instagram.',solusi:['Buka SASANDO langsung di Chrome atau Safari.','Izinkan unduhan dan jendela baru bila browser bertanya.']},
    {kat:'Pengingat WA',menu:['data','peringatan'],tanya:'WhatsApp selalu membuka tab baru di laptop, bagaimana mengaturnya?',jawab:'WhatsApp Web tidak mengizinkan tab yang sudah terbuka dipakai ulang oleh situs lain. Pilih aplikasi WhatsApp di laptop supaya chat terbuka tanpa tab baru.',solusi:['Pasang aplikasi WhatsApp dari Microsoft Store dan masuk sekali.','Di Data, tab Pengingat WA, ganti Buka lewat menjadi aplikasi WhatsApp di laptop.','Saat browser bertanya, pilih Buka WhatsApp.']},
    {kat:'Pengingat WA',menu:['data','peringatan'],sub:['pengingat'],tanya:'Kapan memakai draf WA Tutup tahun?',jawab:'Dari 1 Desember sampai 15 Januari. Drafnya memuat progres akhir Desember yang belum diisi dan data lapangan yang masih kosong di PPK tujuan.',solusi:['Pilih PPK atau Korlap, lalu tekan Tutup tahun.','Periksa isinya sebelum dikirim. Anda yang menekan Kirim di WhatsApp.']},
    /* ===== v7.04 butir 45: 40 topik baru ===== */
    {kat:'Membaca angka & status',menu:['peringatan'],tanya:'Bagaimana paket masuk daftar "Paket perlu tindakan minggu ini"?',jawab:'SASANDO mengurutkan paket yang belum selesai menurut potongan skornya dan besar pagunya, lalu menampilkan lima teratas. Potongan yang sama lebih diutamakan pada paket yang lebih besar.',solusi:['Klik paketnya untuk melihat penyebabnya.','Daftar ini tidak tampil untuk tahun yang sudah ditutup.']},
    {kat:'Membaca angka & status',menu:['kurva','beranda'],tanya:'Apa yang dibandingkan di grafik Serapan dibanding tahun lain?',jawab:'Persen keuangan sampai akhir tiap bulan, sejak TA 2021. Kalimat di atas grafik membandingkan tahun ini dengan bulan yang sama di tahun lain.',solusi:['Jumlah pagunya berbeda tiap tahun, jadi bandingkan persennya.','Grafik per bulan ada di menu Kurva S; Beranda menampilkan angka akhirnya per tahun.']},
    {kat:'Membaca angka & status',menu:['beranda'],tanya:'Bagaimana membuka grafik sebagai tabel atau mengunduhnya sebagai gambar?',jawab:'Klik tombol ⋯ di pojok kanan atas kartunya, lalu pilih Lihat angkanya atau Unduh gambar PNG.',solusi:['Gambar PNG memuat judul dan tahunnya, jadi bisa langsung dipakai.','Untuk slide lengkap, pakai Paparan pimpinan.']},
    {kat:'Membaca angka & status',menu:['beranda','peringatan'],tanya:'Apa arti tanda "Satker" di bilah peringatan Beranda?',jawab:'Catatan yang berlaku untuk seluruh satker, bukan untuk satu paket, misalnya data yang sudah lama tidak dikirim. Catatan ini tidak menambah jumlah peringatan paket.',solusi:['Geser bilahnya ke samping untuk membaca semuanya, lalu klik untuk rinciannya.']},
    {kat:'Membaca angka & status',menu:['beranda','kurva','keuangan','kemantapan','jembatan'],tanya:'Bagaimana mengganti bentuk grafik?',jawab:'Ketuk tombol kecil di kanan atas grafik, di sebelah titik tiga, lalu pilih gayanya. Tombol itu ada di Beranda dan di menu lain. Angkanya sama, hanya bentuknya yang berubah.',solusi:['Bentuk lama bernama Konvensional.','Di semua grafik: emas = rencana atau target, biru = keuangan, hijau = fisik atau selesai, merah = kurang.','Pilihan diingat di perangkat itu saja. Akun lain dan perangkat lain tidak ikut berubah.','Pilih Semua ke gaya awal di daftar yang sama untuk mengembalikan semua kartu.','Unduhan PNG mengikuti bentuk yang sedang tampil.']},
    {kat:'Membaca angka & status',menu:['beranda'],tanya:'Apa arti warna di grafik Beranda?',jawab:'Emas = rencana, biru = keuangan, hijau = fisik atau selesai, merah = kurang dari rencana, rusak, atau belum ada. Bagian yang lebih muda di ujung batang berarti melewati rencana.',solusi:['Baris kecil di bawah judul tiap kartu menjelaskan cara membacanya.','Sentuh gambarnya untuk melihat angka, atau buka titik tiga lalu Lihat angkanya.']},
    {kat:'Membaca angka & status',menu:['beranda'],tanya:'Bagaimana membaca kipas sasando di Beranda?',jawab:'Satu bilah berarti 2%. Biru untuk keuangan, hijau untuk fisik, dan bilah kuning menandai rencana sampai tanggal data. Bilah merah berarti tertinggal dari rencana, bilah pucat berarti melewati rencana.',solusi:['Angka ▲ hijau atau ▼ merah adalah deviasinya, sama dengan menu Kurva S.','Klik persennya untuk rincian per paket, atau klik batang pagu untuk membuka menu Keuangan.']},
    {kat:'Kendala yang sering terjadi',menu:['beranda'],tanya:'Grafik di Beranda kosong, apa yang harus dilakukan?',jawab:'Grafik digambar saat tampil di layar. Bila halaman dibuka di tab yang tidak aktif, gambarnya menyusul begitu tab itu dilihat.',solusi:['Gulir ke grafiknya, atau pindah menu lalu kembali.','Bila tetap kosong, muat ulang halaman.','Grafik memang tidak tampil bila datanya belum ada di tahun itu.']},
    {kat:'Membaca angka & status',menu:['peringatan','beranda'],tanya:'Kenapa angka di bilah peringatan lebih besar daripada jumlah paketnya?',jawab:'Angka tiap jenis menghitung butir temuan. Satu paket bisa punya beberapa temuan, jadi jumlah butir biasanya lebih besar daripada jumlah paket.',solusi:['Jumlah paketnya ditulis di ujung kiri bilah.','Klik jenisnya untuk melihat butir di dalamnya.']},
    {kat:'Membaca angka & status',menu:['peringatan'],tanya:'Bagaimana menyaring peringatan menurut jenis atau lamanya?',jawab:'Di atas daftar ada pilihan Semua jenis dan Semua umur. Ada juga kotak "Hanya yang belum ditindaklanjuti".',solusi:['Pilih PPK di bagian atas layar untuk melihat satu PPK saja.','Unduhan dan salinan mengikuti saringan yang sedang dipakai.']},
    {kat:'Membaca angka & status',menu:['peringatan'],tanya:'Kapan peringatan hilang sesudah datanya diperbaiki?',jawab:'Sesudah data terbaru masuk ke SASANDO. Peringatan dihitung ulang dari data yang dikirim, bukan dihapus dengan tangan.',solusi:['Perbaiki di aplikasi asalnya, misalnya iEmon atau KIBIMA, lalu tunggu kiriman berikutnya.','Tindak lanjut hanya mencatat apa yang sudah dikerjakan; peringatannya tetap ada sampai datanya benar.']},
    {kat:'Paket & kontrak',menu:['paket'],tanya:'Bagaimana membaca gambar jalan di daftar Paket?',jawab:'Truk hijau adalah fisik, koin biru uang yang sudah cair, dan bendera emas rencana hari ini. Bagian merah berarti fisiknya tertinggal dari rencana.',solusi:['Kelompok Perlu tindakan berisi paket yang kritis, lewat masa kontrak, tertinggal lebih dari 5 poin, atau perlu lebih dari 5% seminggu.','Paket yang selesai menjadi kotak kecil. Ketuk kotaknya untuk membuka kartunya.','Untuk tampilan yang dulu, pilih Daftar lama di atas daftar.']},
    {kat:'Paket & kontrak',menu:['paket'],tanya:'Apa saja isi kartu paket, dan bagian mana yang dibaca dulu?',jawab:'Kartu paket memuat peringatan, progres, kurva S, lokasi, foto, kontrak, SP2D, dan kondisi jalan. Baca Peringatan & bukti data lebih dulu karena di sana tertulis penyebab skornya.',solusi:['Lanjutkan ke Status progres dan Kontrak.','Kartu bisa dibuka dari mana saja dengan mengeklik kode paketnya.']},
    {kat:'Paket & kontrak',menu:['paket','kontrak'],tanya:'Apa arti Waktu dan fisik di kartu paket?',jawab:'Perbandingan waktu kontrak yang sudah terpakai dengan fisik yang sudah selesai. Fisik bisa tertinggal dari waktu tetapi tetap sesuai rencana, karena rencana pekerjaan tidak selalu rata.',solusi:['Bila tertulis "tertinggal" tanpa keterangan sesuai rencana, periksa deviasinya.','Kalimatnya sudah memperhitungkan rencana kontrak.']},
    {kat:'Paket & kontrak',menu:['paket','kontrak'],tanya:'Bagaimana membaca bagian Kontrak di kartu paket?',jawab:'Kotak paling atas menjawab apakah pekerjaan akan selesai tepat waktu. Di bawahnya ada tiga jalur, yaitu waktu, fisik, dan keuangan. Garis akhirnya sama-sama 100%, jadi terlihat mana yang mendahului.',solusi:['Pilih Papan proyek, Tonggak, atau Tabel lama. Pilihannya diingat di perangkat Anda.','Untuk kontrak tahun jamak, persennya dihitung dari seluruh kontrak, bukan bagian tahun ini saja.','Tulisan "naik … sejak 26 Nov" adalah kemajuan sesudah paparan, bukan selisih data.']},
    {kat:'Paket & kontrak',menu:['paket','peringatan'],tanya:'Bagaimana membaca Grafik kejar PHO?',jawab:'Aspal yang menanjak adalah fisik yang sudah dicapai, truk adalah posisi hari ini, dan bendera emas adalah tanggal PHO. Garis emas menunjukkan laju yang diperlukan, garis titik-titik menunjukkan kapan selesai bila lajunya tetap.',solusi:['Tanggal perkiraannya sama dengan yang tertulis di Kartu Paket.','Kenaikan per minggu ada di gaya Konvensional, lewat tombol gaya di kanan atas grafik.']},
    {kat:'Paket & kontrak',menu:['paket','keuangan'],tanya:'Kenapa tangga SP2D punya kolom Awal atau kolom bergaris?',jawab:'Kolom Awal adalah uang yang cair sebelum tabel SPM di iEmon mulai mencatat, jadi rincian SP2D-nya tidak ada. Kolom bergaris sudah tercatat sebagai realisasi, tetapi belum ada di tabel SPM.',solusi:['Puncak tangga selalu sama dengan realisasi paket.','Bila ada kolom bergaris, periksa bagian Rekonsiliasi SP2D di kartu yang sama.']},
    {kat:'Paket & kontrak',menu:['paket','kontrak'],tanya:'Kenapa target fisik di kartu paket berbeda dengan paparan?',jawab:'Kartu memakai target penanganan jalan di iEmon. Angka paparan rakor berasal dari berkas kontrak yang disusun terpisah, jadi keduanya bisa berbeda.',solusi:['Bila berbeda, angka paparan ditulis kecil sebagai pembanding.','Pakai angka iEmon untuk laporan, dan minta PPK menyamakannya bila memang keliru.']},
    {kat:'Paket & kontrak',menu:['kontrak','kepatuhan'],sub:['kepatuhan/kritis'],tanya:'Apa itu SCM, dan kapan paket perlu rapat pembuktian?',jawab:'SCM (show cause meeting) adalah rapat pembuktian keterlambatan untuk kontrak yang kritis. Kontrak disebut kritis bila deviasinya lebih dari 10% saat rencana di bawah 70%, atau lebih dari 5% saat rencana 70% ke atas.',solusi:['Status SCM yang tercatat di KIBIMA ada di Kepatuhan, tab Paket kritis KIBIMA.','Siapkan rencana percepatan sebelum rapatnya.']},
    {kat:'Keuangan & DIPA',menu:['keuangan'],sub:['ikpa'],tanya:'Kenapa ada empat nilai IKPA dalam setahun?',jawab:'IKPA dinilai pada akhir tiap triwulan. Setiap nilai menghitung kinerja sejak Januari, jadi nilai triwulan 4 adalah nilai setahun penuh.',solusi:['Kartu triwulan yang belum terisi menampilkan perkiraan bertanda ≈.','SASANDO tidak pernah meminjam nilai dari tahun lain.']},
    {kat:'Keuangan & DIPA',menu:['keuangan'],sub:['ikpa'],tanya:'Apa beda nilai resmi dan nilai berjalan di IKPA?',jawab:'Nilai resmi disalin dari OMSPAN, aplikasi pemantauan Kementerian Keuangan. Nilai berjalan dihitung SASANDO sampai tanggal data terbaru, dan hanya dari indikator yang datanya tersedia.',solusi:['Lihat tulisan "dari … bobot". Makin kecil bobotnya, makin kasar perkiraannya.','Untuk laporan, pakai nilai resmi.']},
    {kat:'Keuangan & DIPA',menu:['keuangan'],sub:['ikpa'],tanya:'Indikator IKPA mana yang paling banyak mengurangi nilai kita?',jawab:'Buka Keuangan, tab IKPA, lalu lihat kotak "Paling banyak mengurangi". Hitungannya adalah nilai yang hilang dikalikan bobot indikatornya.',solusi:['Capaian output dan penyerapan bobotnya paling besar, jadi penurunan kecil pun terasa.','Tabel tujuh indikator memperlihatkan perubahannya tiap triwulan.']},
    {kat:'Keuangan & DIPA',menu:['keuangan','dipa'],sub:['ikpa'],tanya:'Bagaimana deviasi Halaman III dihitung tiap bulan?',jawab:'Realisasi tiap bulan dibandingkan dengan rencana penarikan di Halaman III DIPA, terpisah untuk belanja barang dan modal, lalu ditimbang menurut pagunya. Nilainya 100 bila rata-rata deviasi paling banyak 5%, selebihnya 100 dikurangi rata-rata deviasi.',solusi:['Rencana yang dipakai adalah revisi DIPA yang terbit sampai batas pemutakhiran triwulan itu.','Tiap bulan dihitung paling tinggi 100%, dan Desember tidak dinilai.']},
    {kat:'Keuangan & DIPA',menu:['keuangan','dipa'],sub:['ikpa'],tanya:'Berapa kali revisi DIPA supaya nilai indikatornya tetap penuh?',jawab:'Paling banyak dua kali per semester untuk revisi yang pagu satkernya tetap. Tiga kali atau lebih menurunkan nilai semester itu menjadi 50.',solusi:['Revisi yang menambah atau mengurangi pagu satker tidak dihitung.','Gabungkan beberapa pergeseran dalam satu revisi bila memungkinkan.']},
    {kat:'Keuangan & DIPA',menu:['keuangan'],sub:['ikpa'],tanya:'Kenapa nilai resmi IKPA bisa berbeda dari perkiraannya?',jawab:'Perkiraan belum memuat penyelesaian tagihan, UP dan TUP, serta capaian output, kecuali sudah ada nilai resminya di tahun itu. Kementerian Keuangan juga kadang menyesuaikan target atau memberi pengecualian.',solusi:['Selisih tiap indikator tertulis di bagian "Seberapa dekat perkiraan dengan nilai resmi".','Pakai perkiraan untuk membaca arah, bukan untuk laporan.']},
    {kat:'Keuangan & DIPA',menu:['dipa'],sub:['dipa/geser'],tanya:'Bagaimana membandingkan dua revisi DIPA?',jawab:'Buka DIPA & Revisi, tab Pergeseran, lalu pilih revisi Semula dan Menjadi. Anggaran yang naik berwarna hijau dan yang turun berwarna merah.',solusi:['Tombol "DIPA awal → terakhir" membandingkan perubahan sepanjang tahun.','Baris bisa dibuka sampai ke komponen dan akunnya.']},
    {kat:'Akun, tahun & pencarian',menu:['data','beranda'],tanya:'Kenapa data TA 2021 dan 2022 ditandai Arsip Final?',jawab:'Angka kedua tahun itu sudah dikunci saat tutup buku supaya laporannya tidak berubah lagi. Datanya tetap bisa dibuka dan dibandingkan.',solusi:['Bila ada yang keliru, sampaikan ke admin.','TA 2026 dan seterusnya tidak dikunci.']},
    {kat:'KIBIMA',menu:['kibima'],sub:['kibima/dok'],tanya:'Kenapa ada paket di KIBIMA yang tidak ada di daftar paket SASANDO?',jawab:'Paket itu sudah tercatat di KIBIMA, tetapi belum ada di DIPA tahun tersebut. Dokumennya ditulis terpisah dan tidak ikut dijumlahkan ke satker.',solusi:['Namanya tercantum di bawah tabel Celah dokumen.','Sesudah paketnya masuk DIPA dan iEmon, hitungannya bergabung sendiri.']},
    {kat:'Pengadaan (SIPBJ)',menu:['pengadaan','peringatan'],tanya:'Apa arti tanda PB1, PB2, PB3, dan PB4?',jawab:'PB1: paket belum terdaftar atau tercatat dobel di SIPBJ. PB2: personel inti atau peralatan utama belum lengkap. PB3: reviu dokumen persiapan belum selesai. PB4: paket sudah berkontrak tetapi pemenangnya belum diisi.',solusi:['PB2 dan PB4 mengurangi skor paket 3 poin.','PB1 dan PB3 hanya informasi.','Semuanya diperbaiki di SIPBJ.']},
    {kat:'Pengadaan (SIPBJ)',menu:['pengadaan'],tanya:'Apa beda jumlah baris dan jumlah paket di SIPBJ?',jawab:'Satu paket bisa tercatat lebih dari satu baris di SIPBJ, misalnya karena didaftarkan ulang. SASANDO menghitung paketnya, lalu menulis jumlah baris di sampingnya.',solusi:['Baris yang dobel sebaiknya dirapikan di SIPBJ.']},
    {kat:'Padat karya',menu:['padat','peringatan'],tanya:'Kenapa HOK harian tertulis 0, dan bagaimana memperbaikinya?',jawab:'SIPAKAR tidak menerima presensi pekerja pada hari kerja itu. SASANDO memeriksa tujuh hari terakhir dan tidak menghitung hari Minggu.',solusi:['Isi presensi hari yang kosong di SIPAKAR.','Bila memang tidak ada pekerjaan hari itu, tidak perlu diisi. Tanda ini tidak mengurangi skor.']},
    {kat:'Jalan, jembatan & bencana',menu:['kemantapan','strip'],tanya:'Berapa batas IRI untuk Baik, Sedang, Rusak ringan, dan Rusak berat?',jawab:'IRI adalah angka kekasaran permukaan jalan; makin kecil makin rata. Baik sampai 4, Sedang di atas 4 sampai 8, Rusak ringan di atas 8 sampai 12, dan Rusak berat di atas 12.',solusi:['Baik dan Sedang dihitung sebagai mantap.','Angkanya berasal dari survei, jadi berubah setelah survei berikutnya.']},
    {kat:'Jalan, jembatan & bencana',menu:['longsor'],tanya:'Kenapa lokasi longsoran di catatan berbeda dengan STA di peta?',jawab:'Nama lokasi berasal dari catatan survei, sedangkan posisi di peta memakai koordinatnya. Bila patok kilometer di lapangan berbeda dengan garis peta, angkanya bisa bergeser.',solusi:['Pakai koordinatnya untuk menuju lokasi.','PPK bisa memperbaiki titiknya bila koordinatnya yang keliru.']},
    {kat:'Jalan, jembatan & bencana',menu:['longsor'],tanya:'Apa arti "belum lengkap" di Titik longsoran?',jawab:'Titik itu belum punya status penanganan, panjang, atau koordinat. Yang kurang ditulis di baris titiknya.',solusi:['PPK melengkapinya lewat tombol Ubah di baris itu, atau tombol Lengkapi di atas daftar untuk mengisinya berurutan.','Panjang total hanya menjumlahkan titik yang panjangnya sudah diisi.']},
    {kat:'Jalan, jembatan & bencana',menu:['posko'],tanya:'Bagaimana mengisi titik lubang atau titik rawan langsung dari HP?',jawab:'Buka menu Posko di HP, lalu ketuk Input Cepat Titik. Koordinatnya diambil dari GPS HP di tempat Anda berdiri.',solusi:['Pilih jenis titiknya, isi keterangan, lalu simpan.','Lakukan di lokasi, karena koordinat mengikuti posisi HP.']},
    {kat:'SASANDO Lapangan',menu:['lapangan'],tanya:'Bagaimana memilih kegiatan sebelum memotret, dan bagaimana bila pekerjaannya tidak ada di daftar?',jawab:'Di layar kamera, ketuk Kegiatan lalu pilih pekerjaannya, atau tahan tombolnya, geser, lalu lepas. Pilihan itu tetap dipakai sampai diganti, dan tercetak di cap foto.',solusi:['Bila tidak ada, pilih Pekerjaan lainnya dan tulis sendiri, paling banyak 40 huruf.','Tiga isian terakhir dan pekerjaan dari paket di ruas itu tampil di sana sebagai pilihan cepat.','Kegiatan tidak wajib diisi.']},
    {kat:'SASANDO Lapangan',menu:['lapangan'],tanya:'Foto di jalan daerah (IJD) dicatat ke paket mana?',jawab:'Bila posisi Anda di jalur IJD, foto dicatat dengan nama ruas dan STA jalan daerah itu, lalu dikaitkan ke PPK yang menanganinya.',solusi:['Periksa nama ruas di layar sebelum memotret.','Bila jalan nasional dan IJD berdekatan, yang dipakai adalah jalan yang paling dekat.']},
    {kat:'SASANDO Lapangan',menu:['lapangan'],tanya:'Kenapa jepret otomatis tidak memotret?',jawab:'Jepret otomatis bekerja bila kameranya terbuka di mode Foto, GPS tidak merah, dan Anda berada di jalan nasional atau IJD. Foto pertama diambil saat melewati kelipatan jarak berikutnya, bukan saat tombolnya dinyalakan.',solusi:['Pastikan tombol intervalnya berwarna hijau.','Tunggu GPS hijau atau kuning, lalu mulai berjalan.','Cincin emas di tombol rana dan angka di bawahnya menunjukkan berapa meter lagi menuju foto berikutnya.']},
    {kat:'SASANDO Lapangan',menu:['lapangan'],tanya:'Bagaimana membatalkan atau menghapus foto yang baru diambil?',jawab:'Sesudah memotret, layar kamera tetap terbuka supaya Anda bisa langsung memotret lagi. Tombol Batal kirim dan Hapus tampil selama 10 detik untuk foto terakhir.',solusi:['Sesudah 10 detik, buka Antrean untuk menahan atau menghapusnya.','Ketuk kotak foto di pojok bawah untuk melihat foto terakhir.','Ingin pratinjau penuh seperti dulu? Nyalakan di Menu, Pengaturan dan bantuan.']},
    {kat:'SASANDO Lapangan',menu:['lapangan'],tanya:'Apa itu Kain hari ini, dan siapa yang bisa melihatnya?',jawab:'Tiap 100 meter jalan yang Anda foto hari itu menjadi satu kotak, warnanya mengikuti progres yang Anda pilih. Hanya Anda dan admin yang bisa melihatnya.',solusi:['Buka lewat Menu, Kain hari ini. Kain 7 hari terakhir tersimpan di HP.','Bagikan gambar mengirimnya sebagai PNG, misalnya ke grup WhatsApp.','Admin hanya melihat foto yang sudah terkirim.']},
    {kat:'SASANDO Lapangan',menu:['lapangan'],tanya:'Bagaimana mematikan bunyi rana dan gerakan di layar?',jawab:'Buka Menu, Pengaturan dan bantuan. Matikan Bunyi petikan saat memotret atau Bunyi saat GPS hijau, atau nyalakan Hemat gerak bila HP terasa lambat atau baterai cepat habis.',solusi:['Hemat gerak menyala sendiri bila HP memakai mode kurangi gerak.','Isi layar dan cap foto tidak berubah.']},
    {kat:'SASANDO Lapangan',menu:['lapangan'],tanya:'Bagaimana memilih zoom, kegiatan, atau progres dengan satu jempol?',jawab:'Tahan tombol yang bergaris kecil di kanannya, geser ke atas atau ke bawah, lalu lepas pada pilihannya. Untuk zoom, gambarnya ikut membesar selama digeser.',solusi:['Lepas di luar daftar berarti batal.','Ketuk biasa tetap membuka pilihan yang sama.','Di Jelajah, tahan tombol posisi untuk memperbesar peta dan tombol lapisan untuk Jalan atau Satelit.']},
    {kat:'SASANDO Lapangan',menu:['lapangan'],tanya:'Bagaimana mengecilkan tombol atau mengganti gayanya di Kamera dan Jelajah?',jawab:'Ketuk tiga titik, lalu Tampilan. Ada tiga ukuran dan empat gaya: Otomatis, Kaca gelap, Kaca bening, dan Hemat.',solusi:['Pilih Hemat bila gambar kamera tersendat.','Pilihannya tersimpan di akun dan juga ada di Menu, Pengaturan dan bantuan.']},
    {kat:'SASANDO Lapangan',menu:['lapangan'],tanya:'Di mana mengisi keterangan foto, memilih paket, dan membalik kamera?',jawab:'Di layar kamera, ketuk tiga titik di kanan atas. Di sana juga ada orientasi foto, arah peta, serta cap dan logo.',solusi:['Titik emas di tombol itu berarti masih ada keterangan, paket pilihan sendiri, atau kamera depan yang aktif.']},
    {kat:'SASANDO Lapangan',menu:['lapangan'],web:1,tanya:'Di mana admin melihat kain tiap pengawas?',jawab:'Di menu Kamera & Foto lapangan, kartu Kain pengawas. Pilih tanggalnya; tiap pengawas tampil dengan panjang jalan yang difoto, jumlah foto, dan ruasnya.',solusi:['Kartu ini hanya tampil untuk admin.','Foto yang masih di antrean HP belum terhitung.']},
    {kat:'SASANDO Lapangan',menu:['lapangan'],tanya:'Bagaimana merekam perjalanan dan mengirim jejaknya?',jawab:'Di Mode Jelajah, ketuk tiga titik, lalu Rekam. Jejak GPS, jembatan dan longsoran yang dilewati, serta foto yang diambil tersimpan di HP, juga saat Anda pindah ke layar kamera.',solusi:['Ketuk Selesai di panel atas bila sudah sampai.','Buka menu Perjalanan untuk membagikan ringkasannya atau mengunduh berkas GPX.','Biarkan aplikasi terbuka selama merekam.']},
    {kat:'SASANDO Lapangan',menu:['lapangan'],tanya:'Bagaimana membagikan lokasi STA lewat WhatsApp?',jawab:'Di Mode Jelajah, ketuk tiga titik, lalu Bagikan, lalu pilih WhatsApp. Pesannya berisi STA, nama ruas, dan tautan Google Maps.',solusi:['Tunggu GPS hijau dulu supaya titiknya tepat.']},
    {kat:'SASANDO Lapangan',menu:['lapangan'],tanya:'Bagaimana mengatur logo dan isi cap foto?',jawab:'Buka menu Cap foto dan logo, atau di layar kamera ketuk tiga titik lalu Cap dan logo. Letak dan ukuran kotak, baris yang tampil, serta logo bisa diatur, dan pratinjaunya langsung berubah.',solusi:['Logo PNG berlatar transparan hasilnya paling rapi.','Pengaturan tersimpan di akun, jadi ikut ke HP lain.']},
    {kat:'SASANDO Lapangan',menu:['lapangan'],tanya:'Ruang simpan HP hampir penuh karena antrean foto, apa yang harus dilakukan?',jawab:'Foto yang belum terkirim disimpan di HP. Kirim dulu semua antrean supaya ruangnya kosong lagi.',solusi:['Sambungkan WiFi, buka antrean, lalu ketuk Kirim semua sekarang.','Hapus dari antrean hanya foto yang memang tidak dipakai.','Salinan di galeri HP tidak ikut terhapus.']},
    {kat:'SASANDO Lapangan',menu:['lapangan'],tanya:'Kapan pita peringatan jembatan dan longsoran muncul di Jelajah?',jawab:'Saat jembatan atau titik longsoran ada di depan Anda dalam jarak 200 sampai 500 meter. Makin cepat Anda bergerak, makin jauh jaraknya.',solusi:['HP bergetar dan menyebutkannya dengan suara satu kali. Suaranya bisa dimatikan di Peta & Lapisan.','Titik yang sudah dilewati tidak ditampilkan lagi.']},
    {kat:'SASANDO Lapangan',menu:['lapangan','posko'],tanya:'Bagaimana mencatat lubang atau titik rawan dari Jelajah?',jawab:'Ketuk Catat titik, pilih Lubang, Titik rawan, atau Status longsoran, lalu Simpan. Koordinat, STA, ruas, dan PPK terisi sendiri, dan titiknya masuk ke menu Posko.',solusi:['Hanya untuk akun SASANDO admin, PPK, dan staf PPK. PPK mencatat di wilayahnya sendiri.','Tanpa sinyal titiknya tersimpan di HP dan terkirim sendiri saat ada sinyal.','Pilih Simpan, lalu ambil foto bila titiknya perlu gambar.']},
    {kat:'SASANDO Lapangan',menu:['lapangan'],tanya:'Apa arti garis merah di lapisan Belum terfoto 30 hari?',jawab:'Merah berarti kilometer itu belum punya foto dalam 30 hari terakhir, hijau berarti sudah. Angkanya sama dengan menu Kamera & Foto lapangan di SASANDO; jalur IJD dihitung terpisah.',solusi:['Nyalakan di Jelajah: Peta & Lapisan, Belum terfoto 30 hari.','Buka sekali saat ada sinyal supaya bisa dilihat tanpa sinyal.','Warna kondisi jalan disembunyikan selama lapisan ini menyala.']},
    {kat:'SASANDO Lapangan',menu:['lapangan'],tanya:'Bagaimana melaporkan hasil uji di HP?',jawab:'Buka Menu, Pengaturan dan bantuan, Laporkan hasil uji HP. Coba satu per satu, lalu pilih Lancar atau Kendala.',solusi:['Isian tersimpan di HP, jadi bisa dicicil sambil di jalan.','Yang belum dicoba biarkan kosong.','Laporan tidak memuat lokasi, foto, nama, atau email.']},
    {kat:'Paparan & unduhan',menu:['paparan'],tanya:'Bagaimana memilih slide sebelum mengunduh PowerPoint?',jawab:'Di Paparan pimpinan, hilangkan centang slide yang tidak diperlukan. Paket yang tampil di slide juga bisa dipilih.',solusi:['Pilih PPK dan tahunnya lebih dulu.','Slide yang datanya kosong sebaiknya tidak dicentang.']},
    {kat:'Paparan & unduhan',menu:['rekap','paket'],tanya:'Berkas CSV berantakan saat dibuka di Excel, bagaimana membukanya?',jawab:'Berkas dari SASANDO memakai titik koma sebagai pemisah kolom, sesuai pengaturan Indonesia. Bila semua isinya masuk satu kolom, pengaturan wilayah Excel Anda berbeda.',solusi:['Di Excel, buka Data, lalu Dari Teks/CSV.','Pilih berkasnya dan ganti pemisahnya menjadi Titik koma.']},
    {kat:'Akun, tahun & pencarian',menu:['dampak','tentang'],tanya:'Apa yang dicatat SASANDO dari pemakaian saya?',jawab:'Nama akun, waktu masuk, jenis perangkat, lama aktif, dan menu yang dibuka. Catatan ini dipakai untuk melihat apakah SASANDO bermanfaat.',solusi:['Halaman Dampak menampilkan jumlahnya tanpa nama orang.','Rincian per nama hanya bisa dibuka admin. Akun juri tidak dicatat.']},
    {kat:'Akun, tahun & pencarian',menu:['beranda','pasang'],tanya:'Menu apa saja yang masih bisa dibuka tanpa sinyal?',jawab:'Beranda, Paket, Peringatan, Rekap, kontrak yang hampir berakhir, dan KIBIMA, sesuai data terakhir yang tersimpan di perangkat itu.',solusi:['Buka SASANDO sekali saat masih ada sinyal untuk tiap tahun yang diperlukan.','Tanpa sinyal, pilih Masuk Mode Offline.','Kamera dan Jelajah punya data tersendiri yang diunduh di SASANDO Lapangan.']}
  ];

  var QA_FITUR=[
    {kat:'UTAMA',nama:'Beranda',menu:'beranda',ket:'Bilah peringatan satu baris, kipas sasando (keuangan, fisik, deviasi, sisa pagu), Kurva S, keadaan semua paket, alokasi pagu, peta, peringkat, jalan, jembatan, KIBIMA, padat karya, SIPBJ, dan foto. Tiap grafik punya beberapa bentuk yang bisa diganti di kanan atas kartunya, bisa dibuka sebagai tabel, dan bisa diunduh PNG.'},
    {kat:'UTAMA',nama:'Lihat sebagai (admin)',menu:'beranda',ket:'Admin melihat aplikasi seperti yang dilihat PPK, pimpinan, pengguna, atau juri, tanpa bisa menyimpan apa pun.'},
    {kat:'UTAMA',nama:'Paket & kartu paket',menu:'paket',ket:'Daftar semua paket tahun yang dipilih, dikelompokkan dari yang paling perlu dilihat. Kartu paket memuat kontrak, SP2D, foto, kondisi jalan, dan penyebab skornya.'},
    {kat:'UTAMA',nama:'Peringatan & tindak lanjut',menu:'peringatan',ket:'Temuan dari semua sumber, lengkap dengan paket penyebab, tindak lanjut, dan tenggatnya.'},
    {kat:'UTAMA',nama:'Peringkat PPK',menu:'peringkat',ket:'Skor lima PPK dari tujuh komponen, nilai tiap komponen, dan riwayatnya per minggu.'},
    {kat:'UTAMA',nama:'Rekap progres',menu:'rekap',ket:'Tabel seluruh paket yang bisa dicetak menjadi PDF atau diunduh sebagai CSV.'},
    {kat:'UTAMA',nama:'Paparan pimpinan',menu:'paparan',ket:'Menyusun slide PowerPoint atau PDF dari data yang sedang tampil.'},
    {kat:'UTAMA',nama:'Prognosis',menu:'prognosis',ket:'Perkiraan keuangan akhir tahun tiap paket, dasar hitungannya, dan simulasi percepatan.'},
    {kat:'PROGRES & KEUANGAN',nama:'Pembanding BPJN NTT',menu:'banding',ket:'Sandingan PJN II dengan satker lain di BPJN NTT.'},
    {kat:'PROGRES & KEUANGAN',nama:'Kurva S',menu:'kurva',ket:'Rencana dan realisasi per bulan untuk satker, PPK, dan lingkup pekerjaan.'},
    {kat:'PROGRES & KEUANGAN',nama:'Keuangan',menu:'keuangan',ket:'Kebutuhan serapan, daftar SP2D, selisih dengan iEmon, dan simulasi akhir tahun.'},
    {kat:'PROGRES & KEUANGAN',nama:'DIPA & Revisi',menu:'dipa',ket:'Perubahan pagu tiap revisi, blokir, rencana penarikan, dan riwayat paket sejak 2021.'},
    {kat:'PROGRES & KEUANGAN',nama:'Padat karya',menu:'padat',ket:'HOK, tenaga kerja, dan upah dari SIPAKAR, disandingkan dengan iEmon.'},
    {kat:'PROGRES & KEUANGAN',nama:'Kepatuhan, capaian & rapor',menu:'kepatuhan',ket:'Kelengkapan administrasi PPK, capaian dan rapor per RO, serta profil risiko.'},
    {kat:'PROGRES & KEUANGAN',nama:'Tren deviasi',menu:'tren',ket:'Deviasi fisik dan keuangan tiap PPK dari waktu ke waktu.'},
    {kat:'PROGRES & KEUANGAN',nama:'IKPA',menu:'ikpa',ket:'Nilai pelaksanaan anggaran dari Kementerian Keuangan: nilai resmi, perkiraan, dan perbandingan satker lain bila datanya ada.'},
    {kat:'PROGRES & KEUANGAN',nama:'Riwayat paket sejak 2021',menu:'riwayat',ket:'Pagu, serapan, dan penanganan tiap ruas dari tahun ke tahun.'},
    {kat:'PROGRES & KEUANGAN',nama:'Rencana tahun depan',menu:'rencana',ket:'Paket indikatif tahun berikutnya dari iEmon bagian Penganggaran.'},
    {kat:'KONTRAK & PENGADAAN',nama:'Kontrak & kalender',menu:'kontrak',ket:'Masa kontrak, agenda, daftar periksa PHO, dan pola pembayaran.'},
    {kat:'KONTRAK & PENGADAAN',nama:'Pengadaan (SIPBJ)',menu:'pengadaan',ket:'Tahap pengadaan tiap paket dan paket yang tertahan.'},
    {kat:'KONTRAK & PENGADAAN',nama:'KIBIMA',menu:'kibima',ket:'KPI, kelengkapan dokumen per paket, Index Prestasi, dan pratinjau dokumen.'},
    {kat:'KONTRAK & PENGADAAN',nama:'Dokumen KIBIMA',menu:'dokumen',ket:'Mencari dan membuka dokumen kontrak, juga dari HP.'},
    {kat:'JALAN & LAPANGAN',nama:'Kemantapan jalan',menu:'kemantapan',ket:'Kondisi IRI per ruas dan perubahan dari survei sebelumnya.'},
    {kat:'JALAN & LAPANGAN',nama:'Kondisi jembatan',menu:'jembatan',ket:'Nilai kondisi jembatan, jembatan bottleneck, dan tanggal pemeriksaannya.'},
    {kat:'JALAN & LAPANGAN',nama:'Titik longsoran',menu:'longsor',ket:'Titik longsoran, status, dan riwayat penanganannya.'},
    {kat:'JALAN & LAPANGAN',nama:'Posko & siaga bencana',menu:'posko',ket:'Posko, alat, titik rawan, lubang, dan status lalu lintas tiap masa siaga.'},
    {kat:'JALAN & LAPANGAN',nama:'Strip map',menu:'strip',ket:'Menyusuri kondisi, jembatan, longsoran, dan penanganan satu ruas per 100 m, atau membuka format resmi untuk dicetak.'},
    {kat:'JALAN & LAPANGAN',nama:'Peta',menu:'peta',ket:'Lima pilihan: jalan rusak, jembatan rusak, longsoran, paket, serta AMP dan quarry. Semua lapisan membuka peta lengkapnya. Latarnya bisa Ilustrasi atau OpenStreetMap.'},
    {kat:'JALAN & LAPANGAN',nama:'Kamera STA',menu:'lapangan',ket:'Foto dan video dengan nama ruas, STA, koordinat, dan progres tercetak di gambar.'},
    {kat:'JALAN & LAPANGAN',nama:'Mode Jelajah',menu:'lapangan',ket:'Peta lapangan yang mengikuti posisi Anda, juga saat tanpa sinyal. Bisa mencatat lubang dan titik rawan, menampilkan ruas yang belum terfoto, dan menyebut jembatan di depan.'},
    {kat:'JALAN & LAPANGAN',nama:'Foto lapangan',menu:'lapangan',ket:'Daftar foto dari lapangan beserta status pemeriksaannya.'},
    {kat:'BANTUAN & DATA',nama:'Pengingat WA',menu:'pengingat',ket:'Menyusun pesan WhatsApp untuk PPK, Korlap, atau Kasatker dari peringatan yang sedang aktif. Anda yang menekan Kirim.'},
    {kat:'BANTUAN & DATA',nama:'Pasang di HP',menu:'pasang',ket:'Memasang SASANDO seperti aplikasi biasa di HP atau laptop.'},
    {kat:'BANTUAN & DATA',nama:'Pemakaian & Dampak',menu:'dampak',ket:'Seberapa sering SASANDO dipakai dan peringatan yang ditindaklanjuti.'},
    {kat:'BANTUAN & DATA',nama:'Data',menu:'data',ket:'Skor kualitas data. PPK juga bisa mengoreksi titik miliknya di sini.'},
    {kat:'BANTUAN & DATA',nama:'Tentang SASANDO',menu:'tentang',ket:'Arti nama dan logo, sumber data, dan perubahan versi terbaru.'},
    {kat:'BANTUAN & DATA',nama:'Q&A',menu:'qa',ket:'Jawaban pertanyaan yang sering muncul dan formulir bertanya ke admin.'},
    /* v7.04 butir 47: 27 fitur yang belum tercantum. sub = tab di dalam menu, aksi = tombol di bilah atas */
    {kat:'UTAMA',nama:'Cari cepat (Ctrl+K)',menu:'beranda',aksi:'cari',ket:'Mencari paket, ruas, jembatan, menu, dan topik bantuan dari satu kotak.'},
    {kat:'UTAMA',nama:'Notifikasi',menu:'beranda',aksi:'lonceng',ket:'Ikon lonceng di atas menampilkan hal baru, misalnya data yang masuk dan revisi DIPA.'},
    {kat:'UTAMA',nama:'Mode tanpa sinyal',menu:'pasang',ket:'Beranda, Paket, Peringatan, Rekap, dan KIBIMA tetap bisa dibaca dari data terakhir di perangkat.'},
    {kat:'UTAMA',nama:'Unduh CSV dan gambar',menu:'rekap',ket:'Tabel bisa diunduh sebagai CSV, dan grafik Beranda sebagai gambar PNG.'},
    {kat:'PROGRES & KEUANGAN',nama:'IKPA per triwulan',menu:'ikpa',ket:'Empat nilai setahun, nilai yang sedang berjalan, dan perincian tujuh indikatornya.'},
    {kat:'PROGRES & KEUANGAN',nama:'Riwayat IKPA',menu:'ikpa',ket:'Grafik dan tabel nilai IKPA tiap triwulan dari tahun ke tahun.'},
    {kat:'PROGRES & KEUANGAN',nama:'Simulasi What-If',menu:'keuangan',ket:'Memperkirakan serapan akhir tahun bila tagihan paket yang dicentang cair.'},
    {kat:'PROGRES & KEUANGAN',nama:'Simulasi percepatan',menu:'prognosis',ket:'Memperkirakan fisik akhir tahun bila laju pekerjaan ditambah.'},
    {kat:'PROGRES & KEUANGAN',nama:'Siaga Tutup Buku',menu:'keuangan',ket:'Sisa pagu per PPK dan target serapan harian, tampil 1 Oktober sampai 15 Januari.'},
    {kat:'PROGRES & KEUANGAN',nama:'Banding dua revisi DIPA',menu:'dipa',sub:'dipa/geser',ket:'Anggaran yang naik dan turun di antara dua revisi, sampai ke komponen dan akun.'},
    {kat:'PROGRES & KEUANGAN',nama:'Rapor kinerja RO',menu:'kepatuhan',sub:'kepatuhan/ro',ket:'Fisik, keuangan, dan capaian output tiap RO, serta RO yang selisihnya besar.'},
    {kat:'PROGRES & KEUANGAN',nama:'Kelengkapan foto progres',menu:'kepatuhan',sub:'kepatuhan/patuh',ket:'Paket yang foto wajib 0 sampai 100% di iEmon belum lengkap.'},
    {kat:'KONTRAK & PENGADAAN',nama:'Index Prestasi KIBIMA',menu:'kibima',ket:'Nilai resmi satker di KIBIMA beserta tren dan indikatornya.'},
    {kat:'KONTRAK & PENGADAAN',nama:'Agenda kontrak',menu:'kontrak',ket:'Kontrak yang segera berakhir atau PHO, dengan tindak lanjut yang disarankan.'},
    {kat:'JALAN & LAPANGAN',nama:'Ruas rusak tanpa program',menu:'kemantapan',ket:'Segmen rusak yang tahun ini hanya mendapat pemeliharaan rutin.'},
    {kat:'JALAN & LAPANGAN',nama:'Foto di sekitar titik longsoran',menu:'longsor',ket:'Foto lapangan terdekat ditampilkan di tiap titik supaya statusnya mudah diisi.'},
    {kat:'JALAN & LAPANGAN',nama:'Input cepat titik posko',menu:'posko',ket:'Mengisi titik rawan, lubang, dan lalu lintas dari HP dengan koordinat GPS.'},
    {kat:'JALAN & LAPANGAN',nama:'Peta di Google Earth',menu:'peta',ket:'Mengunduh peta SASANDO sebagai KML atau KMZ.'},
    {kat:'JALAN & LAPANGAN',nama:'Peta kepadatan foto',menu:'lapangan',ket:'Tempat yang banyak dan sedikit fotonya, beserta status pemeriksaannya.'},
    {kat:'JALAN & LAPANGAN',nama:'Ruas belum terfoto',menu:'lapangan',ket:'Kilometer ruas nasional yang belum punya foto dalam 7, 30, atau 90 hari.'},
    {kat:'JALAN & LAPANGAN',nama:'Jepret otomatis per jarak',menu:'lapangan',ket:'Kamera memotret sendiri tiap 1 sampai 100 meter, di jalan nasional dan IJD.'},
    {kat:'JALAN & LAPANGAN',nama:'Video ber-STA',menu:'lapangan',ket:'Video dengan STA dan koordinat yang ikut tercetak.'},
    {kat:'JALAN & LAPANGAN',nama:'Rekam perjalanan',menu:'lapangan',ket:'Jejak GPS, titik yang dilewati, dan foto dalam satu ringkasan yang bisa dibagikan.'},
    {kat:'JALAN & LAPANGAN',nama:'Kain hari ini',menu:'lapangan',ket:'Tiap 100 meter jalan yang difoto pengawas menjadi satu kotak. Pengawas melihat miliknya sendiri di HP, admin melihat semuanya per tanggal.'},
    {kat:'JALAN & LAPANGAN',nama:'Pilihan kegiatan foto',menu:'lapangan',ket:'Jenis pekerjaan dipilih sekali di kamera, lalu dipakai untuk menyaring galeri.'},
    {kat:'BANTUAN & DATA',nama:'Draf WA Tutup tahun',menu:'pengingat',ket:'Pesan untuk tiap PPK berisi progres akhir Desember yang belum diisi dan data lapangan yang kosong.'},
    {kat:'BANTUAN & DATA',nama:'Tanya Admin',menu:'qa',aksi:'tanya',ket:'Mengirim pertanyaan dengan tangkapan layar dan membaca jawabannya.'},
    {kat:'BANTUAN & DATA',nama:'Tahun & Arsip, koreksi',menu:'data',ket:'Memilih TA utama, membagi paket ke PPK, dan memulihkan data dari tempat sampah.'}
  ];

  /* v6.79 butir 7: topik cara update & sumber data hanya dari server, hanya untuk admin (bukan pimpinan) */
  function _qaAdmin(){return !!(SES&&SES.peran==='admin');}
  function _qaMuatAdm(){
    if(!_qaAdmin()||QA_ADM||QA_ADM_MUAT)return;QA_ADM_MUAT=true;QA_ADM_ERR='';
    gsr('getQaAdmin',[CRED()],function(r){QA_ADM_MUAT=false;try{QA_ADM=JSON.parse(r||'{}').topik||[];}catch(e){QA_ADM_ERR='Jawaban server tidak terbaca.';sasCatch('qa.admin',e);}if(VIEW==='qa')_qaRender();},
      function(e){QA_ADM_MUAT=false;QA_ADM_ERR=pesanPolos(e);if(VIEW==='qa')_qaRender();});
  }
  /* isian yang mengikuti keadaan: {TA} tahun yang dibuka, {DEF} tahun utama, {BATAS} aturan email Lapangan */
  function _qaIsi(t){var b=lapBatas(),def=(SES&&SES.taDefault)||(M&&M.tahun)||'';
    return String(t).replace(/\{TA\}/g,(M&&M.tahun)||'').replace(/\{DEF\}/g,def).replace(/\{BATAS\}/g,b.grace?'Saat ini masa tenggang masih berlaku.':b.lewat?'Batasnya sudah lewat pada '+b.tgl+'.':'Batasnya '+b.tgl+'.');}
  function _qaBolehMenu(v){try{if(['kualitas','perbarui','taarsip','koreksi','pengingat'].indexOf(v)>=0)return x81DataBoleh(v);return typeof xlBolehV==='function'?xlBolehV(v):true;}catch(e){sasCatch('qa.menu',e);return true;}}
  function _qaNamaMenu(v){var n='';MENU.forEach(function(g){g[1].forEach(function(x){if(x[0]===v)n=x[2];});});return n||v;}
  /* v7.02 butir 49: pencarian tahan salah ketik dan mengenal padanan kata, memakai cara yang sama dengan pencarian dokumen (xhNorm, xhSkorKata) */
  var QA_SIN='telat=terlambat=lambat=molor|dipotong=potongan=turun=berkurang|minus=deviasi=tertinggal|hp=ponsel=handphone=telepon|wa=whatsapp|foto=gambar=kamera|sandi=password=kata sandi|sinyal=offline=internet|uang=keuangan=dana=anggaran|kontraktor=penyedia|longsor=longsoran|gagal=rusak=error=kosong|tahun=ta|kunci=terkunci=pin|bookmark=kirim|serah=pho|jelajah=peta=navigasi|dobel=ganda=kembar=duplikat|sama=ganda|simpan=tersimpan'.split('|').map(function(g){return g.split('=');}),QA_HENTI={kenapa:1,bagaimana:1,apa:1,itu:1,cara:1,yang:1,di:1,ke:1,dan:1,atau:1,saya:1,ada:1,bisa:1,untuk:1,dari:1,pada:1,ini:1,mana:1,arti:1,tidak:1,kok:1,gimana:1,knp:1};
  function _qaPadan(k){var o=[k];QA_SIN.forEach(function(g){if(g.some(function(x){return x===k||(k.length>4&&xhSkorKata(k,x)>=0.86);}))o=o.concat(g.filter(function(x){return o.indexOf(x)<0;}));});return o;}
  function _qaNilai(x,K){var a=xhNorm(_qaIsi(x.tanya)).split(' '),c=xhNorm(_qaIsi(x.jawab+' '+(x.solusi||[]).join(' ')+' '+x.kat)).split(' '),n=0,kena=0;
    K.forEach(function(P){var m=0;P.forEach(function(w,i){var b=i?0.8:1;a.forEach(function(t){m=Math.max(m,xhSkorKata(w,t)*b*1.5);});c.forEach(function(t){m=Math.max(m,xhSkorKata(w,t)*b);});});if(m>=0.62){kena++;n+=m;}});return kena===K.length?n+10:kena>=Math.max(1,Math.ceil(K.length*0.6))?n:0;}
  function _qaCari(T,q){var kata=xhNorm(q).split(' ').filter(function(k){return k&&!QA_HENTI[k];});if(!kata.length)kata=xhNorm(q).split(' ').filter(Boolean);if(!kata.length)return T;var K=kata.map(_qaPadan),L=T.map(function(x){return {x:x,n:_qaNilai(x,K)};}).filter(function(o){return o.n>0;}),penuh=L.some(function(o){return o.n>10;});
    return L.filter(function(o){return !penuh||o.n>10;}).sort(function(a,b){return b.n-a.n;}).slice(0,25).map(function(o){return o.x;});}
  /* topik yang menunya tidak boleh dibuka peran itu disembunyikan; topik WA hanya untuk yang bisa mengirim */
  function _qaBolehTopik(x){if(x.kat==='Pengingat WA'&&typeof pgBoleh==='function'&&!pgBoleh())return false;return (x.menu||[]).some(_qaBolehMenu);}
  function _qaTopik(){var p=(SES&&SES.peran)||'tamu',T=QA_TEMPLATE.filter(_qaBolehTopik),f=function(x){return x.untuk?(x.untuk.indexOf(p)>=0?0:3):x.kat==='Mulai memakai SASANDO'?1:2;};return T.map(function(x,i){return [f(x),i,x];}).sort(function(a,b){return a[0]-b[0]||a[1]-b[1];}).map(function(o){return o[2];});}
  /* satu daftar untuk tab umum dan tab admin; o = {T, kat, cari, idCari, attr, menu, sub, ph} */
  function _qaDaftarHtml(o){
    var kats=['Semua'],q=o.cari.trim();
    o.T.forEach(function(x){if(kats.indexOf(x.kat)<0)kats.push(x.kat);});
    var list=o.T.filter(function(x){
      if(o.menu&&(x.menu||[]).indexOf(o.menu)<0&&!(o.sub&&(x.sub||[]).indexOf(o.sub)>=0))return false;
      return o.kat==='Semua'||x.kat===o.kat;}),grup={},pas=[];
    if(q)list=_qaCari(o.menu?o.T:list,q);
    else if(o.menu){pas=o.sub?list.filter(function(x){return (x.sub||[]).indexOf(o.sub)>=0;}):[];list=pas.concat(list.filter(function(x){return pas.indexOf(x)<0&&!x.sub&&x.menu[0]===o.menu;}),list.filter(function(x){return pas.indexOf(x)<0&&(x.sub||x.menu[0]!==o.menu);}));}   /* sub menu yang sedang dibuka lebih dulu, lalu topik utama menunya */
    var judul=q?'Hasil pencarian':'',sj=o.sub&&pas.length?'Tentang '+(QA_SUB[o.sub]||'halaman ini'):'';list.forEach(function(x){var g=judul||(sj&&pas.indexOf(x)>=0?sj:o.menu?(sj?'Topik lain di menu ini':'Topik di menu ini'):x.kat);(grup[g]||(grup[g]=[])).push(x);});
    var h='<div class="card" style="margin-top:10px"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">'+
      '<input id="'+o.idCari+'" name="'+o.idCari+'" type="search" class="q" value="'+esc(o.cari)+'" placeholder="'+esc(o.ph)+'" aria-label="Cari topik" style="flex:1;min-width:200px;margin:0">'+
      (o.tanya?'<button type="button" class="btn sm o" id="qaKeFb">Tanya Admin ›</button>':'')+'</div>'+
      (o.menu?'<div style="margin-top:8px"><span class="chip c-blue">Bantuan menu '+esc(_qaNamaMenu(o.menu))+(o.sub&&QA_SUB[o.sub]?' › '+esc(QA_SUB[o.sub]):'')+'</span> <a class="lnk" id="qaSemuaMenu" style="cursor:pointer">Tampilkan semua topik</a></div>':
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">'+kats.map(function(k){return '<button type="button" class="btn sm '+(o.kat===k?'':'o')+'" '+o.attr+'="'+esc(k)+'">'+esc(k)+'</button>';}).join('')+'</div>')+'</div>';
    if(!list.length)return h+'<div class="card" style="margin-top:10px"><div class="msg inf">Tidak ada topik yang cocok'+(o.cari?' dengan <b>'+esc(o.cari)+'</b>':'')+'. Coba kata lain'+(o.tanya?', atau kirim pertanyaan lewat Tanya Admin':'')+'.</div></div>';
    var ke=0;
    return h+Object.keys(grup).map(function(k){return '<div class="card" style="margin-top:10px"><h3 style="margin:0 0 8px">'+esc(k)+' <span class="note" style="font-weight:normal">'+grup[k].length+' topik</span></h3>'+
      grup[k].map(function(x){ke++;var mb=(x.menu||[]).filter(_qaBolehMenu)[0],s0=(x.sub||[])[0]||'';return '<details class="qaT"'+(list.length<=3||(q&&ke<=2)||pas.indexOf(x)>=0&&pas.length<=2?' open':'')+'><summary>'+esc(_qaIsi(x.tanya))+'</summary><div class="qaJ"><p>'+esc(_qaIsi(x.jawab))+'</p><ul>'+x.solusi.map(function(s){return '<li>'+esc(_qaIsi(s))+'</li>';}).join('')+'</ul>'+(mb&&mb!=='qa'?'<button type="button" class="btn sm o" style="margin-top:8px" onclick="qaKe(\''+mb+'\',\''+s0+'\')">Buka '+esc(QA_SUB[s0]||_qaNamaMenu(mb))+'</button>':'')+'</div></details>';}).join('')+'</div>';}).join('');
  }

  function _qaMuatFb(force){
    if(QA_FB_LOAD)return;
    if(QA_FB&&!force)return;
    QA_FB_LOAD=true;QA_FB_ERR='';
    if(VIEW==='qa'&&QA_TAB==='feedback')_qaRender();
    if(typeof gsr==='function'){
      gsr('getQaFeedback',[CRED()],function(res){
        QA_FB_LOAD=false;
        try{var o=JSON.parse(res||'{}');QA_FB=o.daftar||[];}catch(e){QA_FB=[];}
        if(VIEW==='qa'&&QA_TAB==='feedback')_qaRender();
      },function(e){
        QA_FB_LOAD=false;QA_FB=[];QA_FB_ERR=(pesanPolos(e)||'Gagal memuat data feedback.');
        if(VIEW==='qa'&&QA_TAB==='feedback')_qaRender();
      });
    }else{
      QA_FB_LOAD=false;QA_FB=[];QA_FB_ERR='Hanya tersedia di aplikasi web Apps Script.';
      if(VIEW==='qa'&&QA_TAB==='feedback')_qaRender();
    }
  }

  /* v6.60 butir 3: tab "📲 Pasang di HP" – langkah per perangkat (dikenali dari userAgent); perangkat lain dilipat */
  var QA_PS_SEMUA=false;
  function _qaPerangkat(){var u=navigator.userAgent||'',tp=(navigator.maxTouchPoints||0)>1;
    if(/iPhone|iPad|iPod/i.test(u)||(/Macintosh/i.test(u)&&tp))return 'ios';
    if(/SamsungBrowser/i.test(u))return 'samsung';
    if(/Android/i.test(u))return 'android';
    return 'desktop';}
  var QA_PS_LANGKAH={
    ios:{judul:'iPhone / iPad (Safari)',ikon:'',lgk:['Buka <b>sasando-pu.github.io</b> di <b>Safari</b> (bukan dari dalam WhatsApp/Instagram).','Ketuk tombol <b>Bagikan</b> (kotak dengan panah ke atas) di bilah bawah.','Gulir, ketuk <b>Tambah ke Layar Utama</b>.','Ketuk <b>Tambah</b> di pojok kanan atas.','Buka SASANDO dari ikon di layar utama; saat diminta, pilih <b>Izinkan</b> untuk Lokasi dan Kamera (Pengaturan › Safari bila terlanjur menolak).']},
    android:{judul:'Android (Chrome)',lgk:['Buka <b>sasando-pu.github.io</b> di <b>Chrome</b>.','Ketuk menu <b>⋮</b> di pojok kanan atas.','Ketuk <b>Instal aplikasi</b> (atau <b>Tambahkan ke layar utama</b>).','Ketuk <b>Instal</b>, lalu buka dari ikon SASANDO.','Izinkan <b>Lokasi</b> dan <b>Kamera</b> saat diminta; pilih lokasi <b>presisi</b> agar STA akurat.']},
    samsung:{judul:'Samsung Internet (Galaxy / Samsung A-series)',lgk:['Buka <b>sasando-pu.github.io</b> di <b>Samsung Internet</b>.','Ketuk menu <b>≡</b> di bilah bawah, lalu <b>Tambahkan halaman ke</b>.','Pilih <b>Layar utama</b> (atau ketuk ikon <b>Instal</b> di bilah alamat bila muncul).','Ketuk <b>Tambah</b>, lalu buka dari ikon SASANDO.','Izinkan <b>Lokasi</b> dan <b>Kamera</b>; matikan penghemat daya bila GPS tersendat.']},
    desktop:{judul:'Komputer (Chrome / Edge)',lgk:['Buka <b>sasando-pu.github.io</b> di Chrome atau Edge.','Klik ikon <b>Instal</b> (layar dengan panah) di ujung kanan bilah alamat, atau menu <b>⋮ › Transmisikan, simpan, dan bagikan › Instal halaman sebagai aplikasi</b>.','Klik <b>Instal</b>; SASANDO terbuka di jendela sendiri.']}};
  function _qaPasangHtml(){var dv=_qaPerangkat(),terpasang=typeof xlTerpasang==='function'&&xlTerpasang(),nm={ios:'iPhone/iPad',android:'Android',samsung:'Samsung Internet',desktop:'komputer'};
    var blok=function(k,buka){var d=QA_PS_LANGKAH[k];return '<details class="card" style="margin-top:8px"'+(buka?' open':'')+'><summary style="cursor:pointer;font-weight:700">'+(k===dv?'✅ ':'')+esc(d.judul)+(k===dv?' <span class="note" style="font-style:normal">(perangkat Anda)</span>':'')+'</summary><ol style="margin:8px 0 0 18px;line-height:1.55">'+d.lgk.map(function(x){return '<li>'+x+'</li>';}).join('')+'</ol></details>';};
    var h='<div class="card" style="margin-top:10px"><h3 style="margin:0">📲 Pasang SASANDO di HP</h3><div class="note" style="margin-top:4px">Perangkat terdeteksi: <b>'+esc(nm[dv])+'</b>. '+(terpasang?'<span class="chip c-ok">sudah terpasang sebagai aplikasi</span>':'SASANDO belum dibuka sebagai aplikasi terpasang.')+'</div>'+
      '<div class="note" style="margin-top:6px">Pasang dari alamat <b>sasando-pu.github.io</b> (bukan alamat Apps Script) agar bisa dipakai offline dan masuk otomatis. Untuk tim lapangan, pasang juga <b>SASANDO Lapangan</b>: <a href="https://sasando-pu.github.io/lapangan.html" target="_blank" rel="noopener">sasando-pu.github.io/lapangan.html</a>.</div>'+
      '<div style="margin-top:8px"><a class="btn sm acc" href="https://sasando-pu.github.io/" target="_blank" rel="noopener">Buka peluncur SASANDO ↗</a></div></div>';
    h+=blok(dv,true);
    if(QA_PS_SEMUA)['ios','android','samsung','desktop'].forEach(function(k){if(k!==dv)h+=blok(k,false);});
    else h+='<div style="margin-top:8px"><a class="btn sm o" id="qaPsSemua">Tampilkan langkah perangkat lain</a></div>';
    h+='<div class="card" style="margin-top:8px"><b>Tombol Instal tidak muncul?</b><ul style="margin:6px 0 0 18px;line-height:1.55"><li>Buka lewat browser bawaan (Safari / Chrome / Samsung Internet), bukan browser di dalam WhatsApp, Instagram, atau email.</li><li>Pastikan alamatnya sasando-pu.github.io, lalu muat ulang halaman sekali.</li><li>Sudah terpasang tetapi data lama? Buka Tentang › Diagnostik › Bangun ulang data, atau hapus ikon lalu pasang lagi.</li></ul></div>';
    return h;}
  function _qaRender(){
    var m=el('main');if(!m)return;
    var isAdm=!!(SES&&SES.peran==='admin')||(typeof bolehTerimaRekon==='function'&&bolehTerimaRekon());
    var isJuri=typeof xeJuri==='function'&&xeJuri();
    var h='';   /* v7.05 butir 22: sub menu di kepala halaman (qaSubMenu) */

    if(QA_TAB==='admin'&&!_qaAdmin())QA_TAB='solusi';
    if(QA_TAB==='solusi'){
      h+=_qaDaftarHtml({T:_qaTopik(),kat:QA_KAT,cari:QA_CARI,idCari:'qaCari',attr:'data-qakat',menu:QA_MENU,sub:QA_SUBK,tanya:1,ph:'Cari topik, misalnya skor, kritis, blokir, HOK, foto ditolak'});
    }else if(QA_TAB==='admin'){
      if(QA_ADM)h+='<div class="msg inf" style="margin-top:10px">Bagian ini hanya terlihat oleh akun admin.</div>'+_qaDaftarHtml({T:QA_ADM,kat:QA_AKAT,cari:QA_ACARI,idCari:'qaACari',attr:'data-qaakat',menu:'',ph:'Cari topik admin, misalnya SAKTI, Plot PPK, versi'});
      else if(QA_ADM_ERR)h+='<div class="card" style="margin-top:10px"><div class="msg err">Topik admin belum bisa dimuat: '+esc(QA_ADM_ERR)+'</div><button type="button" class="btn sm o" id="qaAdmLagi" style="margin-top:8px">Coba lagi</button></div>';
      else{h+='<div class="card" style="margin-top:10px"><div class="load"><div class="spin"></div>Memuat topik admin…</div></div>';setTimeout(_qaMuatAdm,0);}
    }else if(QA_TAB==='istilah'){
      h+='<div class="card" style="margin-top:10px"><input id="qaIst" type="search" class="q" value="'+esc(QA_ISTC)+'" placeholder="Cari istilah, misalnya RPD, PHO, Kritis" aria-label="Cari istilah" style="width:100%;box-sizing:border-box;margin:0"><div id="qaIstL">'+istilahHtml(QA_ISTC)+'</div></div>';
    }else if(QA_TAB==='pasang'){
      h+=_qaPasangHtml();
    }else if(QA_TAB==='fitur'){
      var fkats=['Semua'];
      QA_FITUR.forEach(function(x){if(fkats.indexOf(x.kat)<0)fkats.push(x.kat);});
      var fq=QA_FCARI.toLowerCase().trim();
      var flist=QA_FITUR.filter(function(x){
        if(!_qaBolehMenu(x.menu))return false;
        if(QA_FKAT!=='Semua'&&x.kat!==QA_FKAT)return false;
        if(fq&&(x.nama+' '+x.ket+' '+x.kat).toLowerCase().indexOf(fq)<0)return false;
        return true;
      });
      var fgrup={};
      flist.forEach(function(x){(fgrup[x.kat]||(fgrup[x.kat]=[])).push(x);});
      h+='<div class="card" style="margin-top:10px">'+
        '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">'+
          '<input id="qaFitCari" name="qaFitCari" type="search" value="'+esc(QA_FCARI)+'" placeholder="🔍 Cari fitur SASANDO (mis. SP2D, KIBIMA, Kamera, Strip map, Offline)…" style="flex:1;min-width:220px;padding:7px 10px;border:1px solid #CBD5E1;border-radius:8px;font-size:13px">'+
        '</div>'+
        '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">'+
          fkats.map(function(k){return '<button type="button" class="btn sm '+(QA_FKAT===k?'':'o')+'" data-qafkat="'+esc(k)+'">'+esc(k)+'</button>';}).join('')+
        '</div></div>';
      if(!flist.length){
        h+='<div class="card" style="margin-top:10px"><div class="msg inf">Tidak ada fitur yang cocok dengan pencarian <b>'+esc(QA_FCARI)+'</b>.</div></div>';
      }else{
        Object.keys(fgrup).forEach(function(k){
          h+='<div class="card" style="margin-top:10px"><h3 style="margin:0 0 8px;color:#14274A">✨ '+esc(k)+' <span class="note" style="font-weight:normal">('+fgrup[k].length+' fitur)</span></h3>'+
            '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:9px">'+
            fgrup[k].map(function(f){
              return '<div style="border:1px solid #E2E8F0;border-radius:9px;padding:10px 12px;background:#F8FAFC;display:flex;flex-direction:column;justify-content:space-between;gap:8px">'+
                '<div><div style="font-weight:700;color:#14274A;font-size:13.5px">'+esc(f.nama)+'</div>'+
                '<div style="font-size:12.5px;color:#475569;margin-top:4px;line-height:1.5">'+esc(f.ket)+'</div></div>'+
                '<div><button type="button" class="btn sm o" onclick="'+(f.aksi?'qaAksi(\''+f.aksi+'\')':f.sub?'qaKe(\''+esc(f.menu)+'\',\''+esc(f.sub)+'\')':'go(\''+esc(f.menu)+'\')')+'">'+(f.aksi==='cari'?'Buka pencarian':f.aksi==='lonceng'?'Buka notifikasi':f.aksi==='tanya'?'Tulis pertanyaan':'Buka menu')+' ›</button></div>'+
              '</div>';
            }).join('')+'</div></div>';
        });
      }
    }else{
      /* Tab 3: Feedback & Tanya Admin */
      h+='<div class="card" style="margin-top:10px"><h3 style="margin:0 0 6px">💬 Kirim Pertanyaan / Feedback ke Admin</h3>'+
        '<div class="note" style="margin-bottom:10px">Jika kendala atau pertanyaan Anda belum ada di tab <b>Tanya jawab</b>, silakan kirim melalui formulir ini. Pesan tersimpan otomatis di sheet <code>QA_FEEDBACK</code> dan akan ditindaklanjuti oleh Admin.</div>'+
        (isJuri?'<div class="msg inf">Mode juri hanya dapat membaca pertanyaan &amp; jawaban publik.</div>':
        '<form id="qaFbForm" style="display:grid;gap:8px">'+
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px">'+
            '<label style="font-size:12.5px;font-weight:600;color:#334155">Jenis Masukan<select id="qaFbJenis" name="qaFbJenis" style="width:100%;margin-top:3px;padding:7px;border:1px solid #CBD5E1;border-radius:7px"><option value="pertanyaan">❓ Pertanyaan ke Admin</option><option value="kendala">🛠 Lapor Kendala / Bug</option><option value="saran">💡 Saran &amp; Feedback Fitur</option></select></label>'+
            '<label style="font-size:12.5px;font-weight:600;color:#334155">Kategori<select id="qaFbKat" name="qaFbKat" style="width:100%;margin-top:3px;padding:7px;border:1px solid #CBD5E1;border-radius:7px">'+
              QA_TEMPLATE.map(function(x){return x.kat;}).filter(function(k,i,A){return A.indexOf(k)===i;}).concat(['Lainnya']).map(function(k){return '<option value="'+esc(k)+'">'+esc(k)+'</option>';}).join('')+
            '</select></label>'+
          '</div>'+
          '<label style="font-size:12.5px;font-weight:600;color:#334155">Judul / Ringkasan Masalah<input id="qaFbJudul" name="qaFbJudul" type="text" maxlength="140" required placeholder="Contoh: Tombol ekspor CSV tidak merespons di HP Android" style="width:100%;margin-top:3px;padding:7px 10px;border:1px solid #CBD5E1;border-radius:7px"></label>'+
          '<label style="font-size:12.5px;font-weight:600;color:#334155">Uraian Detail / Pertanyaan<textarea id="qaFbPesan" name="qaFbPesan" rows="3" maxlength="1500" required placeholder="Jelaskan kronologi, menu yang dibuka, atau saran yang diharapkan…" style="width:100%;margin-top:3px;padding:7px 10px;border:1px solid #CBD5E1;border-radius:7px;font-family:inherit"></textarea></label>'+
          '<div><label style="font-size:12.5px;font-weight:600;color:#334155">Lampiran foto / tangkapan layar (opsional, maks. '+QA_LAMP_MAKS+')</label>'+
            '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:4px"><button type="button" class="btn sm o" id="qaFbPilih">📎 Pilih foto</button><input id="qaFbFoto" name="qaFbFoto" type="file" accept="image/*" multiple style="display:none"><span class="note">Foto dikecilkan otomatis. Hanya Anda dan Admin yang dapat melihatnya – membantu Admin menemukan penyebab bug lebih cepat.</span></div>'+
            '<div id="qaFbPrev" style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px">'+_qaPrevHtml()+'</div></div>'+
          '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">'+
            '<button type="submit" class="btn acc" id="qaFbKirim">📤 Kirim ke Admin</button>'+
            '<span class="note">Otomatis melampirkan konteks TA '+esc(String((M&&M.tahun)||''))+' · v'+esc((typeof VERSI_WEB!=='undefined'&&VERSI_WEB)||'6.55')+'</span>'+
          '</div></form>')+'</div>';

      h+='<div class="card" style="margin-top:10px">'+
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">'+
          '<h3 style="margin:0">📬 Riwayat Pertanyaan &amp; Jawaban Admin</h3>'+
          '<div style="display:flex;gap:5px;flex-wrap:wrap">'+
            ['semua','menunggu','dijawab','selesai'].map(function(st){
              return '<button type="button" class="btn sm '+(QA_FB_ST===st?'':'o')+'" data-qast="'+st+'">'+({semua:'Semua',menunggu:'⏳ Menunggu',dijawab:'✓ Dijawab',selesai:'✔ Selesai'})[st]+'</button>';
            }).join('')+
            '<button type="button" class="btn sm o" id="qaFbSegar">⟳ Segarkan</button>'+
          '</div></div>';
      if(QA_FB_LOAD){
        h+='<div class="load"><div class="spin"></div>Memuat daftar pertanyaan &amp; feedback…</div>';
      }else if(QA_FB_ERR){
        h+='<div class="msg err">'+esc(QA_FB_ERR)+'</div>';
      }else{
        var fl=(QA_FB||[]).filter(function(r){return QA_FB_ST==='semua'||r.st===QA_FB_ST;});
        if(!fl.length){
          h+='<div class="msg inf">Belum ada pertanyaan atau feedback pada filter ini.</div>';
        }else{
          h+=fl.map(function(r){
            var stBg=r.st==='selesai'?'#DCFCE7':r.st==='dijawab'?'#DBEAFE':'#FEF3C7';
            var stCol=r.st==='selesai'?'#15803D':r.st==='dijawab'?'#1D4ED8':'#B45309';
            var jLbl=r.jenis==='kendala'?'🛠 Kendala':r.jenis==='saran'?'💡 Saran':'❓ Pertanyaan';
            return '<div style="border:1px solid #E2E8F0;border-radius:9px;padding:10px 12px;margin-bottom:8px;background:#FAFCFF">'+
              '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap">'+
                '<div><span class="tag" style="background:#EEF2FF;color:#3730A3">'+jLbl+'</span> <span class="tag" style="background:#F1F5F9;color:#475569">'+esc(r.kat)+'</span> <b style="color:#14274A">'+esc(r.judul)+'</b></div>'+
                '<span class="tag" style="background:'+stBg+';color:'+stCol+'">'+esc(r.st.toUpperCase())+(r.pub?' · PUBLIK':'')+'</span>'+
              '</div>'+
              '<div style="font-size:13px;color:#334155;margin-top:6px;white-space:pre-wrap;line-height:1.5">'+esc(r.pesan)+'</div>'+
              '<div class="note" style="margin-top:5px">'+esc((r.oleh||'Pengguna')+(r.peran?' ('+r.peran+(r.ppk?' · '+r.ppk:'')+')':'')+' · '+String(r.t||'').replace('T',' ')+(r.ta?' · TA '+r.ta:''))+(r.sumber==='lapangan'?' <span class="tag" style="background:#ECFDF5;color:#047857">📱 Lapangan</span>':'')+'</div>'+
              (r.konteks?'<div class="note" style="margin-top:3px">ℹ Konteks: '+esc(r.konteks)+'</div>':'')+
              ((r.lamp&&r.lamp.length)?'<div style="margin-top:6px"><button type="button" class="btn sm o" data-qalamp="'+esc(r.id)+'" data-qano="'+esc(r.lamp.join(','))+'">📎 Lihat '+r.lamp.length+' lampiran</button><div id="qaLp_'+esc(r.id)+'" style="margin-top:6px"></div></div>':'')+
              ((r.mine&&(!r.lamp||r.lamp.length<QA_LAMP_MAKS))?'<div style="margin-top:6px"><button type="button" class="btn sm o" data-qatambah="'+esc(r.id)+'" data-qajml="'+((r.lamp||[]).length)+'">➕ Tambah foto</button></div>':'')+
              (r.jawab?'<div style="margin-top:8px;padding:8px 10px;border-left:3px solid #16A34A;background:#F0FDF4;border-radius:6px;font-size:13px"><b style="color:#15803D">Jawaban Admin'+(r.olehJ?' ('+esc(r.olehJ)+')':'')+':</b><div style="margin-top:3px;white-space:pre-wrap">'+esc(r.jawab)+'</div></div>':'')+
              (isAdm?'<details style="margin-top:8px"><summary style="cursor:pointer;font-size:12.5px;color:#1D4ED8;font-weight:600">✏️ Balas / Ubah Status (Admin)</summary>'+
                '<div style="margin-top:6px;display:grid;gap:6px;background:#fff;padding:8px;border:1px solid #CBD5E1;border-radius:7px">'+
                  '<textarea id="qaJwb_'+esc(r.id)+'" name="qaJwb_'+esc(r.id)+'" rows="2" placeholder="Tulis jawaban atau tindak lanjut admin…" style="width:100%;padding:6px 8px;border:1px solid #CBD5E1;border-radius:6px;font-family:inherit;font-size:12.5px">'+esc(r.jawab||'')+'</textarea>'+
                  '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">'+
                    '<select id="qaSt_'+esc(r.id)+'" name="qaSt_'+esc(r.id)+'" style="padding:5px 8px;border:1px solid #CBD5E1;border-radius:6px;font-size:12.5px">'+
                      ['menunggu','dijawab','selesai'].map(function(s){return '<option value="'+s+'"'+(r.st===s?' selected':'')+'>'+s+'</option>';}).join('')+
                    '</select>'+
                    '<label style="font-size:12.5px;display:inline-flex;align-items:center;gap:4px"><input type="checkbox" id="qaPub_'+esc(r.id)+'" name="qaPub_'+esc(r.id)+'"'+(r.pub?' checked':'')+'> Tampilkan ke publik</label>'+
                    '<button type="button" class="btn sm acc" data-qasave="'+esc(r.id)+'">💾 Simpan Balasan</button>'+
                  '</div></div></details>':'')+
            '</div>';
          }).join('');
        }
      }
      h+='</div>';
    }

    m.innerHTML=h;

    /* Event bindings */
    m.querySelectorAll('[data-qakat]').forEach(function(b){
      b.onclick=function(){QA_KAT=b.getAttribute('data-qakat');_qaRender();};
    });
    m.querySelectorAll('[data-qafkat]').forEach(function(b){
      b.onclick=function(){QA_FKAT=b.getAttribute('data-qafkat');_qaRender();};
    });
    m.querySelectorAll('[data-qast]').forEach(function(b){
      b.onclick=function(){QA_FB_ST=b.getAttribute('data-qast');_qaRender();};
    });
    m.querySelectorAll('[data-qaakat]').forEach(function(b){b.onclick=function(){QA_AKAT=b.getAttribute('data-qaakat');_qaRender();};});
    var _ketik=function(id,simpan){if(el(id))el(id).oninput=function(){var p=this.selectionStart;simpan(this.value);_qaRender();var n=el(id);if(n){n.focus();try{n.setSelectionRange(p,p);}catch(e){sasCatch('qa.ketik',e);}}};};
    _ketik('qaCari',function(v){QA_CARI=v;});_ketik('qaACari',function(v){QA_ACARI=v;});
    if(el('qaSemuaMenu'))el('qaSemuaMenu').onclick=function(){QA_MENU='';QA_KAT='Semua';_qaRender();};
    if(el('qaAdmLagi'))el('qaAdmLagi').onclick=function(){QA_ADM_ERR='';_qaRender();};
    if(el('qaFitCari'))el('qaFitCari').oninput=function(){QA_FCARI=this.value;_qaRender();var inp=el('qaFitCari');if(inp){inp.focus();inp.setSelectionRange(inp.value.length,inp.value.length);}};
    if(el('qaPsSemua'))el('qaPsSemua').onclick=function(){QA_PS_SEMUA=true;_qaRender();};
    if(el('qaKeFb'))el('qaKeFb').onclick=function(){QA_TAB='feedback';_qaMuatFb(false);_qaRender();};
    if(el('qaFbSegar'))el('qaFbSegar').onclick=function(){_qaMuatFb(true);};
    if(el('qaFbPilih'))el('qaFbPilih').onclick=function(){el('qaFbFoto').click();};
    if(el('qaFbFoto'))el('qaFbFoto').onchange=function(){
      var inp=this;_qaTambahFoto(inp.files,QA_FILES.length,function(arr){QA_FILES=QA_FILES.concat(arr);inp.value='';var pv=el('qaFbPrev');if(pv){pv.innerHTML=_qaPrevHtml();_qaIkatHapusFoto();}});
    };
    function _qaIkatHapusFoto(){m.querySelectorAll('[data-qafhapus]').forEach(function(b){b.onclick=function(){QA_FILES.splice(+b.getAttribute('data-qafhapus'),1);var pv=el('qaFbPrev');if(pv){pv.innerHTML=_qaPrevHtml();_qaIkatHapusFoto();}};});}
    _qaIkatHapusFoto();
    m.querySelectorAll('[data-qalamp]').forEach(function(b){b.onclick=function(){var id=b.getAttribute('data-qalamp');_qaMuatLampiran(id,b.getAttribute('data-qano').split(',').map(Number),'qaLp_'+id);};});
    m.querySelectorAll('[data-qatambah]').forEach(function(b){b.onclick=function(){
      var id=b.getAttribute('data-qatambah'),ada=+b.getAttribute('data-qajml')||0,inp=document.createElement('input');
      inp.type='file';inp.accept='image/*';inp.multiple=true;
      inp.onchange=function(){_qaTambahFoto(inp.files,ada,function(arr){
        if(!arr.length)return;b.disabled=true;
        /* nomor lampiran dibiarkan server menetapkan (n kosong) agar tidak menimpa yang ada */
        var i=0;(function nx(){if(i>=arr.length){toast('✓ Foto ditambahkan.',2500);QA_FB=null;_qaMuatFb(true);return;}b.textContent='Mengunggah '+(i+1)+'/'+arr.length+'…';
          gsr('unggahLampiranQa',[CRED(),{id:id,data:arr[i]}],function(){i++;nx();},function(e){b.disabled=false;b.textContent='➕ Tambah foto';toast('Gagal: '+esc((e&&e.message)||e),5000);});})();
      });};
      inp.click();
    };});
    if(el('qaFbForm'))el('qaFbForm').onsubmit=function(ev){
      ev.preventDefault();
      var btn=el('qaFbKirim');if(btn){btn.disabled=true;btn.textContent='Mengirim…';}
      var payload={
        jenis:(el('qaFbJenis')&&el('qaFbJenis').value)||'pertanyaan',
        kat:(el('qaFbKat')&&el('qaFbKat').value)||'Umum',
        judul:(el('qaFbJudul')&&el('qaFbJudul').value)||'',
        pesan:(el('qaFbPesan')&&el('qaFbPesan').value)||'',
        ta:String((M&&M.tahun)||''),
        versi:(typeof VERSI_WEB!=='undefined'&&VERSI_WEB)||'6.55'
      };
      var foto=QA_FILES.slice();
      gsr('simpanQaFeedback',[CRED(),payload],function(r){
        var o={};try{o=typeof r==='string'?JSON.parse(r):(r||{});}catch(e0){sasCatch('qa.kirim.parse',e0);}
        var selesai=function(gagalFoto){
          QA_FILES=[];
          toast(gagalFoto?'Feedback terkirim, tetapi '+gagalFoto+' foto gagal diunggah – gunakan ➕ Tambah foto di riwayat.':'✓ Pertanyaan/feedback'+(foto.length?' beserta '+foto.length+' foto':'')+' berhasil dikirim ke Admin.',gagalFoto?6000:3200);
          QA_FB=null;_qaMuatFb(true);
        };
        if(foto.length&&o.id){_qaUnggahLampiran(o.id,foto,0,selesai,function(i,n){if(btn)btn.textContent='Mengunggah foto '+i+'/'+n+'…';});}
        else selesai(0);
      },function(e){
        if(btn){btn.disabled=false;btn.textContent='📤 Kirim ke Admin';}
        toast('Gagal mengirim: '+((e&&e.message)||e),4500);
      });
    };
    m.querySelectorAll('[data-qasave]').forEach(function(b){
      b.onclick=function(){
        var id=b.getAttribute('data-qasave');
        b.disabled=true;b.textContent='Menyimpan…';
        gsr('jawabQaFeedback',[CRED(),{
          id:id,
          jawab:(el('qaJwb_'+id)&&el('qaJwb_'+id).value)||'',
          st:(el('qaSt_'+id)&&el('qaSt_'+id).value)||'dijawab',
          pub:!!(el('qaPub_'+id)&&el('qaPub_'+id).checked)
        }],function(){
          toast('✓ Balasan admin tersimpan.',2800);
          QA_FB=null;_qaMuatFb(true);
        },function(e){
          b.disabled=false;b.textContent='💾 Simpan Balasan';
          toast('Gagal menyimpan: '+((e&&e.message)||e),4500);
        });
      };
    });
  }

  /* ---------- v6.59: lampiran foto pada Feedback & Tanya Admin ---------- */
  var QA_FILES=[],QA_LAMP_MAKS=3,QA_LAMP_IMG={};
  function _qaKecilkan(file,cb,gagal){
    if(!file||!/^image\//.test(file.type||'')){gagal('Berkas "'+((file&&file.name)||'')+'" bukan foto.');return;}
    var fr=new FileReader();
    fr.onerror=function(){gagal('Foto tidak terbaca.');};
    fr.onload=function(){
      var im=new Image();
      im.onerror=function(){gagal('Format foto tidak didukung browser ini.');};
      im.onload=function(){
        var maks=1600,w=im.naturalWidth,h=im.naturalHeight,k=Math.min(1,maks/Math.max(w,h)),cv=document.createElement('canvas');
        cv.width=Math.max(1,Math.round(w*k));cv.height=Math.max(1,Math.round(h*k));
        var cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,cv.width,cv.height);cx.drawImage(im,0,0,cv.width,cv.height);
        var q=.82,d=cv.toDataURL('image/jpeg',q);
        while(d.length*0.75>2.3*1024*1024&&q>.4){q-=.12;d=cv.toDataURL('image/jpeg',q);}
        if(d.length*0.75>2.4*1024*1024){gagal('Foto terlalu besar bahkan setelah dikecilkan.');return;}
        cb(d);
      };
      im.src=fr.result;
    };
    fr.readAsDataURL(file);
  }
  function _qaTambahFoto(files,jmlAda,sukses){   /* memproses beberapa berkas berurutan; sisa kuota = QA_LAMP_MAKS-jmlAda */
    var L=[].slice.call(files||[]),sisa=QA_LAMP_MAKS-jmlAda,out=[];
    if(L.length>sisa){toast('Maksimal '+QA_LAMP_MAKS+' foto per feedback – hanya '+sisa+' yang diambil.',3500);L=L.slice(0,Math.max(0,sisa));}
    (function nx(i){
      if(i>=L.length){sukses(out);return;}
      _qaKecilkan(L[i],function(d){out.push(d);nx(i+1);},function(m){toast(esc(m),4000);nx(i+1);});
    })(0);
  }
  function _qaUnggahLampiran(id,arr,i,selesai,progres){
    if(i>=arr.length){selesai(0);return;}
    if(progres)progres(i+1,arr.length);
    gsr('unggahLampiranQa',[CRED(),{id:id,data:arr[i],n:i}],function(){_qaUnggahLampiran(id,arr,i+1,selesai,progres);},function(e){
      toast('Foto '+(i+1)+' gagal diunggah: '+pesanGagal(e),5000);_qaUnggahLampiran(id,arr,i+1,function(g){selesai((g||0)+1);},progres);
    });
  }
  function _qaPrevHtml(){
    return QA_FILES.map(function(d,i){return '<span style="position:relative;display:inline-block"><img src="'+d+'" alt="Lampiran '+(i+1)+'" style="width:72px;height:72px;object-fit:cover;border-radius:8px;border:1px solid #CBD5E1"><button type="button" data-qafhapus="'+i+'" aria-label="Hapus lampiran '+(i+1)+'" style="position:absolute;top:-6px;right:-6px;width:22px;height:22px;border-radius:50%;border:0;background:#B91C1C;color:#fff;cursor:pointer;line-height:1">✕</button></span>';}).join('');
  }
  function _qaMuatLampiran(id,nomor,wadah){
    var w=el(wadah);if(!w)return;
    w.innerHTML='<div class="note">Memuat lampiran…</div>';
    var hasil=[],n=0;
    nomor.forEach(function(no){
      var kunci=id+'_'+no;
      var tampil=function(d){hasil.push([no,d]);if(++n===nomor.length)_qaTampilLampiran(id,hasil,wadah);};
      if(QA_LAMP_IMG[kunci]){tampil(QA_LAMP_IMG[kunci]);return;}
      gsr('ambilLampiranQa',[CRED(),{id:id,n:no}],function(r){var o={};try{o=JSON.parse(r||'{}');}catch(e){sasCatch('qa.lampiran.parse',e);}if(o.data)QA_LAMP_IMG[kunci]=o.data;tampil(o.data||'');},function(e){tampil('');toast('Lampiran gagal dimuat: '+esc((e&&e.message)||e),4000);});
    });
  }
  function _qaTampilLampiran(id,hasil,wadah){
    var w=el(wadah);if(!w)return;var adm=SES&&SES.peran==='admin';
    hasil.sort(function(a,b){return a[0]-b[0];});
    w.innerHTML=hasil.map(function(x){return x[1]?'<span style="display:inline-block;margin:0 8px 8px 0;text-align:center"><img src="'+x[1]+'" alt="Lampiran '+(x[0]+1)+'" data-qabesar="'+esc(id+'_'+x[0])+'" style="width:130px;height:130px;object-fit:cover;border-radius:8px;border:1px solid #CBD5E1;cursor:zoom-in">'+(adm?'<br><button type="button" class="btn sm o" data-qalamphapus="'+esc(id)+'|'+x[0]+'">🗑 Hapus</button>':'')+'</span>':'<span class="note">(lampiran '+(x[0]+1)+' tidak dapat dimuat)</span>';}).join('');
    w.querySelectorAll('[data-qabesar]').forEach(function(im){im.onclick=function(){bukaKecil('<img src="'+QA_LAMP_IMG[im.getAttribute('data-qabesar')]+'" alt="Lampiran" style="max-width:100%;border-radius:8px">');};});
    w.querySelectorAll('[data-qalamphapus]').forEach(function(b){b.onclick=function(){
      var pr=b.getAttribute('data-qalamphapus').split('|');if(!confirm('Hapus lampiran ini? Berkas dipindahkan ke tempat sampah Drive.'))return;
      b.disabled=true;gsr('hapusLampiranQa',[CRED(),{id:pr[0],n:+pr[1]}],function(){delete QA_LAMP_IMG[pr[0]+'_'+pr[1]];toast('✓ Lampiran dihapus.',2500);QA_FB=null;_qaMuatFb(true);},function(e){b.disabled=false;toast('Gagal menghapus: '+esc((e&&e.message)||e),4500);});
    };});
  }
  /* v6.79 butir 8: dipakai tombol "Bantuan menu ini" dan pencarian Ctrl+K */
  window.QA_TOPIK=function(){return _qaTopik().map(function(x){return {tanya:_qaIsi(x.tanya),cari:_qaIsi(x.tanya+' '+x.jawab+' '+x.kat),kat:x.kat};});};
  /* v7.04 butir 47: fitur yang bukan menu dibuka lewat tombolnya sendiri */
  window.qaAksi=function(a){if(a==='cari'){if(typeof x82CariBuka==='function')x82CariBuka();}else if(a==='tanya'){QA_TAB='feedback';_qaRender();}else{var b=el('x82Bel');if(b)b.click();else toast('Notifikasi tidak tersedia untuk akun ini.',2500);}};
  window.qaAtur=function(o){QA_TAB=o.tab||'solusi';QA_MENU=o.menu||'';QA_SUBK=o.sub||'';if(o.ist)QA_ISTC=o.ist;QA_KAT='Semua';QA_CARI=o.cari||'';if(QA_TAB==='admin'){QA_AKAT=o.kat||'Semua';QA_ACARI='';}};
  window.qaSubMenu=function(){return [['solusi','Tanya jawab'],['istilah','Istilah']].concat(_qaAdmin()?[['admin','Khusus admin']]:[]).concat([['fitur','Daftar fitur'],['pasang','Pasang di HP'],['feedback','Tanya admin']]).map(function(t){return [t[0],t[1],QA_TAB===t[0],"qaTab('"+t[0]+"')"];});};
  window.qaTab=function(k){QA_TAB=k;QA_MENU='';if(k==='feedback')_qaMuatFb(false);_qaRender();kepalaHalaman();};
  window._renderQaExt=function(){
    if(QA_TAB==='feedback'&&!QA_FB&&!QA_FB_LOAD)_qaMuatFb(false);
    _qaRender();
  };

})();
/* ===== v6.53: Lazy-Load Modul Berat Tahap 6 — Riwayat Paket 2021–2027 & Rencana TA+1 (digabung ke tab 🏛 DIPA & Revisi) ===== */
/* v7.10 butir 9: tahun yang sudah selesai di akun 04693918 dihitung dari kalender; TA yang baru lewat diarsipkan sesudah tutup buku 15 Januari */
function xhArsipPetunjuk(){var y=new Date().getFullYear(),tb=taFaseW(y-1)==='tutup',L=[];for(var q=2025;q<y-(tb?0:1);q++)L.push(q);var ls=L.length>1?L.slice(0,-1).join(', ')+' dan '+L[L.length-1]:String(L[0]);
  return '<div class="msg inf" style="margin-top:8px"><b>Cara mengisi & memperbarui arsip</b> (tahun selesai cukup sekali; tahun berjalan & '+XH_TA1+' diperbarui berkala):<ol style="margin:4px 0 0 18px;padding:0"><li><b>Arsip historis 2011–2024 (akun 04498654):</b> Login iEmon akun 04498654, klik bookmark <b>⇪ Kirim ke SASANDO</b> → <b>📦 Arsip tahun lain</b> → centang tahun 2011–2024 → <b>Ambil arsip</b> (2011–2019 menarik <code>prg_paket</code>, 2020 menarik <code>paket2020</code>+LS+output, 2019–2024 sekaligus menarik <code>info_ppk_view</code>; catatan: 2015 celah data i-eMon, 2016 data parsial).</li><li><b>Arsip '+ls+' & Rencana '+XH_TA1+' (akun 04693918):</b> Login akun 04693918, klik bookmark → 📦 Arsip → centang Pelaksanaan '+ls+' (tahun selesai)'+(tb||y-1<2026?'':', lalu Pelaksanaan '+(y-1)+' sesudah tutup buku 15 Januari')+' & Penganggaran '+XH_TA1+' bila sudah ada di iEmon (dapat diulang bila ada revisi RKA).</li><li><b>Data TA berjalan ('+y+'):</b> Dikirim harian lewat tombol kirim normal di bookmark. <a class="btn sm" style="margin-left:6px" onclick="go(\'data\')">🛠 Buka menu Data ›</a></li></ol></div>';}
function xhRiwayatTulis(targetId){var m=(targetId&&el(targetId))||(VIEW==='dipa'&&el('xdIsi'))||el('main'),A=XH_AR||{d:{}},Y=xhDeret(),ada=Object.keys(A.d).length,tabs=[['ringkas','Tren pagu & serapan'],['komposisi','Komposisi penanganan'],['ruas','Riwayat ruas'],['anggaran','Penganggaran vs pelaksanaan'],['ls','Long segment'],['ppk','Data PPK per tahun'],['status','Status arsip']];
  var h='<div class="card"><h3>🗂 Riwayat PJN Wilayah II NTT '+(Y.length?Y[0].th:2021)+'–'+(Y.length?Y[Y.length-1].th:new Date().getFullYear())+' <span class="note" style="font-style:normal">iEmon kode 498654 (2011–2024) + 693918 (2025 →) · wilayah sama, satu deret tahun</span></h3>'+
    '<div class="seg kseg" style="flex-wrap:wrap">'+tabs.map(function(t){return '<a class="'+(XH_RV===t[0]?'on':'')+'" onclick="XH_RV=\''+t[0]+'\';xhRiwayatTulis(\''+(targetId||'')+'\')">'+t[1]+'</a>';}).join('')+'</div>'+(A.err?'<div class="msg err">'+esc(A.err)+'</div>':'')+(ada<2?xhArsipPetunjuk():'')+'</div><div id="xhRI"></div>';
  m.innerHTML=h;var I=el('xhRI');try{I.innerHTML=({ringkas:xhRwRingkas,komposisi:xhRwKomposisi,ruas:xhRwRuas,anggaran:xhRwAnggaran,ls:xhRwLs,ppk:xhRwPpk,status:xhRwStatus}[XH_RV]||xhRwRingkas)(Y);}catch(e){I.innerHTML='<div class="card"><div class="msg err">'+pesanGagal(e)+'</div></div>';}
  setTimeout(function(){xhRwGrafik(Y);if(typeof window._v52RiwayatEnhance==='function')window._v52RiwayatEnhance();},40);}
/* v7.12 butir 12 (PEMILIK): pagu tahun berjalan ikut dibandingkan sejak awal tahun, jadi keterangannya wajib menyebut bahwa pagu itu masih bisa berubah.
 * "Pagu awal" = belum ada realisasi, dan bila TA itu sedang dibuka, catatan pagu hariannya (M.tren) belum pernah berubah. Kalimatnya sama dari TA mana pun menu ini dibuka */
function xhPaguJalan(F){var b=F[F.length-1],a=F[F.length-2];if(!b||b.jenis!=='berjalan')return '';var T=+M.tahun===+b.th?(M.tren||[]).filter(function(r){return r.ppk==='SATKER'&&r.pagu>0;}).sort(function(x,y){return x.tgl<y.tgl?-1:1;}):null,
  tl=(taRgk(b.th)||{}).tgl,awal=!(b.real>0)&&(!T||T.every(function(r){return Math.abs(r.pagu-b.pagu)<1000;}));
  return '<div class="xhPg">'+(awal?'Pagu awal TA ':'Pagu TA ')+b.th+(!awal&&tl?' per '+tg(tl):'')+' Rp '+M_(b.pagu)+', dapat berubah mengikuti revisi.'+(a&&a.th===b.th-1&&awal?' TA '+a.th+(a.jenis==='final'?' ditutup di Rp ':' terakhir Rp ')+M_(a.pagu)+'.':'')+'</div>';}
function xhRwRingkas(Y){var F=Y.filter(function(o){return o.jenis!=='rencana'&&!o.celah&&o.pagu;});if(F.length<2)return '<div class="card"><div class="note">Riwayat tampil setelah arsip tahun lain masuk. Saat ini baru ada data '+F.length+' tahun.</div></div>';if(!F.length)return '<div class="card"><div class="note">Belum ada data tahun lain.</div></div>';
  var a=F[0],b=F[F.length-1],turun=a.pagu&&b.pagu?(b.pagu/a.pagu*100-100):null,fin=F.filter(function(o){return o.jenis==='final'&&o.keu!=null;}),rk=fin.length?fin.reduce(function(s,o){return s+o.keu;},0)/fin.length:null;
  var f0=fin[0],f1=fin[fin.length-1],finF=fin.filter(function(o){return o.fis!=null;}),rf=finF.length?finF.reduce(function(s,o){return s+o.fis;},0)/finF.length:null,arah=f0&&f1&&f1!==f0?(f1.keu>f0.keu+0.05?'naik':f1.keu<f0.keu-0.05?'turun':'stabil'):'';
  var kartu='<div class="card xhPap"><div class="t">Kartu paparan</div><div class="big">Anggaran '+(turun!=null&&turun<0?'turun '+f2(-turun,0)+'%':'berubah '+sgn(turun,0)+'%')+' sejak '+a.th+(arah?', serapan '+arah+' dari '+f2(f0.keu,1)+'% ('+f0.th+') ke '+f2(f1.keu,1)+'% ('+f1.th+')':'')+(rk!=null?' (rata-rata '+f2(rk,1)+'%)':'')+'</div>'+xhPaguJalan(F)+
    '<div class="note">Pagu '+a.th+' Rp '+M_(a.pagu)+' → '+b.th+' Rp '+M_(b.pagu)+'.'+(rk!=null?' Serapan keuangan akhir tahun: '+fin.map(function(o){return o.th+' '+f2(o.keu,1)+'%';}).join(' · ')+'; rata-rata '+f2(rk,1)+'%.':'')+(rf!=null?' Fisik akhir tahun rata-rata '+f2(rf,1)+'%.':'')+(b.prog!=null&&b.jenis==='berjalan'?' Prognosis '+b.th+': '+f2(b.prog,1)+'%.':'')+'<br><i>Cara hitung: rata-rata sederhana persentase realisasi keuangan (dan fisik) posisi akhir tahun dari arsip iEmon tiap tahun final ('+fin.map(function(o){return o.th;}).join(', ')+'), tanpa pembobotan pagu; tahun berjalan tidak ikut.</i></div></div>';
  var t='<div class="tbl"><table class="xhT"><tr><th>Tahun</th><th>Kode</th><th class="r">Pagu (M)</th><th class="r">Realisasi (M)</th><th class="r">Keu %</th><th class="r">Fisik %</th><th class="r">Paket</th><th class="r">Pagu per km jaringan (juta)</th><th class="r">Volume pekerjaan (km)</th><th class="r">Biaya per km pekerjaan (juta)</th></tr>'+Y.map(function(o){var km=xhKm(o),vk=xhVolKm(o),pf=(o.J&&Object.keys(o.J).filter(function(j){return j!=='Dukungan / non-fisik';}).reduce(function(s,j){return s+o.J[j].pagu;},0))||0;
    return '<tr class="'+(o.th===M.tahun?'xhMe':'')+'"><td><b>'+o.th+'</b> <span class="note">'+({berjalan:'berjalan',final:'final',rencana:'rencana',celah:'celah'}[o.jenis]||'')+'</span>'+(o.celah?' <span class="chip c-warn" title="Data TA 2015 tidak tersedia di i-eMon">celah data i-eMon</span>':'')+(o.parsial?' <span class="chip c-warn" title="Data TA 2016 hanya sebagian di i-eMon">data parsial</span>':'')+(o.th===2025?' <span class="chip c-blue" title="Pergantian kode satker 498654 → 693918, wilayah tetap">kode baru</span>':'')+'</td><td>'+esc(o.kode||'')+'</td><td class="r">'+(o.celah?'–':M_(o.pagu))+'</td><td class="r">'+(o.real!=null?M_(o.real):'–')+'</td><td class="r">'+(o.celah?'–':f2(o.keu))+'</td><td class="r">'+(o.celah?'–':f2(o.fis))+'</td><td class="r">'+(o.celah?'–':o.n)+'</td><td class="r">'+(o.celah?'–':km?f2(o.pagu/km/1e6,0):'<span class="note">tidak tersedia</span>')+'</td><td class="r">'+(vk?f2(vk,1):'–')+'</td><td class="r">'+(vk&&pf?(xhVolLebih(o,vk)?'<span class="note" title="Volume melebihi panjang jaringan jalan, jadi ruas yang sama terhitung beberapa kali">tidak dihitung</span>':f2(pf/vk/1e6,0)):'–')+'</td></tr>';}).join('')+'</table></div>';
  return kartu+'<div class="card" style="margin-top:12px"><h3>Pagu & serapan per tahun</h3><div style="position:relative;height:300px"><canvas id="xhRwC"></canvas></div><div class="note">2025: pergantian kode satker (498654 → 693918), wilayah tetap · perubahan alokasi anggaran nasional mulai TA 2025.'+Y.filter(function(o){return o.jenis==='rencana';}).map(function(o){return ' '+o.th+' = pagu rencana (penganggaran).';}).join('')+'</div></div>'+
    '<div class="card" style="margin-top:12px"><h3>Tabel per tahun</h3>'+t+'<div class="note">Pagu per km jaringan memakai panjang jalan nasional tahun itu sendiri'+(M.param&&M.param.kmJalan?'; tahun berjalan dan rencana memakai '+f2(M.param.kmJalan,2)+' km':'')+'. Panjangnya berubah tiap pergantian SK jalan nasional, jadi angka antartahun tidak sebanding langsung. Volume pekerjaan = jumlah volume semua pekerjaan bersatuan km. Ruas yang ditangani beberapa pekerjaan (misalnya rutin lalu rehabilitasi) terhitung beberapa kali, jadi angka ini <b>bukan panjang jalan</b> yang ditangani. Biaya per km hanya memakai paket fisik dan tidak dihitung bila volumenya melebihi panjang jaringan jalan.</div></div>';}
function xhRwKomposisi(Y){return '<div class="card"><h3>Komposisi penanganan per tahun (pagu)</h3><div style="position:relative;height:320px"><canvas id="xhRwK"></canvas></div><div class="note">Jenis ditentukan dari nama paket (preservasi, rekonstruksi/pelebaran, jembatan, longsoran, tanggap darurat, dukungan/non-fisik). Terlihat bagian yang dikorbankan saat anggaran turun.</div></div>'+
  '<div class="card" style="margin-top:12px"><h3>Output (KRO) per tahun</h3><div class="tbl"><table class="xhT"><tr><th>Tahun</th><th>Kode</th><th>Output</th><th class="r">Volume</th><th class="r">Pagu (M)</th></tr>'+Y.filter(function(o){return o.a&&o.a.kro;}).map(function(o){return o.a.kro.map(function(k,i){return '<tr><td>'+(i?'':'<b>'+o.th+'</b>')+'</td><td>'+esc(k.k)+'</td><td>'+esc(k.n)+'</td><td class="r">'+(k.v!=null?f2(k.v,2)+' '+esc(k.s):'–')+'</td><td class="r">'+M_(k.pagu)+'</td></tr>';}).join('');}).join('')+'</table></div></div>';}
var XH_RQ='',XH_RFIS='fisik';
function xhRuasPeta(Y,mode){var R={};mode=mode||'fisik';Y.forEach(function(o){(o.paket||[]).forEach(function(p){var non=XH_NONFIS.test(String(p.n||''))||p.jenis==='Dukungan / non-fisik';if(mode==='fisik'&&non)return;if(mode==='non'&&!non)return;var rn=mode==='non'?String(p.n||'').trim():(xhRuas(p.n)||p.ruas||'');if(!rn)return;var k=mode==='non'?xhNorm(rn).slice(0,48):xhRuasKunci(rn);if(!k)return;var r=R[k]=R[k]||{n:rn,th:{},non:non};(r.th[o.th]=r.th[o.th]||[]).push(p);});});return R;}
function xhRwRuas(Y){var R=xhRuasPeta(Y,'fisik'),th=Y.map(function(o){return o.th;}),lama=th.filter(function(t){return t<2025;}),baru=th.filter(function(t){return t>=2025;});
  var henti=Object.keys(R).filter(function(k){var t=R[k].th;return lama.filter(function(y){return t[y];}).length>=2&&!baru.some(function(y){return t[y];});});
  return '<div class="card"><h3>⚠ Ruas fisik yang berhenti ditangani <span class="note" style="font-style:normal">hanya ruas fisik (non-fisik/dukungan dipisahkan) · ditangani ≥ 2 kali di '+(lama[0]||2021)+'–2024, tidak ada di 2025–'+(taRen())+'</span></h3>'+(henti.length?'<div class="tbl"><table class="xhT"><tr><th>Ruas</th><th>Ditangani</th><th>Terakhir</th><th class="r">Pagu terakhir (M)</th></tr>'+henti.map(function(k){var r=R[k],y=Object.keys(r.th).sort(),t=y[y.length-1],pt=r.th[t].reduce(function(a,p){return a+(p.pagu||0);},0);return '<tr><td>'+esc(r.n)+'</td><td>'+y.join(', ')+'</td><td>'+t+' – '+esc(r.th[t].map(function(p){return p.jenis||'';}).filter(Boolean).join(', '))+'</td><td class="r">'+M_(pt)+'</td></tr>';}).join('')+'</table></div><div class="note">Bahan usulan '+(taRen()+1)+': ejaan nama ruas sudah diseragamkan dan paket dukungan/non-fisik disaring.</div>':'<div class="note">'+(lama.length?'Tidak ada.':'Perlu arsip 2021–2024 (akun 04498654).')+'</div>')+'</div>'+
    '<div class="card" style="margin-top:12px"><h3>Riwayat per ruas <span class="seg kseg" style="margin-left:8px;font-weight:normal"><a class="'+(XH_RFIS==='fisik'?'on':'')+'" onclick="XH_RFIS=\'fisik\';var c=el(\'xhRuL\');if(c)c.innerHTML=xhRuasTabel(xhDeret());this.parentNode.querySelectorAll(\'a\').forEach(function(a){a.classList.toggle(\'on\',a===this);},this)">Ruas fisik</a><a class="'+(XH_RFIS==='non'?'on':'')+'" onclick="XH_RFIS=\'non\';var c=el(\'xhRuL\');if(c)c.innerHTML=xhRuasTabel(xhDeret());this.parentNode.querySelectorAll(\'a\').forEach(function(a){a.classList.toggle(\'on\',a===this);},this)">Non-fisik / dukungan</a><a class="'+(XH_RFIS==='semua'?'on':'')+'" onclick="XH_RFIS=\'semua\';var c=el(\'xhRuL\');if(c)c.innerHTML=xhRuasTabel(xhDeret());this.parentNode.querySelectorAll(\'a\').forEach(function(a){a.classList.toggle(\'on\',a===this);},this)">Semua</a></span></h3><input type="search" class="xhIn" placeholder="🔍 Cari ruas (mis. Kefamenanu, Motaain, Soe)…" value="'+esc(XH_RQ)+'" oninput="clearTimeout(window.xhRT);var v=this.value;window.xhRT=setTimeout(function(){XH_RQ=v;var c=el(\'xhRuL\');if(c)c.innerHTML=xhRuasTabel(xhDeret());},250)"><div id="xhRuL">'+xhRuasTabel(Y)+'</div></div>';}
function xhRuasTabel(Y){var R=xhRuasPeta(Y,XH_RFIS),th=Y.map(function(o){return o.th;}),q=xhNorm(XH_RQ),L=Object.keys(R).filter(function(k){return !q||xhNorm(R[k].n).indexOf(q)>=0;}).sort(function(a,b){return Object.keys(R[b].th).length-Object.keys(R[a].th).length||R[a].n.localeCompare(R[b].n);}).slice(0,100);
  return '<div class="tbl"><table class="xhT xhRu"><tr><th>'+(XH_RFIS==='non'?'Item non-fisik / dukungan':'Ruas')+'</th>'+th.map(function(t){return '<th class="c">'+t+'</th>';}).join('')+'</tr>'+L.map(function(k){var r=R[k];return '<tr><td title="'+esc(r.n)+'">'+esc(r.n)+'</td>'+th.map(function(t){var P=r.th[t];if(!P)return '<td></td>';var pg=P.reduce(function(a,p){return a+(p.pagu||0);},0),j=P[0].jenis||'';return '<td class="c" style="background:'+(XH_JW[j]||'#ccc')+'33" title="'+esc(P.map(function(p){return (p.k||'')+' '+p.n;}).join('\n'))+'"><b>'+f2(pg/1e9,1)+'</b><br><span class="note">'+esc(j.split(' ')[0])+'</span></td>';}).join('')+'</tr>';}).join('')+'</table></div><div class="note">Angka = pagu (miliar) paket di ruas tersebut. Warna = jenis penanganan. Sentuh sel untuk melihat daftar paket asli.</div>';}
function xhRwAnggaran(Y){var A=(XH_AR||{}).d||{},th=[];for(var t=2021;t<=M.tahun+1;t++)th.push(t);
  return '<div class="card"><h3>Penganggaran vs pelaksanaan</h3><div class="tbl"><table class="xhT"><tr><th>Tahun</th><th class="r">Pagu penganggaran (M)</th><th class="r">Pagu pengadaan (M)</th><th class="r">Baris direncanakan</th><th class="r">Pagu pelaksanaan (M)</th><th class="r">Paket terlaksana</th><th class="r">Kertas kerja (versi)</th></tr>'+th.map(function(t){var g=A['G'+t],l=t===M.tahun?{pagu:(M.satker||{}).pagu,paket:M.paket.filter(function(p){return !p.lain;})}:A['L'+t];if(!g&&!l)return '';return '<tr><td><b>'+t+'</b></td><td class="r">'+(g?M_(g.pagu):'–')+'</td><td class="r">'+(g&&g.pengadaan?M_(g.pengadaan):'–')+'</td><td class="r">'+(g?(g.paket||[]).length:'–')+'</td><td class="r">'+(l?M_(l.pagu):'–')+'</td><td class="r">'+(l?(l.paket||[]).length:'–')+'</td><td class="r">'+(g&&g.kk?Object.keys(g.kk).length:'–')+'</td></tr>';}).join('')+'</table></div>'+
    '<div class="msg inf" style="margin-top:8px"><b>Catatan definisi sumber data:</b><ul style="margin:4px 0 0 18px;padding:0"><li><b>Pagu pengadaan &gt; Pagu penganggaran (2021–2023):</b> Pada iEmon mode Penganggaran, kolom <i>Pagu Pengadaan</i> mencatat nilai multi-tahun (MYC) atau total rencana lelang gabungan lintas output, sedangkan <i>Pagu Penganggaran</i> adalah alokasi 1 tahun anggaran (RKAKL awal).</li><li><b>Baris direncanakan vs Paket terlaksana (mis. 77 vs 34 di '+(taRen()-1)+'):</b> Tabel Pemaketan Penganggaran memecah satu paket ke beberapa baris KRO/RO/output (termasuk dukungan/swakelola), sedangkan Pelaksanaan menggabungkannya ke kode paket kontraktual/DIPA akhir.</li></ul></div></div>';}
function xhRwLs(Y){var r=Y.filter(function(o){return (o.ls||[]).length;});if(!r.length)return '<div class="card"><div class="note">Belum ada data long segment di arsip maupun tahun berjalan.</div></div>';
  var cur=r.filter(function(o){return o.th===+M.tahun;})[0]||r[r.length-1];
  return '<div class="card"><h3>Long segment per tahun <span class="note" style="font-style:normal">hanya satuan kilometer (km) · satuan non-km disaring dari jumlah km</span></h3><div class="tbl"><table class="xhT"><tr><th>Tahun</th><th class="r">Jumlah LS</th><th class="r">Total km (satuan km)</th><th class="r">Pagu RKA (M)</th><th class="r">Pagu per km (juta)</th></tr>'+r.map(function(o){var lsKm=o.ls.filter(function(x){return x.km!=null&&x.km>0&&(!x.sat||x.sat==='km');});var km=lsKm.reduce(function(a,x){return a+(x.km||0);},0),pg=o.ls.reduce(function(a,x){return a+(x.pagu||0);},0);return '<tr class="'+(o.th===M.tahun?'xhMe':'')+'"><td><b>'+o.th+'</b>'+(o.jenis==='final'?'':' <span class="note">'+o.jenis+'</span>')+'</td><td class="r">'+o.ls.length+(lsKm.length<o.ls.length?'<span class="note">'+(lsKm.length?', '+(o.ls.length-lsKm.length)+' tanpa panjang':', panjang tidak tercatat')+'</span>':'')+'</td><td class="r">'+(km?f2(km,2):'–')+'</td><td class="r">'+M_(pg)+'</td><td class="r">'+(km?f2(pg/km/1e6,0):'–')+'</td></tr>';}).join('')+'</table></div><div class="note">Panjang yang di iEmon tertulis dengan titik desimal sudah dibetulkan. Data TA '+(taRen()-1)+' digabung dari halaman tambahan iEmon.</div></div>'+
    '<div class="card" style="margin-top:12px"><h3>Daftar long segment '+cur.th+'</h3><div class="tbl"><table class="xhT"><tr><th>Long segment</th><th class="r">Target (km)</th><th class="r">Pagu (M)</th><th class="r">Keu %</th><th class="r">Fisik %</th></tr>'+cur.ls.map(function(x){return '<tr><td>'+esc(x.n)+'</td><td class="r">'+(x.km>0?f2(x.km,2)+' km':x.km===0?'–':esc(x.target||'–'))+'</td><td class="r">'+M_(x.pagu)+'</td><td class="r">'+f2(x.keu)+'</td><td class="r">'+f2(x.fis)+'</td></tr>';}).join('')+'</table></div></div>';}
function xhRwStatus(){var A=XH_AR||{d:{},k:{},s:{}},th=[],adm=typeof x9Admin==='function'&&x9Admin();for(var t=2011;t<=M.tahun+1;t++)th.push(t);
  return '<div class="card"><h3>Status arsip 2011–'+(taRen())+' <span class="note" style="font-style:normal">arsip diperbarui '+esc(A.upd?tg(A.upd):'–')+'</span></h3><div class="tbl"><table class="xhT"><tr><th>Tahun</th><th>iEmon Pelaksanaan</th><th>iEmon Penganggaran</th><th>Arsip KIBIMA</th><th>Arsip SIPBJ</th></tr>'+th.map(function(t){
    var c=function(k){var x=A.d[k],kf=A.konflik&&A.konflik[k];if(t===M.tahun&&k[0]==='L')return '<span class="chip c-ok">✓ data harian</span>';if(t>M.tahun&&k[0]==='L')return '<span class="chip c-mut">– belum buka</span>';if(t===2015&&k[0]==='L'&&!x)return '<span class="chip c-warn">– celah data i-eMon</span>';if(t<2021&&k[0]==='G'&&!x)return '<span class="chip c-mut">– tidak ada di sumber</span>';return (x?'<span class="chip c-ok">✓ '+tg(x.waktu)+'</span> <span class="note">kode '+esc(x.kode)+' · '+(x.paket||[]).length+' paket'+(t===2016||x.parsial?' · parsial':'')+'</span>':'<span class="chip c-warn">○ belum ditarik</span>')+(kf?' <span class="chip c-bad">konflik: kiriman kode '+esc(kf.kode)+'</span>'+(adm?' <a class="chip" onclick="xhPilihArsip(\''+k+'\',1)">pakai baru</a> <a class="chip" onclick="xhPilihArsip(\''+k+'\',0)">tetap lama</a>':''):'');};
    var ck=t===M.tahun?'<span class="chip c-ok">✓ data harian</span>':t>=taRen()?'<span class="chip c-mut">– belum buka</span>':t<2021?'<span class="chip c-mut">– tidak ada di sumber</span>':(A.k&&A.k['K'+t]?'<span class="chip c-ok">✓ '+tg(A.k['K'+t].waktu)+'</span>':'<span class="chip c-warn">○ belum ditarik</span>');
    var cs=t===M.tahun?'<span class="chip c-ok">✓ data harian</span>':t>=taRen()?'<span class="chip c-mut">– belum buka</span>':t<2025?'<span class="chip c-mut" title="SIPBJ tidak menyediakan arsip sebelum 2025">– tidak ada di sumber</span>':(A.s&&A.s['S'+t]?'<span class="chip c-ok">✓ '+tg(A.s['S'+t].waktu)+'</span>':'<span class="chip c-warn">○ belum ditarik</span>');
    return '<tr><td><b>'+t+'</b>'+(t===2025?' <span class="note">kode baru</span>':t===2015?' <span class="note">celah</span>':t===2016?' <span class="note">parsial</span>':'')+'</td><td>'+c('L'+t)+'</td><td>'+c('G'+t)+'</td><td>'+ck+'</td><td>'+cs+'</td></tr>';}).join('')+'</table></div><div class="note" style="margin-top:6px"><b>Keterangan status:</b> ✓ tersedia · ○ belum ditarik (tersedia di sumber, jalankan bookmark) · – tidak ada di sumber / celah i-eMon / tahun belum dibuka.</div>'+xhArsipPetunjuk()+'</div>';}
/* v7.19 butir 5 (A-146): tab Data PPK per tahun (2014–2026+) dengan filter privasi NIP/HP untuk juri & tamu + sunting manual admin */
var XH_PPK_TH='semua';
function xhPpkPrivasi(){return (typeof xeJuri==='function'&&xeJuri())||!!(SES&&(SES.peran==='juri'||SES.peran==='tamu'||!SES.login));}
function xhArsPpkData(){var map=Object.assign({},(XH_AR&&XH_AR.ppk)||{});var cur=String(M.tahun);if(!map[cur]&&M.ppk&&M.ppk.length){map[cur]=M.ppk.map(function(g){return {kode:ppkPendek(g.nama),nama:g.nama,nip:'',hp:'',nPaket:g.nPaket||0,pagu:g.pagu||0,catatan:'Ringkasan TA berjalan (tarik info_ppk_view lewat bookmark untuk NIP/HP)',sumber:'model'};});}return map;}
function xhRwPpk(){var mp=xhArsPpkData(),priv=xhPpkPrivasi(),adm=!priv&&typeof x9Admin==='function'&&x9Admin();var ths=Object.keys(mp).map(Number).filter(Boolean).sort(function(a,b){return b-a;});
  if(!ths.length)ths=[+M.tahun];
  var pil=XH_PPK_TH==='semua'?ths:ths.filter(function(t){return String(t)===String(XH_PPK_TH);});
  if(!pil.length){XH_PPK_TH='semua';pil=ths;}
  var thEdit=XH_PPK_TH==='semua'?ths[0]:+XH_PPK_TH;
  var baris=[];pil.forEach(function(t){(mp[t]||[]).forEach(function(p){baris.push(Object.assign({th:t},p));});});
  var h='<div class="card"><h3>Data PPK per tahun (2014–'+Math.max(+M.tahun,ths[0]||+M.tahun)+') <span class="note" style="font-style:normal">sumber: i-eMon info_ppk_view (2019–2026+) &amp; prg_paket (2014–2018)</span>'+(adm?' <button type="button" class="btn sm" style="float:right" onclick="xhPpkEditBuka('+thEdit+')">Sunting / Tambah PPK TA '+thEdit+'</button>':'')+'</h3>'+
    '<div class="seg kseg" style="flex-wrap:wrap;margin-bottom:8px"><a class="'+(XH_PPK_TH==='semua'?'on':'')+'" onclick="XH_PPK_TH=\'semua\';xhRiwayatTulis()">Semua ('+ths.length+' TA)</a>'+ths.map(function(t){return '<a class="'+(String(XH_PPK_TH)===String(t)?'on':'')+'" onclick="XH_PPK_TH=\''+t+'\';xhRiwayatTulis()">'+t+' ('+(mp[t]||[]).length+')</a>';}).join('')+'</div>'+
    (priv?'<div class="msg inf" style="margin-bottom:8px">Mode '+esc(SES&&SES.peran||'tamu')+': <b>kode PPK &amp; nama PPK</b> ditampilkan; <b>NIP dan No. HP</b> disembunyikan di server sesuai kebijakan privasi.</div>':'')+
    (baris.length?'<div class="tbl"><table class="xhT" id="xhPpkTbl"><tr><th>Tahun</th><th>Kode PPK</th><th>Nama PPK</th>'+(priv?'':'<th>NIP</th><th>No. HP</th>')+'<th class="r">Paket</th><th class="r">Pagu (M)</th><th>Catatan pergantian / sumber</th></tr>'+
      baris.map(function(p){return '<tr><td><b>'+p.th+'</b></td><td>'+esc(p.kode||'–')+'</td><td>'+esc(p.nama||'–')+'</td>'+(priv?'':'<td>'+esc(p.nip||'–')+'</td><td>'+esc(p.hp||'–')+'</td>')+'<td class="r">'+(p.nPaket?f2(p.nPaket,0):'–')+'</td><td class="r">'+(p.pagu?M_(p.pagu):'–')+'</td><td>'+esc(p.catatan||'')+(p.sumber?' <span class="note">('+esc(p.sumber)+')</span>':'')+'</td></tr>';}).join('')+'</table></div>':'<div class="note">Belum ada data PPK arsip. Tarik arsip lewat bookmark i-eMon atau tambah manual oleh admin.</div>')+
    '</div>';
  return h;}
function xhPpkEditBuka(th){var mp=xhArsPpkData(),L=(mp[th]||[]).map(function(p){return Object.assign({},p);});if(!L.length)L.push({kode:'PPK 2.1',nama:'',nip:'',hp:'',nPaket:0,pagu:0,catatan:''});window._XH_PPK_ED={th:th,L:L};xhPpkEditTulis();}
function xhPpkEditTulis(){var E=window._XH_PPK_ED;if(!E)return;
  var h='<h2 style="margin:0 0 8px;padding-right:42px">Data PPK TA '+E.th+'</h2><div class="note" style="margin-bottom:8px">Sunting data PPK atau tambahkan catatan pergantian pejabat. NIP &amp; No. HP otomatis disaring di server untuk juri &amp; tamu.</div>'+
    '<div class="tbl"><table class="xhT"><tr><th>Kode</th><th>Nama</th><th>NIP</th><th>No. HP</th><th>Paket</th><th>Pagu (Rp)</th><th>Catatan pergantian</th><th></th></tr>'+
    E.L.map(function(p,i){var inp=function(k,v,w){return '<input type="text" style="width:'+(w||'100%')+';min-width:60px;padding:3px 5px;border:1px solid var(--bd);border-radius:4px;font-size:12px" value="'+esc(v==null?'':String(v))+'" onchange="window._XH_PPK_ED.L['+i+'].'+k+'=this.value">';};return '<tr><td>'+inp('kode',p.kode,'76px')+'</td><td>'+inp('nama',p.nama,'140px')+'</td><td>'+inp('nip',p.nip,'120px')+'</td><td>'+inp('hp',p.hp,'100px')+'</td><td>'+inp('nPaket',p.nPaket,'52px')+'</td><td>'+inp('pagu',p.pagu,'100px')+'</td><td>'+inp('catatan',p.catatan,'150px')+'</td><td><button type="button" class="btn sm o" onclick="window._XH_PPK_ED.L.splice('+i+',1);xhPpkEditTulis()">✕</button></td></tr>';}).join('')+'</table></div>'+
    '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm o" onclick="window._XH_PPK_ED.L.push({kode:\'\',nama:\'\',nip:\'\',hp:\'\',nPaket:0,pagu:0,catatan:\'\'});xhPpkEditTulis()">+ Tambah baris</button><button type="button" class="btn sm" onclick="xhPpkSimpan()">Simpan TA '+E.th+'</button></div>';
  modal2(h);}
function xhPpkSimpan(){var E=window._XH_PPK_ED;if(!E)return;var L=E.L.map(function(p){return {kode:String(p.kode||'').trim(),nama:String(p.nama||'').trim(),nip:String(p.nip||'').trim(),hp:String(p.hp||'').trim(),nPaket:+String(p.nPaket||0).replace(/[^\d]/g,'')||0,pagu:+String(p.pagu||0).replace(/[^\d.]/g,'')||0,catatan:String(p.catatan||'').trim(),sumber:'manual'};}).filter(function(p){return p.kode||p.nama;});
  var tutupM=function(){var m2=el('modal2');if(m2)m2.style.display='none';};
  if(!GS){XH_AR=XH_AR||{d:{}};XH_AR.ppk=XH_AR.ppk||{};XH_AR.ppk[E.th]=L;tutupM();toast('Data PPK TA '+E.th+' disimpan (mode uji)',2500);xhRiwayatTulis();return;}
  gsr('simpanPpkArsip',[CRED(),E.th,L],function(){XH_AR=null;tutupM();toast('Data PPK TA '+E.th+' disimpan',3000);xhArsipMuat(function(){xhRiwayatTulis();});},function(e){toast(pesanGagal(e),5000);});}
function xhPilihArsip(k,baru){if(!GS)return toast('Mode uji',2000);gsr('pilihArsip',[CRED(),k,baru?1:0],function(){XH_AR=null;toast('Arsip '+k+' diperbarui',3000);XD.tab='riwayat';go('dipa');},function(e){toast(pesanGagal(e),5000);});}
function xhRwGrafik(Y){var F=Y.filter(function(o){return o.pagu;});
  if(el('xhRwC'))chart('xhRwC',{type:'bar',data:{labels:F.map(function(o){return o.th+(o.jenis==='rencana'?' (rencana)':o.jenis==='berjalan'?' (berjalan)':'');}),datasets:[{label:'Pagu (miliar)',data:F.map(function(o){return o.pagu/1e9;}),backgroundColor:F.map(function(o){return o.jenis==='rencana'?'#E2E8F0':o.th>=2025?'#94A3B8':'#64748B';}),yAxisID:'y',order:3},{type:'line',label:'Keuangan akhir/posisi (%)',data:F.map(function(o){return o.jenis==='rencana'||!(o.keu>0)?null:o.keu;}),borderColor:'#1D4ED8',backgroundColor:'#fff',pointBackgroundColor:'#fff',pointBorderWidth:2.5,yAxisID:'y1',pointRadius:5,order:1},{type:'line',label:'Fisik (%)',data:F.map(function(o){return o.jenis==='rencana'||!(o.fis>0)?null:o.fis;}),borderColor:'#16A34A',backgroundColor:'#16A34A',yAxisID:'y1',pointRadius:3,order:0}]},
    options:{maintainAspectRatio:false,plugins:{legend:{position:'bottom'}},scales:{y:{position:'left',title:{display:true,text:'Pagu (M)'}},y1:{position:'right',min:0,max:100,grid:{display:false},title:{display:true,text:'%'}}}}});
  if(el('xhRwK')){var J=Object.keys(XH_JW);chart('xhRwK',{type:'bar',data:{labels:Y.map(function(o){return String(o.th);}),datasets:J.map(function(j){return {label:j,data:Y.map(function(o){return o.J&&o.J[j]?o.J[j].pagu/1e9:0;}),backgroundColor:XH_JW[j]};})},options:{maintainAspectRatio:false,plugins:{legend:{position:'bottom'}},scales:{x:{stacked:true},y:{stacked:true,title:{display:true,text:'Pagu (M)'}}}}});}}
function xhKkNama(n){n=String(n||'');if(/pra_?alo/i.test(n))return 'Pra-alokasi';if(/indik/i.test(n))return 'Pagu indikatif';if(/pgang|pagu_?ang/i.test(n))return 'Pagu anggaran';if(/alo_?ang/i.test(n))return 'Alokasi anggaran';if(/alo_?def/i.test(n))return 'Alokasi definitif';if(/alo/i.test(n))return 'Alokasi';if(/^kk$|kertas_kerja_sat$/i.test(n))return 'Kertas kerja';return n.replace(/^kertas_kerja_sat_?/,'').replace(/_/g,' ');}
function xhKkUrut(n){n=String(n||'').toLowerCase();return /pra_?alo/.test(n)?1:/indik/.test(n)?2:/pgang|pagu_?ang/.test(n)?3:/alo_?ang/.test(n)?4:/alo_?def/.test(n)?5:/alo/.test(n)?6:7;}
function xhRencanaTulis(){var m=el('main'),A=(XH_AR||{}).d||{},th=M.tahun+1,g=A['G'+th];
  if(!g){m.innerHTML='<div class="card"><h3>🧭 Rencana '+th+'</h3><div class="note">Belum ada arsip Penganggaran '+th+'.</div>'+xhArsipPetunjuk()+'</div>';return;}
  var P=g.paket||[],met={},jk={};P.forEach(function(p){met[p.met||'–']=(met[p.met||'–']||0)+1;jk[p.jk||'–']=(jk[p.jk||'–']||0)+1;});
  var dini=P.filter(function(p){return p.lelang&&/\d/.test(p.lelang);}),pg26=(M.satker||{}).pagu||0;
  var t=[['Paket',P.length,'#1F3864',0],['Pagu RKAKL',M_(g.pagu),'#2E75B6',0],['Pagu pengadaan',g.pengadaan?M_(g.pengadaan):'–','#6D28D9',0],['vs pagu '+M.tahun,pg26?sgn(g.pagu/pg26*100-100,1)+'%':'–','#475569',1],['Ada rencana lelang',dini.length+' paket','#E8A317',0]];
  var Y=xhDeret(),R=xhRuasPeta(Y,'fisik'),henti=Object.keys(R).filter(function(k){var x=R[k].th;return [2021,2022,2023,2024].filter(function(y){return x[y];}).length>=2&&![2025,2026,th].some(function(y){return x[y];});});
  var kk=g.kk||{},kv=Object.keys(kk).sort(function(a,b){return xhKkUrut(kk[a].nama||a)-xhKkUrut(kk[b].nama||b)||a.localeCompare(b);}),ro={};
  var roNama={};((M.ekstra&&M.ekstra.ro)||[]).forEach(function(r){if(r.kode&&r.nama)roNama[r.kode]=r.nama;});
  var kkLbl={},seenL={};kv.forEach(function(v){var lb=xhKkNama(kk[v].nama||v);seenL[lb]=(seenL[lb]||0)+1;kkLbl[v]=lb;});
  var seenI={};kv.forEach(function(v){var lb=kkLbl[v];if(seenL[lb]>1){seenI[lb]=(seenI[lb]||0)+1;var suf=String(kk[v].nama||v).replace(/^kertas_kerja_sat_?/i,'').replace(/_/g,' ').trim();kkLbl[v]=lb+' ('+(suf&&suf.toLowerCase()!==lb.toLowerCase()?suf:'v'+seenI[lb])+')';}});
  kv.forEach(function(v){kk[v].ro.forEach(function(r){var o=ro[r.k]=ro[r.k]||{n:r.n||roNama[r.k]||'',v:{}};if(!o.n&&(r.n||roNama[r.k]))o.n=r.n||roNama[r.k];o.v[v]=r.j;});});
  var h='<div class="card"><h3>🧭 Rencana '+th+' <span class="note" style="font-style:normal">iEmon Penganggaran '+th+' · pagu indikatif awal · diambil '+tg(g.waktu)+' · kode '+esc(g.kode)+'</span></h3><div class="grid g5">'+t.map(function(x){return '<div class="card kpi"'+(x[3]?' data-nochip="1"':'')+' style="border-left-color:'+x[2]+'"><div class="t">'+x[0]+'</div><div class="n" style="color:'+x[2]+';font-size:20px">'+x[1]+'</div></div>';}).join('')+'</div>'+
    '<div class="note" style="margin-top:6px">Metode: '+Object.keys(met).map(function(k){return esc(k)+' '+met[k];}).join(' · ')+' · Jenis kontrak: '+Object.keys(jk).map(function(k){return esc(k)+' '+jk[k];}).join(' · ')+'</div></div>';
  h+='<div class="card" style="margin-top:12px"><h3>Komposisi '+th+' vs '+M.tahun+'</h3><div style="position:relative;height:260px"><canvas id="xhRnC"></canvas></div></div>';
  var kkAkhir=kv.length?kk[kv[kv.length-1]].total:0,selKkPg=kkAkhir&&g.pagu?kkAkhir-g.pagu:0;
  if(kv.length)h+='<div class="card" style="margin-top:12px"><h3>Kertas kerja per versi <span class="note" style="font-style:normal">'+kv.length+' versi (diurutkan kronologis)</span></h3><div class="tbl"><table class="xhT"><tr><th>Kode</th><th>Output</th>'+kv.map(function(v){return '<th class="r" title="'+esc(kk[v].nama||v)+'">'+esc(kkLbl[v])+'</th>';}).join('')+(kv.length>1?'<th class="r">Selisih</th>':'')+'</tr><tr><td colspan="2"><b>TOTAL</b></td>'+kv.map(function(v){return '<td class="r"><b>'+M_(kk[v].total)+'</b></td>';}).join('')+(kv.length>1?'<td class="r '+((kk[kv[kv.length-1]].total-kk[kv[0]].total)<-1e5?'neg':(kk[kv[kv.length-1]].total-kk[kv[0]].total)>1e5?'pos':'')+'"><b>'+sgn((kk[kv[kv.length-1]].total-kk[kv[0]].total)/1e9)+' M</b></td>':'')+'</tr>'+Object.keys(ro).sort().map(function(k){var o=ro[k],a=o.v[kv[0]]||0,b=o.v[kv[kv.length-1]]||0,nmO=o.n&&o.n.trim()!==k?o.n:(roNama[k]||(k==='7756.EBD'?'Dukungan Manajemen & Layanan Perkantoran (7756.EBD)':'Output '+k));return '<tr><td>'+esc(k)+'</td><td>'+esc(nmO)+'</td>'+kv.map(function(v){return '<td class="r">'+(o.v[v]!=null?M_(o.v[v]):'–')+'</td>';}).join('')+(kv.length>1?'<td class="r '+(b<a-1e5?'neg':b>a+1e5?'pos':'')+'">'+(Math.abs(b-a)<1e5?'0,00':sgn((b-a)/1e9))+'</td>':'')+'</tr>';}).join('')+'</table></div><div class="note">Selisih = versi terakhir dikurangi versi pertama (urutan: Pra-alokasi → Pagu indikatif → Pagu anggaran → Alokasi).'+(Math.abs(selKkPg)>=1e6?' <b>Catatan rekonsiliasi:</b> Total Kertas Kerja ('+M_(kkAkhir)+') berbeda <b>'+sgn(selKkPg/1e9)+' M</b> dari Pagu RKAKL Pemaketan ('+M_(g.pagu)+') karena komponen dukungan/operasional non-pemaketan atau beda waktu tarik versi RKA.':'')+'</div></div>';
  h+='<div class="card" style="margin-top:12px"><h3>Daftar paket '+th+' & kesiapan lelang dini</h3><div class="tbl"><table class="xhT"><tr><th>Kode</th><th>Paket</th><th class="r">Volume</th><th class="r">Pagu RKAKL (M)</th><th class="r">Pagu pengadaan (M)</th><th>Metode</th><th>Rencana lelang</th><th>Mulai – selesai</th></tr>'+P.map(function(p){return '<tr><td><b>'+esc(p.k)+'</b></td><td>'+esc(p.n)+'<br><span class="note">'+esc(p.jenis||'')+(p.lok?' · '+esc(p.lok):'')+'</span></td><td class="r">'+(p.v!=null?f2(p.v,2)+' '+esc(p.s):'–')+'</td><td class="r">'+M_(p.pagu)+'</td><td class="r">'+(p.pengadaan?M_(p.pengadaan):'–')+'</td><td>'+esc(p.met)+'</td><td>'+(p.lelang?esc(p.lelang):'<span class="neg">belum</span>')+'</td><td>'+esc(p.mulai||'–')+' – '+esc(p.selesai||'–')+'</td></tr>';}).join('')+'</table></div></div>';
  if(g.dok&&g.dok.rows&&g.dok.rows.length)h+='<div class="card" style="margin-top:12px"><details class="xgD"><summary><b>Dokumen paket '+th+' (iEmon)</b> <span class="note">'+g.dok.rows.length+' baris</span></summary><div class="tbl"><table class="xhT"><tr>'+g.dok.head.map(function(x){return '<th>'+esc(x)+'</th>';}).join('')+'</tr>'+g.dok.rows.map(function(r){return '<tr>'+r.map(function(c){return '<td>'+esc(c)+'</td>';}).join('')+'</tr>';}).join('')+'</table></div></details></div>';
  h+='<div class="card" style="margin-top:12px"><h3>Usulan: ruas yang lama tidak ditangani</h3>'+(henti.length?'<ul>'+henti.map(function(k){var r=R[k],y=Object.keys(r.th).sort();return '<li>'+esc(r.n)+' <span class="note">(terakhir '+y[y.length-1]+')</span></li>';}).join('')+'</ul><div class="note">Ditangani ≥ 2 kali di 2021–2024, tidak ada di 2025–'+th+'.</div>':'<div class="note">'+(A.L2021||A.L2022||A.L2023||A.L2024?'Tidak ada.':'Perlu arsip 2021–2024 (akun 04498654).')+'</div>')+'</div>';
  m.innerHTML=h;
  setTimeout(function(){var J=Object.keys(XH_JW),cur={};M.paket.filter(function(p){return !p.lain;}).forEach(function(p){var j=xhJenis(p.nama);cur[j]=(cur[j]||0)+(p.pagu||0);});chart('xhRnC',{type:'bar',data:{labels:J,datasets:[{label:String(M.tahun),data:J.map(function(j){return (cur[j]||0)/1e9;}),backgroundColor:'#A5A5A5'},{label:String(th),data:J.map(function(j){return g.jenis&&g.jenis[j]?g.jenis[j].pagu/1e9:0;}),backgroundColor:'#2E75B6'}]},options:{maintainAspectRatio:false,plugins:{legend:{position:'bottom'}},scales:{y:{title:{display:true,text:'Pagu (M)'}}}}});},40);}


/* ===== v6.53.1: Monkey-patch Riwayat & Rencana (dipindah dari src/06.js & src/08.js agar bebas ReferenceError 92%) ===== */
xhRwKomposisi=(function(f){return function(Y){var J=Object.keys(XH_JW);return f.apply(this,arguments).replace('<div class="card" style="margin-top:12px"><h3>Output (KRO) per tahun','<div class="card" style="margin-top:12px"><h3>Paket penyusun per jenis <span class="note" style="font-style:normal">klik angka untuk melihat daftar paket</span></h3>'+xiTbl(['Jenis'].concat(Y.map(function(o){return String(o.th);})),J.map(function(j){return ['<span class="xiDot" style="background:'+XH_JW[j]+'"></span>'+esc(j)].concat(Y.map(function(o){var x=o.J&&o.J[j];return x&&x.n?'<a class="xiN" onclick="xiJenisPaket('+o.th+',\''+esc(j).replace(/'/g,'')+'\')">'+x.n+' paket<br><span class="note">'+M_(x.pagu)+'</span></a>':'–';}));}))+'</div><div class="card" style="margin-top:12px"><h3>Output (KRO) per tahun');};})(xhRwKomposisi);
(function(){var g=xhRwGrafik;xhRwGrafik=function(Y){g.apply(this,arguments);setTimeout(function(){var c=CH.filter(function(x){return x.canvas&&x.canvas.id==='xhRwK';})[0];if(c&&c.options){c.options.onClick=function(e,els){if(els&&els.length){var a=els[0];xiJenisPaket(Y[a.index].th,c.data.datasets[a.datasetIndex].label);}};try{c.update();}catch(e){if(typeof sasCatch=='function')sasCatch('ext_riwayat',e);}}},80);};})();
(function(){var f=xhRiwayatTulis;xhRiwayatTulis=function(){if(XH_RV!=='paket')return f.apply(this,arguments);XH_RV='ringkas';f.apply(this,arguments);XH_RV='paket';var s=document.querySelector('#main .seg');if(s){[].slice.call(s.children).forEach(function(a){a.classList.remove('on');});}var I=el('xhRI');if(I)I.innerHTML=xhRwPaket(xhDeret());};})();
(function(){var f=xhRiwayatTulis;xhRiwayatTulis=function(){f.apply(this,arguments);var s=document.querySelector('#main .seg');if(s&&!s.querySelector('[data-xi]'))s.insertAdjacentHTML('beforeend','<a data-xi="1" class="'+(XH_RV==='paket'?'on':'')+'" onclick="XH_RV=\'paket\';xhRiwayatTulis()">Riwayat paket</a>');};})();
xhRwStatus=(function(f){return function(){var A=XH_AR||{},K=A.k||{},S=A.s||{},th=[];for(var t=2021;t<taRen()-1;t++)th.push(t);return f.apply(this,arguments)+'<div class="card" style="margin-top:12px"><h3>Arsip KIBIMA &amp; SIPBJ</h3>'+xiTbl(['Tahun','KIBIMA','SIPBJ'],th.map(function(t){var k=K['K'+t],s=S['S'+t];return ['<b>'+t+'</b>',k?'<span class="chip c-ok">✓ '+tg(k.waktu)+'</span> <span class="note">'+k.n+' paket · '+k.nDok+' kartu kendali</span>':'<span class="chip c-mut">belum</span>',s?'<span class="chip c-ok">✓ '+tg(s.waktu)+'</span> <span class="note">'+s.n+' paket</span>':t>=2025?'<span class="chip c-mut">belum</span>':'<span class="note">tidak tersedia</span>'];}))+'</div>';};})(xhRwStatus);
xhRencanaTulis=(function(f){return function(){var r=f.apply(this,arguments);try{var A=(XH_AR||{}).d||{},th=M.tahun+1,g=A['G'+th];if(!g||!g.paket)return r;var m=el('main'),G=xlKelompok(g.paket);
  var hD=[].slice.call(m.querySelectorAll('.card h3')).filter(function(h){return /^Daftar paket/.test(h.textContent);})[0];
  if(hD){var c=hD.closest('.card');c.innerHTML='<h3>Daftar paket '+th+' & kesiapan lelang dini <span class="note" style="font-style:normal">'+G.length+' paket unik dari '+g.paket.length+' baris iEmon (dipecah per output)</span></h3><div class="tbl" style="max-height:520px"><table class="xhT"><tr><th>Kode</th><th>Paket</th><th class="r">Pagu RKAKL (M)</th><th class="r">Pagu pengadaan (M)</th><th>Metode</th><th>Rencana lelang</th><th>Mulai – selesai</th><th class="r">Kesiapan dokumen</th></tr>'+
    G.sort(function(a,b){return String(a.k).localeCompare(String(b.k));}).map(function(p,i){var ks=xlKesiapan(g,p.k),bl='<i class="note">belum diisi di iEmon</i>';
      return '<tr><td><b>'+esc(p.k)+'</b></td><td>'+esc(p.n)+(p.rinci.length>1?' <a class="note" onclick="var d=el(\'xlRn'+i+'\');d.classList.toggle(\'hide\')">('+p.rinci.length+' rincian ▾)</a><div id="xlRn'+i+'" class="hide note">'+p.rinci.map(function(x){return esc(x.kf)+' · '+M_(x.pagu);}).join('<br>')+'</div>':'')+'</td><td class="r">'+f2(p.pagu/1e9,2)+'</td><td class="r">'+(p.pengadaan?f2(p.pengadaan/1e9,2):bl)+'</td><td>'+(p.met?esc(p.met):bl)+'</td><td>'+(p.lelang&&/\d/.test(p.lelang)?esc(p.lelang):bl)+'</td><td>'+(p.mulai?esc(p.mulai)+' – '+esc(p.selesai||'?'):bl)+'</td><td class="r">'+(ks?'<span class="chip '+(ks.ada/ks.n>=0.8?'c-ok':ks.ada/ks.n>=0.4?'c-warn':'c-bad')+'">'+ks.ada+'/'+ks.n+'</span>':'<span class="note">–</span>')+'</td></tr>';}).join('')+'</table></div>'+
    '<div class="note">"Belum diisi di iEmon" = kolom kosong di halaman Pemaketan iEmon Penganggaran '+th+' saat diambil ('+tg(g.waktu)+'). Kesiapan dokumen = baris tabel Dokumen paket iEmon yang sudah terisi / semua baris paket itu (perkiraan). Target: dokumen lengkap sebelum lelang dini Januari.</div>';}
  var kp=[].slice.call(m.querySelectorAll('.card.kpi')).filter(function(k){return /^Paket$/i.test((k.querySelector('.t')||{}).textContent||'');})[0];if(kp){var n=kp.querySelector('.n');if(n)n.innerHTML=G.length+' <small style="font-size:12px">('+g.paket.length+' baris)</small>';}
  var kv=[].slice.call(m.querySelectorAll('.card.kpi')).filter(function(k){return /^vs pagu/i.test((k.querySelector('.t')||{}).textContent||'');})[0];
  if(kv){var g0=A['G'+M.tahun],pg0=g0&&g0.pagu,pgD=(M.satker||{}).pagu||0;kv.setAttribute('data-nochip','1');kv.querySelector('.t').textContent='Banding setara (pagu indikatif)';
    kv.querySelector('.n').innerHTML=pg0?sgn(g.pagu/pg0*100-100,1)+'%':'<span style="font-size:15px">tahap awal</span>';kv.querySelector('.n').style.color=pg0&&g.pagu<pg0?'#B45309':'#16A34A';
    kv.insertAdjacentHTML('beforeend','<div class="s">'+(pg0?'vs Penganggaran '+M.tahun+' (tahap setara): '+M_(pg0):'arsip Penganggaran '+M.tahun+' belum ada')+'<br>vs DIPA akhir '+M.tahun+' ('+M_(pgD)+', pasca IJD/MYC/revisi): '+(pgD?sgn(g.pagu/pgD*100-100,1)+'%':'–')+'</div>');}
  var kr=[].slice.call(m.querySelectorAll('.card.kpi')).filter(function(k){return /rencana lelang/i.test((k.querySelector('.t')||{}).textContent||'');})[0];if(kr){var nl=G.filter(function(p){return p.lelang&&/\d/.test(p.lelang);}).length;kr.querySelector('.n').textContent=nl+' paket';if(!nl)kr.insertAdjacentHTML('beforeend','<div class="s">kolom rencana lelang belum diisi di iEmon</div>');}
  var kpg=[].slice.call(m.querySelectorAll('.card.kpi')).filter(function(k){return /^Pagu RKAKL/i.test((k.querySelector('.t')||{}).textContent||'');})[0];if(kpg&&!kpg.querySelector('.xlInd'))kpg.insertAdjacentHTML('beforeend','<div class="s xlInd">pagu indikatif (tahap penganggaran)</div>');
  var hU=[].slice.call(m.querySelectorAll('.card h3')).filter(function(h){return /^Usulan: ruas/.test(h.textContent);})[0];
  if(hU){var cu=hU.closest('.card'),kata27=g.paket.map(function(p){return xlKata(p.n);}),seen={},buang={non:0,dobel:0,ada:0};
    [].slice.call(cu.querySelectorAll('li')).forEach(function(li){var t=li.firstChild?li.firstChild.textContent||li.textContent:li.textContent,n=xlNorm(t).replace(/\s*\(TERAKHIR.*$/,'');
      if(/(LAPORAN|MONITORING|PENDAMPINGAN|COVID|SERTIFIKAT|PEMANTAUAN|PENYUSUNAN|SURVEY|SURVEI|PERENCANAAN|PENGAWASAN|LAYANAN|DUKUNGAN|E MONITORIN)/.test(n)){li.remove();buang.non++;return;}
      var kk=xlKata(n),kunci=kk.map(function(w){return w.replace(/[AEIOU]/g,'');}).sort().join('|');if(seen[kunci]){li.remove();buang.dobel++;return;}seen[kunci]=1;
      if(kk.length&&kata27.some(function(K){return kk.filter(function(w){return K.indexOf(w)>=0;}).length>=Math.min(2,kk.length);})){li.remove();buang.ada++;}});
    cu.insertAdjacentHTML('beforeend','<div class="note">Disaring v4.70: '+buang.non+' butir non-fisik, '+buang.dobel+' ejaan ganda, '+buang.ada+' ruas yang sudah ada di paket '+th+' tidak ditampilkan.</div>');if(!cu.querySelector('li'))cu.insertAdjacentHTML('beforeend','<div class="msg ok">Semua ruas lama sudah tercakup paket '+th+'.</div>');}
  var pk26={};M.paket.filter(function(p){return !p.lain;}).forEach(function(p){pk26[p.kode]=p;});var PP={};
  G.forEach(function(p){var q=pk26[p.k],k=q?ppkPendek(q.ppk):'Lainnya / baru';var o=PP[k]=PP[k]||{a:0,b:0};o.b+=p.pagu;});M.paket.filter(function(p){return !p.lain;}).forEach(function(p){var o=PP[ppkPendek(p.ppk)]=PP[ppkPendek(p.ppk)]||{a:0,b:0};o.a+=p.pagu||0;});
  var kd=Object.keys(pk26).concat(G.map(function(p){return p.k;})).filter(function(x,i,a){return a.indexOf(x)===i;}).sort(),g27={};G.forEach(function(p){g27[p.k]=(g27[p.k]||0)+p.pagu;});
  m.insertAdjacentHTML('beforeend','<div class="card" style="margin-top:12px"><h3>Pagu '+th+' vs '+M.tahun+' per PPK & per paket</h3><div class="grid g2"><div class="tbl"><table class="xhT"><tr><th>PPK</th><th class="r">'+M.tahun+' (M)</th><th class="r">'+th+' (M)</th><th class="r">Selisih</th></tr>'+
    Object.keys(PP).sort().map(function(k){var o=PP[k];return '<tr><td><b>'+esc(k)+'</b></td><td class="r">'+f2(o.a/1e9,2)+'</td><td class="r">'+f2(o.b/1e9,2)+'</td><td class="r '+(o.b<o.a?'neg':'')+'">'+(o.a?sgn(o.b/o.a*100-100,0)+'%':'baru')+'</td></tr>';}).join('')+'</table></div>'+
    '<div class="tbl" style="max-height:340px"><table class="xhT"><tr><th>Kode</th><th>Paket</th><th class="r">'+M.tahun+'</th><th class="r">'+th+'</th><th></th></tr>'+kd.map(function(k){var a=pk26[k],b=g27[k]||0,st=!a?'<span class="chip c-blue">baru</span>':!b?'<span class="chip c-bad">hilang</span>':b>(a.pagu||0)?'<span class="chip c-ok">naik</span>':'<span class="chip c-warn">turun</span>';
      return '<tr><td><b>'+k+'</b></td><td title="'+esc(a?a.nama:(G.filter(function(p){return p.k===k;})[0]||{}).n)+'">'+esc(a?a.nama:(G.filter(function(p){return p.k===k;})[0]||{}).n)+'</td><td class="r">'+(a?f2((a.pagu||0)/1e9,2):'–')+'</td><td class="r">'+(b?f2(b/1e9,2):'–')+'</td><td>'+st+'</td></tr>';}).join('')+'</table></div></div><div class="note">PPK paket '+th+' diambil dari kode paket yang sama di '+M.tahun+'; kode baru dikelompokkan "Lainnya / baru". Pagu '+M.tahun+' = DIPA akhir (termasuk IJD/MYC), jadi selisih juga mencerminkan dana tambahan sepanjang tahun.</div></div>');
  m.insertAdjacentHTML('beforeend','<div class="card" style="margin-top:12px"><h3>🗺 Peta rencana '+th+' – ruas berpaket vs lokasi rusak</h3><div id="xlRnMap" style="height:460px;border-radius:8px"></div><div id="xlRnInfo" class="note"></div></div>');
  setTimeout(function(){xlPetaRencana(G,th);},80);}catch(e){console.warn(e);}return r;};})(xhRencanaTulis);
if(typeof p24SipbjRencHtml==='function')xhRencanaTulis=(function(f){return function(){var r=f.apply(this,arguments);try{var m=el('main');if(m&&!el('p24Sp'))m.insertAdjacentHTML('beforeend',p24SipbjRencHtml(M.tahun+1));}catch(e){if(window.console)console.warn(e);}return r;};})(xhRencanaTulis);
/* SASANDO v6.44 - lazy-load Strip Map Engine (SMRender + SMExport) */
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
/* ================================================================ v7.11 butir 3 (PEMILIK, A-116): strip map sebagai jalan yang bisa disusuri per 100 m.
 * Laptop: jalan mendatar yang digulir ke samping. HP: jalan tegak yang digulir ke bawah. Truk selalu di tengah, keterangannya di atas.
 * IRI dan penanganan dari KON (sama dengan Kemantapan jalan), jembatan dari BMS, longsoran dari lsrGab. STA jembatan memakai cara strip map resmi (staDekat di ext_petalensa.js).
 * Format resmi Bina Marga tidak berubah: ext_strip.js dan stripMuat di 02.js. */
var SS={d:null,jam:0,tuju:null,tegak:false,px:24,pad:0,w:0};
var SS_P={RM:'#94A3B8',RK:'#5B8DB8',H:'#7A4FC0',Prev:'#0E7F86',Minor:'#D9489A',Mayor:'#8B2F8F',Rekon:'#4B1D6B'},SS_L={permanen:GYW.hijauT,semi:GYW.biru,sementara:GYW.emas,belum:GYW.merah,kosong:'#fff'};
function susurSta(m){m=Math.max(0,Math.round(m));return Math.floor(m/1000)+'+'+('00'+m%1000).slice(-3);}
function susurKm(v,n){return f2(v,n==null?1:n);}
/* semua isi satu ruas pada satu periode survei */
function susurData(id,per){var k=KON.ruas&&KON.ruas[id],r=ruasMeta()[id]||{id:id,nama:id},P=periodeList_().filter(function(p){return k&&k.v[p]&&k.v[p].some(function(v){return v>=0;});});if(!k||!P.length)return {id:id,r:r,kosong:1,P:P};if(P.indexOf(per)<0)per=P[P.length-1];
  var v=k.v[per],S=[],t=0,pg=(KON.prog&&KON.prog.d[id])||{},n=k.n,dr=((SMX.daftar||[]).filter(function(x){return x.id===id;})[0]||{}).lap;while(n>1&&!(v[n-1]>=0))n--;   /* survei lama ada yang lebih panjang (Kota Kefamenanu - Sp. Amol 19,2 km, kini 7,25 km): ruas berakhir di ujung survei ini */
  for(var i=0;i<n;i++){var l=k.l&&k.l[i]||100,s1=i===n-1&&per===P[P.length-1]&&dr?dr*1000-t:0;if(s1>0&&s1<=100)l=Math.round(s1);var q=v[i],z=pg[i]||null;S.push({l:l,v:q>=0?q:null,k:q>=0?kelasDari(q):null,p:z?z[0]:'',pn:z?z[1]:'',pe:z&&z[2]||''});t+=l;}
  var J=(PETA.jbt||[]).filter(function(j){return j.r===id;}).map(function(j){return {m:staDekat(id,j.lat,j.lon),j:j};}).filter(function(x){return x.m!=null&&x.m<t;}).sort(function(a,b){return a.m-b.m;}),L=lsrGab().filter(function(x){return x.rid===id;}).map(function(x){return {m:staDekat(id,+x.lat,+x.lon),t:x};}).filter(function(x){return x.m!=null&&x.m<t;}).sort(function(a,b){return a.m-b.m;});
  return {id:id,r:r,per:per,P:P,S:S,t:t,J:J,L:L,th:KON.prog&&KON.prog.tahun||'',n:S.length,km:S.reduce(function(a,s){return a+(s.v!=null&&s.v>80?s.l:0);},0)/1000};}
function susurDekat(A,m){var b=null;A.forEach(function(x){if(!b||Math.abs(x.m-m)<Math.abs(b.m-m))b=x;});return b;}
function susurJauh(x,m,hp){var d=Math.round((x.m-Math.floor(m/100)*100)/100)*100;return !d?'di sini':(Math.abs(d)>=1000?susurKm(Math.abs(d)/1000)+' km':Math.abs(d)+' m')+(d>0?(hp?' di bawah':' di depan'):(hp?' di atas':' di belakang'));}
function susurMat(id,m){var T=titikSta(id),h=Math.floor(m/100),p=T&&(T[h+1]||T[h]);if(!p)return null;var c=function(L,ok){var b=null,d=1e9;(L||[]).forEach(function(a){if(ok&&!ok(a))return;var z=plzKm(p,[a.lat,a.lon]);if(z<d){d=z;b=a;}});return b?{a:b,d:d}:null;};return {amp:c(PETA.amp,function(a){return /ok|segera/.test(ampStatus(a));}),q:c(PETA.quarry),p:p};}
/* deret segmen berkelas sama */
function susurDeret(S,f){var o=[];S.forEach(function(s,i){var k=f(s),z=o[o.length-1];if(z&&z.k===k){z.b=i+1;z.l+=s.l;}else o.push({a:i,b:i+1,l:s.l,k:k,s:s});});return o;}
function susurSebutLsr(x){return (x.t.p?f2(x.t.p,0)+' m, ':'Panjang belum diisi, ')+(x.t.st==='kosong'?'status belum diisi':LSR_N[x.t.st].toLowerCase());}

/* ---------- laptop: jalan mendatar */
function susurDatar(D,PX,PAD){var YR=158,HR=44,YB=250,HB=84,W=D.t/100*PX+2*PAD,X=function(m){return PAD+m/100*PX;},b=[],x1=X(D.t),i;
  b.push(gyR(0,0,W,YR,'#EAF2F8'),gyR(0,YR,W,YB-YR,'#F1E8D3'));
  D.L.forEach(function(x){var t=x.t,r=8+Math.min(16,Math.sqrt(t.p||0)*0.9),X0=X(x.m+50),y=YR-r*1.15,kos=t.st==='kosong';b.push('<path d="M'+gyN(X0-r*3.2)+' '+YR+'c'+gyN(r*1.6)+' 0 '+gyN(r*1.7)+' -'+gyN(r*2.5)+' '+gyN(r*3.2)+' -'+gyN(r*2.5)+'s'+gyN(r*1.6)+' '+gyN(r*2.5)+' '+gyN(r*3.2)+' '+gyN(r*2.5)+'z" fill="#D9C79E"/>',
    gK('<path d="M'+PLZ_BATU.map(function(q){return gyN(X0+q[0]*r)+' '+gyN(y+q[1]*r);}).join('L')+'Z" fill="'+SS_L[t.st]+'" stroke="'+(kos?GYW.abu:'#fff')+'" stroke-width="1.6"'+(kos?' stroke-dasharray="4 3"':'')+' stroke-linejoin="round"/>','Longsoran STA '+susurSta(x.m)+', '+susurSebutLsr(x).toLowerCase(),"plzKet('lsr','"+esc(t.id)+"')"));});
  b.push(gyR(X(0)-8,YR,x1-X(0)+16,HR,'#3A4556',3));susurDeret(D.S,function(s){return s.k;}).forEach(function(q){if(q.k)b.push(gyR(X(q.a*100),YR+5,q.l/100*PX+0.4,HR-10,KJL[q.k]));});
  b.push('<path d="M'+gyN(X(0))+' '+(YR+HR/2)+'H'+gyN(x1)+'" stroke="#fff" stroke-width="2.4" stroke-dasharray="16 12"/>');
  var ak=[-99,-99,-99];D.J.forEach(function(x){var j=x.j,X0=X(x.m+50),w=Math.max(12,Math.min(70,(j.p||4)/100*PX*3.2)),c=j.k==null?GYW.abu:KJ[j.k],bad=j.k>=3,s='<path d="M'+gyN(X0-w/2)+' '+(YR+HR)+'h'+gyN(w)+'l8 '+(YB-YR-HR-4)+'h-'+gyN(w+16)+'z" fill="#7DB3D6"/><path d="M'+gyN(X0-w/2)+' '+YR+'v-7H'+gyN(X0+w/2)+'v7M'+gyN(X0-w/2)+' '+(YR+HR)+'v7H'+gyN(X0+w/2)+'v-7" fill="none" stroke="'+c+'" stroke-width="'+(bad?4:2.4)+'"/>'+gyR(X0-w/2,YR-9,w,HR+50,'transparent');
    if(bad){var t=plzNama(j.n)+', nilai '+j.k,lw=pLebar(t,12,600)+18,bar=ak.findIndex(function(a){return X0-lw/2>a;});if(bar>=0){ak[bar]=X0+lw/2+6;var y=26+bar*26;s+='<path d="M'+gyN(X0)+' '+(YR-7)+'V'+(y+10)+'" stroke="'+c+'" stroke-width="1.4"/>'+gyR(X0-lw/2,y-11,lw,22,j.k>=4?'#991B1B':'#B45309',11)+gyT(X0,y+4.5,t,{z:12,w:600,c:'#fff',a:'middle'});}}
    b.push(gK(s,plzNama(j.n)+', STA '+susurSta(x.m)+(j.p?', bentang '+susurKm(j.p)+' m':'')+', '+(j.k==null?'belum ada nilai kondisi':KJN[j.k].toLowerCase()+' ('+j.k+')'),"plzKet('jbt','"+esc(j.id)+"')"));});
  for(i=0;i*1000<=D.t;i++){var xx=X(i*1000);b.push('<path d="M'+gyN(xx-9)+' '+YR+'v-26a9 9 0 0 1 18 0v26z" fill="#fff" stroke="'+GYW.navy+'" stroke-width="1.5"/><path d="M'+gyN(xx-9)+' '+(YR-18)+'v-8a9 9 0 0 1 18 0v8z" fill="'+GYW.emas+'" stroke="'+GYW.navy+'" stroke-width="1.5"/>',gyT(xx,YR-5,String(i),{z:12,w:700,c:GYW.navy,a:'middle'}));}
  b.push(gyR(0,YB,W,HB+58,'#fff'));var yi=function(v){return YB+HB-Math.min(20,v/10)*HB/20;};[4,8,12].forEach(function(g){b.push('<path d="M'+gyN(X(0))+' '+gyN(yi(g*10))+'H'+gyN(x1)+'" stroke="#B8C2D0" stroke-dasharray="'+(g===8?'7 4':'2 5')+'"/>');});
  D.S.forEach(function(s,j){if(s.v!=null)b.push(gyR(X(j*100)+3,yi(s.v),Math.max(2,PX*s.l/100-6),YB+HB-yi(s.v),KJL[s.k],2));});
  susurDeret(D.S,function(s){return s.p+'|'+s.pn;}).forEach(function(q){if(!q.s.p)return;var w=q.l/100*PX-2;b.push(gyR(X(q.a*100)+1,YB+HB+16,w,22,SS_P[q.s.p]||GYW.abu,4));var lw=pLebar(q.s.pn,12,600)+18;if(w>lw)for(var z=0;z<Math.max(1,Math.floor(w/900));z++)b.push(gyT(X(q.a*100)+10+z*900,YB+HB+31.5,q.s.pn,{z:12,w:600,c:q.s.p==='RM'?GYW.tinta:'#fff'}));});
  return gS(W,YB+HB+46,b,'Strip map '+plzNama(D.r.nama)+' dari STA 0+000 sampai '+susurSta(D.t)).replace('max-width:100%','max-width:none');}
/* ---------- HP: jalan tegak, STA naik ke bawah */
function susurTegakSvg(D,PY,PAD,W){var H=D.t/100*PY+2*PAD,Y=function(m){return PAD+m/100*PY;},xb=W<330?92:108,xr=xb+14,lr=W<330?50:58,xl=xr+lr+20,b=[gyR(0,0,W,H,'#F1E8D3'),gyR(0,0,xr-10,H,'#fff')],y1=Y(D.t),i,g=(xb-14)/20;
  [4,8,12].forEach(function(q){b.push('<path d="M'+gyN(xb-q*g)+' '+gyN(Y(0))+'V'+gyN(y1)+'" stroke="#B8C2D0" stroke-dasharray="'+(q===8?'7 4':'2 5')+'"/>');});b.push(gyR(xr,Y(0)-8,lr,y1-Y(0)+16,'#3A4556',3));
  D.S.forEach(function(s,j){if(s.v==null)return;var h=PY*s.l/100;b.push(gyR(xb-Math.min(20,s.v/10)*g,Y(j*100)+3,Math.min(20,s.v/10)*g,Math.max(2,h-6),KJL[s.k],2),gyR(xr+6,Y(j*100),lr-12,h+0.5,KJL[s.k]));});b.push('<path d="M'+gyN(xr+lr/2)+' '+gyN(Y(0))+'V'+gyN(y1)+'" stroke="#fff" stroke-width="2.4" stroke-dasharray="16 12"/>');
  var A=D.J.map(function(x){var j=x.j,y=Y(x.m+50),c=j.k==null?GYW.abu:KJ[j.k];b.push('<path d="M'+(xr-4)+' '+gyN(y-5)+'h'+(lr+8)+'M'+(xr-4)+' '+gyN(y+5)+'h'+(lr+8)+'" stroke="'+c+'" stroke-width="3.5"/>',gyR(xr+lr,y-4.5,W-xr-lr,9,'#7DB3D6'));return {y:y,t:plzNama(j.n),k:(j.p?susurKm(j.p).replace(/,0$/,'')+' m, ':'')+(j.k==null?'belum bernilai':'nilai '+j.k),c:c,bad:j.k>=3,js:"plzKet('jbt','"+esc(j.id)+"')"};}).concat(D.L.map(function(x){return {y:Y(x.m+50),t:'Longsoran'+(x.t.p?' '+f2(x.t.p,0)+' m':''),k:x.t.st==='kosong'?'Status belum diisi':LSR_N[x.t.st],c:SS_L[x.t.st],bad:x.t.st==='belum',ls:1,js:"plzKet('lsr','"+esc(x.t.id)+"')"};}));
  /* keterangan yang penting mendapat tempat lebih dulu; yang tidak muat tetap terlihat garisnya dan terbaca di atas saat truk melewatinya */
  var isi=[],muat=function(y){return !isi.some(function(z){return Math.abs(z-y)<42;});};A.sort(function(p,q){return (q.bad?2:q.ls?1:0)-(p.bad?2:p.ls?1:0)||p.y-q.y;}).forEach(function(q){var y=null;[0,20,-20,42,-42].some(function(d){var z=Math.max(22,q.y+d);if(muat(z)){y=z;return true;}});if(y==null)return;isi.push(y);var lb=W-xl-4;
    b.push(gK('<path d="M'+gyN(xr+lr+2)+' '+gyN(q.y)+'L'+xl+' '+gyN(y)+'" stroke="'+GYW.abu+'"/>'+gyR(xl,y-19,lb,38,'#fff',8,'',0,' stroke="'+(q.bad?GYW.merah:'#D5CBB2')+'" stroke-width="'+(q.bad?1.6:1)+'"')+'<circle cx="'+(xl+12)+'" cy="'+gyN(y)+'" r="5" fill="'+q.c+'" stroke="'+GYW.abu+'"/>'+gyT(xl+24,y-3,pMuat(q.t,12,600,lb-30),{z:12,w:600})+gyT(xl+24,y+12,pMuat(q.k,12,400,lb-30),{z:12,c:GYW.sub}),q.t+', '+q.k,q.js));});
  for(i=0;i*1000<=D.t;i++){var yy=Y(i*1000),x0=xr-34;b.push(gyR(x0,yy-11,40,22,'#fff',6,'',0,' stroke="'+GYW.navy+'" stroke-width="1.5"'),'<path d="M'+x0+' '+gyN(yy-5)+'a6 6 0 0 1 6-6h4v22h-4a6 6 0 0 1-6-6z" fill="'+GYW.emas+'" stroke="'+GYW.navy+'" stroke-width="1.5"/>',gyT(x0+25,yy+4.5,String(i),{z:13,w:700,c:GYW.navy,a:'middle'}));}
  return gS(W,H,b,'Strip map tegak '+plzNama(D.r.nama)+' dari STA 0+000 sampai '+susurSta(D.t));}

/* ---------- halaman */
function susurKecil(D){return '<svg aria-hidden="true" width="100%" height="22" viewBox="0 0 1000 22" preserveAspectRatio="none" style="display:block">'+susurDeret(D.S,function(s){return s.k;}).map(function(q){return q.k?'<rect x="'+gyN(q.a*100/D.t*1000)+'" y="0" width="'+gyN(Math.max(q.k==='RR'||q.k==='RB'?2.4:0,q.l/D.t*1000+0.3))+'" height="22" fill="'+KJL[q.k]+'"/>':'';}).join('')+'</svg>';}
function susurGambar(){var w=el('ssW'),D=SS.d;if(!w||!D)return;susurHenti();var hp=innerWidth<760,tb=function(t,js,on,id,mati){return '<button type="button" class="ssT'+(on?' on':'')+'"'+(id?' id="'+id+'"':'')+(mati?' disabled':'')+' onclick="'+js+'">'+t+'</button>';},rk=!(D.km>0);SS.tegak=hp;
  if(D.kosong){w.innerHTML='<div class="card"><h3>'+esc(plzNama(D.r.nama))+'</h3><div class="msg inf">Ruas ini belum punya data IRI per 100 m, jadi belum bisa disusuri.</div><div style="margin-top:8px"><button type="button" class="btn sm" onclick="stripGaya(\'resmi\')">Buka format resmi</button></div></div>';return;}
  var tR=tb('‹ '+(hp?'Rusak':'Rusak sebelumnya'),'susurRusak(-1)',0,'',rk)+(hp?tb('Jalankan','susurJalan()',1,'ssJ'):'')+tb((hp?'Rusak':'Rusak berikutnya')+' ›','susurRusak(1)',0,'',rk)+(hp?'':tb('Jalankan','susurJalan()',1,'ssJ')),per=D.P.length>1?'<label class="kpS"><span>Survei:</span><select aria-label="Periode survei IRI" onchange="SMX.ssPer=this.value;window._susurMuat()">'+D.P.slice().reverse().map(function(p){return '<option'+(p===D.per?' selected':'')+'>'+esc(p)+'</option>';}).join('')+'</select></label>':'';
  var kep='<div class="ssA"><div class="ssN"><h2>'+esc(plzNama(D.r.nama))+'</h2><p>'+esc(D.r.ppk||'')+', '+susurKm(D.t/1000,1)+' km, '+(D.km>0?'<b>'+susurKm(D.km)+' km rusak</b>':'semua mantap')+', '+D.J.length+' jembatan, '+D.L.length+' titik longsoran</p></div>'+(hp?'':per+tR)+'</div>';
  var inA='<div class="ssM">'+(hp?'':'<small>Truk di STA</small>')+'<b id="ssSta">0+000</b></div><div class="ssC"><b id="ssK"></b><small id="ssV"></small></div>',inB='<div><small>Penanganan '+esc(D.th)+'</small><b id="ssP"></b><small id="ssPe"></small></div><div><small>Jembatan terdekat</small><b id="ssB"></b><small id="ssBj"></small></div><div><small>Longsoran terdekat</small><b id="ssL"></b><small id="ssLj"></small></div><div><small>Material terdekat, garis lurus</small><b id="ssQ"></b><small id="ssQj"></small></div>';
  var truk=hp?'<svg class="ssTk" aria-hidden="true" width="34" height="46" viewBox="0 0 34 46" style="transform:rotate(180deg)"><rect x="3" y="0" width="28" height="13" rx="4" fill="#fff" stroke="'+GYW.navy+'" stroke-width="1.5"/><rect x="6" y="3" width="22" height="5" rx="1.5" fill="'+GYW.biru+'"/><rect x="2" y="13" width="30" height="32" rx="3" fill="'+GYW.biru+'" stroke="#fff" stroke-width="1.5"/></svg>':'<svg class="ssTk" aria-hidden="true" width="96" height="54" viewBox="0 0 32 18">'+pkIkon('t','#1F6FB8')+'</svg>';
  w.innerHTML='<div class="ss gC'+(hp?' ssHp':'')+'"><section class="card ssKr">'+kep+'<div class="ssI">'+inA+(hp?'':inB)+'</div></section><div class="ssB" id="ssB0"><div class="ssG" id="ssG" tabindex="0" role="region" aria-label="Gulir '+(hp?'ke bawah':'ke samping')+' untuk menyusuri jalan"></div><i class="ssGr" aria-hidden="true"></i>'+truk+(hp?'':'<span class="ssX" style="top:256px">Kekasaran jalan (IRI), makin tinggi makin kasar</span><span class="ssX" style="top:335px">Penanganan '+esc(D.th)+'</span>')+'</div>'+(hp?'<div class="ssTb">'+tR+'</div><section class="card ssKr"><div class="ssI ssI2">'+inB+'</div>'+per+'</section>':'')+
    '<div class="ssZ"><div><span>Seluruh ruas. '+(hp?'Sentuh':'Klik')+' untuk melompat.</span><span>'+susurKm(D.t/1000,1)+' km</span></div><button type="button" aria-label="Lompat ke titik lain di ruas" onclick="susurLompat(event,this)">'+susurKecil(D)+'<i id="ssJd"></i></button></div>'+
    '<div class="ssLg">'+KLS.map(function(k){return '<span><i style="background:'+KJL[k]+'"></i>'+KJLN[k]+'</span>';}).join('')+'<span>Patok kuning = kilometer</span><span>Biru = jembatan</span><span>'+(hp?'Kotak merah = rusak atau belum ditangani':'Batu = longsoran, merah belum ditangani')+'</span><span>Survei IRI '+esc(D.per)+'</span></div></div>';
  var g=el('ssG');if(hp){g.style.height=Math.max(320,Math.min(620,innerHeight-Math.round(g.getBoundingClientRect().top+scrollY)-128))+'px';SS.px=30;SS.pad=Math.round(g.clientHeight/2);SS.w=g.clientWidth;g.innerHTML=susurTegakSvg(D,SS.px,SS.pad,SS.w);var W=SS.w,xr=(W<330?92:108)+14,lr=W<330?50:58;w.querySelector('.ssTk').style.cssText+='left:'+(xr+lr/2-17)+'px;top:'+(SS.pad-46)+'px';}
  else{SS.px=24;SS.w=g.clientWidth;SS.pad=Math.round(SS.w/2);g.innerHTML=susurDatar(D,SS.px,SS.pad);}
  g.addEventListener('scroll',susurGulir,{passive:true});['wheel','touchstart','pointerdown','keydown'].forEach(function(e){g.addEventListener(e,function(){SS.tuju=null;susurHenti();},{passive:true});});
  var m=SMX.m;if(m==null||m>=D.t)m=Math.min(D.t/2,Math.max(0,(SS.pad-30)/SS.px*100));else m+=50;susurKe(m,true);susurTulis(m);}
function susurKe(m,langsung){var g=el('ssG');if(!g)return;var z=m/100*SS.px,k=SS.tegak?'scrollTop':'scrollLeft';if(langsung||Math.abs(g[k]-z)>1400||!pAnimBisa()){g[k]=z;return;}var o={behavior:'smooth'};o[SS.tegak?'top':'left']=z;g.scrollTo(o);}
function susurGulir(){var g=el('ssG');if(!g||!SS.d)return;var m=(SS.tegak?g.scrollTop:g.scrollLeft)/SS.px*100;m=Math.max(0,Math.min(SS.d.t-1,m));if(SS.tuju!=null&&Math.abs(SS.tuju-m)<60)SS.tuju=null;susurTulis(m);}
function susurTulis(m){var D=SS.d,s=function(i,t){var e=el(i);if(e&&e.textContent!==t)e.textContent=t;};if(!D||!el('ssSta'))return;SMX.m=m;SMX.hal=Math.floor(m/1500);var i=Math.min(D.n-1,Math.floor(m/100)),q=D.S[i],c=el('ssK'),w={B:['#166534','#DCFCE7'],S:['#7A5E00','#FEF3C7'],RR:['#9A3412','#FFEDD5'],RB:['#991B1B','#FEE2E2']}[q.k]||[GYW.sub,'#EEF1F5'];
  s('ssSta',susurSta(m));s('ssK',q.k?KJLN[q.k]:'Belum diukur');c.style.color=w[0];c.style.background=w[1];s('ssV',q.v!=null?'IRI '+f2(q.v/10,1):'');s('ssP',q.pn||'Tidak ada');s('ssPe',q.pe||'');
  var j=susurDekat(D.J,i*100),l=susurDekat(D.L,i*100),A=susurMat(D.id,m);s('ssB',j?plzNama(j.j.n)+(j.j.p?', '+susurKm(j.j.p).replace(/,0$/,'')+' m':'')+(j.j.k==null?'':', nilai '+j.j.k):'Tidak ada');s('ssBj',j?susurJauh(j,m,SS.tegak):'');s('ssL',l?susurSebutLsr(l):'Tidak ada');s('ssLj',l?susurJauh(l,m,SS.tegak):'');
  s('ssQ',A&&(A.amp||A.q)?[A.amp&&'AMP '+f2(A.amp.d,0)+' km',A.q&&'quarry '+f2(A.q.d,0)+' km'].filter(Boolean).join(', '):'Tidak ada data');s('ssQj',A&&A.amp?String(A.amp.a.nama||''):'');var z=el('ssJd');if(z)z.style.left='calc('+Math.round(m/D.t*1e4)/100+'% - 14px)';}
/* segmen rusak berikutnya atau sebelumnya: melompat ke awal deret rusak yang lain, bukan ke 100 m di sebelahnya */
function susurCari(D,m,arah){var R=susurDeret(D.S,function(s){return s.v!=null&&s.v>80?1:0;}).filter(function(q){return q.k;}),i=Math.floor(m/100);if(arah>0)return R.filter(function(q){return q.a>i;})[0]||null;return R.filter(function(q){return q.b<=i;}).pop()||null;}
function susurRusak(arah){var D=SS.d;if(!D)return;susurHenti();var q=susurCari(D,SS.tuju!=null?SS.tuju:SMX.m||0,arah);if(!q){toast('Tidak ada segmen rusak lagi '+(arah>0?'sampai akhir ruas.':'sampai awal ruas.'),2600);return;}SS.tuju=q.a*100+50;susurKe(SS.tuju);}
function susurLompat(e,b){susurHenti();var r=b.getBoundingClientRect(),D=SS.d;SS.tuju=null;susurKe(Math.max(0,Math.min(D.t-1,(e.clientX-r.left)/r.width*D.t)),true);}
function susurHenti(){if(SS.jam){cancelAnimationFrame(SS.jam);SS.jam=0;}var b=el('ssJ');if(b)b.textContent='Jalankan';}
function susurJalan(){var g=el('ssG');if(!g)return;if(SS.jam){susurHenti();return;}var k=SS.tegak?'scrollTop':'scrollLeft',b=el('ssJ'),t0=0,z=g[k];if(SMX.m>=SS.d.t-60)z=g[k]=0;if(b)b.textContent='Berhenti';
  var maju=function(t){if(!SS.jam||!g.isConnected){SS.jam=0;return;}if(t0)z+=Math.min(60,t-t0)*0.1;t0=t;g[k]=z;if(g[k]<z-2){susurHenti();return;}SS.jam=requestAnimationFrame(maju);};SS.jam=requestAnimationFrame(maju);}
window._susurMuat=function(){var w=el('ssW'),id=SMX.id;if(!w)return;if(!SS.d||SS.d.id!==id)w.innerHTML='<div class="card"><div class="load"><div class="spin"></div>Memuat data jalan…</div></div>';
  muatKP(function(){muatLsi(function(){if(VIEW!=='strip'||SMX.id!==id||!el('ssW'))return;if(PETA.kosong||KON.kosong){el('ssW').innerHTML='<div class="card"><div class="msg err">'+esc(PETA.kosong?PETA.err||'Data peta belum ada.':KON.err||'Data kondisi jalan belum ada.')+'</div></div>';return;}
    try{SS.d=susurData(id,SMX.ssPer||'');susurGambar();}catch(e){sasCatch('susur:'+id,e);el('ssW').innerHTML='<div class="card"><div class="msg err">Ruas ini gagal digambar.</div><button type="button" class="btn sm" onclick="stripGaya(\'resmi\')">Buka format resmi</button></div>';}});});};
(function(){var t=0;window.addEventListener('resize',function(){clearTimeout(t);t=setTimeout(function(){var g=el('ssG');if(VIEW==='strip'&&g&&SS.d&&(Math.abs(g.clientWidth-SS.w)>4||SS.tegak!==(innerWidth<760)))susurGambar();},180);});renderHook('pra',function(){if(SS.jam)susurHenti();},'susur');
  var s=document.createElement('style');s.textContent='.ss{display:flex;flex-direction:column;gap:12px}.ssKr{margin:0;padding:14px 18px}.ssA{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.ssN{flex:1 1 340px;min-width:0}.ssN h2{margin:0;font-size:20px;line-height:1.25;color:'+GYW.navy+'}.ssN p{margin:2px 0 0;font-size:14px;color:'+GYW.sub+'}.ssN p b{color:var(--bad)}.ssT{min-height:36px;padding:0 14px;border:1px solid var(--graf-abu);border-radius:999px;background:#fff;font:inherit;font-size:14px;font-weight:600;color:'+GYW.navy+';cursor:pointer}.ssT.on{background:'+GYW.navy+';border-color:'+GYW.navy+';color:#fff}.ssT:disabled{opacity:.45;cursor:default}.ssT:focus-visible,.ssG:focus-visible,.ssZ button:focus-visible{outline:3px solid #2E75B6;outline-offset:2px}'+
  '.ssI{display:grid;grid-template-columns:118px 132px minmax(110px,.7fr) repeat(3,minmax(0,1.2fr));gap:6px 18px;border-top:1px solid var(--line,#E3E8F0);margin-top:12px;padding-top:12px;min-height:78px;align-items:start}.ssI small{display:block;font-size:12px;line-height:1.4;color:'+GYW.sub+'}.ssI b{display:block;font-size:14px;line-height:1.35;text-wrap:pretty}.ssM b{font-size:28px;line-height:1.15;color:'+GYW.navy+';font-variant-numeric:tabular-nums}.ssC{padding-top:4px}.ssC b{display:inline-block;padding:5px 12px;border-radius:999px}.ssC small{padding:3px 0 0 12px}'+
  '.ssB{position:relative;border:1px solid var(--line,#E3E8F0);border-radius:10px;overflow:hidden;background:#fff}.ssG{overflow-x:auto;overflow-y:hidden;overscroll-behavior-x:contain}.ssG svg text{font-family:inherit}.ssGr{position:absolute;left:50%;top:0;height:380px;border-left:2px dashed '+GYW.navy+';pointer-events:none}.ssTk{position:absolute;left:calc(50% - 90px);top:146px;pointer-events:none}.ssX{position:absolute;left:10px;padding:1px 9px;border-radius:999px;background:rgba(255,255,255,.93);font-size:12px;font-weight:600;color:'+GYW.sub+';pointer-events:none}'+
  '.ssZ>div{display:flex;justify-content:space-between;font-size:14px;color:'+GYW.sub+'}.ssZ button{position:relative;display:block;width:100%;height:44px;padding:11px 0;border:0;background:none;cursor:pointer}.ssZ button i{position:absolute;top:7px;bottom:7px;width:28px;box-sizing:border-box;border:3px solid '+GYW.navy+';border-radius:6px;pointer-events:none}.ssLg{display:flex;flex-wrap:wrap;gap:6px 18px;font-size:14px;color:var(--side2)}.ssLg i{display:inline-block;width:13px;height:13px;border-radius:3px;margin-right:6px;vertical-align:-1px}'+
  '@media(max-width:1199px){.ssI{grid-template-columns:118px 132px repeat(2,minmax(0,1fr))}}.ssHp .ssKr{padding:12px 13px}.ssHp .ssN{flex-basis:100%}.ssHp .ssI{display:flex;align-items:center;gap:12px;min-height:0;margin-top:8px;padding-top:8px}.ssHp .ssM b{font-size:28px;min-width:104px}.ssHp .ssC{display:flex;align-items:center;padding:0}.ssHp .ssC b{white-space:nowrap}.ssHp .ssC small{font-size:14px;padding:0 0 0 10px;white-space:nowrap}.ssHp .ssI2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 14px;align-items:start;border:0;margin:0 0 12px;padding:0}.ssHp .ssG{overflow-x:hidden;overflow-y:auto;overscroll-behavior:auto contain;scrollbar-width:none}.ssHp .ssG::-webkit-scrollbar{display:none}.ssHp .ssGr{left:0;right:0;top:50%;height:0;border-left:0;border-top:2px dashed '+GYW.navy+'}.ssTb{display:flex;gap:8px}.ssTb .ssT{flex:1;min-height:44px;padding:0 6px}@media print{.ssTb,.ssZ{display:none}}';document.head.appendChild(s);})();
/* ===== v7.05 butir 18: halaman Diagnostik (admin), uji-diri, dan Uji Mendalam. Dipindah utuh dari src/08.js, dimuat saat Diagnostik dibuka ===== */
(function(){
  var CEK=[['beranda',['v55ExecBtn'],'Tombol Ringkasan Eksekutif (bilah atas)'],['keuangan',['v53Sp2dCard','v55Sp2dPlus','v53WhatIfCard'],'Detail SP2D · SP2D+ · What-If'],['kemantapan',['v55AsetRuas','v55IriDelta'],'Aset per Ruas · Delta IRI'],['posko',['v52NataruCard'],'Ringkasan Piket Nataru'],['dampak',['v52MigCard'],'Detail migrasi email (admin)']];
  function ringkas(){
    var L=[],t=function(s){L.push(s);};
    var adm=SES&&SES.peran==='admin';
    t('=== DIAGNOSTIK SASANDO (admin) · '+new Date().toLocaleString('id-ID')+' ===');
    t('Versi web: '+(typeof VERSI_WEB!=='undefined'?VERSI_WEB:'?')+' · server: '+((SES&&SES.vs)||'?')+' · data: '+((M&&M.versi)||'?')+' · TA: '+(M&&M.tahun)+' · PPK filter: '+PPK+' · menu aktif: '+VIEW);
    t('Waktu getModel: '+(SAS_DIAG.modelMs===null?'(belum tercatat – muat ulang aplikasi)':SAS_DIAG.modelMs+' ms'));
    var ids=[];MENU.forEach(function(g){g[1].forEach(function(v){ids.push(v[0]);});});
    var tanpa=ids.filter(function(v){return typeof V[v]!=='function';});
    t('Menu terdaftar: '+ids.length+' · tanpa penangan: '+(tanpa.length?tanpa.join(', '):'tidak ada'));
    t('--- Hitungan kunci ---');
    if(M){t('paket '+(M.paket||[]).length+' · item '+(M.item||[]).length+' · kontrak '+(M.kontrak||[]).length+' · ppk '+(M.ppk||[]).length);
      var nSp=0,nPaketSp=0;(M.paket||[]).forEach(function(p){var n=(p.daftarSp2d||[]).length;nSp+=n;if(n)nPaketSp++;});
      t('SP2D: '+nSp+' dokumen pada '+nPaketSp+' paket');
      var k=M.satker&&M.satker.kurva;t('Kurva satker: rk '+((k&&k.rk||[]).filter(function(x){return x!==null;}).length)+' bln · pk '+((k&&k.pk||[]).filter(function(x){return x!==null;}).length)+' bln (realisasi keuangan)');
      t('RPD SAKTI: '+((typeof XN_S!=='undefined'&&XN_S&&XN_S.pok&&XN_S.pok.pok&&XN_S.pok.pok.bulan)?'ada':'belum dimuat'));}
    t('Posko (PSK): '+((typeof PSK!=='undefined'&&PSK)?(function(){var P=pskL(),T=pskTitik(),H=P.map(function(p){return pskHitung(p,T);});var rn=H.reduce(function(a,h){return a+PSK_RW.reduce(function(b,j){return b+h.rawan[j].n;},0);},0),ln=H.reduce(function(a,h){return a+h.lub.n;},0);return P.length+' posko · '+rn+' titik rawan · '+ln+' lubang (per posko, sama dgn menu Posko)';})():'belum dimuat (buka menu Posko)'));
    t('Kondisi jalan (KON): '+((typeof KON!=='undefined'&&KON&&KON.ruas)?Object.keys(KON.ruas).length+' ruas · '+periodeList_().length+' periode':'belum dimuat (buka Kemantapan)')+' · PETA jbt '+((typeof PETA!=='undefined'&&PETA&&PETA.jbt)?PETA.jbt.length:'–')+' · lsr '+((typeof PETA!=='undefined'&&PETA&&PETA.lsr)?PETA.lsr.length:'–'));
    t('--- Kartu v6.56 di tampilan saat ini ---');
    CEK.forEach(function(c){if(c[0]===VIEW)t(c[2]+': '+c[1].map(function(i){return i+(document.getElementById(i)?' ✓':' ✗');}).join(' · '));});
    if(SAS_DIAG.uji){t('--- Hasil uji otomatis: hanya cek kartu ada ('+SAS_DIAG.uji.t+') ---');SAS_DIAG.uji.r.forEach(function(x){t(x);});}
    if(SAS_DIAG.uji63){t('--- Uji butir v6.63 ('+SAS_DIAG.uji63.t+') ---');SAS_DIAG.uji63.r.forEach(function(x){t(x);});}
    if(SAS_DIAG.uji64){t('--- Uji butir v6.64 ('+SAS_DIAG.uji64.t+') ---');SAS_DIAG.uji64.r.forEach(function(x){t(x);});}
    if(SAS_DIAG.uji65){t('--- Uji butir v6.65 ('+SAS_DIAG.uji65.t+') ---');SAS_DIAG.uji65.r.forEach(function(x){t(x);});}
    if(SAS_DIAG.um71){t('--- Uji Mendalam isi kartu ('+SAS_DIAG.um71.t+') ---');SAS_DIAG.um71.r.forEach(function(x){t(x);});}
    if(SAS_DIAG.uji71){t('--- Uji butir v6.71 ('+SAS_DIAG.uji71.t+') ---');SAS_DIAG.uji71.r.forEach(function(x){t(x);});}
    if(SAS_DIAG.sidik){t('--- Sidik TA 2021–2027 ('+SAS_DIAG.sidik.t+') ---');SAS_DIAG.sidik.r.forEach(function(x){t(x);});}
    if(SAS_DIAG.uji66){t('--- Uji butir v6.66 ('+SAS_DIAG.uji66.t+') ---');SAS_DIAG.uji66.r.forEach(function(x){t(x);});}
    if(SAS_DIAG.uji69){t('--- Uji butir v6.69 ('+SAS_DIAG.uji69.t+') ---');SAS_DIAG.uji69.r.forEach(function(x){t(x);});}
    ['sim1jan','uji70'].forEach(function(k){var d=SAS_DIAG[k];if(d){t('--- '+(k==='uji70'?'Uji butir v6.70':'Simulasi 1 Jan 2027')+' ('+d.t+') ---');d.r.forEach(function(x){t(x);});}});
    if(SAS_DIAG.uji68){t('--- Uji butir v6.68 ('+SAS_DIAG.uji68.t+') ---');SAS_DIAG.uji68.r.forEach(function(x){t(x);});}
    if(SAS_DIAG.uji67){t('--- Uji butir v6.67 ('+SAS_DIAG.uji67.t+') ---');SAS_DIAG.uji67.r.forEach(function(x){t(x);});}
    if(SAS_DIAG.uji2){t('--- Uji-diri semua menu ('+SAS_DIAG.uji2.t+') ---');SAS_DIAG.uji2.r.forEach(function(x){t(x);});}
    t('--- Error & catch senyap tertangkap ('+SAS_DIAG.err.length+') ---');
    SAS_DIAG.err.slice(-30).forEach(function(e){t(e.t+' ['+e.tag+'] '+e.m+(e.n>1?' (×'+e.n+')':''));});
    if(!SAS_DIAG.err.length)t('(tidak ada)');
    if(SAS_DIAG.paket){
      /* v6.59 butir 2: PAKET AUDIT – satu teks berisi semua yang dibutuhkan auditor; daftar menu dibaca dari MENU (otomatis mengikuti perubahan UI) */
      t('=== PAKET AUDIT v6.59 ===');
      t('Layar: '+window.innerWidth+'×'+window.innerHeight+' · peran: '+((SES&&SES.peran)||'?')+' · TA: '+(M&&M.tahun)+' · perangkat: '+String(navigator.userAgent||'').slice(0,90));
      var dm=[];MENU.forEach(function(g){g[1].forEach(function(v){dm.push(g[0]+' › '+(v[2]||v[0])+' ['+v[0]+']');});});
      t('Daftar menu dibaca dari aplikasi ('+dm.length+'): '+dm.join(' | '));
      var u=SAS_DIAG.uji2&&SAS_DIAG.uji2.r||[],nOk=u.filter(function(x){return x.charAt(0)==='✓';}).length,nBad=u.filter(function(x){return x.charAt(0)==='✗';}).length;
      var nSil=SAS_DIAG.err.reduce(function(a,e){return a+(e.n||1);},0);
      t('JSON: '+JSON.stringify({versiWeb:(typeof VERSI_WEB!=='undefined'?VERSI_WEB:null),versiServer:(SES&&SES.vs)||null,versiData:(M&&M.versi)||null,ta:M&&M.tahun,menu:dm.length,lulus:nOk,gagal:nBad,catchSenyap:nSil,paket:(M&&M.paket||[]).length,getModelMs:SAS_DIAG.modelMs,waktu:new Date().toISOString()}));
    }
    try{var sd=window._V62_SIDIK;t('--- Sidik jari vs versi sebelumnya (otomatis) ---');
      if(!sd)t('(belum dihitung – jalankan Paket audit / buka kartu Sidik jari)');
      else if(sd.galat)t('Gagal: '+sd.galat);
      else if(!sd.ada)t('Belum ada pembanding: sidik jari versi '+sd.versi+' baru direkam untuk TA '+sd.ta+'. Buka versi berikutnya sebagai admin, lalu jalankan lagi.');
      else{t('TA '+sd.ta+' · versi '+sd.lama+' ('+sd.tglLama+') → versi '+sd.versi+': '+(sd.sel.length?sd.sel.length+' selisih':'0 selisih – identik'));sd.sel.slice(0,40).forEach(function(x){t('  · '+x);});}
    }catch(e){sasCatch('08:v62SidikRingkas',e);}
    return L.join('\n');   /* v6.62: sebelumnya '\\n' (garis miring ganda) → teks Paket audit satu baris */
  }
  /* v6.63 butir 7: uji butir v6.63 dengan data nyata – hasil berupa teks yang bisa disalin; butir gagal tampil ✗ dengan penyebab */
  function uji63(){
    var r=[],gsr_=function(fn,args){return new Promise(function(res,rej){var q=google.script.run.withSuccessHandler(res).withFailureHandler(rej);q[fn].apply(q,args);});};
    SAS_DIAG.uji63={t:new Date().toLocaleTimeString('id-ID'),r:['berjalan…']};tampil();
    var akhir=function(){SAS_DIAG.uji63={t:new Date().toLocaleTimeString('id-ID'),r:r};tampil();};
    if(!(SES&&SES.peran==='admin')||typeof google==='undefined'){r.push('✗ uji butir v6.63 hanya untuk admin di aplikasi (bukan mode lokal)');akhir();return;}
    gsr_('ujiLapAkses',[CRED()]).then(function(x){var o=JSON.parse(x),H=o.hasil||[],I=o.ijd||[];
      var gj=H.filter(function(h){return !h.ok;});r.push((gj.length?'✗':'✓')+' butir 10/10a akses IJD per jenis akun: '+(H.length-gj.length)+'/'+H.length+' lulus'+(gj.length?' – '+gj.map(function(h){return h.jenis+': '+(h.cat||[]).join('; ');}).join(' | '):''));
      var gi=I.filter(function(h){return !h.ok;});r.push((gi.length?'✗':'✓')+' butir 10/10a gerbang IJD per jalur: '+(I.length-gi.length)+'/'+I.length+' lulus'+(gi.length?' – '+gi.map(function(h){return h.n+': '+(h.cat||[]).join('; ');}).join(' | '):'')+' · perlu dilengkapi: '+I.filter(function(h){return h.cek&&h.cek.length;}).length);
    }).catch(function(e){r.push('✗ ujiLapAkses gagal: '+pesanPolos(e));}).then(function(){
      var pk=(M&&M.paket||[]).filter(function(p){return p.kode;})[0];if(!pk){r.push('– butir 8 foto per TA: tidak ada paket');return;}
      var ta=(SES&&SES.taDaftar||[]).map(function(d){return d.th;}).filter(function(t){return t<=(+M.tahun||2026);}).slice(0,3);
      return Promise.all(ta.map(function(t){return gsr_('getFoto',[CRED(),pk.kode,t]).then(function(x){return {t:t,L:(JSON.parse(x).daftar||[]).map(function(f){return f.id;})};});})).then(function(A){
        var bocor=0;for(var i=0;i<A.length;i++)for(var j=i+1;j<A.length;j++)bocor+=A[i].L.filter(function(id){return A[j].L.indexOf(id)>=0;}).length;
        r.push((bocor?'✗':'✓')+' butir 8 foto dokumentasi per TA (paket '+pk.kode+'): '+A.map(function(a){return 'TA '+a.t+' '+a.L.length+' foto';}).join(' · ')+' · foto sama di >1 TA: '+bocor+' (harus 0)');
      });
    }).catch(function(e){r.push('✗ butir 8 uji foto gagal: '+pesanPolos(e));}).then(function(){
      try{var F=(typeof xcE==='function'&&xcE().foto)||null;if(!F||!F.paket){r.push('– butir 9 thumbnail iEmon: data foto progres TA '+(M&&M.tahun)+' belum terunduh (jalankan bookmark iEmon TA itu)');}
        else{var ks=Object.keys(F.paket),ada=0,tanpa=0;ks.forEach(function(k){(F.paket[k]||[]).forEach(function(v,i){if(v){ada++;var d=(F.f||{})[k];if(!(d&&d[i]&&d[i].f))tanpa++;}});});
          r.push((tanpa?'✗':'✓')+' butir 9 thumbnail iEmon TA '+(M&&M.tahun)+': '+(ada-tanpa)+'/'+ada+' slot foto punya nama berkas'+(tanpa&&F.x&&F.x.length?' · contoh sel: '+F.x.map(function(z){return z.k+'['+z.j+'] "'+z.raw+'"';}).join(' | '):''));}}catch(e){r.push('✗ butir 9 gagal dibaca: '+pesanPolos(e));}
      try{var d3=(SES&&SES.taDaftar||[]).filter(function(x){return x.def;})[0];r.push('✓ butir 3 TA default '+(d3?d3.th:'?')+': '+(d3&&d3.final?'dibekukan (spanduk tampil) '+(d3.fw||''):'belum dibekukan (spanduk muncul setelah tombol Bekukan)'));}catch(e){r.push('✗ butir 3: '+(e&&e.message||e));}
      r.push('ℹ butir 1 (pecah 08.js) ditunda ke v6.64 – peta ketergantungan: Audit/PETA_08JS_TAHAP3.md');
    }).then(akhir,akhir);
  }
  /* v6.64 butir 4: uji butir v6.64 dengan data nyata (teks yang bisa disalin; ✗ + penyebab) + sidik kartu Keuangan & Posko sebagai dasar pecah 08.js di v6.65 */
  function uji64(){
    var r=[],gsr_=function(fn,args){return new Promise(function(res,rej){var q=google.script.run.withSuccessHandler(res).withFailureHandler(rej);q[fn].apply(q,args);});};
    SAS_DIAG.uji64={t:new Date().toLocaleTimeString('id-ID'),r:['berjalan…']};tampil();
    var akhir=function(){SAS_DIAG.uji64={t:new Date().toLocaleTimeString('id-ID'),r:r};tampil();};
    if(!(SES&&SES.peran==='admin')||typeof google==='undefined'){r.push('✗ uji butir v6.64 hanya untuk admin di aplikasi (bukan mode lokal)');akhir();return;}
    var awal=VIEW,def=(SES&&SES.taDefault)||2026;
    try{var F=(typeof xcE==='function'&&xcE().foto)||null;
      if(!F||!F.paket)r.push('– butir 1 foto iEmon TA '+(M&&M.tahun)+': data foto progres belum terunduh (jalankan bookmark iEmon TA itu)');
      else{var ada=0,tanpa=0;Object.keys(F.paket).forEach(function(k){(F.paket[k]||[]).forEach(function(v,i){if(v){ada++;var d=(F.f||{})[k];if(!(d&&d[i]&&d[i].f))tanpa++;}});});
        r.push((ada&&tanpa/ada<=0.05?'✓':'✗')+' butir 1 foto iEmon TA '+(M&&M.tahun)+': '+(ada-tanpa)+'/'+ada+' slot punya nama berkas (lulus bila ≥ 95%; nama tanpa titik seperti …jpeg kini diterima)'+(tanpa&&F.x&&F.x.length?' · contoh sel: '+F.x.map(function(z){return z.k+'['+z.j+'] "'+z.raw+'"';}).join(' | '):''));}
    }catch(e){r.push('✗ butir 1 gagal dibaca: '+pesanPolos(e));}
    var D=(SES&&SES.taDaftar)||[],th=D.map(function(d){return d.th;});
    r.push('ℹ butir 7 pemilih TA: '+D.map(function(d){return d.th+(d.adaData?'':'(kosong)');}).join(' · '));
    var kurang=[];for(var y=2021;y<=def-3;y++)if(th.indexOf(y)<0)kurang.push(y);
    r.push((kurang.length?'⚠':'✓')+' butir 7 arsip 2021–'+(def-3)+(kurang.length?': belum ada di pemilih TA → '+kurang.join(', ')+' (login iEmon akun 498654 › bookmark › 📦 Arsip tahun lain)':': semua tahun ada di pemilih'));
    var arsip=D.filter(function(d){return d.th<def-2&&d.adaData;});
    var cekArsip=arsip.reduce(function(pr,d){return pr.then(function(){return gsr_('getModelTahun',[CRED(),d.th]).then(function(x){var m=JSON.parse(x);r.push(((m.paket||[]).length?'✓':'✗')+' butir 7 TA '+d.th+': '+(m.paket||[]).length+' paket (iEmon: 2021=100 · 2022=74 · 2023=103)');}).catch(function(e){r.push('✗ butir 7 TA '+d.th+' gagal: '+(e&&e.message||e));});});},Promise.resolve());
    cekArsip.then(function(){return gsr_('ujiLapAkses',[CRED()]).then(function(x){var o=JSON.parse(x),I=o.ijd||[],gi=I.filter(function(h){return !h.ok;});
      r.push((gi.length?'✗':'✓')+' butir 6 gerbang IJD per jalur: '+(I.length-gi.length)+'/'+I.length+' lulus'+(gi.length?' – '+gi.map(function(h){return h.n+': '+(h.cat||[]).join('; ');}).join(' | '):'')+' · perlu dilengkapi (QA data IJD): '+I.filter(function(h){return h.cek&&h.cek.length;}).length);
    }).catch(function(e){r.push('✗ butir 6 ujiLapAkses gagal: '+pesanPolos(e));});}).then(function(){
      var ks=['keuangan','posko'].filter(function(k){return typeof V[k]==='function';}),i=0;
      r.push('--- Sidik kartu (dasar pecah 08.js v6.65: setelah pindah, angka harus sama persis) TA '+(M&&M.tahun)+' ---');
      return new Promise(function(res){(function nx(){
        if(i>=ks.length){try{go(awal);}catch(e){sasCatch('uji64.balik',e);}res();return;}
        var k=ks[i++];try{go(k);}catch(e){r.push('✗ '+k+' pengecualian: '+pesanPolos(e));}
        setTimeout(function(){var m=el('main'),teks=(m&&m.innerText||'').replace(/\s+/g,' ').trim();
          r.push('· '+k+': '+(m?m.querySelectorAll('.card').length:0)+' kartu · '+teks.length+' huruf · '+(m&&m.querySelectorAll('.msg.err').length?'ADA pesan error':'tanpa pesan error'));nx();},3500);
      })();});
    }).then(akhir,akhir);
  }
  /* v6.65 butir 5: uji-diri butir 4 (pemilih TA), 7 (data tambahan TA arsip), 8 (versi model tiap TA), 9 (data IJD untuk peta kamera) + sidik kartu Keuangan/Posko (dasar pecah 08.js v6.66) */
  function uji65(){
    var r=[],gsr_=function(fn,args){return new Promise(function(res,rej){var q=google.script.run.withSuccessHandler(res).withFailureHandler(rej);q[fn].apply(q,args);});};
    SAS_DIAG.uji65={t:new Date().toLocaleTimeString('id-ID'),r:['berjalan…']};tampil();
    var akhir=function(){SAS_DIAG.uji65={t:new Date().toLocaleTimeString('id-ID'),r:r};tampil();};
    if(!(SES&&SES.peran==='admin')||typeof google==='undefined'){r.push('✗ uji butir v6.65 hanya untuk admin di aplikasi (bukan mode lokal)');akhir();return;}
    var awal=VIEW,def=(SES&&SES.taDefault)||2026,D=(SES&&SES.taDaftar)||[],th=D.map(function(d){return d.th;});
    var kurang=[];for(var y=2021;y<=def-3;y++)if(th.indexOf(y)<0)kurang.push(y);
    r.push((kurang.length?'✗':'✓')+' butir 4 pemilih TA memuat 2021–'+(def-3)+(kurang.length?' – hilang: '+kurang.join(', '):' (tahun tanpa data berlabel "belum dikirim": '+D.filter(function(d){return d.th<def&&!d.adaData;}).map(function(d){return d.th;}).join(', ')+')'));
    var arsip=D.filter(function(d){return d.th<def-2&&d.adaData;});
    var p7=arsip.reduce(function(pr,d){return pr.then(function(){return gsr_('getModelTahun',[CRED(),d.th]).then(function(x){var m=JSON.parse(x),ex=m.ekstra&&m.ekstra.iemonx,hal=ex&&ex.hal?Object.keys(ex.hal).filter(function(k){return ex.hal[k]&&ex.hal[k].data;}):[];
        r.push(((m.paket||[]).length?'✓':'✗')+' butir 7 TA '+d.th+': '+(m.paket||[]).length+' paket · data tambahan iEmon '+hal.length+' halaman terisi'+(hal.length?'':' (jalankan bookmark iEmon pada Pelaksanaan '+d.th+')'));}).catch(function(e){r.push('✗ butir 7 TA '+d.th+': '+(e&&e.message||e));});});},Promise.resolve());
    p7.then(function(){return gsr_('webStatusSemuaTA',[Object.assign(CRED(),{a:adm()})]).then(function(o){var tt=(o.baris||[]).filter(function(b){return b.sumber!=='kosong'&&b.sumber!=='persiapan'&&!b.final;}),lama=tt.filter(function(b){return b.v!==o.server;});
        r.push((lama.length?'⚠':'✓')+' butir 8 versi model tiap TA vs server v'+o.server+': '+(tt.length-lama.length)+'/'+tt.length+' sama'+(lama.length?' – tertinggal: '+lama.map(function(b){return b.th+'(v'+(b.v||'?')+')';}).join(', ')+' → Data › Perbarui › ⟳ Bangun ulang SEMUA TA':'')+' · otomatis '+(o.auto?'aktif':'MATI')+(o.status?' · antrean '+(o.status.selesai?'selesai':'berjalan')+' ('+esc(o.status.alasan||'')+')':''));
      }).catch(function(e){r.push('✗ butir 8 webStatusSemuaTA: '+pesanPolos(e));});}).then(function(){
      r.push('ℹ butir 9 peta kamera (pwa/lapangan.js) diuji di HP: buka SASANDO Lapangan › Kamera di titik IJD → garis IJD ungu tersorot, tanpa panah oranye ke jalan nasional (data IJD terunduh offline)');
      var ks=['keuangan','posko'].filter(function(k){return typeof V[k]==='function';}),i=0;
      r.push('--- Sidik kartu TA '+(M&&M.tahun)+' (pembanding tahap pecah 08.js v6.66: angka harus sama persis) ---');
      return new Promise(function(res){(function nx(){
        if(i>=ks.length){try{go(awal);}catch(e){sasCatch('uji65.balik',e);}res();return;}
        var k=ks[i++];try{go(k);}catch(e){r.push('✗ '+k+' pengecualian: '+pesanPolos(e));}
        setTimeout(function(){var m=el('main'),teks=(m&&m.innerText||'').replace(/\s+/g,' ').trim();
          r.push('· '+k+': '+(m?m.querySelectorAll('.card').length:0)+' kartu · '+teks.length+' huruf · '+(m&&m.querySelectorAll('.msg.err').length?'ADA pesan error':'tanpa pesan error'));nx();},3500);
      })();});
    }).then(akhir,akhir);
  }
  /* v6.66 butir 1: Sidik TA otomatis – 1 baris angka kunci per TA di pemilih (2021–2027), tanpa mengganti TA aktif; + uji kebocoran lintas-TA */
  function sidikTA(){
    var r=[],gsr_=function(fn,args){return new Promise(function(res,rej){var q=google.script.run.withSuccessHandler(res).withFailureHandler(rej);q[fn].apply(q,args);});};
    var mulai=function(){return new Date().toLocaleTimeString('id-ID');};
    SAS_DIAG.sidik={t:mulai(),r:['berjalan…']};tampil();
    var done=function(){SAS_DIAG.sidik={t:mulai(),r:r};tampil();};
    if(!(SES&&SES.peran==='admin')||typeof google==='undefined'){r.push('✗ Sidik TA hanya untuk admin di aplikasi (bukan mode lokal)');done();return Promise.resolve(r);}
    var def=(SES&&SES.taDefault)||2026,D=(SES&&SES.taDaftar)||[],S={};D.forEach(function(d){S[d.th]=1;});for(var y=2021;y<=def+1;y++)S[y]=1;
    var ths=Object.keys(S).map(Number).sort(function(a,b){return b-a;}),kodeTa={},rows=[],tot=Date.now();
    r.push('Pemilih TA berisi: '+D.map(function(d){return d.th+(d.adaData===0?'(belum dikirim)':'');}).join(' · ')+' · TA aktif sesi: '+(M&&M.tahun)+' · TA default server: '+def);
    var p=ths.reduce(function(pr,th){return pr.then(function(){return gsr_('webSidikTA',[Object.assign(CRED(),{a:adm(),th:th})]).then(function(o){rows.push(o);
        if(!o.ok){r.push('∅ TA '+th+' · sumber '+(o.sumber||'?')+' · tidak ada model'+(o.err?' ('+String(o.err).slice(0,80)+')':'')+' · '+o.detik+' dtk');return;}
        (o.kodeDaftar||[]).forEach(function(k){(kodeTa[k]=kodeTa[k]||[]).push(th);});
        var okTh=o.tahunModel===th,ppkX=o.paket>0&&(o.ppkBelum||0)>0.1*o.paket,bad=!okTh||o.kodeKembar>0||(o.namaBedaT5>0)||ppkX;
        r.push((bad?'✗ ':'✓ ')+'TA '+th+' · sumber '+o.sumber+' · paket '+o.paket+' · kontrak '+o.kontrak+' · item '+o.item+' · pagu Rp '+(o.pagu/1e9).toFixed(2)+' M · realisasi Rp '+(o.real/1e9).toFixed(2)+' M · keu '+(o.keu==null?'–':(+o.keu).toFixed(1)+'%')+' · fis '+(o.fis==null?'–':(+o.fis).toFixed(1)+'%')+' · tanpa PPK '+o.tanpaPpk+(o.ppkBelum!=null?' ('+(ppkX?'✗ ':'')+'belum dipetakan '+o.ppkBelum+')':'')+(o.namaBedaT5!=null?' · nama≠tabel iEmon '+o.namaBedaT5+'/'+o.namaCekT5:'')+(o.namaSamaDef!=null?' · nama=TA berjalan '+o.namaSamaDef:'')+(o.pfTak?' · fisik bulanan tak tersedia '+o.pfTak+' item':'')+' · kode kembar '+o.kodeKembar+(o.kodePisah&&o.kodePisah.length?' (dipisah: '+o.kodePisah.join(', ')+')':'')+' · data '+(o.tgl||'?')+' · v'+(o.versi||'?')+' · '+o.ukuranKB+' kB · '+o.detik+' dtk'+(okTh?'':' · ✗ penanda tahun model '+o.tahunModel+' ≠ TA '+th));
      }).catch(function(e){r.push('✗ TA '+th+': '+pesanPolos(e));});});},Promise.resolve());
    return p.then(function(){
      var sama=Object.keys(kodeTa).filter(function(k){return kodeTa[k].length>1;});
      r.push((sama.length?'ℹ':'✓')+' kebocoran lintas-TA: '+sama.length+' kode paket muncul di >1 TA'+(sama.length?' (wajar bila kontrak tahun jamak; contoh: '+sama.slice(0,5).map(function(k){return k+'→TA '+kodeTa[k].join('/');}).join(', ')+')':''));
      var kos=rows.filter(function(o){return !o.ok;}).map(function(o){return o.th;});
      r.push((kos.length?'ℹ':'✓')+' TA tanpa model: '+(kos.length?kos.join(', ')+' (pemilih menandainya "belum dikirim"/persiapan)':'tidak ada')+' · total '+Math.round((Date.now()-tot)/100)/10+' dtk · TA aktif pengguna tidak diubah');
      done();return r;
    });
  }
  /* v6.66 butir 5: uji-diri butir 1 (Sidik TA 2021–2027), butir 4 (pesan TA kosong), butir 7/8 (kamera: dicek di HP) + sidik kartu Keuangan/Posko (dasar pecah 08.js) */
  function uji66(){
    var r=[];SAS_DIAG.uji66={t:new Date().toLocaleTimeString('id-ID'),r:['berjalan…']};tampil();
    var akhir=function(){SAS_DIAG.uji66={t:new Date().toLocaleTimeString('id-ID'),r:r};tampil();};
    if(!(SES&&SES.peran==='admin')||typeof google==='undefined'){r.push('✗ uji butir v6.66 hanya untuk admin di aplikasi');akhir();return;}
    var awal=VIEW,def=(SES&&SES.taDefault)||2026;
    sidikTA().then(function(){var S=(SAS_DIAG.sidik&&SAS_DIAG.sidik.r)||[],gagal=S.filter(function(x){return x.charAt(0)==='✗';}).length,ok=S.filter(function(x){return x.charAt(0)==='✓'&&/ TA \d{4} /.test(x);}).length;
      r.push((gagal?'✗':'✓')+' butir 1 Sidik TA: '+ok+' TA sehat · '+gagal+' bermasalah (rincian di bagian "Sidik TA" di atas)');
      r.push((typeof taKosongNote==='function'?'✓':'✗')+' butir 4 pesan "tidak tersedia di iEmon TA ini" terpasang pada menu Prognosis, Capaian output, Rapor kinerja RO (buka TA arsip 2021–2023 tanpa data tambahan untuk melihatnya)');
      r.push('ℹ butir 7 & 8 (kamera) diuji di HP: (7) titik Kupang −10,157123; 123,610722 → cap memuat ruas nasional terdekat TANPA kata IJD; STA 0+600 IJD Maukumu–Webutak tetap IJD · (8) kontrol zoom/Foto-Video/Progres satu baris, palet tidak menutupi preview (tegak & mendatar)');
      var ks=['keuangan','posko'].filter(function(k){return typeof V[k]==='function';}),i=0;
      r.push('--- Sidik kartu TA '+(M&&M.tahun)+' (pembanding tahap pecah 08.js: angka harus sama persis) ---');
      return new Promise(function(res){(function nx(){
        if(i>=ks.length){try{go(awal);}catch(e){sasCatch('uji66.balik',e);}res();return;}
        var k=ks[i++];try{go(k);}catch(e){r.push('✗ '+k+' pengecualian: '+pesanPolos(e));}
        setTimeout(function(){var m=el('main'),teks=(m&&m.innerText||'').replace(/\s+/g,' ').trim();
          r.push('· '+k+': '+(m?m.querySelectorAll('.card').length:0)+' kartu · '+teks.length+' huruf · '+(m&&m.querySelectorAll('.msg.err').length?'ADA pesan error':'tanpa pesan error'));nx();},3500);
      })();});
    }).then(akhir,function(e){r.push('✗ uji66 gagal: '+pesanPolos(e));akhir();});
  }
  /* v6.67 butir 7: uji-diri butir 1 (banner & pemilih TA = TA aktif), 2 (guard null xmTerpisah), 3 (pramuat Strip map), 5 (foto bertahap) */
  /* v6.70 butir 2: simulasi 1 Januari 2027 (hanya baca) · butir 5: uji butir 1–4 */
  function sim70(judul,kunci,penuh){
    var r=[];SAS_DIAG[kunci]={t:new Date().toLocaleTimeString('id-ID'),r:['berjalan…']};tampil();
    var akhir=function(){SAS_DIAG[kunci]={t:new Date().toLocaleTimeString('id-ID'),r:r};tampil();};
    if(!(SES&&SES.peran==='admin')||typeof google==='undefined'){r.push('✗ '+judul+' hanya untuk admin di aplikasi');akhir();return;}
    var gsr_=function(fn,args){return new Promise(function(res,rej){var q=google.script.run.withSuccessHandler(res).withFailureHandler(rej);q[fn].apply(q,args);});};
    gsr_('webSimulasi1Jan',[Object.assign(CRED(),{a:adm()})]).then(function(o){
      var L=o.tLama||{},B=o.tBaru||{};
      r.push('ℹ TA default sekarang: '+o.def+' · referensi tanpa tahun = milik TA '+o.ref+' ('+o.umum+' baris; bertanda tahun '+o.bertanda+')');
      r.push((o.aturanOk?'✓':'✗')+' butir 1: baris tanpa tahun berlaku di TA '+o.ref+' saja, tidak ikut pindah ke TA '+(o.ref+1));
      if(L.ada)r.push((L.namaSamaRef===L.berNamaRef?'✓':'✗')+' butir 1 TA '+L.th+': '+L.paket+' paket · nama sesuai referensi '+L.namaSamaRef+'/'+L.berNamaRef+' · PPK belum dipetakan '+L.belum);
      else r.push('✗ butir 1 TA '+o.ref+': model tidak terbaca '+(L.err||''));
      if(B.ada)r.push(((B.pakaiRef||[]).length===0?'✓':'✗')+' butir 1 TA '+B.th+': '+B.paket+' paket · PPK diambil dari referensi TA '+o.ref+' = '+(B.pakaiRef||[]).length+((B.pakaiRef||[]).length?' ('+B.pakaiRef.slice(0,8).join(', ')+'; bangun ulang TA '+B.th+')':'')+' · nama sama dengan TA '+o.ref+' '+B.namaSamaRef+' (wajar) · PPK belum dipetakan '+B.belum+(B.belum?' (isi lewat Plot PPK)':''));
      else r.push('ℹ butir 1 TA '+(o.ref+1)+': belum ada model');
      barisSumber71(o,r);
      /* v6.74 butir 2 */
      if(o.jadwal)r.push((o.jadwal.aktif?'ℹ':'✗')+' TA default otomatis: '+(o.jadwal.aktif?'pindah ke TA '+o.jadwal.th+' pada '+o.jadwal.tgl:'jadwal mati')+(o.jadwal.st==='gagal'?' · terakhir gagal: '+o.jadwal.ket:''));
      (o.syarat||[]).forEach(function(x){r.push((x.ok?'✓':'✗')+' syarat pindah: '+x.n+' ('+(x.ket||'')+')');});
      (o.fase||[]).forEach(function(x){r.push('ℹ '+x.tgl+': TA default '+x.def+' · '+Object.keys(x.fase).map(function(t){return 'TA '+t+' '+x.fase[t];}).join(' · ')+(x.ulang.length?' · dibangun ulang: TA '+x.ulang.join(', '):''));});
      return gsr_('getLapUjiBatas',[CRED()]).then(function(j){var u=typeof j==='string'?JSON.parse(j):j;
        (u.skenario||u.sk||[]).forEach(function(x){r.push((x.lulus?'✓':'✗')+' butir 2 Lapangan '+x.label+' ('+x.tanggal+'): akun terkunci '+x.terkunci+' · normal '+x.normal);});
      }).catch(function(e){r.push('✗ butir 2 simulasi akun Lapangan: '+pesanPolos(e));});
    }).then(function(){
      if(!penuh)return;
      var sal=[];(M.paket||[]).forEach(function(p){if(p.jktr!==undefined&&/^Kontraktual/.test(p.kel||''))sal.push(p.jktr||'');});
      r.push(sal.length?'ℹ butir 4 TA '+M.tahun+': jenis kontrak terisi '+sal.filter(Boolean).length+' dari '+sal.length+' paket kontraktual':'ℹ butir 4: pilih TA arsip (mis. 2024) yang sudah dibangun ulang, lalu jalankan lagi');
      r.push('ℹ butir 3: cek di layar – funnel Pengadaan cocok dengan tabel, KIBIMA tanpa peringatan 1040 hari, status SW di Pasang di HP');
    }).then(akhir,function(e){r.push('✗ '+judul+' gagal: '+pesanPolos(e));akhir();});
  }
  /* v6.69 butir 5/11: uji butir 7–10 – nama paket TA arsip = tabel iEmon tahun itu, PPK terpetakan, kurva fisik tidak datar, dasar kelompok */
  function uji69(){
    var r=[];SAS_DIAG.uji69={t:new Date().toLocaleTimeString('id-ID'),r:['berjalan…']};tampil();
    var akhir=function(){SAS_DIAG.uji69={t:new Date().toLocaleTimeString('id-ID'),r:r};tampil();};
    if(!(SES&&SES.peran==='admin')||typeof google==='undefined'){r.push('✗ uji butir v6.69 hanya untuk admin di aplikasi');akhir();return;}
    var def=(SES&&SES.taDefault)||2026,TH=[],i=0;for(var y=def-1;y>=2021;y--)TH.push(y);
    var gsr_=function(fn,args){return new Promise(function(res,rej){var q=google.script.run.withSuccessHandler(res).withFailureHandler(rej);q[fn].apply(q,args);});};
    var p=TH.reduce(function(pr,t){return pr.then(function(){return gsr_('webSidikTA',[Object.assign(CRED(),{a:adm(),th:t})]).then(function(o){
      if(!o.ok){r.push('ℹ TA '+t+': tidak ada model');return;}
      if(o.namaBedaT5!=null)r.push((o.namaBedaT5===0?'✓':'✗')+' butir 7 TA '+t+': nama paket sama dengan tabel iEmon tahun itu ('+o.namaBedaT5+' selisih dari '+o.namaCekT5+' kode)');
      else r.push('ℹ butir 7 TA '+t+': tidak ada 5 tabel arsip pembanding · nama sama dengan TA berjalan '+o.namaSamaDef+' dari '+o.paket+' paket (periksa manual: nama IJD/Maukumu/Bukapiting/Kilobesa/Lelone tidak boleh ada)');
      var pb=o.paket?Math.round(100*(o.paket-(o.ppkBelum||0))/o.paket):0;
      r.push((pb>=90?'✓':'✗')+' butir 8 TA '+t+': PPK terpetakan '+pb+'% ('+(o.ppkBelum||0)+' belum dipetakan dari '+o.paket+' paket; target ≥ 90% – lengkapi lewat Plot PPK)');
      r.push((o.pfTak?'ℹ':'✓')+' butir 9 TA '+t+': item tanpa riwayat fisik bulanan '+(o.pfTak||0)+(o.pfTak?' (kurva fisik tidak digambar, ada catatan)':''));
      r.push('ℹ butir 10 TA '+t+': kelompok paket '+JSON.stringify(o.kelHitung||{}));
    }).catch(function(e){r.push('✗ TA '+t+': '+pesanPolos(e));});});},Promise.resolve());
    p.then(akhir);
  }
  function uji68(){
    var r=[];SAS_DIAG.uji68={t:new Date().toLocaleTimeString('id-ID'),r:['berjalan…']};tampil();
    var akhir=function(){SAS_DIAG.uji68={t:new Date().toLocaleTimeString('id-ID'),r:r};tampil();};
    if(!(SES&&SES.peran==='admin')){r.push('✗ uji butir v6.68 hanya untuk admin');akhir();return;}
    var def=(SES&&SES.taDefault)||2026,TH=[2021,2022,2023],i=0;
    google.script.run.withSuccessHandler(function(res){
      try{var D=JSON.parse(res),M2={};(D.daftar||[]).forEach(function(x){M2[x.th]=x;});
        TH.forEach(function(t){var x=M2[t];if(!x){r.push('ℹ butir 4 TA '+t+': tidak ada di matriks');return;}
          var ie=x.iemon||{};r.push((ie.ada?'✓':'✗')+' butir 4 Multi-TA TA '+t+': iEmon '+(ie.ada?('ada'+(ie.nPaket?' '+ie.nPaket+' pkt':'')+(ie.arsip?' (arsip)':'')):'Belum ada (harus ada bila Sidik TA menunjukkan paket)'));});
      }catch(e){r.push('✗ butir 4 gagal baca matriks: '+pesanPolos(e));}
      var lanjut=function(){
        if(i>=TH.length){r.push('ℹ butir 1 (P0): setelah bookmark ulang, jumlah paket TA 2021 tidak boleh turun ke 0 – cek Sidik TA; pesan "dipertahankan" muncul di laporan bookmark bila kiriman kosong');akhir();return;}
        var t=TH[i++];
        google.script.run.withSuccessHandler(function(j){
          try{var m=JSON.parse(j||'null');if(!m){r.push('ℹ butir 3 TA '+t+': tidak ada model');}else r.push((+m.tahun===t?'✓':'✗')+' butir 3 penanda tahun model TA '+t+' = '+m.tahun+' · '+((m.paket||[]).length)+' paket');}catch(e){r.push('✗ butir 3 TA '+t+': '+(e&&e.message||e));}
          lanjut();
        }).withFailureHandler(function(e){r.push('✗ butir 3 TA '+t+': '+((e&&e.message)||e));lanjut();}).getModelTahun(CRED(),t);
      };lanjut();
    }).withFailureHandler(function(e){r.push('✗ infoMultiTA gagal: '+((e&&e.message)||e));akhir();}).infoMultiTA(CRED());
  }
  function uji67(){
    var r=[],def=(SES&&SES.taDefault)||2026;SAS_DIAG.uji67={t:new Date().toLocaleTimeString('id-ID'),r:['berjalan…']};tampil();
    var akhir=function(){SAS_DIAG.uji67={t:new Date().toLocaleTimeString('id-ID'),r:r};tampil();};
    if(!(SES&&SES.peran==='admin')){r.push('✗ uji butir v6.67 hanya untuk admin');akhir();return;}
    try{var tgt=String((+XL_TA)||def),sel=el('xlTA'),lbl=document.querySelector('#xlTAWrap .xlTaLbl');
      var okSel=sel&&String(sel.value)===tgt,okLbl=lbl&&lbl.textContent.replace(/\s+/g,' ').trim()==='TA '+tgt;
      r.push((okSel&&okLbl?'✓':'✗')+' butir 1 pemilih TA = TA aktif ('+tgt+'): dropdown '+(sel?sel.value:'–')+' · label "'+(lbl?lbl.textContent:'–')+'" · M.tahun '+(M&&M.tahun)+(+((M&&M.tahun)||0)!==+tgt?' (model berbeda dari pilihan – periksa Sidik TA)':''));
      r.push('ℹ butir 1 ulangi manual: pilih TA 2023, 2022, 2021 lalu jalankan uji ini lagi – dropdown & label harus tetap TA yang dipilih setelah data tampil');}catch(e){r.push('✗ butir 1 gagal: '+pesanPolos(e));}
    try{var n=(SAS_DIAG.err||[]).filter(function(x){return /06:1098/.test(JSON.stringify(x));}).length;
      r.push((typeof xmTerpisah==='function'&&n===0?'✓':'✗')+' butir 2 catch "06:1098" (Pemakaian & Dampak) tercatat '+n+'× di sesi ini (harus 0 setelah menu Pemakaian & Dampak dibuka & ditinggalkan cepat)');}catch(e){r.push('✗ butir 2 gagal: '+pesanPolos(e));}
    try{var sm=window.SMX||{},k=Object.keys(sm.cache||{});
      r.push('ℹ butir 3 Strip map: daftar '+(localStorage.getItem('sasando_sm_daftar_v1')?'ada di perangkat':'belum')+' · tata letak '+(localStorage.getItem('sasando_sm_layout_v1')?'ada':'belum')+' · ruas ter-cache '+k.length+' · pramuat '+(window._SM_PRA||'belum jalan')+' → buka menu Strip map lalu ukur detik muat (target < 5 dtk; ambang Uji-diri 9 dtk)');}catch(e){r.push('✗ butir 3 gagal: '+pesanPolos(e));}
    try{r.push((typeof XL_FLN==='number'&&XL_FLN>=60?'✓':'✗')+' butir 5 foto lapangan bertahap: halaman '+XL_FLN+' foto · '+((XL_FL&&XL_FL.foto)?XL_FL.foto.length+' foto dimuat':'galeri belum dibuka (buka Kamera & Foto lapangan › Muat Galeri, harus ≤ '+XL_FLN+' kartu/baris + tombol "Tampilkan 60 foto lagi")'));}catch(e){r.push('✗ butir 5 gagal: '+pesanPolos(e));}
    r.push('ℹ butir 4 pecah Keuangan DITUNDA → v6.68 (lihat UPGRADE); sidik kartu pembanding tetap dari ▶ Uji butir v6.66');
    akhir();
  }
  function uji(){
    var r=[],i=0,awal=VIEW;SAS_DIAG.uji={t:new Date().toLocaleTimeString('id-ID'),r:['berjalan…']};tampil();
    (function nx(){
      if(i>=CEK.length){SAS_DIAG.uji={t:new Date().toLocaleTimeString('id-ID'),r:r};try{go('tentang');}catch(e){/*ok:pencatat diagnostik tidak boleh memanggil dirinya*/}setTimeout(function(){TENTANG_TAB='tentang';V.diagnostik();},900);return;}
      var c=CEK[i++];try{go(c[0]);}catch(e){sasCatch('uji.go '+c[0],e);}
      setTimeout(function(){r.push((c[2])+' ['+c[0]+']: '+c[1].map(function(id){return id+(document.getElementById(id)?' ✓':' ✗');}).join(' · '));nx();},3500);
    })();
  }
  var UJI_LEWAT={diagnostik:1,pasang:1,keluar:1};
  function cekSilang(){
    var r=[],t=function(s){r.push(s);};
    try{
      if(M&&M.paket){
        var pk=(M.paket||[]).filter(function(p){return !p.lain;}),sPPK={};pk.forEach(function(p){var k=ppkPendek(p.ppk);sPPK[k]=(sPPK[k]||0)+1;});
        t('[cek] paket aktif per PPK (sama dengan kartu Kelengkapan data lapangan): '+Object.keys(sPPK).sort().map(function(k){return k+'='+sPPK[k];}).join(' · ')+' · total '+pk.length+(pk.length?' ✓':' ✗ (0 paket)'));
        var S=M.satker||{},sisaSat=Math.max(0,(S.pagu||0)-(S.real||0)),sisaPkt=pk.reduce(function(a,p){return a+Math.max(0,(+p.pagu||0)-(+p.real||0));},0);
        var lel=typeof gLelang==='function'?Math.min(sisaSat,gLelang(pk)):0,bisaSat=Math.max(0,sisaSat-lel),bisaPkt=Math.max(0,sisaPkt-lel);   /* v7.08 butir 11 (T-02 v7.07): samakan rumus dengan Keuangan › Kebutuhan serapan (kurangi sisa lelang) */
        var LJ=sasLajuInfo(bisaSat,M.tahun),LP=sasLajuInfo(bisaPkt,M.tahun),bedaPct=sisaSat?Math.abs(sisaSat-sisaPkt)/sisaSat*100:0;
        var fmL=typeof gRpS==='function'?gRpS:function(v){return f2(v/1e9,2)+' M';};
        t('[cek] laju/hari kalender: satker '+fmL(LJ.perHari)+' ('+LJ.hariKal+' hari) vs jumlah paket '+fmL(LP.perHari)+(lel?' · sisa lelang '+fmL(lel):'')+' · selisih sisa '+f2(bedaPct,1)+'% '+(bedaPct<=1?'✓':'⚠ kartu Beranda (jumlah paket) dan Keuangan (satker) bisa berbeda'));
      }
      if(typeof PSK!=='undefined'&&PSK&&typeof pskL==='function'){var P=pskL(),T=pskTitik(),H=P.map(function(p){return pskHitung(p,T);});var rn=H.reduce(function(a,h){return a+PSK_RW.reduce(function(b,j){return b+h.rawan[j].n;},0);},0),ln=H.reduce(function(a,h){return a+h.lub.n;},0);t('[cek] posko: '+P.length+' posko · '+rn+' rawan · '+ln+' lubang (sumber: pskHitung, sama dengan Posko/Nataru)');}
      if(window._LAP_TOTAL)t('[cek] akun lapangan '+window._LAP_TOTAL.akun+' ('+window._LAP_TOTAL.bertaut+' email + '+window._LAP_TOTAL.tanpaEmail+' tanpa) · foto '+window._LAP_TOTAL.foto+' (sama dengan Pemakaian bila lapRingkas_ dipakai)');else t('[cek] akun/foto lapangan: buka Pemakaian dulu agar angka termuat');
      if(window._JS&&window._JS.L){var nb=window._JS.L.filter(function(j){return !j.ins||j.k==null;}).length,nm=window._JS.L.filter(function(j){return j.k!=null&&j.k<=2;}).length;t('[cek] jembatan: '+window._JS.L.length+' · belum lengkap '+nb+' · mantap '+nm+(nb===nm&&nb>0?' ⚠ dua angka sama persis – periksa rumus':' ✓'));}else t('[cek] jembatan: buka menu Kondisi jembatan dulu');
    }catch(e){t('[cek] GAGAL: '+pesanPolos(e));sasCatch('cekSilang',e);}
    return r;
  }
  function ujiSemua(){
    var ids=[];MENU.forEach(function(g){g[1].forEach(function(v){if(!UJI_LEWAT[v[0]]&&typeof V[v[0]]==='function')ids.push([v[0],v[2]||v[0]]);});});if(typeof V.pengingat==='function'&&pgBoleh())ids.push(['pengingat','Data › Pengingat WA']);
    var awal=VIEW,r=[],i=0,t0=Date.now(),nGagal=0;
    try{if(window._v62SidikAuto)window._v62SidikAuto();}catch(e){sasCatch('08:v62SidikAuto0',e);}   /* v6.62 butir 4 */
    SAS_DIAG.uji2={t:new Date().toLocaleTimeString('id-ID'),r:['berjalan… 0/'+ids.length]};tampil();
    (function nx(){
      var p=el('dgTeks');if(p)p.textContent=ringkas();
      if(i>=ids.length){
        r.unshift('Ringkasan: '+(ids.length-nGagal)+'/'+ids.length+' menu lulus · '+nGagal+' gagal · '+Math.round((Date.now()-t0)/1000)+' detik');
        cekSilang().forEach(function(x){r.push(x);});
        SAS_DIAG.uji2={t:new Date().toLocaleTimeString('id-ID'),r:r};
        try{go('tentang');}catch(e){sasCatch('ujiSemua.balik',e);}setTimeout(function(){TENTANG_TAB='tentang';V.diagnostik();if(SAS_DIAG.paket){SAS_DIAG.paket=false;var _sd=function(){try{_salin55(ringkas(),'✓ Paket audit (+ Sidik TA 2021–2027) disalin.');}catch(e){sasCatch('paket.salin',e);}};try{sidikTA().then(_sd,_sd);}catch(e){sasCatch('paket.sidik',e);_sd();}}},900);return;}
      var c=ids[i++],err0=SAS_DIAG.err.length,n0=SAS_DIAG.err.reduce(function(a,e){return a+(e.n||1);},0),ts=Date.now(),ex='';
      try{go(c[0]);}catch(e){ex=String(e&&e.message||e);sasCatch('ujiSemua.go '+c[0],e);}
      var diam=0,tunggu=0;
      var iv=setInterval(function(){
        tunggu+=250;var m=el('main'),sibuk=m&&m.querySelector('.spin,.load');
        diam=sibuk?0:diam+1;
        if(diam>=2||tunggu>=9000){clearInterval(iv);
          var teks=(m&&m.innerText||'').replace(/\s+/g,' ').trim(),nKartu=m?m.querySelectorAll('.card').length:0,nErr=m?m.querySelectorAll('.msg.err').length:0;
          var n1=SAS_DIAG.err.reduce(function(a,e){return a+(e.n||1);},0),dC=n1-n0,ok=!ex&&!sibuk&&teks.length>40&&nErr===0&&dC<=0;
          if(!ok)nGagal++;
          r.push((ok?'✓ ':'✗ ')+c[1]+' ['+c[0]+'] · '+(Date.now()-ts)+' ms · '+nKartu+' kartu · '+teks.length+' huruf'+(ex?' · pengecualian: '+ex:'')+(sibuk?' · masih memuat setelah 9 dtk':'')+(teks.length<=40?' · kosong':'')+(nErr?' · '+nErr+' pesan error: '+errNama71(m.querySelector('.msg.err')):'')+(dC>0?' · '+dC+' catch/error baru':''));
          SAS_DIAG.uji2={t:SAS_DIAG.uji2.t,r:['berjalan… '+i+'/'+ids.length].concat(r)};nx();}
      },250);
    })();
  }
  /* v6.71 butir 5: UJI MENDALAM – membaca ISI kartu di setiap menu x TA (hanya baca). Kode aturan sama dengan STANDAR audit Bab 20 (K1–K25). */
  var UM71={jalan:false,stop:false},UM71_BUKAN_TA={dampak:1,aktivitas:1,perbarui:1,qa:1,tentang:1,lapangan:1,kamera:1,koreksi:1,laporan:1,paparan:1,lainnya:1};
  /* v7.05 butir 8: pesan di bagian terlipat disebut letaknya */
  function errNama71(e){if(!e)return '';var d=e.closest&&e.closest('details:not([open])'),s=d&&d.querySelector('summary');return trunc(String(e.textContent||'').replace(/\s+/g,' ').trim(),70)+(d?' (terlipat di "'+trunc(String(s&&s.textContent||'bagian tertutup').replace(/\s+/g,' ').trim(),40)+'")':'');}
  /* v7.06 butir 15: kartu yang isinya sedang dilipat bukan kartu kosong */
  function terlipat71(c,h){return String(c.textContent||'').replace(/\s+/g,' ').trim().length>h.length+12&&[].slice.call(c.children).some(function(e){return e.offsetParent===null&&String(e.textContent||'').trim().length>2;});}
  function periksaKartu71(id,th){
    var m=el('main'),bad=[],tutupTa=taTutup();if(!m)return ['halaman kosong'];
    var catat=function(k,h,x){if(bad.length<12)bad.push(k+' ['+trunc(h||'tanpa judul',38)+'] '+x);};
    var C=[].slice.call(m.querySelectorAll('.card')).filter(function(c){return c.offsetParent!==null&&!(c.parentElement&&c.parentElement.closest('.card'));});
    C.forEach(function(c){
      var hd=c.querySelector('h3,h2,.t'),h=String(hd&&hd.innerText||'').replace(/\s+/g,' ').trim(),t=String(c.innerText||'').replace(/\s+/g,' ').trim(),x;
      if((x=t.match(/\b\d{1,2} [A-Za-z]{3,9} (?:1899|1900|1970)\b|\b(?:1899|1970)-\d\d-\d\d|\bNaN\b|\bundefined\b|\bInfinity\b|Invalid Date|\[object Object\]|(?:^|\s)null(?=\s|$)/)))catat('K1',h,'"'+x[0].trim()+'"');
      if(!UM71_BUKAN_TA[id]){
        if(tutupTa&&(x=t.match(/tindakan minggu ini|terbaik minggu ini|teratas minggu ini|\(0 hari kalender\)|● Kritis|● Waspada|H-\d+ menuju/i)))catat('K3',h,'"'+x[0]+'" di TA tutup');
        if(!sp2dAda()&&/SP2D belanja\s*Rp\s*0/i.test(t))catat('K2',h,'SP2D Rp 0 padahal tabel SPM tanpa tanggal');
        if(!c.querySelector('canvas,img,svg,table,iframe,input,button,.leaflet-container')&&t.length<=h.length+2&&!terlipat71(c,h))catat('K9',h,'kartu tanpa isi');
      }
      if(c.querySelector('.spin'))catat('K9',h,'masih memuat');
      [].slice.call(c.querySelectorAll('table')).forEach(function(tb){if(tb.offsetParent!==null&&tb.querySelector('th')&&!tb.querySelector('td'))catat('K9',h,'tabel 0 baris');});
    });
    [].slice.call(m.querySelectorAll('.msg.err')).slice(0,2).forEach(function(e){catat('K9','pesan error',errNama71(e));});
    [].slice.call(m.querySelectorAll('.x50ChErr')).slice(0,2).forEach(function(e){if(e.offsetParent!==null)catat('K9','grafik gagal',errNama71(e));});   /* v7.08 butir 10: tangkap grafik gagal render agar T-01 tidak bisa lolos lagi */
    if(id==='dipa'&&/\b\d+\s*\(0\s*km\)/i.test(m.innerText||''))catat('K9','Long segment','menulis "0 km" padahal panjang tidak tercatat (T-10)');   /* v7.08 butir 14 */
    if(id==='beranda'&&th<new Date().getFullYear()){var fl=(XV_FS.L||[]).filter(function(f){return String(f.waktu||'').slice(0,4)!==String(th);}).length;if(fl)catat('K4','Foto lapangan',fl+' foto bukan milik TA '+th);}
    if(id==='longsor'&&PETA&&PETA.lsr){var lb=(el('x54Info')||{}).innerText||'',lk=d1Kosong(1).lsr,ln=Object.keys(lk).reduce(function(s,k){return s+lk[k];},0);if(PPK==='Semua PPK'&&!(PG_SARING_())&&ln&&/^0\//.test(lb))catat('K24','Kelengkapan longsoran','tertulis lengkap padahal '+ln+' titik tanpa status');}
    if(paguSakti71()!=null&&/Menunggu SAKTI|menunggu data SAKTI/i.test(m.innerText||''))catat('K25','SAKTI','tertulis menunggu padahal data SAKTI sudah dimuat');
    var rk=el('v49Rekon3');if(rk&&paguSakti71()==null&&!(typeof XD!=='undefined'&&XD.snap&&String(XD.ta)===String(th))&&!/Menunggu SAKTI|Memuat|Belum/.test(rk.innerText||''))catat('K5','Rekonsiliasi 3 Arah','pagu SAKTI terisi tanpa data SAKTI');
    return bad;
  }
  function periksaData71(th){
    var b=[],P=M.paket||[],n=P.length;if(+M.tahun!==+th)b.push('K10 model bertanda TA '+M.tahun);if(!n)return b;
    var bl=P.filter(function(p){return !p.ppk||p.ppk==='(Belum dipetakan)';}).length;if(bl>0.1*n)b.push('K6 belum terpetakan ke PPK '+bl+'/'+n+' (Data › Tahun & Arsip › Plot PPK)');
    if(!M.tglData)b.push('K7 tanggal data tidak ada');
    var sp=(M.ppk||[]).reduce(function(a,g){return a+(+g.pagu||0);},0),st=(M.satker&&+M.satker.pagu)||0,pk=P.reduce(function(a,p){return a+(+p.pagu||0);},0);
    if(st&&Math.abs(sp-st)>Math.max(1000,st*1e-6))b.push('K8 Σ pagu PPK Rp '+f2(sp/1e9,2)+' M ≠ satker Rp '+f2(st/1e9,2)+' M');
    if(st&&Math.abs(pk-st)>Math.max(1000,st*1e-6))b.push('K8 Σ pagu paket Rp '+f2(pk/1e9,2)+' M ≠ satker Rp '+f2(st/1e9,2)+' M');
    var kp=M.keuangan||{},sr=P.reduce(function(a,p){return a+(+p.real||0);},0),rs=(M.satker&&+M.satker.real)||0;
    if(rs&&Math.abs(sr-rs)>Math.max(1000,rs*1e-6))b.push('K12 realisasi paket Rp '+f2(sr/1e9,2)+' M ≠ satker Rp '+f2(rs/1e9,2)+' M');
    if(kp.spmAwal&&!sp2dAda())b.push('K1 tanggal SPM pertama '+kp.spmAwal+' (bangun ulang TA '+th+')');
    var R=hitungPeringkat().R;if(taTutup()&&R.length>1&&R.every(function(o){return o.n.fis===80&&o.n.keu===80;}))b.push('K11 nilai deviasi semua PPK 80,0');
    /* v7.00 butir 46: aturan dari temuan audit v6.79 (T-01 sampai T-04 dan T-08) */
    var kj=(M.kontrak||[]).filter(function(k){return /^Selesai/.test(k.status||'')&&String(k.selesai||'').slice(0,10)>th+'-12-31';});if(kj.length)b.push('K13 kontrak tahun jamak ditulis selesai: '+kj.map(function(k){return k.kode;}).join(', '));
    var g=taRgk(th),dr=xhDeret().filter(function(r){return +r.th===+th;})[0];if(g&&dr&&dr.keu!=null&&Math.abs(dr.keu-g.keu)>0.05)b.push('K14 riwayat serapan TA '+th+' '+f2(dr.keu)+'% ≠ ringkasan '+f2(g.keu)+'%');
    var ps=paguSakti71();if(ps!=null&&st&&ps>1.5*st)b.push('K15 pagu SAKTI Rp '+f2(ps/1e9,2)+' M jauh di atas pagu iEmon Rp '+f2(st/1e9,2)+' M (terhitung dobel?)');
    if(!g)b.push('K16 ringkasan TA '+th+' tidak ada (bangun ulang TA ini)');else if(g.n!==n)b.push('K16 ringkasan TA '+th+' '+g.n+' paket ≠ model '+n+' paket');
    var ht=atHitung_(M),kt=(M.kontrak||[]).filter(function(k){return k.status&&k.status!=='Belum Kontrak'&&k.status!==AT_LUAR_&&k.status!==AT_TAKCATAT_;}).length;if(ht.terkontrak!==kt)b.push('K17 terkontrak di Beranda '+ht.terkontrak+' ≠ Kalender '+kt);
    /* v7.02 butir 35: aturan dari temuan audit v7.00 (T-01, T-03, T-04, T-08, T-29, kode Riwayat) */
    try{var P2=P.filter(function(p){return !p.lain;}),NK={},nk=0;(M.kontrak||[]).forEach(function(k){var no=atNomor_(k.nomor),v=+k.nilai||0;if(!v)return;if(no&&NK[no])return;if(no)NK[no]=1;nk+=v;});var ag=rekapAgg(P2,'x','');if(Math.abs((+ag.nilai||0)-nk)>Math.max(1e6,nk*1e-6))b.push('K18 nilai kontrak di Rekap Rp '+f2(ag.nilai/1e9,2)+' M ≠ jumlah nomor kontrak Rp '+f2(nk/1e9,2)+' M');
      if((M.ekstra||{}).foto){var tk=P2.filter(function(p){return inPPK(p.ppk)&&(M.kontrak||[]).some(function(k){return k.kode===p.kode&&atTerkontrak_(k);});}).length,hp=(xcPatuhHtml().split('Filter foto')[0].match(/<tr><td>PPK[^<]*<\/td><td class="r">\d+/g)||[]).reduce(function(s,x){return s+ +x.match(/(\d+)$/)[1];},0);if(PPK==='Semua PPK'&&hp!==tk)b.push('K19 paket berkontrak di Kepatuhan '+hp+' ≠ '+tk);}
      var lj=(M.kontrak||[]).filter(function(k){if(k.lajuPerlu==null||!k.selesai)return false;var x=xbLaju({selesai:k.selesai,fis:k.fis});return x&&x.perlu!=null&&Math.abs(x.perlu-k.lajuPerlu)>0.05;});if(lj.length)b.push('K20 laju berbeda antar-kartu: '+lj.map(function(k){return k.kode;}).join(', '));
      var k4=P2.filter(function(p){return (p.flags||[]).indexOf('K4')>=0;}).length;if(k4!==ht.kritis)b.push('K21 peringatan kontrak kritis '+k4+' ≠ kontrak kritis '+ht.kritis);
      var rp2=ruleCounts().reduce(function(s,r){return s+r.n;},0);if(PPK==='Semua PPK'&&ag.warn!==rp2)b.push('K22 jumlah peringatan di Rekap '+ag.warn+' ≠ Peringatan '+rp2);
      if(dr&&dr.jenis!=='rencana'&&!dr.kode)b.push('K23 kode satker TA '+th+' kosong di Riwayat');}catch(e71){b.push('K18 pemeriksaan gagal: '+gagalMentah(e71));sasCatch('08:periksaData71',e71);}
    return b;
  }
  function ujiMendalam71(semua){
    if(UM71.jalan)return;
    if(!(SES&&SES.peran==='admin')){toast('Uji mendalam hanya untuk admin.',3000);return;}
    var def=(SES&&SES.taDefault)||2026,awalTa=+XL_TA||def,D=(SES&&SES.taDaftar)||[],TH=semua?D.filter(function(d){return d.adaData!==0;}).map(function(d){return +d.th;}):[awalTa];if(TH.indexOf(awalTa)<0)TH.unshift(awalTa);
    var ids=[];MENU.forEach(function(g){g[1].forEach(function(v){if(!UJI_LEWAT[v[0]]&&typeof V[v[0]]==='function')ids.push([v[0],v[2]||v[0]]);});});if(typeof V.pengingat==='function'&&pgBoleh())ids.push(['pengingat','Data › Pengingat WA']);
    var H={},DT={},t0=Date.now(),nT=0,nM=0,nCek=0;ids.forEach(function(c){H[c[0]]={};});UM71.jalan=true;UM71.stop=false;
    var pn=document.createElement('div');pn.id='um71';pn.style.cssText='position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:99999;background:#1F3864;color:#fff;border-radius:10px;padding:10px 14px;box-shadow:0 6px 20px rgba(0,0,0,.35);display:flex;gap:12px;align-items:center;max-width:94vw;font-size:14px';
    pn.innerHTML='<span id="um71T">Menyiapkan…</span><button class="btn sm" id="um71S">■ Hentikan</button>';document.body.appendChild(pn);el('um71S').onclick=function(){UM71.stop=true;el('um71T').textContent='Menghentikan…';};
    var kata=function(s){var e=el('um71T');if(e&&!UM71.stop)e.textContent=s;};
    var tunggu=function(uji,maks){return new Promise(function(res){var n=0,iv=setInterval(function(){n+=250;var ok=false;try{ok=uji();}catch(e){ok=false;}if(ok||n>=maks||UM71.stop){clearInterval(iv);res(ok);}},250);});};
    var buka=function(th){if(!(M&&+M.tahun===th&&(+XL_TA||def)===th))xlGantiTa(th);return tunggu(function(){var m=el('main');return M&&+M.tahun===th&&m&&!m.querySelector('.load');},90000).then(function(ok){return new Promise(function(r){setTimeout(function(){r(ok);},1500);});});};
    var satuMenu=function(c,th){var e0=SAS_DIAG.err.reduce(function(a,e){return a+(e.n||1);},0),ex='';try{go(c[0]);}catch(e){ex=String(e&&e.message||e);sasCatch('um71.go '+c[0],e);}
      if(c[0]==='beranda')try{xvFotoMuat();}catch(e){sasCatch('um71.foto',e);}
      var diam=0;return tunggu(function(){var m=el('main'),sb=m&&m.querySelector('.spin,.load');diam=sb?0:diam+1;return diam>=(c[0]==='beranda'?14:c[0]==='keuangan'||c[0]==='dipa'?8:4);},12000).then(function(){
        if(UM71.stop)return;var b;try{b=periksaKartu71(c[0],th);}catch(e){b=['pemeriksa gagal: '+pesanPolos(e)];}
        if(ex)b.unshift('K9 pengecualian: '+ex);var e1=SAS_DIAG.err.reduce(function(a,e){return a+(e.n||1);},0);if(e1>e0){var la=SAS_DIAG.err[SAS_DIAG.err.length-1]||{};b.push('galat baru '+(e1-e0)+': '+(la.tag||'')+' '+trunc(la.m||'',60));}
        H[c[0]][th]=b;nCek++;});};
    var rantai=TH.reduce(function(pr,th,ix){return pr.then(function(){if(UM71.stop)return;kata('TA '+th+' ('+(ix+1)+'/'+TH.length+') – memuat…');
      return buka(th).then(function(ok){if(UM71.stop)return;if(!ok){DT[th]=['TA tidak selesai dimuat dalam 90 detik'];return;}nT++;try{DT[th]=periksaData71(th);}catch(e){DT[th]=['pemeriksa data gagal: '+pesanPolos(e)];}
        return ids.reduce(function(p2,c,i){return p2.then(function(){if(UM71.stop)return;kata('TA '+th+' ('+(ix+1)+'/'+TH.length+') · '+c[1]+' ('+(i+1)+'/'+ids.length+')');return satuMenu(c,th);});},Promise.resolve());});});},Promise.resolve());
    var selesai=function(){
      var L=[],rs=[],bdg=function(b){return b==null?'·':b.length?'✗'+b.length:'✓';};nM=0;
      L.push(['Menu'].concat(TH.map(function(t){return 'TA '+t;})).join(' | '));L.push(['[data]'].concat(TH.map(function(t){return bdg(DT[t]);})).join(' | '));
      ids.forEach(function(c){L.push([c[1]].concat(TH.map(function(t){return bdg(H[c[0]][t]);})).join(' | '));});
      TH.forEach(function(t){(DT[t]||[]).forEach(function(x){nM++;rs.push('✗ TA '+t+' · data · '+x);});ids.forEach(function(c){(H[c[0]][t]||[]).forEach(function(x){nM++;rs.push('✗ TA '+t+' · '+c[1]+' · '+x);});});});
      SAS_DIAG.um71={t:new Date().toLocaleTimeString('id-ID'),r:['Ringkasan: '+nCek+' halaman di '+nT+' TA dibaca · '+nM+' temuan · '+Math.round((Date.now()-t0)/1000)+' detik'+(UM71.stop?' · DIHENTIKAN sebelum selesai':''),'✓ = tidak ada yang tertangkap aturan otomatis (bukan jaminan angkanya benar) · ✗n = n temuan · · = belum dibaca','Aturan baris [data]: K1 tanggal · K6 pemetaan PPK · K7 tanggal data · K8 jumlah pagu · K10 tahun model · K11 nilai deviasi · K12 realisasi · K13 kontrak jamak tidak ditulis selesai · K14 riwayat sama di semua TA · K15 pagu SAKTI tidak dobel · K16 ringkasan per TA lengkap · K17 status kontrak sama di Beranda dan Kalender · K18 nilai kontrak Rekap = jumlah nomor kontrak · K19 paket berkontrak di Kepatuhan · K20 laju sama di semua kartu · K21 kontrak kritis = peringatan K4 · K22 jumlah peringatan Rekap = Peringatan · K23 kode satker di Riwayat · K24 kelengkapan longsoran · K25 tulisan tunggu SAKTI'].concat(L,rs.length?['Rincian:'].concat(rs):[])};
      UM71.jalan=false;pn.remove();if((+XL_TA||def)!==awalTa)xlGantiTa(awalTa);
      tunggu(function(){return M&&+M.tahun===awalTa;},60000).then(function(){setTimeout(function(){try{go('tentang');}catch(e){sasCatch('um71.balik',e);}setTimeout(function(){TENTANG_TAB='tentang';V.diagnostik();},900);},800);});
    };
    rantai.then(selesai,function(e){sasCatch('um71',e);selesai();});
  }
  /* v6.71: uji butir 1–8 */
  function uji71(){
    var r=[];SAS_DIAG.uji71={t:new Date().toLocaleTimeString('id-ID'),r:['berjalan…']};tampil();
    var akhir=function(){SAS_DIAG.uji71={t:new Date().toLocaleTimeString('id-ID'),r:r};tampil();};
    if(!(SES&&SES.peran==='admin')||typeof google==='undefined'){r.push('✗ uji butir v6.71 hanya untuk admin di aplikasi');akhir();return;}
    var gsr_=function(fn,args){return new Promise(function(res,rej){var q=google.script.run.withSuccessHandler(res).withFailureHandler(rej);q[fn].apply(q,args);});};
    gsr_('webSimulasi1Jan',[Object.assign(CRED(),{a:adm()})]).then(function(o){barisSumber71(o,r);
      var a6=((o.sumber||{}).ada||{})[2026]||{},a7=((o.sumber||{}).ada||{})[2027]||{};
      r.push((a6.peta>0&&!a7.petaSama?'✓':'✗')+' butir 2: lokasi paket di peta – TA 2026 '+a6.peta+' · TA 2027 '+a7.peta+' (0 sampai baris PAKET_RUAS bertanda ta = 2027 diisi) · kontrak tambahan 2026 '+a6.kontrak+' · 2027 '+a7.kontrak);
    }).then(function(){
      var I=X6().ip,L=(I&&I.ppk)||[];r.push(L.length?(L.every(function(x){return x.ppk;})?'✓':'✗')+' butir 3: index per PPK '+L.map(function(x){return (x.ppk?ppkPendek(x.ppk):'?')+' '+x.total;}).join(' · ')+' (bandingkan dengan layar KIBIMA hari yang sama)':'ℹ butir 3: belum ada kiriman index per PPK – pasang ulang bookmark lalu kirim KIBIMA');
      r.push((typeof _salin55==='function'?'✓':'✗')+' butir 4: fungsi salin terjangkau panel Diagnostik (klik Salin teks lalu tempel untuk memastikan)');
      r.push(SAS_DIAG.um71?'✓ butir 5: Uji Mendalam sudah dijalankan '+SAS_DIAG.um71.t:'ℹ butir 5: jalankan 🔬 Uji Mendalam');
      r.push('ℹ butir 6–7: TA '+M.tahun+' tutup='+(taTutup()?'ya':'tidak')+' · SP2D '+(sp2dAda()?'sejak '+M.keuangan.spmAwal:'tidak tersedia')+' · pagu SAKTI '+(paguSakti71()!=null?'Rp '+f2(paguSakti71()/1e9,2)+' M':'belum ada (tampil "Menunggu SAKTI")')+' – buka TA 2021 & 2025 lalu ulangi');
      var g=SAS_DIAG.err.filter(function(x){return /being reused/.test(x.m||'');}).length;r.push((g?'✗':'✓')+' butir 8: galat "being reused" di sesi ini '+g);
    }).then(akhir,function(e){r.push('✗ uji v6.71 gagal: '+pesanPolos(e));akhir();});
  }
  function barisSumber71(o,r){var S=o.sumber;if(!S){r.push('✗ butir 1 sumber data: server belum v6.71');return;}
    S.L.forEach(function(x){r.push((x.ok?'✓':'✗')+' sumber '+x.n+': '+(x.ok?'2026 → '+x.k+' · 2027 → '+x.b+' (sama walau TA default pindah)':x.x));});
    [2026,2027].forEach(function(t){var a=(S.ada||{})[t]||{};r.push('ℹ data tersimpan TA '+t+': KIBIMA '+a.kibima+' paket · SIPAKAR '+a.sipakar+' PPK · RPD SAKTI '+(a.rpd?'ada':'belum'));});}
  function tampil(){var m=el('main');if(!m)return;
    m.innerHTML='<div class="card"><h3>🩺 Diagnostik Audit (admin)</h3><div class="note">Satu panel teks untuk auditor: versi, menu, hitungan kunci, error yang tertangkap, dan cek kartu baru. Tidak mengubah data.</div>'+
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:8px 0"><button class="btn sm acc" id="dgSalin">📋 Salin teks</button><button class="btn sm o" id="dgSegar">⟳ Segarkan</button><button class="btn sm acc" id="dgPaket">📦 Paket audit 1-klik</button><button class="btn sm o" id="dgUji">▶ Uji otomatis kartu v6.56 (±20 detik)</button><button class="btn sm acc" id="dgUjiAll" title="Hanya memeriksa apakah menu terbuka, bukan isi kartunya">▶ Uji-diri: menu terbuka (±1–2 menit)</button><button class="btn sm acc" id="dgUm1">🔬 Uji Mendalam TA ini (±1–2 menit)</button><button class="btn sm acc" id="dgUm">🔬 Uji Mendalam semua TA (±10–15 menit)</button><button class="btn sm acc" id="dgUji71">▶ Uji butir v6.71</button><button class="btn sm acc" id="dgUji63">▶ Uji butir v6.63</button><button class="btn sm acc" id="dgUji64">▶ Uji butir v6.64</button><button class="btn sm acc" id="dgSidik">🧭 Sidik TA 2021–2027 (1 klik)</button><button class="btn sm acc" id="dgUji67">▶ Uji butir v6.67</button><button class="btn sm acc" id="dgUji69">▶ Uji butir v6.69</button><button class="btn sm acc" id="dgSim1Jan">🗓 Simulasi 1 Jan 2027</button><button class="btn sm acc" id="dgUji70">▶ Uji butir v6.70</button><button class="btn sm" id="dgUji68">▶ Uji butir v6.68</button><button class="btn sm acc" id="dgUji66">▶ Uji butir v6.66</button><button class="btn sm acc" id="dgUji65">▶ Uji butir v6.65</button><button class="btn sm o" onclick="go(\'tentang\')">‹ Kembali</button></div>'+
      '<pre id="dgTeks" style="white-space:pre-wrap;font-size:12px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:10px;max-height:62vh;overflow:auto;user-select:text"></pre></div>';
    var p=el('dgTeks');if(p)p.textContent=ringkas();
    el('dgSalin').onclick=function(){_salin55(ringkas(),'✓ Teks diagnostik disalin.');};
    el('dgSegar').onclick=function(){var q=el('dgTeks');if(q)q.textContent=ringkas();};
    el('dgUm1').onclick=function(){ujiMendalam71(false);};
    el('dgUm').onclick=function(){if(confirm('Uji Mendalam membuka semua menu di semua TA (±10–15 menit). Tab harus tetap terbuka. Mulai?'))ujiMendalam71(true);};
    el('dgUji71').onclick=uji71;
    el('dgUji').onclick=uji;
    el('dgUjiAll').onclick=ujiSemua;
    el('dgUji63').onclick=uji63;
    el('dgUji64').onclick=uji64;
    el('dgUji65').onclick=uji65;
    el('dgSidik').onclick=sidikTA;
    el('dgUji66').onclick=uji66;
    el('dgUji67').onclick=uji67;
    if(el('dgUji68'))el('dgUji68').onclick=uji68;
    if(el('dgUji69'))el('dgUji69').onclick=uji69;
    if(el('dgSim1Jan'))el('dgSim1Jan').onclick=function(){sim70('Simulasi 1 Jan 2027','sim1jan',false);};
    if(el('dgUji70'))el('dgUji70').onclick=function(){sim70('Uji butir v6.70','uji70',true);};
    el('dgPaket').onclick=function(){SAS_DIAG.paket=true;ujiSemua();};
  }
  window.dgTampil=tampil;
})();
