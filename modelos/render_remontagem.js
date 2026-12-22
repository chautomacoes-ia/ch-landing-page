// node render_remontagem.js <1|2> <pasta frames> <saida.mp4 sem audio> <dur> [t1,t2 -> so fotos em pasta]
const {chromium}=require('playwright'),{spawn}=require('child_process');const [v,sp,out,dur,fotos]=process.argv.slice(2);
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+__dirname+`/reels_remontagem.html?v=${v}&sp=${sp}`);await p.evaluate(()=>go(0));await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(600);if(process.env.CAPA)await p.evaluate(()=>document.body.classList.add("capa"));
if(fotos){let i=0;for(const t of fotos.split(',')){await p.evaluate(t=>go(t),+t);await p.waitForTimeout(40);await p.screenshot({path:`${out}/${String(i++).padStart(2,'0')}.jpg`,type:'jpeg',quality:85})}await b.close();return}
const f=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r','24','-i','-','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p',out],{stdio:['pipe','inherit','inherit']});
for(let i=0;i<Math.round(dur*24);i++){await p.evaluate(t=>go(t),i/24);const s=await p.screenshot({type:'jpeg',quality:94});if(!f.stdin.write(s))await new Promise(r=>f.stdin.once('drain',r))}
f.stdin.end();await new Promise(r=>f.on('close',r));await b.close()})();
