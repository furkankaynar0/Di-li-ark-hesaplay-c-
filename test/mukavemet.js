// Mukavemet ve tolerans hesaplarını yayımlanmış örneklerle karşılaştırır
require('../web/engine.js');require('../web/mukavemet.js');let bad=0;
const e=(n,v,r,t)=>{const ok=Math.abs(v/r-1)<=t;if(!ok)bad++;console.log(ok?'ok  ':'HATA',n,(+v).toPrecision(6),'kaynak',r,'fark %'+((v/r-1)*100).toFixed(2))};
// 1) mechanixcalc.com/validation/gears, ISO 6336: m4 z20/50 b40, 30 kW, 1450 dev/dak, takım köşesi 0,20 m
{const c={m:4,al:20,j:0,be:0,b:40,hf:1.25,rf0:.2},A=Gear.calc(c,{z:20}),B=Gear.calc(c,{z:50,h:-1}),p=Gear.pair(A,B),M={H:620,sH:1500,sF:500,tip:'E'},r=MUK.iso(A,B,p,{P:30,n:1450,KA:1,KHb:1.2,Q:7,m1:M,m2:M,sa:1e4,nu:100,Rz:4,KHa:1.1,KFa:1.1});
e('YF·YS pinyon',r.YF[0]*r.YS[0],3.27044,1e-4);e('KFb',r.KFb,1.153646,2e-3);e('sH / √KV',r.sH[0]/Math.sqrt(r.KV),816.522/Math.sqrt(1.161515),2e-3);e('sHG (ZN=1)',1500*r.ZL*r.ZV*r.ZR,1396.2367,1e-3);e('sF0 zinciri',r.sF[0]/r.KV/r.KFb,1000/6.719842/1.161515/1.153646,.03);console.log('    KV yöntem C',r.KV.toFixed(3),'(kaynak yöntem B 1.162)')}
// 2) Shigley örnek 14-4, AGMA: Pd 10, z17/52 (J grafiği derin diş dibi 1,4/P ve 0,35/P takım köşesi varsayılarak), 1,5 inç, 4 hp, 1800 dev/dak, Qv 6
{const c={m:2.54,al:20,j:0,be:0,b:38.1,hf:1.4,rf0:.35},A=Gear.calc(c,{z:17}),B=Gear.calc(c,{z:52,h:-1}),p=Gear.pair(A,B),r=MUK.agma(A,B,p,{P:4*.7457,n:1800,KA:1,KHb:1.22,Qv:6,Ks:[1.043,1.052],KR:.85,sa:1e8/60/1800,m1:{H:240,tip:'V'},m2:{H:200,tip:'V'}}),psi=6.894757e-3;
e('Kv',r.Kv,1.377,5e-3);e('J pinyon',r.J[0],.30,.06);e('J çark',r.J[1],.40,.05);e('sF pinyon',r.sF[0]/psi,6417,.06);e('sF çark',r.sF[1]/psi,4854,.05);e('sH pinyon',r.sH[0]/psi,70360,.01);e('St pinyon',(.533*240+88.3)/psi,31350,.02);e('SF pinyon',r.SF[0],5.62,.06);e('SH pinyon',r.SH[0],1.69,.02);e('SH çark',r.SH[1],1.52,.02)}
// 3) appliedmechcalc.com, ISO 1328-1: sınıf 5, m3 z30 b30
{const t=MUK.tol(90,3,30,5,30);for(const[k,v]of Object.entries({fp:6.5,Fp:19,fHa:5.5,ffa:6.5,Fa:8.5,fHb:6.5,ffb:7,Fb:9.5,Fr:18}))e('ISO 1328 '+k,t[k],v,1e-9)}
process.exit(bad?1:0);
