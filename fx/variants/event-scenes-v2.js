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
 // Purpose-made Kind-2 character, not the production duck/sob sprite.
 // Transparent character animation: steps, lowered head, bat drag, falling tears.
 const x=lerp(230,795,snap((t-.08)/2.68)), y=640+Math.abs(Math.sin((t-.08)*10))*12;
 const intensity=hold(t,.07,.28,2.68,3.24), gait=Math.sin((t-.08)*10);
 if(intensity<=0)return;
 g.save();g.globalAlpha*=intensity;
 // Ground shadow is only beneath the walking character.
 g.save();g.globalAlpha*=.22;
 g.fillStyle='#12376a';g.beginPath();g.ellipse(x+20,882,180,26,0,0,TAU);g.fill();g.restore();
 g.translate(x,y);
 g.scale(1.03,1.03);
 // Feet move opposite each other, giving an unmistakable walking cycle.
 for(const [i,phase] of [[0,1],[1,-1]]){
   const step=gait*phase;
   const footX=25+i*88+step*36;
   const footY=165-Math.max(0,step)*33;
   line(footX-5,112,footX,footY-13,'#e68c26',21);
   g.save();g.translate(footX+31,footY);
   g.rotate(step*.13);
   g.fillStyle='#fda52d';g.strokeStyle='#a85019';g.lineWidth=5;
   g.beginPath();g.moveTo(-36,-10);g.quadraticCurveTo(-10,-26,12,-9);
   g.quadraticCurveTo(66,-9,73,5);g.quadraticCurveTo(61,29,8,25);
   g.quadraticCurveTo(-34,30,-36,-10);g.fill();g.stroke();g.restore();
 }
 // Duck body and tail point away from the direction of travel.
 g.save();g.rotate(.035*gait);
 const body=g.createRadialGradient(3,-8,15,38,0,190);
 body.addColorStop(0,'#fff8d2');body.addColorStop(.62,'#f7dc73');body.addColorStop(1,'#d89634');
 g.fillStyle=body;g.strokeStyle='#b17430';g.lineWidth=7;
 g.beginPath();g.ellipse(0,0,166,135,-.07,0,TAU);g.fill();g.stroke();
 poly([[-115,5],[-208,-46],[-169,62],[-122,70]],'#ffe48c','#b67e35',6);
 // Folded wing rests down, slumped with disappointment.
 g.fillStyle='#e8b957';g.beginPath();g.ellipse(28,27,94,52,-.27,0,TAU);
 g.fill();g.stroke();
 g.restore();
 // Hanging bat: gripped by the drooping wing, trailing along the ground.
 const sway=.04*gait;
 g.save();g.translate(124,31);g.rotate(.16+sway);
 line(0,0,45,108,'#b77b37',17);
 const wood=g.createLinearGradient(34,120,99,285);
 wood.addColorStop(0,'#fce3a9');wood.addColorStop(.55,'#d9a164');wood.addColorStop(1,'#966136');
 g.fillStyle=wood;g.strokeStyle='#734221';g.lineWidth=6;
 poly([[30,107],[67,104],[111,252],[101,291],[74,301],[59,280]],wood,'#704221',6);
 for(let z=0;z<4;z++)line(13+z*6,23+z*12,33+z*6,38+z*12,'#253853',4);
 g.restore();
 // Neck and downcast head are animated separately. Lowering is visible.
 const bow=snap((t-.12)/.62);
 g.save();g.translate(121,-91);g.rotate(.12+.33*bow+.025*Math.sin(t*4));
 g.fillStyle='#f5d06e';g.strokeStyle='#ac7631';g.lineWidth=7;
 g.beginPath();g.ellipse(24,-36,91,101,0,0,TAU);g.fill();g.stroke();
 // Tuft of feathers.
 for(let i=0;i<3;i++)line(-12+i*19,-126,-8+i*18,-154-(i%2)*15,'#f5d780',14);
 // Beak droops along with head, pointing toward the floor.
 poly([[69,-29],[158,-8],[160,21],[68,12]],'#ff9c25','#b85b16',6);
 // Closed downcast eye and eyebrow.
 g.strokeStyle='#392f2f';g.lineWidth=8;g.lineCap='round';
 g.beginPath();g.moveTo(9,-61);g.quadraticCurveTo(31,-42,54,-57);g.stroke();
 g.beginPath();g.moveTo(4,-81);g.quadraticCurveTo(27,-88,58,-78);g.stroke();
 // Repeating crying tears fall down the head and onto the ground.
 for(let i=0;i<5;i++){
  const age=(t*.91+i*.23)%1.35;
  const px=51+age*22+Math.sin(i)*11,py=-47+age*155+age*age*100;
  const opacity=.88*(1-age/1.35);
  g.save();g.globalAlpha*=Math.max(0,opacity);
  const grad=g.createLinearGradient(px,py-17,px+10,py+20);
  grad.addColorStop(0,'#e5ffff');grad.addColorStop(.42,'#72deff');grad.addColorStop(1,'#167bc9');
  g.fillStyle=grad;g.strokeStyle='#d2faff';g.lineWidth=2.5;
  g.beginPath();g.moveTo(px,py-18);g.bezierCurveTo(px+9,py,px+14,py+10,px+5,py+18);
  g.bezierCurveTo(px-11,py+20,px-8,py+7,px,py-18);g.fill();g.stroke();g.restore();
 }
 g.restore();g.restore();
 // Speed lines remain behind the walk and do not obscure the character.
 const lineA=hold(t,.15,.37,2.4,3.0);
 for(let i=0;i<5;i++)line(x-240-i*43,650+i*41,x-160-i*22,638+i*41,
    i%2?'#6ee6ff':'#ffc66c',4+i*1.2,lineA*.55);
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