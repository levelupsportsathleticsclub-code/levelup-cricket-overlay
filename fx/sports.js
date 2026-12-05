(() => {
  'use strict';

  const { events } = window.levelUpCatalog;
  const actor = (art, x, y, width, flip = false) => ({ art, x, y, width, flip });
  const profiles = {
    'volley-spike': {
      net: 'high', actors: [actor('spiker', 757, 452, 374)],
      track: [[-70,365,0], [937,283,-196], [1540,664,-70]], hit: 1, rush: true
    },
    'volley-serve': {
      net: 'high', actors: [actor('spiker', 671, 463, 372)],
      track: [[713,585,0], [848,289,-80], [1640,650,-230]], hit: 1, rush: true
    },
    'volley-block': {
      net: 'high', actors: [actor('blocker', 1073, 441, 395)],
      track: [[-70,294,0], [1067,171,-123], [400,650,-64]], hit: 1, rush: true
    },
    'volley-rally': {
      net: 'high', actors: [actor('spiker', 665, 458, 330), actor('blocker', 1325, 448, 303, true)],
      track: [[-62,486,0], [826,307,-204], [1329,188,-180], [825,307,-176], [1605,654,-100]], hit: 3
    },
    'pickle-dink': {
      net: 'low', actors: [actor('dinker', 737, 536, 400)],
      track: [[-70,546,0], [917,501,-52], [1130,567,-75], [1313,638,-59]], hit: 1
    },
    'pickle-rally': {
      net: 'low', actors: [actor('dinker', 656, 549, 364), actor('driver', 1321, 503, 340, true)],
      track: [[-70,535,0], [819,514,-58], [1170,416,-126], [823,517,-107], [1560,648,-138]], hit: 3
    },
    'pickle-drive': {
      net: 'low', actors: [actor('driver', 759, 496, 410)],
      track: [[-60,500,0], [934,400,-69], [1638,639,-87]], hit: 1, rush: true
    },
    'pickle-winner': {
      net: 'low', actors: [actor('driver', 758, 499, 397)],
      track: [[-55,609,0], [932,408,-104], [1343,535,-84], [1665,665,-58]], hit: 2, rush: true
    },
    'futsal-goal': {
      net: 'goal', actors: [actor('striker', 720, 476, 500)],
      track: [[553,678,0], [951,364,-21], [1497,452,-36]], hit: 2, rush: true
    },
    'futsal-save': {
      net: 'goal', actors: [actor('keeper', 1221, 446, 490)],
      track: [[-70,610,0], [988,410,-125], [638,229,-79]], hit: 1, rush: true
    },
    'futsal-triple': {
      net: 'goal', actors: [actor('striker', 716, 468, 446)],
      track: [[666,665,0], [1478,445,-137]], hit: 1, burst: 3, numeral: '3'
    },
    'futsal-penalty': {
      net: 'goal', actors: [actor('striker', 728, 485, 449), actor('keeper', 1434, 501, 276)],
      track: [[725,660,0], [946,388,-12], [1501,413,-28]], hit: 2, rush: true
    },
    'futsal-award': { portrait: 'striker' },
    'badminton-smash': {
      net: 'middle', actors: [actor('smasher', 741, 463, 334)],
      track: [[-36,415,0], [740,235,-211], [1515,680,-47]], hit: 1, rush: true
    },
    'badminton-ace': {
      net: 'middle', actors: [actor('receiver', 686, 501, 365)],
      track: [[776,617,0], [851,545,-13], [1501,667,-266]], hit: 1
    },
    'badminton-rally': {
      net: 'middle', actors: [actor('receiver', 667, 525, 364), actor('smasher', 1322, 501, 321, true)],
      track: [[-58,651,0], [843,558,-80], [1336,272,-244], [833,555,-122], [1516,664,-255]], hit: 3
    },
    'baseball-homer': {
      net: 'diamond', actors: [actor('batter', 728, 504, 387)],
      track: [[1810,479,0], [912,358,-37], [1650,143,-186]], hit: 1, rush: true
    },
    'baseball-strikeout': {
      net: 'diamond', actors: [actor('pitcher', 645, 487, 416)],
      track: [[698,459,0], [847,412,-33], [1408,514,-78]], hit: 2, rush: true
    },
    'baseball-catch': {
      net: 'diamond', actors: [actor('outfielder', 1104, 476, 559)],
      track: [[-70,157,0], [830,448,-5]], hit: 1, freeze: true
    },
    'baseball-slam': {
      net: 'diamond', actors: [actor('batter', 750, 508, 424)],
      track: [[1820,488,0], [930,350,-65], [1675,125,-229]], hit: 1, rush: true, numeral: '4'
    },
    'baseball-winner': {
      net: 'diamond', actors: [actor('batter', 727, 513, 378)],
      track: [[1800,460,0], [905,367,-77], [1506,278,-189]], hit: 1
    }
  };

  const pace = { volleyball: .20, pickleball: .17, futsal: .21, badminton: .15, baseball: .17 };
  const definitions = {};
  for (const event of Object.values(events)) {
    if (!event.action) continue;
    const profile = profiles[event.action];
    const showTrophy = event.action === 'trophy' || Boolean(profile?.portrait);
    const point = event.action === 'point';
    const duration = showTrophy ? 5.8 : profile?.freeze ? 5.6 : point ? 4.8 : 5.3;
    const titleAt = showTrophy ? 1.25 : point ? 1.0 : profile?.freeze ? 2.57 : 2.02;
    const subjects = profile?.actors?.map(subject => subject.art) || [];
    const assets = [event.equipment, ...subjects];
    if (showTrophy) assets.push(profile?.portrait || 'trophy');
    definitions[event.id] = { ...event, duration, titleAt, assets: [...new Set(assets)], showTrophy, point };
  }

  function makeRenderer(api) {
    const { ctx, gradient, layer, halo, polygon, beam, sprite, title, plate, orbit, branch, shock,
      clamp, progress, mix, enter, range, sweep, out } = api;
    const gold = '#ffce78';
    const cyan = '#80eaff';

    function court(kind, t, opacity) {
      layer(0, 0, 1, opacity, () => {
        const luminous = gradient(ctx, 355, 0, 1640, 0, [[0,'#227cff00'], [.31,'#4aa7ff95'], [.64,'#bbf7ffbf'], [1,'#227cff00']]);
        polygon([[390,665], [1475,665], [1650,755], [232,755]], '#12448235', luminous, 2);
        if (kind === 'goal') {
          const left = 1152;
          const right = 1652;
          const roof = 347;
          const foot = 667;
          const offset = 77;
          polygon([[left,roof], [right,roof], [right+offset,roof+44], [right+offset,foot+42], [left+offset,foot+42], [left,foot]],
            '#0717398f', '#28b7ff87', 2);
          for (let i=1;i<12;i++) {
            const x = mix(left+5,right-1,i/12);
            polygon([[x,roof],[x+offset,roof+44],[x+offset,foot+41],[x+offset+2,foot+41],[x+offset+2,roof+44],[x+2,roof]], '#37a8ec5d');
          }
          for (let i=1;i<8;i++) {
            const y = mix(roof+45,foot+44,i/8);
            polygon([[left+offset,y],[right+offset,y],[right+offset,y+2],[left+offset,y+2]], '#66d3ff62');
          }
          polygon([[left-7,foot],[left-7,roof-7],[right+7,roof-7],[right+7,foot],[right-5,foot],[right-5,roof+5],[left+5,roof+5],[left+5,foot]],
            gradient(ctx,left,roof,right,foot,[[0,'#eeffff'],[.49,'#80d8ff'],[1,'#f4ce85']]));
        } else if (kind === 'diamond') {
          polygon([[1210,652],[1412,548],[1614,652],[1413,752]], '#173a7862', luminous, 2);
          for (const [x,y] of [[1210,652],[1412,548],[1614,652]]) polygon([[x-21,y],[x,y-13],[x+21,y],[x,y+13]], '#fff4ca', '#72d5ff', 2);
          polygon([[1384,738],[1441,738],[1441,754],[1412,771],[1384,754]], '#fff9d9', '#60c5ff', 2);
        } else {
          const top = { high: 336, middle: 421, low: 565 }[kind];
          polygon([[949,top],[1017,top-16],[1017,635],[949,664]], '#061c3c91', luminous, 1);
          for (let i=1; i<7; i++) {
            const y = mix(top,646,i/7);
            polygon([[949,y],[1017,y-18],[1017,y-16],[949,y+2]], '#7ad5ff70');
          }
          polygon([[948,top-6],[1019,top-22],[1019,top-10],[948,top+5]], '#c7f4ffe4');
          polygon([[946,top-4],[952,top-4],[952,667],[946,667]], '#b4eaff');
          polygon([[1015,top-19],[1021,top-19],[1021,638],[1015,638]], '#62c9ff');
        }
        beam(960,735,650,.22 + .08*Math.cos(t*3));
      });
    }

    function path(track, p) {
      const segment = Math.min(track.length-2, Math.floor(clamp(p)*(track.length-1)));
      const fraction = clamp(p*(track.length-1)-segment);
      const [x0,y0] = track[segment];
      const [x1,y1,arc] = track[segment+1];
      return [mix(x0,x1,fraction), mix(y0,y1,fraction) + 4*fraction*(1-fraction)*arc];
    }

    function equipmentFlight(t, from, to, track, image, effect, shift = 0) {
      if (t < from || t > to) return;
      const p = progress(t, from, to);
      const land = path(track,p);
      const size = { volleyball: 96, pickleball: 72, futsal: 88, shuttle: 78, baseball: 62 }[effect.equipment];
      const alpha = range(t, from, from+.22, to-.15, to+.01);
      layer(0,0,1,alpha, () => {
        const tail = path(track,Math.max(0,p-pace[effect.sport]));
        const line = gradient(ctx, ...tail, ...land, [[0,'#38b8ff00'], [.77,'#39aaffab'], [1,'#d1fbff']]);
        ctx.lineCap = 'round';
        for (const width of [27,7,2]) {
          ctx.beginPath();
          for (let i=12; i>=0; i--) {
            const [x,y] = path(track,Math.max(0,p-i*pace[effect.sport]/12));
            if (i===12) ctx.moveTo(x,y+shift); else ctx.lineTo(x,y+shift);
          }
          ctx.strokeStyle = width===2 ? '#fff1cbaa' : line;
          ctx.lineWidth = width;
          ctx.globalAlpha = alpha * (width===27?.32:.9);
          ctx.stroke();
        }
      });
      const [nx,ny] = path(track,Math.min(1,p+.027));
      const angle = effect.equipment === 'shuttle' ? Math.atan2(ny-land[1], nx-land[0]) + Math.PI*.84 : t*(effect.sport==='pickleball'?11:6);
      halo(land[0],land[1]+shift,size*1.65,size*.94,alpha*.55);
      sprite(image,land[0],land[1]+shift,size,alpha,angle);
    }

    function athlete(art, subject, t, opacity, rush, index) {
      const image = art[subject.art];
      const width = Math.min(subject.width, 520 * image.width / image.height);
      const p=sweep(t,.18+index*.16,1.05+index*.16);
      const drift=(subject.flip?1:-1)*((1-p)*(rush?215:148));
      const advance=Math.sin(progress(t,.45,1.61)*Math.PI)*(rush?39:26);
      layer(subject.x+drift,subject.y-advance+(1-p)*61,1,opacity, () => {
        ctx.scale(subject.flip?-1:1,1);
        sprite(image,0,0,width*(.88+p*.12),1,(1-p)*-.065);
      });
    }

    function lockup(effect, t, y, kicker) {
      const p=progress(t,effect.titleAt,effect.titleAt+.54);
      const label=effect.name.toUpperCase().replace(/!$/,'')+'!';
      const width=label.length>18?1139:label.length>13?1073:924;
      const height=label.length>18?126:label.length>13?150:181;
      layer(960,y+54*(1-p),.82+.18*out(p),p, () => {
        plate(width*.52,112,p,true);
        title(label,0,6,height,width);
        beam(399*Math.cos(t*2.76),-99,199,.70,t>3.24?'255,218,133':'79,202,255');
        if (kicker) {
          polygon([[-90,83],[90,83],[75,119],[-75,119]],'#08162e',gold,1.5);
          ctx.font='700 22px system-ui';
          ctx.fillStyle=cyan;
          ctx.textAlign='center';
          ctx.fillText(kicker,0,109);
        }
      });
    }

    function titleOnly(t, art, effect, profile) {
      const lift=sweep(t,.08,1.28);
      const y=effect.point?369:319;
      halo(960,y,650,400,enter(t,.08,.92), '18,90,242');
      layer(960,y,1,lift,()=>{
        orbit(t*.85,effect.point?465:513,-.19,lift);
        if (!effect.point) { branch(-1,lift); branch(1,lift); }
      });
      const hero=profile?.portrait || (effect.point?effect.equipment:'trophy');
      sprite(art[hero],960,y+180*(1-lift),effect.point?275:profile?.portrait?382:276,lift,
        effect.point?t*2.1:(1-lift)*-.2);
      sprite(art[effect.equipment],effect.point?1312:1260,483,75,.87*range(t,.62,1.2,4.3,5.1),t*.8);
      shock(t-1.03,960,y+101,effect.point?.68:.99,!effect.point);
      lockup(effect,t,633,effect.point?'':effect.sport==='baseball'?'BASEBALL':effect.sport.toUpperCase());
    }

    function render(t, art, effect) {
      const profile=profiles[effect.action];
      if (effect.point || effect.showTrophy) { titleOnly(t,art,effect,profile); return; }
      const opacity=range(t,.03,.43,profile.freeze?2.71:1.97,profile.freeze?3.36:2.84);
      const end=profile.freeze?1.87:1.97;
      const from=.15;
      const struck=mix(from,end,profile.hit/(profile.track.length-1));
      const [hitX,hitY]=profile.track[profile.hit];
      halo(hitX,hitY,605,309,opacity*.77);
      court(profile.net,t,opacity*.80);
      for (const [index,shape] of profile.actors.entries()) athlete(art,shape,t,opacity,profile.rush,index);
      equipmentFlight(t,from,end,profile.track,art[effect.equipment],effect);
      if (profile.burst) {
        for (let i=1;i<profile.burst;i++) {
          equipmentFlight(t,from+i*.29,end+i*.25,profile.track,art[effect.equipment],effect,i*47);
        }
      }
      if (profile.freeze && t>=struck) {
        sprite(art[effect.equipment],hitX,hitY,49,opacity*.90,(t-struck)*.1);
      }
      shock(t-struck,hitX,hitY,.91,profile.net==='diamond'||profile.net==='goal');
      if (profile.numeral) {
        const show=range(t,1.80,2.39,4.24,4.92);
        layer(960,338,.65+.35*sweep(t,1.80,2.39),show,()=>{
          orbit(t,408,-.19,show);
          title(profile.numeral,0,-7,436,418);
        });
      }
      lockup(effect,t,profile.numeral?629:516);
    }

    return render;
  }

  window.levelUpSports = { definitions, makeRenderer };
})();
