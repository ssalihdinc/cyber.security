/* ------------------------------------------------------------------ */
/* Arayüz                                                              */
/* ------------------------------------------------------------------ */
const $=s=>document.querySelector(s),secs=[...document.querySelectorAll('section')],menu=[...document.querySelectorAll('nav a')];
const SAKIN=matchMedia('(prefers-reduced-motion: reduce)').matches,ADRES='aahmetdinc0606@gmail.com';
const SON=secs.length-1,DAR=matchMedia('(max-aspect-ratio:9/10),(max-width:760px) and (min-height:481px)'); // dar düzen: sahne üstte, metin altta
let tops=[],ustler=[],yol={},en=false,active=-1,oda=null;
const sinir=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),yumusak=(a,b,x)=>{x=sinir((x-a)/(b-a));return x*x*(3-2*x)};

function measure(){
  const H=innerHeight;
  tops=secs.map(s=>s.offsetTop);ustler=secs.map(s=>s.querySelector('article')?.offsetTop||0);
  const taban=tops[SON]+$('.gap').offsetHeight,boy=tops[SON]-tops[SON-1];
  // bas: kamera odadan geri çekilmeye başlar, son: terminal pencereyi doldurur
  yol={bas:tops[SON-1]+boy*.5,son:taban+H*.66};
  tops[SON]=yol.son+H*.03;
  kaydir();
}
function konum(){
  const y=scrollY;let i=0;while(i<SON-1&&y>=tops[i+1])i++;
  return{p:i+sinir((y-tops[i])/(tops[i+1]-tops[i])),q:sinir((y-yol.bas)/(yol.son-yol.bas))};
}
// Terminal masadaki monitörün içinde açılır: panel, monitörün sahnedeki yerine (yer) oturtulur ve kamerayla birlikte büyür.
// Oda çizilemiyorsa odaQ boş kalır, panel kaydırmayı doğrudan izler.
let odaQ=null,odaK=1,yer={f:1,x:0,y:0},terIz='';const ekran=$('.screen');
function terminal(k){const e=ekran.style,Q=odaQ??k.q,o=yumusak(.77,.85,Q)*odaK,iz=o&&[o,yer.x,yer.y,yer.f,Q>=1].join();if(iz===terIz)return;terIz=iz;e.setProperty('--o',o.toFixed(3));e.setProperty('--x',yer.x.toFixed(2)+'px');e.setProperty('--y',yer.y.toFixed(2)+'px');e.setProperty('--s',yer.f.toFixed(5));
  e.visibility=o?'visible':'hidden';e.pointerEvents=Q>.95?'auto':'none';ekran.classList.toggle('tam',Q>=1)}
function kaydir(){
  const k=konum();terminal(k);document.body.classList.toggle('dip',scrollY>ekran.offsetTop&&ekran.getBoundingClientRect().top<-24);
  const i=k.q>.5?SON:Math.min(SON-1,Math.round(k.p-.15));
  if(i!==active){active=i;menu.forEach((a,n)=>{a.classList.toggle('a',n===i);n===i?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')});
    const u=menu[i].parentNode;if(u.scrollWidth>u.clientWidth)u.scrollTo({left:menu[i].offsetLeft-(u.clientWidth-menu[i].offsetWidth)/2,behavior:SAKIN?'auto':'smooth'})}
}
addEventListener('scroll',kaydir,{passive:true});addEventListener('resize',measure);addEventListener('load',measure);document.fonts.ready.then(measure);

// Metnin arkasındaki gölge ekrana sabittir, yalnızca hangi yanda olduğu değişir
const io=new IntersectionObserver(es=>{es.forEach(e=>e.target.classList.toggle('on',e.isIntersecting));
  const i=secs.findIndex(s=>s.classList.contains('on'));const y=i<0||i===SON?'':i?i%2?'sag':'sol':'orta';document.body.dataset.perde=y;if(y)$('.perde.'+y).style.setProperty('--bas',ustler[i]+'px')},{rootMargin:'-35% 0px -35% 0px'});
secs.forEach(s=>io.observe(s));
const git=i=>{measure();scrollTo({top:tops[i]+(i&&i<SON?innerHeight*.2:0),behavior:SAKIN?'auto':'smooth'})};
// Sistemde animasyonlar kapalıyken tarayıcı tekerleği yumuşatmaz ve sayfa her tıkta 100 piksel zıplar. Aynı yol burada
// birkaç kareye yayılır. Dokunmatik yüzey, yakınlaştırma ve içi kayan alanlar (mesaj kutusu) tarayıcıya bırakılır.
if(SAKIN){let y=0,hedef=0,an=0,yol_=0;
  const icte=(n,d)=>{for(;n&&n!==document.body;n=n.parentElement)if(n.scrollHeight>n.clientHeight+1&&/auto|scroll/.test(getComputedStyle(n).overflowY)&&(d>0?n.scrollTop+n.clientHeight<n.scrollHeight-1:n.scrollTop>0))return true;return false};
  const kay=t=>{if(Math.abs(scrollY-y)>3){yol_=0;return}const dt=Math.min(50,t-an);an=t;y+=(hedef-y)*(1-Math.exp(-dt/85));if(Math.abs(hedef-y)<.6){y=hedef;yol_=0}scrollTo(0,y);if(yol_)yol_=requestAnimationFrame(kay)};
  addEventListener('wheel',e=>{const d=e.deltaMode===1?e.deltaY*100/3:e.deltaMode===2?e.deltaY*innerHeight:e.deltaY;
    if(e.ctrlKey||e.shiftKey||e.deltaX||!e.cancelable||Math.abs(d)<48||icte(e.target,d))return;e.preventDefault();
    if(!yol_){y=hedef=scrollY;an=performance.now();yol_=requestAnimationFrame(kay)}hedef=sinir(hedef+d,0,document.documentElement.scrollHeight-innerHeight)},{passive:false})}
menu.forEach((a,i)=>a.onclick=e=>{e.preventDefault();git(i)});
$('.atla').onclick=e=>{e.preventDefault();git(SON);$('textarea').focus({preventScroll:true})};

const ceviri=[...document.querySelectorAll('[data-en]')];ceviri.forEach(n=>n.dataset.tr=n.textContent);
$('#lang').onclick=()=>{
  en=!en;ceviri.forEach(n=>n.textContent=en?n.dataset.en:n.dataset.tr);
  const t=$('textarea');t.dataset.trPh??=t.placeholder;t.placeholder=en?t.dataset.enPh:t.dataset.trPh;t.ariaLabel=en?'Message':'Mesaj';
  $('nav').ariaLabel=en?'Sections':'Bölümler';
  document.documentElement.lang=en?'en':'tr';$('#lang').textContent=en?'TR':'EN';$('#lang').ariaLabel=en?'Türkçeye geç':'Switch to English';
  yazim();oda?.dil();measure();
};

// Ad: harfler tek tek çözülür. Her hücre son harfin genişliğine sabitlendiği için satır yerinden oynamaz.
(async function(){
  const h=$('h1'),abc='01#$%&<>/{}[]=+*ABCDEF9X',cells=[];
  h.setAttribute('aria-label','Ahmet Salih Dinç');h.textContent='';
  ['Ahmet Salih','Dinç'].forEach(k=>{const w=document.createElement('span');w.className='kelime';w.ariaHidden='true';
    [...k].forEach(ch=>{const s=document.createElement('span');s.textContent=ch;w.append(s);if(ch===' ')s.className='bos';else cells.push([s,ch])});h.append(w)});
  h.style.opacity=0;await Promise.race([document.fonts.load('700 60px "Chakra Petch"','Ahmet Salih Dinç'),new Promise(c=>setTimeout(c,1200))]).catch(()=>{});await girildi;h.style.opacity='';
  if(SAKIN)return;
  const em=parseFloat(getComputedStyle(h).fontSize),en_=cells.map(([s])=>s.getBoundingClientRect().width/em);
  cells.forEach(([s],i)=>{s.style.width=en_[i]+'em';s.className='x'});
  const t0=performance.now();let son=0;
  requestAnimationFrame(function tik(t){
    if(t-son>60){son=t;let kalan=0;cells.forEach(([s,ch],i)=>{if(t-t0>420+i*85){s.textContent=ch;s.className='';s.style.width=''}else{const a=en_[i]<.36?'|!:;1':en_[i]<.5?'1/[]{}7':abc;s.textContent=a[Math.random()*a.length|0];kalan++}});if(!kalan)return}
    requestAnimationFrame(tik);
  });
})();

// Terminal: nano durum satırı, blok imleç, özet, gönder ve kopyala
const kutu=$('textarea');let yazSay=0,ayna;
function yazim(e){
  const v=kutu.value,b=kutu.selectionStart,on=v.slice(0,b).split('\n'),satir=v.split('\n').length;
  $('#durum').textContent=v?(en?'Modified':'Değiştirildi'):'';
  $('#konum').textContent=v?(en?`[ line ${on.length}/${satir}, col ${on.at(-1).length+1}, ${v.length} chars ]`:`[ satır ${on.length}/${satir}, sütun ${on.at(-1).length+1}, ${v.length} karakter ]`):'';
  const im=$('#imlec');if(getComputedStyle(im).display==='none'&&document.activeElement!==kutu)return;
  if(!ayna){ayna=document.createElement('div');ayna.style.cssText='position:absolute;visibility:hidden;pointer-events:none;inset:0 0 auto 0;padding:.7rem .8rem;white-space:pre-wrap;overflow-wrap:break-word';kutu.parentNode.append(ayna)}
  ayna.style.width=kutu.clientWidth+'px';ayna.textContent=v.slice(0,b);const m=document.createElement('span');m.textContent='\u200b';ayna.append(m);
  im.style.transform=`translate(${m.offsetLeft}px,${m.offsetTop-kutu.scrollTop}px)`;
  if(e?.type==='input'){im.classList.add('yaz');clearTimeout(yazSay);yazSay=setTimeout(()=>im.classList.remove('yaz'),500)}
}
['input','keyup','click','focus','scroll','select'].forEach(t=>kutu.addEventListener(t,yazim));
kutu.addEventListener('input',async()=>{
  const v=kutu.value;if(!globalThis.crypto?.subtle)return;
  const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v));
  if(v===kutu.value)$('#sha').textContent=v?[...new Uint8Array(d)].map(b=>b.toString(16).padStart(2,'0')).join(''):'—';
});
$('#msg').onsubmit=e=>{e.preventDefault();location.href=`mailto:${ADRES}?subject=Portfolyo&body=`+encodeURIComponent(kutu.value)};
let kopyaSay=0;
$('#copy').onclick=async e=>{
  const d=e.currentTarget;let oldu=true;
  try{await navigator.clipboard.writeText(ADRES)}
  catch{const t=document.createElement('textarea');t.value=ADRES;t.style.cssText='position:fixed;opacity:0';document.body.append(t);t.select();oldu=document.execCommand('copy');t.remove()}
  d.textContent=oldu?(en?'Copied':'Kopyalandı'):ADRES;
  clearTimeout(kopyaSay);kopyaSay=setTimeout(()=>d.textContent=en?d.dataset.en:d.dataset.tr,oldu?1800:6000);
};
$('#copy').setAttribute('aria-live','polite');
measure();

// Tarayıcı terminali ilk kez çizerken ekran kartında derleme bekler (100-400 ms). Kaydırmanın ortasında
// takılmasın diye panel, sayfa açılırken bir kez göze görünmeyecek saydamlıkta çizilip kaldırılır.
document.fonts.ready.then(()=>{
  const k=ekran.cloneNode(true);k.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));k.inert=true;k.ariaHidden='true';
  k.style.cssText='position:fixed;inset:0;z-index:10;opacity:.003;transform:scale(.95);visibility:visible;pointer-events:none';document.body.append(k);k.animate({opacity:[.002,.004]},900).onfinish=()=>k.remove();
});

/* ------------------------------------------------------------------ */
/* Açılış: oda önce kodla yazılır                                      */
/* ------------------------------------------------------------------ */
// Duvarlardaki yazı, birazdan görünecek odayı kuran kodun kendisidir (odayiKur). Kabinler, ışık hatları, tavalar ve
// lambalar gerçek odanın ölçüleriyle, aynı kameradan çizilir; bağlanınca koridor boyunca bir ışık dalgası ilerler ve
// geçtiği yerde kod gerçek odaya dönüşür. Süreler ölçülmüştür. Tıklama, tuş, tekerlek ya da dokunma açılışı geçer.
let girisAni=0,odaHazir=false,girdik=false,adim=()=>{};
const girisZ=sn=>SAKIN?0:2.4*(1-yumusak(.25,2.9,sn)),dalga=sn=>32*Math.pow(sinir(sn/1.75),1.9); // kameranın geriden gelişi, dalganın yeri (m)
const girildi=new Promise(bitti=>{
  const K=$('#baglan'),ac=ms=>{girdik=true;if(odaHazir)girisAni=performance.now();setTimeout(()=>{document.body.classList.remove('acilis');bitti()},ms)};
  adim=n=>{if(n===3&&!odaHazir){odaHazir=true;if(girdik)girisAni=performance.now()}};
  if(scrollY>innerHeight*.5||location.hash.length>1){K.remove();ac(0);return}
  document.body.classList.add('acilis');
  const y=$('#kod'),bag=$('#bag'),t0=performance.now(),S={},sn=ms=>Math.max(.01,ms/1000).toFixed(2).replace('.',',')+' sn',nokta=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'.');
  const kaynak=odayiKur.toString(),UZ=16; // UZ: kodla yazılan koridorun boyu
  // Yazı, duvarın ekranda ilk göründüğü yerden başlar: dar ekranda bu daha uzaktır
  const ILK=Math.min(4,.95/(Math.tan((DAR.matches?74:60)*Math.PI/360)*innerWidth/innerHeight));
  let oran_=0,F=0,son=t0,bitis=0,kapali=false,kutu_=null,ortaK=0,koridor=null;
  requestAnimationFrame(()=>setTimeout(()=>{if(!kapali)koridor=koridorKur(K,kaynak)})); // önce ilk yazı ekrana gelir, tuval sonra kurulur
  let kurma=0; // odanın son kurulum adımı; sekme arkada beklediyse o süre sayılmaz
  adim=(n,oran)=>{const an_=performance.now();if(n===2){oran_=Math.max(oran_,oran);kurma=an_}else S[n]??=(n===3&&ilk>kurma?kurma:an_)-t0;if(n===3&&!odaHazir){odaHazir=true;if(girdik&&!girisAni)girisAni=performance.now()}};
  document.fonts.load('600 48px "JetBrains Mono"','ğış').then(()=>{adim(0);koridor?.harfler()},()=>adim(0));
  // Satırlar: komut elle yazılır, altındakiler iş bittikçe dolar
  const KOMUT='ssh misafir@ahmetsalihdinc',an=[];{let z=240,r=5;for(const c of KOMUT){r=r*16807%2147483647;z+=17+r%26+(c===' '||c==='@'?60:0);an.push(z)}}
  const satir=['','kaynak kod','yazı tipleri','grafik motoru','sunucu odası'].map((a,i)=>{const s=document.createElement('span'),e=document.createElement('em');s.textContent=i?a:'$ ';s.append(e);y.append(s);return[s,e]}),im=document.createElement('b');satir[0][0].append(im);
  const koy=(i,v)=>{const[s,e]=satir[i];if(e.textContent!==v)e.textContent=v;s.className='var'};
  const OL=['pointerdown','keydown','wheel','touchmove','scroll'],gec_=()=>kapat(true);
  function kapat(hizli){if(kapali)return;kapali=true;OL.forEach(o=>removeEventListener(o,gec_));K.classList.add('ac');ac(hizli?0:1040);
    const kaldir=()=>{K.remove();koridor?.birak()};if(hizli||!koridor||!odaHazir){K.animate({opacity:[1,0]},{duration:hizli?260:600,fill:'forwards'}).onfinish=kaldir;if(hizli)return}
    const f={duration:200,fill:'forwards'};y.animate({opacity:[1,0]},f);bag.animate({opacity:[1,0]},{...f,delay:700});if(koridor&&odaHazir)bitince=kaldir}
  let bitince=null;OL.forEach(o=>addEventListener(o,gec_,{passive:true}));
  // Arka plan sekmesinde açılan sayfada oda kurulur ama açılış, sekmeye geçildiği an başlar
  let ilk=document.hidden?0:t0;if(!ilk)K.style.animation='none';
  requestAnimationFrame(function tik(simdi){
    if(!ilk){ilk=performance.now();K.style.animation=''}
    const t=performance.now()-ilk,dt=Math.min(.1,(simdi-son)/1000);son=simdi;if(!K.isConnected)return;
    if(!kapali){
      const yaz=an.filter(a=>a<=t).length;koy(0,KOMUT.slice(0,yaz));const kom=yaz===an.length,g=t-an[an.length-1];
      const yuk=S[3]!=null||S[4]!=null?1:oran_,hedef=t<300?0:ILK+(UZ-ILK)*Math.min(Math.pow(sinir((t-300)/1750),1.3),.22+.78*yuk);F+=(hedef-F)*(1-Math.exp(-Math.max(0,dt)*9));if(hedef-F<.05)F=hedef;
      if(kom){if(g>70)koy(1,nokta(Math.round(kaynak.length*sinir(F/UZ)))+' karakter');if(g>150)koy(2,S[0]!=null?sn(S[0]):'…');if(g>230)koy(3,S[1]!=null?sn(S[1]):S[4]!=null?'yok':'…');if(g>310)koy(4,S[3]!=null?sn(S[3]):S[4]!=null?'yok':'%'+Math.round(oran_*100))}
      if(!bitis&&kom&&g>420&&(F>=UZ&&yuk===1||t>12000)){bitis=t;im.remove();bag.firstChild.after(im)}
      if(bitis){const n=Math.min(9,Math.floor((t-bitis)/38)),[a,z]=[bag.firstChild,bag.lastChild];if(a.textContent.length!==n){a.textContent='connected'.slice(0,n);z.textContent='connected'.slice(n)}ortaK=Math.min(1,ortaK+dt*5);if(t-bitis>680)kapat(false)}
    }
    if(koridor){const s=girisAni?(performance.now()-girisAni)/1000:0;if(!kutu_||bitis){const b=y.getBoundingClientRect();kutu_=[(b.left+b.right)/2,(b.top+b.bottom)/2,b.width/2,b.height/2]}
      koridor.ciz({F,w:kapali&&girisAni?dalga(s):-9,z:girisZ(s),t:t/1000,kutu:kutu_,yazi:kapali?0:1,orta:kapali?sinir(1.6-s*2):ortaK});
      if(bitince&&s>1.75){bitince();return}}
    requestAnimationFrame(tik)});
});

// Kodla yazılan koridor: tek üçgen, tek gölgelendirici. three.js beklenmez, işi bitince bağlamı bırakılır.
function koridorKur(K,kaynak){
  const c=document.createElement('canvas'),g=c.getContext('webgl2',{alpha:true,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});if(!g)return null;K.prepend(c);
  // Kaynak kod: her harf için glif sırası ve sözcük türü (0 düz, 1 anahtar, 2 metin, 3 sayı, 4 açıklama, 5 işlev)
  const HARF=[' '],SIRA_=new Map([[' ',0]]),A=[];
  for(const m of kaynak.matchAll(/(\/\/[^\n]*|\/\*[^]*?\*\/)|('[^'\n]*'|"[^"\n]*")|(\b(?:const|let|for|if|else|return|await|async|function|new|while|of|uniform|varying|void|float|vec[234]|mat[34]|int|bool)\b)|([\p{L}_$][\p{L}\d_$]*)(?=\()|([\p{L}_$][\p{L}\d_$]*)|(\d*\.?\d+)|(\s+)|([^])/gu)){
    const tur=m[1]?4:m[2]?2:m[3]?1:m[4]?5:m[6]?3:0;for(const h of m[7]?' ':m[0].replace(/\s+/g,' ')){let i=SIRA_.get(h);if(i===undefined){i=HARF.length;if(i>255)i=0;else{HARF.push(h);SIRA_.set(h,i)}}A.push(i,tur)}}
  const KW=512,KH=Math.floor(A.length/2/KW),N=KW*KH,ROW=Math.ceil(HARF.length/16),CW=32,CH=60;
  const doku=(n)=>{const t=g.createTexture();g.activeTexture(g.TEXTURE0+n);g.bindTexture(g.TEXTURE_2D,t);return t};
  doku(0);g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.texImage2D(g.TEXTURE_2D,0,g.RG8,KW,KH,0,g.RG,g.UNSIGNED_BYTE,new Uint8Array(A.slice(0,N*2)));for(const p of[g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,p,g.NEAREST);
  doku(1);const an=g.getExtension('EXT_texture_filter_anisotropic');if(an)g.texParameterf(g.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,4);
  const harfler=()=>{const k=document.createElement('canvas');k.width=CW*16;k.height=CH*ROW;const d=k.getContext('2d');d.fillStyle='#000';d.fillRect(0,0,k.width,k.height);d.fillStyle='#fff';d.font='600 47px "JetBrains Mono",Consolas,monospace';d.textAlign='center';d.textBaseline='middle';
    HARF.forEach((h,i)=>d.fillText(h,(i%16+.5)*CW,((i>>4)+.52)*CH));g.activeTexture(g.TEXTURE1);g.texImage2D(g.TEXTURE_2D,0,g.R8,g.RED,g.UNSIGNED_BYTE,k);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)};harfler();
  const tip=s=>[...s].map(x=>'CMNSBKH'.indexOf(x)).join();
  const VS='#version 300 es\nvoid main(){gl_Position=vec4(vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.),0.,1.);}';
  const FS=`#version 300 es
precision highp float;precision highp int;uniform vec2 ek;uniform vec4 kut;uniform float f,cz,F,w,t,yazi,orta;uniform sampler2D kd,at;out vec4 o;
const int SL[24]=int[24](${tip('NCSMMCNCKMCSNCHCNMMCSBCM')}),SR[24]=int[24](${tip('CNHCMMSCNBCMKCSNCMMCNSCM')});
const vec3 MAVI=vec3(.22,.62,1.);
const float KAT[7]=float[7](1.,.34,1.15,.9,.9,.42,.2);
const vec3 RENK[6]=vec3[6](vec3(.27,.50,.78),vec3(.62,.42,1.),vec3(1.,.76,.16),vec3(1.,.50,.15),vec3(.16,.42,.46),vec3(.30,.74,1.));
const float RU=.04445,SU=.0245;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
// Bir hücredeki harf: x keskin, y çevresindeki hale
vec2 harf(int i,vec2 c,vec2 gx,vec2 gy){vec2 s=vec2(1./16.,1./${ROW}.),u=(vec2(i&15,i>>4)+clamp(c,.03,.97))*s;return vec2(textureGrad(at,u,gx*s,gy*s).r,textureLod(at,u,2.6).r);}
ivec2 kod(int i){i=i%${N};return ivec2(texelFetch(kd,ivec2(i%${KW},i/${KW}),0).rg*255.+.5);}
float cizgi(float d,float k,float px){return smoothstep(k+px,k,abs(d))*min(1.,k*2./px+.25);}
// Kabin yüzü: her birim yüksekliği (1U) bir kod satırı. yan -1 sol, 1 sağ
vec3 kabin(float yan,float z,float y,float d,vec2 gx,vec2 gy,float dal){
  float j=floor(-z/.6),ic=-z/.6-j,u=yan<0.?ic:1.-ic;int m=int(mod(j,24.)),tip=yan<0.?SL[m]:SR[m];
  float r=(j+8.)*2.+(yan<0.?0.:1.),dr=cz+(j+.5)*.6,px=d/f;vec2 q=vec2((u*.6-.031)/SU,(1.982-y)/RU),k=floor(q);
  float gel=smoothstep(0.,.7,F-dr);vec3 s=MAVI*(.10*cizgi(min(ic,1.-ic)*.6,.004,px*1.5)+.05*cizgi(y-2.03,.003,px))*gel;
  if(k.x>=0.&&k.x<22.&&k.y>=0.&&k.y<42.){vec2 id=vec2(r,k.y);float a=h(id),b=h(id+17.3),gir=floor(b*b*7.),uz=mix(9.,23.,h(id+5.1)),x=k.x-gir,yz=(F-dr*.9-a*2.4)*15.;
    if(a>.12&&x>=0.&&k.x<uz){int n=int(r)*924+int(k.y)*22+int(x);if(dal>.05)n+=int(t*26.)*37+int(h(k)*90.);
      ivec2 v=kod(n);vec2 e=harf(v.x,fract(q),gx,gy);float bas=step(x,yz),uc=bas*step(yz-1.4,x);
      vec3 rk=RENK[v.y]*KAT[tip];if(tip==6)rk=RENK[5]*.35*step(8.,k.y)*step(k.y,24.);
      s+=bas*rk*(e.x*1.35+e.y*e.y*.5)+uc*vec3(.75,.92,1.)*1.1+dal*bas*vec3(.45,.8,1.)*(e.x*2.4+e.y*e.y);}}
  // ışık hatları: altta, üstte ve 2,4 m'de bir düşey
  float dz=abs(fract(-z/2.4+.5)-.5)*2.4,a=min(abs(y-.026),abs(y-2.108)),yan_=smoothstep(0.,.4,F-(cz-z)),c=cizgi(a,.0055,px)+cizgi(dz,.004,px*1.8)*step(y,2.1),hl=.0035/(a*a+.006)*.22+.0025/(dz*dz+.006)*.14;
  return s+MAVI*yan_*(c*(.85+3.*dal)+hl*(.55+2.*dal));}
void main(){
  vec2 p=gl_FragCoord.xy-ek*.5;vec3 R=vec3(p/f,-1.);float ax=abs(R.x)+1e-4,yn=R.x<0.?-1.:1.,tw=1.1/ax,yw=1.5+R.y*tw,zw=cz-tw;
  vec2 q=vec2(zw/SU,yw/RU),gx=dFdx(q),gy=dFdy(q);vec3 c=vec3(0.);float d=tw;
  #define DAL(D) (exp(-abs(w-(D))*1.7)*step(-4.,w))
  if(yw>=0.&&yw<=2.12)c=kabin(yn,zw,yw,tw,gx,gy,DAL(tw));
  else if(yw<0.){ // zemin: karo derzleri ve kabinlerin parlak zemindeki izi
    d=-1.5/R.y;vec2 a=vec2(R.x*d,cz-d);float px=d/f,gel=smoothstep(0.,1.2,F-d),e=DAL(d);
    float z1=abs(fract(a.y/.6+.5)-.5)*.6,x1=abs(fract(a.x/.6+.5)-.5)*.6;c=MAVI*gel*(.16*cizgi(z1,.003,px*d*.75)+.16*cizgi(x1,.003,px)+.5*e*(.25+cizgi(z1,.004,px*d)));
    float ym=-yw;if(ym<2.12)c+=kabin(yn,zw,ym,tw,gx*4.,gy*4.,0.)*mix(.24,.6,smoothstep(2.,9.,d));}
  else{ // tavan: kablo tavaları, fiber oluğu, yağmurlama borusu, karolar ve lambalar
    float tp=1.36/ax,yp=1.5+R.y*tp;d=yp<2.9?tp:1.4/R.y;float gel=smoothstep(0.,1.2,F-d),e=DAL(d),px=d/f;
    if(yp<2.9)c+=MAVI*gel*(.07*cizgi(abs(fract((cz-tp)/1.2+.5)-.5)*1.2,.004,px*2.)+.04+.35*e);
    else{vec2 a=vec2(R.x*d,cz-d);float z1=abs(fract(a.y/.6+.5)-.5)*.6,x1=min(abs(abs(a.x)-.15),abs(abs(a.x)-.75));c+=MAVI*gel*(.10*cizgi(z1,.003,px*d*.75)*step(.15,abs(a.x))+.10*cizgi(x1,.003,px)+.35*e);
      float zl=abs(fract(-a.y/2.4)-.5)*2.4;vec2 l=vec2(abs(a.x)-.15,zl-.6);float ic=max(l.x,l.y);if(ic<.02){vec2 g=vec2(a.x/.03,a.y/.075);float s=h(floor(g)+floor(t*3.+h(floor(g))*9.));c+=gel*vec3(.62,.85,1.)*(step(ic,0.)*(.10+.22*s*step(.3,fract(g.x))*step(.3,fract(g.y)))+cizgi(ic,.006,px*1.6)*.7+step(ic,0.)*e*2.5);}}
    for(int i=0;i<3;i++){float yk=i==0?2.3:i==1?2.5:2.8,tt=(yk-1.5)/R.y,x=R.x*tt,z=cz-tt,g=smoothstep(0.,1.2,F-tt)*exp(-tt*.05);if(tt>tp&&i>0)continue;
      if(i==2){c+=g*vec3(1.,.20,.14)*(.7*cizgi(abs(x+.3)-.022,.002,tt/f)+.14*cizgi(x+.3,.022,tt/f));continue;}
      float en=i==0?abs(x)-.83:x+.66,gen=i==0?.30:.12;if(en<0.||en>gen||(i==0&&tt>1.13/ax))continue;
      float sr=floor(en/.03),hiz=mix(.25,.9,h(vec2(sr,yn+float(i)*3.)))*(h(vec2(sr,9.))>.5?1.:-1.);vec2 u=vec2((z+t*hiz)/.034,en/.03);float tn=floor(u.x);
      int n=int(mod(tn,900.))+int(sr)*911+(yn<0.?0:5000);ivec2 v=kod(n);vec2 lg=vec2(tt*tt/(f*yk*.02),tt/f/.03);vec2 hr=harf(v.x,vec2(fract(u.y),1.-fract(u.x)),vec2(lg.y,0.),vec2(0.,lg.x*.6));
      vec3 rk=i==1?vec3(1.,.66,.12):mod(sr,4.)<1.?vec3(1.,.42,.1):mod(sr,4.)<2.?vec3(.16,.9,.78):vec3(.22,.5,1.);c+=g*rk*(hr.x*1.05+hr.y*hr.y*.4+.035)*(1.+2.*DAL(tt));}}
  c*=exp(-max(d-1.5,0.)*.085);
  // yazıların arkası sakinleşir
  vec2 a=max(abs(p-kut.xy)-kut.zw,0.)/ek.y;c*=mix(1.,smoothstep(-.02,.15,length(a)),yazi*.94);a=p/ek.y*vec2(.42,1.);c*=1.-.72*orta*smoothstep(.17,.05,length(a));
  // dalga geçince kod, gerçek odanın üstünde sönen bir ize dönüşür
  float k=w-d,al=(1.-smoothstep(-.1-d*.06,.7+d*.10,k))*(1.-smoothstep(4.5,11.5,w));c*=al+(1.-al)*exp(-max(k,0.)*.75)*.8;c=1.-exp(-c*1.55);o=vec4(c+vec3(.0196,.0235,.0314)*al,al);}`;
  const pr=g.createProgram(),der=(tur,s)=>{const x=g.createShader(tur);g.shaderSource(x,s);g.compileShader(x);g.attachShader(pr,x);return x},v=der(g.VERTEX_SHADER,VS),fs=der(g.FRAGMENT_SHADER,FS);g.linkProgram(pr);
  const par=g.getExtension('KHR_parallel_shader_compile');let U=null,TW=0,TH=0;const oda_=$('#c');
  return{harfler,ciz(d){
    if(!U){if(par&&!g.getProgramParameter(pr,par.COMPLETION_STATUS_KHR))return;if(!g.getProgramParameter(pr,g.LINK_STATUS)){c.remove();U={};return}
      U={};for(const n of['ek','kut','f','cz','F','w','t','yazi','orta','kd','at'])U[n]=g.getUniformLocation(pr,n);g.useProgram(pr);g.uniform1i(U.kd,0);g.uniform1i(U.at,1);g.bindVertexArray(g.createVertexArray());g.disable(g.BLEND);}
    if(!U.ek)return;const W=oda_.clientWidth,H=oda_.clientHeight,o=Math.min(devicePixelRatio||1,1.5);if(W!==TW||H!==TH){TW=W;TH=H;c.width=Math.round(W*o);c.height=Math.round(H*o);g.viewport(0,0,c.width,c.height)}
    const k=c.height/H,[x,y,a,b]=d.kutu;g.uniform2f(U.ek,c.width,c.height);g.uniform4f(U.kut,(x-W/2)*k,(H/2-y)*k,a*k,b*k);g.uniform1f(U.f,c.height/2/Math.tan((DAR.matches?74:60)*Math.PI/360));
    g.uniform1f(U.cz,d.z);g.uniform1f(U.F,d.F);g.uniform1f(U.w,d.w);g.uniform1f(U.t,d.t);g.uniform1f(U.yazi,d.yazi);g.uniform1f(U.orta,d.orta);g.drawArrays(g.TRIANGLES,0,3)},
    hata:()=>g.getShaderInfoLog(fs)+g.getProgramInfoLog(pr),
    birak(){g.getExtension('WEBGL_lose_context')?.loseContext()}};
}

/* ------------------------------------------------------------------ */
/* Sunucu odası. Birim: metre. Koridor -z yönünde uzanır.              */
/* ------------------------------------------------------------------ */
async function odayiKur(){
// three.js sayfayı bekletmeden, arka planda iner
const uc=$('#uc');if(!window.THREE&&!uc.dataset.hata)await new Promise(c=>{uc.addEventListener('load',c);uc.addEventListener('error',c)});
if(!window.THREE)return null;
adim(1);
const T=THREE,tuval=$('#c');let r;
try{r=new T.WebGLRenderer({canvas:tuval,antialias:false,alpha:false,powerPreference:'high-performance'})}catch(e){return null}
if(!r.capabilities.isWebGL2){r.dispose();return null}
r.extensions.get('EXT_color_buffer_float');r.extensions.get('EXT_color_buffer_half_float');
// Cihazın çizebildiği en hafif HDR biçimi: R11G11B10F, yoksa RGBA16F, o da yoksa 8 bit
const HDR=(function(){const g=r.getContext(),dene=(ic,f)=>{const t=g.createTexture(),b=g.createFramebuffer();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g[ic],4,4,0,f,g.HALF_FLOAT,null);g.bindFramebuffer(g.FRAMEBUFFER,b);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);const s=g.checkFramebufferStatus(g.FRAMEBUFFER)===g.FRAMEBUFFER_COMPLETE;g.bindFramebuffer(g.FRAMEBUFFER,null);g.bindTexture(g.TEXTURE_2D,null);g.deleteFramebuffer(b);g.deleteTexture(t);return s};
  const s=dene('R11F_G11F_B10F',g.RGB)?{type:T.HalfFloatType,hafif:1}:dene('RGBA16F',g.RGBA)?{type:T.HalfFloatType}:{};while(g.getError());r.state.reset();return s})();
// İş dilimleri: 10 ms'yi geçen kurulum tarayıcıya nefes aldırır, sayfa kurulurken de kayar
let nefT=performance.now();const kanal=new MessageChannel(),nefes=()=>performance.now()-nefT<10?0:new Promise(c=>{kanal.port1.onmessage=()=>{nefT=performance.now();c()};kanal.port2.postMessage(0)});
const TEL=Math.min(innerWidth,innerHeight)<700||(navigator.maxTouchPoints>1&&innerWidth<1100);
r.toneMapping=T.NoToneMapping;r.autoClear=true;r.setClearColor(0x000000,1);
// Ekranın yenileme aralığı, oda kurulurken ölçülür
let PER=16.7;const olcer=[];(function(){let o=0;requestAnimationFrame(function f(t){if(o&&t-o>2)olcer.push(t-o);o=t;if(olcer.length<60)requestAnimationFrame(f)})})();
const ANI=Math.min(TEL?4:6,r.capabilities.getMaxAnisotropy());

const ARA=7.2,TUR=14.4,KOR=1.1,TAVAN=2.9,GOZ=1.5;           // bölüm arası, tekrar boyu, yarı koridor, tavan, göz
const DIP=-(SON-1)*ARA-TUR,DONEM=TEL?3:4; // dip duvar, çizilen tekrar sayısı
const KSON=-(SON-1)*ARA;

// Aynı düzen her yüklemede çıksın diye tohumlu rastgele
let tohum=7;const rnd=(a=0,b=1)=>{tohum=(tohum*16807)%2147483647;return a+(b-a)*(tohum-1)/2147483646},sec=d=>d[rnd()*d.length|0];

// Etiket ve ekran yazıları tuvale çizildiği için önce yazı tipleri gelmeli
await Promise.race([Promise.all(['600 30px "Chakra Petch"','500 30px "Chakra Petch"','400 30px "JetBrains Mono"','600 30px "JetBrains Mono"'].map(f=>document.fonts.load(f,'ğışÇ'))),new Promise(c=>setTimeout(c,1500))]).catch(()=>{});nefT=performance.now();
adim(2,.08);

/* ---------- Doku boyacısı: renk, yükseklik, pürüz/metal ve ışık katmanları birlikte boyanır ---------- */
function boyaci(w,h,o){
  const yap=()=>{const c=document.createElement('canvas');c.width=w*o;c.height=h*o;const g=c.getContext('2d',{willReadFrequently:true});g.scale(o,o);return g};
  const A=yap(),H=yap(),M=yap(),E=yap(),gri=z=>`rgb(${z},${z},${z})`,pm=(ro,me)=>`rgb(255,${ro*255|0},${me*255|0})`;
  H.fillStyle=gri(128);H.fillRect(0,0,w,h);E.fillStyle='#000';E.fillRect(0,0,w,h);M.fillStyle=pm(.5,0);M.fillRect(0,0,w,h);
  const P={A,H,M,E,w,h,
    d(x,y,b,e,c,z,ro,me=0){if(c){A.fillStyle=c;A.fillRect(x,y,b,e)}if(z!=null){H.fillStyle=gri(z);H.fillRect(x,y,b,e)}if(ro!=null){M.fillStyle=pm(ro,me);M.fillRect(x,y,b,e)}},
    // Pahlı parça: kenarı açık, altı koyu
    p(x,y,b,e,c,z,ro,me=0){P.d(x,y,b,e,c,z-22,ro,me);P.d(x+2,y+2,b-4,e-4,c,z,ro,me);A.fillStyle='#ffffff16';A.fillRect(x,y,b,1.5);A.fillStyle='#0006';A.fillRect(x,y+e-1.5,b,1.5)},
    yuv(x,y,rx,ry,c,z){for(const[g,f]of[[A,c],[H,gri(z)]]){g.fillStyle=f;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill()}},
    vida(x,y,q=5){P.yuv(x,y,q,q,'#7d858d',150);M.fillStyle=pm(.35,1);M.fillRect(x-q,y-q,2*q,2*q);A.fillStyle='#22262b';A.fillRect(x-q*.6,y-.8,q*1.2,1.6);A.fillRect(x-.8,y-q*.6,1.6,q*1.2)},
    // LED 16 piksellik hücreye oturur; yanıp sönme shader'da hücre bazlı
    led(x,y,c,b=6,e=5){x=Math.floor(x/16)*16+5;y=Math.floor(y/16)*16+5;A.fillStyle='#000';A.fillRect(x-1,y-1,b+2,e+2);E.fillStyle=c;E.fillRect(x,y,b,e)},
    ekran(x,y,b,e){M.fillStyle=`rgb(0,40,0)`;M.fillRect(x,y,b,e)},
    y(s,x,y,c,f='600 13px "Chakra Petch",sans-serif',g=A){g.fillStyle=c;g.font=f;g.textBaseline='middle';g.fillText(s,x,y)},
    izgara(x,y,b,e,k=9,q=3.1){for(let j=0,yy=y+k/2;yy<y+e-1;j++,yy+=k*.866)for(let xx=x+(j%2?k:k/2);xx<x+b-1;xx+=k){A.fillStyle='#010203';A.beginPath();A.arc(xx,yy,q,0,7);A.fill();H.fillStyle=gri(70);H.beginPath();H.arc(xx,yy,q,0,7);H.fill()}}
  };
  return P;
}
function doku(c,o={}){const t=new T.CanvasTexture(c);t.anisotropy=ANI;if(o.srgb)t.encoding=T.sRGBEncoding;if(o.tekrar)t.wrapS=t.wrapT=T.RepeatWrapping;return t}
// Yükseklikten normal haritası; çukurlara kir ve gölge oturtur
async function kabart(P,guc,kir=1.3,isik=1){
  const c=P.H.canvas,w=c.width,h=c.height,s=document.createElement('canvas'),kw=s.width=w>>3,kh=s.height=h>>3;s.getContext('2d',{willReadFrequently:true}).drawImage(c,0,0,kw,kh);
  const b=document.createElement('canvas');b.width=w;b.height=h;const bg=b.getContext('2d',{willReadFrequently:true});bg.imageSmoothingQuality='high';bg.drawImage(s,0,0,w,h);
  const z=P.H.getImageData(0,0,w,h).data,y=bg.getImageData(0,0,w,h).data,n=new ImageData(w,h),N=n.data,g=document.createElement('canvas');g.width=w;g.height=h;
  const al=P.A.getImageData(0,0,w,h),D=al.data;
  for(let j=0;j<h;j++){if(!(j&31))await nefes();const u=(j?j-1:h-1)*w,a=(j<h-1?j+1:0)*w,o=j*w;
    for(let i=0;i<w;i++){const l=i?i-1:w-1,q=i<w-1?i+1:0,k=(o+i)*4;
      const dx=(z[(o+l)*4]-z[(o+q)*4])*guc,dy=(z[(a+i)*4]-z[(u+i)*4])*guc,v=127/Math.sqrt(dx*dx+dy*dy+1);
      N[k]=128+dx*v;N[k+1]=128+dy*v;N[k+2]=128+v;N[k+3]=255;
      const f=Math.max(.35,Math.min(1.1,1+(z[k]-y[k])/128*kir))*isik;D[k]*=f;D[k+1]*=f;D[k+2]*=f}}
  P.A.putImageData(al,0,0);g.getContext('2d').putImageData(n,0,0);return g;
}

/* ---------- Ön panel atlası: 2 sütun x 21U, gerçek cihaz tipleri ---------- */
const U=96,ATLAS={};
const atlas=boyaci(2048,2048,TEL?.5:1);
await(async function(){
  const P=atlas,{A,H}=P;P.d(0,0,2048,2048,'#0c0e10',128,.55,.2);
  const YES='#3dff7a',SARI='#ffb02e',MAVI='#4aa8ff',BEYAZ='#dfefff';
  let sut=0,ust=0;
  const ekle=(ad,u,ciz)=>{const x=sut*1024,y=16+ust*U,h=u*U;A.save();[A,H,P.M,P.E].forEach(g=>{g.save();g.beginPath();g.rect(x,y,1024,h);g.clip()});
    ciz(x,y,1024,h);P.d(x,y,1024,2,'#000',80);P.d(x,y+h-2,1024,2,'#000',80);
    [A,H,P.M,P.E].forEach(g=>g.restore());A.restore();ATLAS[ad]=[x/2048,1-(y+h)/2048,(x+1024)/2048,1-y/2048,u];ust+=u;if(ust>=21){ust=0;sut++}};
  const kulak=(x,y,h,c='#24282c')=>{for(const k of[x,x+988]){P.p(k,y+2,36,h-4,c,132,.45,.5);for(let i=0;i<Math.max(1,h/U);i++){P.vida(k+18,y+18+i*U,5.5);P.vida(k+18,y+78+i*U,5.5)}}};
  const etiket=(x,y,s)=>{P.d(x,y,88,17,'#d9dcd8',137,.6);P.y(s,x+4,y+9.5,'#15181b','600 11px "JetBrains Mono",monospace');for(let i=0;i<22;i++)P.d(x+52+i*1.5,y+3,rnd()<.5?.8:0,11,'#111')};
  const port=(x,y,ters)=>{P.d(x,y,15,14,'#8b9197',118,.35,.9);P.d(x+1.5,y+1.5,12,11,'#040506',40,.8);P.d(x+4.5,ters?y+10:y-0,6,3,'#040506',40);A.fillStyle='#b98d3a';for(let i=0;i<4;i++)A.fillRect(x+3.5+i*2.4,ters?y+2.5:y+9,1,2.5)};
  const no=()=>'SN'+(1e5+rnd()*9e5|0);

  // 1U sunucu, 10 disk
  for(const v of[0,1])ekle('srv1'+'ab'[v],1,(x,y,w,h)=>{
    P.p(x+36,y+3,952,h-6,v?'#2b3035':'#191c1f',128,.5,.4);kulak(x,y,h,v?'#6d747a':'#24282c');
    for(let k=0;k<10;k++){const a=x+64+(k%5)*150,b=y+10+(k/5|0)*39;P.p(a,b,144,35,v?'#7c8389':'#101214',142,.42,.6);P.d(a+30,b+6,92,23,'#06080a',112,.6,.3);P.izgara(a+30,b+6,92,23,7,2.2);
      P.p(a+5,b+5,20,25,v?'#a9afb4':'#30353a',158,.35,.7);P.led(a+126,b+4,YES);if(k%5<4)P.led(a+126,b+20,rnd()<.8?YES:SARI)}
    P.d(x+826,y+12,96,72,'#0a0c0e',112,.6,.3);P.izgara(x+826,y+12,96,72,8,2.7);
    P.yuv(x+950,y+30,11,11,'#565d64',150);P.yuv(x+950,y+30,7.5,7.5,'#15181b',138);P.led(x+944,y+52,YES,7,6);P.led(x+960,y+68,MAVI);etiket(x+836,y+74,no())});

  await nefes();
  // 2U, 24 dikey disk
  ekle('srv24',2,(x,y,w,h)=>{P.p(x+36,y+3,952,h-6,'#15181a',126,.5,.4);kulak(x,y,h);
    for(let k=0;k<24;k++){const a=x+50+k*38.4;P.p(a,y+10,35,h-22,'#1c2023',142,.45,.5);P.d(a+6,y+44,23,96,'#07090a',110,.6,.3);for(let j=0;j<12;j++)P.d(a+7,y+47+j*8,21,3.2,'#33393f',150,.4,.7);
      P.p(a+5,y+146,25,24,'#5b6268',160,.32,.8);P.d(a+13,y+150,9,4,k%6==0?'#c14b2a':'#23415f',166,.5);P.led(a+4,y+20,YES);if(k%2)P.led(a+20,y+20,rnd()<.85?YES:SARI)}});

  await nefes();
  // 2U, 12 büyük disk
  ekle('lff12',2,(x,y,w,h)=>{P.p(x+36,y+3,952,h-6,'#1a1d20',126,.5,.4);kulak(x,y,h,'#777e84');
    for(let k=0;k<12;k++){const a=x+48+(k%4)*232,b=y+9+(k/4|0)*59;P.p(a,b,227,55,'#9aa0a5',144,.36,.75);P.d(a+48,b+8,150,39,'#0a0c0e',112,.6,.3);P.izgara(a+48,b+8,150,39,8,2.8);P.p(a+8,b+8,32,39,'#c0c5c9',160,.3,.85);P.d(a+13,b+14,8,27,'#2b5f8f',150,.5);P.led(a+206,b+8,YES);P.led(a+206,b+30,rnd()<.8?YES:MAVI)}});

  await nefes();
  // 2U petek ön kapak
  ekle('petek',2,(x,y,w,h)=>{P.p(x+8,y+3,1008,h-6,'#1b1f22',146,.38,.6);P.d(x+40,y+16,820,h-32,'#07090a',118,.6,.3);P.izgara(x+40,y+16,820,h-32,17,7.4);
    P.p(x+400,y+62,110,66,'#2a2f34',156,.35,.7);P.d(x+880,y+22,106,56,'#02060a',120,.15);P.ekran(x+880,y+22,106,56);P.y('10.0.12.41',x+888,y+42,'#9fd4ff','600 16px "JetBrains Mono",monospace',P.E);P.y('218 W  24 °C',x+888,y+62,'#5f93b8','400 13px "JetBrains Mono",monospace',P.E);
    P.led(x+890,y+100,YES,7,6);P.led(x+922,y+100,MAVI);P.led(x+954,y+100,YES);etiket(x+888,y+150,no())});

  await nefes();
  // 4U depolama
  ekle('depo4',4,(x,y,w,h)=>{P.p(x+36,y+3,952,h-6,'#121416',124,.5,.4);kulak(x,y,h);
    for(let k=0;k<24;k++){const a=x+48+(k%4)*221,b=y+10+(k/4|0)*62;P.p(a,b,216,58,'#22262a',144,.45,.5);P.d(a+44,b+9,146,40,'#060809',110,.6,.3);P.izgara(a+44,b+9,146,40,8.5,3);P.p(a+7,b+8,30,42,'#4c5359',160,.35,.8);P.d(a+12,b+14,20,5,'#b8462b',164,.5);P.led(a+196,b+8,MAVI);P.led(a+196,b+32,YES)}
    P.d(x+936,y+12,46,h-24,'#0a0c0d',118,.5);for(let j=0;j<6;j++)P.led(x+944+(j%2)*18,y+30+j*52,j==3?SARI:YES)});

  await nefes();
  // 6U blade kasası
  ekle('blade6',6,(x,y,w,h)=>{P.p(x+6,y+3,1012,h-6,'#24282c',126,.45,.6);kulak(x,y,h,'#565d63');
    for(let k=0;k<14;k++){const a=x+44+k*67;P.p(a,y+12,63,428,'#15181a',146,.42,.5);P.d(a+9,y+96,45,210,'#050708',108,.6,.3);P.izgara(a+9,y+96,45,210,9,3.3);P.p(a+8,y+22,47,20,'#777f86',164,.3,.85);P.d(a+13,y+27,37,5,k%5==2?'#3f6f98':'#a33d28',168,.5);P.p(a+8,y+404,47,26,'#777f86',164,.3,.85);
      P.led(a+8,y+54,YES);P.led(a+26,y+54,rnd()<.7?YES:MAVI);P.led(a+42,y+54,YES);P.led(a+8,y+72,rnd()<.2?SARI:YES);etiket(a-12,y+330,no());P.d(a+9,y+350,45,36,'#0a0c0e',120)}
    for(let k=0;k<6;k++){const a=x+44+k*156;P.p(a,y+450,151,h-462,'#30353a',148,.42,.6);P.d(a+10,y+460,96,h-484,'#060809',112,.6,.3);P.izgara(a+10,y+460,96,h-484,9,3.2);P.p(a+114,y+462,14,h-488,'#8a9298',166,.3,.9);P.led(a+132,y+470,YES)}});

  await nefes();
  // Boş paneller ve menfez
  ekle('kor1',1,(x,y,w,h)=>{P.p(x+2,y+2,w-4,h-4,'#1c1f22',134,.5,.3);[[18,24],[18,72],[1006,24],[1006,72]].forEach(v=>P.vida(x+v[0],y+v[1]))});
  ekle('menfez1',1,(x,y,w,h)=>{P.p(x+2,y+2,w-4,h-4,'#1c1f22',134,.5,.3);for(let j=0;j<5;j++)for(let k=0;k<9;k++){P.d(x+58+k*102,y+13+j*15,88,7,'#010202',50,.9);P.d(x+58+k*102,y+20+j*15,88,2,'#4a5057',160,.4,.4)}[[18,24],[18,72],[1006,24],[1006,72]].forEach(v=>P.vida(x+v[0],y+v[1]))});
  while(sut===0){ekle('dolgu'+ust,1,(x,y,w,h)=>P.p(x+2,y+2,w-4,h-4,'#1c1f22',134,.5,.3))}

  await nefes();
  // 48 portlu anahtar
  for(const v of[0,1])ekle('sw48'+'ab'[v],1,(x,y,w,h)=>{P.p(x+36,y+3,952,h-6,v?'#3a4046':'#16191c',130,.42,.5);kulak(x,y,h,v?'#3a4046':'#16191c');
    for(let b=0;b<4;b++){const g=x+60+b*192;P.d(g-4,y+20,186,62,'#0b0d0f',116,.6);for(let k=0;k<12;k++)for(const s of[0,1]){port(g+k*15,y+26+s*27,!s);}
      for(let k=0;k<11;k++){if(rnd()<.86)P.led(g+k*16.4,y+4,rnd()<.88?YES:SARI,5,4);if(rnd()<.6)P.led(g+k*16.4,y+84,rnd()<.8?YES:SARI,5,4)}}
    for(let k=0;k<4;k++){P.d(x+838+(k%2)*46,y+22+(k/2|0)*30,40,25,'#aab0b5',140,.28,1);P.d(x+842+(k%2)*46,y+25+(k/2|0)*30,32,19,'#050607',50)}
    P.y('48 x 1000BASE-T',x+838,y+12,'#8f989f','500 11px "Chakra Petch",sans-serif');P.led(x+944,y+22,YES,7,6);P.led(x+944,y+40,YES);P.led(x+944,y+58,MAVI)});

  await nefes();
  // 32 yuvalı fiber omurga anahtarı
  ekle('qsfp',1,(x,y,w,h)=>{P.p(x+36,y+3,952,h-6,'#1a1d20',130,.42,.5);kulak(x,y,h);
    for(let k=0;k<32;k++){const a=x+52+(k%16)*52,b=y+12+(k/16|0)*38;P.d(a,b,47,33,'#b2b8bd',142,.25,1);const dolu=rnd()<.6;P.d(a+4,b+4,39,24,dolu?'#2a2e33':'#050607',dolu?120:40,.4,dolu?.7:0);if(dolu){P.d(a+8,b+22,31,7,sec(['#1f8f86','#1f8f86','#caa21a','#2d5f9e']),168,.5)}}
    for(let k=0;k<48;k++)if(rnd()<.8)P.led(x+52+k*17,y+82,rnd()<.8?YES:MAVI,5,4);P.led(x+944,y+30,YES,7,6)});

  await nefes();
  // Patch paneller
  const patch=(x,y,n0)=>{for(let b=0;b<4;b++){const g=x+66+b*226;P.d(g,y+12,206,16,'#e4e6e2',140,.65);for(let k=0;k<6;k++){P.y(String(n0+b*6+k+1).padStart(2,'0'),g+10+k*34,y+20.5,'#23272b','600 11px "JetBrains Mono",monospace');P.p(g+3+k*34,y+36,29,32,'#0d0f11',142,.5);port(g+10+k*34,y+45,1)}}};
  ekle('patch24',1,(x,y,w,h)=>{P.p(x+2,y+3,w-4,h-6,'#212528',130,.5,.35);patch(x,y,0);[18,1006].forEach(a=>{P.vida(x+a,y+22);P.vida(x+a,y+74)})});
  ekle('patch48',2,(x,y,w,h)=>{P.p(x+2,y+3,w-4,h-6,'#212528',130,.5,.35);patch(x,y,0);patch(x,y+U,24);[18,1006].forEach(a=>{P.vida(x+a,y+22);P.vida(x+a,y+170)})});

  await nefes();
  // 7U omurga kasası: yatay hat kartları
  ekle('omurga7',7,(x,y,w,h)=>{P.p(x+4,y+3,1016,h-6,'#1a1d20',126,.45,.5);kulak(x,y,h);
    P.p(x+42,y+12,92,h-24,'#24282c',142,.45,.5);P.izgara(x+50,y+70,76,h-150,11,4);P.led(x+60,y+28,YES,7,6);P.led(x+92,y+28,YES);P.y('FAN',x+72,y+h-40,'#9aa3aa','600 15px "Chakra Petch",sans-serif');
    for(let c=0;c<7;c++){const b=y+12+c*92.5;P.p(x+142,b,840,88,c==3?'#41474d':'#2a2e32',146,.42,.55);P.p(x+146,b+14,16,60,'#9aa1a7',166,.3,.9);P.p(x+962,b+14,16,60,'#9aa1a7',166,.3,.9);P.vida(x+154,b+44,4);
      if(c==3||c==4){P.d(x+180,b+14,150,58,'#0a0c0e',116,.6);P.izgara(x+180,b+14,150,58,8,2.8);P.y('SUP-'+(c-2),x+345,b+24,'#cdd3d8','600 15px "Chakra Petch",sans-serif');for(let k=0;k<4;k++)port(x+346+k*24,b+44,1);for(let k=0;k<7;k++)P.led(x+470+k*32,b+30,k%3?YES:MAVI,7,6);P.d(x+720,b+20,140,48,'#070809',110);P.izgara(x+720,b+20,140,48,8,2.8)}
      else{for(let k=0;k<48;k++)port(x+176+(k%24)*32,b+22+(k/24|0)*31,k<24);for(let k=0;k<44;k++)if(rnd()<.8)P.led(x+176+k*17,b+3,rnd()<.85?YES:SARI,5,4)}}});

  await nefes();
  // Fırçalı kablo geçişi
  ekle('firca',1,(x,y,w,h)=>{P.p(x+2,y+3,w-4,h-6,'#1f2326',134,.5,.35);P.d(x+60,y+20,904,56,'#020303',70,.95);for(let i=0;i<1500;i++){const a=x+60+rnd(0,904),b=rnd()<.5;P.d(a,b?y+20:y+46,1,30,sec(['#0b0c0d','#17191b','#202326']),90+rnd(0,40))}[18,1006].forEach(a=>{P.vida(x+a,y+22);P.vida(x+a,y+74)})});

  await nefes();
  // Kesintisiz güç kaynağı ve akü modülü
  ekle('ups3',3,(x,y,w,h)=>{P.p(x+6,y+3,1012,h-6,'#1a1d1f',134,.42,.35);kulak(x,y,h);for(let j=0;j<13;j++)P.d(x+60,y+26+j*18,560,8,'#030404',60,.9);
    P.d(x+680,y+40,200,132,'#02070a',118,.14);P.ekran(x+680,y+40,200,132);const g=P.E;P.y('ONLINE',x+696,y+64,'#8fd0ff','600 24px "JetBrains Mono",monospace',g);P.y('YÜK   41 %',x+696,y+98,'#6fb0dc','400 21px "JetBrains Mono",monospace',g);P.y('AKÜ  100 %',x+696,y+124,'#6fb0dc','400 21px "JetBrains Mono",monospace',g);g.fillStyle='#2c6d99';g.fillRect(x+696,y+144,168,10);g.fillStyle='#8fd0ff';g.fillRect(x+696,y+144,70,10);
    for(let k=0;k<4;k++)P.p(x+688+k*48,y+196,38,30,'#3a4045',160,.4,.2);P.led(x+900,y+56,YES,7,6);P.led(x+900,y+88,YES,7,6);P.yuv(x+936,y+210,17,17,'#3a4045',158);etiket(x+700,y+246,no())});
  ekle('aku2',2,(x,y,w,h)=>{P.p(x+6,y+3,1012,h-6,'#1a1d1f',134,.42,.35);kulak(x,y,h);for(let j=0;j<8;j++)P.d(x+60,y+24+j*18,800,8,'#030404',60,.9);P.led(x+900,y+60,YES,7,6);etiket(x+880,y+140,no())});
  await nefes();
  // Güvenlik duvarı ve KVM çekmecesi
  ekle('duvar1',1,(x,y,w,h)=>{P.p(x+36,y+3,952,h-6,'#8c9399',132,.34,.7);kulak(x,y,h,'#8c9399');P.d(x+60,y+16,300,60,'#0a0c0e',112,.6,.3);P.izgara(x+60,y+16,300,60,10,3.7);for(let k=0;k<12;k++)port(x+400+k*24,y+(k%2?52:24)*1,k%2==0);for(let k=0;k<8;k++){P.d(x+712+(k%4)*44,y+20+(k/4|0)*30,38,24,'#c3c8cc',142,.25,1);P.d(x+716+(k%4)*44,y+23+(k/4|0)*30,30,18,'#050607',50)}for(let k=0;k<6;k++)P.led(x+896+(k%3)*18,y+20+(k/3|0)*36,k==4?SARI:YES)});
  while(sut===1)ekle('dolgub'+ust,1,(x,y,w,h)=>{P.p(x+2,y+2,w-4,h-4,'#1c1f22',134,.5,.3);P.p(x+430,y+30,164,36,'#101214',118,.5)});

  await nefes();
  // Kullanım izi: ince çizikler ve toz
  for(let i=0;i<900;i++){const a=rnd(0,2048),b=rnd(0,2048);A.strokeStyle=rnd()<.6?'#ffffff0d':'#0000001f';A.lineWidth=rnd(.4,1.1);A.beginPath();A.moveTo(a,b);A.lineTo(a+rnd(-46,46),b+rnd(-7,7));A.stroke()}
  for(let i=0;i<9000;i++){A.fillStyle=rnd()<.5?'#d8d2c414':'#0000001c';A.fillRect(rnd(0,2048),rnd(0,2048),rnd(1,2.4),rnd(1,2.4))}
})();

/* ---------- Geometri biriktirici: her şey tek parça örülür, çizim çağrısı az kalır ---------- */
const YUZ=[[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]]];
const KOSE=[[-1,-1],[1,-1],[1,1],[-1,1]],KUTU=(function(){ // pahlı kutunun köşe ve üçgen tablosu
  const v=[],t=[],bul={};
  YUZ.forEach(([n,u,w],f)=>KOSE.forEach(([a,b])=>{const s=[0,1,2].map(i=>n[i]+u[i]*a+w[i]*b);bul[f+':'+s]=v.length;v.push({f,n,s})}));
  for(let f=0;f<6;f++)t.push(f*4,f*4+1,f*4+2,f*4,f*4+2,f*4+3);
  const nokta=q=>q.s.map((c,i)=>c*(q.n[i]?1:.8)),ekle=(a,b,c)=>{const[A,B,C]=[a,b,c].map(i=>nokta(v[i])),U=B.map((x,i)=>x-A[i]),W=C.map((x,i)=>x-A[i]);
    const n=[U[1]*W[2]-U[2]*W[1],U[2]*W[0]-U[0]*W[2],U[0]*W[1]-U[1]*W[0]];n[0]*(A[0]+B[0]+C[0])+n[1]*(A[1]+B[1]+C[1])+n[2]*(A[2]+B[2]+C[2])>0?t.push(a,b,c):t.push(a,c,b)};
  const yuz=(e,s)=>YUZ.findIndex(([n])=>n[e]===s);
  for(let e=0;e<3;e++){const[a,b]=[0,1,2].filter(i=>i!==e);for(const p of[-1,1])for(const q of[-1,1]){const k=[0,0,0];k[a]=p;k[b]=q;const s0=[...k],s1=[...k];s0[e]=-1;s1[e]=1;const fa=yuz(a,p),fb=yuz(b,q),A=bul[fa+':'+s0],B=bul[fa+':'+s1],C=bul[fb+':'+s1],D=bul[fb+':'+s0];ekle(A,B,C);ekle(A,C,D)}}
  for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1]){const s=[x,y,z];ekle(bul[yuz(0,x)+':'+s],bul[yuz(1,y)+':'+s],bul[yuz(2,z)+':'+s])}
  return{v,t,duz:36};
})();
class Orgu{
  constructor(){this.s=0;this.i=[];this.ik=[];this.ic=[];this.yan=0;this.zc=0;this.buyut(1024)}
  // Sıkışık diziler: normal 8 bit, renk 16 bit, gölge/pürüz/metal 8 bit
  buyut(k){const e=(Tur,n,o)=>{const a=new Tur(k*n);if(o)a.set(o);return a};this.p=e(Float32Array,3,this.p);this.n=e(Int8Array,4,this.n);this.u=e(Float32Array,2,this.u);this.c=e(Uint16Array,4,this.c);this.d=e(Uint8Array,4,this.d);this.kap=k}
  yer(yan,zc){this.yan=yan;this.zc=zc;return this} // yan: -1 sol sıra, 1 sağ sıra, 0 dünya koordinatı
  nokta(x,y,z,a,b,c,u,v,k,ro,me,g){const s=this.yan,j=this.s++;if(j===this.kap)this.buyut(j*2);
    if(s<0){x-=KOR;z+=this.zc}else if(s>0){x=KOR-x;z=this.zc-z;a=-a;c=-c}
    const j3=j*3,j4=j*4,p=this.p,n=this.n,r=this.c,d=this.d;p[j3]=x;p[j3+1]=y;p[j3+2]=z;n[j4]=a*127;n[j4+1]=b*127;n[j4+2]=c*127;this.u[j*2]=u;this.u[j*2+1]=v;
    r[j4]=Math.min(65535,k[0]*65535);r[j4+1]=Math.min(65535,k[1]*65535);r[j4+2]=Math.min(65535,k[2]*65535);d[j4]=g*255;d[j4+1]=ro*255;d[j4+2]=me*255}
  kutu(x,y,z,sx,sy,sz,b,k,ro=.5,me=0,g=1,uv=null){
    const o=this.s,hx=sx/2,hy=sy/2,hz=sz/2,t=KUTU.t,n=b?t.length:KUTU.duz;
    for(const q of KUTU.v){const N=q.n,S=q.s,a=S[0]*(hx-(N[0]?0:b)),c=S[1]*(hy-(N[1]?0:b)),e=S[2]*(hz-(N[2]?0:b));
      this.nokta(x+a,y+c,z+e,N[0],N[1],N[2],uv?uv[0]+(uv[2]-uv[0])*(.5-e/sz):0,uv?uv[1]+(uv[3]-uv[1])*(.5+c/sy):0,k,ro,me,g)}
    for(let i=0;i<n;i++)this.i.push(o+t[i]);for(let i=0;i<KUTU.duz;i++){this.ik.push(o+t[i]);this.ic.push(o+t[i])}return this}
  // Düz levha; yüz +x (raf ekseni) ya da verilen eksenler
  levha(o,u,v,n,k=[1,1,1],ro=.5,me=0,g=1,uv=[0,0,1,1]){const s=this.s;
    KOSE.forEach(([a,b])=>this.nokta(o[0]+u[0]*a+v[0]*b,o[1]+u[1]*a+v[1]*b,o[2]+u[2]*a+v[2]*b,n[0],n[1],n[2],a<0?uv[0]:uv[2],b<0?uv[1]:uv[3],k,ro,me,g));for(const l of[this.i,this.ik,this.ic])l.push(s,s+1,s+2,s,s+2,s+3);return this}
  // Eğri boyunca boru (kablo, boru, silindir)
  boru(N,cap,k,parca,kenar,ro=.45,me=0,g=1,egri=true){ // parca: bölüm sayısı ya da eğri üzerindeki noktaların listesi
    const lst=Array.isArray(parca)?parca:null;if(lst)parca=lst.length-1;
    const o=this.s,n=N.length-1,Q=new Float64Array((parca+1)*3);
    for(let i=0;i<=parca;i++){const s=lst?lst[i]:i/parca*n,j=Math.min(n-1,Math.floor(s)),f=s-j,a=N[Math.max(0,j-1)],b=N[j],c=N[j+1],d=N[Math.min(n,j+2)];
      for(let e=0;e<3;e++)Q[i*3+e]=egri?.5*(2*b[e]+(c[e]-a[e])*f+(2*a[e]-5*b[e]+4*c[e]-d[e])*f*f+(3*b[e]-a[e]-3*c[e]+d[e])*f*f*f):b[e]+(c[e]-b[e])*f}
    let mx=0,my=0,mz=0;
    for(let i=0;i<=parca;i++){const a=Math.max(0,i-1)*3,b=Math.min(parca,i+1)*3,q=i*3;let tx=Q[b]-Q[a],ty=Q[b+1]-Q[a+1],tz=Q[b+2]-Q[a+2],l=Math.sqrt(tx*tx+ty*ty+tz*tz)||1;tx/=l;ty/=l;tz/=l;
      if(!i){if(Math.abs(ty)<.9)my=1;else mx=1}const e=mx*tx+my*ty+mz*tz;mx-=tx*e;my-=ty*e;mz-=tz*e;l=Math.sqrt(mx*mx+my*my+mz*mz)||1;mx/=l;my/=l;mz/=l;
      const bx=ty*mz-tz*my,by=tz*mx-tx*mz,bz=tx*my-ty*mx;
      for(let j=0;j<kenar;j++){const w=j/kenar*Math.PI*2,s=Math.sin(w),c=Math.cos(w),x=mx*c+bx*s,y=my*c+by*s,z=mz*c+bz*s;this.nokta(Q[q]+x*cap,Q[q+1]+y*cap,Q[q+2]+z*cap,x,y,z,0,0,k,ro,me,g)}
      if(i)for(let j=0;j<kenar;j++){const a0=o+(i-1)*kenar+j,a1=o+(i-1)*kenar+(j+1)%kenar,b0=a0+kenar,b1=a1+kenar;this.i.push(a0,a1,b1,a0,b1,b0)}}
    // orta ve uzak görünüm: aynı köşelerden daha az halka ve kenar
    const kk=kenar>4?[0,Math.round(kenar/3),Math.round(kenar*2/3)]:[0,1,2,3].slice(0,kenar),kn=kk.length;
    for(let u=0;u<2;u++){const L=u?this.ic:this.ik,ad=u?3:2;for(let h=0;h<parca;h+=ad){const a=o+h*kenar,b=o+Math.min(parca,h+ad)*kenar;for(let j=0;j<kn;j++){const m=kk[(j+1)%kn],p=kk[j];L.push(a+p,a+m,b+m,a+p,b+m,b+p)}}}
    return this}
  // Aynı köşeleri kullanan alt geometri: yalnız verilen üçgenler, kendi sınır küresiyle
  alt(g,l,kure){const s=new T.BufferGeometry(),p=this.p;for(const a in g.attributes)s.setAttribute(a,g.attributes[a]);s.setIndex(new T.BufferAttribute(new g.index.array.constructor(l),1));
    if(!kure){let a=1e9,b=1e9,c=1e9,d=-1e9,e=-1e9,f=-1e9;for(let i=0;i<l.length;i++){const j=l[i]*3,x=p[j],y=p[j+1],z=p[j+2];if(x<a)a=x;if(x>d)d=x;if(y<b)b=y;if(y>e)e=y;if(z<c)c=z;if(z>f)f=z}
      kure=new T.Sphere(new T.Vector3((a+d)/2,(b+e)/2,(c+f)/2),Math.hypot(d-a,e-b,f-c)/2);s.yakin=f}
    s.boundingSphere=kure;return s}
  // Sol/sağ sıra ve nz dilime böler; her parçanın yakın, orta ve uzak üçgen listesi olur
  parcala(g,nz){const p=this.p,D=Array.from({length:nz*2},()=>[[],[],[]]);
    [this.i,this.ik,this.ic].forEach((l,s)=>{for(let t=0;t<l.length;t+=3){const a=l[t]*3,b=l[t+1]*3,c=l[t+2]*3,z=-(p[a+2]+p[b+2]+p[c+2])/3,k=Math.max(0,Math.min(nz-1,z/TUR*nz|0));D[k*2+(p[a]+p[b]+p[c]>0?1:0)][s].push(l[t],l[t+1],l[t+2])}});
    return D.filter(d=>d[0].length).map(d=>{const y=this.alt(g,d[0]);return[y,this.alt(g,d[1],y.boundingSphere),this.alt(g,d[2],y.boundingSphere)]})}
  bitir(){const g=new T.BufferGeometry(),n=this.s,f=(ad,a,e,o)=>g.setAttribute(ad,new T.BufferAttribute(a.slice(0,n*e),e,o));
    f('position',this.p,3);f('normal',this.n,4,true);f('uv',this.u,2);f('color',this.c,4,true);f('aD',this.d,4,true);
    g.setIndex(new T.BufferAttribute(new(n>65535?Uint32Array:Uint16Array)(this.i),1));return g}
}
adim(2,.22);

/* ---------- Odanın bir tekrarı (14,4 m): 24 kabin sağda, 24 kabin solda ---------- */
const CIHAZ=new Orgu(),METAL=new Orgu(),INCE=new Orgu(),TEL_=new Orgu(),ETIKET=new Orgu(),TAV=new Orgu(),HAT=new Orgu();
const siyah=[.036,.038,.041],koyu=[.055,.058,.062],celik=[.42,.43,.44],galvaniz=[.36,.375,.39],beyaz=[.62,.63,.62],RU=.04445,TABAN=.115;
const KABLO={mavi:[.018,.085,.36],sari:[.72,.38,.02],gri:[.26,.27,.28],siyah:[.012,.012,.013],turkuaz:[.02,.42,.4],turuncu:[.75,.17,.015],beyaz:[.6,.6,.58]};
const DUZEN={
  ag:['ups3','aku2','menfez1','omurga7','firca','patch48','firca','sw48a','patch24','sw48b','firca','qsfp','menfez1','sw48a','patch24','sw48a','firca','duvar1','menfez1','srv1a','srv1a','menfez1','srv24','kor1','sw48b','patch24'],
  islem:['ups3','srv24','srv1a','srv1a','srv1b','srv1b','menfez1','petek','petek','srv1a','srv1a','lff12','srv1b','srv1b','srv1b','menfez1','srv24','srv24','srv1a','srv1a','petek','kor1','sw48a','firca','patch24','srv1a','srv1a','srv1b'],
  depo:['aku2','depo4','depo4','menfez1','depo4','depo4','lff12','lff12','srv24','menfez1','depo4','srv24','srv1a','sw48b','firca','patch24','lff12'],
  blade:['ups3','menfez1','blade6','menfez1','blade6','firca','qsfp','menfez1','blade6','menfez1','blade6','sw48a','patch24']
};
// N ağ, C işlem, S depo, B blade, M delikli kapak, K sıra arası soğutucu, H bölüm kabini
const BUKUM=[0,.6,1,1.35,1.7,2.05,2.4,2.8,3.2,3.6,4,5,6],BUKUM_T=[0,.8,1.4,2,2.6,3.2,4,6],DONGU=[0,.7,1.1,1.5,1.9,2.3,2.7,3.1,3.5,3.9,4.3,5];
const SIRA={'-1':'NCSMMCNCKMCSNCHCNMMCSBCM','1':'CNHCMMSCNBCMKCSNCMMCNSCM'};

function kabin(yan,j,tip){
  const zc=-(j+.5)*.6,acik=tip==='K',govde=acik?beyaz:siyah;[CIHAZ,METAL,INCE,TEL_,ETIKET].forEach(o=>o.yer(yan,zc));
  for(const s of[-1,1]){METAL.kutu(-.03,1.055,s*.284,.06,2.09,.03,.004,govde,.4,.1);METAL.kutu(-.075,1.05,s*.2465,.02,1.9,.016,.001,celik,.42,.9,.5);METAL.kutu(-.2,1.05,s*.268,.3,1.95,.004,0,koyu,.7,.1,.3)}
  METAL.kutu(-.03,2.055,0,.06,.09,.538,.004,govde,.4,.1);METAL.kutu(-.034,.056,0,.056,.108,.538,.004,govde,.45,.1);
  METAL.kutu(-.34,1.05,0,.02,2,.6,0,[.006,.006,.007],.9,0,.15);
  for(let i=0;i<7;i++)METAL.kutu(-.0055,.03+i*.012,0,.003,.005,.42,0,[.002,.002,.002],.9,0,.3);
  const no=(yan<0?0:24)+j,eu=(no%6)/6,ev=1-((no/6|0)+1)/8;
  ETIKET.levha([.0012,2.055,.17],[0,0,-.062],[0,.021,0],[1,0,0],undefined,.5,0,1,[eu,ev,eu+1/6,ev+1/8]);
  if(tip==='H'){ // koyu cam kapaklı bölüm kabini
    METAL.kutu(-.004,1.055,0,.012,1.9,.53,.003,[.004,.0045,.005],.09,0);METAL.kutu(.004,.52,0,.004,.76,.5,.001,[.008,.009,.01],.35,.2);
    for(let i=0;i<20;i++)METAL.kutu(.0065,.2+i*.034,0,.002,.012,.44,0,[.001,.001,.001],.95,0,.3);
    return}
  if(tip==='K'){ // sıra arası soğutma ünitesi
    METAL.kutu(-.01,1.055,0,.02,1.9,.534,.003,beyaz,.38,.05);TEL_.levha([.002,.92,0],[0,0,-.235],[0,.74,0],[1,0,0],[.5,.51,.52],.42,.1);METAL.kutu(-.004,.92,0,.01,1.48,.47,0,[.004,.004,.005],.9,0,.3);
    METAL.kutu(.003,1.82,0,.008,.2,.2,.003,[.006,.007,.008],.12,0);METAL.kutu(.012,1.3,.24,.022,.2,.018,.004,celik,.3,1);return}
  // Cihazlar
  const kapak=tip==='M',liste=[...DUZEN[kapak?'islem':{N:'ag',C:'islem',S:'depo',B:'blade'}[tip]]];
  if(tip!=='N')for(let i=liste.length-1;i>0;i--)if(rnd()<.55){const k=rnd()*(i+1)|0;[liste[i],liste[k]]=[liste[k],liste[i]]}
  let u=0;const sw=[],pp=[],om=[];
  while(u<42){let ad=liste.shift()||sec(['menfez1','kor1','srv1a']);let a=ATLAS[ad];if(u+a[4]>42){ad='menfez1';a=ATLAS[ad]}
    const h=a[4]*RU,y=TABAN+u*RU+h/2,cik=/^(srv|depo|petek|lff)/.test(ad)?(rnd()<.05?.03:rnd(0,.006)):0;
    CIHAZ.kutu(-.075+cik,y,0,.05,h-.0012,.482,.0016,[1,1,1],.5,0,kapak?.42:1,a);
    if(!kapak&&/^(srv|lff|petek|depo|ups)/.test(ad))for(const s of[-1,1])INCE.kutu(-.04+cik,y,s*.2325,.02,Math.min(h*.62,.07),.007,.002,celik,.3,1);
    if(/^sw48|^duvar|^qsfp/.test(ad))sw.push([y,ad]);if(/^patch/.test(ad))pp.push([y,a[4]]);if(ad==='omurga7')om.push(y);u+=a[4]}
  if(kapak){ // delikli çelik kapak
    for(const s of[-1,1])METAL.kutu(.012,1.055,s*.279,.022,1.93,.036,.004,siyah,.38,.1);for(const y of[.115,1.08,1.995])METAL.kutu(.012,y,0,.02,y===1.08?.03:.05,.524,.004,siyah,.38,.1);
    TEL_.levha([.014,1.055,0],[0,0,-.262],[0,.93,0],[1,0,0],siyah,.42,.3);
    METAL.kutu(.03,1.1,.268,.016,.19,.026,.005,koyu,.35,.4);METAL.kutu(.042,1.12,.268,.012,.12,.014,.004,celik,.25,1);for(const y of[.35,1.75])METAL.kutu(.018,y,-.292,.03,.07,.014,.003,celik,.35,.9);return}
  if(tip!=='N')return kucukKablo(sw,pp);
  // Ağ kabini: patch kablolar ve omurgadan yan kanala inen demetler
  kucukKablo(sw,pp);
  const adim=TEL?3:1;
  om.forEach(yo=>{
    for(const c of[0,1,2,5,6]){const y0=yo+(3-c)*.0428,s=c%2?1:-1,renk=[KABLO.mavi,KABLO.mavi,KABLO.gri,KABLO.mavi,KABLO.turuncu][c%5];
      for(let k=0;k<20;k+=adim){const z0=s*(.02+k*.0085),w=k*2.4,rr=.0055*Math.sqrt(k%10+.5),bz=s*.25+Math.cos(w)*rr,bx=.004+(c%3)*.021+Math.sin(w)*rr,uz=Math.abs(z0-bz),sark=.012+uz*rnd(.12,.34),alt=c>2?.16:.13+rnd(0,.05);
        // porttan çıkar, kendi ağırlığıyla sarkar, yan kanalda yuvarlak demete katılır
        INCE.boru([[-.05,y0,z0],[-.015,y0-.001,z0],[.008+rnd(0,.024),y0-.012-sark*.45,z0*.72+bz*.28],[bx+rnd(0,.018),y0-.03-sark*1.25,z0*.24+bz*.76],[bx,y0-.12-sark-rnd(0,.03),bz],[bx,(y0+alt)/2,bz+rnd(-.003,.003)],[bx-.01,alt,bz]],.0031,renk.map(x=>x*rnd(.75,1.2)),TEL?BUKUM_T:BUKUM,TEL?4:5,.42);
        INCE.kutu(-.043,y0,z0,.02,.011,.0095,0,renk.map(x=>x*1.3),.4)}}
    for(const s of[-1,1])for(let y=.28;y<yo-.2;y+=.21)INCE.kutu(-.002,y,s*.252,.07,.014,.036,.003,KABLO.siyah,.85)});
}
// Anahtar ile patch panel arasındaki kısa kablolar
function kucukKablo(sw,pp){
  sw.forEach(([y1,ad],n)=>{const h=pp.slice().sort((a,b)=>Math.abs(a[0]-y1)-Math.abs(b[0]-y1))[0];if(!h||/duvar/.test(ad))return;const y2=h[0],yon=Math.sign(y2-y1)||1,renk=[KABLO.mavi,KABLO.gri,KABLO.sari,KABLO.mavi,KABLO.beyaz][(n+(rnd()*3|0))%5];
    for(let k=0;k<24;k+=TEL?2:1){if(rnd()<.14)continue;const z1=.21-k*.0165-(k/6|0)*.004,z2=z1+rnd(-.022,.022),ya=y1+(k%2?.007:-.007),yb=y2-yon*(h[1]>1?RU/2:0),cik=rnd(.012,.045),c=(rnd()<.12?sec([KABLO.turuncu,KABLO.turkuaz,KABLO.sari]):renk).map(x=>x*rnd(.8,1.2)),sark=-rnd(.004,.03);
      INCE.boru([[-.05,ya,z1],[-.02,ya,z1],[cik,ya+(yb-ya)*.3+sark,(z1*2+z2)/3],[cik,ya+(yb-ya)*.72+sark,(z1+z2*2)/3],[-.02,yb,z2],[-.05,yb,z2]],.0029,c,TEL?7:DONGU,TEL?4:5,.42);
      for(const[a,b]of[[ya,z1],[yb,z2]])INCE.kutu(-.043,a,b,.02,.011,.0095,0,c.map(x=>x*1.3),.4)}});
}
for(const yan of[-1,1])for(let j=0;j<SIRA[yan].length;j++){kabin(yan,j,SIRA[yan][j]);await nefes()}

/* Işık hatları: sıra dibinde ve üstünde alüminyum profil içinde kesintisiz çizgi, 2,4 m'de bir dikey şerit */
for(const s of[-1,1]){[METAL,HAT].forEach(o=>o.yer(s,0));const m=s<0?-TUR/2:-TUR/2;[METAL,HAT].forEach(o=>o.yer(0,0));const x=s*KOR;
  METAL.kutu(x-s*.008,.012,m,.03,.024,TUR,0,celik,.35,.9);HAT.kutu(x-s*.017,.026,m,.013,.007,TUR,0,[1,1,1]);
  METAL.kutu(x-s*.006,2.108,m,.03,.02,TUR,0,celik,.35,.9);HAT.kutu(x-s*.022,2.108,m,.004,.011,TUR,0,[1,1,1]);
  for(let i=0;i<6;i++){METAL.kutu(x-s*.004,1.066,-i*2.4-.001,.012,2.06,.03,0,koyu,.35,.5);HAT.kutu(x-s*.0105,1.066,-i*2.4-.001,.003,2.06,.009,0,[1,1,1])}}

/* Tavan altı: kablo tavaları, fiber oluğu, bara, sprinkler hattı */
[METAL,INCE,TAV].forEach(o=>o.yer(0,0));
for(const s of[-1,1]){
  await nefes();
  // tel tava
  const x0=s*.98,g=.15,y0=2.3;
  for(let i=0;i<5;i++)METAL.kutu(x0-g+i*g/2,y0,-TUR/2,.005,.005,TUR,0,galvaniz,.32,1);
  for(const e of[-1,1])for(let i=1;i<3;i++)METAL.kutu(x0+e*g,y0+i*.03,-TUR/2,.005,.005,TUR,0,galvaniz,.32,1);
  for(let z=.06;z<TUR;z+=TEL?.2:.1){INCE.kutu(x0,y0-.004,-z,2*g,.0045,.0045,0,galvaniz,.32,1);for(const e of[-1,1])INCE.kutu(x0+e*g,y0+.03,-z,.0045,.064,.0045,0,galvaniz,.32,1)}
  // tavadaki kablolar: tekrar sınırında kesintisiz dalga
  const m=TEL?7:13;for(let i=0;i<m;i++){const b=x0-g+.02+(2*g-.04)*i/(m-1),k1=1+(rnd()*2|0),k2=3+(rnd()*3|0),f1=rnd(0,6),f2=rnd(0,6),cap=rnd(.0045,.009),y=y0+.006+cap+(i%3)*.007,N=[],n=TEL?18:36;
    for(let q=0;q<=n;q++){const w=q/n*Math.PI*2;N.push([b+Math.sin(w*k1+f1)*.012+Math.sin(w*k2+f2)*.006,y+Math.sin(w*k2+f1)*.003,-q/n*TUR])}
    METAL.boru(N,cap,sec([KABLO.mavi,KABLO.mavi,KABLO.gri,KABLO.siyah,KABLO.siyah,KABLO.beyaz]).map(x=>x*rnd(.8,1.2)),n,TEL?5:6,.5)}
  // askı çubukları ve taşıyıcı profiller
  for(let z=1.2;z<TUR;z+=2.4){METAL.kutu(x0,y0-.03,-z,.42,.04,.04,.002,galvaniz,.38,1);for(const e of[-.19,.19])METAL.boru([[x0+e,y0-.04,-z],[x0+e,TAVAN,-z]],.005,galvaniz,1,6,.35,1,1,false)}
  // sıra üstü panel ve kabin üstleri
  METAL.kutu(s*1.36,2.5,-TUR/2,.02,.8,TUR,0,[.1,.105,.11],.6,.1,.8);METAL.kutu(s*1.24,2.095,-TUR/2,.27,.012,TUR,0,[.02,.021,.023],.6,.2,.6);
  for(let z=.6;z<TUR;z+=1.2)METAL.kutu(s*1.345,2.5,-z,.014,.8,.03,.003,[.2,.205,.21],.45,.5,.8);
  METAL.kutu(s*1.33,TAVAN-.02,-TUR/2,.05,.03,TUR,0,beyaz,.5,.1);
  // tavadan kabinlere inen demetler
  [...SIRA[s]].forEach((t,j)=>{if(!/[NBS]/.test(t))return;const z=-(j+.5)*.6;for(let i=0;i<(TEL?3:7);i++){const a=(i-3)*.018,c=sec([KABLO.mavi,KABLO.siyah,KABLO.gri]);INCE.boru([[x0+s*.1,y0+.03,z+.32+a],[x0+s*.16,y0+.05,z+.16+a],[x0+s*.21,y0-.02,z+a],[x0+s*.225,2.09,z+a]],.006,c,TEL?6:10,5,.5)}});
}
// sarı fiber oluğu (yalnızca solda)
(function(){const x=-.6,y=2.5,k=[.78,.4,.012];METAL.kutu(x,y,-TUR/2,.12,.006,TUR,0,k,.42);for(const e of[-1,1])METAL.kutu(x+e*.06,y+.045,-TUR/2,.006,.095,TUR,0,k,.42);
  for(let z=.9;z<TUR;z+=1.8){METAL.kutu(x,y+.04,-z,.142,.112,.09,.004,k.map(c=>c*.85),.45);METAL.boru([[x,y+.09,-z],[x,TAVAN,-z]],.005,galvaniz,1,6,.35,1,1,false)}
  [...SIRA[-1]].forEach((t,j)=>{if(t!=='N')return;const z=-(j+.5)*.6;METAL.kutu(x-.1,y+.01,z,.12,.07,.12,.006,k,.42);for(let i=0;i<6;i++)INCE.boru([[x-.1,y,z+(i-3)*.012],[x-.2,y-.02,z+(i-3)*.012],[x-.42,2.33,z+(i-3)*.014],[x-.62,2.09,z+(i-3)*.014]],.0028,i%2?KABLO.turkuaz:KABLO.sari,10,4,.4)})})();
// güç barası (yalnızca sağda): alüminyum profil, sigorta kutuları, kabine inen kablo
(function(){const x=.6,y=2.52;METAL.kutu(x,y,-TUR/2,.075,.11,TUR,.004,[.5,.51,.52],.36,.9);METAL.kutu(x,y-.056,-TUR/2,.03,.004,TUR,0,[.01,.01,.01],.8);
  for(let i=0;i<8;i++){const z=-.9-i*1.8;METAL.kutu(x,y-.1,z,.13,.1,.24,.006,[.12,.125,.13],.5,.1);for(let k=0;k<3;k++)METAL.kutu(x-.067,y-.1,z+(k-1)*.055,.006,.05,.03,.002,k?[.02,.02,.02]:[.5,.06,.02],.4);
    INCE.boru([[x+.06,y-.12,z],[x+.16,y-.17,z+.02],[x+.38,2.38,z+.1],[x+.6,2.09,z+.12]],.011,KABLO.siyah,10,6,.6);METAL.boru([[x,y+.05,z+.6],[x,TAVAN,z+.6]],.005,galvaniz,1,6,.35,1,1,false)}})();
// sprinkler hattı ve kondüvi
METAL.boru([[-.3,2.8,0],[-.3,2.8,-TUR]],.024,[.42,.012,.01],1,12,.32,.1,1,false);METAL.boru([[.32,2.83,0],[.32,2.83,-TUR]],.011,galvaniz,1,8,.3,1,1,false);METAL.boru([[.355,2.83,0],[.355,2.83,-TUR]],.011,galvaniz,1,8,.3,1,1,false);
for(let z=1.8;z<TUR;z+=3.6){METAL.boru([[-.3,2.8,-z+.04],[-.3,2.8,-z-.04]],.031,[.3,.01,.008],1,12,.35,.3,1,false);INCE.boru([[-.3,2.79,-z],[-.3,2.735,-z]],.009,[.6,.45,.2],1,8,.3,1,1,false);INCE.kutu(-.3,2.733,-z,.034,.003,.034,.001,celik,.3,1);METAL.kutu(-.3,2.85,-z-.6,.012,.1,.03,.002,galvaniz,.35,1)}
for(let z=1.2;z<TUR;z+=1.2)INCE.kutu(.337,2.845,-z,.08,.02,.03,.002,galvaniz,.35,1);
// duman dedektörü ve kubbe kamera
for(const[x,z]of[[.52,-3],[-.48,-10.2]]){TAV_kubbe(x,z,.055,beyaz)}TAV_kubbe(.5,-7.8,.065,[.55,.55,.55]);INCE.boru([[.5,2.875,-7.8],[.5,2.835,-7.8]],.042,[.004,.004,.005],2,14,.06,0,1,false);
function TAV_kubbe(x,z,q,k){METAL.boru([[x,TAVAN,z],[x,TAVAN-.028,z]],q,k,1,16,.5,0,1,false);METAL.boru([[x,TAVAN-.028,z],[x,TAVAN-.029,z]],q*.98,k,1,16,.5,0,1,false);METAL.kutu(x,TAVAN-.03,z,q*1.3,.006,q*1.3,.002,k,.5)}
// tavan karoları; lamba şeridinin arasında düz servis levhası
for(const s of[-1,1])TAV.levha([s*.75,TAVAN,-TUR/2],[.6,0,0],[0,0,TUR/2],[0,-1,0],[1,1,1],.9,0,1,[0,0,2,24]);
for(let n=0;n<6;n++)METAL.kutu(0,TAVAN+.004,-(n+1)*2.4,.3,.01,1.2,0,[.42,.43,.43],.6,.1);
for(let n=0;n<6;n++){const z=-(n+.5)*2.4;for(const e of[-1,1]){METAL.kutu(e*.154,TAVAN-.005,z,.012,.016,1.224,.002,beyaz,.4,.1);METAL.kutu(0,TAVAN-.005,z+e*.606,.3,.016,.012,.002,beyaz,.4,.1)}}

/* ---------- Yardımcı dokular ---------- */
const kucult=TEL?.5:1;
await nefes();
const kirDoku=await(async function(){const n=512,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),d=g.createImageData(n,n),D=d.data;
  // dikişsiz gürültü: R lekeler, G ince çizik/toz, B orta ölçek
  const k=(p)=>{const a=new Float32Array(p*p);for(let i=0;i<a.length;i++)a[i]=rnd();return(x,y)=>{x*=p;y*=p;const i=x|0,j=y|0,f=x-i,h=y-j,s=f*f*(3-2*f),t=h*h*(3-2*h),q=(u,v)=>a[(v%p)*p+u%p];return(q(i,j)*(1-s)+q(i+1,j)*s)*(1-t)+(q(i,j+1)*(1-s)+q(i+1,j+1)*s)*t}};
  const a=k(4),b=k(9),e=k(21),f=k(64),h=k(160);
  for(let y=0;y<n;y++){if(!(y&15))await nefes();for(let x=0;x<n;x++){const u=x/n,v=y/n,i=(y*n+x)*4;D[i]=255*(a(u,v)*.45+b(u,v)*.35+e(u,v)*.2);D[i+1]=255*(.35*f(u,v)+.35*h(u,v)+.3*rnd());D[i+2]=255*(b(v,u)*.5+e(v,u)*.5);D[i+3]=255}}
  g.putImageData(d,0,0);const t=doku(c,{tekrar:1});t.anisotropy=1;return t})();
const petekDoku=(function(){const c=document.createElement('canvas');c.width=128;c.height=222;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,128,222);g.fillStyle='#fff';
  for(let j=-1;j<5;j++)for(let i=-1;i<3;i++){const x=i*64+(j&1?32:0)+16,y=j*55.5+27;g.beginPath();for(let k=0;k<6;k++){const w=Math.PI/3*k+Math.PI/6;g.lineTo(x+Math.cos(w)*27,y+Math.sin(w)*27)}g.fill()}
  const t=doku(c,{tekrar:1});return t})();
const etiketDoku=(function(){const c=document.createElement('canvas');c.width=768;c.height=384;const g=c.getContext('2d');for(let i=0;i<48;i++){const x=(i%6)*128,y=(i/6|0)*48;g.fillStyle='#e6e7e3';g.fillRect(x,y,128,48);g.fillStyle='#1a1d20';g.font='600 34px "JetBrains Mono",monospace';g.textBaseline='middle';g.fillText((i<24?'A':'B')+String(i%24+1).padStart(2,'0'),x+10,y+26);for(let k=0;k<14;k++)g.fillRect(x+82+k*2.8,y+10,1+(k*7%3)*.6,28)}return doku(c,{srgb:1})})();
// 60 cm yükseltilmiş zemin karosu
await nefes();
const karo=await(async function(){const P=boyaci(1024,1024,kucult),{A,H,M}=P;P.d(0,0,1024,1024,'#6d7378',140,.22);
  for(let i=0;i<26000;i++){if(!(i%1500))await nefes();A.fillStyle=rnd()<.5?`rgba(20,24,28,${rnd(.05,.3)})`:`rgba(235,238,240,${rnd(.04,.22)})`;A.fillRect(rnd(0,1024),rnd(0,1024),rnd(1,3.2),rnd(1,3.2))}
  for(let i=0;i<70;i++){const x=rnd(0,1024),y=rnd(0,1024),a=rnd(-.5,.5),l=rnd(30,260);for(const[g,s]of[[A,'#ffffff12'],[M,'rgba(255,150,0,.35)']]){g.strokeStyle=s;g.lineWidth=rnd(.6,2.4);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l*.5,y+a*l+rnd(-9,9),x+l,y+a*l);g.stroke()}}
  for(let i=0;i<16;i++){const x=rnd(0,1024),y=rnd(0,1024),q=rnd(60,240),l=M.createRadialGradient(x,y,0,x,y,q);l.addColorStop(0,'rgba(255,120,0,.4)');l.addColorStop(1,'rgba(255,120,0,0)');M.fillStyle=l;M.fillRect(x-q,y-q,2*q,2*q)}
  for(const[a,b,w,h]of[[0,0,1024,7],[0,1017,1024,7],[0,0,7,1024],[1017,0,7,1024]])P.d(a,b,w,h,'#15181a',112,.6);for(const[a,b,w,h]of[[0,0,1024,2.5],[0,1021.5,1024,2.5],[0,0,2.5,1024],[1021.5,0,2.5,1024]])P.d(a,b,w,h,'#020202',60,.9);
  const n=await kabart(P,.012,.4);return{a:doku(P.A.canvas,{srgb:1,tekrar:1}),n:doku(n,{tekrar:1}),m:doku(P.M.canvas,{tekrar:1})}})();
// Alüminyum döküm menfez karosu; R kanalı çubuk maskesi
await nefes();
const menfez=(function(){const P=boyaci(1024,1024,kucult),{A}=P;P.d(0,0,1024,1024,'#fff',170,.38,.9);
  for(let b=0;b<3;b++)for(let c=0;c<20;c++)P.d(42+b*318,38+c*47.6,304,27,'#000',30,.9)
  for(const x of[16,1008])for(const y of[16,1008])P.vida(x,y,9);
  return{m:doku(A.canvas,{tekrar:1})}})();
await nefes();
const tavanDoku=await(async function(){const P=boyaci(512,512,kucult),{A,H}=P;P.d(0,0,512,512,'#c9cbc8',140,.92);for(let i=0;i<5200;i++){const x=rnd(12,500),y=rnd(12,500),q=rnd(.5,1.7);A.fillStyle='#54585a';A.fillRect(x,y,q,q*rnd(1,2.4));H.fillStyle='#4a4a4a';H.fillRect(x,y,q,q*2)}
  for(const[a,b,w,h]of[[0,0,512,10],[0,502,512,10],[0,0,10,512],[502,0,10,512]])P.d(a,b,w,h,'#dfe1df',176,.45);const n=await kabart(P,.02,.5);return{a:doku(P.A.canvas,{srgb:1,tekrar:1}),n:doku(n,{tekrar:1})}})();
await nefes();
const atlasN=doku(await kabart(atlas,TEL?.03:.022,1.3,1.35)),atlasA=doku(atlas.A.canvas,{srgb:1}),atlasM=doku(atlas.M.canvas),atlasE=doku(atlas.E.canvas,{srgb:1});
adim(2,.48);

/* ---------- Işık modeli ---------- */
// Tavandaki 30x120 cm panellerin hepsi gerçek ışık kaynağı: her piksel en yakın iki paneli alan ışığı olarak hesaplar.
// Renkli hat: uR0 şimdiki bölümün, uR1 sonrakinin ışığı; uRz ikisinin buluştuğu z. Geçişte bu sınır dipten sana doğru gelir.
const G={uR0:{value:new T.Vector3()},uR1:{value:new T.Vector3()},uRz:{value:-99},uKapaH:{value:99},uKare:{value:0},uT:{value:0},uAc:{value:0},uKapa:{value:99},uTap:{value:2},uVK:{value:new T.Vector3(0,0,99)},uVR:{value:new T.Color(0,0,0)},uGolge:{value:null},uKir:{value:kirDoku},uYans:{value:null},uYansM:{value:new T.Matrix4()},uYansG:{value:1},uCev:{value:null},uMenfez:{value:menfez.m},uPetek:{value:petekDoku}};
const TAN=.577,ALFA=42*Math.PI/180,GYAKIN=.45,GUZAK=3.4;
const ORTAK=`
uniform float uKapaH,uKare,uT,uAc,uKapa,uRz,uTap;uniform vec3 uR0,uR1;uniform vec3 uVK,uVR;uniform sampler2D uGolge,uKir;uniform samplerCube uCev;
varying vec3 vW,vWN;varying vec3 vD;
const float LY=2.885;const vec3 LRENK=vec3(.86,.94,1.);
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float lambaGuc(float n){if(n<-.5||n>${(-DIP/2.4-.5).toFixed(1)})return 0.;float a=clamp((uAc-n)*1.5,0.,1.);a*=(a>.2&&a<.5)?.35:1.;return a*smoothstep(0.,.28,uKapa-n);}
float ortam(float z){float n=-z/2.4-.5;return clamp((uAc-n+1.)*.4,0.,1.)*clamp((uKapa-n+1.1)*.38,0.,1.);}
vec3 renkte(float z){return mix(uR0,uR1,smoothstep(uRz+1.7,uRz-1.7,z));}
float hatAcik(float z){float n=-z/2.4;return clamp((uAc*2.4-n)*.8,0.,1.)*clamp((uKapaH-n)*.45,0.,1.);}
// Kapanışta renkli hatlar lambalardan sonra söner. Koridor boyunca uzanan dört ışık hattı ve 2,4 m'de bir dikey şerit; sonsuz çizgi ışık olarak hesaplanır
void hat(vec3 P,vec3 N,vec3 V,float ro,float par,out vec3 D,out vec3 S){
  vec3 rk=renkte(P.z)*hatAcik(P.z);const vec4 w=vec4(.95,.95,.55,.55);vec4 dx=vec4(-1.075,1.075,-1.06,1.06)-P.x,dy=vec4(.13,.13,2.1,2.1)-P.y,r2=dx*dx+dy*dy;
  float E=dot(max(N.x*dx+N.y*dy,0.)/(r2+.02),w);vec2 ex=vec2(-1.08,1.08)-P.x;float ez=-floor(.5-P.z/2.4)*2.4-P.z;E+=dot(max(N.x*ex+N.z*ez,0.)/(ex*ex+ez*ez+.02),vec2(.3))*smoothstep(2.4,1.8,P.y);
  D=rk*E;S=vec3(0.);
  if(par>0.){vec3 R=reflect(-V,N);float l=max(dot(R.xy,R.xy),.01),a=max(ro*ro,.012);vec4 t=max(dx*R.x+dy*R.y,0.)/l,ux=dx-R.x*t,uy=dy-R.y*t,q=a/((ux*ux+uy*uy)/(t*t*l+.0004)+a);S=rk*par*dot(q*q*w/(sqrt(r2)+.12),vec4(1.))*.9/(1.+6.*a);}}
vec3 ggx(vec3 N,vec3 V,vec3 L,vec3 F0,float a){vec3 H=normalize(V+L);float nh=max(dot(N,H),0.),nl=max(dot(N,L),0.),nv=max(dot(N,V),.001),vh=max(dot(V,H),0.),a2=a*a,d=nh*nh*(a2-1.)+1.;
  return (a2/(3.14159*d*d))*(.5/max(nl*sqrt(a2+(1.-a2)*nv*nv)+nv*sqrt(a2+(1.-a2)*nl*nl),1e-4))*(F0+(1.-F0)*pow(1.-vh,5.))*nl;}
// Çizgi ışık gölge haritası: z düz, düşey eksen lamba hattına göre açısal
float golge(vec3 P,vec3 N,float gr){float s=P.x<0.?-1.:1.;vec3 Q=P+N*.005;float b=Q.x*s,a=${2.87}-Q.y,f=b*${Math.sin(ALFA).toFixed(4)}+a*${Math.cos(ALFA).toFixed(4)},q=b*${Math.cos(ALFA).toFixed(4)}-a*${Math.sin(ALFA).toFixed(4)};
  float v=q/(f*${TAN});if(abs(v)>.98||(b<.76&&P.y>2.3))return 1.;float d=(${((GUZAK+GYAKIN)/(GUZAK-GYAKIN)).toFixed(5)}*(f-.006)-${(2*GUZAK*GYAKIN/(GUZAK-GYAKIN)).toFixed(5)})/(f-.006)*.5+.5;
  vec2 uv=vec2(Q.z/${TUR.toFixed(1)},(v*.5+.5)*.5+(s>0.?.5:0.));float t=0.;
  for(int i=0;i<TAP;i++){if(float(i)>=uTap)break;float k=(float(i)+gr)/uTap-.5,e=textureLod(uGolge,vec2(fract(uv.x+k*.0055),uv.y+(fract(float(i)*.618+gr)-.5)*.0045),0.).r;
    // lamba 1,2 m uzun: engel ne kadar uzaksa gölgesi o kadar dağılır
    if(e<d){float fe=${(2*GUZAK*GYAKIN/(GUZAK-GYAKIN)).toFixed(5)}/(${((GUZAK+GYAKIN)/(GUZAK-GYAKIN)).toFixed(5)}-(e*2.-1.));t+=.85*smoothstep(.1,.55,f-fe);}else t+=1.;}
  return t/uTap;}
void isikla(vec3 P,vec3 N,vec3 V,vec3 F0,float ro,float par,inout vec3 D,inout vec3 S){
  float n0=floor(-P.z/2.4-.5),a=max(ro*ro,.006);
  for(int i=0;i<2;i++){float n=n0+float(i),g=lambaGuc(n);if(g<.003)continue;float zc=-(n+.5)*2.4;
    vec3 c=vec3(clamp(P.x,-.15,.15),LY,clamp(P.z,zc-.6,zc+.6)),d=mix(c,vec3(0.,LY,zc),.45)-P;float r2=dot(d,d);vec3 L=d/sqrt(r2);float nl=dot(N,L);if(nl<-.04)continue;
    float w=1.-pow(min(abs(P.z-zc)/2.4,1.),4.);w*=w;float E=g*LAM*max(L.y,0.)/(r2+.3)*w;
    D+=LRENK*E*max(nl,0.);
    if(par>0.){vec3 R=reflect(-V,N);float t=(LY-P.y)/max(R.y,.02);vec3 h=P+R*min(t,40.);vec3 q=vec3(clamp(h.x,-.15,.15),LY,clamp(h.z,zc-.6,zc+.6))-P;float l=length(q);q/=l;float a1=clamp(a+.11/l,0.,1.);
      S+=LRENK*par*E*ggx(N,V,q,F0,a)*(a*a)/(a1*a1)*1.6;}}
  // bölüm kabinindeki dikey LED şeritler
  if(uVK.z<50.){float e=-sign(uVK.x);for(int i=0;i<2;i++){vec3 L=vec3(uVK.x,clamp(P.y,.16,1.96),uVK.z+(i==0?-.268:.268))-P;float r2=dot(L,L);L/=sqrt(r2);float E=.34*max(-L.x*e,.0)/(r2+.012)*step(abs(uVK.z-P.z),6.);
    D+=uVR*E*max(dot(N,L),0.);if(par>0.)S+=uVR*E*par*ggx(N,V,L,F0,max(a,.05));}}
}
// Kabin içi, zemin dibi ve sıra üstü kararması
float ao(vec3 P,vec3 N){float x=abs(P.x),r=1.;if(P.y<2.1)r*=mix(1.,.16,smoothstep(0.,.17,x-1.1));else r*=mix(1.,.5,smoothstep(.9,1.35,x));r*=mix(.35,1.,smoothstep(-.02,.42,P.y));return r;}
vec3 kir3(vec3 P,vec3 N){vec3 a=abs(N);vec2 u=a.x>a.y&&a.x>a.z?P.zy:a.y>a.z?P.xz:P.xy;vec4 k=texture2D(uKir,u*.41);return vec3(k.r,texture2D(uKir,u*2.3).g,k.b);}
vec3 sis(vec3 c,vec3 P){float d=length(P-cameraPosition);return mix(c,(vec3(.010,.013,.018)+renkte(P.z)*.034)*ortam(P.z),(1.-exp(-pow(d*.024,1.8))));}
float gurultu(){return fract(52.9829189*fract(dot(gl_FragCoord.xy+uKare*5.588238,vec2(.06711056,.00583715))));}
`;
function yama(m,ad,{veri=true,tanim='',renk='',puruz='',isima='',yuzey=''}={}){
  m.customProgramCacheKey=()=>'oda-'+ad;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,G);
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\ninvariant gl_Position;varying vec3 vW,vWN;varying vec3 vD;${veri?'attribute vec3 aD;':''}`).replace('#include <project_vertex>',`#include <project_vertex>\nvec4 wp=modelMatrix*vec4(transformed,1.);vW=wp.xyz;vWN=normalize(mat3(modelMatrix)*objectNormal);vD=${veri?'aD':'vec3(1.,.5,0.)'};`);
    s.fragmentShader=s.fragmentShader
      .replace('#include <common>',`#include <common>\n#define TAP 2\n#define LAM 5.4\n${tanim}${ORTAK}`)
      .replace('#include <alphatest_fragment>',`${renk}\n#include <alphatest_fragment>`)
      .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>\nfloat kGolge=vD.x;vec3 kr=kir3(vW,vWN);${puruz}`)
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\n${isima}`)
      .replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
        vec3 Nw=inverseTransformDirection(geometry.normal,viewMatrix),Vw=normalize(cameraPosition-vW),Dd=vec3(0.),Ds=vec3(0.),Hd,Hs,rk=renkte(vW.z);
        float gr=gurultu(),AO=ao(vW,vWN)*kGolge,orta=ortam(vW.z);
        // oda yansıması: pürüz arttıkça küp haritanın daha bulanık katı okunur
        iblIrradiance=textureLod(uCev,Nw,5.4).rgb*3.14159*(vec3(.2,.23,.29)+rk*.4);
        #ifndef ZEMIN
        {float ro=material.specularRoughness;radiance=textureLod(uCev,mix(reflect(-Vw,Nw),Nw,ro*ro),max(0.,5.+1.2*log2(ro))).rgb*(vec3(.36,.4,.46)+rk*.3);}
        isikla(vW,Nw,Vw,material.specularColor,material.specularRoughness,1.,Dd,Ds);float gl=mix(1.,Dd.g+Ds.g>.012?golge(vW,vWN,gr):1.,.93-.68*smoothstep(1.97,2.04,vW.y))*mix(1.,kGolge,.75)*mix(.45,1.,AO);
        hat(vW,Nw,Vw,material.specularRoughness,1.,Hd,Hs);float ho=mix(1.,kGolge,.6)*mix(.25,1.,AO);
        reflectedLight.directDiffuse+=(Dd*gl+Hd*ho)*material.diffuseColor*.3183;reflectedLight.directSpecular+=Ds*gl+Hs*ho*(material.specularColor+.02);
        iblIrradiance*=orta*AO;radiance*=orta*mix(AO*AO,1.,.12);
        #endif
        ${yuzey}`)
      .replace('#include <tonemapping_fragment>','').replace('#include <fog_fragment>','gl_FragColor.rgb=sis(gl_FragColor.rgb,vW);');
  };return m}
const std=o=>new T.MeshStandardMaterial(o);
const mCihaz=yama(std({map:atlasA,normalMap:atlasN,roughnessMap:atlasM,metalnessMap:atlasM,emissiveMap:atlasE,emissive:0xffffff,roughness:1,metalness:1,normalScale:new T.Vector2(1,1)}),'cihaz',{
  puruz:'roughnessFactor=clamp(roughnessFactor+(kr.g-.5)*.22+(kr.r-.5)*.12,.08,1.);diffuseColor.rgb*=.86+.28*kr.b;',
  // Her LED kendi evresinde: yarısı sabit, kalanı 0,5-2 Hz arası düzensiz; ekranlar yanıp sönmez
  isima:`{vec2 h=floor(vUv*128.);float ra=floor(vW.z/.6)*7.+floor((vW.y-${TABAN})/${RU})*3.+(vW.x<0.?0.:51.),k=h21(h+ra),f=.5+1.5*h11(k*97.),t=uT*f+k*40.,a=h11(floor(t)+k*13.),b=h11(floor(t)+1.+k*13.),s=smoothstep(.42,.5,mix(a,b,smoothstep(0.,.18,fract(t))));
    float u=max(fwidth(vUv.x),fwidth(vUv.y))*128.,yan=k<.55?1.:mix(mix(.06,1.,s),.62,smoothstep(.6,2.,u));if(k>.93)yan=.04;
    totalEmissiveRadiance*=texelRoughness.r<.1?2.2:yan*11.;}`});
const mMetal=yama(std({vertexColors:true,roughness:.5,metalness:0}),'metal',{puruz:'roughnessFactor=vD.y;metalnessFactor=vD.z;{float toz=smoothstep(.6,.95,vWN.y)*(.25+.5*kr.r);diffuseColor.rgb=mix(diffuseColor.rgb*(.93+.14*kr.b),vec3(.16,.155,.15),toz*.4);roughnessFactor=clamp(roughnessFactor+(kr.g-.5)*.16+(kr.r-.5)*.05+toz*.3,.05,1.);}'});
// Delikli sac: dik bakınca cihazlar görünür, yandan bakınca kapanır
const mTel=yama(std({vertexColors:true,transparent:true,depthWrite:false,side:T.FrontSide}),'tel',{tanim:'uniform sampler2D uPetek;\n',renk:'{float dl=texture2D(uPetek,vW.zy*vec2(77.,44.4)).r,cs=abs(dot(normalize(cameraPosition-vW),normalize(vWN)));diffuseColor.a=1.-dl*smoothstep(.02,.75,cs)*.95;}',puruz:'roughnessFactor=vD.y;metalnessFactor=vD.z;'});
const mEtiket=yama(std({map:etiketDoku}),'etiket',{puruz:'roughnessFactor=.45;metalnessFactor=0.;'});
const mTavan=yama(std({map:tavanDoku.a,normalMap:tavanDoku.n}),'tavan',{puruz:'roughnessFactor=.95;metalnessFactor=0.;diffuseColor.rgb*=.8+.3*kr.r;',yuzey:'iblIrradiance*=.85;radiance*=.2;'});
// Zemin: karo + menfez, ayrı kameradan alınan yansıma, Fresnel ve karo başına hafif eğim
const mZemin=yama(std({map:karo.a,normalMap:karo.n,roughnessMap:karo.m,metalnessMap:karo.m,normalScale:new T.Vector2(.5,.5)}),'zemin',{veri:false,
  tanim:'#define ZEMIN\nuniform sampler2D uYans,uMenfez;uniform mat4 uYansM;uniform float uYansG;\nfloat mz,cubuk;vec2 hucre;\n',
  renk:`{hucre=floor(vUv);mz=(abs(vW.x)<1.1&&((hucre.x==-1.&&mod(hucre.y,4.)==1.)||(hucre.x==1.&&mod(hucre.y,4.)==3.)))?1.:0.;
    diffuseColor.rgb*=.93+.14*h21(hucre+3.);
    float cbk=texture2D(uMenfez,vUv).r;vec3 Vt=normalize(cameraPosition-vW);vec2 ko=vec2(Vt.x,-Vt.z)/max(Vt.y,.12)/.6;
    float d1=texture2D(uMenfez,vUv-ko*.007).r,d2=texture2D(uMenfez,vUv-ko*.016).r,d3=texture2D(uMenfez,vUv-ko*.03).r;
    vec3 ic=mix(mix(mix(vec3(.002),vec3(.012),d3),vec3(.03),d2),vec3(.09),d1);
    diffuseColor.rgb=mix(diffuseColor.rgb,mix(ic,vec3(.42,.43,.44),cbk),mz);cubuk=mz>.5?cbk:1.;}`,
  puruz:'if(mz>.5){roughnessFactor=.42;metalnessFactor=.7*cubuk;}else{metalnessFactor=0.;roughnessFactor=clamp(roughnessFactor+(kr.r-.5)*.22+(kr.g-.5)*.05,.08,.9);}diffuseColor.rgb*=.8+.4*kr.b;',
  yuzey:`{float x=abs(vW.x),k=(.3+.7*smoothstep(0.,.5,1.1-x))*(1.-.75*smoothstep(.05,0.,1.1-x));
    isikla(vW,Nw,Vw,material.specularColor,material.specularRoughness,0.,Dd,Ds);
    hat(vW,Nw,Vw,1.,0.,Hd,Hs);reflectedLight.directDiffuse+=(Dd*k+Hd)*material.diffuseColor*.3183;iblIrradiance*=orta*k;radiance*=0.;
    vec4 yp=uYansM*vec4(vW,1.);vec2 yu=yp.xy/yp.w;vec2 eg=(vec2(h21(hucre),h21(hucre+9.))-.5)*.005+(Nw.xz)*.05;
    float cs=max(dot(vec3(0.,1.,0.),Vw),0.),fr=.07+.93*pow(1.-cs,3.6),bul=clamp(roughnessFactor*7.,.6,5.5),ds=length(vW-cameraPosition);
    vec3 ya=vec3(0.);float tw=0.;for(int i=-2;i<3;i++){float w=exp(-float(i*i)*.35);ya+=textureLod(uYans,yu+eg+vec2(0.,float(i)*.0045*bul*.5),bul*.55+.2).rgb*w;tw+=w;}ya/=tw;
    float gc=mz>.5?.4*cubuk*cubuk:1.;reflectedLight.indirectSpecular+=ya*fr*gc*uYansG*(1.-roughnessFactor*.7);}`});
// Lamba paneli
const mLamba=new T.ShaderMaterial({uniforms:G,vertexShader:'varying vec3 vW;varying vec2 vU;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`#define TAP 1\n#define LAM 5.4\n${ORTAK.replace('varying vec3 vW,vWN;varying vec3 vD;','varying vec3 vW;varying vec2 vU;')}
void main(){float g=lambaGuc(floor(-vW.z/2.4));vec2 e=min(vU,1.-vU)*vec2(.3,1.2);float k=.72+.28*smoothstep(0.,.05,min(e.x,e.y));gl_FragColor=vec4(sis(mix(vec3(.05)*ortam(vW.z),LRENK*9.*k,g),vW),1.);}`});

// Işık hattı: bölüm renginde yanar, üzerinden ara sıra yavaş bir veri atımı geçer; geçişte sınır parlar
const mHat=new T.ShaderMaterial({uniforms:G,vertexShader:'varying vec3 vW;varying vec2 vU;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vU=vec2(0.);gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`#define TAP 1\n#define LAM 5.4\n${ORTAK.replace('varying vec3 vW,vWN;varying vec3 vD;','varying vec3 vW;varying vec2 vU;')}
void main(){float y=vW.x<0.?0.:9.,u=fract((vW.z+y+uT*2.6)/21.6),a=smoothstep(.93,.985,u)*smoothstep(1.,.985,u),s=exp(-pow((vW.z-uRz)/1.1,2.));gl_FragColor=vec4(sis(vec3(.004)+renkte(vW.z)*hatAcik(vW.z)*(1.7+a*4.+s*4.),vW),1.);}`});

// Ön derinlik: önce yalnız derinlik yazılır, ışık hesabı sadece görünen yüzeylerde yapılır
const mDer=new T.ShaderMaterial({colorWrite:false,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:2,vertexShader:'invariant gl_Position;void main(){vec4 mvPosition=vec4(position,1.);mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;}',fragmentShader:'void main(){gl_FragColor=vec4(0.);}'}),derinler=[];

/* ---------- Sahne ---------- */
const S=new T.Scene(),C=new T.PerspectiveCamera(60,1,.05,70),tekrarlar=[];
await nefes();
const gCihaz=CIHAZ.bitir(),gMetal=METAL.bitir(),gInce=INCE.bitir(),gTel=TEL_.bitir(),gEtiket=ETIKET.bitir(),gTav=TAV.bitir(),gHat=HAT.bitir(),uMetal=METAL.alt(gMetal,METAL.ic),uCihaz=CIHAZ.alt(gCihaz,CIHAZ.ic),PARCA=[];
for(const[o,g,m]of[[METAL,gMetal,mMetal],[CIHAZ,gCihaz,mCihaz],[INCE,gInce,mMetal]]){await nefes();PARCA.push([m,o.parcala(g,4),o===INCE])}
const gLamba=(function(){const o=new Orgu();for(let n=0;n<6;n++)o.levha([0,LAMBA_Y(),-(n+.5)*2.4],[.15,0,0],[0,0,.6],[0,-1,0]);return o.bitir()})();function LAMBA_Y(){return TAVAN-.008}
for(let k=0;k<DONEM;k++){const g=new T.Group(),e=(ge,m,s=0)=>{const q=new T.Mesh(ge,m);q.frustumCulled=false;q.renderOrder=s;g.add(q);return q};
  // yakın iki tekrar parçalı, ötekiler tek parça
  const l=g.userData.parca=[];if(k<2)for(const[m,d,ince]of PARCA)for(const sev of d){const q=e(sev[1],m),on=e(sev[1],mDer,-1);q.frustumCulled=on.frustumCulled=true;l.push({q,on,sev,ince})}else for(const[a,m]of[[uMetal,mMetal],[uCihaz,mCihaz]]){e(a,m);derinler.push(e(a,mDer,-1))}
  e(gTav,mTavan);e(gLamba,mLamba);e(gHat,mHat);e(gEtiket,mEtiket);e(gTel,mTel,5);S.add(g);tekrarlar.push(g)}
const zemin=(function(){const g=new T.PlaneGeometry(24,130);g.rotateX(-Math.PI/2);g.translate(0,0,-45);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)+.3)/.6,-p.getZ(i)/.6);const m=new T.Mesh(g,mZemin);m.frustumCulled=false;S.add(m);return m})();

// Bölüm kabinlerinin ekranları ve LED şeritleri
const HZ=i=>-i*ARA-1.5,HY=i=>i%2?-1:1,bolum=[];
const renkler=secs.map(s=>new T.Color(s.dataset.c));
// Işık rengi: sarı ile mor aynı güçte görünsün diye parlaklık kısmen eşitlenir
const isikR=renkler.map(c=>{const d=c.clone().convertSRGBToLinear(),l=d.r*.2126+d.g*.7152+d.b*.0722;return new T.Vector3(d.r,d.g,d.b).multiplyScalar(Math.pow(.3/l,.45))});
for(let i=0;i<=SON;i++){
  const c=document.createElement('canvas');c.width=TEL?384:512;c.height=c.width*1.75;const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=ANI;
  const o=new Orgu().yer(HY(i),HZ(i));o.levha([.0045,1.45,0],[0,0,-.225],[0,.394,0],[1,0,0],[0,0,0],.1,0);
  const b=new T.Group();S.add(b);const m=new T.Mesh(o.bitir(),yama(std({color:0x050607,emissive:0xffffff,emissiveMap:t}),'ekran',{puruz:'roughnessFactor=.1;metalnessFactor=0.;',isima:'totalEmissiveRadiance*=1.7;'}));b.add(m);
  const l=new Orgu().yer(HY(i),HZ(i));for(const s of[-1,1])l.kutu(.0015,1.06,s*.268,.004,1.84,.005,0,[1,1,1]);
  const lm=new T.MeshBasicMaterial({color:renkler[i].clone().convertSRGBToLinear().multiplyScalar(5)});b.add(new T.Mesh(l.bitir(),lm));
  bolum[i]={c,t,m,lm,b};
}

/* Dip duvar: çelik kapı, çıkış levhası, yangın tüpleri */
const duvarO=new Orgu();
(function(){const o=duvarO,z=DIP+.06,bej=[.36,.37,.37];o.kutu(0,1.5,z-.1,3,3,.1,0,bej,.8);o.kutu(0,.06,z-.04,3,.12,.02,.002,[.1,.105,.11],.5);
  const kasa=[.13,.135,.14];for(const s of[-1,1]){o.kutu(s*.66,1.08,z-.03,.07,2.16,.09,.004,kasa,.4,.3);o.kutu(s*.312,1.05,z-.03,.618,2.08,.05,.004,[.25,.26,.27],.4,.2);o.kutu(s*.312,1.55,z-.003,.24,.5,.008,.002,kasa,.35,.4);o.kutu(s*.312,1.55,z+.001,.2,.46,.004,0,[.003,.004,.005],.06);o.kutu(s*.312,1.02,z+.035,.5,.035,.03,.008,celik,.25,1);for(const e of[-1,1])o.kutu(s*.312+e*.22,1.02,z+.012,.03,.05,.05,.004,koyu,.4,.3);o.kutu(s*.312,.17,z-.002,.56,.24,.004,.001,celik,.35,1)}
  o.kutu(0,2.19,z-.03,1.39,.07,.09,.004,kasa,.4,.3);
  o.kutu(.84,1.15,z-.03,.09,.14,.03,.006,[.02,.02,.022],.3);
  for(const s of[-1,1]){const x=s*.93;o.boru([[x,.16,z+.06],[x,.72,z+.06]],.068,[.45,.01,.008],1,18,.25,.1,1,false);o.boru([[x,.72,z+.06],[x,.755,z+.06],[x,.775,z+.06]],.05,[.45,.01,.008],2,18,.25,.1);o.kutu(x,.8,z+.06,.05,.05,.04,.006,koyu,.4);o.boru([[x+.03,.8,z+.06],[x+.1,.76,z+.07],[x+.1,.5,z+.08]],.012,siyah,8,6,.7);o.kutu(x,.45,z+.128,.08,.16,.004,.001,beyaz,.6)}
})();
const duvar=new T.Mesh(duvarO.bitir(),mMetal);duvar.frustumCulled=false;S.add(duvar);
const cikis=(function(){const c=document.createElement('canvas');c.width=512;c.height=192;const g=c.getContext('2d');g.fillStyle='#0a8f4a';g.fillRect(0,0,512,192);g.fillStyle='#f2fff6';g.font='600 92px "Chakra Petch",sans-serif';g.textBaseline='middle';g.fillText('ÇIKIŞ',210,100);
  g.fillRect(36,30,8,132);g.fillRect(36,30,76,8);g.beginPath();g.arc(118,54,13,0,7);g.fill();g.lineWidth=15;g.lineCap=g.lineJoin='round';g.strokeStyle='#f2fff6';for(const p of[[[108,76],[96,112],[122,134],[116,164]],[[96,112],[78,138],[52,140]],[[106,78],[80,90],[70,110]],[[108,80],[132,98],[152,92]]]){g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke()}
  const m=new T.Mesh(new T.PlaneGeometry(.44,.165),new T.MeshBasicMaterial({map:doku(c,{srgb:1}),color:new T.Color(1.7,1.7,1.7)}));m.position.set(0,2.42,DIP+.075);S.add(m);return m})();
{const m=new T.Mesh(new T.PlaneGeometry(.03,.008),new T.MeshBasicMaterial({color:new T.Color(.1,4,.8)}));m.position.set(.84,1.19,DIP+.047);S.add(m)}

await nefes();
/* ---------- Ortam yansıması: odanın sadeleştirilmiş HDR hali, katmanlı küp harita ---------- */
(function(){const s=new T.Scene(),k=(x,y,z,a,b,c,r)=>{const m=new T.Mesh(new T.BoxGeometry(a,b,c),new T.MeshBasicMaterial({color:new T.Color(...r),side:T.DoubleSide}));m.position.set(x,y,z);s.add(m)},Y=-1.35;
  k(0,Y-.05,0,2.4,.1,40,[.3,.31,.32]);k(0,Y+2.95,0,2.8,.1,40,[.42,.425,.43]);
  for(const e of[-1,1]){k(e*1.2,Y+1,0,.1,2.1,40,[.07,.074,.08]);k(e*1.4,Y+2.5,0,.1,.9,40,[.12,.125,.13]);for(let z=-19;z<20;z+=.6)k(e*1.14,Y+1.05,z,.01,1.9,.03,[.16,.165,.17]);k(e*.98,Y+2.33,0,.3,.05,40,[.09,.1,.13])}
  for(let z=-19.2;z<20;z+=2.4)k(0,Y+2.88,z,.3,.02,1.2,[17,16.4,15.5]);k(-.6,Y+2.5,0,.12,.09,40,[.5,.27,.02]);
  const h=new T.WebGLCubeRenderTarget(128,{format:T.RGBAFormat,type:HDR.type||T.UnsignedByteType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter});new T.CubeCamera(.05,60,h).update(r,s);G.uCev.value=h.texture;s.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})})();

await nefes();
/* ---------- Gölge haritası: oda düzeni sabit olduğu için bir kez pişirilir ---------- */
(function(){const w=TEL?2048:4096,h=TEL?512:1024,rt=new T.WebGLRenderTarget(w,h,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});rt.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);rt.depthTexture.minFilter=rt.depthTexture.magFilter=T.NearestFilter;rt.scissorTest=true;
  const m=new T.ShaderMaterial({uniforms:{s:{value:1}},side:T.DoubleSide,vertexShader:`uniform float s;void main(){float b=position.x*s,a=2.87-position.y,f=b*${Math.sin(ALFA)}+a*${Math.cos(ALFA)},q=b*${Math.cos(ALFA)}-a*${Math.sin(ALFA)};gl_Position=vec4((1.+position.z/7.2)*f,q/${TAN},${(GUZAK+GYAKIN)/(GUZAK-GYAKIN)}*f-${2*GUZAK*GYAKIN/(GUZAK-GYAKIN)},f);}`,fragmentShader:'void main(){gl_FragColor=vec4(1.);}'});
  const s=new T.Scene();for(const g of[gMetal,gCihaz,gInce]){const q=new T.Mesh(g,m);q.frustumCulled=false;s.add(q)}
  const k=new T.Camera();r.autoClear=false;[-1,1].forEach((y,i)=>{m.uniforms.s.value=y;rt.viewport.set(0,i*h/2,w,h/2);rt.scissor.set(0,i*h/2,w,h/2);r.setRenderTarget(rt);r.clear();r.render(s,k)});r.setRenderTarget(null);r.autoClear=true;G.uGolge.value=rt.depthTexture})();

await nefes();
/* ---------- Masa: iletişime geçerken odanın aslında bir monitörde izlendiği ortaya çıkar ---------- */
// Ana ışık monitörün kendisi: masadaki her nokta, ekranda o an görünen odadan ışık alır. Solda, kadrajın dışında
// küçük bir masa lambası yanar; odanın ışıkları söndüğünde masayı ayakta tutan odur.
// Birim metre; masa yüzeyi y=0, ekran z=0 düzleminde ve merkezi (0, yc). Ekran oranı pencereninkiyle aynıdır.
const MS=new T.Scene(),MC=new T.PerspectiveCamera(36,1,.02,12),MU={oda:{value:null},k1:{value:null},k2:{value:null},k3:{value:null},uKir:{value:kirDoku},ek:{value:new T.Vector2(.3,.17)},off:{value:new T.Vector2()},yc:{value:.27},term:{value:0},kn:{value:0},isik:{value:new T.Vector3()}};
const ENGEL=[[-.005,.013,.236,.153,.013,.052],[.262,.017,.232,.030,.017,.054],[.4,.047,.16,.038,.047,.038],[-.4,.012,.225,.08,.012,.11]]; // klavye, fare, kupa, defter: merkez ve yarı boy
const MORTAK=`uniform sampler2D oda,k1,k2,k3,uKir;uniform vec2 ek,off;uniform float yc,term,kn;uniform vec3 isik;
varying vec3 vW,vN,vR,vD;varying vec2 vU;
// Ekranda görünen: b 0 net, 1 en bulanık
vec3 mon(vec2 u,float b){u=clamp(u,0.,1.);vec3 c=b<.5?mix(texture2D(k1,u).rgb,texture2D(k2,u).rgb,b*2.):mix(texture2D(k2,u).rgb,texture2D(k3,u).rgb,b*2.-1.);
  vec2 w=smoothstep(vec2(.45,.42)+.1*b,vec2(.41,.37)-.1*b,abs(u-.5));return c*(1.-term)+vec3(.030,.043,.056)*term*w.x*w.y;}
float engel(vec3 P,vec3 D,vec3 c,vec3 h){vec3 m=1./D,n=(c-P)*m,k=abs(m)*h,a=n-k,b=n+k;float s=max(max(a.x,a.y),a.z),e=min(min(b.x,b.y),b.z);return e>max(s,.001)&&s<1.?0.:1.;}
float ortuk(vec3 P,vec3 D){return ${ENGEL.map(e=>`engel(P,D,vec3(${e.slice(0,3).map(x=>x.toFixed(4))}),vec3(${e.slice(3).map(x=>x.toFixed(4))}))`).join('*')};}
// Ekranın dağınık ışığı: 4x2 parça
vec3 dagin(vec3 P,vec3 N,bool g){vec3 s=vec3(0.);for(int i=0;i<4;i++){float x=float(i)*.5-.75,o=g?ortuk(P,vec3(x*ek.x,yc-ek.y*.3,0.)-P):1.;
  for(int j=0;j<2;j++){float y=float(j)-.5;vec3 L=vec3(x*ek.x,yc+y*ek.y,0.)-P;float r2=dot(L,L);L/=sqrt(r2);s+=mon(vec2(x,y)*.5+.5,1.)*max(dot(N,L),0.)*max(-L.z,0.)/(r2+.008)*o;}}
  return s*ek.x*ek.y*2.6;}
// Masa lambası: sıcak, aşağı bakan geniş koni. x: dağınık ışık, y: parlama
const vec3 SIC=vec3(1.,.70,.42);
vec2 lamba(vec3 P,vec3 N,vec3 V,float ro,bool g){vec3 D=vec3(-.78,.52,.20)-P,L=normalize(D),H=normalize(L+V);float k=1.5*smoothstep(.30,.95,dot(L,vec3(-.30,.95,0.)))*max(dot(N,L),0.)/(dot(D,D)+.05);
  if(g&&k>.001)k*=.25+.75*ortuk(P,D);float a=ro*ro+.01,d=dot(N,H);d=d*d*(a*a-1.)+1.;return k*vec2(.318,min(a*a/(3.1416*d*d),30.)*.25);}
// Monitörün arkasındaki LED şeridin duvardaki halesi
vec3 hale(vec2 p){vec2 q=abs(p-vec2(0.,yc))-ek*.9;float d=max(length(max(q,0.))+min(max(q.x,q.y),0.),0.);return isik*(.62/(1.+pow(d/.10,1.6))+.10*exp(-d*2.));}
// Duvardan ve tavandan dönen dolgu ışığı
vec3 dolgu(vec3 N){return (isik*.16+SIC*.035)*(.65+.35*N.y);}
vec3 yansi(vec3 P,vec3 N,vec3 V,float ro){vec3 R=reflect(-V,N),c=vec3(0.);if(R.z>-.001)return c;float t=-P.z/R.z,m=0.;
  if(P.z>0.){vec2 u=((P+R*t).xy-vec2(0.,yc))/ek,b=(ro*t*1.1+.0015)/ek,w=smoothstep(1.+b,1.-b,abs(u));m=w.x*w.y;c=mon(u*.5+.5,clamp(ro*t*5.,0.,1.))*m;}
  vec3 W=P+R*((-.34-P.z)/R.z);return c+hale(W.xy)*(1.-m)*smoothstep(-.02,.04,W.y);}
`;
const masaMal=(fs)=>new T.ShaderMaterial({uniforms:MU,vertexShader:'attribute vec4 color,aD;varying vec3 vW,vN,vR,vD;varying vec2 vU;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normal;vR=color.rgb;vD=aD.xyz;vU=uv;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:MORTAK+fs});
// Eşyalar: renk köşede, pürüz ve metal aD'de; aD.x sıfırsa kendisi ışık verir
const mEsya=masaMal(`void main(){if(vD.x<.02){gl_FragColor=vec4((vR+isik*step(vR.g,.001))*vD.y*5.,1.);return;}
  vec3 N=normalize(vN),V=normalize(cameraPosition-vW),F=mix(vec3(.04),vR,vD.z);float f=pow(1.-max(dot(N,V),0.),5.),y=smoothstep(-.02,.05,vW.y);
  vec3 c=vR*(1.-vD.z)*(dagin(vW,N,false)+hale(vec2(vW.x,yc*.5))*.10*smoothstep(.5,-.3,vW.z)*(.4+.6*max(N.y,0.)))*.318;
  vec2 l=lamba(vW,N,V,vD.y,false);c+=SIC*(vR*(1.-vD.z)*l.x+F*l.y)+dolgu(N)*vR*(1.-.6*vD.z);
  gl_FragColor=vec4((c+yansi(vW,N,V,vD.y)*(F+(1.-F)*f*(1.-vD.y)*.8))*vD.x,1.);}`);
// Masa: yağlı ceviz; damar kir dokusunun uzatılmışı
const mTabla=masaMal(`void main(){vec2 p=vW.xz;float a=texture2D(uKir,vec2(p.x*.22,p.y*2.3)).r,b=texture2D(uKir,vec2(p.x*.9,p.y*8.)+a*.05).g,k=clamp(a*.65+b*.45,0.,1.);
  vec3 r=mix(vec3(.040,.021,.012),vec3(.150,.086,.048),k),V=normalize(cameraPosition-vW),N=normalize(vec3((b-.5)*.012,1.,(a-.5)*.016));float ro=.16+.16*b,f=.045+.955*pow(1.-max(dot(N,V),0.),5.);
  float o=1.;${ENGEL.map(e=>`{vec2 q=max(abs(p-vec2(${e[0].toFixed(3)},${e[2].toFixed(3)}))-vec2(${e[3].toFixed(3)},${e[5].toFixed(3)}),0.);o*=mix(.25,1.,smoothstep(0.,.03,length(q)));}`).join('')}
  {vec2 q=max(abs(p-vec2(0.,-.045))-vec2(.11,.075),0.);o*=mix(.2,1.,smoothstep(0.,.05,length(q)));}
  vec3 c=r*(dagin(vW,N,true)+hale(vec2(p.x,yc*.4))*.22*smoothstep(.45,-.34,p.y))*.318*o;vec2 l=lamba(vW,N,V,ro+.12,true);c+=(SIC*(r*l.x+.045*l.y)+dolgu(N)*r)*o;gl_FragColor=vec4(c+yansi(vW,N,V,ro)*f*(.55+.45*o),1.);}`);
const mDuvar=masaMal(`void main(){float a=texture2D(uKir,vW.xy*.8).r,b=texture2D(uKir,vW.xy*3.1).g;gl_FragColor=vec4(hale(vW.xy)*(.17+.03*a+.03*b)*smoothstep(-.02,.10,vW.y)+SIC*lamba(vW,vec3(0.,0.,1.),normalize(cameraPosition-vW),.9,false).x*(.16+.05*b),1.);}`);
const mEkran=masaMal(`void main(){vec2 u=vU;vec3 c=(texture2D(oda,u+off*vec2(1.,.4)).rgb+texture2D(oda,u+off*vec2(-.4,1.)).rgb+texture2D(oda,u+off*vec2(-1.,-.4)).rgb+texture2D(oda,u+off*vec2(.4,-1.)).rgb)*.25*(1.-term)+(vec3(.0022,.0030,.0040)+isik*.055*pow(max(1.-length((u-vec2(.5,-.15))*vec2(.75,.95)),0.),2.))*term;
  vec2 e=min(u,1.-u)*ek*2.;gl_FragColor=vec4(c*mix(1.,smoothstep(.0008,.002,min(e.x,e.y)),kn),1.);}`);

const masaEkle=(g,m)=>{const q=new T.Mesh(g,m);q.frustumCulled=false;MS.add(q);return q};
(function(){
  const o=new Orgu(),D=s0=>(cx,cz,a)=>{const c=Math.cos(a),s=Math.sin(a);for(let i=s0;i<o.s;i++){const p=i*3,n=i*4,x=o.p[p]-cx,z=o.p[p+2]-cz,a_=o.n[n],b=o.n[n+2];o.p[p]=cx+x*c+z*s;o.p[p+2]=cz-x*s+z*c;o.n[n]=a_*c+b*s;o.n[n+2]=-a_*s+b*c}};
  // Dönel yüzey: [yarıçap, yükseklik] çizgisi; basık kubbe için x ve z ayrı ölçeklenir
  const torna=(cx,cz,L,n,k,ro,me=0,ex=1,ez=1)=>{const b=o.s;L.forEach(([r_,y],i)=>{const a=L[Math.max(0,i-1)],c=L[Math.min(L.length-1,i+1)],dr=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dr,dy)||1;for(let j=0;j<=n;j++){const w=j/n*Math.PI*2,x=Math.cos(w),z=Math.sin(w);let nx=x*dy/l/ex,ny=-dr/l,nz=z*dy/l/ez;const u=Math.hypot(nx,ny,nz)||1;o.nokta(cx+x*r_*ex,y,cz+z*r_*ez,nx/u,ny/u,nz/u,0,0,k,ro,me,1)}});
    for(let i=0;i<L.length-1;i++)for(let j=0;j<n;j++){const a=b+i*(n+1)+j,c=a+n+1;o.i.push(a,c,a+1,a+1,c,c+1)}};
  // Klavye: %65 düzen, gerçek tuş genişlikleri; tuşların altı bölüm renginde yanar
  let s=o.s;const KX=-.005,KZ_=.236,kasa=[.022,.023,.026],tus=[.030,.031,.035],yan_=[.060,.062,.070],P=.019;
  o.kutu(KX,.008,KZ_,.312,.016,.110,.004,kasa,.35,.6);
  [[...Array(13).fill(1),2,1],[1.5,...Array(12).fill(1),1.5,1],[1.75,...Array(11).fill(1),2.25,1],[2.25,...Array(10).fill(1),1.75,1,1],[1.25,1.25,1.25,6.25,1,1,1,1,1,1]].forEach((sa,i)=>{let x=KX-8*P;const z=KZ_+(i-2)*P,y=.0215-i*.0009;
    o.levha([KX,.0168,z],[.150,0,0],[0,0,-.0085],[0,1,0],[0,0,0],.13,0,0);
    sa.forEach((w,j)=>{const ilk=!i&&!j,g=w*P;o.kutu(x+g/2,y,z,g-.0026,.0092-.0002*Math.abs(i-2),P-.0026,.0016,ilk?[.42,.055,.02]:i===2&&w===2.25?[.10,.105,.12]:w>1||(j>12)?yan_:tus,.42);x+=g})});
  D(s)(KX,KZ_,-.012);
  // Fare
  s=o.s;torna(.262,.232,[[1,.0020],[.97,.0105],[.89,.0195],[.75,.0275],[.55,.0335],[.30,.0368],[.001,.0380]].map(([a,b])=>[a*.032,b]),36,[.060,.062,.070],.42,0,1,1.78);
  for(let i=s;i<o.s;i++){const v=(o.p[i*3+2]-.232)/.057;o.p[i*3+1]*=1-.30*Math.max(0,-v)*Math.max(0,-v)}
  o.kutu(.262,.0290,.200,.0062,.009,.017,.0025,[.11,.112,.12],.6);D(s)(.262,.232,-.08);
  // Kupa ve içindeki kahve
  s=o.s;torna(.4,.16,[[.001,.004],[.033,.004],[.0365,.010],[.0375,.092],[.0365,.0945],[.0345,.092],[.034,.070]],40,[.55,.54,.51],.16);torna(.4,.16,[[.034,.071],[.001,.071]],40,[.035,.016,.008],.05);
  o.boru([[.436,.078,.16],[.456,.076,.16],[.466,.058,.16],[.460,.038,.16],[.436,.028,.16]],.0052,[.55,.54,.51],14,10,.16);D(s)(.4,.16,.5);
  // Defter ve kalem
  s=o.s;o.kutu(-.4,.010,.225,.150,.018,.208,.0008,[.50,.47,.40],.8);for(const y of[.0012,.0206])o.kutu(-.399,y,.225,.156,.0022,.214,.0008,[.020,.026,.042],.5);o.kutu(-.345,.0224,.225,.006,.0008,.214,.0002,[.30,.05,.035],.6);
  o.boru([[-.43,.026,.150],[-.405,.026,.285]],.0042,[.018,.018,.02],2,12,.22,.2);o.boru([[-.405,.026,.285],[-.4028,.0245,.297]],.0026,[.6,.6,.62],2,10,.25,1);D(s)(-.4,.225,.16);
  masaEkle(o.bitir(),mEsya);
  const t=new Orgu();t.levha([0,0,.35],[2.4,0,0],[0,0,-.69],[0,1,0]);masaEkle(t.bitir(),mTabla);
  const d=new Orgu();d.levha([0,1,-.34],[2.6,0,0],[0,1.2,0],[0,0,1]);masaEkle(d.bitir(),mDuvar);
})();
let monitor=null;const ekranLevha=masaEkle(new T.PlaneGeometry(2,2),mEkran);{const g=ekranLevha.geometry;for(const[a,n]of[['color',4],['aD',4]])g.setAttribute(a,new T.BufferAttribute(new Float32Array(4*n).fill(1),n))}
// Monitör pencere oranına göre kurulur: geniş pencerede yatay, telefonda dik
function monitorKur(A){
  const h=Math.sqrt(.205/A),w=A*h,x=w/2,y=h/2,dik=A<1,yc=y+(dik?.060:.098),o=new Orgu(),g=[.020,.021,.024],B=.0075,al=.017;MU.ek.value.set(x,y);MU.yc.value=yc;
  o.kutu(0,yc-(al-B)/2,-.0165,w+2*B,h+B+al,.030,.005,g,.42);
  for(const s of[-1,1])o.kutu(s*(x+B/2),yc-(al-B)/2,.0002,B,h+B+al,.0055,.0012,g,.36);
  o.kutu(0,yc+y+B/2,.0002,w,B,.0055,.0012,g,.36);o.kutu(0,yc-y-al/2,.0002,w,al,.0055,.0012,g,.36);
  o.kutu(x-.02,yc-y-al/2,.0032,.006,.0014,.0008,0,[.5,.9,1],.22,0,0); // güç ışığı
  o.kutu(0,yc*.5,-.055,.052,yc,.018,.004,[.16,.165,.175],.32,.9);o.kutu(0,.005,-.045,.225,.010,.155,.004,[.16,.165,.175],.32,.9);
  if(monitor){monitor.geometry.dispose();monitor.geometry=o.bitir()}else monitor=masaEkle(o.bitir(),mEsya);
  ekranLevha.scale.set(x,y,1);ekranLevha.position.set(0,yc,.0004);
}
// g: 0 ekran pencereyi tam doldurur, 1 kamera masanın karşısındadır. Kamera ekrana hep dik bakar:
// böylece HTML terminal yalnızca ölçeklenip kaydırılarak ekranın yüzeyine birebir oturur.
const masaYeri={f:1,x:0,y:0,u:.5,v:.5};
function masaKamera(g,sapma){
  const A=C.aspect,dik=sinir((1.25-A)/.6),fov=kar(36,46,dik),tn=Math.tan(fov*Math.PI/360),f=Math.pow(kar(.47,.60,dik),g),d=MU.ek.value.y/tn/f+.0004,ex=sapma*.05*g,ey=kar(.055,.04,dik)*g,kay=kar(.24,.20,dik)*g;
  MC.fov=fov;MC.aspect=A;MC.position.set(ex,MU.yc.value+ey,d);MC.updateProjectionMatrix();MC.projectionMatrix.elements[9]-=kay;MC.updateMatrixWorld();
  const nx=-ex/(d*tn*A),ny=-ey/(d*tn)+kay;masaYeri.f=f;masaYeri.u=nx*.5+.5;masaYeri.v=ny*.5+.5;masaYeri.x=masaYeri.u*TW-f*TW/2;masaYeri.y=(1-masaYeri.v)*TH-f*TH/2;
  MU.off.value.set(1/W,1/H).multiplyScalar(.5*Math.max(0,1/f-1));MU.kn.value=yumusak(0,.12,g);
}
adim(2,.66);

/* ---------- Kabin ekranları: her projenin kendi içeriği ---------- */
// Girişteki ve dipteki kabinde oda izleme paneli
const ODA_EKRANI={ad:['Oda durumu','Room status'],canli:1,ciz(g,t,e,c){const d=new Date(),i=n=>String(n).padStart(2,'0');g.fillStyle='#eaf0f4';g.font=F(92,600);g.fillText(i(d.getHours())+':'+i(d.getMinutes()),32,216);
  [[e?'Cold aisle':'Soğuk koridor','22,4 °C'],[e?'Hot aisle':'Sıcak koridor','33,1 °C'],[e?'Humidity':'Nem','% 46'],[e?'UPS charge':'UPS şarj','% 100']].forEach(([a,b],k)=>{const y=306+k*88;g.font=FS(24,400);g.fillStyle='#93a0ab';g.fillText(a,34,y);g.font=F(36,600);g.fillStyle='#eaf0f4';g.fillText(e?b.replace(',','.'):b,34,y+38)});
  g.strokeStyle='#ffffff20';g.lineWidth=2;for(let k=0;k<2;k++){g.beginPath();g.moveTo(34,670+k*126);g.lineTo(478,670+k*126);g.stroke()}g.strokeStyle=c;g.lineWidth=4;g.beginPath();for(let x=0;x<=444;x+=6){const u=x/26+t*.12,y=733+Math.sin(u)*22+Math.sin(u*2.7)*11+Math.sin(u*.41)*24;x?g.lineTo(34+x,y):g.moveTo(34,y)}g.stroke()}};
const F=(b,k=400)=>`${k} ${b}px "JetBrains Mono",monospace`,FS=(b,k=600)=>`${k} ${b}px "Chakra Petch",sans-serif`;
const EKRAN=[ODA_EKRANI,
  {ad:['Hakkımda','About'],ciz(g,t,e,c){[['kullanıcı','ssalihdinc'],['yaş','21'],['doğum','Ankara'],['okul','OMÜ'],['bölüm',e?'Infosec Tech.':'Bilişim Güv.'],['web','Burp Suite'],['kimlik','Keycloak'],['ağ','Mininet'],['oyun','Unity 3D']].forEach(([a,b],i)=>{const E={'kullanıcı':'user','yaş':'age','doğum':'born','okul':'school','bölüm':'dept','kimlik':'identity','ağ':'network','oyun':'games'};g.font=F(27);g.fillStyle='#7f8d99';g.fillText(e?E[a]||a:a,34,196+i*58);g.fillStyle='#eaf0f4';g.font=F(27,600);g.fillText(b,220,196+i*58)});g.fillStyle=c;if(Math.floor(t*1.2)%2)g.fillRect(34,730,16,30)}},
  {ad:['Yetenekler','Skills'],ciz(g,t,e,c){[['Kademeli doğrulama','Step-up auth','Keycloak'],['Web laboratuvarı','Web lab','Burp Suite'],['Mikro segmentasyon','Micro-segmentation','Mininet, OVS'],['Şaşkın Hırsız','Clumsy Thief','Unity, C#'],['Dosya bütünlüğü','File integrity','Python']].forEach(([a,b,d],i)=>{const y=186+i*126;g.font=FS(25,400);g.fillStyle='#93a0ab';g.fillText(e?b:a,34,y);g.font=FS(40);g.fillStyle='#eaf0f4';g.fillText(d,34,y+44);g.fillStyle='#ffffff20';g.fillRect(34,y+82,444,2)})}},
  {ad:['Alanlar','Focus'],ciz(g,t,e,c){(e?['Web','Identity','Network','Game']:['Web','Kimlik','Ağ','Oyun']).forEach((a,i)=>{const x=34+(i%2)*228,y=180+(i/2|0)*300;g.strokeStyle='#ffffff40';g.lineWidth=2;g.strokeRect(x,y,216,284);g.fillStyle='#eaf0f4';g.font=FS(34);g.fillText(a,x+18,y+40);g.strokeStyle=c;g.lineWidth=5;g.beginPath();
    if(i===0){g.moveTo(x+60,y+130);g.lineTo(x+28,y+170);g.lineTo(x+60,y+210);g.moveTo(x+156,y+130);g.lineTo(x+188,y+170);g.lineTo(x+156,y+210);g.moveTo(x+122,y+120);g.lineTo(x+94,y+220)}
    if(i===1){g.arc(x+72,y+170,34,0,7);g.moveTo(x+106,y+170);g.lineTo(x+186,y+170);g.lineTo(x+186,y+200);g.moveTo(x+156,y+170);g.lineTo(x+156,y+192)}
    if(i===2){for(const[a,b]of[[108,118],[50,214],[108,214],[166,214]]){g.rect(x+a-17,y+b-17,34,34)}g.moveTo(x+108,y+135);g.lineTo(x+108,y+197);g.moveTo(x+50,y+197);g.lineTo(x+50,y+166);g.lineTo(x+166,y+166);g.lineTo(x+166,y+197)}
    if(i===3){g.rect(x+32,y+122,152,96);g.moveTo(x+72,y+150);g.lineTo(x+72,y+190);g.moveTo(x+52,y+170);g.lineTo(x+92,y+170);g.moveTo(x+146,y+162);g.arc(x+138,y+162,8,0,7);g.moveTo(x+168,y+180);g.arc(x+160,y+180,8,0,7)}g.stroke()})}},
  // Kuş bakışı kat planı: devriye gezen muhafız, görüş konisi ve hırsızın ayak izleri
  {ad:['Şaşkın Hırsız','Clumsy Thief'],canli:1,ciz(g,t,e,c){const X=34,Y=170;g.fillStyle='#12161a';g.fillRect(X,Y,444,560);const u=(t*.09)%1,yol=u<.5?u*2:2-u*2,mx=X+90+yol*250,my=Y+300,yon=u<.5?0:Math.PI,bak=yon+Math.sin(t*1.1)*.5;
    g.save();g.beginPath();g.rect(X,Y+146,444,280);g.clip();const l=g.createRadialGradient(mx,my,8,mx,my,170);l.addColorStop(0,c+'d0');l.addColorStop(1,c+'10');g.fillStyle=l;g.beginPath();g.moveTo(mx,my);g.arc(mx,my,170,bak-.42,bak+.42);g.fill();g.restore();
    g.fillStyle='#525d66';for(const[a,b,w,h]of[[0,0,444,8],[0,552,444,8],[0,0,8,560],[436,0,8,560],[0,140,180,8],[250,140,194,8],[0,424,250,8],[330,424,114,8],[250,0,8,84],[150,424,8,80]])g.fillRect(X+a,Y+b,w,h);
    g.fillStyle='#8a5f35';g.fillRect(X+300,Y+30,100,34);g.fillRect(X+30,Y+470,70,54);g.fillStyle='#e8c25a';g.fillRect(X+338,Y+38,24,18);
    g.fillStyle='#eaf0f4';g.beginPath();g.arc(mx,my,13,0,7);g.fill();for(let i=0;i<7;i++){g.globalAlpha=.25+i*.1;g.beginPath();g.ellipse(X+290+Math.sin(i*.8)*10+(i%2)*12,Y+530-i*26,4,8,0,0,7);g.fill()}g.globalAlpha=1;g.fillStyle='#58d68a';g.beginPath();g.arc(X+292,Y+338,12,0,7);g.fill()}},
  // Riskli işlemde seviye yükseltme akışı
  {ad:['Kimlik','Identity'],canli:1,ciz(g,t,e,c){const n=Math.floor(t*.55)%6;(e?['Login','LoA-1 token','Transfer','OTP','LoA-2 token']:['Giriş','LoA-1 token','Transfer','OTP','LoA-2 token']).forEach((a,i)=>{const y=176+i*114,on=i<n;g.strokeStyle=on?c:'#ffffff38';g.lineWidth=3;g.strokeRect(34,y,444,76);if(i<4){g.fillStyle=i<n-1?c:'#ffffff38';g.fillRect(254,y+77,4,36)}g.fillStyle=on?'#fff':'#93a0ab';g.font=FS(32,500);g.fillText(a,58,y+40);if(on){g.strokeStyle=c;g.lineWidth=5;g.beginPath();g.moveTo(424,y+38);g.lineTo(436,y+50);g.lineTo(456,y+26);g.stroke()}})}},
  // Yama öncesi ve sonrası aynı istek
  {ad:['Web','Web'],canli:1,ciz(g,t,e,c){const s=[['GET /fatura?id=1043','200',1],['GET /fatura?id=1044','403',0],["POST /giris ' OR 1=1--",'400',0],['GET /ara?q=<script>','200',2],['PATCH /profil role','422',0],['GET /fatura?id=1043','200',1],['POST /giris','302',1]],k=Math.floor(t*.7);
    for(let i=0;i<9;i++){const[a,b,d]=s[(k+i)%7],y=186+i*64;g.globalAlpha=i===8?1:.86;g.font=F(24);g.fillStyle='#cfd9e1';g.fillText(a.slice(0,23),34,y);g.font=F(24,600);g.fillStyle=d===0?'#ff7a70':d===2?c:'#6fe39a';g.fillText(b,428,y);g.fillStyle='#ffffff14';g.fillRect(34,y+28,444,2)}g.globalAlpha=1}},
  // İki alt ağ, OVS anahtarı; izinli akış geçer, diğeri kuralda düşer
  {ad:['Ağ','Network'],canli:1,ciz(g,t,e,c){const N={h1:[96,230],h2:[96,350],h3:[416,230],h4:[416,350],s1:[256,470],c0:[256,640]};g.lineWidth=3;g.strokeStyle='#ffffff50';for(const k of['h1','h2','h3','h4']){g.beginPath();g.moveTo(...N[k]);g.lineTo(...N.s1);g.stroke()}g.setLineDash([8,8]);g.beginPath();g.moveTo(...N.s1);g.lineTo(...N.c0);g.stroke();g.setLineDash([]);
    g.strokeStyle='#ffffff30';g.strokeRect(36,176,120,232);g.strokeRect(356,176,120,232);const u=(t*.45)%2,q=(a,b,f)=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];let p=u<1?q(N.h1,N.s1,u):q(N.s1,N.h2,u-1);g.fillStyle=c;g.beginPath();g.arc(...p,9,0,7);g.fill();if(u<1){g.fillStyle='#ff7a70';g.beginPath();g.arc(...q(N.h3,N.s1,u),9,0,7);g.fill()}else if(u<1.35){g.strokeStyle='#ff7a70';g.lineWidth=6;g.beginPath();g.moveTo(272,412);g.lineTo(300,440);g.moveTo(300,412);g.lineTo(272,440);g.stroke()}
    for(const k in N){g.fillStyle=k==='s1'?c:'#dfe6eb';g.fillRect(N[k][0]-36,N[k][1]-24,72,48);g.fillStyle='#0a0d10';g.font=F(26,600);g.fillText(k,N[k][0]-16,N[k][1]+2)}g.fillStyle='#93a0ab';g.font=F(21);g.fillText('10.0.1.0/24',28,436);g.fillText('10.0.2.0/24',348,436);g.fillText('actions=drop',290,520)}},
  {ad:['Bütünlük','Integrity'],canli:1,ciz(g,t,e,c){const d=[['rapor.docx','a41f'],['config.yml','7c02'],['app.py','e9b8'],['yedek.tar','5d3a'],['users.db','18fc'],['notlar.md','c670']],k=Math.floor(t*1.1)%9;d.forEach(([a,b],i)=>{const y=190+i*88,ok=i<k,bad=i===4;g.fillStyle='#eaf0f4';g.font=F(27,600);g.fillText(a,34,y);g.fillStyle='#8794a0';g.font=F(21);g.fillText(b+'…'+['91d0','3be7','0f55','a8c4',ok?'77e1':'2b90','d413'][i],34,y+32);if(ok){g.font=FS(25);g.fillStyle=bad?'#ff7a70':'#6fe39a';const s=bad?(e?'CHANGED':'DEĞİŞTİ'):(e?'OK':'AYNI');g.fillText(s,478-g.measureText(s).width,y+10)}g.fillStyle='#ffffff16';g.fillRect(34,y+52,444,2)})}},ODA_EKRANI];
function ekranCiz(i,t){const b=bolum[i],w=b.c.width,g=b.c.getContext('2d'),k=w/512,c='#'+renkler[i].getHexString();g.setTransform(k,0,0,k,0,0);g.fillStyle='#07090c';g.fillRect(0,0,512,896);g.textBaseline='middle';g.textAlign='left';
  g.fillStyle='#fff';const ad=EKRAN[i].ad[en?1:0];let q=58;do{g.font=FS(q)}while(g.measureText(ad).width>444&&(q-=2)>20);g.fillText(ad,32,78);g.fillStyle=c;g.fillRect(34,126,444,5);
  EKRAN[i].ciz(g,t,en,c);g.fillStyle='#7f8d99';g.font=F(21);g.fillText('srv-'+String(i).padStart(2,'0')+'.portfolio',34,848);b.t.needsUpdate=true}

/* ---------- Son işleme: parlama, pozlama, ACES, köşe kararması, gren ---------- */
const tamS=new T.Scene(),tamC=new T.Camera(),tam=new T.Mesh(new T.PlaneGeometry(2,2));tam.frustumCulled=false;tamS.add(tam);
const KV='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',islem=(u,f)=>new T.ShaderMaterial({uniforms:u,vertexShader:KV,fragmentShader:'varying vec2 v;\n'+f,depthTest:false,depthWrite:false});
const pAsagi=islem({a:{value:null},p:{value:new T.Vector2()},ilk:{value:0}},`uniform sampler2D a;uniform vec2 p;uniform float ilk;vec3 o(vec2 d){vec3 c=min(texture2D(a,v+d*p).rgb,vec3(40.));return ilk>.5?c/(1.+max(c.r,max(c.g,c.b))*.06):c;}
void main(){vec3 c=o(vec2(0.))*.25+(o(vec2(-1.,-1.))+o(vec2(1.,-1.))+o(vec2(-1.,1.))+o(vec2(1.,1.)))*.1375+(o(vec2(-2.,0.))+o(vec2(2.,0.))+o(vec2(0.,2.))+o(vec2(0.,-2.)))*.05;gl_FragColor=vec4(c,1.);}`);
const pYukari=islem({a:{value:null},b:{value:null},p:{value:new T.Vector2()}},`uniform sampler2D a,b;uniform vec2 p;void main(){vec3 c=texture2D(a,v).rgb*4.;c+=(texture2D(a,v+vec2(p.x,0.)).rgb+texture2D(a,v-vec2(p.x,0.)).rgb+texture2D(a,v+vec2(0.,p.y)).rgb+texture2D(a,v-vec2(0.,p.y)).rgb)*2.;c+=texture2D(a,v+p).rgb+texture2D(a,v-p).rgb+texture2D(a,v+vec2(p.x,-p.y)).rgb+texture2D(a,v+vec2(-p.x,p.y)).rgb;gl_FragColor=vec4(texture2D(b,v).rgb+c/16.*.85,1.);}`);
// Zamansal yumuşatma: her kare alt piksel kaydırılarak çizilir, derinlikten bulunan eski yeriyle birleştirilir.
// Sahne ekrandan düşük çözünürlükte çizilse de çıktı tam çözünürlükte toplanır.
const pBirik=islem({a:{value:null},d:{value:null},g:{value:null},b:{value:new T.Vector2()},c:{value:new T.Vector2()},kay:{value:new T.Vector2()},eski:{value:new T.Matrix4()},taze:{value:1}},`uniform sampler2D a,d,g;uniform vec2 b,c,kay;uniform mat4 eski;uniform float taze;
vec3 yc(vec3 x){x/=1.+max(x.r,max(x.g,x.b));return vec3(dot(x,vec3(.25,.5,.25)),x.r*.5-x.b*.5,dot(x,vec3(-.25,.5,-.25)));}
vec3 geri(vec3 y){float t=y.x-y.z;vec3 x=max(vec3(t+y.y,y.x+y.z,t-y.y),0.);return x/max(1.-max(x.r,max(x.g,x.b)),.004);}
vec3 gecmis(vec2 u){vec2 p=u*c,m=floor(p-.5)+.5,f=p-m,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2;vec2 o=(m+w2/w)/c,e=(m-1.)/c,s=(m+2.)/c;
  vec4 t=vec4(texture2D(g,vec2(o.x,e.y)).rgb,1.)*w.x*w0.y+vec4(texture2D(g,vec2(e.x,o.y)).rgb,1.)*w0.x*w.y+vec4(texture2D(g,o).rgb,1.)*w.x*w.y+vec4(texture2D(g,vec2(s.x,o.y)).rgb,1.)*w3.x*w.y+vec4(texture2D(g,vec2(o.x,s.y)).rgb,1.)*w.x*w3.y;return max(t.rgb/t.a,0.);}
void main(){vec2 p=v*b+kay,k=c/b;ivec2 m=ivec2(floor(p)),e=ivec2(b)-1;vec3 o=vec3(0.),o2=o,s=o,s1=o;float w=0.,w1=0.,z=1.;
  for(int j=0;j<5;j++){ivec2 i=clamp(m+(j==0?ivec2(0):j==1?ivec2(1,0):j==2?ivec2(-1,0):j==3?ivec2(0,1):ivec2(0,-1)),ivec2(0),e);vec3 r=yc(texelFetch(a,i,0).rgb);vec2 q=vec2(i)+.5-p;float n=dot(q,q),h=exp(-2.3*dot(q*k,q*k)),h1=exp(-2.3*n);s+=r*h;w+=h;s1+=r*h1;w1+=h1;o+=r;o2+=r*r;z=min(z,texelFetch(d,i,0).r);}
  s1/=w1;vec4 q=eski*vec4(v*2.-1.,z*2.-1.,1.);vec2 u=q.xy/q.w*.5+.5;
  if(taze>.5||u.x<0.||u.y<0.||u.x>1.||u.y>1.){gl_FragColor=vec4(geri(s1),1.);return;}
  float hiz=clamp(length((u-v)*c)*.5,0.,1.);o/=5.;vec3 sp=sqrt(max(o2/5.-o*o,0.))*mix(1.8,1.2,hiz)+.0004,h=yc(gecmis(u)),f=h-o,t=abs(f/sp);h=o+f/max(1.,max(t.x,max(t.y,t.z)));
  s=mix(s1,s/max(w,1e-4),clamp(w*4.,0.,1.));gl_FragColor=vec4(geri(mix(h,s,mix(.07,.13,hiz)*clamp(w,.12,1.))),1.);}`);
const pSon=islem({a:{value:null},b:{value:null},hl:{value:null},poz:{value:1},t:{value:0},oran:{value:1},ekr:{value:new T.Vector4(.5,.5,1,1)},gren:{value:TEL?.018:.024}},`uniform sampler2D a,b,hl;uniform vec4 ekr;uniform float poz,t,oran,gren;
vec3 aces(vec3 x){x=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*x,0.,1.);}
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec2 w=(v-ekr.xy)/ekr.z;vec3 c=texture2D(a,v).rgb;float dis=length(max(abs(w)-.5,0.));c+=(dis>0.?texture2D(hl,clamp(w+.5,0.,1.)).rgb*.5*exp(-dis*16.):texture2D(b,w+.5).rgb)*.06*ekr.w;vec2 d=(v-.5)*vec2(min(oran,1.25),1.);c*=1.-smoothstep(.25,1.1,dot(d,d)*2.)*.5;c=aces(c*poz*1.95);c=max(1.055*pow(c,vec3(.41666))-.055,0.);
  float g=h(gl_FragCoord.xy+fract(t)*vec2(311.,177.))-.5;c+=g*max(gren*(1.-.6*dot(c,vec3(.333)))*min(poz*3.,1.),.004);gl_FragColor=vec4(c,1.);}`);
const rt=(w,h,o={},S_=T.WebGLRenderTarget)=>{const{hafif,...b}=HDR,t=new S_(w,h,{...b,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false,...o});return t};
// r128 R11G11B10F hedefi kuramıyor; kurulan hedefin deposunu yarı boyutlu biçimle değiştir
function hafiflet(t){if(!HDR.hafif)return;const g=r.getContext();r.setRenderTarget(t);const a=r.properties.get(t.texture).__webglTexture,b=r.properties.get(t).__webglColorRenderbuffer;
  r.state.activeTexture(g.TEXTURE0);r.state.bindTexture(g.TEXTURE_2D,a);g.texImage2D(g.TEXTURE_2D,0,g.R11F_G11F_B10F,t.width,t.height,0,g.RGB,g.HALF_FLOAT,null);if(t.texture.generateMipmaps)g.generateMipmap(g.TEXTURE_2D);r.state.unbindTexture();
  if(b){g.bindRenderbuffer(g.RENDERBUFFER,b);g.renderbufferStorageMultisample(g.RENDERBUFFER,Math.min(t.samples,r.capabilities.maxSamples),g.R11F_G11F_B10F,t.width,t.height);g.bindRenderbuffer(g.RENDERBUFFER,null)}
  r.setRenderTarget(null)}
let ana=null,yans=null,gecmis=[],masaG=[],zincir=[],W=0,H=0,GW=0,GH=0,TW=0,TH=0,taze=1;
// d: ekran çözünürlüğü sınırı, o: sahnenin ona oranı, y: yansımanın oranı
const KAL=TEL?[{d:1.75,o:.75,y:.34},{d:1.5,o:.7,y:.3},{d:1.25,o:.66,y:.28},{d:1,o:.66,y:.25}]:[{d:1.5,o:1,y:.45},{d:1.5,o:.84,y:.4},{d:1.5,o:.72,y:.34},{d:1.25,o:.68,y:.3},{d:1.1,o:.68,y:.28},{d:1,o:.66,y:.26},{d:1,o:.55,y:.24}];let kal=0;
function boyut(zorla){
  const w=tuval.clientWidth,h=tuval.clientHeight;if(!w||!h||(!zorla&&w===TW&&h===TH))return;TW=w;TH=h;
  const d=Math.min(devicePixelRatio||1,KAL[kal].d);r.setPixelRatio(d);r.setSize(w,h,false);W=tuval.width;H=tuval.height;
  [ana,yans,...gecmis,...masaG,...zincir.flat()].forEach(q=>q?.dispose());ana?.depthTexture.dispose();
  GW=Math.round(W*KAL[kal].o);GH=Math.round(H*KAL[kal].o);ana=rt(GW,GH,{depthBuffer:true,minFilter:T.NearestFilter,magFilter:T.NearestFilter});ana.depthTexture=new T.DepthTexture(GW,GH,T.UnsignedIntType);gecmis=[rt(W,H),rt(W,H)];masaG=[rt(W,H),rt(W,H)];taze=tazeM=1;
  yans=rt(Math.max(64,W*KAL[kal].y|0),Math.max(64,H*KAL[kal].y|0),{depthBuffer:true,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});G.uYans.value=yans.texture;
  zincir=[];for(let i=0,a=W>>1,b=H>>1;i<(TEL?5:6)&&Math.min(a,b)>4;i++,a>>=1,b>>=1)zincir.push([rt(a,b),rt(a,b)]);
  [ana,yans,...zincir.flat()].forEach(hafiflet);
  C.aspect=w/h;{const zayif=kal>2||TEL;yakinS=zayif?1.8:3.2;uzakS=zayif?6:9;G.uTap.value=kal>1||TEL?1:2}pBirik.uniforms.c.value.set(W,H);bolum[0].m.visible=C.aspect>1.5; // dar pencerede bu panel menünün altına girer
  pSon.uniforms.oran.value=C.aspect;if(Math.abs(C.aspect-monOran)>.01)monitorKur(monOran=C.aspect);
}
// Kare süresini doğrudan ekran kartından okur; okunamazsa kaçan kareler sayılır
const zg=r.getContext(),zek=zg.getExtension('EXT_disjoint_timer_query_webgl2'),zbek=[],zolc=[];let zac=null,cikis_=0;
const sureBas=()=>{if(zek&&q<=MASA&&kare%3===0&&zbek.length<6){zac=zg.createQuery();zg.beginQuery(zek.TIME_ELAPSED_EXT,zac)}};
function sureBit(){if(zac){zg.endQuery(zek.TIME_ELAPSED_EXT);zbek.push(zac);zac=null}
  while(zbek.length&&zg.getQueryParameter(zbek[0],zg.QUERY_RESULT_AVAILABLE)){const s=zbek.shift();if(!zg.getParameter(zek.GPU_DISJOINT_EXT))zolc.push(zg.getQueryParameter(s,zg.QUERY_RESULT)/1e6);zg.deleteQuery(s)}
  if(zolc.length<12)return;const o=zolc.sort((a,b)=>a-b)[6];zolc.length=0;gpuMs=o;
  if(o>PER*.8&&kal<KAL.length-1){if(o<PER&&sessiz<.25)return; // sınırdaysa kaydırma bitsin, geçişin ortasında değişmesin
    kal++;iyi=0;boyut(1)}
  else if(kal>0&&cikis_<3&&o*Math.pow(KAL[kal-1].d*KAL[kal-1].o/KAL[kal].d/KAL[kal].o,2)<PER*.62){if(++iyi>5&&sessiz>.25){kal--;cikis_++;iyi=0;boyut(1)}}else iyi=0}
let gpuMs=0,iyi=0;
function gec(m,h){tam.material=m;r.setRenderTarget(h);r.render(tamS,tamC)}

/* ---------- Kamera yolu ---------- */
const kar=(a,b,t)=>a+(b-a)*t,metinUst=i=>sinir((ustler[i]||0)/(TH||innerHeight),.2,.8);
function durak(i){
  const dar=DAR.matches,fov=dar?68:C.aspect<1.3?62:56;if(i===0)return{x:0,z:0,d:0,k:0,fov:dar?74:60,e:0};
  const s=HY(i),x=-s*(dar?.62:.46),z=-i*ARA,yatay=Math.atan(Math.tan(fov*Math.PI/360)*C.aspect);
  const aci=Math.atan2(s*KOR-x,z-HZ(i)),kay=Math.atan((dar?.08:Math.min(.5,.3+C.aspect*.1))*Math.tan(yatay));
  return{x,z,d:-(aci-s*kay),k:dar?sinir(.5-metinUst(i)/2,.12,.33):0,fov,e:-.012};
}
const D0={x:0,y:GOZ,z:0,d:0,k:0,fov:60,e:0};
function kamera(p,q){
  const i=Math.min(SON-1,Math.floor(p)),f=p-i,e=i<SON-1?yumusak(.36,1,f):0,a=durak(i),b=durak(Math.min(SON-1,i+1)),t=.03*Math.min(1,f/.36)*(1-e)+e;
  for(const k of['x','d','k','fov','e'])D0[k]=kar(a[k],b[k],e);D0.z=-(i+t)*ARA;D0.y=GOZ;
  if(q>0){const g=yumusak(0,MASA,q);for(const k of['x','d','k','e'])D0[k]*=1-g;D0.fov=kar(D0.fov,DAR.matches?66:50,g);D0.y=kar(GOZ,1.42,g)} // koridorun ortasına hizalan
}
const halton=(i,b)=>{let f=1,r=0;while(i){f/=b;r+=f*(i%b);i=i/b|0}return r},KAYMA=Array.from({length:16},(_,i)=>[halton(i+1,2)-.5,halton(i+1,3)-.5]),VP=new T.Matrix4(),VPO=new T.Matrix4(),VPT=new T.Matrix4();let isikli=null;
const V=C.clone(),yon=new T.Vector3(),hedef=new T.Vector3(),kaydirM=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);

// Parçanın yakın ucuna uzaklığa göre ayrıntı düzeyi; yansımada kablo örülmez
let yakinS=3.2,uzakS=9;
function ayrinti(yansima){for(const g of tekrarlar)for(const{q,on,sev,ince}of g.userData.parca){const d=C.position.z-g.position.z-sev[0].yakin;on.visible=!yansima;q.visible=!(ince&&yansima);on.geometry=q.geometry=sev[d>uzakS?2:yansima||d>yakinS?1:0]}for(const m of derinler)m.visible=!yansima}

// Gölgeleyiciler ilk kareden önce topluca derlenir. r128 her programın bitmesini bekler; bunun yerine
// bağlama başlatılır, arka plandaki derlemeler bitince uniform listeleri okunur.
async function derle(){
  const g=r.getContext(),ek=g.getExtension('KHR_parallel_shader_compile'),ds=new T.Scene(),mal=new Map(),asil=g.getProgramParameter;
  for(const s of[S,MS])s.traverse(m=>{if(m.isMesh&&!mal.has(m.material))mal.set(m.material,m.geometry)});for(const m of[pAsagi,pYukari,pBirik,pSon])mal.set(m,tam.geometry);
  r.debug.checkShaderErrors=false;
  const kur=async()=>{for(const[m,geo]of mal){const k=new T.Mesh(geo,m);ds.add(k);r.compile(ds,C);ds.remove(k);await nefes()}};
  if(!ek)return kur();
  g.getProgramParameter=(p,ad)=>ad===g.ACTIVE_UNIFORMS||ad===g.ACTIVE_ATTRIBUTES?0:asil.call(g,p,ad);
  try{await kur()}finally{delete g.getProgramParameter}
  for(const p of r.info.programs){while(!g.getProgramParameter(p.program,ek.COMPLETION_STATUS_KHR))await new Promise(c=>setTimeout(c,8));
    const u=p.getUniforms(),y=new u.constructor(g,p.program);u.seq=y.seq;u.map=y.map;await nefes()}
  for(const m of mal.keys()){const o=r.properties.get(m),u=(o.currentProgram||o.program).getUniforms();o.uniformsList=u.constructor.seqWithValue(u.seq,o.uniforms)}
}

/* ---------- Döngü ---------- */
let kotu=0,p=0,q=0,fx=0,fxh=0,son=performance.now(),bas=0,top=0,say=0,kare=0,ekT=0,sessiz=0,durgun=0,dal=0,tazeM=1,monOran=0,ok=0,mk=0,yeni=null,acT=0;
const MASA=.12,VPM=new T.Matrix4(),VPMO=new T.Matrix4(); // MASA: q bunu geçince görüntü monitöre taşınır
const fonR=new T.Color(),karis=new T.Color(),beyazR=new T.Color(1,1,1);
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!SAKIN){fxh=e.clientX/innerWidth-.5;sessiz=0}},{passive:true});
addEventListener('scroll',()=>sessiz=0,{passive:true});
function cizim(t){
  requestAnimationFrame(cizim);
  if(document.hidden)return;
  const ham=(t-son)/1000;sessiz+=ham;
  if(sessiz>2&&ham<.03&&TEL){sessiz-=ham;return} // telefonda durgunken 30 kare
  son=t;const dt=Math.min(.05,ham);
  const k=konum(),i0=k.p,yk=1-Math.exp(-dt*6.5);
  // Hareket azaltılmışsa ya da iletişimden uzağa dönülüyorsa koridordan uçulmaz: görüntü kararır, kamera yeni yerde açılır
  if((SAKIN||q>.02)&&!dal&&Math.abs(i0-p)>1.6)dal=t;
  if(dal>0&&t-dal>170){p=i0;q=0;taze=1;dal=-t}
  if(dal<0&&t+dal>260)dal=0;
  const kisik=dal>0?1-(t-dal)/170:dal?(t+dal)/260:1;
  // Geri çekilme ancak kamera son bölüme varınca başlar; dönüşte önce odaya girilir, sonra ilerlenir
  const tq=p>SON-1.12?k.q:0;
  if(dal<=0){p+=((q>0&&i0<SON-1?SON-1:i0)-p)*yk;const dq=(tq-q)*yk;q=tq>q?q+Math.min(dq,dt/2.1):Math.max(tq,q+dq-dt*.5)}
  if(Math.abs(tq-q)<.0005)q=tq;
  fx+=((p>.6||girisAni&&t-girisAni>1900?fxh:0)-fx)*(1-Math.exp(-dt*3));
  // Terminalin içindeyken oda durur: son kare ekranda kalır, ekran kartı dinlenir
  if(q<1||dal)durgun=0;else if(tuval.clientWidth!==TW||tuval.clientHeight!==TH)durgun=0;else if(++durgun>24)return;
  // ekranın hızına yetişemeyen kareleri say; üst üste iki pencere kötüyse kademeyi düşür
  if(!zek&&ham<.12&&!(sessiz>2&&TEL)&&t-bas>400){if(ham*1000>Math.max(PER*1.5,8))top++;if(++say>=36){kotu=top>say*.09?kotu+1:0;top=say=0;if(kotu>1&&kal<KAL.length-1){kal++;kotu=0;boyut(1)}}}
  boyut();kamera(p,q);
  // Açılışta kamera biraz geriden gelir; lambalar dalganın hemen önünde yanar
  const sn=girisAni?(t-girisAni)/1000:0,gz=p>.6?0:girisZ(sn);D0.z+=gz;
  C.fov=D0.fov;C.position.set(D0.x+fx*.09*(1-q),D0.y+(SAKIN?0:Math.sin(t*.0007)*.004),D0.z);C.rotation.set(D0.e,D0.d-fx*.03*(1-q),0,'YXZ');
  if(D0.k>.001)C.setViewOffset(TW,TH,0,D0.k*TH,TW,TH);else C.clearViewOffset();C.updateProjectionMatrix();C.updateMatrixWorld();
  const masada=q>MASA,g1=yumusak(MASA,.5,q)*(1-yumusak(.81,1,q)),olcek=masada?kar(1,.6,g1):1,bx=GW*olcek|0,by=GH*olcek|0;
  if(masada)masaKamera(g1,fx);else masaYeri.f=1,masaYeri.x=masaYeri.y=0;yer=masaYeri;odaQ=q;odaK=sinir(kisik);terminal(k);
  const k0=Math.max(gz>0?-1:0,Math.min(SON-1>>1,Math.floor(-C.position.z/TUR)));
  tekrarlar.forEach((g,n)=>{g.position.z=-TUR*(k0+n);g.visible=g.position.z>DIP+.1});ayrinti(false);
  // ışıklar: açılışta yakından uzağa yanar, kapanışta uzaktan yakına söner
  G.uT.value=SAKIN?3:t/1000%4000;G.uAc.value=p>.6?60:girisAni?Math.max(0,(dalga(sn)-gz)/2.4+1)+Math.max(0,sn-1.4)*12:0;G.uKapa.value=masada?kar(30.4,23.2,sinir((q-.27)/.33)):99;G.uKapaH.value=masada?kar(35,23.6,sinir((q-.42)/.28)):99;
  // bölüm rengi: yeni renk koridorun dibinden kameraya doğru ilerler
  {const i=Math.min(SON-1,Math.floor(p)),g=yumusak(.1,.84,p-i);G.uR0.value.copy(isikR[i]);G.uR1.value.copy(isikR[Math.min(SON-1,i+1)]);G.uRz.value=C.position.z+4*g-44*Math.pow(1-g,1.7)}
  const poz=sinir(kisik);
  const yi=sinir(Math.round(p),1,SON-1),uz=Math.abs(-C.position.z/ARA-yi),vg=masada?1-yumusak(.42,.62,q):(1-yumusak(.32,.62,uz));
  G.uVK.value.set(HY(yi)*(KOR-.006),0,vg>.002&&p>.3?HZ(yi):99);G.uVR.value.copy(renkler[yi]).convertSRGBToLinear().lerp(beyazR,.12).multiplyScalar(vg*3.2);
  bolum.forEach((b,n)=>{const ac=masada&&n>=SON-1?vg:1;b.lm.color.copy(renkler[n]).convertSRGBToLinear().multiplyScalar(2.3*ac);b.m.material.emissiveIntensity=ac});
  if(t-ekT>125){ekT=t;const e=p<.5?0:yi;if((uz<.75||!e)&&EKRAN[e].canli&&!SAKIN&&!masada&&(!TEL||sessiz>.2))ekranCiz(e,t/1000)}
  {const o=masada?0:Math.min(1,G.uAc.value/12);r.setClearColor(fonR.setRGB(.010*o+G.uR0.value.x*.034*o,.013*o+G.uR0.value.y*.034*o,.018*o+G.uR0.value.z*.034*o),1)}
  sureBas();
  // yansıma kamerası: zeminin altındaki eş
  // masadayken oda kamerası durur, yalnız ışıklar söner: oda iki karede bir, yansıması ve parlaması dört karede bir çizilir
  if((masada?(kare&3)===1:!(kare&1)||taze)){V.copy(C,false);C.getWorldDirection(yon);V.position.set(C.position.x,-C.position.y,C.position.z);hedef.set(yon.x,-yon.y,yon.z).add(V.position);V.up.set(0,1,0).applyQuaternion(C.quaternion);V.up.y*=-1;V.lookAt(hedef);V.projectionMatrix.copy(C.projectionMatrix);V.projectionMatrixInverse.copy(C.projectionMatrixInverse);V.updateMatrixWorld();V.matrixWorldInverse.copy(V.matrixWorld).invert();
    G.uYansM.value.copy(kaydirM).multiply(V.projectionMatrix).multiply(V.matrixWorldInverse);
    zemin.visible=false;ayrinti(true);r.setRenderTarget(yans);r.render(S,V);zemin.visible=true;ayrinti(false)}
  const w=pBirik.uniforms,birik=(kay,vp,vpo,g,h,x,y,t_)=>{w.a.value=ana.texture;w.d.value=ana.depthTexture;w.g.value=g.texture;w.b.value.set(x,y);w.kay.value.set(...kay);w.eski.value.copy(vpo).multiply(VPT.copy(vp).invert());w.taze.value=t_;gec(pBirik,h);vpo.copy(vp)};
  // alt piksel kaydırma: izdüşüm her kare bir pikselden az kayar, birleştirme bunu geri alır
  const kaydirt=(c,k_,x,y)=>{const e=c.projectionMatrix.elements;e[8]-=2*k_[0]/x;e[9]-=2*k_[1]/y};
  if(!masada||!(kare&1)||taze){const kay=KAYMA[ok%KAYMA.length];VP.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse);kaydirt(C,kay,bx,by);G.uKare.value=ok&31;ana.viewport.set(0,0,bx,by);
    r.setRenderTarget(ana);r.render(S,C);const h=gecmis[ok&1];birik(kay,VP,VPO,gecmis[1-(ok&1)],h,bx,by,taze);yeni=h;ok++}
  if((masada?(kare&3)===3:kare&1)||taze){let a=yeni;zincir.forEach(([x],n)=>{pAsagi.uniforms.a.value=a.texture;pAsagi.uniforms.p.value.set(1/a.width,1/a.height);pAsagi.uniforms.ilk.value=n?0:1;gec(pAsagi,x);a=x});
  for(let n=zincir.length-2;n>=0;n--){pYukari.uniforms.a.value=a.texture;pYukari.uniforms.b.value=zincir[n][0].texture;pYukari.uniforms.p.value.set(1/a.width,1/a.height);gec(pYukari,zincir[n][1]);a=zincir[n][1]}isikli=a.texture}
  const u=pSon.uniforms;u.a.value=yeni.texture;u.ekr.value.set(.5,.5,1,1);
  if(masada){const kay=KAYMA[mk%KAYMA.length],sonuk=yumusak(.27,.66,q),tr=yumusak(.77,.85,q);
    MU.oda.value=yeni.texture;MU.k1.value=zincir[1][0].texture;MU.k2.value=zincir[3][0].texture;MU.k3.value=zincir[zincir.length-1][0].texture;MU.term.value=tr;MU.isik.value.copy(isikR[SON-1]).lerp(isikR[SON],tr).multiplyScalar(kar(1,.34,sonuk)+.3*tr);
    VPM.multiplyMatrices(MC.projectionMatrix,MC.matrixWorldInverse);kaydirt(MC,kay,GW,GH);ana.viewport.set(0,0,GW,GH);r.setClearColor(0,1);r.setRenderTarget(ana);r.render(MS,MC);
    // ilk kare odanın kendi görüntüsünden devralır; geçiş anında sıçrama olmaz
    const h=masaG[mk&1];if(tazeM)VPMO.copy(VPM);birik(kay,VPM,VPMO,tazeM?yeni:masaG[1-(mk&1)],h,GW,GH,0);tazeM=0;mk++;u.a.value=h.texture;u.ekr.value.set(masaYeri.u,masaYeri.v,masaYeri.f,1-tr)}else tazeM=1;
  taze=0;kare++;u.b.value=isikli;u.hl.value=zincir[Math.min(3,zincir.length-2)][1].texture;u.poz.value=poz;u.t.value=SAKIN?0:t/1000;gec(pSon,null);if(zek)sureBit();
  renkYaz(0);
  if(!bas)bas=t;if(kare===14){tuval.classList.add('hazir');adim(3)}
}
// Bölüm rengini kullanan öğeler: menü ve ekrandaki bölümün akış listesi. Köke yazılsa her karede bütün sayfanın stili yeniden hesaplanırdı
const RENKLI=[...document.querySelectorAll('nav,.akis')].map(o=>({o,i:[...secs].findIndex(s=>s.contains(o)),s:''}));
function renkYaz(son_){const i=Math.min(SON-1,Math.floor(p)),f=p-i;karis.copy(renkler[i]).lerp(renkler[i+1],i===SON-1?(son_?1:yumusak(.2,.8,q)):yumusak(.3,.9,f));const s='#'+karis.getHexString();for(const e of RENKLI)if(e.s!==s&&(e.i<0||Math.abs(e.i-p)<1)){e.s=s;e.o.style.setProperty('--c',s)}}
for(let i=0;i<=SON;i++){ekranCiz(i,3);await nefes()}
adim(2,.82);boyut(1);kamera(0,0);
await derle();
{const k=konum();p=k.p;q=k.q}
adim(2,.94);olcer.sort((a,b)=>a-b);PER=sinir(olcer[olcer.length>>3]||16.7,4,34);son=performance.now();requestAnimationFrame(cizim);
oda={dil(){for(let i=0;i<=SON;i++)ekranCiz(i,performance.now()/1000)}};if(en)oda.dil();
}
odayiKur().catch(e=>{console.error(e)}).finally(()=>{if(!oda)adim(4)});
