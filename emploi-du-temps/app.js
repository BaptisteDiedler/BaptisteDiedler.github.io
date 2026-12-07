const H0=7,H1=22,PX=48,COLORS=['#2d4de0','#0f9d8a','#d9822b','#c2417a','#7a4fd6','#4b8f2a','#d6334a','#5b6478'];
const JOURS=['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'];
const $=id=>document.getElementById(id);
let user=null,acts=[],weekStart=null,mode='login',colEls=[],suppress=false;

/* ---------- apparence ---------- */
const mq=matchMedia('(prefers-color-scheme: dark)');
let look=Object.assign({mode:'auto',style:'modern'},lsGet('edt_look',{}));
const theme=()=>look.mode==='auto'?(mq.matches?'dark':'light'):look.mode;
function applyLook(){const r=document.documentElement;r.dataset.theme=theme();r.dataset.style=look.style}
if(mq.addEventListener)mq.addEventListener('change',()=>{if(look.mode==='auto')applyLook()});
applyLook();
function openLook(){
  const md=$('md');md.classList.remove('hide');
  const pv=(v,t)=>'<button class="opt" data-v="'+v+'"><div class="pv" data-style="'+v+'" data-theme="'+theme()+'"><i style="width:55%"></i><i style="width:88%"></i><i style="width:42%"></i></div><span>'+t+'</span></button>';
  md.innerHTML='<div class="card" role="dialog" aria-modal="true"><h1 style="font-size:22px">Apparence</h1><label>Style</label><div class="opts" id="o_s">'+pv('modern','Moderne')+pv('retro','Rétro')+'</div>'
    +'<label>Mode</label><div class="tabs" id="o_m"><button data-v="auto">Auto</button><button data-v="light">Clair</button><button data-v="dark">Sombre</button></div>'
    +'<p class="hint">Auto suit le réglage clair ou sombre de votre appareil. Le choix est mémorisé sur cet ordinateur.</p><div class="acts"><button class="btn p" id="o_x">Terminé</button></div></div>';
  const mark=()=>{
    md.querySelectorAll('#o_s .opt').forEach(b=>b.classList.toggle('on',b.dataset.v===look.style));
    md.querySelectorAll('#o_m button').forEach(b=>b.classList.toggle('on',b.dataset.v===look.mode));
    md.querySelectorAll('.pv').forEach(p=>p.dataset.theme=theme())};
  const save=()=>{lsSet('edt_look',look);applyLook();mark()};
  md.querySelectorAll('#o_s .opt').forEach(b=>b.onclick=()=>{look.style=b.dataset.v;save()});
  md.querySelectorAll('#o_m button').forEach(b=>b.onclick=()=>{look.mode=b.dataset.v;save()});
  const close=()=>{md.classList.add('hide');md.innerHTML=''};
  $('o_x').onclick=close;md.onclick=e=>{if(e.target===md)close()};mark();
}
$('lk').onclick=openLook;$('lookA').onclick=openLook;

/* ---------- stockage (try/catch) ---------- */
function lsGet(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}
const users=()=>lsGet('edt_users',{});
const saveActs=()=>lsSet('edt_acts_'+user,acts);

/* ---------- utilitaires dates ---------- */
const pad=n=>String(n).padStart(2,'0');
const ds=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const pd=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const mondayOf=d=>{const x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return x};
const tm=s=>{const[h,m]=s.split(':').map(Number);return h*60+m};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);

/* ---------- authentification ---------- */
async function hash(p,salt){
  try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(salt+':'+p));
    return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
  catch(e){let h=5381;const s=salt+p;for(let i=0;i<s.length;i++)h=(h*33)^s.charCodeAt(i);return 'x'+(h>>>0).toString(16)}
}
function setMode(m){mode=m;$('tl').classList.toggle('on',m==='login');$('tr').classList.toggle('on',m==='reg');
  $('pw2w').classList.toggle('hide',m==='login');$('regw').classList.toggle('hide',m==='login');$('go').textContent=m==='login'?'Se connecter':'Créer mon compte';$('aerr').textContent=''}
$('tl').onclick=()=>setMode('login');$('tr').onclick=()=>setMode('reg');
async function submitAuth(){
  const name=$('u').value.trim(),pw=$('pw').value,all=users(),key=name.toLowerCase();
  if(!name||!pw){$('aerr').textContent='Entrez un nom d’utilisateur et un mot de passe.';return}
  if(mode==='reg'){
    if(all[key]){$('aerr').textContent='Ce nom d’utilisateur existe déjà.';return}
    if(pw.length<4){$('aerr').textContent='Le mot de passe doit contenir au moins 4 caractères.';return}
    if(pw!==$('pw2').value){$('aerr').textContent='Les mots de passe ne correspondent pas.';return}
    const em=$('em').value.trim();if(em&&!/^\S+@\S+\.\S+$/.test(em)){$('aerr').textContent='L’adresse e-mail n’est pas valide.';return}
    const salt=uid();all[key]={name,salt,h:await hash(pw,salt),set:{email:em,on:$('rem').checked,lead:+$('lead').value,web:true,svc:'',tpl:'',pk:''}};
    if(!lsSet('edt_users',all)){$('aerr').textContent='Impossible d’enregistrer : le stockage du navigateur est indisponible.';return}
    start(key)
  }else{
    const r=all[key];
    if(!r||r.h!==await hash(pw,r.salt)){$('aerr').textContent='Nom d’utilisateur ou mot de passe incorrect.';return}
    start(key)
  }
}
$('go').onclick=submitAuth;
['u','pw','pw2'].forEach(i=>$(i).addEventListener('keydown',e=>{if(e.key==='Enter')submitAuth()}));
function start(key){
  user=key;lsSet('edt_session',key);acts=lsGet('edt_acts_'+key,[]);
  $('who').textContent=users()[key].name;weekStart=mondayOf(new Date());
  $('auth').classList.add('hide');$('app').classList.remove('hide');
  $('pw').value=$('pw2').value='';render();setTimeout(tick,500)
}
$('out').onclick=()=>{try{localStorage.removeItem('edt_session')}catch(e){}user=null;acts=[];
  $('app').classList.add('hide');$('auth').classList.remove('hide');$('u').value='';setMode('login')};

/* ---------- occurrences ---------- */
function occ(a,d){
  const s=ds(d);
  if(a.rep==='none')return a.date===s;
  if(s<a.date)return false;
  if(a.until&&s>a.until)return false;
  if(a.rep==='daily')return true;
  if(a.rep==='weekly')return Math.round((d-pd(a.date))/864e5)%7===0;
  return false
}

/* ---------- rendu ---------- */
function render(){
  const g=$('grid'),days=[...Array(7)].map((_,i)=>addD(weekStart,i)),t=ds(new Date());
  const f=new Intl.DateTimeFormat('fr-CA',{day:'numeric',month:'long'});
  $('title').textContent=f.format(days[0])+' – '+f.format(days[6])+' '+days[6].getFullYear();
  g.innerHTML='';colEls=[];const I=nowInfo(),inW=days.some(d=>ds(d)===t),nh=new Date().getHours();
  const c0=document.createElement('div');c0.className='dh';g.appendChild(c0);
  days.forEach((d,i)=>{const h=document.createElement('div');h.className='dh'+(ds(d)===t?' today':'');
    h.innerHTML=JOURS[i]+'<b>'+d.getDate()+'</b>';g.appendChild(h)});
  const hrs=document.createElement('div');hrs.className='hrs';
  for(let h=H0;h<H1;h++){const x=document.createElement('div');x.textContent=h+' h';if(inW&&h===nh)x.className='ch';hrs.appendChild(x)}
  g.appendChild(hrs);
  let total=0;
  days.forEach(d=>{
    const col=document.createElement('div');col.className='col'+(ds(d)===t?' today':'');col.style.height=(H1-H0)*PX+'px';
    col.onclick=e=>{if(e.target!==col)return;const m=Math.floor((e.offsetY/PX+H0)*2)/2*60;
      openForm({date:ds(d),start:pad(Math.floor(m/60))+':'+pad(m%60),end:pad(Math.min(23,Math.floor(m/60)+1))+':'+pad(m%60)})};
    const list=acts.filter(a=>occ(a,d)).sort((a,b)=>tm(a.start)-tm(b.start));total+=list.length;
    // voies pour chevauchements
    const lanes=[];list.forEach(a=>{let l=lanes.findIndex(e=>e<=tm(a.start));if(l<0){l=lanes.length;lanes.push(0)}lanes[l]=tm(a.end);a._l=l});
    list.forEach(a=>{
      const top=(Math.max(tm(a.start),H0*60)-H0*60)/60*PX,hgt=Math.max(20,(tm(a.end)-Math.max(tm(a.start),H0*60))/60*PX-2),w=100/lanes.length;
      const e=document.createElement('button');e.className='ev'+(a.done?' done':'');
      e.style.cssText=`top:${top}px;height:${hgt}px;left:calc(${a._l*w}% + 2px);width:calc(${w}% - 4px);--c:${a.color}`;
      e.innerHTML='<b></b><span></span><div class="rz"></div>';e.firstChild.textContent=a.title;e.querySelector('span').textContent=a.start+'–'+a.end;
      if(ds(d)===t){if(tm(a.end)<=I.m)e.classList.add('past');else if(a===I.cur){e.classList.add('cur');e.querySelector('span').textContent+=' · en cours'}else if(a===I.nx)e.classList.add('nx')}
      e.onclick=ev=>{ev.stopPropagation();if(!suppress)openForm(a,true)};e.onpointerdown=ev=>startDrag(ev,e,a);col.appendChild(e)});
    if(ds(d)===t){const n=new Date(),m=n.getHours()*60+n.getMinutes();
      if(m>H0*60){const sh=document.createElement('div');sh.className='shade';sh.style.height=(Math.min(m,H1*60)-H0*60)/60*PX+'px';col.appendChild(sh)}
      if(m>=H0*60&&m<H1*60){const l=document.createElement('div');l.className='now';l.style.top=(m-H0*60)/60*PX+'px';l.innerHTML='<span></span>';l.firstChild.textContent=hm(m);col.appendChild(l)}}
    colEls.push(col);g.appendChild(col)
  });
  status();$('msg').textContent=total?'':'Aucune activité cette semaine. Cliquez dans la grille ou sur « + Activité » pour en ajouter une.'
}
/* ---------- glisser-déposer libre : l'activité suit le pointeur, un repère montre la case visée ---------- */
const hm=m=>pad(Math.floor(m/60))+':'+pad(m%60);
let dragging=false;
function startDrag(ev,el,a){
  if(ev.button>0)return;
  const resize=ev.target.classList.contains('rz'),sx=ev.clientX,sy=ev.clientY,s0=tm(a.start),e0=tm(a.end),dur=e0-s0;
  const si=colEls.findIndex(c=>c.contains(el)),sp=el.querySelector('span'),r0=el.getBoundingClientRect();
  let moved=false,ti=si,ns=s0,ne=e0,cx=sx,cy=sy,fly=null,ghost=null,timer=null;
  el.setPointerCapture(ev.pointerId);
  const place=()=>{
    if(resize){const dm=Math.round((cy-sy)/PX*4)*15;ne=Math.min(H1*60,Math.max(s0+15,e0+dm));el.style.height=Math.max(20,(ne-s0)/60*PX-2)+'px';sp.textContent=hm(s0)+'–'+hm(ne);return}
    let i=colEls.findIndex(c=>{const q=c.getBoundingClientRect();return cx>=q.left&&cx<q.right});
    if(i<0)i=cx<colEls[0].getBoundingClientRect().left?0:6;
    const q=colEls[i].getBoundingClientRect(),top=r0.top+(cy-sy)-q.top;
    ns=Math.min(H1*60-dur,Math.max(H0*60,Math.round((H0*60+top/PX*60)/15)*15));ne=ns+dur;ti=i;
    ghost.style.top=(ns-H0*60)/60*PX+'px';ghost.style.height=Math.max(20,dur/60*PX-2)+'px';
    if(ghost.parentNode!==colEls[i])colEls[i].appendChild(ghost);
    ghost.textContent=hm(ns)+'–'+hm(ne);
  };
  const mv=m=>{
    cx=m.clientX;cy=m.clientY;
    if(!moved){
      if(Math.hypot(cx-sx,cy-sy)<5)return;
      moved=true;dragging=true;
      if(resize)el.classList.add('drag');
      else{
        fly=el.cloneNode(true);fly.classList.add('fly');
        fly.style.cssText='position:fixed;left:'+r0.left+'px;top:'+r0.top+'px;width:'+r0.width+'px;height:'+r0.height+'px;--c:'+a.color;
        document.body.appendChild(fly);el.classList.add('lift');
        ghost=document.createElement('div');ghost.className='ghost';
        timer=setInterval(()=>{
          if(cy<70)scrollBy(0,-14);else if(cy>innerHeight-70)scrollBy(0,14);
          const w=document.querySelector('.wrap'),q=w.getBoundingClientRect();
          if(cx<q.left+50)w.scrollLeft-=14;else if(cx>q.right-50)w.scrollLeft+=14;
          place()},30);
      }
    }
    if(fly)fly.style.transform='translate('+(cx-sx)+'px,'+(cy-sy)+'px)';
    place();
  };
  const up=()=>{
    el.removeEventListener('pointermove',mv);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up);
    clearInterval(timer);
    if(!moved)return;
    suppress=true;setTimeout(()=>suppress=false,0);
    const done=()=>{
      if(fly)fly.remove();dragging=false;
      const dd=ti-si;a.start=hm(ns);a.end=hm(ne);
      if(dd&&a.rep!=='daily'){a.date=ds(addD(pd(a.date),dd));if(a.until)a.until=ds(addD(pd(a.until),dd))}
      saveActs();render();tick()
    };
    if(fly){ // l'activité glisse jusqu'à la case visée
      const q=ghost.getBoundingClientRect();
      fly.style.transition='all .14s ease-out';fly.style.transform='none';
      fly.style.left=q.left+'px';fly.style.top=q.top+'px';fly.style.width=q.width+'px';
      setTimeout(done,150);
    }else done();
  };
  el.addEventListener('pointermove',mv);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
}

/* ---------- état de la journée ---------- */
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function nowInfo(){
  const n=new Date(),m=n.getHours()*60+n.getMinutes(),b=new Date(n);b.setHours(0,0,0,0);
  const L=acts.filter(a=>!a.done&&occ(a,b)).sort((x,y)=>tm(x.start)-tm(y.start));
  return{m,L,cur:L.find(a=>tm(a.start)<=m&&m<tm(a.end)),nx:L.find(a=>tm(a.start)>m)};
}
function status(){
  const I=nowInfo(),m=I.m,dur=x=>x<60?x+' min':Math.floor(x/60)+' h'+(x%60?' '+pad(x%60):'');
  const pct=Math.round(Math.min(1,Math.max(0,(m-H0*60)/((H1-H0)*60)))*100);
  $('status').innerHTML=
    '<span>'+(I.cur?'<b>En cours :</b> '+esc(I.cur.title)+' (fin à '+I.cur.end+', encore '+dur(Math.max(1,tm(I.cur.end)-m))+')':'<b>Libre</b> en ce moment')+'</span>'+
    '<span>'+(I.nx?'<b>Ensuite :</b> '+esc(I.nx.title)+' à '+I.nx.start+' (dans '+dur(tm(I.nx.start)-m)+')':'Plus rien de prévu aujourd’hui')+'</span>'+
    '<div class="dbar"><span>Aujourd’hui : '+pct+' % écoulé, il est '+hm(m)+'</span><i><u style="width:'+pct+'%"></u></i></div>';
}

/* ---------- rappels (fenêtre ouverte requise : pas de serveur) ---------- */
const LEADS=[5,10,15,30,60],DEF={email:'',on:false,lead:10,web:true,svc:'',tpl:'',pk:''};
const getSet=()=>Object.assign({},DEF,(users()[user]||{}).set);
const okMail=s=>/^\S+@\S+\.\S+$/.test(s);
const leadOpts=(sel)=>LEADS.map(n=>'<option value="'+n+'"'+(n===sel?' selected':'')+'>'+n+' min avant</option>').join('');
$('lead').innerHTML=leadOpts(10);
function toast(t){const x=document.createElement('div');x.className='toast';x.textContent=t;x.onclick=()=>x.remove();$('toasts').appendChild(x);setTimeout(()=>x.remove(),20000)}
async function sendMail(s,p){
  const r=await fetch('https://api.emailjs.com/api/v1.0/email/send',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({service_id:s.svc,template_id:s.tpl,user_id:s.pk,template_params:p})});
  if(!r.ok)throw new Error((await r.text())||('erreur '+r.status));
}
const mp=(s,a,min,date)=>({to_email:s.email,to_name:(users()[user]||{}).name||'',title:a.title,start:a.start,end:a.end,date,notes:a.notes||'',minutes:String(min),
  message:'Rappel : « '+a.title+' » commence dans '+min+' min, à '+a.start+'.'});
const longDate=d=>new Intl.DateTimeFormat('fr-CA',{dateStyle:'full'}).format(d);
function notify(a,d,s,min){
  const p=mp(s,a,min,longDate(d));
  toast('⏰ '+p.message);
  if(s.web&&'Notification' in window&&Notification.permission==='granted'){try{new Notification('Rappel : '+a.title,{body:p.message})}catch(e){}}
  if(s.email&&s.svc&&s.tpl&&s.pk)sendMail(s,p).catch(e=>toast('E-mail non envoyé : '+(e.message||e)));
}
function tick(){
  if(!user)return;const s=getSet();if(!s.on)return;
  const now=Date.now(),sent=lsGet('edt_sent_'+user,{});let ch=false;
  for(const k in sent)if(now-sent[k]>2*864e5){delete sent[k];ch=true}
  const b=new Date();b.setHours(0,0,0,0);
  [0,1].forEach(i=>{const d=addD(b,i);
    acts.forEach(a=>{
      if(a.done||a.nonotif||!occ(a,d))return;
      const diff=new Date(d.getFullYear(),d.getMonth(),d.getDate(),0,tm(a.start)).getTime()-now,id=a.id+'|'+ds(d)+'|'+a.start;
      if(diff>0&&diff<=s.lead*6e4&&!sent[id]){sent[id]=now;ch=true;notify(a,d,s,Math.max(1,Math.round(diff/6e4)))}
    })});
  if(ch)lsSet('edt_sent_'+user,sent);
}
function openSettings(){
  const s=getSet(),md=$('md');md.classList.remove('hide');
  md.innerHTML=`<div class="card" role="dialog" aria-modal="true"><h1 style="font-size:22px">Rappels</h1>
  <label class="chk"><input type="checkbox" id="s_on"> Activer les rappels avant mes activités</label>
  <label for="s_l">Délai</label><select id="s_l">${leadOpts(s.lead)}</select>
  <label for="s_e">Adresse e-mail</label><input id="s_e" type="email" placeholder="vous@exemple.com">
  <label class="chk"><input type="checkbox" id="s_w"> Notification du navigateur</label>
  <p class="hint">Une alerte apparaît toujours dans l’application quand les rappels sont activés. Vous pouvez aussi exclure une activité dans son formulaire.</p>
  <details style="margin-top:14px"><summary>Envoi des e-mails (EmailJS)</summary>
  <p class="hint">Créez un compte gratuit sur emailjs.com, ajoutez un service e-mail, puis un modèle avec {{to_email}} comme destinataire et {{message}} dans le texte (autres champs : {{title}}, {{date}}, {{start}}, {{end}}, {{notes}}). Collez ensuite les trois identifiants.</p>
  <label for="s_s">Service ID</label><input id="s_s"><label for="s_t">Template ID</label><input id="s_t"><label for="s_k">Public key</label><input id="s_k"></details>
  <div class="err" id="s_m"></div>
  <div class="acts"><button class="btn p" id="s_ok">Enregistrer</button><button class="btn" id="s_te">Envoyer un test</button><span class="sp"></span><button class="btn" id="s_x">Fermer</button></div></div>`;
  $('s_on').checked=s.on;$('s_e').value=s.email;$('s_w').checked=s.web;$('s_s').value=s.svc;$('s_t').value=s.tpl;$('s_k').value=s.pk;
  const close=()=>{md.classList.add('hide');md.innerHTML=''},
    say=(t,ok)=>{const m=$('s_m');m.textContent=t;m.style.color=ok?'var(--ink)':'#d6334a'},
    read=()=>({on:$('s_on').checked,lead:+$('s_l').value,email:$('s_e').value.trim(),web:$('s_w').checked,svc:$('s_s').value.trim(),tpl:$('s_t').value.trim(),pk:$('s_k').value.trim()});
  $('s_x').onclick=close;md.onclick=e=>{if(e.target===md)close()};
  $('s_ok').onclick=()=>{
    const v=read();
    if(v.email&&!okMail(v.email)){say('L’adresse e-mail n’est pas valide.');return}
    if(v.web&&'Notification' in window&&Notification.permission==='default')Notification.requestPermission();
    const all=users();all[user].set=v;
    say(lsSet('edt_users',all)?'Réglages enregistrés.':'Enregistrement impossible : stockage du navigateur indisponible.',true);
  };
  $('s_te').onclick=async()=>{
    const v=read();
    if(!okMail(v.email)){say('Entrez d’abord une adresse e-mail valide.');return}
    toast('⏰ Ceci est un rappel de test.');
    if(!(v.svc&&v.tpl&&v.pk)){say('Alerte de test affichée. Pour tester l’e-mail, renseignez aussi les trois identifiants EmailJS.',true);return}
    say('Envoi en cours…',true);
    const n=new Date();
    try{await sendMail(v,mp(v,{title:'Activité de test',start:hm((n.getHours()*60+n.getMinutes()+10)%1440),end:''},10,longDate(n)));say('E-mail de test envoyé à '+v.email+'.',true)}
    catch(e){say('Échec de l’envoi : '+(e.message||e))}
  };
}
$('rb').onclick=openSettings;
$('prev').onclick=()=>{weekStart=addD(weekStart,-7);render()};
$('next').onclick=()=>{weekStart=addD(weekStart,7);render()};
$('today').onclick=()=>{weekStart=mondayOf(new Date());render()};
$('jump').onchange=e=>{if(e.target.value){weekStart=mondayOf(pd(e.target.value));render()}};
$('add').onclick=()=>{const n=new Date();openForm({date:ds(n),start:pad(Math.min(21,Math.max(H0,n.getHours()+1)))+':00',end:pad(Math.min(22,Math.max(H0,n.getHours()+2)))+':00'})};

/* ---------- formulaire ---------- */
function openForm(a,edit){
  const o=Object.assign({title:'',rep:'none',until:'',notes:'',color:COLORS[0],done:false},a);
  const md=$('md');md.classList.remove('hide');
  md.innerHTML=`<div class="card" role="dialog" aria-modal="true"><h1 style="font-size:22px">${edit?'Modifier l’activité':'Nouvelle activité'}</h1>
  <label for="f_t">Titre</label><input id="f_t" maxlength="80">
  <label for="f_d">Date</label><input id="f_d" type="date">
  <div class="row"><div><label for="f_s">Début</label><input id="f_s" type="time"></div><div><label for="f_e">Fin</label><input id="f_e" type="time"></div></div>
  <label for="f_r">Répétition</label><select id="f_r"><option value="none">Aucune</option><option value="daily">Tous les jours</option><option value="weekly">Toutes les semaines</option></select>
  <div id="f_uw" class="hide"><label for="f_u">Jusqu’au (facultatif)</label><input id="f_u" type="date"></div>
  <label>Couleur</label><div class="cols" id="f_c"></div>
  <label for="f_n">Notes</label><textarea id="f_n" rows="2"></textarea>
  <label class="chk"><input type="checkbox" id="f_x"> Marquer comme terminée</label>
  <label class="chk"><input type="checkbox" id="f_nn"> Pas de rappel pour cette activité</label>
  <div class="err" id="f_err"></div>
  <div class="acts"><button class="btn p" id="f_ok">Enregistrer</button><button class="btn" id="f_cx">Annuler</button><span class="sp"></span>
  ${edit?'<button class="btn" id="f_dup">Dupliquer</button><button class="btn d" id="f_del">Supprimer</button>':''}</div></div>`;
  $('f_t').value=o.title;$('f_d').value=o.date;$('f_s').value=o.start;$('f_e').value=o.end;$('f_r').value=o.rep;$('f_u').value=o.until||'';$('f_n').value=o.notes;$('f_x').checked=!!o.done;$('f_nn').checked=!!o.nonotif;
  let col=o.color;
  COLORS.forEach(c=>{const b=document.createElement('button');b.type='button';b.style.background=c;b.setAttribute('aria-label','Couleur '+c);
    if(c===col)b.className='on';b.onclick=()=>{col=c;[...$('f_c').children].forEach(x=>x.classList.toggle('on',x===b))};$('f_c').appendChild(b)});
  const sync=()=>$('f_uw').classList.toggle('hide',$('f_r').value==='none');sync();$('f_r').onchange=sync;
  const close=()=>{md.classList.add('hide');md.innerHTML=''};
  $('f_cx').onclick=close;md.onclick=e=>{if(e.target===md)close()};
  $('f_t').focus();
  const read=()=>({title:$('f_t').value.trim(),date:$('f_d').value,start:$('f_s').value,end:$('f_e').value,rep:$('f_r').value,
    until:$('f_r').value==='none'?'':$('f_u').value,color:col,notes:$('f_n').value,done:$('f_x').checked,nonotif:$('f_nn').checked});
  $('f_ok').onclick=()=>{
    const v=read();let m='';
    if(!v.title)m='Donnez un titre à l’activité.';else if(!v.date)m='Choisissez une date.';
    else if(!v.start||!v.end||tm(v.end)<=tm(v.start))m='L’heure de fin doit être après l’heure de début.';
    else if(v.until&&v.until<v.date)m='La date de fin de répétition précède la date de début.';
    if(m){$('f_err').textContent=m;return}
    if(edit){Object.assign(acts.find(x=>x.id===a.id),v)}else acts.push(Object.assign({id:uid()},v));
    saveActs();close();weekStart=mondayOf(pd(v.date));render()};
  if(edit){
    $('f_dup').onclick=()=>{const v=read();acts.push(Object.assign({id:uid()},v,{title:v.title+' (copie)',done:false}));saveActs();close();render()};
    let armed=false;$('f_del').onclick=()=>{
      if(!armed){armed=true;$('f_del').textContent=o.rep!=='none'?'Confirmer (toute la série)':'Confirmer';$('f_del').classList.add('on');return}
      acts=acts.filter(x=>x.id!==a.id);saveActs();close();render()}
  }
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('md').classList.contains('hide')){$('md').classList.add('hide');$('md').innerHTML=''}});

/* ---------- export / import ---------- */
$('exp').onclick=()=>{
  const blob=new Blob([JSON.stringify({version:1,activites:acts},null,1)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='emploi-du-temps-'+user+'.json';a.click()};
$('imp').onclick=()=>$('file').click();
$('file').onchange=e=>{
  const f=e.target.files[0];if(!f)return;const r=new FileReader();
  r.onload=()=>{try{const d=JSON.parse(r.result);if(!Array.isArray(d.activites))throw 0;
    d.activites.forEach(a=>{if(a&&a.title&&a.date&&a.start&&a.end)acts.push(Object.assign({rep:'none',color:COLORS[0],notes:'',done:false},a,{id:uid()}))});
    saveActs();render();$('msg').textContent='Import terminé.'}catch(x){$('msg').textContent='Fichier invalide : choisissez un export de cette application.'}};
  r.readAsText(f);e.target.value=''};

/* ---------- reprise de session ---------- */
(function(){const s=lsGet('edt_session',null);if(s&&users()[s])start(s)})();
setInterval(()=>{tick();if(user&&!dragging&&$('md').classList.contains('hide'))render()},20000);
