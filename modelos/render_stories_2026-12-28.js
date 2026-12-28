// node render_stories_2026-12-28.js <pasta_saida> id1 id2 ...   (ids: ter1 qua1 qui1e sex1 sab1 dom1e)
// Também mede a área segura: avisa todo texto (.t) fora de 250–1600 px de altura ou a menos de 70 px da borda.
const {chromium}=require('playwright');const [out,...ids]=process.argv.slice(2);require('fs').mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch();for(const id of ids){const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+__dirname+'/stories_2026-12-28.html?id='+id,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
const r=await p.evaluate(()=>[...document.querySelectorAll('.t')].map(e=>{const b=e.getBoundingClientRect();return {t:e.textContent.trim().slice(0,38),y0:Math.round(b.top),y1:Math.round(b.bottom),x0:Math.round(b.left),x1:Math.round(b.right)}}));
const bad=r.filter(o=>o.y0<250||o.y1>1600||o.x0<70||o.x1>1010);console.log(id,bad.length?'FORA DA ÁREA SEGURA:':'área segura ok',JSON.stringify(bad.length?bad:r.map(o=>[o.t.slice(0,18),o.y0,o.y1])));
await p.screenshot({path:`${out}/${id}.jpg`,type:'jpeg',quality:93});await p.close()}await b.close()})();
