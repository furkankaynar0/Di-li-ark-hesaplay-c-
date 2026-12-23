// node test/deneme.js <klasör>: örnek ölçülerle bütün türlerin dosyalarını yazar ve metin olarak denetler
const p=require('path'),fs=require('fs');require('../web/engine.js');require('../web/types.js');
const out=process.argv[2];if(out)fs.mkdirSync(out,{recursive:true});let n=0,bad=0;
for(const t of TYPES.L){const v=TYPES.vals(t,f=>f.d),e=t.ok(v),c=e?{er:[e]}:t.c(v);if(c.er.length){console.error(t.k,c.er);bad++;continue}
 t.g(v,c);const q=t.p(v,c);for(const i of[...q.P.keys(),'asm'])for(const k of i=='asm'?['step']:['step','dxf']){const s=k=='step'?TYPES.step(q,i,t.k):TYPES.dxf(q,i);n++;if(/NaN|undefined|Infinity/.test(s)||!s.includes(k=='step'?'CLOSED_SHELL':'EOF')){console.error('BOZUK',t.k,i,k);bad++}if(out)fs.writeFileSync(p.join(out,`${t.k}_${i}.${k}`),s)}}
console.log(n+' dosya, '+bad+' hata');process.exit(bad?1:0);
