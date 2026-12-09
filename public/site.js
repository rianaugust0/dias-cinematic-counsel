/* Original interaction script of the Dias Advocacia site: widgets, menu, forms. */
(()=>{
/* ===== dados do escritório ===== */
const WA='5562999068812';
const IG='';   /* ex.: 'diasadvocacia' (vazio esconde os botões do Instagram) */
const OAB='OAB/GO 39.873';  /* ex.: 'OAB/GO 00.000' (vazio esconde a linha da OAB) */
const ex={},call=n=>{ex[n]&&ex[n]()};
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
if('scrollRestoration' in history)history.scrollRestoration='manual';
const mob=matchMedia('(max-width:980px)'),fine=matchMedia('(hover:hover) and (pointer:fine)'),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const wa=t=>`https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
$$('[data-wa]').forEach(a=>{a.href=wa(a.dataset.wa);a.target='_blank';a.rel='noopener'});
if(IG){$$('[data-ig]').forEach(a=>{a.href=`https://www.instagram.com/${IG}/`;a.target='_blank';a.rel='noopener';a.setAttribute('aria-label','Instagram @'+IG)});$$('[data-ig-name]').forEach(s=>s.textContent='@'+IG)}
else{$$('[data-ig],[data-ig-li]').forEach(a=>a.hidden=true)}
if(OAB){$$('[data-oab-txt]').forEach(s=>s.textContent=OAB);$$('[data-oab-foot]').forEach(s=>s.textContent=' · '+OAB)}else $$('[data-oab]').forEach(e=>e.hidden=true);
$('#yr').textContent=new Date().getFullYear();



/* cabeçalho: some ao descer, só volta depois de ~120px subindo seguidos */
const hd=$('#hd');let ly=scrollY;const darks=$$('[data-dark]');
let hUp=0,hDown=0;const H_SHOW=120,H_HIDE=30;
function head(){const y=scrollY,d=y-ly;ly=y;hd.classList.toggle('scrolled',y>30);
  if(d>0){hDown+=d;hUp=0}else if(d<0){hUp-=d;hDown=0}
  if(document.body.classList.contains('menu-open')||y<300)hd.classList.remove('hide');
  else if(hDown>H_HIDE&&y>500)hd.classList.add('hide');
  else if(hUp>H_SHOW)hd.classList.remove('hide');
  let dk=false;for(const s of darks){const r=s.getBoundingClientRect();if(r.top<=40&&r.bottom>40){dk=true;break}}
  hd.classList.toggle('on-dark',dk)}
const burger=$('#burger');
burger.onclick=()=>{const o=document.body.classList.toggle('menu-open');burger.setAttribute('aria-expanded',o);burger.setAttribute('aria-label',o?'Fechar menu':'Abrir menu')};
$$('#mmenu a').forEach(a=>a.addEventListener('click',()=>{document.body.classList.remove('menu-open');burger.setAttribute('aria-expanded',false)}));
addEventListener('keydown',e=>{if(e.key==='Escape')document.body.classList.remove('menu-open')});

/* revelar */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15});
$$('.rv,.cta,.mani').forEach(e=>io.observe(e));

/* ===== áreas: índice + foto que segue o cursor ===== */
if($("#aps")){
const aps=$('#aps');
const apEls=$$('.ap',aps);let apI=0,apUser=false,apT=null;
function apSize(){const W=aps.clientWidth-20,ow=Math.round(W*2.6/4.6);aps.style.setProperty('--ow',mob.matches?'100%':ow+'px');
  apEls.forEach(a=>{const r=$('.frm rect',a),w=a.clientWidth,h=a.clientHeight;r.setAttribute('width',Math.max(0,(mob.matches?w:ow)-29));r.setAttribute('height',Math.max(0,h-29));
    if(!mob.matches)$('.fin',a).style.width=ow+'px'})}
function apSet(i){if(i===apI&&apEls[i].classList.contains('on'))return;apI=i;apEls.forEach((a,j)=>a.classList.toggle('on',j===i))}
function apStop(){apUser=true;clearInterval(apT);apT=null}
apEls.forEach((a,i)=>{
  a.addEventListener('pointerenter',e=>{if(!mob.matches&&e.pointerType!=='touch'){apStop();apSet(i)}});
  a.addEventListener('focus',()=>{if(!mob.matches)apSet(i)});
  let mq=null;a.addEventListener('pointermove',e=>{if(mq)return;const x=e.clientX,y=e.clientY;mq=requestAnimationFrame(()=>{mq=null;const r=a.getBoundingClientRect();a.style.setProperty('--mx',(x-r.left)+'px');a.style.setProperty('--my',(y-r.top)+'px')})});
  a.addEventListener('click',e=>{if(e.target.closest('a'))return;apStop();if(mob.matches&&a.classList.contains('on')){a.classList.remove('on');return}apSet(i);
    if(mob.matches)setTimeout(()=>{const t=a.getBoundingClientRect().top;if(t<70||t>innerHeight*.5)scrollTo({top:scrollY+t-90,behavior:'smooth'})},120)});
});
new IntersectionObserver(es=>{const v=es[0].isIntersecting;
  if(v&&!apUser&&!apT&&!mob.matches)apT=setInterval(()=>apSet((apI+1)%apEls.length),5200);else if(!v&&apT){clearInterval(apT);apT=null}},{threshold:.35}).observe(aps);
/* fotos decodificadas antes de a pessoa chegar: o primeiro hover não engasga */
new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){$$('img',aps).forEach(m=>{m.loading='eager';m.decode&&m.decode().catch(()=>{})});o.disconnect()}},{rootMargin:'900px 0px'}).observe(aps);
function apMode(){if(mob.matches)apEls.forEach(a=>a.classList.remove('on'));else apSet(apI)}
ex.apSize=apSize;ex.apMode=apMode;
}

/* ===== os dias contam: folhinha ===== */
if($("#dcTrack")){
const DC=[
 {k:'EMPRESARIAL',y:5,lb:'Empresarial',sh:'5 anos'},
 {k:'TRABALHISTA',y:2,lb:'Trabalho',sh:'2 anos'},
 {k:'CRIMINAL',n:10,u:'c',lb:'Criminal',sh:'10 dias'}];
const MES=['JANEIRO','FEVEREIRO','MARÇO','ABRIL','MAIO','JUNHO','JULHO','AGOSTO','SETEMBRO','OUTUBRO','NOVEMBRO','DEZEMBRO'];
const SEM=['domingo','segunda-feira','terça-feira','quarta-feira','quinta-feira','sexta-feira','sábado'];
const T0=new Date();T0.setHours(12,0,0,0);
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
DC.forEach(f=>{
  if(f.u==='u'){f.days=[new Date(T0)];let x=new Date(T0);while(f.days.length<=f.n){x=addD(x,1);const w=x.getDay();if(w&&w<6)f.days.push(new Date(x))}f.end=f.days[f.n];f.total=f.n}
  else if(f.y){f.end=new Date(T0);f.end.setFullYear(f.end.getFullYear()+f.y);f.total=Math.round((f.end-T0)/864e5)}
  else{f.total=f.n;f.end=addD(T0,f.n)}
  f.at=i=>f.u==='u'?f.days[i]:addD(T0,i)});
const fmtN=n=>n.toLocaleString('pt-BR');
const fmtEnd=d=>`${SEM[d.getDay()]}, ${d.getDate()} de ${MES[d.getMonth()].toLowerCase()} de ${d.getFullYear()}`;
const dcTrack=$('#dcTrack'),dcW=$('#dcW'),dcStage=$('#dcStage'),dcNotes=$('#dcNotes'),dcTabs=$('#dcTabs'),pg=$('#pg'),flPad=$('#flPad');
const cdN=$('#cdN'),rg=$('#rg');
dcTabs.innerHTML=DC.map((f,i)=>`<button type="button" aria-label="Prazo ${i+1}: ${f.k.toLowerCase()}"${i?'':' class="on"'}><i></i></button>`).join('');
const LMAX=Math.log(Math.max(...DC.map(f=>f.total))+1);
$('#cmp').innerHTML=DC.map(f=>`<li><span>${f.lb.toUpperCase()}</span><i style="--w:${(Math.log(f.total+1)/LMAX*100).toFixed(1)}%"></i><em>${f.sh.toUpperCase()}</em></li>`).join('');
const dnotes=$$('.dnote',dcNotes),dtabs=$$('button',dcTabs),cmpLi=$$('#cmp li');
let dcK=-1,dcI=-1,lastTear=0,tearN=0,tears=0;
function page(f,i){const d=f.at(i);
  pg.innerHTML=`<div class="pm"><span>${MES[d.getMonth()]}</span><span>${d.getFullYear()}</span></div><div class="pd${d.getDay()?'':' sun'}">${d.getDate()}</div><div class="pw">${SEM[d.getDay()]}</div><div class="pc"><span>DIA <b>${fmtN(i)}</b></span><span>DE ${fmtN(f.total)}</span></div>`}
function tear(){const now=performance.now();if(now-lastTear<55||tears>6||reduce)return;lastTear=now;tears++;
  const c=pg.cloneNode(true);c.removeAttribute('id');c.classList.add('tear');if(tearN++%2)c.classList.add('r');
  c.addEventListener('animationend',()=>{c.remove();tears--});flPad.appendChild(c)}
function dcPhase(k){dcK=k;const f=DC[k];dcI=-1;
  dnotes.forEach((n,i)=>n.classList.toggle('on',i===k));dtabs.forEach((b,i)=>b.classList.toggle('on',i<=k));cmpLi.forEach((l,i)=>l.classList.toggle('on',i===k));
  $('#dcN').textContent='0'+(k+1);$('#dcL').textContent=f.k;$('#dcPct').textContent='0'+(k+1)+' / 0'+DC.length;
  const un=f.u==='u'?'DIAS ÚTEIS':'DIAS CORRIDOS';$('#cdU').textContent=un;$('#cdU2').textContent=un;$('#cdT').textContent=fmtN(f.total);
  $('#cdEnd').textContent=fmtEnd(f.end);$('#flSt').textContent=f.sh.toUpperCase()+' · '+f.k}
function dcSet(k,fr){if(k!==dcK)dcPhase(k);const f=DC[k];const i=Math.round(fr*f.total);
  if(i!==dcI){if(dcI>=0&&i>dcI)tear();page(f,i);dcI=i;cdN.textContent=fmtN(i)}
  rg.style.setProperty('--f',(i/f.total).toFixed(4));dcStage.classList.toggle('last',i===f.total)}
function dcSize(){const narrow=mob.matches,SW=narrow?360:660,SH=narrow?500:470;
  dcNotes.style.setProperty('--nh',Math.max(...dnotes.map(n=>n.offsetHeight))+'px');
  if(narrow){const side=$('.dc-side').offsetHeight;const avail=innerHeight-78-side-20;dcW.style.setProperty('--dch',Math.max(230,Math.min(avail,(dcW.clientWidth/SW)*SH))+'px')}
  const w=dcW.clientWidth,h=dcW.clientHeight;dcStage.style.setProperty('--s',Math.min(w/SW,h/SH,narrow?1.15:1.3).toFixed(3))}
let dcCur=0,dcTgt=0,dcRun=false;
function dcTarget(){const r=dcTrack.getBoundingClientRect(),tot=dcTrack.offsetHeight-innerHeight;dcTgt=Math.min(1,Math.max(0,-r.top/tot));
  $('#dcBar').style.setProperty('--p',dcTgt.toFixed(3));if(!dcRun&&Math.abs(dcTgt-dcCur)>1e-4){dcRun=true;requestAnimationFrame(dcLoop)}}
function dcApply(p){const x=Math.min(DC.length-.0001,p*DC.length),k=Math.floor(x),u=x-k;let f=Math.min(1,Math.max(0,(u-.06)/.56));f=f*f*(3-2*f);dcSet(k,f)}
function dcLoop(){dcCur+=(dcTgt-dcCur)*.14;if(Math.abs(dcTgt-dcCur)<1e-4)dcCur=dcTgt;dcApply(dcCur);if(dcCur!==dcTgt)requestAnimationFrame(dcLoop);else dcRun=false}
dtabs.forEach((b,i)=>b.onclick=()=>{const tot=dcTrack.offsetHeight-innerHeight;scrollTo({top:dcTrack.offsetTop+tot*(i+.66)/DC.length,behavior:'smooth'})});
dcApply(0);
ex.dcSize=dcSize;ex.dcTarget=dcTarget;
}

/* ===== monte sua pasta ===== */
if($("#pasta")){
/* documento: [nome, por que ajuda, 1 = só se tiver] */
const PT=[
 {a:'Empresarial',s:[
  ['Quero assessoria jurídica mensal',[['Contrato social e alterações','Atividade, sócios e como a empresa foi constituída.'],['CNPJ e alvarás','Mostram a situação regular da empresa.'],['Contratos que a empresa usa','Com clientes, fornecedores e colaboradores.'],['Principais preocupações','Os temas a tratar: cobranças, equipe, contratos.'],['Processos em andamento','Se houver, para acompanhar junto.',1]]],
  ['Preciso de um contrato',[['Dados das partes','Nome, CNPJ ou CPF e endereço de cada lado.'],['O que foi combinado','Valores, prazos, entregas e forma de pagamento.'],['Modelo ou contrato antigo','Ajuda a aproveitar o que já funciona.',1],['Conversas e propostas','Registram o que foi acertado fora do papel.',1]]],
  ['A empresa tem ação em andamento',[['Citação ou intimação','Mostra o processo e o prazo para responder.'],['Número do processo','Para acessar os autos completos.'],['Contrato social','Comprova quem representa a empresa.'],['Contratos e documentos do caso','Relacionados ao objeto da ação.'],['Conversas e e-mails','Registram o que foi dito ou combinado.',1]]]]},
 {a:'Trabalhista',s:[
  ['Sou empresa e preciso de orientação',[['Contrato social','Atividade, sócios e porte da empresa.'],['Contratos de trabalho','Dos colaboradores registrados e prestadores.'],['Folha e registros de ponto','Base para conferir jornada e pagamentos.'],['Regulamentos internos','Regras de RH já adotadas.',1]]],
  ['Minha empresa foi processada',[['Notificação ou citação','Mostra o processo e o prazo para a defesa.'],['Contrato de trabalho e rescisão','O que foi combinado e o que foi pago.'],['Recibos e folha de pagamento','Provam salários, adicionais e descontos.'],['Registros de ponto','Respondem pedidos de horas extras.',1],['Advertências e atestados','Histórico do colaborador.',1]]],
  ['Fui demitido(a)',[['Carteira de trabalho','Pode ser a digital, pelo aplicativo do governo.'],['Termo de rescisão (TRCT)','Mostra o que foi pago na saída.'],['Contracheques','Salário, adicionais e descontos mês a mês.'],['Extrato do FGTS','Mostra se os depósitos foram feitos.'],['Registros de ponto','Para conferir horas extras.',1]]],
  ['Horas extras não pagas',[['Contracheques','Mostram o que foi pago como hora extra.'],['Registros de ponto','Cartões, aplicativo ou relatórios.',1],['Mensagens com horários','Conversas que mostram o horário real.',1],['Nomes de colegas','Testemunhas da sua jornada.',1]]]]},
 {a:'Criminal',s:[
  ['Eu ou um familiar foi preso',[['Documento com foto do preso','Para identificação.'],['Comprovante de residência','Costuma ser solicitado em pedidos relacionados à liberdade.'],['Comprovante de trabalho','Carteira, contracheque ou declaração do empregador.'],['Auto de prisão ou boletim','O que a polícia registrou sobre o fato.',1],['Contatos de testemunhas','Quem viu o que aconteceu ou conhece a pessoa.',1]]],
  ['Recebi intimação ou citação',[['A intimação ou o mandado','Mostra o processo, o prazo e o que foi pedido.'],['Documento com foto','Para identificação e procuração.'],['Boletim de ocorrência','Se houver, ajuda a entender a acusação.',1],['Mensagens, fotos e provas','Registros relacionados aos fatos.',1],['Nomes de testemunhas','Pessoas que presenciaram os fatos.',1]]],
  ['Quero recorrer de uma condenação',[['A sentença','O que o juiz decidiu e por quê.'],['Número do processo','Para acessar os autos completos.'],['Documento com foto','Para identificação e procuração.'],['Provas do processo','O que já foi apresentado pela defesa.',1]]]]}];
const ptSec=$('#pasta'),ptTabs=$('#ptTabs'),ptSits=$('#ptSits'),pfDocs=$('#pfDocs'),pf=$('#pf'),ptW=$('#ptW'),ptStage=$('#ptStage');
let ptA=-1,ptS=-1,ptGot=new Set(),ptUser=false,ptTour=null,ptSeen=false;
ptTabs.innerHTML=PT.map((x,i)=>`<button type="button" class="pt-tab" role="tab" data-i="${i}"><small>0${i+1}</small><span>${x.a}</span><em>${x.s.length} SITUAÇÕES</em></button>`).join('');
const ptTabEls=$$('.pt-tab',ptTabs);
function ptArea(i,auto){ptA=i;ptTabEls.forEach((t,j)=>{t.classList.toggle('on',j===i);t.setAttribute('aria-selected',j===i)});
  ptSits.innerHTML=`<small>QUAL É A SUA SITUAÇÃO?</small>`+PT[i].s.map((s,j)=>`<button type="button" class="pt-sit" data-j="${j}" style="animation-delay:${j*.07}s"><i></i>${s[0]}</button>`).join('');
  if(mob.matches&&!auto){const t=ptTabEls[i];ptTabs.scrollTo({left:t.offsetLeft-20,behavior:'smooth'})}
  ptSit(0)}
function ptDocsY(n){const top=74,step=n>4?40:48;return k=>top+k*step}
function ptSit(j){ptS=j;ptGot=new Set();$$('.pt-sit',ptSits).forEach((b,k)=>b.classList.toggle('on',k===j));
  const docs=PT[ptA].s[j][1];
  $$('.pd',pfDocs).forEach(d=>{if(d.classList.contains('out'))return;d.classList.add('out');setTimeout(()=>d.remove(),720)});
  const Y=ptDocsY(docs.length);
  docs.forEach((d,k)=>{const el=document.createElement('div');el.className='pd in-start';el.dataset.k=k;
    el.style.setProperty('--y',Y(k)+'px');el.style.setProperty('--x',((k%2?1:-1)*3)+'px');el.style.setProperty('--r',(k%2?.45:-.4)+'deg');el.style.zIndex=10+k;
    el.innerHTML=`<div class="ph"><span class="ck"></span><b>${d[0]}</b>${d[2]?'<small>SE TIVER</small>':''}</div><p class="why">${d[1]}</p><div class="ls"><i></i><i style="width:86%"></i><i style="width:64%"></i></div><span class="sg">SEPARADO</span>`;
    el.addEventListener('click',()=>{ptStopTour();el.classList.toggle('got');el.classList.contains('got')?ptGot.add(k):ptGot.delete(k);ptUpd()});
    pfDocs.appendChild(el);
    setTimeout(()=>{void el.offsetWidth;el.classList.remove('in-start')},260+k*140)});
  $('#pfLb').textContent=PT[ptA].s[j][0];
  ptSec.classList.remove('swap');void ptSec.offsetWidth;ptSec.classList.add('swap');ptUpd()}
function ptMsg(){const s=PT[ptA].s[ptS];return['*Minha pasta de atendimento (site)*',`*Área:* ${PT[ptA].a}`,`*Situação:* ${s[0]}`,'',...s[1].map((d,k)=>`${ptGot.has(k)?'✅':'⬜'} ${d[0]}${ptGot.has(k)?'':' (ainda não tenho)'}`)].join('\n')}
function ptUpd(){const n=PT[ptA].s[ptS][1].length,g=ptGot.size;
  $('#ptN').textContent=g;$('#ptT').textContent=n;$('#ptBar').style.setProperty('--p',(g/n).toFixed(3));
  $('#pfCt').textContent=`${n} DOCUMENTOS · ${g} SEPARADO${g===1?'':'S'}`;
  ptSec.classList.toggle('full',g===n);$('#ptWa').href=wa(ptMsg())}
function ptStopTour(){ptUser=true;clearInterval(ptTour);ptTour=null}
ptTabs.addEventListener('click',e=>{const t=e.target.closest('.pt-tab');if(!t)return;ptStopTour();ptArea(+t.dataset.i)});
ptSits.addEventListener('click',e=>{const b=e.target.closest('.pt-sit');if(!b)return;ptStopTour();if(+b.dataset.j!==ptS)ptSit(+b.dataset.j)});
$('#ptCopy').onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(ptMsg().replace(/\*/g,'')).then(()=>{$('#ptCopy').textContent='Copiada ✓';setTimeout(()=>$('#ptCopy').textContent='Copiar lista',2200)})};
$('#ptWa').addEventListener('click',ptStopTour);
if(fine.matches){ptW.addEventListener('pointermove',e=>{const r=ptW.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
  pf.style.setProperty('--ry',(x*9).toFixed(2)+'deg');pf.style.setProperty('--rx',(-y*7).toFixed(2)+'deg');ptW.style.setProperty('--mx',(e.clientX-r.left)+'px');ptW.style.setProperty('--my',(e.clientY-r.top)+'px')});
  ptW.addEventListener('pointerleave',()=>{pf.style.setProperty('--ry','0deg');pf.style.setProperty('--rx','0deg')})}
function ptSize(){const SW=mob.matches?380:600,SH=480,w=ptW.clientWidth;const s=Math.min(w/SW,1.12);ptStage.style.setProperty('--s',s.toFixed(3));ptW.style.setProperty('--pth',Math.round(SH*s+30)+'px')}
/* passeio automático: troca de situação até a pessoa mexer */
function ptStep(){let a=ptA,j=ptS+1;if(j>=PT[a].s.length){a=(a+1)%PT.length;ptArea(a,true)}else ptSit(j)}
new IntersectionObserver(es=>{const v=es[0].isIntersecting;
  if(v){if(!ptSeen){ptSeen=true;ptArea(0,true)}if(!ptUser&&!ptTour)ptTour=setInterval(ptStep,5600)}
  else if(ptTour){clearInterval(ptTour);ptTour=null}},{threshold:.3}).observe(ptW);
ex.ptSize=ptSize;
}

/* ===== manifesto ===== */
if($("#maniT")){
const words=$$('#maniT .w'),mt=$('#maniT');
function manif(){const r=mt.getBoundingClientRect(),vh=innerHeight;const p=Math.min(1,Math.max(0,(vh*.85-r.top)/(r.height+vh*.35)));const n=Math.round(p*words.length);words.forEach((w,i)=>w.classList.toggle('lit',i<n))}
ex.manif=manif;
}

/* ===== formulário ===== */
if($("#optArea")){
const FA=[
 ['Empresarial',['Quero assessoria jurídica mensal para a empresa','Preciso de uma assessoria jurídica isolada','Contratos com clientes, fornecedores ou colaboradores','Quero prevenir problemas jurídicos na empresa','A empresa tem ação judicial em andamento','Outro assunto empresarial']],
 ['Trabalhista',['Sou empresa e preciso de orientação trabalhista','Minha empresa foi processada por ex-colaborador','Fui demitido(a) e tenho dúvidas sobre as verbas','Horas extras ou verbas não pagas','Acidente ou doença do trabalho','Outro assunto trabalhista']],
 ['Criminal',['Eu ou um familiar foi preso','Recebi intimação para depor','Recebi citação em processo criminal','Quero recorrer de uma condenação','Outro assunto criminal']],
 ['Outro assunto',['Ainda não sei qual é o assunto','Gostaria de orientação inicial','Outro assunto']]];
const MODS=['Presencial, com hora marcada','Online (WhatsApp / vídeo)'];
const STS=['Ainda não existe processo','Já existe processo em andamento','Recebi notificação, citação ou intimação','Tenho prazo ou audiência marcada','Não sei dizer'];
const st={area:null,ass:null,st:null,mod:null};let step=1;
const opt=(t,i)=>`<button type="button" class="opt" data-i="${i}" aria-pressed="false"><i></i>${t}</button>`;
$('#optArea').innerHTML=FA.map((a,i)=>opt(a[0],i)).join('');
$('#optSt').innerHTML=STS.map(opt).join('');
$('#optMod').innerHTML=MODS.map(opt).join('');
function pick(box,key,cb){box.addEventListener('click',e=>{const b=e.target.closest('.opt');if(!b)return;$$('.opt',box).forEach(o=>o.setAttribute('aria-pressed',o===b));st[key]=b.textContent.trim();cb&&cb(+b.dataset.i);ficha();valid()})}
pick($('#optArea'),'area',i=>{st.ass=null;$('#optAss').innerHTML=FA[i][1].map(opt).join('');$('#q2').textContent=`${FA[i][0]}: escolha a opção mais próxima.`});
pick($('#optAss'),'ass');pick($('#optSt'),'st');pick($('#optMod'),'mod');
const maskTel=v=>{v=v.replace(/\D/g,'').slice(0,11);if(v.length<3)return v;if(v.length<7)return`(${v.slice(0,2)}) ${v.slice(2)}`;if(v.length<11)return`(${v.slice(0,2)}) ${v.slice(2,6)}-${v.slice(6)}`;return`(${v.slice(0,2)}) ${v.slice(2,3)} ${v.slice(3,7)}-${v.slice(7)}`};
$('#tel').addEventListener('input',e=>{e.target.value=maskTel(e.target.value);ficha();valid()});
['relato','nome','cid'].forEach(id=>$('#'+id).addEventListener('input',()=>{ficha();valid()}));
$('#lgpd').addEventListener('change',valid);
const last={};
function setF(id,v){const el=$('#'+id);const t=v||'—';if(el.textContent===t)return;el.textContent=t;el.classList.toggle('empty',!v);if(v&&last[id]!==v){el.classList.remove('tp');void el.offsetWidth;el.classList.add('tp')}last[id]=v}
function ficha(){setF('fA',st.area);setF('fS',st.ass);setF('fT',st.st);const r=$('#relato').value.trim();setF('fR',r.length>140?r.slice(0,140)+'…':r);setF('fN',$('#nome').value.trim());
  const c=[$('#tel').value,$('#cid').value.trim()].filter(Boolean).join(' · ');setF('fC',c);setF('fM',st.mod)}
function valid(){let ok=false;
  if(step===1)ok=!!st.area;else if(step===2)ok=!!st.ass;else if(step===3)ok=!!st.st;else if(step===4)ok=true;
  else if(step===5)ok=$('#nome').value.trim().length>1&&$('#tel').value.replace(/\D/g,'').length>=10&&$('#lgpd').checked;
  $('#fNext').disabled=!ok}
function show(n,back){$$('.fstep').forEach(s=>s.classList.remove('on','bk'));const el=$(`.fstep[data-step="${n}"]`);el.classList.add('on');if(back)el.classList.add('bk');
  step=n;$('#fLbl').textContent=`PASSO ${n} DE 5`;$('#fBar').style.setProperty('--p',n/5);$('#fBack').classList.toggle('v',n>1);
  $('#fNext').innerHTML=n===5?'<svg><use href="#i-wa"/></svg>Enviar pelo WhatsApp':'Continuar <span class="ar">→</span>';valid()}
function msg(){const r=$('#relato').value.trim();return['*Ficha de atendimento (site)*',`*Assunto:* ${st.area}`,`*Situação:* ${st.ass}`,`*Hoje:* ${st.st}`,r?`*Relato:* ${r}`:'',`*Nome:* ${$('#nome').value.trim()}`,`*Telefone:* ${$('#tel').value}`,$('#cid').value.trim()?`*Cidade:* ${$('#cid').value.trim()}`:'',st.mod?`*Prefere:* ${st.mod}`:''].filter(Boolean).join('\n')}
$('#fNext').onclick=()=>{if(step<5){show(step+1);if(mob.matches)$('#fbox').scrollIntoView({behavior:'smooth',block:'start'});return}
  const u=wa(msg());$('#waAgain').href=u;window.open(u,'_blank','noopener');
  $$('.fstep').forEach(s=>s.classList.remove('on'));$('#fnav').style.display='none';$('#doneMsg').classList.add('on');$('#fLbl').textContent='FICHA PRONTA';$('#fBar').style.setProperty('--p',1);$('#ficha').classList.add('sent')};
$('#fBack').onclick=()=>{if(step>1)show(step-1,true)};
$('#copyBtn').onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(msg().replace(/\*/g,'')).then(()=>{$('#copyBtn').textContent='Copiada ✓'})};
$('#restart').onclick=()=>{Object.keys(st).forEach(k=>st[k]=null);$$('.opt').forEach(o=>o.setAttribute('aria-pressed','false'));$('#optAss').innerHTML='';['relato','nome','tel','cid'].forEach(id=>$('#'+id).value='');$('#lgpd').checked=false;
  $('#doneMsg').classList.remove('on');$('#fnav').style.display='';$('#ficha').classList.remove('sent');$('#copyBtn').textContent='Copiar ficha';ficha();show(1)};
$('#fDate').textContent=new Date().toLocaleDateString('pt-BR');
show(1);

}

/* ===== mapa (só perto da tela) ===== */
const map=$('#map');
if(map)new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){const f=document.createElement('iframe');f.src=map.dataset.src;f.loading='lazy';f.title='Mapa da região de atendimento';f.referrerPolicy='no-referrer-when-downgrade';$('#mwin').appendChild(f);o.disconnect()}},{rootMargin:'300px'}).observe(map);

/* ===== botões flutuantes ===== */
const waF=$('#waF'),mbar=$('#mbar'),ctaEl=$('#contato'),dcT=$('#dcTrack');
function floaters(){const y=scrollY,show=y>innerHeight*.7;const r=ctaEl.getBoundingClientRect();const inCta=r.top<innerHeight*.8&&r.bottom>0;
  const r2=dcT&&dcT.getBoundingClientRect();const inDc=!!r2&&r2.top<0&&r2.bottom>innerHeight;
  waF.classList.toggle('on',show&&!inCta&&!inDc);mbar.classList.toggle('on',show&&!inCta&&!inDc)}

/* ===== laço de rolagem ===== */
let tick=false;
function onScroll(){if(tick)return;tick=true;requestAnimationFrame(()=>{tick=false;head();call('dcTarget');call('manif');floaters()})}
addEventListener('scroll',onScroll,{passive:true});
let lastMob=mob.matches;
addEventListener('resize',()=>{call('dcSize');call('apSize');call('ptSize');if(mob.matches!==lastMob){lastMob=mob.matches;call('apMode')}onScroll()});
call('apMode');call('apSize');call('ptSize');call('dcSize');call('dcTarget');call('manif');head();floaters();
requestAnimationFrame(()=>document.body.classList.add('is-loaded'));
document.fonts&&document.fonts.ready.then(()=>{call('dcSize');call('apSize');call('ptSize');call('dcTarget')});
})();

/* ===== precarga das fotos (PADRÃO DE TODO SITE, regra do §0 do playbook; 11/11/2026, pedido: as fotos demoravam 1 ou 2 s para aparecer ao rolar ou deslizar) =====
   O loading="lazy" do navegador só busca a foto quando ela está perto da tela, e nunca busca a que está fora na horizontal
   (carrosséis). Aqui: (1) quem está a até 2500 px da tela carrega já; (2) as demais, 3 s depois da abertura, vêm em segundo plano,
   duas por vez, na ordem da página, e são decodificadas na hora, para aparecerem inteiras no primeiro quadro em que entrarem.
   Limite de peso: a fila de fundo PARA quando as fotos já baixadas somam ORC (2,5 MB; 1,2 MB em 3G) e nem começa com "economizar dados"
   ou 2G; as que sobrarem seguem no carregamento normal (passo 1 e o lazy do navegador).
   A lista de fotos é refeita 3 s depois do load (pega as que o script do site cria depois da abertura, como carrosséis montados por JS);
   foto sem src (que o script do site preenche depois) fica fora da fila, porque o load dela nunca dispara e a vaga ficaria presa por 5 s. */
{const cn=navigator.connection||{},slow=cn.saveData||/^(slow-)?2g$/.test(cn.effectiveType||''),ORC=(cn.effectiveType==='3g'?1.2:2.5)*1048576;
const peso=()=>performance.getEntriesByType('resource').reduce((s,r)=>s+(r.initiatorType==='img'?(r.transferSize||r.encodedBodySize||0):0),0);
const lz=()=>[...document.querySelectorAll('img[loading="lazy"]')].filter(i=>i.getAttribute('src')||i.getAttribute('srcset'));
const go=i=>{if(i.loading==='lazy')i.loading='eager'};
const dec=i=>{if(i.decode)i.decode().catch(()=>{})};
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const i=e.target;io.unobserve(i);go(i);if(i.complete)dec(i);else i.addEventListener('load',()=>dec(i),{once:true})}}),{rootMargin:'2500px 0px 2500px 0px'});
const vistas=new WeakSet(),obs=()=>lz().forEach(i=>{if(!vistas.has(i)){vistas.add(i);io.observe(i)}});
obs();
let q=null,busy=0;
const pump=()=>{if(!q)q=lz();while(busy<2&&q.length){
  if(peso()>=ORC){q.length=0;break}   /* orçamento de peso esgotado: o resto fica no carregamento normal */
  const i=q.shift();if(i.loading!=='lazy'||(i.complete&&i.naturalWidth>0))continue;   /* já veio (pelo navegador ou pelo passo 1) */
  busy++;let fin=false;const done=()=>{if(fin)return;fin=true;busy--;dec(i);pump()};
  i.addEventListener('load',done,{once:true});i.addEventListener('error',done,{once:true});setTimeout(done,5000);go(i)}};   /* o tempo de 5 s livra a vaga se a foto não responder */
const start=()=>setTimeout(()=>{obs();'requestIdleCallback' in window?requestIdleCallback(pump,{timeout:2000}):pump()},3000);
if(!slow){if(document.readyState==='complete')start();else addEventListener('load',start,{once:true})}
}
