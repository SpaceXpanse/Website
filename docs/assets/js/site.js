'use strict';
(() => {
const byId = id => document.getElementById(id);
const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const isMain = Boolean(byId('seven'));
const isRod = !isMain && Boolean(byId('specs'));
const headerMenus = all('header details');
headerMenus.forEach(menu => menu.addEventListener('toggle', () => {
  if (menu.open) headerMenus.forEach(other => { if (other !== menu) other.open = false; });
}));
document.addEventListener('click', e => {
  if (!e.target.closest('header details')) headerMenus.forEach(menu => menu.open = false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') headerMenus.forEach(menu => {
    if (menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
  });
});
const legacy = {
  wname:'step1',platform:'step1','use-cases':'who',roadmap:'milestones',status:'milestones',
  contact:'join',research:'map'
};
const rodRoutes = {rod:'top',coin:'top',getrod:'get-rod','get-rod':'get-rod',specs:'specs',miners:'miners','rod-research':'specs',distribution:'distribution',links:'links'};
const rodLegacy = {about:'utility',rod:'top',coin:'top',getrod:'get-rod',contact:'links','rod-research':'specs'};
const privateProjectRoutes = {'project-roddb':'map','project-nsr':'map','project-ugp':'map'};
function resolveHash(raw) {
  if(isMain && Object.hasOwn(rodRoutes,raw)) return {url:'./rod.html#'+rodRoutes[raw]};
  if(isMain) return {id:legacy[raw] || privateProjectRoutes[raw] || raw};
  if(isRod) return {id:rodLegacy[raw] || raw};
  return {id:raw};
}
function selectProject(id) {
  const card = byId(id);
  if (!card || !card.classList.contains('project')) return;
  byId('project-detail').scrollTop=0;
  all('.project').forEach(p => p.classList.toggle('active',p===card));
  all('.chip').forEach(p => {
    if(p.getAttribute('href') === '#'+id) p.setAttribute('aria-current','true');
    else p.removeAttribute('aria-current');
  });
}
function openParents(element) {
  for (let parent = element; parent; parent = parent.parentElement)
    if (parent.tagName === 'DETAILS') parent.open = true;
}
function reveal(raw, opts = {}) {
  const route=resolveHash(raw);
  if(route.url){location.replace(route.url);return;}
  let id=route.id; if(id==='check-case' && byId('check-case')?.hidden)id='demo';
  const target=byId(id);
  if(!target) return;
  if (target.classList.contains('project')) selectProject(id);
  if(id==='demo'){
    if(shownCase!=='game' && byId('example')){
      byId('example').value='game';byId('example').dispatchEvent(new Event('change'));
    }
    target.hidden=false;}
  openParents(target);
  if(id==='map') {byId('map-panel').open=true;selectProject('project-'+first);}
  headerMenus.forEach(menu => menu.open=false);
  if(opts.update && location.hash!=='#'+id) {try{history.pushState(null,'','#'+id);}catch{location.hash=id;}}
  // Maintain a visible selected marker on desktop; still move to the detail on narrow screens.
  if(target.classList.contains('project') && opts.projectClick && matchMedia('(min-width:901px)').matches && !opts.focus && target.getBoundingClientRect){
    const rect=target.getBoundingClientRect();
    if(rect.top>=92 && rect.top<window.innerHeight-120)return;
  }
  requestAnimationFrame(() => {
    if(opts.focus) {
      const focusTarget = target.tagName==='DETAILS' ? target.querySelector('summary') : target;
      if(focusTarget){if(focusTarget.tabIndex<0)focusTarget.tabIndex=-1;focusTarget.focus({preventScroll:true});}
    }
    target.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
  });
}
function currentHash(){try{return decodeURIComponent(location.hash.slice(1));}catch{return '';}}
document.addEventListener('click',e => {
  const anchor=e.target.closest('a[href^="#"]');
  if(!anchor || e.defaultPrevented || e.button!==0 || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
  const raw=anchor.getAttribute('href').slice(1);
  const route=resolveHash(raw);
  if(route.url){e.preventDefault();location.href=route.url;return;}
  if(!byId(route.id)) return;
  e.preventDefault();
  reveal(raw,{update:true,focus:e.detail===0 || !!anchor.closest('dialog'),projectClick:anchor.classList.contains('chip') || anchor.closest('.connections')!==null});
});
window.addEventListener('hashchange',()=>{if(currentHash()) reveal(currentHash());});
window.addEventListener('popstate',()=>{if(currentHash()) reveal(currentHash());});
const paths=window.SPEX_PATHS;
let shownCase='',puzzleReady=false;
const caseLabels={game:'Puzzle',market:'Software delivery',remix:'Colony supply routes',lab:'Landing controllers'};
function configureCheck(type){
  byId('story-picker').value=type;
  byId('case-title').textContent=paths.stories[type][0];
  all('.case-label').forEach(n=>n.textContent=caseLabels[type]);
  if(shownCase===type)return;
  shownCase=type;
  byId('decision-link').hidden=true;
  byId('case-scope').textContent={
    game:'Local puzzle demo. No account, wallet or public score.',
    remix:'Local model of a shared world. No live network or real delivery.',
    market:'Sample invoice log. No billing system is connected.',
    lab:'Sample comparison. These are illustrative runs, not measured controller results.'
  }[type];
  if(type==='game')puzzleDecision();
  byId('check-case').hidden=type==='game';
  byId('demo').hidden=type!=='game';

  const panel=byId('case-inputs');
  panel.replaceChildren();
  byId('case-output').textContent='';
  byId('remix-kit').hidden=type!=='remix';
  byId('evaluate').textContent=type==='remix'?'Plan delivery':type==='lab'?'Compare runs':'Check log';
  if(type==='game')return;
  if(type==='remix'){
    byId('check-title').textContent='Can the truck reach the mine?';
    byId('check-description').textContent='Add your road and plan a trip. Then close the bridge and plan again. Compare the dispatchers’ decisions in step 6.';
    byId('case-limit').textContent='Both dispatchers run in this browser. They check a one-way trip, not a completed delivery. No OpenSpeX receipt is issued.';
    const mine=byId('road-mine'),closed=byId('road-closed'),low=byId('road-low');
    function preview(){
      pending();
      byId('route-log').textContent='Roads on file: '+(mine.checked?3:2)+'. Bridge '+(closed.checked?'closed':'open')+'. Energy: '+(low.checked?8:10)+' units.';
    }
    mine.onchange=closed.onchange=low.onchange=preview;
    byId('case-reset').onclick=()=>{mine.checked=closed.checked=low.checked=false;preview()};
    byId('evaluate').onclick=()=>{
      const roads=[
        {from:'Base',to:'Depot',via:'bridge',cost:4,open:!closed.checked,by:'Ada'},
        {from:'Base',to:'Depot',via:'ridge',cost:7,open:true,by:'Ada'}
      ];
      if(mine.checked)roads.push({from:'Depot',to:'Mine',via:'mine road',cost:3,open:true,by:'you'});
      const budget=low.checked?8:10;
      const routes=roads.flatMap(a=>roads.filter(b=>a.open&&b.open&&a.from==='Base'&&a.to===b.from&&b.to==='Mine')
        .map(b=>({a,b,cost:a.cost+b.cost}))).sort((x,y)=>x.cost-y.cost);
      const best=routes[0];
      let result='No complete route on file. Ada’s roads end at the depot. Add your road to the mine.';
      if(best){
        const {a,b,cost}=best,spare=budget-cost;
        result='Base → Depot via '+a.via+' → Mine. '+a.cost+' + '+b.cost+' = '+cost+' units. '+(spare<0?'Short by '+(-spare)+' units.':spare+(spare===1?' unit left.':' units left.'));
        result+=' Roads mapped by '+a.by+' and '+b.by+'.';
      }
      function dispatch(reserve){
        if(!best)return 'Wait for the missing road record. No route can be checked yet.';
        const required=best.a.cost+best.b.cost+reserve;
        const rule=reserve?' including 2 in reserve':' for the trip';
        return (required<=budget?'Accept. ':'Hold. ')+required+' units needed'+rule+'; the truck has '+budget+'.';
      }
      byId('case-output').textContent=result;
      decision([result,'Arrival only',dispatch(0),'Keep 2 in reserve',dispatch(2)]);
    };
    byId('case-reset').onclick();return;
  }
  const [title,desc,label,rows,limit]=paths.checks[type];
  byId('check-title').textContent=title;
  byId('check-description').textContent=desc;
  byId('case-limit').textContent=limit;
  const field=document.createElement('label'),select=document.createElement('select');
  field.textContent=label;select.className='case-field';
  rows.forEach(([text],i)=>select.add(new Option(text,String(i))));
  field.append(select);panel.append(field);
  function pending(){
    document.querySelector('.decision').hidden=false;
    byId('case-output').textContent='';
    byId('decision-fact').textContent=type==='remix'?'Plan a delivery in step 5 to see what the dispatcher can use.':'Check the selected record in step 5 to see how it affects the decision.';
    byId('review-record').textContent=type==='remix'?'Plan the delivery':'Check the record';
    byId('policy-a').parentElement.hidden=true;
    byId('policy-result').textContent='';
    byId('decision-link').hidden=true;
    byId('review-record').hidden=false;
  }
  select.onchange=pending;
  byId('case-reset').onclick=()=>{select.selectedIndex=0;pending()};
  byId('evaluate').onclick=()=>{
    const row=rows[select.selectedIndex];
    byId('case-output').textContent=row[1];
    decision(row.slice(2));
  };
  pending();
}
function decision(row){
  byId('decision-link').hidden=shownCase==='game';
  byId('review-record').hidden=true;
  byId('policy-a').parentElement.hidden=false;
  const [fact,left,a,right,b]=row;
  document.querySelector('.decision').hidden=false;
  byId('decision-fact').textContent='Sample: '+fact;
  const buttons=[byId('policy-a'),byId('policy-b')];
  function choose(i){
    buttons.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)));
    byId('policy-result').textContent=[a,b][i];
  }
  buttons.forEach((btn,i)=>{btn.textContent=[left,right][i];btn.onclick=()=>choose(i);});
  choose(0);
}


let first='sim';
if(paths && byId('role')) {
  const {roles,examples,copy}=paths,sel=byId('role'),kind=byId('example');
  function changeExample(type) {
    if(!kind || !Object.hasOwn(examples,type)) return;
    kind.value=type;configureCheck(type);
    ['result-title','result-story','result-limit'].forEach((id,i)=>byId(id).textContent=paths.conclusions[type][i]);
    const [title,body,label,href]=paths.stories[type];
    byId('story-title').textContent=title;
    byId('story-body').textContent=body;
    byId('story-go').textContent=label;
    if(sel.value==='anyone'){
      byId('role-action').textContent=type==='game'?'Check the puzzle':type==='remix'?'Plan a delivery':type==='lab'?'Compare runs':'Check the invoice';
      byId('role-action').setAttribute('href',type==='game'?'#demo':'#check-case');
    }
    byId('story-go').setAttribute('href',href);
    all('.example-text').forEach(el=>{el.textContent=examples[type][Number(el.dataset.step)-1];});
    all('.world-image').forEach(el=>{el.src='./assets/img/world/'+type+'-'+el.dataset.stage+'.svg';});
  }
  function preferred(role){
    try{
      const saved=sessionStorage.getItem('sx-example:'+role);
      if(Object.hasOwn(examples,saved))return saved;
    }catch{}
    return roles[role][3];
  }
  function setRole(role) {
    if(!Object.hasOwn(copy,role)) role='anyone';
    const profile=copy[role],row=roles[role];
    sel.value=role;
    all('[data-perspective]').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.perspective===role)));
    all('[data-copy]').forEach(n=>{n.textContent=profile.text[n.dataset.copy];});
    if(isMain){
      first=profile.project;
      const recommended=byId('project-first');
      recommended.setAttribute('href','#project-'+first);
      recommended.textContent='Recommended: '+byId('project-'+first).querySelector('h3').textContent;
      byId('role-action').setAttribute('href',row[2]);
      all('[data-action]').forEach(n=>n.setAttribute('href',profile.startHref));
      byId('faq-source').setAttribute('href',profile.ref);
      byId('faq-source').textContent=profile.ref==='#step5'?'Try the selected example':profile.ref==='#demo'?'Try the demo':profile.ref.startsWith('#project-')?'Project and sources':profile.ref.includes('rod.html')?'Supply details':profile.ref.endsWith('.json')?'Read the manifest':'Read the whitepaper';
      changeExample(preferred(role));
      if(!currentHash().startsWith('project-'))selectProject('project-'+first);
    }
    try{localStorage.setItem('sx-pov',role);}catch{}
  }
  let role='anyone';
  try{const stored=localStorage.getItem('sx-pov');if(Object.hasOwn(roles,stored))role=stored;}catch{}
  setRole(role);
  sel.addEventListener('change',()=>setRole(sel.value));
  all('[data-perspective]').forEach(button=>button.addEventListener('click',()=>{
    setRole(button.dataset.perspective);reveal('top',{update:true});
  }));
  if(kind)for(const chooser of [kind,byId('story-picker')]){
    chooser.addEventListener('change',()=>{changeExample(chooser.value);try{sessionStorage.setItem('sx-example:'+sel.value,chooser.value);}catch{}});
  }
  window.addEventListener('pageshow',e=>{if(e.persisted){try{setRole(localStorage.getItem('sx-pov'));}catch{}}});
}
if(!isMain){document.documentElement.classList.add('js');if(currentHash()) reveal(currentHash());return;}
const steps=all('.step'), expand=byId('toggle-steps');
function expandLabel(){const anyClosed=steps.some(el=>!el.open);expand.textContent=anyClosed?'Expand all':'Collapse all';expand.setAttribute('aria-label',expand.textContent+' seven concepts');}
expand.addEventListener('click',()=>{const open=steps.some(el=>!el.open);steps.forEach(el=>el.open=open);expandLabel();});
steps.forEach(el=>el.addEventListener('toggle',expandLabel));
expandLabel();
// Project details remain readable without JavaScript. Add filtering only after selection succeeds.
selectProject('project-'+first);document.documentElement.classList.add('js');
let registered=false;
all('[data-name]').forEach(btn=>btn.addEventListener('click',()=>{
  const op=btn.dataset.name;
  let message;
  if(op==='reset'){registered=false;message='No name yet.';}
  else if(op==='register'){message=registered?'The demo name is already registered.':'The demo name is now registered to its owner key.';registered=true;}
  else if(!registered)message='Register the demo name first.';
  else if(op==='owner')message='Accepted in this model: the owner key updated the value.';
  else message='Rejected in this model: the other key cannot update the value.';
  byId('name-result').textContent=message;
}));
const relays=[true,true,true];
all('[data-relay]').forEach(btn=>btn.addEventListener('click',()=>{
  const i=Number(btn.dataset.relay);relays[i]=!relays[i];
  btn.setAttribute('aria-pressed',String(relays[i]));btn.textContent='Relay '+String.fromCharCode(65+i)+': '+(relays[i]?'on':'off');
  byId('relay-result').textContent='Relay availability changed. Send a sample message to test.';
}));
byId('send').addEventListener('click',()=>{
 const active=relays.map((r,i)=>r?String.fromCharCode(65+i):null).filter(Boolean);
 byId('relay-result').textContent=active.length?'Delivered in this model through relay '+active.join(', ')+'.':'Not delivered: no shared relay is available.';
});
let traded=false;
all('[data-trade]').forEach(btn=>btn.addEventListener('click',()=>{
  const op=btn.dataset.trade;let msg;
  if(op==='reset'){traded=false;msg='Example offer: one item for 5 demo ROD.';}
  else if(traded){msg='This demo exchange is complete. Reset to try again.';}
  else if(op==='both'){traded=true;msg='Both transfers are accepted together in this model.';}
  else if(op==='cancel'){msg='Neither transfer occurs.';}
  else {msg='Rejected: one transfer cannot complete without the other under this rule.';}
  byId('trade-result').textContent=msg;
}));
const START=[4,1,3,2,0,5], GOAL='1,2,3,4,5,0', ADJ=[[1,3],[0,2,4],[1,5],[0,4],[1,3,5],[2,4]], SOLUTION=[2,4,1,2,5];
function sha256(text) {
  const primes = [];
  for (let n = 2; primes.length < 64; n++) if (primes.every((p) => n % p)) primes.push(n);
  const frac = (x) => ((x % 1) * 4294967296) >>> 0;
  const K = primes.map((p) => frac(Math.cbrt(p)));
  const H = primes.slice(0, 8).map((p) => frac(Math.sqrt(p)));
  const bytes = Array.from(new TextEncoder().encode(text));
  const bits = bytes.length * 8;
  bytes.push(128);
  while (bytes.length % 64 !== 56) bytes.push(0);
  for (let i = 7; i >= 0; i--) bytes.push(Math.floor(bits / Math.pow(256, i)) % 256);
  const rot = (x, n) => (x >>> n) | (x << (32 - n));
  for (let off = 0; off < bytes.length; off += 64) {
    const w = [];
    for (let i = 0; i < 64; i++) {
      if (i < 16) {
        const j = off + i * 4;
        w[i] = ((bytes[j] << 24) | (bytes[j + 1] << 16) | (bytes[j + 2] << 8) | bytes[j + 3]) | 0;
      } else {
        const s0 = rot(w[i - 15], 7) ^ rot(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        const s1 = rot(w[i - 2], 17) ^ rot(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
      }
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const t1 = (h + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
      const t2 = ((rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    [a, b, c, d, e, f, g, h].forEach((v, i) => { H[i] = (H[i] + v) >>> 0; });
  }
  return H.map((v) => ('0000000' + (v >>> 0).toString(16)).slice(-8)).join('');
}
let board=START.slice(), moves=[], claim=0, digest='';
const record=()=> 'slide-3x2|start='+START.join(',')+'|moves='+moves.join(',')+'|claim='+claim;
const solved=()=> board.join(',')===GOAL;
function resetProof(){claim=moves.length;digest=sha256(record());}
function puzzleDecision(){
 if(shownCase!=='game')return;
 if(!puzzleReady||!solved()){decision(paths.decisions.game);return;}
 const matches=sha256(record())===digest;
 if(!matches||claim!==moves.length){
   decision([matches?'The fingerprint matches but the move count is wrong.':'The record no longer matches its fingerprint.',
    'Rank the score','Reject this claim. Restore the record and check it again.',
    'Study the solution','The board still shows a solution. Count the moves independently before using the score.']);
 }else decision(['The board was solved in '+moves.length+' moves.',...paths.decisions.game.slice(1)]);
}
function proofOutput(){
 puzzleDecision();
 byId('claim-line').textContent='Claim: '+claim+' moves. Recorded moves: '+moves.join(' → ')+'.';
 byId('proof-record').textContent='Record: '+record();
 byId('proof-digest').textContent='SHA-256: '+digest;
 byId('proof-result').textContent='';
}
function renderPuzzle(){
 const grid=byId('puzzle');const focus=grid.contains(document.activeElement)?document.activeElement.dataset.tile:null;
 grid.replaceChildren();
 const blank=board.indexOf(0);
 board.forEach((tile,i)=>{
  const button=document.createElement('button');
  button.type='button';button.className='tile'+(tile===0?' blank':'');button.dataset.tile=String(tile);
  button.textContent=tile===0?'':String(tile);
  button.setAttribute('aria-label',tile===0?'Empty square':'Tile '+tile);
  button.disabled=tile===0 || solved() || !ADJ[blank].includes(i);
  button.addEventListener('click',()=>tap(tile));
  grid.append(button);
 });
 if(focus!==null){const next=grid.querySelector('[data-tile="'+focus+'"]');if(next&&!next.disabled)next.focus();}
 const done=solved();
 byId('proof-controls').hidden=!done;
 byId('puzzle-state').textContent=done?'Solved in '+moves.length+' moves. Check the sample record.':'Moves: '+moves.length+'. Move a tile next to the empty square.';
 if(done){resetProof();proofOutput();}else puzzleDecision();
}
function tap(tile){
 if(solved())return;
 const i=board.indexOf(tile),blank=board.indexOf(0);
 if(!ADJ[blank].includes(i))return;
 [board[blank],board[i]]=[board[i],board[blank]];moves.push(tile);renderPuzzle();
}
function checkProof(){
 const rec=record();
 if(sha256(rec)!==digest){byId('proof-result').textContent='Rejected: the record does not match its digest.';return;}
 const replay=START.slice();
 for(const tile of moves){
  const pos=replay.indexOf(tile),empty=replay.indexOf(0);
  if(!ADJ[empty].includes(pos)){byId('proof-result').textContent='Rejected: illegal move.';return;}
  [replay[empty],replay[pos]]=[replay[pos],replay[empty]];
 }
 byId('proof-result').textContent=replay.join(',')!==GOAL?'Rejected: the recorded moves do not solve the puzzle.':moves.length!==claim?'Rejected: digest matches, but replay contradicts the claimed move count.':'Accepted: replay reaches the goal in '+claim+' moves and matches the digest. This does not establish unaided human authorship.';
}
byId('solve').addEventListener('click',()=>{board=START.slice();moves=[];SOLUTION.forEach(tap);});
byId('reset-puzzle').addEventListener('click',()=>{board=START.slice();moves=[];renderPuzzle();});
byId('check-proof').addEventListener('click',checkProof);
byId('tamper').addEventListener('click',()=>{claim=Math.max(0,moves.length-1);proofOutput();checkProof();});
byId('rehash').addEventListener('click',()=>{digest=sha256(record());proofOutput();checkProof();});
byId('restore').addEventListener('click',()=>{resetProof();proofOutput();});
puzzleReady=true;renderPuzzle();
if(currentHash()) reveal(currentHash());
})();
