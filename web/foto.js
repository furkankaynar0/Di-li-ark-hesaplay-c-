// Fotoğraf veya video karesinden dişli tanıma. Her şey cihazda hesaplanır, görüntü hiçbir yere gönderilmez.
globalThis.FOTO=(()=>{
const {PI,sin,cos,sqrt,max,min,abs,hypot,round,floor,atan2}=Math;
const med=a=>{const b=[...a].sort((x,y)=>x-y);return b[b.length>>1]};
// Arka plan: kenar piksellerinden renk düzlemi. Sonuç: her pikselin arka plandan farkı (0-255)
function kanallar(px,w,h){
 const pts=[],s=max(1,floor((w+h)/300)),e=max(2,round(min(w,h)*.015));
 for(let x=0;x<w;x+=s)for(const y of[e,h-1-e])pts.push([x,y]);for(let y=0;y<h;y+=s)for(const x of[e,w-1-e])pts.push([x,y]);
 const at=(x,y,c)=>px[(y*w+x)*4+c],m=[0,1,2].map(c=>med(pts.map(p=>at(p[0],p[1],c))));
 let use=pts,K=m.map(v=>[v,0,0]);const res=p=>hypot(...K.map((k,c)=>at(p[0],p[1],c)-k[0]-k[1]*(p[0]/w-.5)-k[2]*(p[1]/h-.5)));
 for(let it=0;it<4;it++){const r=pts.map(res),q=max(10,med(r)*2.5);use=pts.filter((_,i)=>r[i]<=q);if(use.length<20)break;
  let n=0,X=0,Y=0,XX=0,YY=0,XY=0;for(const p of use){const x=p[0]/w-.5,y=p[1]/h-.5;n++;X+=x;Y+=y;XX+=x*x;YY+=y*y;XY+=x*y}
  K=K.map((_,c)=>{let V=0,XV=0,YV=0;for(const p of use){const v=at(p[0],p[1],c);V+=v;XV+=v*(p[0]/w-.5);YV+=v*(p[1]/h-.5)}
   const a=XX-X*X/n,b=XY-X*Y/n,d=YY-Y*Y/n,g=XV-X*V/n,f=YV-Y*V/n,D=a*d-b*b;if(abs(D)<1e-6)return[V/n,0,0];const kx=(g*d-f*b)/D,ky=(a*f-b*g)/D;return[(V-kx*X-ky*Y)/n,kx,ky]})}
 const N=w*h,d=new Float32Array(N),g=new Float32Array(N),l=new Float32Array(N);
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){let q=0,pb=0,bb=0,pp=0;for(let c=0;c<3;c++){const k=K[c],b=max(1,k[0]+k[1]*(x/w-.5)+k[2]*(y/h-.5)),v=px[i*4+c];q+=(v-b)**2;pb+=v*b;bb+=b*b;pp+=v*v}
  const s=max(.2,min(1,pb/bb));d[i]=min(255,sqrt(q));g[i]=min(255,2.5*sqrt(max(0,pp-2*s*pb+s*s*bb)));l[i]=.3*px[i*4]+.59*px[i*4+1]+.11*px[i*4+2]}
 const yum=d=>{const o=new Float32Array(N);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;o[i]=x&&y&&x<w-1&&y<h-1?(4*d[i]+2*(d[i-1]+d[i+1]+d[i-w]+d[i+w])+d[i-w-1]+d[i-w+1]+d[i+w-1]+d[i+w+1])/16:d[i]}return o};
 // fark: zeminden uzaklık, golge: gölgeden etkilenmeyen renk farkı, isik: parlaklık
 return{fark:yum(d),golge:yum(g),isik:yum(l)}}
function otsu(d){const H=new Float64Array(256);for(const v of d)H[v|0]++;let N=d.length,S=0;for(let i=0;i<256;i++)S+=i*H[i];let n=0,s=0,b=0,t=20;for(let i=0;i<256;i++){n+=H[i];s+=i*H[i];if(!n||n==N)continue;const v=n*(N-n)*((s/n)-(S-s)/(N-n))**2;if(v>b){b=v;t=i}}return max(12,t)}
// Bağlı bölge doldurma; val değerli pikselleri lab ile işaretler
function flood(M,L,w,h,st,val,lab,Q){let a=0,b=0;Q[b++]=st;L[st]=lab;while(a<b){const i=Q[a++],x=i%w;if(x>0&&M[i-1]==val&&!L[i-1]){L[i-1]=lab;Q[b++]=i-1}if(x<w-1&&M[i+1]==val&&!L[i+1]){L[i+1]=lab;Q[b++]=i+1}if(i>=w&&M[i-w]==val&&!L[i-w]){L[i-w]=lab;Q[b++]=i-w}if(i<w*(h-1)&&M[i+w]==val&&!L[i+w]){L[i+w]=lab;Q[b++]=i+w}}return b}
// Bir kanal ve eşikle ayrılan parçanın diş çizgisini ölçer. yon 1: eşikten büyük, -1: küçük. nokta: [x,y] seçilen parça
function olc(D,w,h,t,yon,nokta,K=2880){
 const N=w*h,M=new Uint8Array(N),L=new Int32Array(N),Q=new Int32Array(N);for(let i=0;i<N;i++)M[i]=(D[i]-t)*yon>0?1:0;
 let lab=0,best=null;for(let i=0;i<N;i++)if(M[i]&&!L[i]){const n=flood(M,L,w,h,i,1,++lab,Q);if(n<N*.01)continue;let X=0,Y=0,hit=0,ed=0;for(let k=0;k<n;k++){const x=Q[k]%w,y=Q[k]/w|0;X+=x;Y+=y;if(x<2||y<2||x>w-3||y>h-3)ed++;if(nokta&&hypot(x-nokta[0],y-nokta[1])<4)hit=1}if(ed>(w+h)*.35)continue;
  const sc=n*(1.3-hypot(X/n/w-.5,Y/n/h-.5))*(hit?1e6:1);if(!best||sc>best.sc)best={sc,lab}}
 const R={w,h};if(!best)return null;
 // delikleri doldur
 const F=new Uint8Array(N),O=new Int32Array(N);for(let i=0;i<N;i++)F[i]=L[i]==best.lab?1:0;for(let x=0;x<w;x++)for(const i of[x,N-w+x])if(!F[i]&&!O[i])flood(F,O,w,h,i,0,1,Q);for(let y=0;y<h;y++)for(const i of[y*w,y*w+w-1])if(!F[i]&&!O[i])flood(F,O,w,h,i,0,1,Q);
 let n=0,cx=0,cy=0,edge=0;for(let i=0;i<N;i++)if(!O[i]){const x=i%w,y=i/w|0;n++;cx+=x;cy+=y;if(x<2||y<2||x>w-3||y>h-3)edge++}cx/=n;cy/=n;
 if(edge>4)R.kesik=1;let a=0,b=0,d=0;for(let i=0;i<N;i++)if(!O[i]){const x=i%w-cx,y=(i/w|0)-cy;a+=x*x;b+=x*y;d+=y*y}a/=n;b/=n;d/=n;
 // eğik çekim: elips daireye çevrilir, büyük eksen gerçek çaptır
 const T=(a+d)/2,q=sqrt(((a-d)/2)**2+b*b),l1=sqrt(T+q),l2=sqrt(max(1e-9,T-q)),f=q<1e-9?0:atan2(2*b,a-d)/2,e=l2/l1,c=cos(f),s=sin(f),A=[c*c+e*s*s,c*s*(1-e),s*s+e*c*c];
 const P=(r,t)=>{const x=r*cos(t),y=r*sin(t);return[cx+A[0]*x+A[1]*y,cy+A[1]*x+A[2]*y]},inn=(r,t)=>{const p=P(r,t),x=round(p[0]),y=round(p[1]);return x>=0&&y>=0&&x<w&&y<h&&!O[y*w+x]};
 const r=new Float64Array(K),Rm=l1*2*1.5;let prof=()=>{for(let i=0;i<K;i++){const t=2*PI*i/K;let u=Rm;while(u>1&&!inn(u,t))u-=1;u+=1;while(u>1&&!inn(u,t))u-=.25;r[i]=u}};
 for(let k=0;k<4;k++){prof();let x=0,y=0;for(let i=0;i<K;i++){x+=r[i]*cos(2*PI*i/K);y+=r[i]*sin(2*PI*i/K)}x*=2/K;y*=2/K;cx+=A[0]*x+A[1]*y;cy+=A[1]*x+A[2]*y;if(hypot(x,y)<.05)break}prof();
 const mean=r.reduce((x,y)=>x+y)/K,am=new Float64Array(405),ph=new Float64Array(405);let tot=0;for(let k=1;k<405&&k<K/2;k++){let x=0,y=0;for(let i=0;i<K;i++){const g=2*PI*((i*k)%K)/K;x+=(r[i]-mean)*cos(g);y+=(r[i]-mean)*sin(g)}am[k]=hypot(x,y)*2/K;ph[k]=atan2(y,x);if(k>1)tot+=am[k]**2}
 let z=5;for(let k=5;k<=200;k++)if(am[k]>am[z])z=k;const E=(am[z]**2+am[2*z]**2+(3*z<405?am[3*z]**2:0))/max(1e-9,tot);
 // bağımsız sayım: orta seviyeyi yukarı geçişler (histerezisli)
 const sr=[...r].sort((x,y)=>x-y),hi=sr[K*.93|0],lo=sr[K*.05|0],u1=lo+(hi-lo)*.6,u0=lo+(hi-lo)*.4;let st=r[K-1]>(u1+u0)/2,say=0;for(let g=0;g<2;g++){say=0;for(let i=0;i<K;i++){if(!st&&r[i]>u1){st=true;say++}else if(st&&r[i]<u0)st=false}}
 const tip=[],dip=[],uc=[],t0=ph[z]/z;for(let i=0;i<z;i++){const g=t0+2*PI*i/z,S=(m,f)=>{const v=[];for(let k=-6;k<=6;k++)v.push(r[((round((m+k/6*f*PI/z)/2/PI*K)%K)+K)%K]);return v};tip.push(max(...S(g,.5)));dip.push(min(...S(g+PI/z,.5)));uc.push(g)}
 const ra=med(tip),rf=med(dip);
 // mil deliği: merkezi içeren arka plan bölgesi
 let rd=0;const ci=round(cy)*w+round(cx);if(ci>=0&&ci<N&&!F[ci]&&!O[ci]){const v=[];for(let i=0;i<360;i++){let u=0;while(u<ra&&(()=>{const p=P(u,i*PI/180),j=round(p[1])*w+round(p[0]);return!F[j]})())u+=.5;v.push(u)}const m=med(v);if(m>ra*.04&&v.filter(x=>abs(x-m)<.12*m).length>200)rd=m}
 // düzen: dişlerin yüksekliği birbirine ne kadar benziyor (0 en iyi)
 const y=tip.map((v,i)=>v-dip[i]),H=med(y),duzen=H>0?y.filter(v=>abs(v-H)>.3*H).length/z:1;
 const guven=am[z]<ra*.004||ra-rf<1.5||(ra-rf)>.55*ra||e<.6?0:say==z&&E>.7&&duzen<.1?2:say==z&&E>.45&&duzen<.2?1:0;
 return{...R,cx,cy,A,P,ra,rf,rd,z,say,E,e,uc,r,K,guven,duzen,puan:(say==z?1:.3)*E*(1-duzen)*(R.kesik?.6:1)*(e<.6?.3:1)*min(1,sqrt(n/N/.08)),ters:p=>{const x=p[0]-cx,y=p[1]-cy,D=A[0]*A[2]-A[1]*A[1];return[(A[2]*x-A[1]*y)/D,(A[0]*y-A[1]*x)/D]}}}
/** px: RGBA. Birçok kanal ve eşiği küçük resimde dener, en düzenli diş çizgisini tam boyda ölçer. o.V: önceki kanallar, o.sec: elle seçilen {k,t,yon} */
function analiz(px,w,h,o={}){
 const V=o.V||kanallar(px,w,h),yok={V,w,h,hata:'Dişli arka plandan ayrılamadı. Dişliyi düz ve zıt renkte bir zemine koyup tam üstten çek.'};if(o.sec){const r=olc(V[o.sec.k],w,h,o.sec.t,o.sec.yon,o.nokta);return r?{...r,V,sec:o.sec}:{...yok,sec:o.sec}}
 const q=max(1,round(max(w,h)/500)),W=floor(w/q),H=floor(h/q),kc={};for(const k in V){const a=kc[k]=new Float32Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++)a[y*W+x]=V[k][y*q*w+x*q]}
 const L=[],at=otsu(kc.fark),gt=otsu(kc.golge);for(const f of[.5,.7,1,1.4])L.push({k:'fark',t:max(8,at*f),yon:1},{k:'golge',t:max(6,gt*f),yon:1});
 const s=Float32Array.from(kc.isik).sort(),lo=s[s.length*.01|0],hi=s[s.length*.99|0];for(let i=1;i<=9;i++)for(const yon of[1,-1])L.push({k:'isik',t:lo+(hi-lo)*i/10,yon});
 const p=o.nokta&&o.nokta.map(v=>v/q),A=L.map(c=>({c,r:olc(kc[c.k],W,H,c.t,c.yon,p,1440)})).filter(x=>x.r).sort((a,b)=>b.r.puan-a.r.puan);if(!A.length)return{...yok,sec:L[4]};
 // ilk üç adayı tam boyda ölç; güçlü adaylar farklı sayı veriyorsa güveni düşür
 const B=A.slice(0,3).map(x=>({...olc(V[x.c.k],w,h,x.c.t,x.c.yon,o.nokta)||{puan:-1},sec:x.c})).sort((a,b)=>b.guven-a.guven||b.puan-a.puan),r=B[0];if(r.puan<0)return{...yok,sec:L[4]};
 const oy=A.filter(x=>x.r.guven==2&&x.r.z!=r.z).length,ay=A.filter(x=>x.r.guven&&x.r.z==r.z).length;if(r.guven==2&&(oy>=ay||!ay))r.guven=1;return{...r,V}}
return{analiz};
})();
// ---- ekran ----
if(typeof document!='undefined'){
const $=i=>document.getElementById(i),{PI,cos,max,min,hypot,abs,round,sin}=Math,{num,fm}=TYPES,EN=1000;
const STD=[.3,.4,.5,.6,.7,.8,.9,1,1.125,1.25,1.375,1.5,1.75,2,2.25,2.5,2.75,3,3.5,4,4.5,5,5.5,6,7,8,9,10,11,12,14,16,18,20,22,25];
const cv=$('fcv'),cx=cv.getContext('2d',{willReadFrequently:true}),vid=$('fvid');let kay=null,R=null,px=null,V=null,ilk=null,nokta=null,cz=null,hazir=null,sec=0,zEl=false,iz=null;
const de=t=>$('fdur').textContent=t,tr=n=>String(+n.toFixed(4)).replace('.',',');
function al(src,W,H,en=EN){const k=min(1,en/max(W,H)),w=max(1,round(W*k)),h=max(1,round(H*k)),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#fff';g.fillRect(0,0,w,h);g.drawImage(src,0,0,w,h);return{c,w,h,px:g.getImageData(0,0,w,h).data}}
function koy(k){kay=k.c;px=k.px;V=null;nokta=null;cz=[[k.w*.3,k.h*.92],[k.w*.7,k.h*.92]];zEl=false;$('fes').value=0;$('fyer').hidden=false;bak()}
// Ayrım çubuğu, otomatik bulunan eşiği iki yana kaydırır
function bak(){const s=+$('fes').value;if(s&&ilk){const t=ilk.k=='isik'?ilk.t+s*1.2:ilk.t*2**(s/40);R=FOTO.analiz(px,kay.width,kay.height,{V,nokta,sec:{...ilk,t}})}else{R=FOTO.analiz(px,kay.width,kay.height,{V,nokta});ilk=R.sec}V=R.V;if(!zEl)$('fz2').value=R.hata||!R.guven?'':R.z;hesap()}
function ciz(){if(!kay)return;const w=cv.width=kay.width,h=cv.height=kay.height,u=max(w,h)/500;cx.drawImage(kay,0,0);if(R&&!R.hata){const yol=f=>{cx.beginPath();for(let i=0;i<=360;i++){const p=f(i*PI/180,i);i?cx.lineTo(...p):cx.moveTo(...p)}};
  cx.lineWidth=2*u;cx.strokeStyle='#ff5a36';cx.beginPath();for(let i=0;i<=R.K;i+=2){const p=R.P(R.r[i%R.K],2*PI*i/R.K);i?cx.lineTo(...p):cx.moveTo(...p)}cx.stroke();cx.setLineDash([6*u,4*u]);cx.lineWidth=1.5*u;cx.strokeStyle='#1f51b5';yol(t=>R.P(R.ra,t));cx.stroke();if(R.rd){yol(t=>R.P(R.rd,t));cx.stroke()}cx.setLineDash([]);
  if(R.guven&&!zEl)for(const t of R.uc){const p=R.P(R.ra*1.04,t);cx.beginPath();cx.arc(p[0],p[1],min(4*u,R.ra*PI/R.z*.6),0,7);cx.fillStyle='#1f51b5';cx.fill();cx.lineWidth=u;cx.strokeStyle='#fff';cx.stroke()}}
 if($('fref').value=='cizgi'){for(const[c,k]of[['#fff',6],['#c93316',3]]){cx.strokeStyle=c;cx.lineWidth=k*u;cx.beginPath();cx.moveTo(...cz[0]);cx.lineTo(...cz[1]);cx.stroke()}for(const p of cz){cx.beginPath();cx.arc(p[0],p[1],11*u,0,7);cx.fillStyle='#c9331655';cx.fill();cx.lineWidth=2.5*u;cx.strokeStyle='#fff';cx.stroke()}}}
function hesap(){hazir=null;ciz();const s=$('fson'),li=[],k=$('ftur').value,ref=$('fref').value;$('fbl').hidden=k!='helis';$('folu').textContent={da:'Dış çap',delik:'Mil deliği çapı',cizgi:'Çizginin gerçek boyu'}[ref];let bas='';
 if(!R||R.hata){bas=R?R.hata:'';}else{const z=num($('fz2').value),mm=num($('fol').value),be=k=='helis'?num($('fbe').value):0;
  if(R.kesik)li.push('Dişli karenin kenarına değiyor. Tamamı görünecek şekilde çek.');if(R.e<.93)li.push(`Fotoğraf eğik çekilmiş (yaklaşık ${round(Math.acos(R.e)*180/PI)}°). Hesap düzeltildi, ama tam üstten çekim daha doğrudur.`);
  if(!R.guven&&!zEl)bas='Diş sayısı güvenle okunamadı. Ayrım çubuğunu kaydır, dişliye dokun veya diş sayısını elle yaz.';
  else if(!Number.isInteger(z)||z<5||z>200)bas='Diş sayısı 5 ile 200 arasında tam sayı olmalı.';
  else{if(!zEl&&R.guven==1)li.push('Diş sayısından emin değilim. Mavi noktaların her dişe denk geldiğini kontrol et.');
   if(ref=='delik'&&!R.rd)bas=`${z} diş. Mil deliği fotoğrafta bulunamadı, başka bir ölçü seç.`;else if(!(mm>0))bas=`${z} diş bulundu. Modül için ${ref=='da'?'dış çapı kumpasla ölçüp':ref=='delik'?'mil deliği çapını':'çizginin uçlarını bildiğin bir ölçüye sürükleyip boyunu'} yaz.`;else if(!(be>=0&&be<=45))bas='Helis açısı 0 ile 45° arasında olmalı.';
   else{let o;if(ref=='da')o=mm/2/R.ra;else if(ref=='delik')o=mm/2/R.rd;else{const[a,b]=cz.map(R.ters);o=mm/max(1,hypot(a[0]-b[0],a[1]-b[1]))}
    const da=2*R.ra*o,dd=2*R.rd*o,v={z1:String(z)};if(R.rd)v.d1=tr(round(dd*10)/10);
    if(k=='duz'||k=='helis'){const m=da/(z/cos(be*PI/180)+2),n=STD.reduce((a,b)=>abs(b/m-1)<abs(a/m-1)?b:a),f=abs(n/m-1),H=(R.ra-R.rf)*o/m;v.m=tr(n);v.u='m';if(k=='helis')v.be=tr(be);bas=`${z} diş, modül ${v.m}`;li.unshift(`Hesaplanan modül ${fm(m,3)}, en yakın standart ${v.m} (fark %${fm(f*100,1)}).`);if(f>.03)li.push('Fark büyük. Ölçüyü kontrol et; dişli kaydırmalı, helis veya inç (DP) ölçülü olabilir.');if(!zEl&&(H<1.6||H>2.9))li.push('Diş yüksekliği bu türe uymuyor. Zincir dişlisi veya triger kasnağı olabilir, türü değiştirip dene.')}
    else{const T=k=='zincir'?Gear.CH:Gear.BT,l=Object.keys(T).map(t=>{let q=1e9;try{const g=k=='zincir'?Gear.sprocket(t,z):Gear.pulley(t,z);q=2*g.ra}catch{}return[t,q]}).sort((a,b)=>abs(a[1]/da-1)-abs(b[1]/da-1)),[t,q]=l[0],f=abs(q/da-1);v.t=t;bas=`${z} diş, ${t}`;li.unshift(`Bu profilde dış çap ${fm(q)} mm olmalı (fark %${fm(f*100,1)}).`);const y=l.filter(x=>x!==l[0]&&abs(x[1]/da-1)<.03).map(x=>x[0]);if(y.length)li.push('Buna yakın diğer profiller: '+y.join(', ')+'. Hatveyi ölçerek ayır.');if(f>.04)li.push('Fark büyük. Ölçüyü ve türü kontrol et.')}
    li.push(`Dış çap ${fm(da,1)} mm${R.rd?`, mil deliği yaklaşık ${fm(dd,1)} mm`:''}.`);hazir={k,v}}}}
 $('fbas').textContent=bas;s.innerHTML=li.map(x=>`<li>${x}</li>`).join('');$('fak').disabled=!hazir}
const bekle=(e,ok,ms=8000)=>new Promise((y,n)=>{const t=setTimeout(()=>son(n,Error('süre doldu')),ms),a=()=>son(y),b=()=>son(n,Error('açılamadı')),son=(f,v)=>{clearTimeout(t);e.removeEventListener(ok,a);e.removeEventListener('error',b);f(v)};e.addEventListener(ok,a);e.addEventListener('error',b)});
async function kare(t,en){const p=bekle(vid,'seeked');vid.currentTime=t;await p;return al(vid,vid.videoWidth,vid.videoHeight,en)}
async function yukle(f){const is=++sec;de('Görüntü inceleniyor…');$('fvk').hidden=true;$('fyer').hidden=true;if(iz)URL.revokeObjectURL(iz);const url=iz=URL.createObjectURL(f);
 try{if(/^video\//.test(f.type)||/\.(mp4|mov|webm|mkv|3gp)$/i.test(f.name||'')){const p=bekle(vid,'loadeddata',15000);vid.src=url;vid.load();await p;if(is!=sec)return;if(!isFinite(vid.duration)){const q=bekle(vid,'seeked');vid.currentTime=1e6;await q.catch(()=>{})}
   const T=isFinite(vid.duration)?vid.duration:vid.currentTime,n=12,k=[];for(let i=0;i<n;i++){if(is!=sec)return;de(`Video taranıyor, ${i+1} / ${n}`);const a=await kare(T*(i+.5)/n,500),r=FOTO.analiz(a.px,a.w,a.h);if(!r.hata&&r.guven&&!r.kesik)k.push({a,r,t:T*(i+.5)/n})}
   $('fvk').hidden=false;$('fvs').max=T;const say={};for(const q of k)say[q.r.z]=(say[q.r.z]||0)+q.r.guven;const z=+Object.keys(say).sort((a,b)=>say[b]-say[a])[0],u=k.filter(q=>q.r.z==z).sort((a,b)=>b.r.guven-a.r.guven||b.r.e*b.r.E-a.r.e*a.r.E)[0],t=u?u.t:T/2;$('fvs').value=t;koy(await kare(t));de(u?`${n} karenin ${k.filter(q=>q.r.z==z).length} tanesinde ${z} diş sayıldı. En net kare seçildi.`:'Karelerde dişli net seçilemedi. Aşağıdan başka bir kare dene.')}
  else{const im=new Image,p=bekle(im,'load',15000);im.src=url;await p;if(is!=sec)return;koy(al(im,im.naturalWidth,im.naturalHeight));de('')}
 }catch(e){if(is==sec){console.warn('foto',e?.message);de('Bu dosya açılamadı. JPG veya PNG fotoğraf ya da MP4 video dene.')}}}
$('fsec').onclick=()=>$('fdos').click();$('fdos').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)yukle(f)};
let mes=false;$('fvs').oninput=async()=>{if(mes)return;mes=true;try{let t;do{t=+$('fvs').value;koy(await kare(t))}while(t!=+$('fvs').value);de('')}catch{de('Bu kare okunamadı.')}mes=false};
$('fes').oninput=bak;$('fz2').oninput=()=>{zEl=$('fz2').value.trim()!='';hesap()};for(const i of['fol','fbe'])$(i).oninput=hesap;for(const i of['ftur','fref'])$(i).onchange=hesap;
const yer=e=>{const b=cv.getBoundingClientRect();return[(e.clientX-b.left)/b.width*cv.width,(e.clientY-b.top)/b.height*cv.height]};let tut=-1;
cv.onpointerdown=e=>{const p=yer(e);if($('fref').value=='cizgi'){const d=cz.map(q=>hypot(q[0]-p[0],q[1]-p[1])),i=d[0]<d[1]?0:1;if(d[i]<max(cv.width,cv.height)*.08){tut=i;cv.setPointerCapture(e.pointerId);e.preventDefault()}return}nokta=p;zEl=false;$('fes').value=0;bak()};
cv.addEventListener('touchstart',e=>{if(tut>=0)e.preventDefault()},{passive:false});
cv.onpointermove=e=>{if(tut<0)return;const p=yer(e);cz[tut]=[max(0,min(cv.width,p[0])),max(0,min(cv.height,p[1]))];hesap()};cv.onpointerup=cv.onpointercancel=()=>tut=-1;
$('fak').onclick=()=>hazir&&window.aktar(hazir.k,hazir.v);
FOTO.yukle=yukle;FOTO.sonuc=()=>R&&{z:R.z,guven:R.guven,hata:R.hata,hazir,bas:$('fbas').textContent,dur:$('fdur').textContent};
// Derleme sonrası deneme: bilinen bir dişliyi resim dosyası olarak verir, sonucu denetler
window.denemeFoto=async()=>{const c=document.createElement('canvas');c.width=c.height=900;const g=c.getContext('2d');g.fillStyle='#e9e6df';g.fillRect(0,0,900,900);const q=Gear.calc({m:2,al:20,j:.1,be:0,b:20},{z:27,x:0}),s=400/q.ra;g.fillStyle='#5b6068';g.beginPath();for(const[x,y]of Gear.samp(Gear.outline(q,{N:4}).E,1,PI/12))g.lineTo(450+x*s,450+y*s);g.closePath();g.moveTo(450+8*s,450);g.arc(450,450,8*s,0,7);g.fill('evenodd');
 const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.85));$('ftur').value='duz';$('fref').value='da';$('fol').value='58';await yukle(new File([b],'deneme.jpg',{type:'image/jpeg'}));const r=FOTO.sonuc();if(!r.hazir||r.z!=27||r.hazir.v.m!='2'||abs(num(r.hazir.v.d1)-16)>.5)throw Error('foto: '+JSON.stringify(r));$('fak').click();return'foto '+r.bas+', delik '+r.hazir.v.d1};
}
