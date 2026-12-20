(() => {
'use strict';
// Additional event-specific LevelUp cricket graphics.
// Preview only: no OBS API calls, no scoring or external data.
// Retains existing SIX variants in variants.js unchanged.
const canvas=document.getElementById('stage');
const c=canvas.getContext('2d',{alpha:true}), PI=Math.PI, TAU=PI*2;
const clamp=v=>Math.max(0,Math.min(1,v)), mix=(a,b,v)=>a+(b-a)*v;
const out=v=>1-Math.pow(1-clamp(v),3), smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
const rise=(t,a,b)=>smooth((t-a)/(b-a));
const alpha=(t,a,b,d,e)=>rise(t,a,b)*(1-rise(t,d,e));
const specs={
  four:['FOUR!','BOUNDARY','GROUND SHOT'],
  catch:['AWESOME','CATCH!','SPECTACULAR GRAB'],
  bowled:['CLEAN','BOWLED!','STUMPS DESTROYED'],
  'hit-wicket':['HIT','WICKET!','UNFORTUNATE DISMISSAL'],
  'run-out':['RUN','OUT!','DIRECT HIT'],
  stumped:['STUMPED!','','QUICK HANDS'],
  'caught-behind':['CAUGHT','BEHIND!','THE EDGE!'],
  duck:['DUCK!','','OUT FOR ZERO'],
  fifty:['50','RUNS','HALF CENTURY']
};
function rng(i){const v=Math.sin(i*115.381+23.9)*43443.121;return v-Math.floor(v);}
function stroke(x1,y1,x2,y2,color,width,opacity=1){
 if(opacity<=0)return;
 c.save();c.globalAlpha*=opacity;c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';
 c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.restore();
}
function orb(x,y,r,strength,rgb){
 if(strength<=0)return;
 const gr=c.createRadialGradient(x,y,0,x,y,r);
 gr.addColorStop(0,'rgba('+rgb+','+(strength*.55)+')');
 gr.addColorStop(.48,'rgba('+rgb+','+(strength*.20)+')');gr.addColorStop(1,'rgba('+rgb+',0)');
 c.fillStyle=gr;c.fillRect(x-r,y-r,r*2,r*2);
}
function bigText(str,x,y,size,fill,shadow='#132b4c',weight=1000){
 if(!str)return;
 c.save();c.textAlign='center';c.textBaseline='middle';
 c.font='italic '+weight+' '+size+'px system-ui,Segoe UI,Arial,sans-serif';
 c.lineJoin='round';c.lineWidth=Math.max(10,size*.065);c.strokeStyle=shadow;
 c.strokeText(str,x,y);c.fillStyle=fill;c.fillText(str,x,y);c.restore();
}
function cricketBall(x,y,r,rotation,opacity=1){
 c.save();c.globalAlpha*=opacity;c.translate(x,y);c.rotate(rotation);
 const g=c.createRadialGradient(-r*.37,-r*.35,r*.1,r*.06,r*.1,r*1.1);
 g.addColorStop(0,'#f9a694');g.addColorStop(.30,'#d74c4a');
 g.addColorStop(.7,'#8f1934');g.addColorStop(1,'#2c0c25');
 c.shadowBlur=r*.55;c.shadowColor='#fd6f4c';c.fillStyle=g;
 c.beginPath();c.arc(0,0,r,0,TAU);c.fill();c.shadowBlur=0;
 c.lineWidth=Math.max(2.6,r*.08);c.strokeStyle='#f5d6b5';
 for(let i of [-1,1]){
   c.beginPath();c.ellipse(i*r*.13,0,r*.62,r*.92,i*.24,1.92,4.35);c.stroke();
 }
 c.restore();
}
function bat(x,y,rotation,size=1,opacity=1){
 c.save();c.globalAlpha*=opacity;c.translate(x,y);c.rotate(rotation);c.scale(size,size);
 c.fillStyle='#d4a16c';c.strokeStyle='#623c27';c.lineWidth=9;
 c.beginPath();c.moveTo(-28,-160);c.lineTo(28,-160);c.lineTo(42,115);
 c.quadraticCurveTo(0,151,-42,115);c.closePath();c.fill();c.stroke();
 c.fillStyle='#f7dcaf';c.fillRect(-16,-267,32,111);
 for(let y=-245;y<-174;y+=13)stroke(-15,y,15,y,'#283654',5);
 c.restore();
}
function stumps(t,breakAt=1,kind=2,baseY=725){
 c.save();
 for(let i=-1;i<=1;i++){
 const impact=out((t-breakAt)/.24), dx=i*69;
 c.save();c.translate(960+dx,baseY);
 c.rotate((i*impact*.64));
 c.fillStyle='#d5a05e';c.shadowColor='#e9b46c';c.shadowBlur=16;
 c.fillRect(-13,-266,26,275);c.restore();
 }
 for(let i=0;i<2;i++){
 const q=out((t-breakAt)/.25),px=925+i*70+(i?1:-1)*120*q,py=baseY-276-145*q;
 c.save();c.translate(px,py);c.rotate(q*(i?2:-2));
 c.fillStyle='#ffe3ad';c.fillRect(-41,-9,82,18);c.restore();
 }
 c.restore();
}
function rope(t){
 const a=alpha(t,.15,.28,1.65,2.22);if(!a)return;
 c.save();c.globalAlpha*=a;c.beginPath();c.moveTo(80,880);
 c.bezierCurveTo(480,735,1380,905,1850,682);
 c.shadowColor='#ffe171';c.shadowBlur=20;c.lineWidth=14;
 c.strokeStyle='#ffe6a3';c.stroke();c.restore();
}
function sparks(t,x,y,kind,begin=.95){
 const p=clamp((t-begin)/1.15),a=alpha(t,begin,begin+.18,begin+1.5,begin+2.25);
 if(!a)return;const primary=kind===2?'#ff9c36':'#efd18d',secondary=kind===2?'#62e6ff':'#69c4f5';
 orb(x,y,680,a,kind===2?'224,84,25':'36,109,217');
 for(let i=0;i<46;i++){
   const theta=TAU*i/46+rng(i)*.21,inner=90+100*p,outer=inner+p*(380+rng(i+23)*400);
   stroke(x+Math.cos(theta)*inner,y+Math.sin(theta)*inner*.65,
          x+Math.cos(theta)*outer,y+Math.sin(theta)*outer*.65,
          i%3===0?primary:secondary,2+rng(i+3)*(kind===2?14:8),a*(1-p*.4));
 }
}
function flight(t,pts,start,end,kind,size=51){
 const p=clamp((t-start)/(end-start)),a=alpha(t,start,start+.12,end+.14,end+.40);
 if(!a)return;
 function position(u){
   const split=pts.length-1, n=Math.min(split-1,Math.floor(u*split)),v=u*split-n;
   const smoothV=v*v*(3-2*v);return {x:mix(pts[n][0],pts[n+1][0],smoothV),
     y:mix(pts[n][1],pts[n+1][1],smoothV)};
 }
 c.save();c.globalAlpha*=a;
 for(let j=13;j>=1;j--){
   const old=position(Math.max(0,p-j*.028));
   orb(old.x,old.y,60+j*5,(1-j/15)*.48,kind===2?'252,120,33':'47,157,241');
 }
 const pos=position(p), r=size*(.68+.42*Math.sin(p*PI));
 cricketBall(pos.x,pos.y,r,t*9);
 c.restore();
}
function gloves(t,baseX=1080,baseY=450){
 const p=out((t-.30)/.65),a=alpha(t,.2,.5,1.35,1.8);
 c.save();c.globalAlpha*=a;
 for(const sign of [-1,1]){
 const x=baseX+sign*(128-75*p),y=baseY+95*(1-p);
 c.save();c.translate(x,y);c.rotate(sign*.24);
 c.shadowColor='#5be4ff';c.shadowBlur=18;c.fillStyle='#e7f5fd';
 c.beginPath();c.ellipse(0,0,69,94,0,0,TAU);c.fill();
 c.fillStyle='#5c98db';c.fillRect(-55,57,110,37);
 c.restore();
 }
 c.restore();
}
function fieldAction(event,kind,t){
 const act=kind===2? '#f7ad4e':'#d9c784';
 if(event==='four'){
   rope(t);
   flight(t,[[80,760],[500,655],[1040,710],[1600,780],[1980,640]],.10,1.30,kind,42);
   sparks(t,1320,678,kind,1.12);
 }else if(event==='catch'||event==='caught-behind'){
   flight(t,event==='catch'?[[80,145],[425,195],[715,485],[1010,425]]:[[280,670],[620,500],[875,475],[1080,450]],.03,1.05,kind,49);
   gloves(t,event==='catch'?1010:1080,event==='catch'?425:450);
   sparks(t,event==='catch'?1010:1080,event==='catch'?425:450,kind,1.02);
 }else if(event==='bowled'){
   bat(600,635,-.72,.7,alpha(t,.05,.3,.95,1.45));
   flight(t,[[100,850],[470,770],[750,695],[960,600]],.02,1.08,kind,44);
   stumps(t,1.04,kind);sparks(t,960,510,kind,1.07);
 }else if(event==='hit-wicket'){
   bat(680,680,.48+out((t-.28)/.65)*1.0,1,alpha(t,.03,.18,1.55,2.25));
   stumps(t,.95,kind);sparks(t,960,520,kind,.95);
 }else if(event==='run-out'){
   flight(t,[[120,300],[450,400],[710,530],[960,610]],.02,.9,kind,40);
   c.save();c.globalAlpha*=alpha(t,.1,.3,1.05,1.72);
   for(let i=0;i<4;i++){
     const x=1300-245*out((t-.1)/.95)+i*50;
     stroke(x,810-i*15,x-85,830-i*9,act,17-i*2);
   } c.restore();
   stumps(t,.91,kind);sparks(t,960,550,kind,.92);
 }else if(event==='stumped'){
   gloves(t,1030,470);stumps(t,1.04,kind);sparks(t,960,540,kind,1.03);
 }else if(event==='duck'){
   flight(t,[[320,625],[620,530],[960,780]],.10,.84,kind,30);
   c.save();c.globalAlpha*=alpha(t,.25,.48,1.35,1.92);
   for(let i=0;i<4;i++)stroke(750+i*90,730,730+i*90,850,'#6fd2fd',12);
   c.restore();sparks(t,960,520,kind,.95);
 }else if(event==='fifty'){
   for(let i=0;i<20;i++){
     const a=i*TAU/20;
     const p=out((t-.27-i*.018)/1.15);
     const x=960+Math.cos(a)*540*p,y=510+Math.sin(a)*310*p;
     orb(x,y,85,alpha(t,.22,.50,3.7,4.42),i%2?'228,181,69':'68,182,243');
   }
   sparks(t,960,490,kind,.83);
 }
}
function caption(event,kind,t){
 const info=specs[event];if(!info)return;
 const titleA=alpha(t,1.5,1.94,4.20,4.98);
 if(titleA<=0)return;
 const p=out((t-1.54)/.47),sc=.55+.45*p;
 c.save();c.globalAlpha*=titleA;c.translate(960,485);c.scale(sc,sc);
 if(kind===3){
   const w=1190;
   const g=c.createLinearGradient(-w/2,0,w/2,0);
   g.addColorStop(0,'rgba(12,44,101,0)');
   g.addColorStop(.18,'rgba(9,47,112,.92)');
   g.addColorStop(.50,'rgba(6,19,58,.93)');
   g.addColorStop(.82,'rgba(9,47,112,.92)');
   g.addColorStop(1,'rgba(12,44,101,0)');
   c.fillStyle=g;c.fillRect(-w/2,-185,w,375);
   stroke(-505,-177,505,-177,'#e8c57a',5);
   stroke(-505,189,505,189,'#75d8f6',5);
 }else{
   orb(0,0,540,.85,'15,100,255');
   for(let i=0;i<16;i++){
      const a=i*TAU/16,rad=240+120*p;
      stroke(Math.cos(a)*rad,Math.sin(a)*rad*.70,Math.cos(a)*(rad+180),Math.sin(a)*(rad+180)*.70,
         i%2?'#ffbf6a':'#82efff',5+i%3*4);
   }
 }
 const isLong=info[0].length>8;
 bigText(info[0],0,info[1]?-65:0,isLong?135:(event==='fifty'?320:190),
   kind===2?'#f4fbff':'#fff6da',kind===2?'#123b76':'#14305c');
 if(info[1])bigText(info[1],0,130,155,kind===2?'#ffbe73':'#f6d188','#19375e');
 c.restore();
 const lineA=alpha(t,2.2,2.55,4.16,4.75);
 c.save();c.globalAlpha*=lineA;
 bigText(info[2],960,795,52,kind===2?'#a7f4ff':'#ddf5ff','#122e57',900);
 c.restore();
}
window.levelUpEventFX=(event,kind,t)=>{
 if(!Object.hasOwn(specs,event))return false;
 fieldAction(event,kind,t);
 caption(event,kind,t);
 return true;
};
})();
