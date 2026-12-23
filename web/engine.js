// Dişli geometrisi, STEP (AP214) ve DXF (R12) yazıcıları. Birim mm.
// Kenarlar: {k:'a',c,r,a0,a1,p} yay, {k:'l',p} doğru, {k:'s',q:[[nokta,teğet]..],p} kübik eğri. Döngüler saat yönünün tersine dolanır, delikler saat yönünde.
globalThis.Gear=(()=>{
const {PI,sin,cos,tan,sqrt,atan,atan2,asin,acos,hypot,abs,max,min,ceil,round,log,exp}=Math,rad=a=>a*PI/180,inv=a=>tan(a)-a;
const KEY=[[6,8,2,1],[8,10,3,1.4],[10,12,4,1.8],[12,17,5,2.3],[17,22,6,2.8],[22,30,8,3.3],[30,38,10,3.3],[38,44,12,3.3],[44,50,14,3.8],[50,58,16,4.3],[58,65,18,4.4],[65,75,20,4.9],[75,85,22,5.4],[85,95,25,5.4],[95,110,28,6.4]];
const keyFor=d=>KEY.find(k=>d>k[0]&&d<=k[1])||null;
// m, al: normal kesit. be: helis açısı (°). h: +1 sağ, -1 sol. ha, hf: diş başı ve dibi katsayısı
function calc({m,al=20,b=1,j=0,be=0,ha=1,hf=1.25,rf0=.38},{z,x=0,h=1}){
 const a=rad(al),B=rad(be),cb=cos(B),at=atan(tan(a)/cb),r=m*z/2/cb,rb=r*cos(at),ra=r+m*(ha+x),rf=r-m*(hf-x),t=j/2*cb;
 const s=m*(PI/2+2*x*tan(a))-t,half=R=>s/cb/(2*r)+inv(at)-inv(acos(min(1,rb/R))),sbb=sin(B)*cos(a);
 const kw=max(2,min(z-1,round((z/PI)*(tan(acos(min(1,rb/(r+x*m))))/(1-sbb**2)-2*x*tan(a)/z-inv(at))+.5))),W=m*cos(a)*(PI*(kw-.5)+z*inv(at))+2*x*m*sin(a)-t*cos(a);
 return{m,a,at,B,cb,z,x,b,h,hf,rf0,r,rb,ra,rf,t,s,half,kw,W,sa:2*ra*half(ra)*cb,xmin:hf-.25-z*sin(at)**2/2/cb,tw:h*tan(B)/r,wb:W*sbb};
}
// Boşluk ekseninden ölçülen (R, açı): takım köşesinin izi (trokoid) + evolvent
function flank(g){
 const {m,a,z,x,r,rb,cb,at,t,hf}=g,w=PI*m/4+t/2,lim=(w-hf*m*tan(a))/(1/cos(a)-tan(a)),rho=min(g.rf0*m,.98*lim),yc=hf*m-rho,xc=(w-yc*tan(a)-rho/cos(a))/cb,H=yc-x*m,ue=PI/2-a;
 const con=u=>{const v=H+rho*cos(u);return[v*tan(u)*cb,v]},tro=u=>{const[X,v]=con(u),Y=r-v;return[hypot(X,Y),atan2(X,Y)-(X-rho/cb*sin(u)-xc)/r]};
 const eta=R=>PI/z-g.half(R),over=u=>{const[R,e]=tro(u);return R>=rb?e-eta(R):null};
 let uj=ue,cut=hypot(...con(ue))>r*sin(at)+1e-9;
 if(cut){let lo=null,hi=ue;for(let i=0;i<=2000;i++){const u=ue*i/2000,v=over(u);if(v===null)continue;if(v>0)lo=u;else if(lo!==null){hi=u;break}}
  if(lo!==null&&hi>lo){for(let i=0;i<60;i++){const c=(lo+hi)/2;over(c)>0?lo=c:hi=c}uj=hi}else cut=false}
 return{tro,uj,Rj:max(rb,tro(uj)[0]),cut,eta};
}
const P=(R,t,z=0)=>[R*cos(t),R*sin(t),z];
const lift2=(R,f,tR,tf)=>[P(R,f),[tR*cos(f)-tf*sin(f),tR*sin(f)+tf*cos(f),0]];
const ends=E=>{for(const e of E)e.p=e.k=='a'?[e.c[0]+e.r*cos(e.a0),e.c[1]+e.r*sin(e.a0),e.c[2]]:e.k=='s'?e.q[0][0]:e.p;return E};
const arcZ=(r,a0,a1,z=0)=>({k:'a',c:[0,0,z],r,a0,a1});
const circ=(r,z=0)=>ends([arcZ(r,0,PI,z),arcZ(r,PI,2*PI,z)]);
const rev=E=>E.map((e,i)=>e.k=='a'?{...e,a0:e.a1,a1:e.a0}:e.k=='s'?{k:'s',q:e.q.map(([p,t])=>[p,t.map(v=>-v)]).reverse()}:{k:'l',p:E[(i+1)%E.length].p}).reverse();
const hole=E=>ends(rev(E));
const place=(E,t,x=0,y=0)=>{const f=p=>[x+p[0]*cos(t)-p[1]*sin(t),y+p[0]*sin(t)+p[1]*cos(t),p[2]],d=v=>[v[0]*cos(t)-v[1]*sin(t),v[0]*sin(t)+v[1]*cos(t),v[2]];return ends(E.map(e=>e.k=='a'?{...e,c:f(e.c),a0:e.a0+t,a1:e.a1+t}:e.k=='s'?{k:'s',q:e.q.map(([p,v])=>[f(p),d(v)])}:{k:'l',p:f(e.p)}))};
const arcPQ=(c,p,q,ccw)=>{const a0=atan2(p[1]-c[1],p[0]-c[0]);let a1=atan2(q[1]-c[1],q[0]-c[0]);if(ccw)while(a1<=a0)a1+=2*PI;else while(a1>=a0)a1-=2*PI;return{k:'a',c:[c[0],c[1],0],r:hypot(p[0]-c[0],p[1]-c[1]),a0,a1}};
// dıştan dişli konturu. lift: kutupsal (R, açı, teğet) → nokta; arc: yarıçap/açı → yay
function outline(g,{N=g.tw?5:8,lift=lift2,arc=arcZ,Z=g.z}={}){
 const F=flank(g),{z,ra,rb,rf}=g,E=[],n=2*PI/z,ta=g.half(ra),A=[],B=[],h=F.uj*1e-4,l0=sqrt(max(0,(F.Rj/rb)**2-1)),l1=sqrt((ra/rb)**2-1);
 for(let i=0;i<=N;i++){const u=F.uj*i/N,[R,e]=F.tro(u),p=F.tro(u+h),q=F.tro(u-h),d=[p[0]-q[0],R*(p[1]-q[1])],l=hypot(...d);A.push([R,e,d[0]/l,d[1]/l]);
  const v=l0+(l1-l0)*i/N,R2=rb*sqrt(1+v*v),c=min(1,rb/R2);B.push([R2,F.eta(R2),c,sqrt(1-c*c)])}
 B[0][0]=A[N][0];B[0][1]=A[N][1];
 for(let i=0;i<Z;i++){const c=(i+.5)*n,S=(q,s)=>({k:'s',q:q.map(([R,e,a,b])=>lift(R,c+s*e,a,s*b))}),V=(q,s)=>({k:'s',q:q.map(([R,e,a,b])=>lift(R,c+s*e,-a,-s*b)).reverse()});
  E.push(arc(ra,c-n/2-ta,c-n/2+ta),V(B,-1),V(A,-1),arc(rf,c-A[0][1],c+A[0][1]),S(A,1),S(B,1))}
 return{E:ends(E),F};
}
function boreE(d,key){const R=d/2;if(!(R>0))return null;if(!key)return hole(circ(R));
 const w=key[2]/2,y=R+key[3],q=asin(w/R);return ends([arcZ(R,PI/2-q,-PI*1.5+q),{k:'l',p:[-w,R*cos(q),0]},{k:'l',p:[-w,y,0]},{k:'l',p:[w,y,0]}])}
// iç dişli: boşluk konturu (delik olarak ters çevrilir)
function ring({m,al=20,b=1,j=0,be=0},{z,x=0,h=1}){
 const g=calc({m,al,b,j:-j,be},{z,x,h}),{r,rb,at}=g,ra0=r-m*(1-x),ra=max(ra0,rb*1.0005),rf=r+m*(1.25+x),hb=g.half(rb);
 const fil=q=>{const Rc=rf-q,ac=acos(rb/Rc);return{Rc,hc:hb-q/rb-inv(ac),L:rb*tan(ac)+q}};let rho=.38*m;for(let i=0;i<60&&fil(rho).hc<.02*m/rf;i++)rho*=.94;
 const f=fil(rho),Rk=hypot(rb,f.L);
 const hv=R=>{if(R<=Rk)return g.half(R);const c=min(1,(R*R+f.Rc**2-rho*rho)/(2*R*f.Rc));return f.hc+acos(max(-1,c))};
 return{...g,ra,ra0,rf,rho,Rk,hc:f.hc,Rc:f.Rc,hv,short:ra>ra0+1e-9};
}
function ringOutline(g,N=g.tw?5:8){
 const{z,ra,rf,rb,Rk,Rc,hc,rho}=g,E=[],n=2*PI/z,l0=sqrt((ra/rb)**2-1),l1=sqrt((Rk/rb)**2-1),B=[];
 for(let i=0;i<=N;i++){const v=l0+(l1-l0)*i/N,R=rb*sqrt(1+v*v),c=min(1,rb/R);B.push(lift2(R,g.half(R),c,-sqrt(1-c*c)))}
 const C=P(Rc,hc),p0=B[N][0],t0=atan2(p0[1]-C[1],p0[0]-C[0]);let t1=hc;const D=[];for(let i=0;i<=4;i++){const t=t0+(t1-t0)*i/4,s=t1<t0?-1:1;D.push([[C[0]+rho*cos(t),C[1]+rho*sin(t),0],[-s*sin(t),s*cos(t),0]])}
 D[0][0]=p0;const mir=q=>q.map(([p,t])=>[[p[0],-p[1],0],[t[0],-t[1],0]]),neg=q=>q.map(([p,t])=>[p,[-t[0],-t[1],0]]).reverse();
 const ht=g.half(ra);
 for(let i=0;i<z;i++)E.push(...place([{k:'s',q:mir(B)},{k:'s',q:mir(D)},arcZ(rf,-hc,hc),{k:'s',q:neg(D)},{k:'s',q:neg(B)},arcZ(ra,ht,n-ht)],i*n));
 return ends(E);
}
// pinyonun iç dişliye girişimi: büyükse kesişme derinliği (mm)
function ringClash(g,R,a){let w=0;const n=2*PI/R.z,F=flank(g);for(let k=-60;k<=60;k++){const ps=k/60*min(1.2,6*PI/g.z);for(let i=0;i<=6;i++)for(const s of[-1,1]){const q=F.Rj+(g.ra-F.Rj)*i/6,t=s*g.half(q)+ps,X=a+q*cos(t),Y=q*sin(t),rr=hypot(X,Y);if(rr<=R.ra)continue;let e=atan2(Y,X)-ps*g.z/R.z;e-=n*round(e/n);w=max(w,rr>R.rf?rr-R.rf:(abs(e)-R.hv(rr))*rr)}}return w}
// kremayer: bölüm çizgisi y=0
function rackE({m,al=20,j=0},N,H,phase=0){
 const a=rad(al),p=PI*m,w=PI*m/4-j/4,L=N*p,ta=tan(a),lim=(PI*m/4+j/4-1.25*m*ta)/(1/cos(a)-ta),q=min(.38*m,.98*lim),y=-1.25*m,E=[],x0=-L/2+phase,yc=y+q;
 // kök yuvarlatması: yan yüz x = w - Y·tan(a)
 const cx=w-yc*ta+q/cos(a),f=[cx-q*cos(a),yc-q*sin(a)];
 E.push({k:'l',p:[x0,y,0]},{k:'l',p:[x0,-H,0]},{k:'l',p:[x0+L,-H,0]},{k:'l',p:[x0+L,y,0]});
 for(let i=N-1;i>=0;i--){const c=x0+(i+.5)*p,o=(x,yy)=>[c+x,yy,0];E.push(arcPQ(o(cx,yc),o(cx,y),o(...f),false),{k:'l',p:o(...f)},{k:'l',p:o(w-m*ta,m)},{k:'l',p:o(-w+m*ta,m)},arcPQ(o(-cx,yc),o(-f[0],f[1]),o(-cx,y),false));if(i)E.push({k:'l',p:o(-cx,y)})}
 return ends(E);
}
// zincir dişlisi (ISO 606 diş boşluğu, en az ve en çok biçimin ortası)
const CH={'05B':[8,5,3],'06B':[9.525,6.35,5.72],'08B':[12.7,8.51,7.75],'10B':[15.875,10.16,9.65],'12B':[19.05,12.07,11.68],'16B':[25.4,15.88,17.02],'20B':[31.75,19.05,19.56],'24B':[38.1,25.4,25.4],'28B':[44.45,27.94,30.99],'32B':[50.8,29.21,30.99],
'ANSI 25':[6.35,3.3,3.18],'ANSI 35':[9.525,5.08,4.78],'ANSI 41':[12.7,7.77,6.35],'ANSI 40':[12.7,7.92,7.92],'ANSI 50':[15.875,10.16,9.53],'ANSI 60':[19.05,11.91,12.7],'ANSI 80':[25.4,15.88,15.88],'ANSI 100':[31.75,19.05,19.05],'ANSI 120':[38.1,22.23,25.4],'ANSI 140':[44.45,25.4,25.4],'ANSI 160':[50.8,28.58,31.75],'ANSI 180':[57.15,35.71,35.71],'ANSI 200':[63.5,39.67,38.1],'ANSI 240':[76.2,47.63,47.63]};
function sprocket(t,z){const[p,d1,b1]=CH[t],r=p/2/sin(PI/z),rmin=.505*d1,rmax=.505*d1+.069*Math.cbrt(d1),ri=(rmin+rmax)/2,re=(.12*d1*(z+2)+.008*d1*(z*z+180))/2,A=rad(130-90/z)/2,mn=r+p*(1-1.6/z)/2-d1/2,mx=r+.625*p-d1/2;
 const e=[r-(ri+re)*cos(A),-(ri+re)*sin(A)],at=t=>[e[0]+re*cos(t),e[1]+re*sin(t)],tm=atan2(e[1],e[0]),sol=R=>{let lo=max(tm,A-PI/2),hi=A;if(hypot(...at(lo))<R)return null;for(let i=0;i<60;i++){const c=(lo+hi)/2;hypot(...at(c))>R?lo=c:hi=c}return hi};
 const ok=R=>{const t=sol(R);if(t===null)return 0;const q=at(t);return -atan2(q[1],q[0])*R<PI/z*R-.02*p};let ra=(mn+mx)/2;for(let i=0;i<200&&!ok(ra);i++)ra-=.003*p;
 return{p,d1,b1,z,r,ri,re,A,ra,mn,mx,rf:r-ri,e,to:sol(ra),bf:(p<=12.7?.93:.95)*b1,cut:ra<mn-1e-6}}
function sprocketE(s){const E=[],n=2*PI/s.z,q=[s.e[0]+s.re*cos(s.to),s.e[1]+s.re*sin(s.to)],f=-atan2(q[1],q[0]);
 for(let i=0;i<s.z;i++)E.push(...place([{k:'a',c:[s.e[0],s.e[1],0],r:s.re,a0:s.to,a1:s.A},{k:'a',c:[s.r,0,0],r:s.ri,a0:PI+s.A,a1:PI-s.A},{k:'a',c:[s.e[0],-s.e[1],0],r:s.re,a0:-s.A,a1:-s.to},arcZ(s.ra,f,n-f)],(i+.5)*n));return ends(E)}
// triger kasnağı: [hatve, 2a, derinlik, taban yarı genişliği (0 = yuvarlak), yan açı°, dip yarıçapı, üst yarıçap]
const BT={'T2.5':[2.5,.51,1,.52,25,.2,.2],T5:[5,.83,1.95,.915,25,.4,.4],T10:[10,1.86,3.4,1.79,25,.6,.6],'HTD 3M':[3,.762,1.28,0,7,.91,.26],'HTD 5M':[5,1.143,2.16,0,7,1.56,.43],'HTD 8M':[8,1.372,3.54,0,7,2.67,.75],'HTD 14M':[14,2.794,6.2,0,7,4.72,1.3],MXL:[2.032,.508,.69,.42,20,.13,.13],XXL:[3.175,.508,.84,.48,25,.2,.3],XL:[5.08,.508,1.65,.66,25,.41,.64],L:[9.525,.762,2.67,1.525,20,1.19,1.17],H:[12.7,1.372,3.05,2.095,20,1.6,1.6],XH:[22.225,2.794,7.14,3.95,20,1.98,2.39],XXH:[31.75,3.048,10.31,6.085,20,3.96,3.18]};
function pulley(t,z){const[p,u,h,w,f,rb,rt]=BT[t],r=p*z/2/PI;return{p,u,h,w,f:rad(f),rb,rt,z,r,ra:r-u/2,rf:r-u/2-h}}
function pulleyE(s){const{h,f,rb,rt,ra,z}=s,w0=s.w||rb*(1-sin(f))/cos(f),C=[ra-h,w0],ni=[sin(f),-cos(f)],d=[cos(f),sin(f)],yb=w0-rb*(1-sin(f))/cos(f),cb=[ra-h+rb,yb],k1=[cb[0]-rb*ni[0],cb[1]-rb*ni[1]],q=[C[0]-rt*ni[0],C[1]-rt*ni[1]],bq=q[0]*d[0]+q[1]*d[1],s0=-bq+sqrt(bq*bq-(q[0]**2+q[1]**2-(ra-rt)**2)),ct=[q[0]+s0*d[0],q[1]+s0*d[1]],k2=[ct[0]+rt*ni[0],ct[1]+rt*ni[1]],fo=atan2(ct[1],ct[0]),k3=P(ra,fo),M=v=>[v[0],-v[1],0],T=v=>[v[0],v[1],0],E=[],n=2*PI/z;
 const L=[arcPQ(M(ct),M(k3),M(k2),true),{k:'l',p:M(k2)}];if(yb>1e-6)L.push(arcPQ(M(cb),M(k1),[ra-h,-yb],false),{k:'l',p:[ra-h,-yb,0]},arcPQ(cb,[ra-h,yb],k1,false));else L.push(arcPQ([cb[0],0],M(k1),k1,false));
 L.push({k:'l',p:T(k1)},arcPQ(ct,k2,k3,true),arcZ(ra,fo,n-fo));for(let i=0;i<z;i++)E.push(...place(L,(i+.5)*n));return{E:ends(E),land:(n-2*fo)*ra}}
// konik: Tredgold yaklaşımı, dış konide profil, tepe noktası orijinde
function bevel({m,al=20,b,be=0,hub=0,ha=1,hf=1.25,j=0},{z,d,h=1,bore=0,key=null},Re){
 const cb=cos(rad(be)),mn=m*cb,zv=z/cos(d),g=calc({m:mn,al,be,ha:ha/cb,hf:hf/cb,j,rf0:be?.25:.38},{z:zv,h}),r=m*z/2,zc=r/tan(d),k0=(Re-b)/Re,cd=cos(d),sd=sin(d),zz=R=>zc-(R-r)*tan(d);
 const lift=(Rv,f,tR,tf)=>{const R=Rv*cd,t=f/cd;return[P(R,t,zz(R)),[tR*cd*cos(t)-tf*sin(t),tR*cd*sin(t)+tf*cos(t),-tR*sd]]},arc=(Rv,a,c)=>arcZ(Rv*cd,a/cd,c/cd,zz(Rv*cd));
 const Ra=g.ra*cd,Rf=g.rf*cd,RB=Rf-1.2*m*cd,zB=zz(RB);
 return{g,z,d,r,Re,b,k0,h,Ra,Rf,za:zz(Ra),zf:zz(Rf),RB,zB,RF:RB*k0,zF:zB*k0,zR:zB+hub,hub,bore,key,be:rad(be),out:()=>outline(g,{N:be?6:8,lift,arc,Z:z})}
}
// ---------- süpürme: her kesit z ekseninde döndürme + ölçek + öteleme ----------
const ap=(s,p)=>{const c=cos(s.rot)*s.k,q=sin(s.rot)*s.k;return[p[0]*c-p[1]*q,p[0]*q+p[1]*c,s.k*p[2]+s.dz]};
const dp=(s,p)=>{const c=cos(s.rot),q=sin(s.rot),x=p[0]*c-p[1]*q,y=p[0]*q+p[1]*c;return[s.dk*x-s.k*s.dr*y,s.dk*y+s.k*s.dr*x,s.dk*p[2]+s.dd]};
const lin=(tw=0)=>v=>({rot:tw*v,k:1,dz:v,dr:tw,dk:0,dd:1});
const bez=(a,b)=>{const h=hypot(...[0,1,2].map(i=>b[0][i]-a[0][i]))/3;return[a[0],a[0].map((v,i)=>v+a[1][i]*h),b[0].map((v,i)=>v-b[1][i]*h),b[0]]};
const lev=(E,s)=>E.map(e=>e.k=='a'?{k:'a',c:ap(s,e.c),r:e.r*s.k,a0:e.a0+s.rot,a1:e.a1+s.rot,p:ap(s,e.p)}:e.k=='s'?{k:'s',q:e.q.map(([p,t])=>[ap(s,p),[t[0]*cos(s.rot)-t[1]*sin(s.rot),t[0]*sin(s.rot)+t[1]*cos(s.rot),t[2]]]),p:ap(s,e.p)}:{k:'l',p:ap(s,e.p)});
const I4=[1,0,0,0,0,1,0,0,0,0,1,0],xf=(T,p,w=1)=>[0,4,8].map(i=>T[i]*p[0]+T[i+1]*p[1]+T[i+2]*p[2]+w*T[i+3]);
class Step{
 constructor(){this.D=[];this.T=I4;this.sol=[];this.faces=[];this.tol=3e-6}
 n(s){this.D.push(s);return'#'+this.D.length}
 f(v){return(abs(v)<1e-10?0:v).toFixed(8).replace(/0+$/,'')}
 pt(p){return this.n(`CARTESIAN_POINT('',(${xf(this.T,p).map(this.f)}))`)}
 dir(d){const v=xf(this.T,d,0);return this.n(`DIRECTION('',(${v.map(x=>(abs(x)<1e-13?0:x).toFixed(12).replace(/0+$/,''))}))`)}
 ax(p,d=[0,0,1],x=[1,0,0]){return this.n(`AXIS2_PLACEMENT_3D('',${this.pt(p)},${this.dir(d)},${this.dir(x)})`)}
 vec(d){return this.n(`VECTOR('',${this.dir(d)},1.)`)}
 line(p,q){const l=hypot(...p.map((v,i)=>q[i]-v));return this.n(`LINE('',${this.pt(p)},${this.vec(p.map((v,i)=>(q[i]-v)/l))})`)}
 mu(n){return Array.from({length:n},(_,i)=>i&&i<n-1?2:4)}
 crv(C,K){return this.n(`B_SPLINE_CURVE_WITH_KNOTS('',3,(${C.map(p=>this.pt(p))}),.UNSPECIFIED.,.F.,.F.,(${this.mu(K.length)}),(${K.map(this.f)}),.UNSPECIFIED.)`)}
 spl(q){const C=[q[0][0]],K=[0];for(let i=0;i<q.length-1;i++){const B=bez(q[i],q[i+1]);C.push(B[1],B[2]);if(i==q.length-2)C.push(B[3]);K.push(K[i]+hypot(...B[3].map((v,k)=>v-B[0][k])))}return[C,K]}
 loop(E,S){return{E,S,L:new Map}}
 level(l,v){let o=l.L.get(v);if(o)return o;const s=l.S(v,v),E=lev(l.E,s),V=E.map(e=>this.n(`VERTEX_POINT('',${this.pt(e.p)})`));
  const e=E.map((e,i)=>{const j=(i+1)%E.length;let c,t='T';if(e.k=='a'){c=this.n(`CIRCLE('',${this.ax(e.c)},${this.f(e.r)})`);if(e.a1<e.a0)t='F'}else c=e.k=='l'?this.line(e.p,E[j].p):this.crv(...this.spl(e.q));return this.n(`EDGE_CURVE('',${V[i]},${V[j]},${c},.${t}.)`)});
  l.L.set(v,o={E,V,e,s});return o}
 oe(e,s){return this.n(`ORIENTED_EDGE('',*,*,${e},.${s?'T':'F'}.)`)}
 face(bs,s,o){this.faces.push(this.n(`ADVANCED_FACE('',(${bs.map((b,i)=>this.n(`FACE_${i?'':'OUTER_'}BOUND('',${this.n(`EDGE_LOOP('',(${b}))`)},.T.)`))}),${s},.${o?'T':'F'}.)`))}
 cone(r0,z0,r1,z1){const s=r1>=r0?1:-1;return this.n(`CONICAL_SURFACE('',${this.ax([0,0,z0],[0,0,s])},${this.f(r0)},${atan(abs(r1-r0)/(z1-z0)).toFixed(12)})`)}
 wall(l,v0,v1){const A=this.level(l,v0),B=this.level(l,v1),vm=(v0+v1)/2,sa=l.S(v0,vm),sb=l.S(v1,vm),dr=sb.rot-sa.rot,tw=abs(dr)>1e-12,tp=abs(sb.k-sa.k)>1e-12,Rm=max(...A.E.map(e=>hypot(e.p[0],e.p[1])))*max(1,sb.k/sa.k),nv=tw?max(tp?5:1,ceil(abs(dr)/(this.tol*384/Rm)**.25)):1,dv=(v1-v0)/nv,KV=Array.from({length:nv+1},(_,i)=>i*dv);
  const rows=p=>{const o=[];for(let i=0;i<=nv;i++){const s=l.S(v0+dv*i,vm),q=ap(s,p),d=dp(s,p);if(i)o.push(q.map((v,k)=>v-d[k]*dv/3));if(i==0||i==nv)o.push(q);if(i<nv)o.push(q.map((v,k)=>v+d[k]*dv/3))}return o};
  const up=l.E.map((e,i)=>this.n(`EDGE_CURVE('',${A.V[i]},${B.V[i]},${tw?this.crv(rows(e.p),KV):this.line(A.E[i].p,B.E[i].p)},.T.)`));
  l.E.forEach((e,i)=>{const j=(i+1)%l.E.length,a=A.E[i],b=B.E[i];let S,o=1;
   if(e.k=='a'){o=e.a1>e.a0;S=tp?this.cone(a.r,a.c[2],b.r,b.c[2]):this.n(`CYLINDRICAL_SURFACE('',${this.ax(a.c)},${this.f(a.r)})`)}
   else if(e.k=='l'){const u=A.E[j].p.map((v,k)=>v-a.p[k]),w=b.p.map((v,k)=>v-a.p[k]),c=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],q=hypot(...c),h=hypot(...u);S=this.n(`PLANE('',${this.ax(a.p,c.map(v=>v/q),u.map(v=>v/h))})`)}
   else if(!tw&&!tp)S=this.n(`SURFACE_OF_LINEAR_EXTRUSION('',${this.crv(...this.spl(a.q))},${this.vec([0,0,1])})`);
   else{const[C,K]=this.spl(e.q),R=tw?rows:p=>[ap(sa,p),ap(sb,p)];S=this.n(`B_SPLINE_SURFACE_WITH_KNOTS('',3,${tw?3:1},(${C.map(p=>'('+R(p).map(q=>this.pt(q))+')')}),.UNSPECIFIED.,.F.,.F.,.F.,(${this.mu(K.length)}),(${tw?this.mu(nv+1):'2,2'}),(${K.map(this.f)}),(${tw?KV.map(this.f):'0.,1.'}),.UNSPECIFIED.)`)}
   this.face([[this.oe(A.e[i],1),this.oe(up[j],1),this.oe(B.e[i],0),this.oe(up[i],0)]],S,o)})}
 // it: [döngü, düzey, ters mi]; ilk eleman dış sınır. up: normal +z
 cap(it,up,cone){const bs=it.map(([l,v,r])=>{const L=this.level(l,v),fw=!!up!=!!r,o=L.e.map(e=>this.oe(e,fw));return fw?o:o.reverse()}),z=ap(it[0][0].S(it[0][1],it[0][1]),it[0][0].E[0].p)[2];
  this.face(bs,cone?this.cone(...cone):this.n(`PLANE('',${this.ax([0,0,z],[0,0,up?1:-1])})`),cone?up:1)}
 end(name){this.sol.push(this.n(`MANIFOLD_SOLID_BREP('${name}',${this.n(`CLOSED_SHELL('',(${this.faces}))`)})`));this.faces=[]}
 file(name){this.T=I4;const n=s=>this.n(s),mm=n(`(LENGTH_UNIT() NAMED_UNIT(*) SI_UNIT(.MILLI.,.METRE.))`),ra=n(`(NAMED_UNIT(*) PLANE_ANGLE_UNIT() SI_UNIT($,.RADIAN.))`),sr=n(`(NAMED_UNIT(*) SI_UNIT($,.STERADIAN.) SOLID_ANGLE_UNIT())`),un=n(`UNCERTAINTY_MEASURE_WITH_UNIT(LENGTH_MEASURE(1.E-05),${mm},'distance_accuracy_value','')`);
  const cx=n(`(GEOMETRIC_REPRESENTATION_CONTEXT(3) GLOBAL_UNCERTAINTY_ASSIGNED_CONTEXT((${un})) GLOBAL_UNIT_ASSIGNED_CONTEXT((${mm},${ra},${sr})) REPRESENTATION_CONTEXT('',''))`),sh=n(`ADVANCED_BREP_SHAPE_REPRESENTATION('',(${this.ax([0,0,0])},${this.sol}),${cx})`),ac=n(`APPLICATION_CONTEXT('automotive design')`);n(`APPLICATION_PROTOCOL_DEFINITION('international standard','automotive_design',2000,${ac})`);
  const pr=n(`PRODUCT('${name}','${name}','',(${n(`PRODUCT_CONTEXT('',${ac},'mechanical')`)}))`);n(`PRODUCT_RELATED_PRODUCT_CATEGORY('part',$,(${pr}))`);
  const pd=n(`PRODUCT_DEFINITION('design','',${n(`PRODUCT_DEFINITION_FORMATION('','',${pr})`)},${n(`PRODUCT_DEFINITION_CONTEXT('part definition',${ac},'design')`)})`);n(`SHAPE_DEFINITION_REPRESENTATION(${n(`PRODUCT_DEFINITION_SHAPE('','',${pd})`)},${sh})`);
  const d=new Date(),ts=new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,19);
  return`ISO-10303-21;\nHEADER;\nFILE_DESCRIPTION(('gear'),'2;1');\nFILE_NAME('${name}.step','${ts}',(''),(''),'','','');\nFILE_SCHEMA(('AUTOMOTIVE_DESIGN { 1 0 10303 214 1 1 1 1 }'));\nENDSEC;\nDATA;\n`+this.D.map((s,i)=>`#${i+1}=${s};`).join('\n')+'\nENDSEC;\nEND-ISO-10303-21;\n'}
}
const samp=(E,sub=1,da=PI/24)=>{const o=[];for(const e of E){if(e.k=='l')o.push(e.p);else if(e.k=='a'){const D=e.a1-e.a0,n=max(1,ceil(abs(D)/da));for(let i=0;i<n;i++)o.push([e.c[0]+e.r*cos(e.a0+D*i/n),e.c[1]+e.r*sin(e.a0+D*i/n),e.c[2]])}
 else for(let i=0;i<e.q.length-1;i++){const c=bez(e.q[i],e.q[i+1]);for(let s=0;s<sub;s++){const t=s/sub,u=1-t,w=[u*u*u,3*u*u*t,3*u*t*t,t*t*t];o.push([0,1,2].map(k=>w[0]*c[0][k]+w[1]*c[1][k]+w[2]*c[2][k]+w[3]*c[3][k]))}}}return o};
// 3B görünüm için üçgenler; tri(dış, delikler) → [[a,b,c]..]
class Mesh{
 constructor(tri){this.tri=tri;this.T=I4;this.pos=[]}
 loop(E,S){return{E,S,B:samp(E)}}
 add(...p){for(const q of p)this.pos.push(...xf(this.T,q))}
 wall(l,v0,v1){const vm=(v0+v1)/2,dr=l.S(v1,vm).rot-l.S(v0,vm).rot,n=max(1,ceil(abs(dr)/(PI/24)-1e-9)),R=[];for(let i=0;i<=n;i++){const s=l.S(v0+(v1-v0)*i/n,vm);R.push(l.B.map(p=>ap(s,p)))}
  const m=l.B.length;for(let i=0;i<n;i++)for(let k=0;k<m;k++){const j=(k+1)%m,a=R[i][k],b=R[i][j],c=R[i+1][j],d=R[i+1][k];if(dr>0)this.add(a,b,d,b,c,d);else this.add(a,b,c,a,c,d)}} // köşegen eksene paralel seçilir
 cap(it,up){const L=it.map(([l,v])=>l.B.map(p=>ap(l.S(v,v),p))),A=L.flat();for(let[a,b,c]of this.tri(L[0],L.slice(1))){const s=(A[b][0]-A[a][0])*(A[c][1]-A[a][1])-(A[b][1]-A[a][1])*(A[c][0]-A[a][0]);if(s>0!=!!up)[b,c]=[c,b];this.add(A[a],A[b],A[c])}}
 end(){}
}
// ---------- katılar ----------
// kontur + delik; zs: düzeyler; S: süpürme; hub: [r, alt boy, üst boy]; inner: kontur dışarıda, süpürme deliğe uygulanır
function prism(c,{name,E,S=lin(),zs,bore=null,hub=null,inner=null,tol}){
 if(tol)c.tol=tol;const o=c.loop(E,inner?lin():S),z0=zs[0],z1=zs.at(-1),B=inner?c.loop(inner,S):bore&&c.loop(bore,lin()),H=hub&&c.loop(circ(hub[0]),lin()),a=H&&hub[1]>0?z0-hub[1]:z0,b=H&&hub[2]>0?z1+hub[2]:z1;
 if(inner)c.wall(o,z0,z1);else for(let i=1;i<zs.length;i++)c.wall(o,zs[i-1],zs[i]);
 if(B)if(inner)for(let i=1;i<zs.length;i++)c.wall(B,zs[i-1],zs[i]);else c.wall(B,a,b);
 if(a<z0){c.cap([[o,z0],[H,z0,1]],0);c.wall(H,a,z0);c.cap(B?[[H,a],[B,a]]:[[H,a]],0)}else c.cap(B?[[o,z0],[B,z0]]:[[o,z0]],0);
 if(b>z1){c.cap([[o,z1],[H,z1,1]],1);c.wall(H,z1,b);c.cap(B?[[H,b],[B,b]]:[[H,b]],1)}else c.cap(B?[[o,z1],[B,z1]]:[[o,z1]],1);
 c.end(name)}
function bevelSolid(c,q,name){
 const t=q.be?q.h*tan(q.be)/sin(q.d):0,S=v=>{const k=exp(v);return{rot:t*v,k,dz:0,dr:t,dk:k,dd:0}},v0=log(q.k0),o=c.loop(q.out().E,S),K=c.loop(circ(q.RB),lin()),F=c.loop(circ(q.RF),lin()),bo=boreE(q.bore,q.key),B=bo&&c.loop(bo,lin()),w=x=>B?[...x,[B,x[0][1]]]:x;
 c.wall(o,v0,0);c.cap([[o,0],[K,q.zB,1]],1,[q.Ra,q.za,q.RB,q.zB]);c.cap([[o,v0],[F,q.zF,1]],0,[q.Ra*q.k0,q.za*q.k0,q.RF,q.zF]);
 if(q.hub>0)c.wall(K,q.zB,q.zR);c.cap(w([[K,q.zR]]),1);c.cap(w([[F,q.zF]]),0);if(B)c.wall(B,q.zF,q.zR);c.end(name)}
const helix=g=>lin(g.tw),herring=(g,b)=>(v,vm)=>{const up=vm>b/2;return{rot:g.tw*(up?b-v:v),k:1,dz:v,dr:up?-g.tw:g.tw,dk:0,dd:1}};
// ---------- DXF ----------
const flat=(E,sub)=>{const o=[];for(const e of E){if(e.k=='l')o.push([e.p[0],e.p[1],0]);else if(e.k=='a'){const D=e.a1-e.a0,n=max(1,ceil(abs(D)/(PI/2)));for(let i=0;i<n;i++)o.push([e.c[0]+e.r*cos(e.a0+D*i/n),e.c[1]+e.r*sin(e.a0+D*i/n),tan(D/n/4)])}else o.push(...samp([e],sub).map(p=>[p[0],p[1],0]))}return o};
// it: {E} kontur | {c:[x,y,r]} daire | {pl:[[x,y]..],open} çizgi; aux: yardımcı katman
function dxf(it,sub=3){const L=[],w=(...a)=>{for(let i=0;i<a.length;i+=2)L.push(a[i],a[i+1])},f=v=>v.toFixed(6),aux=it.some(i=>i.aux);
 w(0,'SECTION',2,'HEADER',9,'$ACADVER',1,'AC1009',0,'ENDSEC',0,'SECTION',2,'TABLES',0,'TABLE',2,'LAYER',70,aux?2:1,0,'LAYER',2,'KESIM',70,0,62,7,6,'CONTINUOUS');if(aux)w(0,'LAYER',2,'YARDIMCI',70,0,62,1,6,'CONTINUOUS');w(0,'ENDTAB',0,'ENDSEC',0,'SECTION',2,'ENTITIES');
 for(const i of it){const y=i.aux?'YARDIMCI':'KESIM';if(i.c){w(0,'CIRCLE',8,y,10,f(i.c[0]),20,f(i.c[1]),30,'0.0',40,f(i.c[2]));continue}
  const p=i.E?flat(i.E,sub):i.pl;w(0,'POLYLINE',8,y,66,1,10,'0.0',20,'0.0',30,'0.0',70,i.open?0:1);for(const[a,b,c]of p){w(0,'VERTEX',8,y,10,f(a),20,f(b),30,'0.0');if(c)w(42,c.toFixed(9))}w(0,'SEQEND',8,y)}
 w(0,'ENDSEC',0,'EOF');return L.join('\r\n')+'\r\n'}
// sonsuz vida eksenel kesiti: diş yarı açısı / dönme hızı = eksenel yarı kalınlık
function wormSection(g,L,rs,ls){const F=flank(g),tw=abs(g.tw),px=2*PI/g.z/tw,pr=[];for(let i=0;i<=8;i++){const[R,e]=F.tro(F.uj*i/8);pr.push([(PI/g.z-e)/tw,R])}for(let i=1;i<=8;i++){const R=F.Rj+(g.ra-F.Rj)*i/8;pr.push([g.half(R)/tw,R])}
 const side=o=>{const P0=[];for(let k=-3;k<=ceil(L/px)+3;k++){const c=(k+o)*px;P0.push(...pr.map(([w,R])=>[c-w,R]),...[...pr].reverse().map(([w,R])=>[c+w,R]))}const at=x=>{for(let i=1;i<P0.length;i++){const[a,b]=[P0[i-1],P0[i]];if(a[0]<=x&&b[0]>=x)return[x,b[0]>a[0]?a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]):b[1]]}};return[at(0),...P0.filter(p=>p[0]>0&&p[0]<L),at(L)]};
 const T=side(0),B=side(g.z%2?.5:0).map(p=>[p[0],-p[1]]);return[...(ls>0?[[0,-rs],[-ls,-rs],[-ls,rs],[0,rs]]:[]),...T,...(ls>0?[[L,rs],[L+ls,rs],[L+ls,-rs],[L,-rs]]:[]),...B.reverse()]}
function bevelSection(q){const r=q.bore/2,pl=[[q.za*q.k0,q.Ra*q.k0],[q.za,q.Ra],[q.zB,q.RB],...(q.hub>0?[[q.zR,q.RB]]:[]),[q.zR,r],[q.zF,r],[q.zF,q.RF]],mi=p=>p.map(([x,y])=>[x,-y]),rt=[[q.zf*q.k0,q.Rf*q.k0],[q.zf,q.Rf]],pc=[[0,0],[q.r/tan(q.d),q.r]];
 if(!r){const p=pl.filter(v=>v[1]>0);return[{pl:[...p,...mi(p).reverse()]},{pl:rt,open:1,aux:1},{pl:mi(rt),open:1,aux:1},{pl:pc,open:1,aux:1},{pl:mi(pc),open:1,aux:1}]}
 return[{pl},{pl:mi(pl)},...[[q.zR,r],[q.zF,r]].map(([x,y])=>({pl:[[x,y],[x,-y]],open:1})),{pl:rt,open:1,aux:1},{pl:mi(rt),open:1,aux:1},{pl:pc,open:1,aux:1},{pl:mi(pc),open:1,aux:1}]}
function pair(A,B){const m=A.m,a=A.at,iv=inv(a)+2*tan(A.a)*(A.x+B.x)/(A.z+B.z);let lo=0,hi=1.2;for(let i=0;i<60;i++){const c=(lo+hi)/2;inv(c)<iv?lo=c:hi=c}
 const ax=(A.r+B.r)*cos(a)/cos(lo),q=(g,o)=>min(sqrt(g.ra**2-g.rb**2)-g.rb*tan(lo),o.rb*tan(lo));return{aw:lo,ax,eps:(q(A,B)+q(B,A))/(PI*m/A.cb*cos(a)),eb:A.b*sin(A.B)/(PI*m),c:min(ax-A.ra-B.rf,ax-B.ra-A.rf)}}
function zip(name,text){const e=new TextEncoder,d=e.encode(text),nm=e.encode(name);let c=~0;for(const v of d){c^=v;for(let i=0;i<8;i++)c=c>>>1^(c&1?0xEDB88320:0)}c=~c>>>0;
 const t=new Date,h=(sig,ex)=>{const v=new DataView(new ArrayBuffer(ex?46:30));let o=0;const s=x=>{v.setUint16(o,x,1);o+=2},l=x=>{v.setUint32(o,x,1);o+=4};l(sig);if(ex)s(20);s(20);s(0);s(0);s(t.getHours()<<11|t.getMinutes()<<5|t.getSeconds()>>1);s(t.getFullYear()-1980<<9|t.getMonth()+1<<5|t.getDate());l(c);l(d.length);l(d.length);s(nm.length);return v};
 const n=new DataView(new ArrayBuffer(22));n.setUint32(0,0x06054b50,1);n.setUint16(8,1,1);n.setUint16(10,1,1);n.setUint32(12,46+nm.length,1);n.setUint32(16,30+nm.length+d.length,1);return new Blob([h(0x04034b50,0),nm,d,h(0x02014b50,1),nm,n])}
return{rad,inv,KEY,keyFor,calc,flank,outline,boreE,ring,ringOutline,ringClash,rackE,CH,sprocket,sprocketE,BT,pulley,pulleyE,bevel,bevelSolid,bevelSection,wormSection,circ,hole,place,samp,prism,helix,herring,lin,Step,Mesh,dxf,pair,zip,I4};
})();
