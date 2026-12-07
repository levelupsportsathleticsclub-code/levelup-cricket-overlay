(() => {
'use strict';
const $=id=>document.getElementById(id), catalog=window.levelUpCatalog;
const tokenFromUrl=location.hash.slice(1);
if(/^[A-Za-z0-9_-]{32}$/.test(tokenFromUrl)){sessionStorage.setItem('levelup-studio-token',tokenFromUrl);history.replaceState(null,'',location.pathname+location.search);}
const token=sessionStorage.getItem('levelup-studio-token');
let data=null,busy=false;
function tell(s){$('feedback').textContent=s;}
async function api(path,body){
 if(!token) throw Error('Open the private /fx/studio/ link printed in the relay terminal.');
 const params={headers:{Authorization:'Bearer '+token},cache:'no-store'};
 if(body!==undefined){params.method='POST';params.headers['Content-Type']='application/json';params.body=JSON.stringify(body);}
 const response=await fetch('../control/api/'+path,params),r=await response.json();
 if(!response.ok) throw Error(r.error||'Control request failed.');
 return r;
}
function button(text,handler){let b=document.createElement('button');b.textContent=text;b.disabled=!token;b.onclick=handler;return b;}
async function action(path,body){if(busy)return;busy=true;tell('Sending command…');try{await api(path,body);tell('OBS accepted command.');await refresh();}catch(e){tell(e.message);}finally{busy=false;}}
function drawCues(){
 const sport=$('sport').value; $('cues').replaceChildren(...Object.values(catalog.events).filter(e=>e.sport===sport).map(e=>button(e.name,()=>action('play',{effect:e.id}))));
}
function drawScenes(){
 const grid=$('scenes');grid.replaceChildren();
 for(const sc of data?.scenes||[]){
 const name=sc.sceneName;const isCurrent=name===data.program;
 let b=button((isCurrent?'● ':'○ ')+name,()=>{
 if(/strike/i.test(name)&&!confirm('Strike Zone camera may not be installed. Switch Program to '+name+'?'))return;
 if(!isCurrent&&confirm('Switch OBS Program to '+name+'?'))action('studio/scene',{name});
 });
 b.disabled=!token||isCurrent;grid.append(b);
 }
}
function drawOverlays(){
 const list=$('items');list.replaceChildren();
 for(const item of data?.overlays||[]){
 const line=document.createElement('div');line.className='item';
 const name=document.createElement('span');name.textContent=item.sourceName;
 const b=button(item.sceneItemEnabled?'Visible ✓':'Hidden',()=>action('studio/overlay',{id:item.sceneItemId,enabled:!item.sceneItemEnabled}));
 b.className='secondary';line.append(name,b);list.append(line);
 }
 if(!(data?.overlays?.length))list.textContent='No approved overlays found in Program scene.';
}
async function refresh(){
 if(!token){$('status').textContent='Private link required';tell('Run the new relay and open the full private /fx/studio/ URL.');return;}
 try{
  data=await api('studio/state');
  $('status').textContent='OBS Connected';$('status').classList.add('ok');
  $('program').textContent=data.program;$('stream').textContent=data.streaming?'LIVE':'Offline';$('record').textContent=data.recording?'Recording':'Stopped';
  drawScenes();drawOverlays();
 }catch(e){$('status').textContent='Disconnected';$('status').classList.remove('ok');tell(e.message);}
}
for(const [id,name] of Object.entries(catalog.sports)){const o=document.createElement('option');o.value=id;o.textContent=name;$('sport').append(o);}
$('sport').onchange=drawCues;$('clear').onclick=()=>action('play',{effect:null});$('refresh').onclick=refresh;
for(const t of document.querySelectorAll('.tab'))t.onclick=()=>{for(const b of document.querySelectorAll('.tab'))b.classList.toggle('active',b===t);for(const p of document.querySelectorAll('.pane'))p.hidden=p.id!==t.dataset.tab;};
drawCues();refresh();setInterval(()=>{if(!busy)refresh();},10000);
})();