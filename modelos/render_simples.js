// node render_simples.js <html> <saida.mp4|pasta> <dur> [t1,t2 -> fotos]  (30 qps)
const {chromium}=require('playwright'),{spawn}=require('child_process');const [html,out,dur,fotos]=process.argv.slice(2);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+__dirname+'/'+html);await p.evaluate(()=>go(0));await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);
if(fotos){let i=0;for(const t of fotos.split(',')){await p.evaluate(t=>go(t),+t);await p.screenshot({path:`${out}/${String(i++).padStart(2,'0')}.jpg`,type:'jpeg',quality:88})}await b.close();return}
const f=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p',out],{stdio:['pipe','inherit','inherit']});
for(let i=0;i<Math.round(dur*30);i++){await p.evaluate(t=>go(t),i/30);const s=await p.screenshot({type:'jpeg',quality:94});if(!f.stdin.write(s))await new Promise(r=>f.stdin.once('drain',r))}
f.stdin.end();await new Promise(r=>f.on('close',r));await b.close()})();
