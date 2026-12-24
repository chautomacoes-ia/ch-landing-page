// node render_nivel2.js <pasta_saida> id1 id2 ...
const {chromium}=require('playwright');const [out,...ids]=process.argv.slice(2);require('fs').mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch();for(const id of ids){const h=(id=='natal'||id=='natal2'||id=='natal3'||id=='ano')?1350:1920;const p=await b.newPage({viewport:{width:1080,height:h}});
await p.goto('file://'+__dirname+'/nivel2_2026-12-22.html?id='+id,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
await p.screenshot({path:`${out}/${id}.jpg`,type:'jpeg',quality:93});await p.close()}await b.close()})();
