(() => {
  'use strict';
  // LevelUp Cricket FX Kind-2 (anime/action) and Kind-3 (premium broadcast).
  // Standalone, transparent 1920×1080 browser source. Existing FX untouched.
  const query = new URLSearchParams(location.search);
  const kind = Number(query.get('kind'));
  const event = query.get('effect');
  const supported = {
    catch: ['AWESOME', 'CATCH!', 'FIELDER MAGIC'],
    bowled: ['CLEAN', 'BOWLED!', 'STUMPS SHATTERED'],
    'hit-wicket': ['HIT', 'WICKET!', 'UNLUCKY DISMISSAL'],
    'run-out': ['RUN', 'OUT!', 'LIGHTNING THROW'],
    four: ['FOUR!', '', 'BOUNDARY'],
    six: ['SIX!', '', 'MAXIMUM'],
    stumped: ['STUMPED!', '', 'QUICK GLOVES'],
    'caught-behind': ['CAUGHT', 'BEHIND!', 'EDGE TAKEN'],
    duck: ['DUCK!', '', 'OUT FOR ZERO'],
    fifty: ['FIFTY!', '', 'HALF CENTURY']
  };
  const allowedKinds = {
    catch:[2,3],bowled:[2,3],'hit-wicket':[2],'run-out':[2],
    four:[2,3],six:[2,3],stumped:[2],'caught-behind':[2],duck:[2],fifty:[2]
  };
  const canvas=document.getElementById('stage'),ctx=canvas.getContext('2d',{alpha:true});
  if (!Object.hasOwn(supported,event) || !allowedKinds[event].includes(kind)) {
    canvas.dataset.state='idle'; return;
  }
  const W=1920,H=1080,DURATION=5.35,TAU=Math.PI*2,INFO=supported[event];
  const color=kind===2?'#ffb347':'#f1d28c';
  const cyan=kind===2?'#5bebff':'#89d9ff';
  const clamp=n=>Math.max(0,Math.min(1,n));
  const ease=n=>1-Math.pow(1-clamp(n),3);
  const fade=(t,a,b)=>clamp((t-a)/(b-a));
  const envelope=(t,a,b,c,d)=>fade(t,a,b)*(1-fade(t,c,d));
  function seed(i){let v=Math.sin(i*127.1+event.length*33.7)*43758.5453;return v-Math.floor(v);}
  function glow(x,y,r,alpha,rgb){
    if(alpha<=0)return;
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'rgba('+rgb+','+(alpha*.55)+')');
    g.addColorStop(.35,'rgba('+rgb+','+(alpha*.2)+')');
    g.addColorStop(1,'rgba('+rgb+',0)');
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  function line(x1,y1,x2,y2,width,stroke,alpha=1){
    ctx.save();ctx.globalAlpha*=alpha;ctx.lineWidth=width;ctx.lineCap='round';
    ctx.strokeStyle=stroke;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();ctx.restore();
  }
  function text(txt,x,y,size,fill,stroke='#08213c',strokeWidth=11){
    if(!txt)return;
    ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='italic 1000 '+size+'px system-ui, Arial, sans-serif';
    ctx.lineJoin='round';ctx.strokeStyle=stroke;ctx.lineWidth=strokeWidth;
    ctx.strokeText(txt,x,y);ctx.fillStyle=fill;ctx.fillText(txt,x,y);ctx.restore();
  }
  function ball(x,y,r,spin=0) {
    ctx.save();ctx.translate(x,y);ctx.rotate(spin);
    const g=ctx.createRadialGradient(-r*.35,-r*.45,r*.1,0,0,r);
    g.addColorStop(0,'#ff9c86');g.addColorStop(.45,'#cc3044');g.addColorStop(1,'#500e2d');
    ctx.shadowBlur=22;ctx.shadowColor='#ff647c';ctx.fillStyle=g;
    ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();ctx.shadowBlur=0;
    ctx.strokeStyle='#ffe1b8';ctx.lineWidth=Math.max(3,r*.1);
    ctx.beginPath();ctx.arc(-r*.12,0,r*.66,-1.2,1.2);ctx.stroke();
    ctx.beginPath();ctx.arc(r*.12,0,r*.66,1.94,4.35);ctx.stroke();ctx.restore();
  }
  function stumps(t,alpha){
    ctx.save();ctx.globalAlpha*=alpha;
    const impact=event==='bowled'||event==='hit-wicket'||event==='stumped'||event==='run-out';
    const split=impact?ease((t-.72)/.45):0;
    const positions=[-70,0,70];
    positions.forEach((dx,i)=>{
      ctx.save();ctx.translate(960+dx,555);ctx.rotate((i-1)*split*.38);
      const g=ctx.createLinearGradient(-14,0,14,0);g.addColorStop(0,'#995328');g.addColorStop(.5,'#ffe6a6');g.addColorStop(1,'#b47130');
      ctx.fillStyle=g;ctx.fillRect(-14,-140,28,290);ctx.restore();
    });
    for(let i=0;i<2;i++){ctx.save();ctx.translate(925+i*70,415-split*100);ctx.rotate(split*(i?1:-1)*1.6);ctx.fillStyle='#fce2a4';ctx.fillRect(-40,-10,80,20);ctx.restore();}
    ctx.restore();
  }
  function anime(t) {
    const buildup=envelope(t,0,.2,3.9,4.65);
    glow(960,435,850,buildup,'14,93,255');
    const impact=ease((t-.53)/.37);
    const outward=200+impact*700;
    for(let i=0;i<46;i++){
      const a=TAU*i/46+seed(i)*.15;
      const inner=90+impact*110+seed(i+71)*85;
      const outer=inner+outward*(.35+seed(i+10)*.8);
      line(960+Math.cos(a)*inner,430+Math.sin(a)*inner*.6,
           960+Math.cos(a)*outer,430+Math.sin(a)*outer*.6,
           3+seed(i+5)*12,i%3===0?color:cyan,buildup*.7);
    }
    if(['bowled','hit-wicket','stumped','run-out'].includes(event))stumps(t,buildup*.9);
    if(['four','six','catch','caught-behind'].includes(event)){
      const p=ease(Math.min(t,1.05)/1.05),x=-120+p*1180,y=700-p*420-(event==='six'?Math.sin(p*Math.PI)*150:0);
      for(let i=0;i<9;i++)line(x-i*38,y+i*19,x-i*80,y+i*24,9-i*.7, i%2?cyan:color,buildup*.7);
      ball(x,y,56,t*8);
    }
    if(event==='fifty')for(let i=0;i<10;i++)ball(520+i*100,690-Math.sin(t*2+i)*80,9,t);
    if(event==='duck')ball(970,430,36,t*4);
    ctx.save();
    const title=envelope(t,.62,.97,4.27,4.86),scale=.55+ease((t-.66)/.35)*.45;
    ctx.translate(960,420);ctx.scale(scale,scale);
    ctx.globalAlpha*=title;ctx.shadowBlur=38;ctx.shadowColor='#16bafc';
    text(INFO[0],0,INFO[1]?-63:15,INFO[0].length>9?138:205,'#f7fdff','#082e64',17);
    if(INFO[1])text(INFO[1],0,124,184,color,'#1b183f',15);
    ctx.restore();
    ctx.save();ctx.globalAlpha*=envelope(t,1.16,1.58,4.0,4.75);
    text(INFO[2],960,727,57,cyan,'#061730',8);
    ctx.restore();
  }
  function premium(t){
    const enter=ease(t/.7),alpha=envelope(t,0,.35,4.4,5.2);
    const cx=960,cy=410;
    glow(cx,cy,760,alpha,'18,91,187');
    ctx.save();ctx.translate(cx,cy);ctx.globalAlpha*=alpha;
    for(let i=0;i<3;i++){
      const rad=180+i*68;
      ctx.beginPath();ctx.ellipse(0,0,rad,rad*.76,0,(-.4+i*.28)+t*.2,Math.PI*1.55+t*.22);
      ctx.strokeStyle=i===1?color:cyan;ctx.lineWidth=5-i;ctx.shadowColor=color;ctx.shadowBlur=15;ctx.stroke();
    }
    for(let i=0;i<28;i++){
      const a=seed(i)*TAU+t*(i%2?.12:-.12),r=250+seed(i+30)*235;
      ctx.fillStyle=i%3?cyan:color;
      ctx.globalAlpha=alpha*(.25+seed(i+40)*.65);ctx.fillRect(Math.cos(a)*r,Math.sin(a)*r*.7,4+seed(i+60)*7,4+seed(i+50)*7);
    }
    ctx.restore();
    ctx.save();ctx.globalAlpha*=alpha;ctx.translate(cx,cy);
    const width=1150*enter;const g=ctx.createLinearGradient(-width/2,0,width/2,0);
    g.addColorStop(0,'rgba(8,28,72,.0)');g.addColorStop(.17,'rgba(12,49,103,.97)');
    g.addColorStop(.5,'rgba(5,22,56,.98)');g.addColorStop(.83,'rgba(12,49,103,.97)');
    g.addColorStop(1,'rgba(8,28,72,.0)');
    ctx.fillStyle=g;ctx.fillRect(-width/2,-124,width,249);
    line(-width*.42,-124,width*.42,-124,5,color);line(-width*.42,125,width*.42,125,5,cyan);
    ctx.restore();
    const headline=envelope(t,.42,.78,4.3,4.95);
    ctx.save();ctx.globalAlpha*=headline;
    text(INFO[0],960,INFO[1]?363:422,INFO[0].length>9?138:185,'#f6f4ed','#05204b',14);
    if(INFO[1])text(INFO[1],960,525,150,color,'#05204b',13);
    text('LEVELUP  •  CRICKET',960,679,37,cyan,'#0a2448',5);
    ctx.restore();
  }
  let start,frame;
  function render(now){
    if(start===undefined)start=now;
    const t=Math.min(DURATION,(now-start)/1000);
    ctx.clearRect(0,0,W,H);
    if(kind===2)anime(t);else premium(t);
    if(t<DURATION)frame=requestAnimationFrame(render);
    else {ctx.clearRect(0,0,W,H);canvas.dataset.state='finished';}
  }
  canvas.dataset.state='playing';
  frame=requestAnimationFrame(render);
})();