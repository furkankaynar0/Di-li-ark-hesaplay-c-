// Arayüz: tür seçimi, alanlar, çizim, 3B görünüm ve dosya kaydetme
{
const {PI,sin,cos,max,min,hypot,abs}=Math,$=i=>document.getElementById(i),{L,vals,num,fm}=TYPES;
const sub=s=>String(s).replace(/_([a-z])/g,'<sub>$1</sub>');
const ALLM=[.3,.4,.5,.6,.7,.8,.9,1,1.125,1.25,1.375,1.5,1.75,2,2.25,2.5,2.75,3,3.5,4,4.5,5,5.5,6,7,8,9,10,11,12,14,16,18,20,22,25];
let S={k:'duz',v:{},p:0,fd:'66',fz:'20',fb:'0'},view=2,last=null,bad=false,fnd=0;
const clean=o=>o&&typeof o=='object'&&L.some(t=>t.k==o.k)&&o.v&&typeof o.v=='object'?{...S,...o}:null;
try{S=clean(JSON.parse(localStorage.getItem('dislicark')))||S}catch{}
const cur=()=>L.find(t=>t.k==S.k),raw=(t,f)=>{const v=S.v[t.k]?.[f.i];return typeof v=='string'&&(!f.o||f.o.some(o=>o[0]==v))?v:f.d};
const ICON={duz:{z1:'12',z2:'16'},helis:{z1:'14'},cavus:{z1:'14'},ic:{z1:'12',z2:'34'},kremayer:{z1:'14',z2:'9'},konik:{},spiral:{z2:'30'},sonsuz:{z2:'20'},zincir:{z1:'11',z2:'16',C:'130',d1:'8'},triger:{z1:'12',z2:'20',C:'45',d1:'5',d2:'8'},planet:{z1:'12',z2:'12',d1:'6',d2:'6'}};
$('pick').innerHTML=L.map(t=>{const v=vals(t,f=>ICON[t.k][f.i]??f.d),g=t.g(v,t.c(v)),[a,b,c,d]=g.w,p=(c-a)*.02;return`<button data-k="${t.k}"><svg viewBox="${a-p} ${-d-p} ${c-a+2*p} ${d-b+2*p}" aria-hidden="true">${g.e}</svg>${t.n}</button>`}).join('');
const field=(t,f)=>{const dp=f.i=='m'&&raw(t,{i:'u',d:'m'})=='dp',u=dp?'1/inç':f.u;return`<label><span>${dp?'Diametral pitch DP':sub(f.t)}${u?` <small>${u}</small>`:''}</span>${f.o?`<select id="x-${f.i}">${f.o.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')}</select>`:`<input id="x-${f.i}" inputmode="${/^x/.test(f.i)?'text':'decimal'}" autocomplete="off">`}</label>`};
function fields(){const t=cur(),A=t.f.filter(f=>f.a);$('f').innerHTML=t.f.filter(f=>!f.a).map(f=>field(t,f)).join('');$('fa').innerHTML=A.map(f=>field(t,f)).join('');$('adv').hidden=!A.length;for(const f of t.f)$('x-'+f.i).value=raw(t,f);
 $('name').textContent=t.n;$('std').textContent='Standart: '+t.s;$('find').hidden=!['duz','helis'].includes(t.k);document.querySelectorAll('[data-k]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==S.k));for(const i of['fd','fz','fb'])$(i).value=S[i]}
const PN={'Ic disli':'İç dişli','Gunes':'Güneş','Cember':'Çember','Cark':'Çark','Sonsuz vida':'Vida'};
const label=n=>PN[n]||n.replace('Disli','Dişli').replace('Zincir dislisi','Dişli').replace('Triger kasnagi','Kasnak');
function draw(){if(!last||view!=2)return;const s=$('draw'),W=s.clientWidth,H=s.clientHeight;if(!W)return;const{e,w,d}=last.g,pad=36,k=min((W-6)/(w[2]-w[0]),(H-2*pad)/(w[3]-w[1])),X=(W-(w[2]-w[0])*k)/2-w[0]*k,Y=(H-(w[3]-w[1])*k)/2+w[3]*k,T0=Y-w[3]*k,B0=Y-w[1]*k;
 s.innerHTML=`<g transform="translate(${X} ${Y}) scale(${k})">${e}</g>`+d.map(([a,b,q,t,no])=>{const x1=X+a*k,x2=X+b*k,y=q=='t'?T0-10:B0+24,m=max(t.length*4,min(W-t.length*4,(x1+x2)/2));return(no?'':`<path fill="none" stroke="#fff" d="M${x1} ${y}H${x2}M${x1+7} ${y-3}L${x1} ${y}l7 3M${x2-7} ${y-3}L${x2} ${y}l-7 3M${x1} ${y-5}v10M${x2} ${y-5}v10"/>`)+`<text x="${m}" y="${y-6}" text-anchor="middle" fill="#fff" font-size="15" font-weight="500" stroke="var(--blue)" stroke-width="4" paint-order="stroke">${t}</text>`}).join('')}
const which=()=>S.p>=last.q.P.length?'asm':S.p;
function parts(){const n=last.q.P;if(S.p>n.length)S.p=0;$('part').innerHTML=[...n.map(p=>label(p.n)),n.length>2?'Tüm set':'İkisi birden'].map((n,i)=>`<button data-p="${i}" aria-pressed="${i==S.p}">${n}</button>`).join('')}
function state(){const a=which()=='asm';$('step').disabled=bad;$('dxf').disabled=bad||a}
function show2(){const{c}=last;$('big').innerHTML=c.big.map(b=>`<div><b>${b[0]}</b><span>${sub(b[1])}</span></div>`).join('');$('th').innerHTML='<tr>'+c.h.map((h,i)=>`<th>${i?h:'Ölçü, mm'}</th>`).join('')+'</tr>';$('tb').innerHTML=c.rows.map(r=>'<tr>'+r.map((x,i)=>`<td>${i?x:sub(x)}</td>`).join('')+'</tr>').join('');parts();view==3?later():draw()}
function render(){const t=cur(),v=vals(t,f=>raw(t,f)),e=t.ok(v);let c=null,er=e?[e]:[];if(!e){c=t.c(v);er=c.er}bad=er.length>0;
 if(!last){const d=bad?vals(t,f=>f.d):v,q=bad?t.c(d):c;last={t,v:d,c:q,g:t.g(d,q),q:t.p(d,q)};if(bad)show2()}
 $('warn').innerHTML=er.map(x=>`<li class="e">${sub(x)}</li>`).join('')+(c&&!bad?c.w.map(x=>`<li>${sub(x)}</li>`).join(''):'');
 if(!bad){last={t,v,c,g:t.g(v,c),q:t.p(v,c)};show2()}
 state();$('note').innerHTML=bad?'Çizim son geçerli ölçüleri gösteriyor. '+sub(er[0]):which()=='asm'?'STEP dosyası parçaları takılı konumda içerir. DXF için tek parça seç.':'DXF içeriği: '+(t.k=='sonsuz'?S.p?'alın kesiti':'eksenel kesit':t.dn)+'.';find()}
function find(){const D=num(S.fd),z=num(S.fz),q=num(S.fb);fnd=0;if(D>0&&Number.isInteger(z)&&z>=5&&q>=0&&q<=45){const v=D/(z/cos(q*PI/180)+2);fnd=ALLM.reduce((a,b)=>abs(b-v)<abs(a-v)?b:a);const df=abs(fnd/v-1);$('found').textContent=`Hesap: m = ${fm(v,3)}. En yakın standart modül ${String(fnd).replace('.',',')}`+(df>.03?', ama fark %'+fm(df*100,1)+'. Ölçümü kontrol et; dişli kaydırmalı, helis açısı farklı veya inç (DP) olabilir.':'.')}else $('found').textContent='Dış çapı, diş sayısını ve helis açısını (0–45°) gir.';$('use').disabled=!fnd}
const save=()=>{try{localStorage.setItem('dislicark',JSON.stringify(S))}catch{}};
for(const b of['f','fa'])$(b).addEventListener('input',e=>{const i=e.target.id.slice(2);(S.v[S.k]??={})[i]=e.target.value;save();if(i=='u'){fields();$('x-u').focus()}render()});
for(const i of['fd','fz','fb'])$(i).oninput=e=>{S[i]=e.target.value;save();find()};
$('use').onclick=()=>{const v=S.v[S.k]??={};v.u='m';v.m=String(fnd).replace('.',',');save();fields();render();$('note').textContent=`Modül ${v.m} seçildi.`};
$('pick').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;S.k=b.dataset.k;S.p=0;last=null;save();fields();render();document.querySelector('.stage').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
// foto.js sonucu: türü seçer, bulunan ölçüleri yazar, kalan alanlar varsayılan olur
window.aktar=(k,v)=>{S.k=k;S.p=0;S.v[k]={...v};last=null;setv(2);save();fields();render();document.querySelector('.stage').scrollIntoView();$('note').textContent=bad?'Aktarıldı, ama bir ölçü uymuyor: '+$('warn').textContent:'Fotoğraftaki dişli 1 olarak aktarıldı. Dişli 2 ve genişlik örnek değerdir.'};
$('part').onclick=e=>{const p=e.target.dataset.p;if(p===undefined)return;S.p=+p;save();render()};
// ---- 3B ----
let T=null,loading=null,timer=0;
const lib=()=>loading??=new Promise((ok,no)=>{const s=document.createElement('script');s.src='three.min.js';s.onload=ok;s.onerror=()=>{loading=null;no()};document.head.append(s)});
const later=()=>{clearTimeout(timer);timer=setTimeout(solid,120)};
function solid(){if(!T||!last||view!=3)return;for(const o of[...T.w.children]){T.w.remove(o);o.geometry.dispose()}
 const w=which(),I=w=='asm'?(last.q.asm||last.q.P.map((_,i)=>[i,last.q.T[i]])):[[w,Gear.I4]],box=new THREE.Box3,tri=(o,h)=>THREE.ShapeUtils.triangulateShape(o.map(p=>new THREE.Vector2(p[0],p[1])),h.map(q=>q.map(p=>new THREE.Vector2(p[0],p[1])))),C={};
 for(const[i,M]of I){if(!C[i]){const s=new Gear.Mesh(tri);last.q.P[i].build(s);const g=C[i]=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(s.pos,3));g.computeVertexNormals()}const o=new THREE.Mesh(C[i],T.mat[i%2]);o.matrixAutoUpdate=false;o.matrix.set(...M,0,0,0,1);o.updateMatrixWorld(true);T.w.add(o);C[i].computeBoundingBox();box.union(C[i].boundingBox.clone().applyMatrix4(o.matrix))}
 const c=box.getCenter(new THREE.Vector3);for(const o of T.w.children)o.matrix.premultiply(new THREE.Matrix4().makeTranslation(-c.x,-c.y,-c.z));T.R=box.getSize(new THREE.Vector3).length()/2;show()}
function show(){if(!T)return;const e=$('three'),W=e.clientWidth,H=e.clientHeight;if(!W)return;T.rn.setSize(W,H);T.c.aspect=W/H;const v=T.R/sin(PI/12)/min(1,W/H)*T.zoom;T.c.position.set(0,0,v);T.c.near=max(v-3*T.R,v/100);T.c.far=v+3*T.R;T.c.updateProjectionMatrix();T.w.rotation.set(T.rx,T.ry,0);T.rn.render(T.s,T.c)}
async function go3(){try{if(!T){$('note').textContent='3B görünüm yükleniyor…';await lib();const rn=new THREE.WebGLRenderer({antialias:true,alpha:true});rn.setPixelRatio(min(2,devicePixelRatio));const s=new THREE.Scene,w=new THREE.Group,mt=c=>new THREE.MeshStandardMaterial({color:c,metalness:.15,roughness:.5});s.add(w,new THREE.HemisphereLight(0xffffff,0x3a5aa8,.75));const l=new THREE.DirectionalLight(0xffffff,.7);l.position.set(-1,2,3);s.add(l);$('three').append(rn.domElement);T={rn,s,w,c:new THREE.PerspectiveCamera(30,1,1,10),mat:[mt(0xe4eaf5),mt(0x9db8ee)],rx:-.75,ry:.45,zoom:1}}if(view==3){render();solid()}}catch(e){console.error(e);setv(2);$('note').textContent='3B görünüm bu cihazda açılamadı. Çizim ve kaydetme çalışmaya devam eder.'}}
function setv(v){view=v;$('v2').setAttribute('aria-pressed',v==2);$('v3').setAttribute('aria-pressed',v==3);$('draw').toggleAttribute('hidden',v!=2);$('three').hidden=v!=3;return v==3?go3():render()}
$('v2').onclick=()=>setv(2);$('v3').onclick=()=>setv(3);
const pt=new Map;$('three').onpointerdown=e=>{pt.set(e.pointerId,[e.clientX,e.clientY]);$('three').setPointerCapture(e.pointerId)};
$('three').onpointermove=e=>{const a=pt.get(e.pointerId);if(!a||!T)return;const d=()=>{const[p,q]=[...pt.values()];return hypot(p[0]-q[0],p[1]-q[1])};if(pt.size==2){const o=d();pt.set(e.pointerId,[e.clientX,e.clientY]);T.zoom=max(.25,min(3,T.zoom*o/max(1,d())))}else{T.ry+=(e.clientX-a[0])*.01;T.rx+=(e.clientY-a[1])*.01;pt.set(e.pointerId,[e.clientX,e.clientY])}show()};
$('three').onpointerup=$('three').onpointercancel=e=>pt.delete(e.pointerId);$('three').addEventListener('wheel',e=>{if(!T)return;e.preventDefault();T.zoom=max(.25,min(3,T.zoom*(e.deltaY>0?1.1:.9)));show()},{passive:false});
// ---- kaydetme: Android uygulaması, Windows programı, claude.ai sayfası veya tarayıcı ----
const inC=!!window.claude?.use,dl=inC?window.claude.use('downloads').catch(()=>null):null;
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'_');
function build(kind){const{q,v,t}=last,w=which(),p=q.P[w],name=[t.k,v.m?'m'+(+v.m.toFixed(4)):slug(v.t),p?'z'+p.z:'z'+q.P.map(p=>p.z).join('-'),v.be?'b'+v.be:'',p?slug(p.n):'set'].filter(Boolean).join('_').replace(/\./g,'p');return{name,text:kind=='step'?TYPES.step(q,w,name):TYPES.dxf(q,w)}}
async function out(kind){if(bad||kind=='dxf'&&which()=='asm')return;const n=$('note');n.textContent='Dosya hazırlanıyor…';await new Promise(r=>setTimeout(r,20));
 try{const{name,text}=build(kind),file=name+'.'+kind;
  if(window.AndroidKayit){const r=window.AndroidKayit.kaydet(file,text);n.textContent=r=='ok'?`${file}, İndirilenler klasörüne kaydedildi.`:r=='sec'?'Kaydedilecek yeri seç.':'Dosya kaydedilemedi: '+r;if(r=='ok'){const b=document.createElement('button');b.textContent='Paylaş';b.style.marginLeft='10px';b.onclick=()=>window.AndroidKayit.paylas();n.append(b)}}
  else if(window.masaustu){const r=await window.masaustu.kaydet(file,text);n.textContent=r?`Kaydedildi: ${r}`:'Kaydetme iptal edildi.'}
  else if(inC){const d=await dl;if(!d)throw{code:'unavailable'};const z=kind=='dxf';await d.save(z?{filename:name+'_dxf.zip',data:Gear.zip(file,text)}:{filename:file,data:text});n.textContent=z?`${file}, ${name}_dxf.zip içinde kaydedildi.`:`${file} kaydedildi.`}
  else{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text]));a.download=file;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3e4);n.textContent=`${file} indirildi.`}
 }catch(e){n.textContent=e?.code=='declined'?'Kaydetme iptal edildi.':e?.code=='rate_limited'?'Açık bir kaydetme penceresi var. Biraz sonra tekrar dene.':e?.code?'Bu görünümde dosya kaydedilemiyor.':'Dosya kaydedilemedi: '+(e?.message||e)}}
$('step').onclick=()=>out('step');$('dxf').onclick=()=>out('dxf');
// Derleme sonrası deneme: her türün STEP ve DXF çıktısını üretir
window.deneme=()=>L.map(t=>{const v=vals(t,f=>f.d),e=t.ok(v);if(e)throw Error(t.k+': '+e);const c=t.c(v);if(c.er.length)throw Error(t.k+': '+c.er[0]);const q=t.p(v,c),s=[...q.P.keys(),'asm'].map(i=>TYPES.step(q,i,'deneme')),d=q.P.map((_,i)=>TYPES.dxf(q,i));if(!s.every(x=>x.includes('CLOSED_SHELL')&&!/NaN|undefined|Infinity/.test(x))||!d.every(x=>x.includes('EOF')&&!/NaN|undefined|Infinity/.test(x)))throw Error(t.k+': bozuk çıktı');return t.k+' '+s.length+' STEP, '+d.length+' DXF'});
const ro=new ResizeObserver(()=>view==3?show():draw());ro.observe(document.querySelector('.stage'));
const start=d=>{S=clean(d?.S)||S;fields();render()};
window.claude?.hot?.snapshot?.(()=>({S}));start();window.claude?.hot?.ready?.(d=>d&&start(d));
}
