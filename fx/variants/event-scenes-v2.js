(() => {
'use strict';
/*
 * LevelUp Cricket FX action director V2. Off-air review only.
 * Uses the original production player-action WebP art in ../assets/.
 * K2 = anime impact / full-screen action, K3 = cinematic replay / precision HUD.
 * Drawing is transparent; there are no OBS or network-control operations.
 */
const canvas=document.getElementById('stage'),g=canvas.getContext('2d',{alpha:true});
const TAU=Math.PI*2;
const clamp=x=>Math.max(0,Math.min(1,x)),lerp=(a,b,p)=>a+(b-a)*p;
const ease=x=>{x=clamp(x);return x*x*(3-2*x)},snap=x=>1-Math.pow(1-clamp(x),3);
const seg=(t,a,b)=>ease((t-a)/(b-a)),hold=(t,a,b,c,d)=>seg(t,a,b)*(1-seg(t,c,d));
const specs={
 four:{a:'FOUR!',b:'',kick:'BOUNDARY',art:'cover-drive'},
 catch:{a:'SPECTACULAR CATCH',b:'',kick:'',art:'dive'},
 bowled:{a:'BOWLED!',b:'',kick:'',art:'stumps'},
 'hit-wicket':{a:'HIT',b:'WICKET!',kick:'BAT STRIKES STUMPS',art:'cover-drive'},
 'run-out':{a:'RUN',b:'OUT!',kick:'DIRECT HIT',art:'lunge'},
 stumped:{a:'STUMPED!',b:'',kick:'LIGHTNING GLOVES',art:'keeper-low'},
 'caught-behind':{a:'CAUGHT',b:'BEHIND!',kick:'THE EDGE',art:'keeper-catch'},
 duck:{a:'DUCK!',b:'',kick:'OUT FOR ZERO',art:'sob'},
 fifty:{a:'FIFTY!',b:'',kick:'50 RUNS',art:'bat-salute'}
};
const assetNames=['cover-drive','launch','dive','runner','lunge','keeper-low','keeper-catch','stumps','bat-salute','duck','sob'];
const assets={};
for(const name of assetNames) {
 const img=new Image();img.decoding='async';img.onload=()=>{assets[name]={img,ok:true};};
 img.onerror=()=>{assets[name]={img,ok:false};};
 assets[name]={img,ok:false};img.src='../assets/'+name+'.webp';
}
function seed(n){const v=Math.sin(n*78.237+19.13)*44343.57;return v-Math.floor(v);}
function line(x1,y1,x2,y2,color,w=4,a=1){
 if(a<=0)return;g.save();g.globalAlpha*=a;g.strokeStyle=color;g.lineWidth=w;g.lineCap='round';
 g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.restore();
}
function flash(x,y,r,a,rgb='33,148,254'){
 if(a<=0)return;const grad=g.createRadialGradient(x,y,0,x,y,r);
 grad.addColorStop(0,'rgba('+rgb+','+(.55*a)+')');
 grad.addColorStop(.3,'rgba('+rgb+','+(.25*a)+')');
 grad.addColorStop(1,'rgba('+rgb+',0)');
 g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r);
}
function circle(x,y,r,col,a=1,width=3){
 g.save();g.globalAlpha*=a;g.strokeStyle=col;g.lineWidth=width;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();g.restore();
}
function heading(txt,x,y,size,fill='#fff5d9',outline='#092452'){
 if(!txt)return;
 g.save();g.textAlign='center';g.textBaseline='middle';
 g.font='italic 1000 '+size+'px Impact,Arial Black,system-ui,sans-serif';
 g.lineJoin='round';g.lineWidth=Math.max(12,size*.09);g.strokeStyle=outline;
 g.strokeText(txt,x,y);g.fillStyle=fill;g.fillText(txt,x,y);g.restore();
}
function poly(points,fill,stroke,width=2){
 g.beginPath();points.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();
 if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}
}
function camera(t,at=.9){
 const amp=hold(t,at,at+.10,at+.45,at+.8);
 g.translate((seed(Math.floor(t*79))-.5)*32*amp,(seed(Math.floor(t*95)+5)-.5)*25*amp);
}
function silhouette(x,y,width,a=1,lean=0){
 // Last-resort fallback if source sprite cannot load. Player, not disconnected gloves.
 g.save();g.globalAlpha*=a;g.translate(x,y);g.rotate(lean);g.scale(width/390,width/390);
 g.fillStyle='#174aa6';g.strokeStyle='#92e9ff';g.lineWidth=9;g.lineCap='round';
 g.beginPath();g.ellipse(0,-135,47,54,0,0,TAU);g.fill();g.stroke();
 poly([[-50,-80],[43,-90],[65,120],[-35,119]],'#1954ae','#7ddfff',6);
 for(const [ax,ay,bx,by] of [[-30,-46,-126,90],[40,-48,147,-98],[-18,115,-105,257],[48,115,164,225]])line(ax,ay,bx,by,'#8addff',37);
 g.restore();
}
function athlete(name,x,y,width,a=1,angle=0,flip=false){
 if(a<=0)return;
 const asset=assets[name];
 if(!asset?.ok){silhouette(x,y,width,a,angle);return;}
 const img=asset.img;g.save();g.globalAlpha*=a;g.translate(x,y);g.rotate(angle);
 g.scale(flip?-1:1,1);const h=width*img.height/img.width;
 g.shadowBlur=22;g.shadowColor='#49bdff';
 g.drawImage(img,-width*.5,-h*.5,width,h);g.restore();
}
function ball(x,y,r,t,a=1){
 if(a<=0)return;g.save();g.globalAlpha*=a;g.translate(x,y);g.rotate(t*8);
 const paint=g.createRadialGradient(-r*.4,-r*.4,2,0,0,r);
 paint.addColorStop(0,'#ffc3ac');paint.addColorStop(.24,'#d9504a');paint.addColorStop(.75,'#861932');paint.addColorStop(1,'#270b23');
 g.fillStyle=paint;g.shadowBlur=28;g.shadowColor='#fa6e4c';
 g.beginPath();g.arc(0,0,r,0,TAU);g.fill();
 g.shadowBlur=0;g.strokeStyle='#ffe4c5';g.lineWidth=Math.max(3,r*.09);
 g.beginPath();g.ellipse(-r*.1,0,r*.62,r*.87,.25,1.85,4.5);g.stroke();
 g.beginPath();g.ellipse(r*.1,0,r*.62,r*.87,-.25,-1.3,1.28);g.stroke();
 g.restore();
}
function throwPath(points,p){
 const n=points.length-1,q=Math.min(n-1,Math.floor(clamp(p)*n)),f=clamp(p*n-q);
 return [lerp(points[q][0],points[q+1][0],f),lerp(points[q][1],points[q+1][1],f)];
}
function travel(t,from,to,points,k,sz=40){
 if(t<from||t>to+.10)return;
 const p=clamp((t-from)/(to-from)),a=hold(t,from,from+.09,to-.05,to+.13);
 if(!a)return;
 g.save();g.globalAlpha*=a;
 const rgb=k===2?'255,136,41':'67,185,255';
 for(let i=14;i>=1;i--){
  const q=throwPath(points,Math.max(0,p-i*.019));
  flash(q[0],q[1],90+i*5,(1-i/15)*.9,rgb);
 }
 const [x,y]=throwPath(points,p);
 flash(x,y,sz*4,.8,rgb);ball(x,y,sz*(.76+.32*Math.sin(p*Math.PI)),t);
 g.restore();
}
function smash(t,x,y,k,when=1){
 const p=clamp((t-when)/.88),a=hold(t,when,when+.09,when+1.5,when+2.05);
 if(!a)return;
 flash(x,y,770,a,k===2?'255,105,19':'49,134,255');
 for(let i=0;i<(k===2?62:35);i++){
  const ang=i*TAU/(k===2?62:35)+seed(i)*.16;
  const r=80+snap(p)*(360+seed(i+19)*(k===2?550:330));
  const s=55+seed(i+3)*85;
  line(x+Math.cos(ang)*(r-s),y+Math.sin(ang)*(r-s)*.66,
       x+Math.cos(ang)*r,y+Math.sin(ang)*r*.66,
       i%3===0?'#fbd579':k===2?'#34d5ff':'#8cc8ff',2+seed(i+8)*(k===2?15:7),a);
 }
 for(let j=0;j<3;j++)circle(x,y,85+snap((t-when-j*.11)/.55)*340,j===1?'#ffcc6a':'#6dcfff',a*(1-p),4);
}
function wicket(x,y,t,hit=1,kind=2){
 g.save();g.translate(x,y);
 const split=snap((t-hit)/.3);
 for(let i=-1;i<=1;i++){
  g.save();g.translate(i*57,0);g.rotate(i*split*.45);
  const grad=g.createLinearGradient(-12,0,12,0);
  grad.addColorStop(0,'#8c4d2c');grad.addColorStop(.5,'#ffe5a6');grad.addColorStop(1,'#8e4c28');
  g.fillStyle=grad;g.shadowColor='#ffaa4a';g.shadowBlur=12;
  g.fillRect(-12,-285,24,298);g.restore();
 }
 for(let i=0;i<2;i++){
  g.save();g.translate((i?1:-1)*32+(i?1:-1)*140*split,-298-170*split);
  g.rotate((i?1:-1)*split*3);g.fillStyle='#ffe0a4';g.fillRect(-40,-9,80,18);g.restore();
 }
 g.restore();
 if(t>=hit)smash(t,x,y-245,kind,hit);
}
function rope(t,k){
 const a=hold(t,.2,.44,1.55,2.1);
 g.save();g.globalAlpha*=a;g.strokeStyle=k===2?'#ffee85':'#9fe7ff';g.lineWidth=13;
 g.shadowColor='#ffca47';g.shadowBlur=18;
 g.beginPath();g.moveTo(130,890);g.bezierCurveTo(450,690,1210,875,1780,685);g.stroke();g.restore();
}
function streaks(t,x,y,k,a=1){
 const fade=hold(t,.07,.32,2.5,3.25)*a;
 if(!fade)return;
 for(let i=0;i<16;i++){
  const yy=y+(i-8)*22,off=seed(i)*130;
  line(x-510+off,yy+65,x+120+off,yy-63,k===2?'#ff8533':'#70cbff',2+seed(i+4)*8,fade*(.35+seed(i+10)*.5));
 }
}
function goldRain(t){
 const a=hold(t,.8,1.3,4.0,4.8);
 g.save();g.globalAlpha*=a;
 for(let i=0;i<60;i++){
  const x=150+seed(i+10)*1600+Math.sin(t*3+i)*36;
  const y=(-280+seed(i+4)*850+t*(100+seed(i+20)*160))%1120;
  g.save();g.translate(x,y);g.rotate(t*(seed(i+31)-.5)*6);
  g.fillStyle=i%3?'#ffd572':'#77ddff';g.fillRect(-5,-13,10,26);g.restore();
 }g.restore();
}

function walkingDuck(t){
 // Kind-2: animate the EXACT original production duck/sob sprites, never a substitute cartoon.
 // Walk off with a lowered head, dragging a cricket bat; tears and steps animate independently.
 const fade=hold(t,.08,.30,3.14,3.74);
 if(fade<=0)return;
 const progress=snap((t-.05)/3.12),stepTime=Math.max(0,t-.05)*10.7;
 const gait=Math.sin(stepTime), hop=Math.abs(gait)*10;
 const x=lerp(310,1015,progress),y=575+hop;
 const crying=seg(t,.58,1.04);
 const duck=assets[crying>.55?'sob':'duck'], still=assets.duck, sad=assets.sob;
 const asset=crying>.55&&sad?.ok?sad:still;
 const size=485;
 g.save();g.globalAlpha*=fade;
 // Ground shadow moves with the duck but remains transparent outside its small footprint.
 g.save();g.globalAlpha*=.16;g.fillStyle='#1c477b';
 g.beginPath();g.ellipse(x,856,180-15*Math.abs(gait),23,0,0,TAU);g.fill();g.restore();
 // Art-based character motion. Full-body sprite bows forward as the head drops.
 // Oscillating shear and sideways pitch imply alternating steps without fake replacement anatomy.
 const bow=seg(t,.27,.90);
 g.save();g.translate(x,y);g.rotate(.03*gait+.13*bow);
 g.transform(1,.025*gait,-.09*bow,1,0,0);
 if(asset?.ok){
  const img=asset.img,w=size,h=w*img.height/img.width;
  g.shadowColor='#3b9dda';g.shadowBlur=14;
  g.drawImage(img,-w*.5,-h*.5,w,h);
 }else{
  // If artwork fails to load, do not show a toy or unrelated character.
  g.restore();g.restore();return;
 }
 g.restore();
 // Cricket bat carried beside the original duck, angled down to drag on the ground.
 // Handle and blade are layered together and move with its footsteps.
 g.save();g.translate(x+155,y+18);g.rotate(.06+.04*gait);
 const wood=g.createLinearGradient(13,30,72,265);
 wood.addColorStop(0,'#fff0cb');wood.addColorStop(.52,'#c99355');wood.addColorStop(1,'#81532b');
 g.strokeStyle='#72441f';g.lineWidth=5;g.lineJoin='round';g.fillStyle=wood;
 g.beginPath();g.moveTo(-8,0);g.lineTo(9,-3);g.lineTo(25,109);g.lineTo(2,112);g.closePath();g.fill();g.stroke();
 g.beginPath();g.moveTo(0,101);g.lineTo(27,97);g.lineTo(83,247);g.lineTo(70,291);
 g.lineTo(35,296);g.lineTo(20,268);g.closePath();g.fill();g.stroke();
 for(let z=0;z<5;z++)line(-4+z*2,8+z*15,13+z*2,15+z*15,'#233a55',3);
 g.restore();
 // Follow the moving duck's visible face with descending blue tear droplets.
 for(let i=0;i<7;i++){
  const age=((t-.39+i*.17)*.84)%1.15;
  if(age<0)continue;
  const tx=x+45+age*27+(i%2)*13,ty=y-85+age*200+age*age*94;
  const opacity=(1-age/1.15)*crying;
  g.save();g.globalAlpha*=opacity;
  g.translate(tx,ty);
  const water=g.createLinearGradient(-12,-16,14,23);
  water.addColorStop(0,'#eaffff');water.addColorStop(.4,'#6addff');water.addColorStop(1,'#1464c3');
  g.fillStyle=water;g.strokeStyle='#c7f5ff';g.lineWidth=2;
  g.beginPath();g.moveTo(0,-18);g.bezierCurveTo(10,-1,13,12,0,19);
  g.bezierCurveTo(-13,12,-10,-1,0,-18);g.fill();g.stroke();g.restore();
 }
 // Gentle motion marks; visual emphasis remains on the ORIGINAL production duck.
 const streak=hold(t,.22,.43,2.6,3.18);
 for(let i=0;i<4;i++)line(x-250-i*29,630+i*31,x-185-i*16,622+i*31,
   i%2?'#8bdfff':'#ffd18b',3+i*.7,streak*.45);
 g.restore();
}

function motion(event,k,t){
 const a=hold(t,.02,.24,2.55,3.30);
 const cinematic=k===3;
 if(event==='four'){
  if(k===2){
   athlete('cover-drive',575+snap(t/.7)*115,535,630,a,-.2+snap((t-.15)/.8)*.27);
   streaks(t,880,570,k);rope(t,k);
   travel(t,.45,1.41,[[530,535],[860,420],[1210,680],[1680,750],[1950,650]],k,47);
   smash(t,1380,680,k,1.28);
  }else{
   // Distinct broadcast camera tracking instead of a cloned anime path.
   g.save();g.globalAlpha*=a;
   poly([[235,760],[690,620],[1530,650],[1820,820]],'rgba(17,61,116,.18)','#77ddff',3);
   for(let i=0;i<8;i++)line(310,760-i*14,1740,760-i*14,'#5cc5ec',1.4,.13);
   g.restore();
   athlete('cover-drive',520,555,480,a,snap(t/.7)*.12);
   rope(t,k);
   travel(t,.55,1.78,[[700,493],[1010,610],[1290,725],[1580,684],[1860,625]],k,35);
   for(let j=0;j<4;j++)circle(1200,640,100+j*95,'#69baff',a*.4,2);
   smash(t,1605,690,k,1.55);
  }
 }else if(event==='catch'){
  if(k===2){
   streaks(t,960,425,k);
   const p=snap((t-.12)/1.18);
   athlete('launch',1550-570*p,550-30*p,680,a*(1-seg(t,.75,1.2)),-.18,false);
   athlete('dive',1520-630*p,490-120*p,760,a*seg(t,.74,1.16),-.24-.19*p,false);
   travel(t,.15,1.40,[[40,110],[410,140],[710,270],[900,390]],k,42);
   smash(t,900,390,k,1.40);
  }else{
   // Different angle: spotlighted replay arc, slow-motion fielder catch freeze.
   const p=snap((t-.15)/1.5);
   flash(1060,430,580,a*.8,'40,136,255');
   athlete('launch',320+260*p,480,580,a*(1-seg(t,.76,1.24)),.05,true);
   athlete('dive',470+540*p,430-60*p,730,a*seg(t,.73,1.20),-.12,true);
   travel(t,.18,1.65,[[1770,115],[1530,200],[1250,280],[990,400]],k,36);
   for(let i=0;i<3;i++)circle(990,400,115+i*78,'#9bd6ff',hold(t,1.02,1.33,2.25,2.8)*.6,2);
   smash(t,990,400,k,1.65);
  }
 }else if(event==='bowled'){
  if(k===2){
   streaks(t,870,550,k);athlete('cover-drive',590,600,590,a,-.20);
   travel(t,.08,1.08,[[20,790],[340,695],[660,615],[960,560]],k,48);
   wicket(995,710,t,1.08,k);
  }else{
   // Premium ballistic tracking from a higher side-on TV angle.
   flash(1000,470,600,a*.55,'42,137,240');
   athlete('cover-drive',620,625,445,a,-.09);
   travel(t,.08,1.45,[[150,170],[470,290],[765,430],[990,552]],k,35);
   for(let i=0;i<4;i++)circle(990,552,65+i*65,'#9fd9ff',a*.65,3);
   wicket(995,720,t,1.45,k);
  }
 }else if(event==='hit-wicket'){
  const p=snap((t-.22)/.8);
  athlete('cover-drive',650+130*p,630,640,a,-.24+p*.9);
  streaks(t,840,590,k);
  wicket(1020,715,t,1.19,k);smash(t,920,600,k,1.19);
 }else if(event==='run-out'){
  const p=snap(t/1.5);
  athlete('runner',300+620*p,660,540,a*(1-seg(t,.75,1.2)));
  athlete('lunge',330+620*p,665,580,a*seg(t,.8,1.2));
  streaks(t,1110,510,k);
  travel(t,.32,1.47,[[1820,170],[1600,310],[1290,390],[1030,540]],k,39);
  wicket(1040,720,t,1.47,k);
 }else if(event==='stumped'){
  athlete('cover-drive',470,590,455,a*.6,-.1);
  const p=snap((t-.3)/1.1);
  athlete('keeper-low',1320-265*p,530,610,a,-.18*p);
  travel(t,.2,1.08,[[610,550],[840,490],[1010,535]],k,29);
  wicket(1000,710,t,1.45,k);
 }else if(event==='caught-behind'){
  athlete('cover-drive',485,600,500,a,-.12);
  const p=snap((t-.48)/1);
  athlete('keeper-catch',1360-255*p,470,660,a,-.16);
  travel(t,.25,1.45,[[670,630],[830,525],[980,390],[1120,380]],k,32);
  smash(t,1120,380,k,1.45);
 }else if(event==='duck'){
  if(k===2){
   walkingDuck(t);
  }else{
   const p=snap((t-.12)/.9);
   athlete('duck',930,420+120*(1-p),410,a*(1-seg(t,1.04,1.48)),Math.sin(t*13)*.035);
   athlete('sob',930,420,410,a*seg(t,1.03,1.42),Math.sin(t*13)*.04);
   for(let i=0;i<19;i++){const age=t-.98-i*.12;
    if(age>0&&age<1.2){flash(800+(i%2)*260+(i*.8),370+age*280,30,1-age/1.2,'37,175,255');}
   }
   smash(t,960,400,k,1.0);
  }
 }else if(event==='fifty'){
  const p=snap(t/1.7);
  athlete('bat-salute',360+190*p,520,600,a,-.15+.16*p);
  flash(1160,400,700,a,'236,169,42');
  for(let i=0;i<5;i++)circle(1130,440,180+80*i*p,'#ffcc69',a*.60,4);
  goldRain(t);smash(t,1130,425,k,1.2);
 }
}
function title(event,k,t){
 const base=specs[event];
 // Each kind has its own headline. Catch keeps a single, subtitle-free title.
 const variants={
   catch: k===2 ? {a:'WHAT A GRAB!',b:'',kick:''} : {a:'SPECTACULAR CATCH',b:'',kick:''},
   four: k===2 ? {a:'BOOM! FOUR!',b:'',kick:''} : {a:'BEAUTIFUL FOUR!',b:'',kick:''},
   bowled: k===2 ? {a:'TIMBER!',b:'',kick:'STUMPS EXPLODE'} : {a:'CLEAN BOWLED!',b:'',kick:'PERFECT DELIVERY'}
 };
 const s=variants[event] ? {...base,...variants[event]} : base;
 const p=seg(t,1.76,2.25),a=hold(t,1.73,2.18,4.12,5.09);
 if(!a)return;
 g.save();g.globalAlpha*=a;g.translate(960,440);g.scale(.52+.48*p,.52+.48*p);
 if(k===3){
  const bg=g.createLinearGradient(-580,0,580,0);
  bg.addColorStop(0,'rgba(9,38,86,0)');bg.addColorStop(.18,'rgba(6,42,96,.93)');
  bg.addColorStop(.5,'rgba(6,23,61,.92)');bg.addColorStop(.82,'rgba(6,42,96,.93)');
  bg.addColorStop(1,'rgba(9,38,86,0)');
  g.fillStyle=bg;g.fillRect(-620,-172,1240,350);
  line(-500,-170,500,-170,'#f5d28a',4);
  line(-500,175,500,175,'#73d7f6',4);
  flash(0,0,450,.63,'35,109,220');
 }else{
  flash(0,0,500,.95,'251,105,23');
  for(let i=0;i<16;i++){
   const ang=TAU*i/16;line(Math.cos(ang)*230,Math.sin(ang)*160,
    Math.cos(ang)*550,Math.sin(ang)*320,i%2?'#64e1ff':'#ffb356',8,1);
  }
 }
 const large=s.a.length>15?110:s.a.length>11?120:s.a.length>8?139:s.a.length>6?157:205;
 heading(s.a,0,s.b?-57:0,large,k===2?'#fff8f0':'#fff7d8',k===2?'#772e2e':'#122f60');
 if(s.b)heading(s.b,0,126,169,k===2?'#ffcb69':'#f5d48c');
 g.restore();
 g.save();g.globalAlpha*=hold(t,2.15,2.5,4.05,4.78);
 if(s.kick)heading(s.kick,960,765,55,k===2?'#8ff1ff':'#d3f0ff','#0b3052');
 g.restore();
}
window.levelUpEventFX=(event,kind,t)=>{
 if(!Object.hasOwn(specs,event))return false;
 g.save();camera(t,event==='catch'?1.4:event==='four'?1.3:1.1);
 motion(event,kind,t);title(event,kind,t);g.restore();
 return true;
};
window.levelUpEventFXVersion='v2-player-action';
})();