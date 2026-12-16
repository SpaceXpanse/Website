'use strict';
(() => {
  if (!document.documentElement.classList.contains('js') ||
      typeof document.createElement('dialog').showModal !== 'function') return;
  const node=(tag,cls,label)=>{
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(label)el.textContent=label;
    if(tag==='button')el.type='button';
    return el;
  };
  function panel(id,label){
    const dialog=node('dialog','sx-panel'), head=node('div','sx-head');
    const title=node('h2','',label),close=node('button','sx-close','Close ×'),body=node('div','sx-body');
    title.id='sx-'+id;title.tabIndex=-1;
    dialog.setAttribute('aria-labelledby',title.id);
    head.append(title,close);dialog.append(head,body);document.body.append(dialog);
    let opener, outside=false;
    close.onclick=()=>dialog.close();
    const beyond=e=>{
      const r=dialog.getBoundingClientRect();
      return e.target===dialog && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom);
    };
    dialog.onpointerdown=e=>{outside=beyond(e)};
    dialog.onclick=e=>{if(outside&&beyond(e))dialog.close();outside=false};
    dialog.addEventListener('close',()=>{
      if(dialog.open)return;
      document.documentElement.classList.remove('sx-lock');
      if(opener?.isConnected)opener.focus({preventScroll:true});
      opener=null;
    });
    function open(from){
      opener=from;dialog.showModal();document.documentElement.classList.add('sx-lock');
      body.scrollTop=0;title.focus({preventScroll:true});
    }
    return {dialog,body,title,open,leave(){opener=null;dialog.close();}};
  }
  for(const [step,label] of [[2,'Who can update a name?'],[3,'Can the message get through?'],[6,'Can one side of a trade go through?']]){
    const source=document.querySelector('#step'+step+' .extra-demo');
    const button=node('button','sx-launch',source.querySelector('summary').textContent);
    button.setAttribute('aria-haspopup','dialog');
    const ui=panel('step'+step,label);
    // Keep the original listeners, controls, live regions and session state.
    ui.body.append(source.querySelector('.demo'));
    source.replaceWith(button);
    button.onclick=()=>ui.open(button);
  }
  const gallery=panel('gallery','Metaverse Simulator');
  gallery.dialog.classList.add('sx-gallery');
  const shots=[...document.querySelectorAll('.screens img')],picture=node('img'),nav=node('div','sx-nav');
  const prev=node('button','sx-close','← Previous'),next=node('button','sx-close','Next →'),caption=node('p','sx-caption');
  caption.setAttribute('aria-live','polite');nav.append(prev,next);
  gallery.body.append(picture,caption,nav);
  let current=0;
  function show(i){
    current=(i+shots.length)%shots.length;
    const shot=shots[current];picture.src=shot.src;picture.alt=shot.alt;
    caption.textContent=(current+1)+' of '+shots.length+': '+shot.alt;
  }
  prev.onclick=()=>show(current-1);next.onclick=()=>show(current+1);
  gallery.dialog.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();show(current+(e.key==='ArrowRight'?1:-1))}
  };
  shots.forEach((img,i)=>{
    const button=node('button','sx-zoom');
    button.setAttribute('aria-label','Enlarge: '+img.alt);button.setAttribute('aria-haspopup','dialog');
    img.replaceWith(button);button.append(img);button.onclick=()=>{show(i);gallery.open(button)};
  });
  const preview=panel('project','Project details');
  document.querySelectorAll('#seven a[href^="#project-"],#reuse a[href^="#project-"],#tools a[href^="#project-"]').forEach(link=>{
    const card=document.getElementById(link.hash.slice(1));
    if(!card?.matches('.project'))return;
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click',e=>{
      if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      e.preventDefault();
      preview.title.textContent=card.querySelector('h3').textContent;
      const more=node('a','btn','View in ecosystem map');
      more.href=link.hash;
      more.onclick=event=>{
        if(!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey){preview.leave();}
      };
      preview.body.replaceChildren(...Array.from(card.querySelectorAll(':scope > .status, :scope > p, :scope > .sources'),n=>n.cloneNode(true)),more);
      preview.open(link);
    });
  });
  function launch(label,ui,prepare){
    const button=node('button','sx-launch',label);
    button.setAttribute('aria-haspopup','dialog');
    button.onclick=()=>{prepare?.();ui.open(button);ui.body.querySelector('input[type=search]')?.focus()};
    return button;
  }
  document.querySelectorAll('.walks > details,#proof-tech').forEach((detail,i)=>{
    const summary=detail.querySelector('summary'),label=summary.textContent;
    const ui=panel('info-'+i,label);
    const button=launch(label,ui);
    if(detail.id==='proof-tech'){
      button.id=detail.id;
      ui.body.append(node('p','','A matching digest tells you the record matches this fingerprint. Replay checks whether the moves actually support the claim.'));
    }
    detail.replaceWith(button);summary.remove();ui.body.append(...detail.childNodes);
  });
  const cards=[...document.querySelectorAll('#project-detail .project')].map(card=>({
    card,name:card.querySelector('h3').textContent.trim(),
    status:card.querySelector(':scope > .status').textContent.trim(),
    desc:card.querySelector(':scope > p').textContent.trim()
  })).sort((a,b)=>a.name.localeCompare(b.name));
  function mapLink(ui,item,label){
    const a=node('a','sx-maplink',label||item.name);a.href='#'+item.card.id;
    a.onclick=e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey)ui.leave()};
    return a;
  }
  const finder=panel('find','Find a project'),q=node('input','case-field'),filter=node('select','case-field');
  q.type='search';q.placeholder='Search names and descriptions';q.setAttribute('aria-label',q.placeholder);
  filter.setAttribute('aria-label','Project status');
  filter.add(new Option('All statuses',''));
  const count=node('p',''),results=node('div','sx-results');
  count.setAttribute('role','status');
  finder.body.append(q,filter,count,results);
  function search(){
    const terms=q.value.toLowerCase().trim().split(/\s+/);
    const matches=cards.filter(c=>(!filter.value||c.status===filter.value)&&terms.every(t=>(c.name+' '+c.desc).toLowerCase().includes(t)));
    count.textContent=matches.length?matches.length+(matches.length===1?' project':' projects'):'No matches. Try a different term or status.';
    results.replaceChildren(...matches.map(c=>{
      const a=mapLink(finder,c);
      a.append(node('small','',c.status));return a;
    }));
  }
  q.oninput=filter.onchange=search;
  const findButton=status=>launch(status?'Browse '+cards.filter(c=>c.status===status).length+' '+status.toLowerCase()+' projects':'Find a project',finder,()=>{
    q.value='';filter.value=status;search();
  });
  for(const slot of document.querySelectorAll('[data-list]')){
    const status=slot.dataset.list;
    filter.add(new Option(status,status));slot.append(findButton(status));
  }
  const compare=panel('compare','Compare two projects'),grid=node('div','sx-compare');
  const relation=node('p');relation.setAttribute('role','status');
  compare.body.append(grid,relation);
  const fields=['First project','Second project'].map(label=>{
    const col=node('div'),select=node('select','case-field'),info=node('div');
    select.setAttribute('aria-label',label);
    cards.forEach((c,i)=>select.add(new Option(c.name,String(i))));
    select.onchange=render;col.append(select,info);grid.append(col);return {select,info};
  });
  function connection(a,b){
    return [...a.card.querySelectorAll('.connections a')].find(l=>l.hash==='#'+b.card.id)?.closest('li');
  }
  function render(){
    const [a,b]=fields.map(f=>cards[f.select.selectedIndex]);
    fields.forEach(({select,info},i)=>{
      const c=i?b:a;
      for(const opt of select.options)opt.disabled=cards[opt.index]===(i?a:b);
      info.replaceChildren(c.card.querySelector(':scope > .status').cloneNode(true),node('p','',c.desc),mapLink(compare,c,'View '+c.name+' in map'));
    });
    const row=connection(a,b)||connection(b,a);
    relation.textContent=row?'Connection: '+row.innerText.trim().replace(/\s+/g,' '):'No direct connection is listed in the map.';
  }
  const actions=node('div','sx-actions');
  actions.append(findButton(''),launch('Compare two projects',compare,()=>{
    const first=cards.find(c=>c.card.classList.contains('active'))||cards[0];
    const other=cards.find(c=>c!==first&&connection(first,c))||cards.find(c=>c!==first);
    fields[0].select.selectedIndex=cards.indexOf(first);fields[1].select.selectedIndex=cards.indexOf(other);render();
  }));
  document.getElementById('project-first').parentElement.before(actions);
  window.addEventListener('popstate',()=>document.querySelector('dialog.sx-panel[open]')?.close());
})();
