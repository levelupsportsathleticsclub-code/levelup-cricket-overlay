(() => {
  'use strict';
  const catalog=window.levelUpCatalog;
  const picker=document.getElementById('control-sport');
  const output=document.getElementById('connection');
  const grid=document.getElementById('cues');
  const categories=document.getElementById('fx-categories');
  const preview=document.getElementById('demo');
  const clear=document.getElementById('clear');
  const fragment=location.hash.slice(1);
  const local=/^(localhost|[0-9.]+)$/.test(location.hostname);
  if(local && /^[A-Za-z0-9_-]{32}$/.test(fragment)){
    sessionStorage.setItem('levelup-fx-token',fragment);
    history.replaceState(null,'',location.pathname+location.search);
  }
  const token=local?sessionStorage.getItem('levelup-fx-token'):null;
  let working=false,cue=0,activeCategory='runs';

  // Cricket event taxonomy. Only actually implemented catalog events appear.
  const sections=[
    {id:'runs',label:'Runs',events:['four','six','fifty']},
    {id:'wickets',label:'Wickets',events:['wicket','bowled','catch','run-out','stumped','caught-behind','hit-wicket','duck','out','all-out']},
    {id:'celebrations',label:'Celebrations',events:['win','hat-trick']},
    {id:'generic',label:'Generic',events:['free-hit','hat-trick-ball']}
  ];
  const labels={four:'Four',six:'Six',fifty:'Half Century',wicket:'Wicket',bowled:'Bowled',
    catch:'Catch','run-out':'Run Out',stumped:'Stumped','caught-behind':'Caught Behind',
    'hit-wicket':'Hit Wicket',duck:'Crying Duck',out:'Out','all-out':'All Out',
    win:'Match Win','hat-trick':'Hat-Trick','free-hit':'Free Hit','hat-trick-ball':'Hat-Trick Ball'};
  const originalFor={bowled:'wicket'};
  function matchEvent(base,id,event){
    return event.sport==='cricket' && (id===base || event.base===base);
  }
  async function api(route,body){
    const opts={headers:{Authorization:'Bearer '+token},cache:'no-store'};
    if(body!==undefined){
      opts.method='POST';opts.headers['Content-Type']='application/json';
      opts.body=JSON.stringify(body);
    }
    const response=await fetch('api/'+route,opts);
    const result=await response.json();
    if(!response.ok)throw Error(result.error||'Unable to send cue.');
    return result;
  }
  function markBusy(value){
    working=value;
    grid.setAttribute('aria-busy',String(value));
    for(const b of grid.querySelectorAll('button'))b.disabled=value;
    clear.disabled=value;
  }
  async function trigger(id){
    if(working)return;
    const name=catalog.events[id]?.name || 'Clear';
    if(!token){
      preview.hidden=!id;
      if(id){
        const url=new URL('../'+catalog.sourcePath(id),location.href);
        url.searchParams.set('demo',String(++cue));
        preview.src=url.href;
      }else preview.removeAttribute('src');
      output.textContent=id?'Preview · '+name:'Preview cleared.';
      return;
    }
    markBusy(true);
    output.textContent='Sending to OBS…';
    try{
      await api('play',{effect:id});
      output.textContent=id?'OBS cue sent · '+name:'FX cleared in OBS.';
    }catch(error){output.textContent=error.message;}
    finally{markBusy(false);}
  }
  function button(id,caption,variant){
    const b=document.createElement('button');b.type='button';
    b.textContent=caption;
    b.dataset.effect=id;
    if(variant)b.dataset.kind=variant;
    b.addEventListener('click',()=>trigger(id));
    return b;
  }
  function eventCard(base,nonCricketEvent){
    const card=document.createElement('section');card.className='fx-card';
    const title=document.createElement('h3');
    title.textContent=nonCricketEvent?nonCricketEvent.name:labels[base]||base;
    card.append(title);
    const row=document.createElement('div');row.className='fx-variants';
    if(nonCricketEvent){
      row.append(button(nonCricketEvent.id,'Play FX',1));
    }else{
      const original=Object.hasOwn(catalog.events,base)?base:originalFor[base];
      if(original && Object.hasOwn(catalog.events,original)){
        row.append(button(original,'Kind-1 · Original',1));
      }
      for(const kind of [2,3]){
        const id=base+'--kind-'+kind;
        if(Object.hasOwn(catalog.events,id)&&matchEvent(base,id,catalog.events[id])){
          row.append(button(id,'Kind-'+kind+(kind===2?' · Anime':' · Broadcast'),kind));
        }
      }
    }
    if(!row.childElementCount)return null;
    card.append(row);return card;
  }
  function render(){
    const cricket=picker.value==='cricket';
    categories.hidden=!cricket;
    grid.replaceChildren();
    if(cricket){
      const group=sections.find(s=>s.id===activeCategory)||sections[0];
      const fragment=document.createDocumentFragment();
      for(const base of group.events){
        const card=eventCard(base);
        if(card)fragment.append(card);
      }
      grid.append(fragment);
    }else{
      for(const event of Object.values(catalog.events).filter(e=>e.sport===picker.value)){
        const card=eventCard(null,event);if(card)grid.append(card);
      }
    }
    if(!grid.childElementCount){
      const empty=document.createElement('p');empty.textContent='No FX in this category yet.';
      grid.append(empty);
    }
  }
  function buildTabs(){
    categories.replaceChildren();
    for(const section of sections){
      const b=document.createElement('button');
      b.type='button';b.className='fx-tab';b.textContent=section.label;
      b.dataset.category=section.id;
      b.setAttribute('aria-pressed',String(activeCategory===section.id));
      b.addEventListener('click',()=>{
        activeCategory=section.id;
        for(const el of categories.querySelectorAll('button')){
          el.setAttribute('aria-pressed',String(el.dataset.category===activeCategory));
        }
        render();
      });categories.append(b);
    }
  }
  for(const [key,name]of Object.entries(catalog.sports)){
    const option=document.createElement('option');option.value=key;option.textContent=name;picker.append(option);
  }
  picker.value='cricket';
  picker.addEventListener('change',render);
  clear.addEventListener('click',()=>trigger(null));
  buildTabs();render();
  if(token){
    output.textContent='Checking OBS…';
    api('status').then(
      ()=>{if(output.textContent==='Checking OBS…')output.textContent='OBS ready · Choose a category, then an FX variation.';},
      error=>{if(output.textContent==='Checking OBS…')output.textContent=error.message;}
    );
  }else output.textContent='Preview mode · Live OBS cues require the private LAN relay link.';
})();