(() => {
  const feed='https://spacexpanse.substack.com/feed', key='spacexpanse.news.1';
  function latest(items) {
    const seen=new Set(), posts=[];
    for(const entry of items){
      try{
        const u=new URL(entry.link), title=entry.title.trim();
        const date=Date.parse(entry.pubDate.replace(/^(\d{4}-\d\d-\d\d) (\d\d:\d\d:\d\d)$/,'$1T$2Z'));
        if(u.origin!==new URL(feed).origin || !u.pathname.startsWith('/p/') || !title || !Number.isFinite(date) || date>Date.now()) continue;
        posts.push({title,link:u.origin+u.pathname.replace(/\/$/,''),pubDate:new Date(date).toISOString()});
      } catch {}
    }
    return posts.sort((a,b)=>b.pubDate.localeCompare(a.pubDate)).filter(p=>{
      if(seen.has(p.link))return false;
      seen.add(p.link);return true;
    }).slice(0,3);
  }
  if(typeof module!=='undefined')module.exports=latest;
  if(typeof document==='undefined')return;
  const list=document.getElementById('news-list');
  const fmt=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  function show(posts) {
    list.replaceChildren(...posts.map(post=>{
      const a=document.createElement('a'),date=document.createElement('time'),title=document.createElement('span'),arrow=document.createElement('span');
      a.className='rr';a.href=post.link;
      date.className='cap';date.dateTime=post.pubDate;date.textContent=fmt.format(new Date(post.pubDate));
      title.className='t';title.textContent=post.title;
      arrow.setAttribute('aria-hidden','true');arrow.textContent='↗';
      a.append(date,title,arrow);return a;
    }));
  }
  async function load(){
    let cached=[];
    try{
      const data=JSON.parse(localStorage.getItem(key));
      cached=latest(data.posts);if(cached.length){show(cached);if(Date.now()-data.time<900000)return}
    }catch{}
    const sources=location.protocol==='file:'?[]:['./spacexpanse-feed'];
    sources.push(feed,'https://api.rss2json.com/v1/api.json?rss_url='+encodeURIComponent(feed));
    for(const url of sources){
      const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),6000);
      try{
        const response=await fetch(url,{signal:abort.signal,credentials:'omit',referrerPolicy:'no-referrer'});
        if(!response.ok)continue;
        let items;
        if(url.startsWith('https://api.rss2json.com/'))items=(await response.json()).items;
        else{
          const xml=new DOMParser().parseFromString(await response.text(),'application/xml');
          if(xml.querySelector('parsererror'))continue;
          items=Array.from(xml.querySelectorAll('channel > item'),node=>{
            const get=k=>node.querySelector(k)?.textContent?.trim()||'';
            return {title:get('title'),link:get('link'),pubDate:get('pubDate')};
          });
        }
        const posts=latest(items);if(!posts.length)continue;
        show(posts);
        try{localStorage.setItem(key,JSON.stringify({time:Date.now(),posts}))}catch{}
        return;
      }catch{}finally{clearTimeout(timer)}
    }
    const note=document.createElement('p');note.className='small';
    note.textContent=cached.length?'Showing saved posts.':'The feed is unavailable. Read the latest posts on Substack.';
    if(cached.length)list.append(note);else list.replaceChildren(note);
  }
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting)){observer.disconnect();load()}
    },{rootMargin:'900px'});
    observer.observe(document.getElementById('news'));
  }else load();
})();
