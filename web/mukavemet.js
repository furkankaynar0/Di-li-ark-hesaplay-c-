// Mukavemet (ISO 6336, ANSI/AGMA 2101) ve tolerans (ISO 1328-1, ISO 286) hesapları. Birim: mm, N, MPa, kW, dev/dak.
globalThis.MUK=(()=>{
const {PI,sin,cos,tan,acos,atan,sqrt,abs,max,min,log10,cbrt,hypot,log}=Math,inv=a=>tan(a)-a;
// ISO 6336-5 MQ düzeyi için tipik değerler. tip: V ıslah, N normalize, E sementasyon, I yüzey sertleştirme, T nitrasyon, G dökme demir
const MAT=[
{k:'c45n',n:'C45 normalize, 190 HB',H:190,sH:380,sF:155,tip:'N'},{k:'c45v',n:'C45 ıslah, 230 HB',H:230,sH:573,sF:218,tip:'V'},{k:'42v',n:'42CrMo4 ıslah, 300 HB',H:300,sH:767,sF:314,tip:'V'},{k:'42i',n:'42CrMo4 indüksiyonla sertleştirme, 55 HRC',H:560,sH:1180,sF:367,tip:'I'},{k:'42t',n:'42CrMo4 nitrasyon, 550 HV',H:520,sH:1000,sF:370,tip:'T'},{k:'16e',n:'16MnCr5 sementasyon, 60 HRC',H:620,sH:1500,sF:430,tip:'E'},{k:'18e',n:'18CrNiMo7-6 sementasyon, 60 HRC',H:620,sH:1500,sF:500,tip:'E'},{k:'gg',n:'GG25 dökme demir, 210 HB',H:210,sH:349,sF:62,tip:'G',E:115000,nu:.26}];
const sert=m=>/[EIT]/.test(m.tip),lg=(N,n1,z1,n2,z2)=>N<=n1?z1:N>=n2?z2:z1*(N/n1)**(log(z2/z1)/log(n2/n1));
const ZNT=(m,N)=>/[TG]/.test(m.tip)?(N<=2e6?lg(N,1e5,1.3,2e6,1):lg(N,2e6,1,1e10,.85)):N<=5e7?lg(N,1e5,1.6,5e7,1):lg(N,5e7,1,1e10,.85);
const YNT=(m,N)=>N>3e6?lg(N,3e6,1,1e10,.85):m.tip=='V'||m.tip=='N'?lg(N,1e4,2.5,3e6,1):m.tip=='T'?lg(N,1e3,1.6,3e6,1):m.tip=='G'?lg(N,1e3,1.6,3e6,1):lg(N,1e3,2.5,3e6,1);
// ISO 6336-3 yöntem B: 30° teğet kesiti, tek çift temasın dış noktası
function kok(g,ea){const m=g.m,a=g.a,al=1,hf=g.hf,x=g.x,bb=Math.asin(g.sbb??sin(g.B)*cos(a)),c2=cos(bb)**2,zn=g.z/(c2*g.cb),en=ea/c2,lim=(PI/4-hf*tan(a))/(1/cos(a)-tan(a)),rf=min(g.rf0,.98*lim);
 const E=PI/4-hf*tan(a)-(1-sin(a))*rf/cos(a),G=rf-hf+x,H=2/zn*(PI/2-E)-PI/3;let t=PI/6;for(let i=0;i<60;i++)t=2*G/zn*tan(t)-H;
 const s=zn*sin(PI/3-t)+sqrt(3)*(G/cos(t)-rf),rho=rf+2*G*G/(cos(t)*(zn*cos(t)**2-2*G)),dn=zn,pbn=PI*cos(a),dbn=dn*cos(a),dan=dn+2*(g.ra-g.r)/m,q=sqrt((dan/2)**2-(dbn/2)**2)-pbn*(max(1,min(2,en))-1),den=2*hypot(max(0,q),dbn/2),ae=acos(dbn/den),ge=(PI/2+2*x*tan(a))/zn+inv(a)-inv(ae),af=ae-ge;
 const h=.5*((cos(ge)-sin(ge)*tan(af))*den-zn*cos(PI/3-t)-G/cos(t)+rf),L=s/h,qs=s/2/rho;return{YF:6*h*cos(af)/(s*s*cos(a)),YS:(1.2+.13*L)*qs**(1/(1.21+2.3/L)),qs,en,zn,s,h,rho}}
const K1={5:7.5,6:14.9,7:26.8,8:39.1,9:52.8,10:76.6,11:102.6,12:146.3},K1h={5:6.7,6:13.3,7:23.9,8:34.8,9:47,10:68.2,11:91.4,12:130.3};
/** A,B: Gear.calc sonuçları, p: Gear.pair. o:{P,n,KA,KHb,Q,m1,m2,sa (saat),nu,Rz} */
function iso(A,B,p,o){
 const g=[A,B],u=B.z/A.z,m=A.m,b=A.b,be=A.B,d1=2*A.r,v=PI*d1*o.n/6e4,T=9549.3*o.P/o.n,Ft=2000*T/d1,bb=Math.asin(sin(be)*cos(A.a)),ea=p.eps,eb=o.eb??p.eb,hel=be>0,M=[o.m1,o.m2],ku=(o.KA*Ft)/b;
 const x=v*A.z/100*sqrt(u*u/(1+u*u)),K3=x<=.2?2:max(.4,2.071-.357*x),kv=(k,k2)=>1+(k/max(100,ku)+k2)*x*K3,Q=max(5,min(12,o.Q)),KVs=kv(K1[Q],.0193),KVh=kv(K1h[Q],.0087),KV=!hel?KVs:eb>=1?KVh:KVs-eb*(KVs-KVh);
 const Ze=!hel?sqrt((4-ea)/3):eb>=1?sqrt(1/ea):sqrt((4-ea)/3*(1-eb)+eb/ea),hs=M.every(sert),en=ea/cos(bb)**2,mx=hel?max(1.4,en):max(1.2,1/Ze**2);
 let Ka=ku<100?mx:hel?(hs?{5:1,6:1.1,7:1.2,8:1.4}:{5:1,6:1,7:1.1,8:1.2,9:1.4})[Q]:(hs?{5:1,6:1,7:1.1,8:1.2}:{5:1,6:1,7:1,8:1.1,9:1.2})[Q];Ka??=mx;const KHa=o.KHa??Ka,KFa=o.KFa??Ka;
 const h=max(A.ra-A.rf,B.ra-B.rf),bh=max(3,b/h),KFb=o.KHb**(bh*bh/(1+bh+bh*bh)),EE=q=>(1-(q.nu??.3)**2)/(q.E??206000),ZE=sqrt(1/PI/(EE(M[0])+EE(M[1]))),ZH=sqrt(2*cos(bb)*cos(p.aw)/(cos(A.at)**2*sin(p.aw))),Zb=1/sqrt(cos(be));
 const sH0=ZH*ZE*Ze*Zb*sqrt(Ft/(d1*b)*(u+1)/u),r=i=>sqrt((g[i].ra/g[i].rb)**2-1),MM=(i,j)=>{const a=(r(i)-2*PI/g[i].z)*(r(j)-(ea-1)*2*PI/g[j].z);return a>0?tan(p.aw)/sqrt(a):1},ZB=[MM(0,1),MM(1,0)].map(q=>q<=1?1:hel?max(1,q-min(1,eb)*(q-1)):q);
 const sH=ZB.map(z=>z*sH0*sqrt(o.KA*KV*o.KHb*KHa)),rr=g.map(q=>q.rb*tan(p.aw)),red=rr[0]*rr[1]/(rr[0]+rr[1])/cos(bb),sm=min(M[0].sH,M[1].sH),CL=sm<850?.83:sm>1200?.91:.83+(sm-850)/350*.08,ZL=CL+4*(1-CL)/(1.2+134/o.nu)**2,CV=CL+.02,ZV=CV+2*(1-CV)/sqrt(.8+32/max(.1,v)),CR=sm<850?.15:sm>1200?.08:.32-.0002*sm,Rz=o.Rz*cbrt(10/red),ZR=min(1.1,(3/Rz)**CR);
 const N=[o.n,o.n/u].map(n=>60*n*o.sa),zn=M.map((q,i)=>ZNT(q,N[i])),HG=M.map((q,i)=>q.sH*zn[i]*ZL*ZV*ZR),K=g.map(q=>kok(q,ea)),Yb=(1-min(1,eb)*min(30,be*180/PI)/120)/cos(min(PI/6,be))**3,fe=!hel?(en<2?1:.7):eb>=1?1/sqrt(en):sqrt(1-eb+eb/en);
 const sF=K.map(k=>Ft/(b*m)*k.YF*k.YS*Yb*fe*o.KA*KV*KFb*KFa),RT={E:.003,I:.003,T:.1005,V:.0194,N:.0445,G:.3095},yn=M.map((q,i)=>YNT(q,N[i]));
 const FG=M.map((q,i)=>{const s=RT[q.tip],c=(1+2*K[i].qs)/5,yd=(1+sqrt(s*c))/(1+sqrt(s*1.2)),R=max(1,o.Rz),yr=q.tip=='E'||q.tip=='V'||q.tip=='I'?1.674-.529*(R+1)**.1:q.tip=='N'?5.306-4.203*(R+1)**.01:4.299-3.259*(R+1)**.0058,yx=q.tip=='G'?max(.7,m<=5?1:1.075-.015*m):sert(q)?max(.8,min(1,1.05-.01*m)):max(.85,min(1,1.03-.006*m));return q.sF*2*yn[i]*yd*yr*yx});
 return{T:[T,T*u],Ft,Fr:Ft*tan(A.at),Fa:Ft*tan(be),v,u,KV,KHa,KFb,KFa,ZH,ZE,Ze,ZB,Zb,ZL,ZV,ZR,ZN:zn,YN:yn,YF:K.map(k=>k.YF),YS:K.map(k=>k.YS),Yb,fe,sH,HG,SH:HG.map((h,i)=>h/sH[i]),sF,FG,SF:FG.map((f,i)=>f/sF[i]),N}}
// AGMA 908-B89 geometri katsayısı J, düz dişli, yük tek çift temasın dış noktasında, Lewis parabolü sayısal
function agmaJ(g,ea){const m=g.m,a=g.a,r=g.r,pb=PI*m*cos(a),q=sqrt(g.ra**2-g.rb**2)-pb*(ea-1),R=hypot(q,g.rb),af=acos(g.rb/R)-g.half(R),top=g.rb/cos(af),F=Gear.flank(g);let X=1e9,s=0,l=0;
 for(let i=0;i<=400;i++){const[Q,e]=F.tro(F.uj*i/400),th=PI/g.z-e,x=Q*cos(th),t=Q*sin(th),L=top-x;if(L<=0||t<=0)continue;const w=t*t/L;if(w<X){X=w;s=2*t;l=L}}
 s/=m;l/=m;const Y=1/(cos(af)/cos(a)*(6*l/(s*s)-tan(af)/s)),rf=g.rf0,H=g.hf-g.x-rf,rho=rf+H*H/(g.z/2+H),Kf=(.331-.436*a)+(s/rho)**(.324-.492*a)*(s/l)**(.261+.545*a);return{J:Y/Kf,Y,Kf}}
/** ANSI/AGMA 2101 (metrik), yalnız düz dişli ve çelik. o.Qv: 5-11 */
function agma(A,B,p,o){const u=B.z/A.z,d=2*A.r,b=A.b,m=A.m,v=PI*d*o.n/6e4,T=9549.3*o.P/o.n,Ft=2000*T/d,Bq=.25*(12-o.Qv)**(2/3),Aq=50+56*(1-Bq),Kv=((Aq+sqrt(200*v))/Aq)**Bq,vm=(Aq+o.Qv-3)**2/200,J=[agmaJ(A,p.eps),agmaJ(B,p.eps)],KR=o.KR??1,N=[o.n,o.n/u].map(n=>60*n*o.sa),M=[o.m1,o.m2],Ks=o.Ks??[1,1];
 const izin=q=>/[VN]/.test(q.tip)?[.533*q.H+88.3,2.22*q.H+200]:q.tip=='E'?[380,1240]:q.tip=='I'?[310,1205]:q.tip=='T'?[.568*q.H*.55+83.8,1070]:null;if(!M.every(izin))return null;
 const Y=N.map(n=>n>3e6?1.3558*n**-.0178:n>1e4?min(6.1514*n**-.1192*1,2.5):2.5),Z=N.map(n=>n>1e7?1.4488*n**-.023:min(1.6,2.466*n**-.056)),ZI=cos(p.aw)*sin(p.aw)/2*u/(u+1),S=M.map(izin),sF=J.map((j,i)=>Ft*o.KA*Kv*Ks[i]*o.KHb/(b*m*j.J)),sH=Ks.map(k=>191*sqrt(Ft*o.KA*Kv*k*o.KHb/(d*b*ZI)));
 return{Ft,v,vm,Kv,J:J.map(j=>j.J),ZI,sF,sH,FP:S.map((s,i)=>s[0]*Y[i]/KR),HP:S.map((s,i)=>s[1]*Z[i]/KR),SF:S.map((s,i)=>s[0]*Y[i]/KR/sF[i]),SH:S.map((s,i)=>s[1]*Z[i]/KR/sH[i])}}
// ---- toleranslar ----
const yuv=x=>x>10?Math.round(x):x>5?Math.round(x*2)/2:Math.round(x*10)/10;
/** ISO 1328-1:2013, µm. d, mn, b mm; Q sınıf 1-11 */
function tol(d,mn,b,Q,z){const f=2**((Q-5)/2),q={fp:.001*d+.4*mn+5,Fp:.002*d+.55*sqrt(d)+.7*mn+12,fHa:.4*mn+.001*d+4,ffa:.55*mn+5,fHb:.05*sqrt(d)+.35*sqrt(b)+4,ffb:.07*sqrt(d)+.45*sqrt(b)+4};q.Fa=hypot(q.fHa,q.ffa);q.Fb=hypot(q.fHb,q.ffb);q.Fr=.9*q.Fp;for(const k in q)q[k]=yuv(q[k]*f);q.ok=z>=5&&z<=1000&&d>=5&&d<=15000&&mn>=.5&&mn<=70&&b>=4&&b<=1200;return q}
const IT7=[[3,10],[6,12],[10,15],[18,18],[30,21],[50,25],[80,30],[120,35],[180,40],[250,46],[315,52],[400,57],[500,63]],H7=d=>d>0&&d<=500?IT7.find(t=>d<=t[0])[1]:null;
return{MAT,iso,agma,agmaJ,kok,tol,H7,ZNT,YNT};
})();
