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
 // Walk animation built from ORIGINAL LevelUp production duck image.
 // Body/head and BOTH feet are animated separately via source-image regions;
 // never substitute a hand-drawn/toy duck.
 const duck=assets.duck,cry=assets.sob;
 const opacity=hold(t,.05,.24,3.16,3.68);
 if(opacity<=0||!duck?.ok)return;
 const walk=clamp((t-.06)/3.00);
 const x=lerp(160,1230,snap(walk));
 const pace=Math.max(0,t-.06)*10.2,cycle=Math.sin(pace);
 const bob=Math.abs(cycle)*7,lower=snap((t-.18)/.88);
 const width=370,scale=width/duck.img.width;
 const sy=duck.img.height/540;
 // The two source images were created for the same production character.
 const sad=cry?.ok&&cry.img.width>0?cry.img:duck.img;
 const head=cry?.ok?cry.img:duck.img;
 const height=540*scale;
 const floor=855;const bodyBottom=floor-91;
 const top=bodyBottom-(419*scale)-bob;
 g.save();g.globalAlpha*=opacity;
 // Low contrast footprint only, with no opaque video background.
 g.save();g.globalAlpha*=.17;g.fillStyle='#175489';
 g.beginPath();g.ellipse(x,floor-1,150,18,0,0,TAU);g.fill();g.restore();
 // Legs are genuinely separated and animated, not a static duck drifting sideways.
 // Source left/right foot crops occupy the lower 120px of the production image.
 for(const foot of [0,1]){
  const offset=cycle*(foot===0?1:-1);
  const lift=Math.max(0,offset)*33;
  const footX=x+((foot===0?-88:83)*scale)+offset*31;
  const footY=floor-(119*scale)-lift;
  const img=duck.img;
  const srcX=(foot===0?10:150)*img.width/310;
  const srcWidth=145*img.width/310;
  const srcY=417*img.height/540;
  const srcHeight=122*img.height/540;
  const dw=srcWidth*scale,dh=srcHeight*scale;
  g.save();g.translate(footX,footY);g.rotate(offset*.10);
  g.drawImage(img,srcX,srcY,srcWidth,srcHeight,-dw*.5,0,dw,dh);
  g.restore();
 }
 // Torso cropped above the feet; droops forward while walking.
 const torsoSrcY=186*duck.img.height/540,torsoSrcH=248*duck.img.height/540;
 const torsoY=top+190*scale;
 g.save();g.translate(x,torsoY);
 g.transform(1,.016*cycle,-.11*lower,1,0,0);
 g.drawImage(duck.img,0,torsoSrcY,duck.img.width,torsoSrcH,
  -width*.5,0,width,torsoSrcH*scale);
 g.restore();
 // Head rotates toward ground around neck: crying face from the same production asset.
 const hw=width*.985,headSrcH=234*head.height/540;
 const neckX=x+16,neckY=top+218*scale;
 g.save();g.translate(neckX,neckY);
 g.rotate(.06+.24*lower+.022*Math.sin(t*3.1));
 g.drawImage(head,0,0,head.width,headSrcH,-hw*.52,-218*scale,hw,headSrcH*scale);
 g.restore();
 // Cricket bat is carried alongside its lowered wing, blade almost scraping the floor.
 const batX=x+150*scale+25,batY=top+324*scale;
 g.save();g.translate(batX,batY);g.rotate(-.08+.035*cycle);
 const wood=g.createLinearGradient(0,48,70,245);
 wood.addColorStop(0,'#f7e2b6');wood.addColorStop(.5,'#c78e4c');wood.addColorStop(1,'#875125');
 g.fillStyle=wood;g.strokeStyle='#614023';g.lineWidth=4;g.lineJoin='round';
 g.beginPath();g.moveTo(-8,-6);g.lineTo(11,-9);g.lineTo(22,85);
 g.lineTo(1,90);g.closePath();g.fill();g.stroke();
 g.beginPath();g.moveTo(0,85);g.lineTo(29,79);g.lineTo(81,218);
 g.lineTo(70,253);g.lineTo(33,257);g.lineTo(18,232);g.closePath();
 g.fill();g.stroke();
 for(let i=0;i<5;i++)line(-4+i*2,1+i*13,14+i*2,6+i*13,'#29446a',3);
 g.restore();
 // Tears originate near the downcast face and fall with varied timing.
 const cryAmount=snap((t-.42)/.44);
 for(let i=0;i<7;i++){
  const phase=(t*.93+i*.22)%1.35;
  const alpha=cryAmount*(1-phase/1.35);
  if(alpha<=0)continue;
  const tx=neckX+45+phase*23+(i%2)*15,ty=neckY-125*scale+phase*190+phase*phase*100;
  g.save();g.globalAlpha*=alpha;g.translate(tx,ty);
  const watery=g.createLinearGradient(-8,-14,10,19);
  watery.addColorStop(0,'#eafcff');watery.addColorStop(.4,'#78dcff');watery.addColorStop(1,'#237cc5');
  g.fillStyle=watery;g.strokeStyle='#c5f4ff';g.lineWidth=1.8;
  g.beginPath();g.moveTo(0,-13);g.bezierCurveTo(8,1,11,12,0,17);
  g.bezierCurveTo(-11,12,-8,1,0,-13);g.fill();g.stroke();g.restore();
 }
 // Muted walking trails are secondary to the realistic production character.
 for(let i=0;i<4;i++)line(x-170-i*25,640+i*40,x-130-i*13,639+i*40,
  '#73cdf7',2.5,hold(t,.2,.48,2.75,3.25)*.35);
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