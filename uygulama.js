// Rota hesabı: Erenköy Marmaray (ya da seçilen nokta) ile her yer arasında tahmini kapıdan kapıya süre.
const ROTA=(()=>{
  const km=(a,b,c,d)=>{const p=Math.PI/180,x=Math.sin((c-a)*p/2)**2+Math.cos(a*p)*Math.cos(c*p)*Math.sin((d-b)*p/2)**2;return 12742*Math.asin(Math.sqrt(x))};
  // Karada gerçekten yürünebilen ya da otobüsle gidilebilen uzaklık: Boğaz geçilmez, Haliç köprülerden geçilir.
  const HALIC=[[41.0235,28.9880],[41.0208,28.9790],[41.0202,28.9735],[41.0235,28.9655],[41.0290,28.9560],[41.0345,28.9500],[41.0405,28.9440],[41.0465,28.9400],[41.0530,28.9420],[41.0575,28.9460]],KOPRU=[[41.0200,28.9733],[41.0229,28.9666],[41.0245,28.9650],[41.0430,28.9430]];
  const yon=(a,b,c)=>(b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1]);
  const kes=(a,b,c,d)=>yon(a,b,c)*yon(a,b,d)<0&&yon(c,d,a)*yon(c,d,b)<0;
  function kara(a,b,c,d,t1,t2){
    if(t1!==t2)return Infinity;const u=km(a,b,c,d);
    if(Math.max(a,c)<41.015||Math.min(a,c)>41.065||Math.max(b,d)<28.925||Math.min(b,d)>28.99)return u;
    let k=0;for(let i=1;i<HALIC.length;i++)if(kes([a,b],[c,d],HALIC[i-1],HALIC[i]))k++;
    return k%2?Math.min(...KOPRU.map(q=>km(a,b,q[0],q[1])+km(q[0],q[1],c,d))):u;
  }
  let parca=null;
  function taraf(la,lo){
    if(parca)for(let i=0;i<parca.length;i++){const h=parca[i][0];let ic=false;for(let p=0,q=h.length-1;p<h.length;q=p++){const[a,b]=h[p],[c,d]=h[q];if((a>la)!==(c>la)&&lo<(d-b)*(la-a)/(c-a)+b)ic=!ic}if(ic)return i}
    let e=1e9,t=0;for(const s of ag.st){const d=km(la,lo,s[1],s[2]);if(d<e){e=d;t=s[3]}}return t;
  }
  const YUR=1.3/4.6*60;               // dk/km: kuş uçuşu mesafe %30 uzatılır, 4,6 km/sa yürünür
  const BIN={B1:1.5,B2:1.5,T:.5,F:.5,V:3,'34':1.5,M:2};
  const erisim=k=>BIN[k]??BIN[k[0]]??1;
  const otobusDk=d=>{const y=d*1.35;return 8+Math.min(y,8)/16*60+Math.max(0,y-8)/32*60};   // 8 dk bekleme, yol payı %35, ilk 8 km 16 km/sa, sonrası 32 km/sa
  let ag=null,komsu=null;
  function kur(a,karalar){
    ag=a;parca=karalar||null;const n=a.st.length;komsu=Array.from({length:n},()=>[]);
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
      const A=a.st[i],B=a.st[j];if(Math.abs(A[1]-B[1])>.007||Math.abs(A[2]-B[2])>.009)continue;
      const d=kara(A[1],A[2],B[1],B[2],A[3],B[3]);if(d<=.65){const m=Math.max(2,d*YUR);komsu[i].push([j,m,d]);komsu[j].push([i,m,d])}
    }
    a.dur=Array.from({length:n},()=>[]);
    a.hat.forEach((h,hi)=>h.s.forEach((s,p)=>a.dur[s].push([hi,p])));
  }
  // Tek kaynaktan bütün istasyonlara en düşük puanlı yol. Durum: sokak düğümü s ya da (hat, sıra).
  function kaynaktan(o,secenek={}){
    const {marmaray=false}=secenek;
    const n=ag.st.length,off=[];let t=n;ag.hat.forEach(h=>{off.push(t);t+=h.s.length});
    const C=new Float64Array(t).fill(1e9),D=new Float64Array(t).fill(1e9),onc=new Int32Array(t).fill(-1),tip=new Array(t).fill(null),bit=new Uint8Array(t);
    const q=[];const it=(v,c,d,o2,tp)=>{if(c<C[v]-1e-9){C[v]=c;D[v]=d;onc[v]=o2;tip[v]=tp;q.push([c,v]);let i=q.length-1;while(i){const p=(i-1)>>1;if(q[p][0]<=q[i][0])break;[q[p],q[i]]=[q[i],q[p]];i=p}}};
    const cek=()=>{const r=q[0],s=q.pop();if(q.length){q[0]=s;let i=0;for(;;){let l=2*i+1,m=i;if(l<q.length&&q[l][0]<q[m][0])m=l;if(l+1<q.length&&q[l+1][0]<q[m][0])m=l+1;if(m===i)break;[q[m],q[i]]=[q[i],q[m]];i=m}}return r};
    let en=1e9,enS=-1;const ot=taraf(o.la,o.lo);
    ag.st.forEach((s,i)=>{const d=kara(o.la,o.lo,s[1],s[2],ot,s[3]);if(d<en){en=d;enS=i}
      if(d<=1.75)it(i,d*YUR,d*YUR,-1,{y:'yuru',d})});
    if(en>1.75)it(enS,otobusDk(en)+14,otobusDk(en),-1,{y:'otobus',d:en});
    while(q.length){
      const [c,v]=cek();if(bit[v]||c>C[v]+1e-9)continue;bit[v]=1;const d=D[v];
      if(v<n){
        const tv=tip[v];
        if(!tv||tv.y!=='gec')for(const [j,m,dd] of komsu[v]){if(tv&&(tv.y==='yuru'||tv.y==='otobus'))continue;it(j,c+m,d+m,v,{y:'gec',d:dd})}
        for(const [h,p] of ag.dur[v]){const H=ag.hat[h];if(marmaray&&H.k!=='B1')continue;const b=H.w+erisim(H.k);it(off[h]+p,c+b+8+(H.k==='B1'?0:3),d+b,v,{y:'bin',h,p})}
      }else{
        let h=0;while(h+1<off.length&&off[h+1]<=v)h++;const p=v-off[h],H=ag.hat[h];
        if(p>0)it(v-1,c+H.m[p-1],d+H.m[p-1],v,{y:'git'});
        if(p<H.s.length-1)it(v+1,c+H.m[p],d+H.m[p],v,{y:'git'});
        it(H.s[p],c+1.5,d+1.5,v,{y:'in',h,p});
      }
    }
    return {o,ot,C,D,onc,tip,n};
  }
  function adimlar(R,s){
    const zin=[];for(let v=s;v>=0;v=R.onc[v])zin.push(v);zin.reverse();
    const A=[];let b=null;
    for(const v of zin){const t=R.tip[v];if(!t)continue;
      if(t.y==='yuru')A.push({y:'yuru',dk:R.D[v],m:t.d*1300,kime:ag.st[v][0],la:ag.st[v][1],lo:ag.st[v][2]});
      else if(t.y==='otobus')A.push({y:'otobus',dk:R.D[v],m:t.d*1350,kime:ag.st[v][0],la:ag.st[v][1],lo:ag.st[v][2]});
      else if(t.y==='gec')A.push({y:'gec',dk:R.D[v]-R.D[R.onc[v]],m:t.d*1300,kime:ag.st[v][0],la:ag.st[v][1],lo:ag.st[v][2]});
      else if(t.y==='bin')b={h:t.h,p:t.p,d:R.D[R.onc[v]],w:R.D[v]-R.D[R.onc[v]]};
      else if(t.y==='in'&&b){const H=ag.hat[t.h],i=b.p,j=t.p,ara=H.s.slice(Math.min(i,j),Math.max(i,j)+1);if(j<i)ara.reverse();
        A.push({y:'hat',k:H.k,t:H.t,c:H.c,nereden:ag.st[H.s[i]][0],nereye:ag.st[H.s[j]][0],yon:H.k==='B1'?(j<i?'Halkalı ya da Ataköy yönü':'Gebze ya da Pendik yönü'):(H.k==='V'?null:(j<i?ag.st[H.s[0]][0]:ag.st[H.s[H.s.length-1]][0])+' yönü'),
          durak:Math.abs(i-j),dk:R.D[v]-b.d,bekle:b.w,yol:ara.map(x=>[ag.st[x][1],ag.st[x][2]]),ara:ara.map(x=>ag.st[x][0])});b=null}
    }
    return A;
  }
  function yere(R,y){
    const o=R.o,kus=km(o.la,o.lo,y.la,y.lo),duz=kara(o.la,o.lo,y.la,y.lo,R.ot,y.t);let en=null;
    const dene=(c,d,f)=>{if(!en||c<en.c)en={c,d,f}};
    if(duz<=3)dene(duz*YUR,duz*YUR,()=>[{y:'yuru',dk:duz*YUR,m:duz*1300,son:1}]);
    if(duz>1&&duz<=12){const d=otobusDk(duz)+3;dene(d+12,d,()=>[{y:'otobus',dk:d,m:duz*1350,son:1}])}
    ag.st.forEach((s,i)=>{if(R.C[i]>=1e9)return;const tk=R.tip[i];const d=kara(s[1],s[2],y.la,y.lo,s[3],y.t);
      const ilk=!tk||tk.y==='yuru'||tk.y==='otobus';if(ilk)return;
      if(d<=1.75){const m=d*YUR;dene(R.C[i]+m-8+(m>15?(m-15)*.6:0),R.D[i]+m,()=>[...adimlar(R,i),{y:'yuru',dk:m,m:d*1300,son:1}])}
      if(d>1&&d<=16){const m=otobusDk(d);dene(R.C[i]+m-8+14,R.D[i]+m,()=>[...adimlar(R,i),{y:'otobus',dk:m,m:d*1350,son:1}])}});
    if(!en){let bi=-1,bd=1e9;if(duz<1e9){bd=duz}else ag.st.forEach((s,i)=>{const d=kara(s[1],s[2],y.la,y.lo,s[3],y.t);if(R.C[i]<1e9&&d<bd&&R.tip[i]&&R.tip[i].y!=='yuru'){bd=d;bi=i}});
      const d=otobusDk(bd)+3;en=bi<0?{c:d+30,d,f:()=>[{y:'otobus',dk:d,m:bd*1350,son:1}]}:{c:R.C[bi]+d+30,d:R.D[bi]+d,f:()=>[...adimlar(R,bi),{y:'otobus',dk:d,m:bd*1350,son:1}]}}
    // aktarma yürüyüşlerini son yürüyüşle birleştir
    let A=en.f();for(let i=A.length-1;i>0;i--)if(A[i].y==='yuru'&&A[i-1].y==='gec'){A[i]={...A[i],dk:A[i].dk+A[i-1].dk,m:A[i].m+A[i-1].m};A.splice(i-1,1)}
    const hat=A.filter(a=>a.y==='hat'),oto=A.filter(a=>a.y==='otobus').length;
    const son=A[A.length-1],sonY=son.y==='yuru'?son.dk:0;
    const mar=hat.length===1&&hat[0].k==='B1'&&!oto;
    return {dk:Math.max(1,Math.round(en.d)),puan:en.c,adim:A,km:kus,aktarma:Math.max(0,hat.length+oto-1),yuruyus:A.filter(a=>a.y==='yuru'||a.y==='gec').reduce((t,a)=>t+a.dk,0),
      tur:!hat.length&&!oto?'yuru':mar?'marmaray':hat.some(h=>h.k==='B1')?'marmaray+':'diger',otobus:oto,kolay:(!hat.length&&!oto&&duz*YUR<=30)||(mar&&sonY<=15),sonY};
  }
  return {taraf,kur,kaynaktan,yere,km,YUR};
})();
{
'use strict';
const PWA=!!window.UYG.pwa,$=s=>document.querySelector(s);
let VERI=window.UYG.veri,AG=window.UYG.ag,ALT=window.UYG.altlik;
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ik=n=>`<svg class="ik" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const dep={al(k,v){try{const x=localStorage.getItem('ch.'+k);return x==null?v:JSON.parse(x)}catch(e){return v}},yaz(k,v){try{localStorage.setItem('ch.'+k,JSON.stringify(v))}catch(e){}}};
const ERENKOY={ad:'Erenköy Marmaray',la:40.97167,lo:29.07638,tur:'erenkoy'};
const GUN=['Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi','Pazar'],AY=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
const D={s:'bugun',bas:dep.al('bas',null)||ERENKOY,zaman:null,q:'',sira:dep.al('sira','marmaray'),suz:new Set(dep.al('suz',['ucretsiz'])),fav:new Set(dep.al('fav',[])),kac:20,sec:null,canli:null,hepsi:[]};
if(D.bas.tur==='konum')D.bas=ERENKOY;

/* ---------- zaman ---------- */
const simdi=()=>{const d=new Date(Date.now()+108e5);return{y:d.getUTCFullYear(),a:d.getUTCMonth(),g:d.getUTCDate(),h:(d.getUTCDay()+6)%7,dk:d.getUTCHours()*60+d.getUTCMinutes()}};
const ileri=(t,n)=>{const d=new Date(Date.UTC(t.y,t.a,t.g+n));return{y:d.getUTCFullYear(),a:d.getUTCMonth(),g:d.getUTCDate(),h:(d.getUTCDay()+6)%7,dk:t.dk}};
const an=()=>{const s=simdi();if(!D.zaman)return{...s,canli:true};const t=ileri(s,D.zaman.gun);t.dk=D.zaman.dk;t.gun=D.zaman.gun;return t};
const sa=m=>{m=((m%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+'.'+String(m%60).padStart(2,'0')};
const kap=m=>m===1440?'24.00':sa(m);
const sure=m=>{m=Math.round(m);const h=Math.floor(m/60),k=m%60;return h?(h+' sa'+(k?' '+k+' dk':'')):k+' dk'};
const gunAd=n=>n===0?'bugün':n===1?'yarın':null;
const TATIL={'1.0':'Yılbaşı','23.3':'23 Nisan','1.4':'1 Mayıs','19.4':'19 Mayıs','15.6':'15 Temmuz','30.7':'30 Ağustos','28.9':'29 Ekim arifesi','29.9':'29 Ekim'};
const DINI={'2027.2.8':'Ramazan Bayramı arifesi','2027.2.9':'Ramazan Bayramı','2027.2.10':'Ramazan Bayramı','2027.2.11':'Ramazan Bayramı','2027.4.15':'Kurban Bayramı arifesi','2027.4.16':'Kurban Bayramı','2027.4.17':'Kurban Bayramı','2027.4.18':'Kurban Bayramı','2027.4.19':'Kurban Bayramı'};
const tatil=t=>DINI[t.y+'.'+t.a+'.'+t.g]||TATIL[t.g+'.'+t.a]||null;
const gunFark=(y,a,g)=>{const s=simdi();return Math.round((Date.UTC(y,a,g)-Date.UTC(s.y,s.a,s.g))/864e5)};

/* ---------- açık mı ---------- */
function acikMi(y,h,dk){ // h: gün, dk: dakika (1440 aşabilir)
  while(dk>=1440){dk-=1440;h=(h+1)%7}
  const v=y.s[h];if(!v||dk<v[0]||dk>=v[1])return null;
  let son=v[1]-dk,g=h;
  for(let i=0;i<7&&y.s[g][1]===1440;i++){g=(g+1)%7;const w=y.s[g];if(w&&w[0]===0)son+=w[1];else break}
  let giris=true;if(y.gy){const[a,b]=y.gy;giris=!(a<b?dk>=a&&dk<b:dk>=a||dk<b)}
  return{kalan:son,giris,kapanis:v[1]};
}
function durum(y,t,yol){
  if(y.d==='kapali')return{k:'kapali',m:'Geçici olarak kapalı'};
  if(!y.s)return{k:'belirsiz',m:y.d==='belirsiz'?'Açık olduğu doğrulanmadı':'Saati doğrulanmadı'};
  const s=acikMi(y,t.h,t.dk),v=acikMi(y,t.h,t.dk+(yol||0));
  const ek=y.d==='belirsiz'?' (doğrulanmadı)':'';
  if(s){
    if(s.kalan>=4320){const o={k:'acik',m:'7/24 açık'+ek,v};if(!s.giris||(v&&!v.giris)){o.k='kapali';o.m='Şu an yeni giriş yok, giriş '+sa(y.gy[1])}return o}
    const o={k:'acik',m:'Açık, kapanış '+kap(s.kapanis)+ek,v};
    if(!s.giris||(v&&!v.giris)){o.k='kapali';o.m='Yeni giriş '+sa(y.gy[1])}
    else if(!v){o.k='kapali';o.m='Varmadan kapanıyor, '+kap(s.kapanis)}
    return o}
  for(let i=0;i<8;i++){const h=(t.h+i)%7,w=y.s[h];if(!w||(i===0&&w[0]<=t.dk))continue;
    if(i===0&&t.dk+(yol||0)>=w[0]&&v)return{k:'acik',m:'Vardığında açık, açılış '+sa(w[0])+ek,v};
    return{k:'kapali',m:'Kapalı, açılış '+(i===0?'':i===1?'yarın ':GUN[h].toLocaleLowerCase('tr')+' ')+sa(w[0])+ek,ac:i*1440+w[0]-t.dk}}
  return{k:'belirsiz',m:'Saati doğrulanmadı'};
}

/* ---------- hesap ---------- */
function hesapla(){
  const K=ROTA.kaynaktan(D.bas);
  D.hepsi=VERI.yerler.filter(y=>y.la&&y.d!=='kapali').map(y=>{const r=ROTA.yere(K,y);const ceza=y.d==='belirsiz'?25:!y.s?15:0;return{y,r,skor:r.puan+ceza,ceza}});
  D.no=new Map(D.hepsi.map(x=>[x.y.id,x]));
}
const uygun=(x,t)=>{if(x.y.d!=='acik'||!x.y.s||x.y.u!==true)return null;const v=acikMi(x.y,t.h,t.dk+x.r.dk);return v&&v.giris&&v.kalan>=60?v:null};
function oneri(){
  let t=an(),sabah=null;
  if(t.canli&&(t.dk>=1395||t.dk<345)){const u=t.dk>=1395?1:0;t={...ileri(t,u),dk:600,gun:u};sabah=u?'yarın 10.00':'bugün 10.00'}
  const l=D.hepsi.filter(x=>uygun(x,t)).sort((a,b)=>a.skor-b.skor);
  const ilk=[...D.hepsi].filter(x=>x.y.u===true&&!x.ceza).sort((a,b)=>a.skor-b.skor)[0];
  return{t,sabah,l,x:l[0],atlanan:ilk&&l[0]&&ilk!==l[0]?ilk:null};
}
const yuvar=m=>Math.max(1,Math.round(m));
const met=m=>m<950?Math.max(50,Math.round(m/50)*50)+' m':(m/1000).toFixed(1).replace('.',',')+' km';
function neden(x){
  const r=x.r,A=r.adim,son=A[A.length-1],h=A.filter(a=>a.y==='hat');
  const ilk=A[0].y==='yuru'&&!A[0].son&&A[0].dk>=2?`${yuvar(A[0].dk)} dk yürüyüşle ${A[0].kime}, `:A[0].y==='otobus'&&!A[0].son?`Otobüsle ${A[0].kime}, `:'';
  const bit=son.y==='yuru'?(son.dk<2?'indiğin yerin hemen yanında':`indikten sonra ${yuvar(son.dk)} dk yürüyüş`):`indikten sonra otobüsle ${yuvar(son.dk)} dk`;
  if(r.tur==='yuru')return`Yürüyerek ${r.dk} dk, toplu taşıma gerekmiyor.`;
  if(!h.length)return`Marmaray bu yöne gitmiyor, tek otobüsle yaklaşık ${r.dk} dk.`;
  if(r.tur==='marmaray')return`${ilk}Marmaray ile aktarmasız ${h[0].durak} durak, iniş ${h[0].nereye}, ${bit}.`;
  return`${ilk}${h.map(a=>a.t+' ('+a.nereye+')').join(', sonra ')}, ${bit}. ${r.aktarma} aktarma.`;
}
const renk=a=>a.k==='B1'?'var(--mar)':a.c,renkC=a=>a.k==='B1'?css('--mar'):a.c;
const koyu=c=>{const n=parseInt(c.slice(1),16);return((n>>16)*.299+(n>>8&255)*.587+(n&255)*.114)>150};
const hat=a=>`<span class="hat" style="background:${renk(a)};color:${a.k==='B1'?'var(--kart)':koyu(a.c)?'#13242e':'#fff'}">${E(a.t)}</span>`;
const ozet=r=>{const p=[];r.adim.forEach(a=>{if(a.y==='hat')p.push(`<span class="par">${hat(a)} ${a.k==='V'?E(a.nereye.replace(' İskele','')):a.durak+' durak'}</span>`);else if(a.dk>=1.5)p.push(`<span class="par">${ik(a.y==='otobus'?'otobus':'yuru')}${yuvar(a.dk)} dk</span>`)});return`<div class="rota-s">${p.join('<span class="ok" aria-hidden="true">›</span>')}</div>`};
const kor=y=>y.yak?y.ad.replace(/ \(.*?\)/,'')+', '+y.adr:y.la+','+y.lo;
const gmap=(y,kon,ters)=>{const a=encodeURIComponent(kor(y)),b=D.bas.la.toFixed(5)+','+D.bas.lo.toFixed(5),yy=x=>'&travelmode='+(x?'walking':'transit');const r=D.no.get(y.id);const yu=!kon&&r&&r.r.tur==='yuru';
  return'https://www.google.com/maps/dir/?api=1'+(ters?'&origin='+a+'&destination='+b:(kon?'':'&origin='+b)+'&destination='+a)+yy(yu)};
const baglan=(u,ic,c)=>`<a class="dug ${c}" href="${E(u)}" target="_blank" rel="noopener">${ic}</a>`;

/* ---------- küçük harita ---------- */
function svgHarita(x,W,H){
  const kx=Math.cos(41*Math.PI/180),P=[[D.bas.la,D.bas.lo]];
  x.r.adim.forEach(a=>{if(a.y==='hat')P.push(...a.yol);else if(!a.son)P.push([a.la,a.lo])});P.push([x.y.la,x.y.lo]);
  let a1=Math.min(...P.map(p=>p[0])),a2=Math.max(...P.map(p=>p[0])),o1=Math.min(...P.map(p=>p[1])),o2=Math.max(...P.map(p=>p[1]));
  const ca=(a1+a2)/2,co=(o1+o2)/2,ol=Math.min((W-110)/Math.max((o2-o1)*kx,.008),(H-74)/Math.max(a2-a1,.006));
  const pr=(la,lo)=>[W/2+(lo-co)*kx*ol,H/2+4-(la-ca)*ol],f=v=>v.map(n=>n.toFixed(1)).join(' ');
  const by=H/ol,bx=W/ol/kx,ic=(la,lo)=>Math.abs(la-ca)<by&&Math.abs(lo-co)<bx;
  const yol=l=>l.map((p,i)=>(i?'L':'M')+f(pr(p[0],p[1]))).join('');
  let s=`<rect width="${W}" height="${H}" fill="var(--deniz)"/><path fill="var(--kara)" fill-rule="evenodd" stroke="var(--konturu)" stroke-opacity=".55" stroke-width="1" d="${ALT.kara.map(p=>p.map(h=>yol(h)+'Z').join('')).join('')}"/>`;
  s+=`<path fill="none" stroke="var(--konturu)" stroke-opacity=".3" stroke-dasharray="2 4" d="${ALT.sinir.filter(l=>l.some(p=>ic(p[0],p[1]))).map(yol).join('')}"/>`;
  s+=`<path fill="none" stroke="var(--ray)" stroke-opacity=".6" stroke-width="2" d="${AG.hat.filter(h=>h.k!=='V').map(h=>h.s.map(i=>AG.st[i])).filter(l=>l.some(p=>ic(p[1],p[2]))).map(l=>yol(l.map(p=>[p[1],p[2]]))).join('')}"/>`;
  let onc=[D.bas.la,D.bas.lo];const et=[];
  x.r.adim.forEach(a=>{
    if(a.y==='hat'){s+=`<path fill="none" stroke="var(--kara)" stroke-width="9" stroke-linejoin="round" stroke-linecap="round" d="${yol(a.yol)}"/><path fill="none" stroke="${renk(a)}" stroke-width="5.500" stroke-linejoin="round" stroke-linecap="round" d="${yol(a.yol)}"/>`;
      a.yol.forEach(p=>{const q=pr(p[0],p[1]);s+=`<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="1.800" fill="#fff"/>`});onc=a.yol[a.yol.length-1];et.push([onc,a.nereye])}
    else{const p=a.son?[x.y.la,x.y.lo]:[a.la,a.lo];s+=`<path fill="none" stroke="var(--rota)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${a.y==='yuru'||a.y==='gec'?'.1 8':'10 7'}" d="${yol([onc,p])}"/>`;onc=p}});
  const yz=(p,t,alt)=>{const q=pr(p[0],p[1]),sag=q[0]>W/2;return`<text x="${(q[0]+(sag?-11:11)).toFixed(1)}" y="${(q[1]+(alt?20:-9)).toFixed(1)}" text-anchor="${sag?'end':'start'}" font-size="13" font-weight="700" fill="var(--murekkep)" stroke="var(--kara)" stroke-width="3.500" paint-order="stroke" stroke-linejoin="round">${E(t)}</text>`};
  const b=pr(D.bas.la,D.bas.lo),h=pr(x.y.la,x.y.lo);
  s+=`<circle cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" r="7" fill="var(--murekkep)" stroke="var(--kara)" stroke-width="3"/>`;
  s+=`<g transform="translate(${f(h)})"><path d="M0 0C-2-7-11-11-11-19a11 11 0 1 1 22 0C11-11 2-7 0 0z" fill="var(--rota)" stroke="var(--kara)" stroke-width="2.500"/><circle cy="-19" r="4" fill="var(--kara)"/></g>`;
  s+=yz([D.bas.la,D.bas.lo],D.bas.tur==='konum'?'Konumun':D.bas.ad.replace(' Marmaray',''),b[1]>h[1]-6);
  const sn=et[et.length-1];if(sn){const q=pr(sn[0][0],sn[0][1]);if(Math.hypot(q[0]-b[0],q[1]-b[1])>34)s+=yz(sn[0],sn[1],true)}
  return`<svg class="harita-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${E(D.bas.ad+' ile '+x.y.ad+' arasındaki yol')}">${s}</svg>`;
}

/* ---------- parçalar ---------- */
const pil=d=>`<span class="durum d-${d.k}">${E(d.m)}</span>`;
const dkk=x=>`<div class="dk"><b>${x.r.dk}</b><small>dk</small></div>`;
const saatB=(y,h)=>!y.s?'Saat doğrulanmadı':!y.s[h]?'Kapalı':y.s[h][1]-y.s[h][0]===1440?'24 saat':sa(y.s[h][0])+' ile '+kap(y.s[h][1])+' arası';
function ozellik(y,t){const o=[`<span>${ik('saat')}${t.gun?GUN[t.h]:'Bugün'} ${E(saatB(y,t.h).replace('Kapalı','kapalı').replace('Saat doğrulanmadı','saati doğrulanmadı'))}</span>`];
  o.push(`<span>${y.u===true?'Ücretsiz':'Ücreti doğrulanmadı'}</span>`);
  if(y.rez===true)o.push('<span>Rezervasyonlu</span>');if(y.ol.wifi)o.push(`<span>${ik('wifi')}Wi-Fi</span>`);if(y.ol.priz)o.push(`<span>${ik('priz')}Priz</span>`);if(y.kap)o.push(`<span>${y.kap} kişilik</span>`);return`<div class="oz">${o.join('')}</div>`}
const yildiz=y=>`<button class="yil" data-a="fav" data-id="${E(y.id)}" aria-pressed="${D.fav.has(y.id)}" aria-label="Favori: ${E(y.ad)}">${ik('yildiz')}</button>`;
function kart(x,t){const y=x.y;return`<li class="kart"><div class="bas"><div><button class="ad" data-a="ac" data-id="${E(y.id)}">${E(y.ad)}</button><p class="kucuk">${E(y.ilce)}, ${E(y.kim)}</p></div>${dkk(x)}</div><div class="alt-sira">${pil(durum(y,t,x.r.dk))}${x.r.kolay&&x.r.tur!=='yuru'?'<span class="durum" style="color:var(--mar);padding-left:0">Marmaray ile kolay</span>':''}</div>${ozet(x.r)}<p class="neden">${E(neden(x))}</p>${ozellik(y,t)}<div class="dugler">${baglan(gmap(y),'Yol tarifi','ana')}<button class="dug yan" data-a="ac" data-id="${E(y.id)}">Ayrıntılar</button>${yildiz(y)}</div></li>`}
const satir=(x,t)=>`<li><button class="satir" data-a="ac" data-id="${E(x.y.id)}"><b class="a">${E(x.y.ad)}</b><span class="s">${E(durum(x.y,t,x.r.dk).m)}. ${E(x.r.tur==='yuru'?'Yürüyerek':x.r.adim.filter(a=>a.y==='hat').map(a=>a.t).join(', ')||'Otobüs')}${x.r.tur!=='yuru'&&x.r.aktarma===0?', aktarmasız':''}</span>${dkk(x)}</button></li>`;

/* ---------- BUGÜN ---------- */
const kurulu=()=>window.navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
const iphone=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const ADIM3=`<ol><li>Bu sayfayı Safari'de aç, alttaki <b>Paylaş</b> düğmesine (kutudan çıkan yukarı ok) dokun. Görünmüyorsa önce üç noktaya dokun.</li><li>Listeyi kaydırıp <b>Ana Ekrana Ekle</b> seçeneğine dokun.</li><li>Sağ üstte <b>Ekle</b> düğmesine dokun. Simge ana ekrana gelir, uygulama gibi açılır.</li></ol>`;
function bugun(){
  const o=oneri(),x=o.x,t=o.t,el=$('#s-bugun');let h='';
  if(PWA&&iphone()&&!kurulu()&&!dep.al('kurkapat',0))h+=`<section class="kurulum metin"><h2 style="margin:0">Telefonuna uygulama gibi ekle</h2>${ADIM3}<button class="dug yan" data-a="kurkapat">Bunu gizle</button></section>`;
  const tt=tatil(t);if(tt)h+=`<p class="uyari" style="margin-bottom:12px">${E(tt)}: resmî tatilde saatler değişebilir ya da yer kapalı olabilir. Gitmeden arayın.</p>`;
  if(x){const v=uygun(x,t),y=x.y;
    h+=`<h2>${o.sabah?'Sabah için önerilen yer':D.zaman?'Seçtiğin saat için önerilen yer':'Şimdi gidilecek en iyi yer'}</h2><article class="oneri"><button data-a="ac" data-id="${E(y.id)}" aria-label="${E(y.ad)} ayrıntıları" style="display:block;width:100%">${svgHarita(x,400,210)}</button><div class="oneri-ic"><div class="bas"><div><p class="ad">${E(y.ad)}</p><p class="kucuk">${E(y.ilce)}, ${E(y.kim)}</p></div>${dkk(x)}</div><div>${pil(o.sabah?{k:'acik',m:(t.gun?'Yarın ':'Bugün ')+saatB(y,t.h)}:durum(y,t,x.r.dk))}</div>${ozet(x.r)}<p class="neden">${E(neden(x))} ${v.kalan>=4320?'Kapanmıyor, istediğin kadar kalabilirsin.':'Varınca kapanışa '+sure(v.kalan)+' kalır.'}${y.rez===true?' Gitmeden yer ayırman gerekiyor.':''}</p>${ozellik(y,t)}<div class="iki">${baglan(gmap(y),'Yol tarifi','ana')}<button class="dug yan" data-a="ac" data-id="${E(y.id)}">Ayrıntılar</button></div></div></article>`;
    if(o.sabah)h+=`<p class="kucuk" style="margin-top:10px">Bu saatte raylı sistem çalışmıyor ya da bitmek üzere. Öneri ${E(o.sabah)} için. Gece açık yerler aşağıda.</p>`;
    else if(o.atlanan){const d=durum(o.atlanan.y,t,o.atlanan.r.dk);h+=`<p class="kucuk" style="margin-top:10px">Sıralamada ilk yer ${E(o.atlanan.y.ad)}, ama ${d.k==='acik'?'varınca kapanışa 1 saatten az kalıyor':'uygun değil: '+E(d.m.toLocaleLowerCase('tr'))}.</p>`}
  }else h+=`<div class="bos"><p>Bu saatte ulaşılabilecek açık bir yer bulunamadı.</p><button class="dug ana" data-a="secim">Saati değiştir</button></div>`;
  h+=canliH();
  const f=D.hepsi.filter(z=>D.fav.has(z.y.id)).sort((a,b)=>a.skor-b.skor);if(f.length)h+=`<h2>Favorilerin</h2><ul class="satir-l">${f.map(z=>satir(z,t)).join('')}</ul>`;
  if(o.l.length>1)h+=`<h2>Sıradaki yerler</h2><ul class="satir-l">${o.l.slice(1,6).map(z=>satir(z,t)).join('')}</ul><button class="dug yan" style="width:100%;margin-top:10px" data-a="git" data-s="liste">Bütün listeyi aç</button>`;
  const gece=D.hepsi.filter(z=>z.y.t24&&z.y.u===true).sort((a,b)=>a.skor-b.skor).slice(0,4);
  h+=`<h2>Gece de açık olanlar</h2><ul class="satir-l">${gece.map(z=>satir(z,t)).join('')}</ul><p class="kucuk" style="margin-top:8px">Raylı sistem gece yaklaşık 00.00 ile 06.00 arasında durur, cuma ve cumartesi geceleri bazı metro hatları çalışır. Dönüş saatini canlı tarifte kontrol et.</p>`;
  el.innerHTML=h;
}
function canliH(){
  if(!PWA)return'';const c=D.canli;
  if(!navigator.onLine)return`<div class="canli"><p><b>İnternet yok.</b> Liste, süreler ve harita telefondaki kayıttan çalışıyor. Canlı yol tarifi için bağlantı gerekir.</p></div>`;
  if(!c)return`<div class="canli"><p>Hava ve metro durumu alınıyor.</p></div>`;
  let s='';
  if(c.hava)s+=`<p><b>Hava:</b> ${Math.round(c.hava.temperature_2m)}°, ${havaAd(c.hava.weather_code)}${c.hava.precipitation>0?'. Yağış var, az yürünen yer seçmek iyi olur':''}</p>`;
  if(c.metro){const x=D.hepsi.length&&oneri().x,kul=x?x.r.adim.filter(a=>a.y==='hat').map(a=>a.k):[];
    s+=c.metro.length?`<p><b>Metro İstanbul duyuruları:</b> ${c.metro.map(m=>E(m.LineName)).join(', ')} için duyuru var.${c.metro.some(m=>kul.includes(m.LineName))?' Önerilen yol bu hattı kullanıyor.':''}</p><details style="padding:0;margin:0;background:none"><summary style="min-height:44px">Duyuruları oku</summary>${c.metro.map(m=>`<p style="margin-bottom:8px"><b>${E(m.LineName)}:</b> ${E(m.Description)}</p>`).join('')}</details>`:'<p><b>Metro İstanbul:</b> bildirilen aksama yok.</p>'}
  if(!s)return`<div class="canli"><p>Canlı hava ve metro bilgisi şu an alınamadı.</p></div>`;
  return`<div class="canli">${s}<p class="kucuk">Canlı, son kontrol ${c.saat}. Marmaray için canlı kaynak yok, sefer saatini Yol tarifi düğmesi gösterir.</p></div>`;
}
const havaAd=k=>k===0?'açık':k<=2?'az bulutlu':k===3?'bulutlu':k<=48?'sisli':k<=57?'çiseliyor':k<=67?'yağmurlu':k<=77?'karlı':k<=82?'sağanak':k<=86?'kar sağanağı':'gök gürültülü';

/* ---------- LİSTE ---------- */
const norm=s=>s.toLocaleLowerCase('tr').replace(/[âáà]/g,'a').replace(/î/g,'i').replace(/û/g,'u').replace(/ı/g,'i').replace(/ş/g,'s').replace(/ğ/g,'g').replace(/ü/g,'u').replace(/ö/g,'o').replace(/ç/g,'c');
const SUZ=[['ucretsiz','Ücretsiz',x=>x.y.u===true],['simdi','Açık',(x,t)=>durum(x.y,t,x.r.dk).k==='acik'],['mar','Marmaray ile kolay',x=>x.r.kolay],['yuru','Yürünür',x=>x.r.tur==='yuru'],['akt','Aktarmasız',x=>x.r.aktarma===0],['t24','7/24',x=>x.y.t24],['hs','Hafta sonu açık',x=>x.y.s&&x.y.s[5]&&x.y.s[6]],['aksam','21.00 sonrası açık',x=>x.y.s&&x.y.s[0]&&x.y.s[0][1]>1260],['rezsiz','Rezervasyon istemeyen',x=>x.y.rez===false],['wifi','Wi-Fi olan',x=>x.y.ol.wifi],['anadolu','Anadolu',x=>x.y.y==='A'],['avrupa','Avrupa',x=>x.y.y==='R'],['fav','Favoriler',x=>D.fav.has(x.y.id)]];
function suzulu(){
  const t=an(),q=norm(D.q.trim());let l=D.hepsi.filter(x=>SUZ.every(([k,,f])=>!D.suz.has(k)||f(x,t)));
  if(q){const p=q.split(/\s+/);l=l.filter(x=>{const m=norm([x.y.ad,x.y.ilce,x.y.adr,x.y.kim,...x.r.adim.filter(a=>a.y==='hat').map(a=>a.nereye)].join(' '));return p.every(k=>m.includes(k))})}
  const f={marmaray:(a,b)=>a.skor-b.skor,sure:(a,b)=>a.r.dk-b.r.dk||a.skor-b.skor,mesafe:(a,b)=>a.r.km-b.r.km}[D.sira];
  return l.sort(f);
}
function liste(kabuk){
  const el=$('#s-liste');
  if(kabuk||!$('#q'))el.innerHTML=`<div class="ara"><label>${ik('ara')}<input id="q" type="search" enterkeyhint="search" autocomplete="off" placeholder="Yer, ilçe ya da istasyon ara" aria-label="Ara" value="${E(D.q)}"></label></div><div class="suz" id="suz" role="group" aria-label="Süzgeçler"></div><div class="sirala"><span id="say" aria-live="polite"></span><select id="sira" aria-label="Sıralama"><option value="marmaray">Marmaray kolaylığı</option><option value="sure">En kısa süre</option><option value="mesafe">En yakın mesafe</option></select></div><ul id="kartlar"></ul><div id="devam"></div>`;
  $('#sira').value=D.sira;const sx=$('#suz').scrollLeft;
  $('#suz').innerHTML=SUZ.map(([k,a])=>`<button class="cip" data-a="suz" data-k="${k}" aria-pressed="${D.suz.has(k)}">${a}</button>`).join('');$('#suz').scrollLeft=sx;
  const l=suzulu(),t=an();$('#say').textContent=`${D.hepsi.length} yerden ${l.length} tanesi`;
  $('#kartlar').innerHTML=l.slice(0,D.kac).map(x=>kart(x,t)).join('');
  $('#devam').innerHTML=!l.length?`<div class="bos"><p>Bu seçimlere uyan yer yok.</p><button class="dug ana" data-a="temizle">Süzgeçleri temizle</button></div>`:l.length>D.kac?`<button class="dug yan" style="width:100%;margin-top:14px" data-a="devam">${Math.min(20,l.length-D.kac)} yer daha göster</button>`:'';
}

/* ---------- HARİTA ---------- */
let H=null;
const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
function harita(){
  if(!H){
    const m=L.map('lharita',{zoomControl:false,preferCanvas:true,minZoom:9,maxZoom:18,maxBounds:[[40.6,27.8],[41.75,30.1]],attributionControl:true});
    m.attributionControl.setPrefix('');m.attributionControl.addAttribution('© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> katkıcıları (ODbL)');
    if(matchMedia('(min-width:900px)').matches)L.control.zoom({position:'topright',zoomInTitle:'Yakınlaştır',zoomOutTitle:'Uzaklaştır'}).addTo(m);
    m.createPane('zemin').style.zIndex=150;H={m,z:L.layerGroup().addTo(m),h:L.layerGroup().addTo(m),y:L.layerGroup().addTo(m),p:L.layerGroup().addTo(m),e:L.layerGroup().addTo(m),yol:L.layerGroup().addTo(m)};
    m.setView([40.985,29.06],12);
    if(PWA&&navigator.onLine)karo();
    m.on('zoomend',()=>{boyut();etiket()});m.on('moveend',etiket);
    m.on('click',()=>{if(D.sec){D.sec=null;haritaSec()}});
  }
  zeminCiz();pinler();haritaSec();setTimeout(()=>H.m.invalidateSize(),60);
}
function karo(){if(H.karo)return;let hata=0;H.karo=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,minZoom:9}).on('tileerror',()=>{if(++hata>6&&H.karo){H.karo.remove();H.karo=null;zeminCiz()}}).addTo(H.m)}
function zeminCiz(){
  const r=L.canvas({pane:'zemin'});H.z.clearLayers();H.h.clearLayers();if(H.zr)H.zr.remove();H.zr=r;$('#lharita').style.background=css('--deniz');
  ALT.kara.forEach(p=>L.polygon(p,{renderer:r,interactive:false,stroke:true,color:css('--konturu'),weight:.8,opacity:.6,fillColor:css('--kara'),fillOpacity:1}).addTo(H.z));
  ALT.sinir.forEach(l=>L.polyline(l,{renderer:r,interactive:false,color:css('--konturu'),weight:.8,opacity:.35,dashArray:'2 5'}).addTo(H.z));
  AG.hat.forEach(h=>L.polyline(h.s.map(i=>[AG.st[i][1],AG.st[i][2]]),{interactive:false,color:h.k==='B1'?css('--mar'):h.c,weight:h.k==='B1'?4:2.2,opacity:h.k==='V'?.5:.75,dashArray:h.k==='V'?'3 6':null}).addTo(H.h));
}
const buy=()=>{const z=H.m.getZoom();return z<11?5:z<13?7:9};
function boyut(){H.y.eachLayer(l=>l.setRadius(buy()))}
function pinler(){
  H.y.clearLayers();const t=an(),l=suzulu();H.l=l;
  const rk={acik:css('--acik'),kapali:css('--kapali'),belirsiz:css('--belirsiz')},bos=css('--kart');
  const on={kapali:0,belirsiz:1,acik:2};l.map(x=>[x,durum(x.y,t,x.r.dk).k]).sort((a,b)=>on[a[1]]-on[b[1]]||b[0].skor-a[0].skor).forEach(([x,d])=>{L.circleMarker([x.y.la,x.y.lo],{radius:buy(),color:d==='belirsiz'?rk[d]:bos,weight:2,fillColor:d==='belirsiz'?bos:rk[d],fillOpacity:1,bubblingMouseEvents:false}).on('click',()=>{D.sec=x.y.id;haritaSec(true)}).addTo(H.y)});
  const o=oneri().x;H.p.clearLayers();
  L.circleMarker([D.bas.la,D.bas.lo],{radius:9,color:bos,weight:3,fillColor:css('--murekkep'),fillOpacity:1,interactive:false}).addTo(H.p).bindTooltip(E(D.bas.tur==='konum'?'Konumun':D.bas.ad),{permanent:true,direction:'top',className:'et',offset:[0,-8]});
  if(o){L.marker([o.y.la,o.y.lo],{icon:L.divIcon({className:'',iconSize:[34,42],iconAnchor:[17,42],html:`<svg width="34" height="42" viewBox="-13 -32 26 33"><path d="M0 0C-2-7-11-11-11-19a11 11 0 1 1 22 0C11-11 2-7 0 0z" fill="var(--rota)" stroke="var(--kart)" stroke-width="2"/><circle cy="-19" r="4" fill="var(--kart)"/></svg>`}),title:'Önerilen: '+o.y.ad,alt:'Önerilen: '+o.y.ad}).on('click',()=>{D.sec=o.y.id;haritaSec(true)}).addTo(H.p)}
  $('#h-ust').innerHTML=`<div class="gosterge"><span><i style="background:var(--rota)"></i>Önerilen</span><span><i style="background:var(--acik)"></i>Açık</span><span><i style="background:var(--kapali)"></i>Kapalı</span><span><i style="border:2px solid var(--belirsiz)"></i>Doğrulanmadı</span></div>${D.q||[...D.suz].some(k=>k!=='ucretsiz')?`<button class="cip" data-a="temizle">Süzgeç açık, ${l.length} yer. Temizle</button>`:''}`;etiket();
}
function etiket(){
  H.e.clearLayers();const z=H.m.getZoom(),b=H.m.getBounds();
  if(z>=9&&z<12&&!H.karo){const bp=H.m.latLngToContainerPoint([D.bas.la,D.bas.lo]);ALT.ilce.forEach(([n,a,o])=>b.contains([a,o])&&H.m.latLngToContainerPoint([a,o]).distanceTo(bp)>70&&H.e.addLayer(L.marker([a,o],{interactive:false,keyboard:false,icon:L.divIcon({className:'et et-i',html:E(n),iconSize:[90,14]})})))};
  if(z>=13){const g=new Set(),mar=new Set(AG.hat.find(h=>h.k==='B1').s);AG.st.forEach((s,i)=>{if(!b.contains([s[1],s[2]])||g.has(s[0]))return;if(z<14&&!mar.has(i))return;g.add(s[0]);H.e.addLayer(L.circleMarker([s[1],s[2]],{radius:3.5,interactive:false,color:css('--murekkep'),weight:1.5,fillColor:css('--kart'),fillOpacity:1}));H.e.addLayer(L.marker([s[1],s[2]],{interactive:false,keyboard:false,icon:L.divIcon({className:'et',html:E(s[0]),iconSize:null,iconAnchor:[-7,8]})}))})}
}
function haritaSec(kay){
  H.yol.clearLayers();const x=D.sec&&D.no.get(D.sec),el=$('#h-alt');if(!x){el.innerHTML='';return}
  let onc=[D.bas.la,D.bas.lo];const hep=[onc];
  x.r.adim.forEach(a=>{if(a.y==='hat'){L.polyline(a.yol,{color:css('--kart'),weight:11,opacity:.9,interactive:false}).addTo(H.yol);L.polyline(a.yol,{color:renkC(a),weight:6,interactive:false}).addTo(H.yol);hep.push(...a.yol);onc=a.yol[a.yol.length-1]}else{const p=a.son?[x.y.la,x.y.lo]:[a.la,a.lo];L.polyline([onc,p],{color:css('--rota'),weight:5,dashArray:a.y==='otobus'?'12 8':'1 9',lineCap:'round',interactive:false}).addTo(H.yol);hep.push(p);onc=p}});
  L.circleMarker([x.y.la,x.y.lo],{radius:12,color:css('--rota'),weight:4,fill:false,interactive:false}).addTo(H.yol);
  const t=an();
  el.innerHTML=`<div class="kart"><div class="bas"><div><button class="ad" data-a="ac" data-id="${E(x.y.id)}">${E(x.y.ad)}</button><p class="kucuk">${E(x.y.ilce)}</p></div>${dkk(x)}</div><div>${pil(durum(x.y,t,x.r.dk))}</div>${ozet(x.r)}<div class="dugler">${baglan(gmap(x.y),'Yol tarifi','ana')}<button class="dug yan" data-a="ac" data-id="${E(x.y.id)}">Ayrıntılar</button><button class="yil" data-a="seckapat" aria-label="Kapat">${ik('kapat')}</button></div></div>`;
  if(kay)H.m.fitBounds(L.latLngBounds(hep),{paddingTopLeft:[40,80],paddingBottomRight:[40,el.offsetHeight+50],maxZoom:15});
}

/* ---------- BİLGİ ---------- */
const trh=s=>{const[y,a,g]=s.split('-');return+g+' '+AY[a-1]+' '+y};
function bilgi(){
  const Y=VERI.yerler,yok=Y.filter(y=>!y.la&&y.d!=='kapali'),kp=Y.filter(y=>y.d==='kapali'),tm=dep.al('tema','oto');
  $('#s-bilgi').innerHTML=`<div class="metin"><h2 style="margin:0">Sıralama nasıl yapılıyor?</h2><p>Kapıdan kapıya tahmini süreye her aktarma için 8, metro ya da vapur için 3, otobüs gereken her bölüm için yaklaşık 14 dakika eklenir. Marmaray ile aktarmasız gidilen ve yürünen yerler böylece üste çıkar.</p><p>Saati doğrulanamayan yerler 15, açık olduğu doğrulanamayan yerler 25 dakika geriye alınır. Başlangıcı değiştirince aynı kural o noktaya göre yeniden çalışır.</p></div>
  <details><summary>Süreler nasıl hesaplanıyor?</summary><div class="metin"><p>Bütün süreler tahmindir, canlı değildir. Marmaray süreleri istasyonlar arası tarife farkından, metro ve tramvay süreleri Metro İstanbul'un yayımladığı toplam hat süresinden hesaplandı. Üstüne ortalama bekleme ve perona inme süresi eklendi.</p><p>Yürüyüş, kuş uçuşu mesafe yüzde 30 uzatılıp saatte 4,6 km ile hesaplandı. Otobüs bölümleri 8 dakika bekleme, şehir içinde saatte 16 km, uzun yolda 32 km ile kaba tahmindir, hat numarası için canlı tarife bak.</p><p>Canlı sefer saatini Yol tarifi düğmesi açar: Google Haritalar o anki toplu taşımayı gösterir. Apple Haritalar Türkiye'de toplu taşıma tarifi vermediği için yalnız yürüyüşte öneriliyor.</p></div></details>
  <details><summary>Bilgiler ne kadar güncel?</summary><div class="metin"><p>Yer bilgileri ${trh(VERI.guncelleme)} tarihinde kaynaklarından okundu. Her yerin ayrıntısında kaynağı ve doğrulanamayan bilgisi yazıyor.</p><p>${Y.length} yer kayıtlı: ${D.hepsi.length} tanesi haritada, ${yok.length} tanesinin adresi tam bulunamadığı için aşağıda ayrı listede.</p>${PWA?'<p>İnternet varken her açılışta yeni yer dosyası olup olmadığına bakılır. Hava ve Metro İstanbul duyuruları canlı alınır. İnternet yoksa telefondaki son kayıt kullanılır.</p><button class="dug yan" data-a="yenile">Şimdi güncelle</button>':'<p>Bu sayfada canlı bilgi ve konum yok. Konumla sıralama, internetsiz açılma ve canlı hava ile metro duyuruları telefon sürümünde var.</p><a class="dug yan" href="https://frknfrkn2.github.io/istanbul-calisma-haritasi/" target="_blank" rel="noopener">Telefon sürümünü aç</a>'}<p>Boş yer sayısını canlı veren bir kaynak bulunamadı. Kalabalık günlerde gitmeden aramak iyi olur.</p></div></details>
  <details><summary>Sınav tarihleri</summary><div class="metin"><p><b>TYT:</b> 19 Haziran 2027 Cumartesi, ${gunFark(2027,5,19)} gün kaldı.</p><p><b>AYT ve YDT:</b> 20 Haziran 2027 Pazar, ${gunFark(2027,5,20)} gün kaldı.</p><p><b>YKS başvurusu:</b> 4 Şubat ile 2 Mart 2027 arası.</p><p><b>Sonuçlar:</b> 21 Temmuz 2027.</p><p>Kaynak: <a href="https://www.osym.gov.tr" target="_blank" rel="noopener">ÖSYM takvimi</a>, 26 Aralık 2026'da okundu.</p></div></details>
  ${PWA?`<details><summary>iPhone'a uygulama gibi ekle</summary><div class="metin">${ADIM3}<p>Ana ekrandan açınca internetsiz de çalışır.</p></div></details>`:''}
  <details><summary>Konumu bulunamayan ${yok.length} yer</summary><p class="kucuk" style="padding-bottom:6px">Bu yerler gerçek, ama kapı adresi doğrulanamadığı için süre hesaplanmadı.</p><ul class="yer-l">${yok.map(y=>`<li><b>${E(y.ad)}</b><br>${y.ay?E(y.ilce)+', açık adresi bulunamadı':E(y.adr)}. ${E(saatB(y,simdi().h))}.${y.tel?' '+telH(y.tel):''} <a href="${E(ara(y))}" target="_blank" rel="noopener">Haritada ara</a></li>`).join('')}</ul></details>
  ${kp.length?`<details><summary>Şu an kapalı ${kp.length} yer</summary><ul class="yer-l">${kp.map(y=>`<li><b>${E(y.ad)}</b><br>${E(y.ilce)}. ${E(y.nt||'')}</li>`).join('')}</ul></details>`:''}
  <details><summary>Gizlilik ve kaynaklar</summary><div class="metin"><p>${PWA?'Konumun yalnız telefonunda hesaplanır, hiçbir yere gönderilmez. Yol tarifini açtığında başlangıç noktası Google Haritalar bağlantısına yazılır. ':''}Favorilerin ve notların yalnız bu cihazda durur.</p><p>Harita, istasyon ve ilçe verisi © OpenStreetMap katkıcıları ve Overture Maps Foundation (ODbL). Hat süreleri Metro İstanbul, yer bilgileri İBB, belediyeler ve Kültür ve Turizm Bakanlığı sayfaları.</p></div></details>
  <h2>Görünüm</h2><div class="uclu" role="group" aria-label="Görünüm">${[['oto','Otomatik'],['light','Açık'],['dark','Koyu']].map(([k,a])=>`<button class="cip" data-a="tema" data-k="${k}" aria-pressed="${tm===k}" style="text-align:center">${a}</button>`).join('')}</div>`;
}
const ara=y=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(y.ad+', '+y.ilce+', İstanbul');
const telH=t=>{const n=t.split(/[\/(]/)[0].replace(/\D/g,'');return`<a href="tel:${n.length===7?n:n.startsWith('0')||n.length<10?n:'0'+n}">${E(t)}</a>`};

/* ---------- AYRINTI ---------- */
let odak=null;
function levha(bas,ic,sabit){odak=odak||document.activeElement;$('#levha').innerHTML=`<div class="levha" role="dialog" aria-modal="true" aria-label="${E(bas)}"><div class="levha-ust"><button data-a="kapat" aria-label="Geri">${ik('geri')}</button><p>${E(bas)}</p></div><div class="levha-ic" tabindex="-1">${ic}</div>${sabit||''}</div>`;$('.levha-ic').focus({preventScroll:true});$('#uyg').inert=true}
function kapat(geriden){if(!$('#levha').innerHTML)return;$('#levha').innerHTML='';$('#uyg').inert=false;D.ac=null;if(odak&&odak.isConnected)odak.focus({preventScroll:true});odak=null;if(!geriden&&gec){gec=false;try{history.back()}catch(e){}}}
let gec=false;const itele=()=>{if(gec)return;try{history.pushState({l:1},'');gec=true}catch(e){}};
addEventListener('popstate',()=>{gec=false;kapat(true)});
function adimH(x){
  const y=x.y,c=[];const li=(cls,rk,ic,b,p)=>c.push(`<li class="adim ${cls}" style="${rk?'--rk:'+rk:''}"><span class="nk">${ic?ik(ic):''}</span><b>${b}</b>${p?`<p class="kucuk">${p}</p>`:''}</li>`);
  const A=x.r.adim,il=A[0];
  if(il.son||il.dk>=1.5)li('yy',null,null,'Başla: '+E(D.bas.tur==='konum'?'bulunduğun yer':D.bas.ad),'');
  A.forEach((a,i)=>{const s=A[i+1];
    if(a.y==='yuru'&&!a.son){if(a.dk>=1.5)li('',s&&s.y==='hat'?renk(s):null,'yuru',`Yürü: ${E(a.kime)} istasyonu`,`${yuvar(a.dk)} dk, yaklaşık ${met(a.m)}`)}
    else if(a.y==='otobus'&&!a.son)li('',s&&s.y==='hat'?renk(s):null,'otobus',`Otobüs: ${E(a.kime)} yönü`,`${yuvar(a.dk)} dk, yaklaşık ${met(a.m)}. Hat için canlı tarife bak.`);
    else if(a.y==='gec')li('',s&&s.y==='hat'?renk(s):null,'yuru',`Aktarma: ${E(a.kime)}`,`Yürüyerek ${yuvar(a.dk)} dk`);
    else if(a.y==='hat'){const son=s&&s.y!=='hat';
      li('',renk(a),null,`Bin: ${hat(a)} ${E(a.nereden)}`,`${a.yon?E(a.yon)+'. ':''}${a.k==='V'?'':a.durak+' durak, '}yaklaşık ${yuvar(a.dk)} dk${a.bekle?' (bekleme dahil)':''}`);
      li(son&&s.y!=='hat'?'yy':'',null,null,`İn: ${E(a.nereye)}`,'')}
    else if(a.son)li('','var(--rota)',a.y==='otobus'?'otobus':'yuru',E(y.ad),a.y==='otobus'?`Otobüs ya da dolmuşla ${yuvar(a.dk)} dk, yaklaşık ${met(a.m)}. Hat için canlı tarife bak.`:`Yürüyerek ${yuvar(a.dk)} dk, yaklaşık ${met(a.m)}`)});
  return`<ol>${c.join('')}</ol>`;
}
function ayrinti(id){
  const x=D.no.get(id);if(!x)return;D.ac=id;const y=x.y,t=an(),d=durum(y,t,x.r.dk),w=simdi().h,v=d.v;
  const ol=[];if(y.ol.wifi)ol.push('Wi-Fi');if(y.ol.priz)ol.push('Priz');if(y.ol.sessiz)ol.push('Sessiz çalışma alanı');if(y.ol.bilgisayar)ol.push('Bilgisayar');if(y.ol.kantin)ol.push(y.ol.kantin===true?'Kantin ya da kafe':'Kantin: '+y.ol.kantin);if(y.ol.ikram)ol.push(y.ol.ikram===true?'Ücretsiz ikram':y.ol.ikram);
  const bilinmeyen=[];if(!y.s)bilinmeyen.push('çalışma saati');if(y.u!==true)bilinmeyen.push('ücretsiz olduğu');if(!y.ol.wifi)bilinmeyen.push('Wi-Fi');if(!y.ol.priz)bilinmeyen.push('priz');if(!y.kap)bilinmeyen.push('kapasite');if(y.rez==null)bilinmeyen.push('rezervasyon koşulu');if(y.yak)bilinmeyen.push('kapının tam konumu');
  const tt=tatil(t),ek=Math.round(x.skor-x.r.dk);
  const ic=`<div><h1>${E(y.ad)}</h1><p class="kucuk" style="margin-top:4px">${E(y.tur)}, ${E(y.kim)}</p></div>
  <div style="display:flex;justify-content:space-between;align-items:center;gap:12px"><div style="display:grid;gap:6px;justify-items:start">${pil(d)}${v&&v.kalan<4320&&d.k==='acik'?`<span class="kucuk">Varınca kapanışa ${sure(v.kalan)} kalır</span>`:''}</div><div style="display:flex;gap:12px;align-items:center">${dkk(x)}${yildiz(y)}</div></div>
  ${tt?`<p class="uyari">${E(tt)}: tatilde saatler değişebilir. Gitmeden arayın.</p>`:''}${y.d==='belirsiz'?'<p class="uyari">Açık olduğu resmî kaynaktan doğrulanamadı. Gitmeden arayın.</p>':''}${y.yak?'<p class="kucuk">Haritadaki nokta yaklaşıktır. Yol tarifi düğmesi adresi yazıyla açar.</p>':''}
  <div class="harita-kut">${svgHarita(x,400,190)}</div>
  <section><h2>Nasıl gidilir?</h2>${adimH(x)}<p class="kucuk">Toplam yaklaşık ${x.r.dk} dk, tahmin. ${x.r.aktarma?x.r.aktarma+' aktarma':'Aktarma yok'}, ${yuvar(x.r.yuruyus)} dk yürüyüş. Kuş uçuşu ${x.r.km.toFixed(1).replace('.',',')} km. ${ek>0?`Sıralamada ${x.r.dk} dakikalık süreye ${ek} puan eklendi.`:'Sıralamada ek puan yok.'}</p>${y.ul?`<p style="margin-top:8px"><b>Yerin kendi ulaşım notu:</b> ${E(y.ul)}</p>`:''}
  <div class="dgrup" style="margin-top:12px">${baglan(gmap(y,true),'Bulunduğum yerden','yan')}${baglan(gmap(y,false,true),'Dönüş yolu','yan')}${x.r.tur==='yuru'?baglan(`https://maps.apple.com/?saddr=${D.bas.la},${D.bas.lo}&daddr=${y.la},${y.lo}&dirflg=w`,'Apple Haritalar','yan'):''}<button class="dug yan" data-a="haritada" data-id="${E(y.id)}">Haritada göster</button></div></section>
  <section><h2>Çalışma saatleri</h2>${y.s?`<ul class="gunler">${GUN.map((g,i)=>`<li class="${i===w?'bugun':''}"><span>${g}${i===w?', bugün':''}</span><span>${saatB(y,i)}</span></li>`).join('')}</ul>`:'<p>Doğrulanmış bir saat bulunamadı. Gitmeden arayın.</p>'}${y.sn?`<p class="kucuk" style="margin-top:8px">${E(y.sn)}</p>`:''}${y.gy?`<p class="kucuk" style="margin-top:8px">${kap(y.gy[0]===0?0:y.gy[0])} ile ${sa(y.gy[1])} arasında yeni giriş alınmıyor.</p>`:''}</section>
  <section><h2>Giriş ve olanaklar</h2><dl class="bilgi"><dt>Ücret</dt><dd>${y.u===true?'Ücretsiz':'Doğrulanmadı'}</dd><dt>Giriş</dt><dd>${E(y.gir||'Doğrulanmadı')}</dd><dt>Yer ayırma</dt><dd>${y.rez===true?'Rezervasyon gerekiyor':y.rez===false?'Gerekmiyor':'Doğrulanmadı'}</dd><dt>Olanaklar</dt><dd>${ol.length?ol.map(E).join(', '):'Doğrulanmadı'}</dd>${y.kap?`<dt>Kapasite</dt><dd>${y.kap} kişi</dd>`:''}</dl>${y.nt?`<p style="margin-top:10px">${E(y.nt)}</p>`:''}</section>
  <section><h2>Adres ve telefon</h2><p>${E(y.adr)}</p>${y.ay?'<p class="kucuk">Açık adresi bulunamadı, konum haritadan alındı.</p>':''}<div class="dgrup" style="margin-top:10px"><button class="dug yan" data-a="kopya" data-m="${E(y.ad+', '+y.adr)}">Adresi kopyala</button>${y.tel?telH(y.tel).replace('<a ','<a class="dug yan" ').replace(/>[^<]*</,'>Ara: '+E(y.tel)+'<'):''}${PWA&&navigator.share?`<button class="dug yan" data-a="paylas" data-id="${E(y.id)}">${ik('paylas')}Paylaş</button>`:''}</div></section>
  <section><h2>Kendi notun</h2><textarea data-n="${E(y.id)}" aria-label="Kendi notun" placeholder="Örneğin: üst kat sessiz, pencere kenarında priz var">${E(dep.al('not.'+y.id,''))}</textarea><p class="kucuk">Yalnız bu cihazda durur.</p></section>
  <section><h2>Kaynaklar</h2>${bilinmeyen.length?`<p class="kucuk" style="margin-bottom:8px">Doğrulanamayanlar: ${bilinmeyen.join(', ')}.</p>`:''}<ul class="kaynak">${y.k.map(k=>`<li><a href="${E(k.u)}" target="_blank" rel="noopener">${E(k.a)}</a>${k.n?'<br>'+E(k.n):''}</li>`).join('')}</ul><p class="kucuk">${trh(VERI.guncelleme)} tarihinde okundu.${y.kk?' Konum: '+E(/^https?:/.test(y.kk)?'MEB Okul Dışı Öğrenme sayfası':y.kk)+'.':''}</p></section>`;
  levha(y.ilce,ic,`<div class="sabit">${baglan(gmap(y),x.r.tur==='yuru'?'Yürüyüş tarifini aç':'Canlı yol tarifini aç','ana')}</div>`);itele();
}
function secim(){
  const s=simdi(),z=D.zaman,gun=[...Array(7)].map((_,i)=>{const t=ileri(s,i);return`<option value="${i}"${z&&z.gun===i?' selected':''}>${i===0?'Bugün':i===1?'Yarın':GUN[t.h]}, ${t.g} ${AY[t.a]}</option>`}).join('');
  const saat=[];for(let m=480;m<1440;m+=30)saat.push(`<option value="${m}"${z&&z.dk===m?' selected':''}>${sa(m)}</option>`);
  const mar=AG.hat.find(h=>h.k==='B1').s.map(i=>AG.st[i]).reverse(),gor=new Set(mar.map(m=>m[0])),dig=AG.st.filter(q=>!gor.has(q[0])&&gor.add(q[0])).sort((a,b)=>a[0].localeCompare(b[0],'tr'));
  const op=l=>l.map(q=>`<option value="${q[1]},${q[2]}"${D.bas.tur==='ist'&&D.bas.la===q[1]?' selected':''}>${E(q[0])}</option>`).join('');
  levha('Nereden, ne zaman?',`<div class="secim">${PWA?`<button class="dug ana" data-a="konum">${ik('hedef')}Konumumu kullan</button><p class="kucuk">Konumun telefonda kalır, hiçbir yere gönderilmez.</p>`:'<p class="kucuk">Konumla sıralama telefon sürümünde var. Burada istasyon seçebilirsin.</p>'}<button class="dug yan" data-a="erenkoy">Erenköy Marmaray</button><label>Başka bir istasyon<select id="ist"><option value="">İstasyon seç</option><optgroup label="Marmaray">${op(mar)}</optgroup><optgroup label="Metro, tramvay, metrobüs, iskele">${op(dig)}</optgroup></select></label><h2>Gidiş zamanı</h2><button class="dug yan" data-a="simdi">Şimdi</button><div class="dgrup"><label>Gün<select id="zg">${gun}</select></label><label>Saat<select id="zs">${saat.join('')}</select></label></div></div>`,`<div class="sabit"><button class="dug ana" style="width:100%" data-a="uygula">Uygula</button></div>`);
  if(!z){const y=Math.min(1410,Math.max(480,Math.ceil(s.dk/30)*30));$('#zs').value=y}D.zd=false;['zg','zs'].forEach(i=>$('#'+i).onchange=()=>D.zd=true);itele();
}

/* ---------- genel ---------- */
let tz;const toast=m=>{const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(tz);tz=setTimeout(()=>t.hidden=true,3200)};
function ust(){
  const t=an();$('#nereden').textContent=D.bas.tur==='konum'?'Bulunduğun yer':D.bas.ad;
  $('#ne-zaman').textContent=t.canli?'Başlangıç, şimdi':'Başlangıç, '+(t.gun===0?'bugün ':t.gun===1?'yarın ':GUN[t.h].toLocaleLowerCase('tr')+' ')+sa(t.dk);
  const g=gunFark(2027,5,19);$('#sayac').innerHTML=g>0?`<b>${g}</b><small>gün, TYT</small>`:g===0?'<b>Bugün</b><small>TYT</small>':'<b>YKS</b><small>2027</small>';$('#sayac').setAttribute('aria-label',g>0?`TYT sınavına ${g} gün kaldı`:'Sınav tarihleri');
}
const genis=()=>matchMedia('(min-width:900px)').matches;
function ciz(){ust();if(D.s==='bugun')bugun();if(D.s==='liste')liste();if(D.s==='bilgi')bilgi();if(D.s==='harita'||genis())harita()}
function git(s){D.s=s;['bugun','liste','harita','bilgi'].forEach(k=>{$('#s-'+k).hidden=k!==s&&!(k==='harita'&&genis())});document.querySelectorAll('.alt button').forEach(b=>b.dataset.s===s?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));ciz()}
function basla(b){D.bas=b;if(b.tur!=='konum')dep.yaz('bas',b);D.kac=20;D.sec=null;hesapla();kapat();ciz();if(H)H.m.setView([b.la,b.lo],12);const p=$('#s-'+D.s);if(p&&D.s!=='harita')p.scrollTop=0}
function konum(){
  if(!navigator.geolocation)return toast('Bu cihaz konum vermiyor. İstasyon seçebilirsin.');toast('Konum alınıyor');
  navigator.geolocation.getCurrentPosition(p=>{const la=p.coords.latitude,lo=p.coords.longitude;
    if(la<40.75||la>41.65||lo<27.9||lo>29.95)return toast('İstanbul dışında görünüyorsun. İstasyon seçebilirsin.');
    basla({ad:'Bulunduğun yer',la:+la.toFixed(5),lo:+lo.toFixed(5),tur:'konum'});toast('Bulunduğun yere göre sıralandı')},
    e=>toast(e.code===1?'Konum izni kapalı. Ayarlar, Gizlilik, Konum Servisleri bölümünden açabilirsin.':'Konum alınamadı. İstasyon seçebilirsin.'),{enableHighAccuracy:true,timeout:12000,maximumAge:60000});
}
async function canliAl(){
  if(!PWA||!navigator.onLine)return;const c={};const al=u=>fetch(u,{signal:AbortSignal.timeout?AbortSignal.timeout(9000):undefined}).then(r=>r.ok?r.json():null).catch(()=>null);
  const[h,m]=await Promise.all([al('https://api.open-meteo.com/v1/forecast?latitude=40.97&longitude=29.08&current=temperature_2m,precipitation,weather_code&timezone=Europe%2FIstanbul'),al('https://api.ibb.gov.tr/MetroIstanbul/api/MetroMobile/V2/GetServiceStatuses')]);
  if(h&&h.current)c.hava=h.current;if(m&&Array.isArray(m.Data))c.metro=m.Data;c.saat=sa(simdi().dk);D.canli=c;if(D.s==='bugun')bugun();
}
async function veriAl(sesli){
  if(!PWA)return;try{const r=await fetch('veri.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw 0;const v=await r.json();if(!Array.isArray(v.yerler)||!v.yerler.length)throw 0;
    if(v.surum>VERI.surum){VERI=v;hesapla();ciz();toast('Yer bilgileri yenilendi')}else if(sesli)toast('Yer bilgileri zaten güncel: '+trh(VERI.guncelleme))}catch(e){if(sesli)toast('Şu an güncellenemedi, kayıtlı bilgiler kullanılıyor')}
}
function tema(k){if(k==='oto'){if(!PWA&&window.UYG.kokTema)document.documentElement.dataset.theme=window.UYG.kokTema;else delete document.documentElement.dataset.theme}else document.documentElement.dataset.theme=k}
const EY={
  secim,ac:b=>ayrinti(b.dataset.id),kapat:()=>kapat(),
  sinav(){git('bilgi');const d=[...document.querySelectorAll('#s-bilgi details')].find(d=>d.textContent.startsWith('Sınav'));if(d){d.open=true;d.scrollIntoView({block:'start'})}},
  git:b=>{git(b.dataset.s)},
  fav(b){const i=b.dataset.id;D.fav.has(i)?D.fav.delete(i):D.fav.add(i);dep.yaz('fav',[...D.fav]);document.querySelectorAll('.yil[data-id]').forEach(e=>e.setAttribute('aria-pressed',D.fav.has(e.dataset.id)));toast(D.fav.has(i)?'Favorilere eklendi':'Favorilerden çıkarıldı');if(D.s==='bugun')bugun()},
  suz(b){const k=b.dataset.k;D.suz.has(k)?D.suz.delete(k):D.suz.add(k);if(k==='anadolu')D.suz.delete('avrupa');if(k==='avrupa')D.suz.delete('anadolu');dep.yaz('suz',[...D.suz]);D.kac=20;liste();if(H&&genis())pinler()},
  temizle(){D.suz=new Set(['ucretsiz']);D.q='';dep.yaz('suz',['ucretsiz']);liste(true);if(H&&(genis()||D.s==='harita'))pinler()},
  devam(){D.kac+=20;liste()},
  seckapat(){D.sec=null;haritaSec()},
  haritada(b){const i=b.dataset.id;kapat();D.sec=i;if(!genis())git('harita');setTimeout(()=>{H.m.invalidateSize();haritaSec(true)},90)},
  async kopya(b){const m=b.dataset.m;try{await navigator.clipboard.writeText(m);toast('Adres kopyalandı')}catch(e){const a=document.createElement('textarea');a.value=m;$('.levha-ic').append(a);a.select();let o=false;try{o=document.execCommand('copy')}catch(_){}a.remove();toast(o?'Adres kopyalandı':'Kopyalanamadı, adresi basılı tutarak seç')}},
  paylas(b){const x=D.no.get(b.dataset.id);navigator.share({title:x.y.ad,text:x.y.ad+', '+x.y.adr+'. '+neden(x),url:gmap(x.y,true)}).catch(()=>{})},
  kurkapat(){dep.yaz('kurkapat',1);bugun()},
  konum,erenkoy:()=>basla(ERENKOY),simdi(){D.zaman=null;kapat();ciz()},
  uygula(){const v=$('#ist').value,g=+$('#zg').value,m=+$('#zs').value;if(D.zd||D.zaman)D.zaman={gun:g,dk:m};if(v){const[a,o]=v.split(',').map(Number);const s=AG.st.find(q=>q[1]===a&&q[2]===o);basla({ad:s[0]+(AG.hat.find(h=>h.k==='B1').s.some(i=>AG.st[i]===s)?' Marmaray':''),la:a,lo:o,tur:'ist'})}else{kapat();ciz()}},
  tema(b){dep.yaz('tema',b.dataset.k);tema(b.dataset.k);bilgi();if(H)harita()},
  yenile(){veriAl(true);canliAl()}
};
document.addEventListener('click',e=>{const n=e.target.closest('.alt button');if(n){const ay=D.s===n.dataset.s;git(n.dataset.s);if(ay&&D.s!=='harita')$('#s-'+D.s).scrollTo({top:0});return}const b=e.target.closest('[data-a]');if(b&&EY[b.dataset.a])EY[b.dataset.a](b)});
document.addEventListener('input',e=>{if(e.target.id==='q'){D.q=e.target.value;D.kac=20;clearTimeout(D.qz);D.qz=setTimeout(()=>{liste();if(H&&genis())pinler()},140)}if(e.target.dataset.n)dep.yaz('not.'+e.target.dataset.n,e.target.value)});
document.addEventListener('change',e=>{if(e.target.id==='sira'){D.sira=e.target.value;dep.yaz('sira',D.sira);D.kac=20;liste()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')kapat()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(!D.ac&&!$('#levha').innerHTML&&D.s!=='liste')ciz();canliAl();veriAl()}});
addEventListener('online',()=>{canliAl();veriAl();if(H&&!H.karo&&PWA)karo()});addEventListener('offline',()=>{if(D.s==='bugun')bugun()});
let gn=genis();addEventListener('resize',()=>{if(genis()!==gn){gn=genis();if(gn&&D.s==='harita')D.s='bugun';git(D.s)}else if(H)H.m.invalidateSize()});
setInterval(()=>{if(!document.hidden&&D.s==='bugun'&&!$('#levha').innerHTML&&!D.zaman)bugun()},300000);
window.UYG.kokTema=document.documentElement.dataset.theme;const tk=dep.al('tema','oto');if(tk!=='oto')tema(tk);
if(genis()&&D.s==='harita')D.s='bugun';
ROTA.kur(AG,ALT.kara);hesapla();git('bugun');canliAl();veriAl();
if(PWA&&'serviceWorker'in navigator){const vardi=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(vardi&&!$('#levha').innerHTML&&!D.q)location.reload()});navigator.serviceWorker.register('sw.js').catch(()=>{})}
}
