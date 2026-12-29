// Desenho do Escritório da CH (o mesmo do artefato), sem animação própria: quem anima é a página, em go(t).
/* ---------- desenho isométrico ---------- */
const U=50,C=.866,S=4.4;
const iso=(x,y,z=0)=>[(x-y)*C*U,(x+y)*.5*U-z*U];
const pt=(...a)=>iso(...a).map(n=>n.toFixed(1)).join();
const poli=(p,f,ex='')=>`<polygon points="${p.map(q=>pt(...q)).join(' ')}" fill="${f}" ${ex}/>`;
const tom=(h,k)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(h.slice(i,i+2),16)*k))).toString(16).padStart(2,'0')).join('');
const sf=v=>`style="fill:var(--${v})"`;
const caixa=(x,y,z,w,d,h,c)=>poli([[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+h],[x,y+d,z+h]],tom(c,.82))+poli([[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h]],tom(c,.66))+poli([[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]],c);
const planta=(x,y,e=1)=>{const[a,b]=iso(x,y);return caixa(x-.17,y-.17,0,.34,.34,.32,'#f2edff')+`<g transform="translate(${a} ${b-20}) scale(${e})"><g class="copa"><path d="M0 4C-20-6-19-26-9-34-6-22-2-14 0 4ZM0 4C20-6 19-26 9-34 6-22 2-14 0 4ZM0 4C-7-14-6-32 0-44 6-32 7-14 0 4Z" fill="#2fae7b"/><path d="M0 4C-20-6-19-26-9-34-6-22-2-14 0 4Z" fill="#23905f"/></g></g>`};
const ipe=(x,y,e,c)=>{const[a,b]=iso(x,y);return`<g transform="translate(${a} ${b}) scale(${e})"><ellipse rx="34" ry="13" fill="#000" opacity=".28"/><path d="M-4 0C-3-22-12-36-20-48M3 0C2-22 10-34 20-50M0 0V-52" stroke="#5b3b3b" stroke-width="6" fill="none" stroke-linecap="round"/><g class="copa"><circle cx="-24" cy="-58" r="20" fill="${tom(c,.78)}"/><circle cx="24" cy="-60" r="21" fill="${tom(c,.78)}"/><circle cx="0" cy="-74" r="27" fill="${c}"/><circle cx="-17" cy="-68" r="15" fill="${c}"/><circle cx="8" cy="-84" r="12" fill="${tom(c,1.18)}"/></g><g fill="${c}"><circle cx="-22" cy="4" r="2.5"/><circle cx="14" cy="8" r="2.5"/><circle cx="30" cy="1" r="2"/></g></g>`};
const poste=(x,y)=>{const[a,b]=iso(x,y);return`<g transform="translate(${a} ${b})"><ellipse rx="44" ry="19" fill="#ffd98a" style="opacity:var(--luz)"/><path d="M0 0V-54" stroke="#8577bd" stroke-width="3.5"/><circle cy="-58" r="7" fill="#ffe3a3"/></g>`};

const cabelo={
 afro:c=>`<circle cy="-3" r="18.5" fill="${c}"/><circle cx="-13" cy="3" r="9" fill="${c}"/><circle cx="13" cy="3" r="9" fill="${c}"/>`,
 longo:c=>`<path d="M-13-2C-14-17 14-17 13-2L15 17H-15Z" fill="${c}"/>`,
 trancas:c=>`<path d="M-12-2C-13-17 13-17 12-2V6H-12Z" fill="${c}"/>${[-13,-9,9,13].map(i=>`<path d="M${i} 0V20" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`).join('')}`,
 curto:c=>``,calvo:c=>``,coque:c=>`<circle cy="-15" r="7" fill="${c}"/>`,chapeu:c=>``};
const frente={calvo:c=>`<path d="M-11.8-2Q-12.6 4-10.4 6.5L-9.3-1Z M11.8-2Q12.6 4 10.4 6.5L9.3-1Z" fill="${c}"/><ellipse cx="-3.5" cy="-7" rx="4.5" ry="2.2" fill="#fff" opacity=".2"/>`,afro:c=>`<path d="M-11-3C-9-13 9-13 11-3 5-8-5-8-11-3Z" fill="${c}"/>`,longo:c=>`<path d="M-11.5-1C-12-14 12-14 11.5-1 6-3 0-6-1-9-4-4-8-2-11.5-1Z" fill="${c}"/>`,trancas:c=>`<path d="M-11.5-2C-11-14 11-14 11.5-2 6-8-6-8-11.5-2Z" fill="${c}"/>`,curto:c=>`<path d="M-11.5-1C-13-15 13-15 11.5-1 9-7 5-8 0-8S-9-7-11.5-1Z" fill="${c}"/>`,coque:c=>`<path d="M-11.5-1C-12-14 12-14 11.5-1 6-8-6-8-11.5-1Z" fill="${c}"/>`,chapeu:c=>`<ellipse cy="-6" rx="18" ry="4.5" fill="${c}"/><path d="M-10-7C-10-19 10-19 10-7Z" fill="${c}"/><path d="M-10-9H10V-6H-10Z" fill="#6d28d9"/>`};
const pessoa=a=>{const[x,y]=iso(a.x,a.y);
 return`<g id="p-${a.id}" class="livre"><g transform="translate(${x} ${y}) scale(1.12)">
 <ellipse rx="19" ry="8" fill="#000" opacity=".2"/><path d="M-15-4V-38Q0-46 15-38V-4Z" fill="#3b2c70"/>
 <path d="M-14-8C-17-34-9-39 0-39S17-34 14-8Z" fill="${a.roupa}"/><path d="M-5-39L0-28 5-39Z" fill="#fff"/>${a.fio?'<path d="M-9-34V-22L-5-18M9-34V-22L5-18" stroke="#00d4ff" stroke-width="1.6" fill="none"/>':''}
 <g class="cabeca"><g transform="translate(0 -51)">${cabelo[a.cab](a.corCab)}<path d="M-4 8H4V15H-4Z" fill="${tom(a.pele,.86)}"/><circle r="11.5" fill="${a.pele}"/>${frente[a.cab](a.corCab)}<circle cx="-4.2" cy="1" r="1.5" fill="#1a1033"/><circle cx="4.2" cy="1" r="1.5" fill="#1a1033"/><path d="M-3.4 5.2Q0 8 3.4 5.2" stroke="#1a1033" stroke-width="1.4" fill="none" stroke-linecap="round"/>${a.fone?'<path d="M-12 0C-12-16 12-16 12 0" stroke="#00d4ff" stroke-width="2.6" fill="none"/><rect x="-14.5" y="-3" width="5" height="9" rx="2.5" fill="#00d4ff"/><rect x="9.5" y="-3" width="5" height="9" rx="2.5" fill="#00d4ff"/>':''}${a.oculos?'<path d="M-8-1.5H-1V4H-8ZM1-1.5H8V4H1ZM-1 1H1" stroke="#1a1033" stroke-width="1.3" fill="none"/>':''}</g></g>
 <path class="braco" d="M-13-28Q-19-14-10-11" stroke="${tom(a.roupa,.85)}" stroke-width="6.5" fill="none" stroke-linecap="round"/><path class="braco" d="M13-28Q17-13 5-10" stroke="${tom(a.roupa,.85)}" stroke-width="6.5" fill="none" stroke-linecap="round"/><g id="v-${a.id}" opacity="0"><circle cx="17" cy="-66" r="8.5" fill="#16b877" stroke="#fff" stroke-width="2"/><path d="M13-66l3 3 5.5-6" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/></g></g></g>`};
const mesa=a=>{const x=a.x-.85,y=a.y+.32;
 return`<g id="m-${a.id}" class="livre">${caixa(x+.06,y+.08,0,.14,.62,.56,'#cdbff5')}${caixa(x+1.45,y+.08,0,.14,.62,.56,'#cdbff5')}${caixa(x,y,.56,1.65,.8,.09,'#f7f2ff')}
 ${poli([[x+.5,y+.34,.65],[x+1.15,y+.34,.65],[x+1.15,y+.44,1.05],[x+.5,y+.44,1.05]],'#2a1d57')}<g class="tela">${poli([[x+.56,y+.35,.69],[x+1.09,y+.35,.69],[x+1.09,y+.45,1.01],[x+.56,y+.45,1.01]],a.brilho)}</g>
 ${caixa(x+.15,y+.4,.65,.14,.14,.15,'#ff9f5a')}</g>`};

/* ---------- salas e equipe ---------- */
const salas=[
 {id:'dir',nome:'Direção',i:0,j:0,cor:'#8d74ea',oque:'Junta o que os outros setores produziram e separa o que precisa do seu ok.'},
 {id:'com',nome:'Comercial',i:1,j:0,cor:'#4db9dc',oque:'Prospecta, responde interessados e retoma quem parou de responder.'},
 {id:'ate',nome:'Atendimento',i:2,j:0,cor:'#ea86b4',oque:'A Thays responde os clientes no WhatsApp, a qualquer hora.'},
 {id:'mkt',nome:'Marketing',i:0,j:1,cor:'#f0a262',oque:'Planeja, publica no Instagram e no LinkedIn e observa os concorrentes.'},
 {id:'sup',nome:'Suporte',i:1,j:1,cor:'#5cc4a0',oque:'Vigia o WhatsApp, o CRM e os fluxos, e abre chamado quando algo falha.'},
 {id:'org',nome:'Organização',i:2,j:1,cor:'#ecc65a',oque:'Cuida de tarefas, prazos e pendências.'},
 {id:'jur',nome:'Jurídico',i:3,j:0,cor:'#7f8fd6',oque:'Com o Rômulo, advogado: contratos, termos de uso e privacidade da CH.'},
 {id:'reu',nome:'Sala de reunião',i:3,j:1,cor:'#b58fd9',oque:'Onde os setores se encontram para alinhar a semana.'}];
const P={a:'#5a3422',b:'#7a4a30',c:'#96613f',d:'#c98f66'};
const equipe=[
 {id:'geral',sala:'dir',nome:'Diretor Geral',x:2.2,y:1.7,pele:P.b,cab:'curto',corCab:'#17101f',roupa:'#34246e',oculos:1,chat:1},
 {id:'stefanny',sala:'com',nome:'Stefanny',x:1.35,y:1.5,pele:P.c,cab:'longo',corCab:'#2b1712',roupa:'#6d28d9',fone:1},
 {id:'comercial',sala:'com',nome:'Diretor Comercial',x:3.2,y:2.5,pele:P.a,cab:'curto',corCab:'#0f0a14',roupa:'#1c5f86',chat:1},
 {id:'thays',sala:'ate',nome:'Thays',x:1.7,y:1.7,pele:P.b,cab:'afro',corCab:'#140c12',roupa:'#15101f',fio:1,fone:1},
 {id:'social',sala:'mkt',nome:'Social Media',x:1.3,y:1.1,pele:P.a,cab:'trancas',corCab:'#1b0f16',roupa:'#e0457b'},
 {id:'marketing',sala:'mkt',nome:'Diretor de Marketing',x:3.3,y:1.4,pele:P.c,cab:'coque',corCab:'#25120d',roupa:'#ffffff',chat:1},
 {id:'espiao',sala:'mkt',nome:'Espião',x:2.1,y:2.75,pele:P.d,cab:'chapeu',corCab:'#2f2550',roupa:'#4b3d78',chat:1},
 {id:'vigia',sala:'sup',nome:'Vigia do sistema',x:1.4,y:1.6,pele:P.b,cab:'curto',corCab:'#120b10',roupa:'#0f7a63',fone:1},
 {id:'tecnico',sala:'sup',nome:'Chamados',x:3.1,y:2.5,pele:P.a,cab:'trancas',corCab:'#170d12',roupa:'#e37b2d'},
 {id:'org',sala:'org',nome:'Organização',x:2.4,y:1.6,pele:P.c,cab:'coque',corCab:'#1b0f16',roupa:'#6d28d9',oculos:1,chat:1},
 {id:'juridico',sala:'jur',nome:'Rômulo (Jurídico)',x:2.2,y:1.7,pele:P.b,cab:'calvo',corCab:'#17101f',roupa:'#1f2a44'}];
const cor={dir:'#b79bff',com:'#00d4ff',ate:'#ff9ccb',mkt:'#ffc48a',sup:'#6ff0c4',org:'#ffe08a',jur:'#c7d2ff',reu:'#e3c7ff'};
for(const a of equipe){const s=salas.find(s=>s.id===a.sala);a.x+=s.i*S;a.y+=s.j*S;a.brilho=cor[a.sala]}
const rack=(x,y)=>caixa(x,y,0,.6,.6,1.7,'#3a2c72')+[.3,.6,.9,1.2,1.45].map((z,k)=>poli([[x+.08,y+.6,z],[x+.52,y+.6,z],[x+.52,y+.6,z+.12],[x+.08,y+.6,z+.12]],k%2?'#6ff0c4':'#00d4ff','class="led"')).join('');
const estante=(x,y,cs)=>caixa(x,y,0,1.5,.4,1.5,'#e6dcff')+[.12,.6,1.05].map((z,l)=>cs.map((c,k)=>caixa(x+.08+k*.23,y+.28,z,.17,.14,.26+(k+l)%3*.04,c)).join('')).join('');
const quadroY=(x,z,w,h,c,ex)=>poli([[x,.02,z],[x+w,.02,z],[x+w,.02,z+h],[x,.02,z+h]],c,ex);
const quadroX=(y,z,w,h,c,ex)=>poli([[.02,y,z],[.02,y+w,z],[.02,y+w,z+h],[.02,y,z+h]],c,ex);
const moveis={
 dir:[[.6,.3,estante(.4,.12,['#6d28d9','#00d4ff','#ff9f5a','#ea86b4','#34246e'])],[3.7,3.6,planta(3.75,3.75)],[1,3.4,caixa(.45,2.9,0,.8,1.1,.42,'#6d4fd8')+caixa(.3,2.9,0,.2,1.1,.85,'#7d61e0')]],
 com:[[4.7,.6,planta(4.85,.5)],[5,3.6,caixa(4.9,3.2,0,1.2,.7,.4,'#2f8fb3')+caixa(5.35,3.4,.4,.3,.25,.12,'#ffffff')],[8.3,.5,planta(8.35,.5,.9)]],
 ate:[[12.2,1,caixa(11.6,.35,0,1.2,.55,.42,'#c2548a')+caixa(11.6,.2,0,1.2,.2,.9,'#d4689c')],[12.2,3.5,planta(12.5,3.7,1.15)],[10.9,3.6,caixa(10.6,3.2,0,.9,.6,.4,'#ffe3f0')]],
 mkt:[[3.9,7.9,(()=>{const[a,b]=iso(3.6,7.8);return`<g transform="translate(${a} ${b})"><path d="M0-40L-13 0M0-40L13 0M0-40V3" stroke="#3b2c70" stroke-width="3.5"/><rect x="-15" y="-60" width="26" height="19" rx="4" fill="#2a1d57"/><circle cx="-6" cy="-50" r="6.5" fill="#00d4ff"/><circle class="led" cx="7" cy="-55" r="2.4" fill="#ff5b5b"/></g>`})()],[.5,8,planta(.6,8.1,1.1)]],
 sup:[[4.8,4.9,rack(4.75,4.65)],[5.5,4.9,rack(5.5,4.65)],[5,8,caixa(4.8,7.6,0,.6,.6,.5,'#ff9f5a')],[8.3,8,planta(8.3,8.2,.95)]],
 jur:[[13.8,.3,estante(13.6,.12,['#1f2a44','#7f8fd6','#f7f2ff','#6d28d9','#c9a24a'])],[17,3.7,planta(17.05,3.75)],[13.9,3.6,caixa(13.6,3.3,0,.8,.6,.4,'#5b6bb8')]],
 reu:[[15.4,6.4,caixa(14.3,5.8,0,2.2,1.2,.5,'#f7f2ff')+caixa(14.5,5.4,0,.4,.3,.35,'#b58fd9')+caixa(15.6,5.4,0,.4,.3,.35,'#b58fd9')+caixa(14.5,7.1,0,.4,.3,.35,'#b58fd9')+caixa(15.6,7.1,0,.4,.3,.35,'#b58fd9')],[17.1,8.2,planta(17.1,8.2,1.05)]],
 org:[[9.5,4.8,estante(9.1,4.55,['#ff9f5a','#f7f2ff','#5cc4a0','#6d28d9','#00d4ff'])],[12,8,(()=>{const[a,b]=iso(12.35,7.85,1.15);return caixa(11.7,7.3,0,1,.8,.75,'#f7f2ff')+caixa(12.2,7.5,.75,.35,.35,.4,'#3b2c70')+`<g class="fumaca"><path d="M${a-6} ${b-6}q4-6 0-12M${a+3} ${b-6}q4-6 0-12" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`})()],[9.3,8,planta(9.4,8.1)]]};
{
 const W=4*S,D=2*S,h=2,m='#ede7ff';let o='';
 // praça
 o+=poli([[-2.2,-2.2],[W+2.2,-2.2],[W+2.2,D+2.2],[-2.2,D+2.2]],'',sf('g1'))+poli([[-2.2,D+2.2],[W+2.2,D+2.2],[W+2.2,D+2.2,-.35],[-2.2,D+2.2,-.35]],'',sf('g2'))+poli([[W+2.2,-2.2],[W+2.2,D+2.2],[W+2.2,D+2.2,-.35],[W+2.2,-2.2,-.35]],'',sf('g3'));
 o+=poli([[-1,D+.6],[W+.9,D+.6],[W+.9,D+1.6],[-1,D+1.6]],'',sf('c1'))+poli([[W+.6,-1],[W+1.6,-1],[W+1.6,D+1.6],[W+.6,D+1.6]],'',sf('c1'));
 for(let k=0;k<19;k++)o+=poli([[-.8+k,D+.68],[-.1+k,D+.68],[-.1+k,D+1.52],[-.8+k,D+1.52]],'',sf('c2'));
 for(let k=0;k<11;k++)o+=poli([[W+.68,-.8+k],[W+1.52,-.8+k],[W+1.52,-.1+k],[W+.68,-.1+k]],'',sf('c2'));
 o+=ipe(-1.7,1.2,.95,'#ffc72e')+ipe(-1.8,5.4,1.1,'#f277b4')+ipe(3.4,-1.8,.9,'#f277b4')+ipe(8.6,-1.9,1.05,'#ffc72e')+poste(-1.5,3.4)+poste(6,-1.5);
 // base e paredes de fundo
 o+=caixa(-.18,-.18,-.12,W+.36,D+.36,.12,'#4a3a8c');
 o+=poli([[0,0],[W,0],[W,0,h],[0,0,h]],m)+poli([[0,0],[0,D],[0,D,h],[0,0,h]],tom(m,.86));
 o+=poli([[-.18,-.18,h],[W,-.18,h],[W,0,h],[0,0,h],[0,D,h],[-.18,D,h]],'#ffffff');
 for(const x of[2.5,6.2,10,14.6])o+=quadroY(x,.85,1.5,.85,'',sf('j1'))+quadroY(x+.08,.93,.63,.69,'',sf('j2'))+quadroY(x+.79,.93,.63,.69,'',sf('j2'));
 for(const y of[1.4,5.4,7])o+=quadroX(y,.85,1.2,.85,'',sf('j1'))+quadroX(y+.08,.93,.48,.69,'',sf('j2'))+quadroX(y+.64,.93,.48,.69,'',sf('j2'));
 for(const s of salas)o+=poli([[s.i*S,s.j*S],[(s.i+1)*S,s.j*S],[(s.i+1)*S,(s.j+1)*S],[s.i*S,(s.j+1)*S]],s.cor)+poli([[s.i*S+.7,s.j*S+.8],[(s.i+1)*S-.7,s.j*S+.8],[(s.i+1)*S-.7,(s.j+1)*S-.8],[s.i*S+.7,(s.j+1)*S-.8]],tom(s.cor,1.1));
 for(const s of[...salas].sort((a,b)=>a.i+a.j-b.i-b.j||a.j-b.j)){
  const X=s.i*S,Y=s.j*S,g='#f4efff';
  if(s.i)o+=caixa(X-.06,Y,0,.12,1.5,.8,g)+caixa(X-.06,Y+2.7,0,.12,1.7,.8,g);
  if(s.j)o+=caixa(X,Y-.06,0,1.5,.12,.8,g)+caixa(X+2.7,Y-.06,0,1.7,.12,.8,g);
  const it=moveis[s.id].map(([a,b,c])=>[a+b,c]);
  for(const a of equipe)if(a.sala===s.id){it.push([a.x+a.y,pessoa(a)],[a.x+a.y+.6,mesa(a)])}
  o+=it.sort((a,b)=>a[0]-b[0]).map(q=>q[1]).join('');
 }
 o+=caixa(0,D,0,W,.12,.22,m)+caixa(W,0,0,.12,D+.12,.22,m);
 const anda=false,P0=[[-1.2,D+1.15],[W+1.15,D+1.15],[W+1.15,-1.2]].map(q=>pt(...q)).join(' L');
 o+=`<g ${anda?'':`transform="translate(${iso(6,D+1.15)})"`}><g transform="scale(1.05)"><ellipse cy="1" rx="19" ry="5" fill="#000" opacity=".22"/>${[-11,-7,8,12].map(x=>`<path class="pata" d="M${x}-12V0" stroke="#b87432" stroke-width="4" stroke-linecap="round"/>`).join('')}<path class="rabo" d="M-14-18Q-24-22-21-31" stroke="#d58c42" stroke-width="4.5" fill="none" stroke-linecap="round"/><rect x="-16" y="-23" width="32" height="13" rx="6.5" fill="#e09a4f"/><path d="M8-20L13-32H22L30-26 29-21 20-19 15-14Z" fill="#e09a4f"/><path d="M13-32L9-23 15-24Z" fill="#a9622a"/><circle cx="21" cy="-27" r="1.5" fill="#1a1033"/><circle cx="29.5" cy="-24.5" r="1.9" fill="#1a1033"/><path d="M11-22L15-14" stroke="#7c3aed" stroke-width="3.4"/></g>${anda?`<animateMotion dur="55s" repeatCount="indefinite" path="M${P0}"/>`:''}</g>`;
 o+=ipe(W+1.9,2.2,.85,'#ffc72e')+ipe(3,D+1.9,.8,'#ffc72e')+ipe(W+1.75,D+1.75,.9,'#f277b4')+poste(8,D+1.9)+poste(W+1.9,5.8);
 window.PREDIO=o;
}
