(() => {
  'use strict';

  const definitions = {
    'free-hit': { duration: 4.8, titleAt: 1.04, assets: ['stumps'] },
    four: { duration: 5.1, titleAt: 1.86, assets: ['cover-drive'] },
    stumped: { duration: 5.3, titleAt: 2.04, assets: ['stumps', 'cover-drive', 'keeper-low'] },
    'caught-behind': { duration: 5.4, titleAt: 2.50, assets: ['stumps', 'cover-drive', 'keeper-catch'] },
    out: { duration: 4.4, titleAt: .77, assets: [] },
    fifty: { duration: 5.8, titleAt: 1.35, assets: ['bat-salute'] },
    'hat-trick': { duration: 5.9, titleAt: 2.15, assets: ['stumps'] },
    'hat-trick-ball': { duration: 5.0, titleAt: .92, assets: [] },
    'all-out': { duration: 5.4, titleAt: 1.60, assets: ['stumps'] }
  };

  function makeRenderer(api) {
    const { ctx, gradient, layer, halo, polygon, ellipse, beam, sprite, title, plate, orbit, shock,
      flight, ball, stumps, mix, progress, enter, range, sweep, out } = api;
    const gold = '#ffd887';
    const cyan = '#91eaff';

    function lockup(effect, t, text, y, size, width, detail) {
      const p = progress(t, effect.titleAt, effect.titleAt + .46);
      layer(960,y+(1-p)*43,.83+.17*out(p),p,() => {
        plate(width*.535,detail?116:98,p,true);
        title(text,0,detail?-8:10,size,width);
        beam(Math.cos(t*2.5)*width*.40,-88,184,.72,'255,219,135');
        if (detail) {
          ctx.font='700 26px system-ui, sans-serif';
          ctx.textAlign='center';
          ctx.fillStyle=cyan;
          ctx.fillText(detail,0,79);
        }
      });
    }

    function pitch(t, alpha, creaseX = 1035) {
      layer(0,0,1,alpha,() => {
        const sheen = gradient(ctx, 365, 0, 1515, 0, [[0,'#11337800'],[.38,'#215ca074'],[.61,'#1b4e947a'],[1,'#11337800']]);
        polygon([[294,728],[480,627],[1444,627],[1634,728]],sheen,'#4093d75e',1.8);
        polygon([[creaseX-83,704],[creaseX+42,612],[creaseX+50,612],[creaseX-74,704]],'#cbefff','#70bdf4',1.8);
        beam(creaseX-14,656,224,.25+.11*Math.sin(t*4));
      });
    }

    function standingWicket(image, x, y, scale, opacity) {
      sprite(image,x,y,182*scale,opacity);
      layer(x,y-image.height/image.width*91*scale,scale,opacity,() => {
        polygon([[-68,-4],[68,-4],[68,4],[-68,4]],gold,'#885431',1.6);
      });
    }

    function freeHit(t, art, effect) {
      const reveal = sweep(t,.08,1.02);
      const glow = range(t,.06,.67,4.15,4.8);
      halo(960,348,579,329,glow,'24,111,246');
      layer(960,340,1,reveal,()=> {
        orbit(t*1.3,459,-.19,reveal);
        ellipse(184,184,null,'#369bff6f',2);
        ellipse(201,201,null,gold,4,t*2,t*2+Math.PI*1.16);
      });
      standingWicket(art.stumps,960,385,.46,.84*reveal);
      const p = progress(t,.12,.95);
      const x = mix(330,960,out(p));
      const y = mix(460,315,p)-126*Math.sin(p*Math.PI);
      ball(x,y,mix(20,69,reveal),range(t,.10,.4,1.15,1.72),t*8);
      shock(t-.94,960,360,.61);
      lockup(effect,t,'FREE HIT!',597,176,890,'NEXT DELIVERY');
    }

    function four(t, art, effect) {
      const hit=.73;
      const bounce=1.40;
      const boundary=1.83;
      const live=range(t,.02,.32,1.70,2.46);
      halo(993,541,669,240,live*.83);
      layer(1702,647,1,live,()=> {
        const ribbon=gradient(ctx,-255,-19,280,39,[[0,'#6ad4ff00'],[.32,'#6edaffaa'],[.67,'#fff2c7'],[1,'#6ad4ff00']]);
        polygon([[-250,53],[-59,-57],[-44,-57],[-229,53]],ribbon);
        polygon([[-237,53],[-49,-57],[-45,-57],[-232,53]],'#c4effedd');
      });
      sprite(art['cover-drive'],720-128*(1-sweep(t,.05,.67)),512,467,live, -.12*(1-sweep(t,.05,.67)));
      flight(t,.04,hit,p=>[-83+1010*p,433-55*p+38*p*p],25,enter(t,.09,.34));
      flight(t,hit,bounce,p=>[927+362*p,416-75*p+323*p*p],25,1);
      flight(t,bounce,boundary,p=>[1289+257*p,664-130*p+119*p*p],21,1);
      shock(t-hit,927,416,.57);
      shock(t-boundary,1546,653,.71,true);
      const reveal=range(t,1.62,2.20,4.43,4.99);
      layer(960,333,.54+.46*sweep(t,1.62,2.20),reveal,()=>{
        orbit(t,461,-.16,reveal);
        title('4',0,-17,477,485);
      });
      lockup(effect,t,'FOUR RUNS!',622,137,845);
    }

    function keeperPlay(t, art, effect, caught) {
      const edge=.70;
      const take=caught?1.46:1.13;
      const strike=1.58;
      const live=range(t,.025,.32,caught?2.53:2.03,caught?3.07:2.65);
      const wicketX=1125;
      const keeperX=1374;
      const handX=caught?1139:1154;
      const handY=caught?422:534;
      const grab=sweep(t,.54,take);
      const gloveTravel=caught?0:52*sweep(t,take,strike);
      const ballY=handY-(caught?0:33*sweep(t,take,strike));
      halo(1060,477,620,290,live*.77);
      pitch(t,live*.84,1051);
      sprite(art['cover-drive'],710,caught?565:474,410,live*.86,-.1*(1-sweep(t,.13,edge)));
      if (caught) standingWicket(art.stumps,wicketX,541,.43,live);
      else stumps(t,art.stumps,strike,wicketX,541,.43);
      sprite(art[caught?'keeper-catch':'keeper-low'],keeperX+(1-grab)*148-gloveTravel,502+(1-grab)*30,462,live);
      if (caught) {
        flight(t,.10,edge,p=>[-65+981*p,507+17*p-45*p*p],22,enter(t,.11,.36));
        flight(t,edge,take,p=>[916+(handX-916)*p,479+(handY-479)*p-73*Math.sin(p*Math.PI)],22,1);
        shock(t-edge,916,479,.34);
        shock(t-take,handX,handY,.75);
      } else {
        flight(t,.08,take,p=>[-65+(handX+65)*p,510+24*p-49*Math.sin(p*Math.PI)],22,enter(t,.1,.31));
        shock(t-strike,wicketX,504,.86,true);
      }
      if (t>=take) ball(handX-gloveTravel,ballY,18,live*.92,t*.3);
      lockup(effect,t,caught?'CAUGHT BEHIND!':'STUMPED!',caught?626:588,caught?140:172,caught?1080:920);
    }

    function outDecision(t, art, effect) {
      const rise=sweep(t,.09,.77);
      const pulse=enter(t,.11,.54)*(1-enter(t,.85,1.5));
      halo(960,445,624,325,rise*.83,'24,95,245');
      halo(960,438,415,216,pulse*.92,'221,42,36');
      layer(960,443,.46+.54*rise,rise,()=> {
        orbit(t*.9,443,-.10,rise);
        polygon([[-279,-131],[279,-131],[346,0],[279,131],[-279,131],[-346,0]],'#171d3f','#fb8c62',5);
        polygon([[-263,-116],[263,-116],[321,0],[263,116],[-263,116],[-321,0]],'#090e25','#ffcf88',1.7);
        for (const side of [-1,1]) {
          polygon([[side*207,-98],[side*259,-98],[side*316,-11]],'#ef593b9f');
          polygon([[side*207,98],[side*259,98],[side*316,11]],'#ef593b9f');
        }
      });
      shock(t-.79,960,441,.72,true);
      lockup(effect,t,'OUT!',451,202,638);
    }

    function fifty(t, art, effect) {
      const lift=sweep(t,.08,1.28);
      const move=1-lift;
      halo(960,339,694,411,enter(t,.06,.79),'18,86,245');
      layer(1040,376,1,lift,()=>orbit(t*.91,530,-.17,lift));
      sprite(art['bat-salute'],677-296*move,449+83*move,285,enter(t,.11,.67),-.11*move);
      shock(t-1.12,1080,367,.93,true);
      const reveal=progress(t,.95,1.53);
      layer(1070,356, .51+.49*out(reveal),reveal,()=>{
        title('50',0,-9,432,628);
        beam(114*Math.sin(t*2.5),-122,203,.72,'255,218,118');
      });
      lockup(effect,t,'HALF-CENTURY!',641,145,1044,'50 RUNS');
    }

    function ringedBall(x,y,alpha,lit,t) {
      layer(x,y,1,alpha,()=> {
        const strength=lit?1:.53+.23*Math.cos(t*8);
        ellipse(97,97,'#082459b8',lit?gold:cyan,lit?5:2);
        ellipse(111,111,null,lit?'#49caffb8':'#39a9ff83',3,t,t+Math.PI*1.40);
        halo(0,0,147,132,strength*.68,lit?'39,151,255':'28,117,250');
        if (lit) ball(0,0,59,strength,t*2.4);
        else {
          ctx.font='800 74px system-ui, sans-serif';
          ctx.fillStyle=cyan;
          ctx.textAlign='center';
          ctx.fillText('3',0,26);
        }
      });
    }

    function hatTrickBall(t, art, effect) {
      const reveal=sweep(t,.09,.88);
      halo(960,335,674,310,reveal*.90);
      for (let i=0;i<3;i++) {
        const side=i-1;
        const p=sweep(t,.09+i*.16,.58+i*.18);
        ringedBall(960+side*(279+138*(1-p)),321+(1-p)*109,p,i<2,t+i*.26);
      }
      beam(1240,316,147,reveal*(.48+.32*Math.cos(t*7)));
      lockup(effect,t,'HAT-TRICK BALL!',579,148,1082,'TWO WICKETS IN TWO BALLS');
    }

    function hatTrick(t, art, effect) {
      const strikes=[.67,1.29,1.92];
      halo(960,391,716,351,range(t,.06,.59,3.05,4.69));
      for (const [i, strike] of strikes.entries()) {
        const x=613+i*347;
        const alpha=range(t, .08+i*.25,.41+i*.25,2.25,2.91);
        layer(x,399,1,alpha,() => {
          ellipse(134,149,'#0724567a',t>=strike?gold:cyan,t>=strike?4:2);
        });
        if (t<strike) standingWicket(art.stumps,x,403,.43,alpha);
        else stumps(t-strike+1.02,art.stumps,1.02,x,403,.43);
        flight(t,strike-.43,strike,p=>[x-311+311*p,398-159*p+141*p*p],21,enter(t,strike-.43,strike-.29));
        shock(t-strike,x,380,.48,true);
        const scored=range(t,strike+.11,strike+.32,4.50,5.54);
        layer(x,385,1,scored,()=>title(String(i+1),0,0,223,239));
      }
      lockup(effect,t,'HAT-TRICK!',626,172,1015,'THREE WICKETS IN THREE BALLS');
    }

    function allOut(t, art, effect) {
      const end=1.20;
      const p=sweep(t,.05,.76);
      halo(960,391,752,352,range(t,.04,.56,4.39,5.36),'12,84,231');
      layer(960,399,1,p,()=>orbit(t,534,-.16,p));
      for (const side of [-1,0,1]) {
        const strike=end+Math.abs(side)*.14;
        const x=960+side*345;
        stumps(t,art.stumps,strike,x,431,.63-Math.abs(side)*.14);
        shock(t-strike,x,437,side===0?.92:.55,true);
      }
      flight(t,.10,end,p=>[-90+1050*p,612-123*p-52*p*p],30,enter(t,.1,.42));
      lockup(effect,t,'ALL OUT!',557,192,936,'INNINGS COMPLETE');
    }

    const renderers = {
      'free-hit': freeHit,
      four,
      stumped: (t, art, effect) => keeperPlay(t,art,effect,false),
      'caught-behind': (t, art, effect) => keeperPlay(t,art,effect,true),
      out: outDecision,
      fifty,
      'hat-trick': hatTrick,
      'hat-trick-ball': hatTrickBall,
      'all-out': allOut
    };
    return (t, art, effect) => renderers[effect.id](t,art,effect);
  }

  window.levelUpCricket = {
    definitions: Object.fromEntries(Object.entries(definitions).map(([id, effect]) => [id, { id, ...effect }])),
    makeRenderer
  };
})();
