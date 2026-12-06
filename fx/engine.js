(() => {
  'use strict';

  const canvas = document.getElementById('stage');
  const ctx = canvas.getContext('2d', { alpha: true });
  const WIDTH = canvas.width;
  const HEIGHT = canvas.height;
  const TAU = Math.PI * 2;
  const assetBase = new URL('assets/', document.currentScript.src);
  const effects = {
    wicket: { duration: 4.7, titleAt: 1.28, strike: 1.02, assets: ['stumps'] },
    six: { duration: 5.1, titleAt: 1.48, strike: 1.21, assets: [] },
    catch: { duration: 5.7, titleAt: 2.85, strike: 1.70, assets: ['launch', 'dive'] },
    win: { duration: 6.2, titleAt: 1.44, strike: 1.12, assets: ['trophy'] },
    'run-out': { duration: 5.4, titleAt: 2.12, strike: 1.52, assets: ['stumps', 'runner', 'lunge'] },
    duck: { duration: 5.8, titleAt: 1.49, strike: .81, assets: ['duck', 'sob'] }
  };
  const extensions = [window.levelUpSports, window.levelUpCricket].filter(Boolean);
  for (const extension of extensions) Object.assign(effects, extension.definitions);
  const colors = ['#e2fbff', '#4ccfff', '#288cff', '#fff3c4', '#ffc35f', '#ba742e'];
  const images = new Map();
  const titles = new Map();
  const clamp = t => Math.max(0, Math.min(1, t));
  const progress = (t, from, to) => clamp((t - from) / (to - from));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = t => t * t * (3 - 2 * t);
  const out = t => 1 - Math.pow(1 - t, 3);
  const enter = (t, a, b) => smooth(progress(t, a, b));
  const range = (t, a, b, c, d) => enter(t, a, b) * (1 - enter(t, c, d));
  const sweep = (t, from, to) => out(progress(t, from, to));

  function asset(name) {
    if (images.has(name)) return images.get(name);
    const image = new Image();
    const loading = new Promise((resolve, reject) => {
      image.onload = () => resolve(image);
      image.onerror = () => {
        images.delete(name);
        reject(new Error('Unable to load ' + name));
      };
      image.src = new URL(name + '.webp', assetBase).href;
    });
    images.set(name, loading);
    return loading;
  }

  function gradient(g, x0, y0, x1, y1, stops) {
    const paint = g.createLinearGradient(x0, y0, x1, y1);
    stops.forEach(([point, color]) => paint.addColorStop(point, color));
    return paint;
  }

  function polygon(points, fill, stroke, width = 1) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  }

  function ellipse(rx, ry, fill, stroke, width = 1, start = 0, end = TAU) {
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, start, end);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  }

  function layer(x, y, scale, alpha, draw, angle = 0) {
    if (alpha <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    ctx.globalAlpha *= alpha;
    draw();
    ctx.restore();
  }

  function halo(x, y, rx, ry, alpha, rgb = '16,102,255') {
    layer(x, y, 1, alpha, () => {
      ctx.scale(rx, ry);
      const paint = ctx.createRadialGradient(0, 0, .035, 0, 0, 1);
      paint.addColorStop(0, 'rgba(' + rgb + ',.74)');
      paint.addColorStop(.42, 'rgba(' + rgb + ',.24)');
      paint.addColorStop(1, 'rgba(' + rgb + ',0)');
      ellipse(1, 1, paint);
    });
  }

  function beam(x, y, width, strength, color = '89,220,255') {
    layer(x, y, 1, strength, () => {
      const light = gradient(ctx, -width, 0, width, 0, [
        [0, 'rgba(' + color + ',0)'], [.46, 'rgba(' + color + ',.35)'],
        [.5, '#f5ffff'], [.54, 'rgba(' + color + ',.35)'], [1, 'rgba(' + color + ',0)']
      ]);
      polygon([[-width, 0], [0, -6], [width, 0], [0, 6]], light);
      halo(0, 0, width * .42, 25, .68, color);
      polygon([[-21, 0], [0, -31], [21, 0], [0, 31]], light);
    });
  }

  function sprite(image, x, y, width, opacity, angle = 0, ax = .5, ay = .5) {
    layer(x, y, 1, opacity, () => {
      const height = width * image.height / image.width;
      ctx.drawImage(image, -width * ax, -height * ay, width, height);
    }, angle);
  }

  function ball(x, y, r, alpha, spin) {
    layer(x, y, r, alpha, () => {
      const skin = ctx.createRadialGradient(-.36, -.48, .06, .15, .1, 1.08);
      [[0, '#ffdeab'], [.21, '#cb5142'], [.54, '#842031'], [.82, '#301026'], [1, '#1770a8']]
        .forEach(([p, c]) => skin.addColorStop(p, c));
      ellipse(1, 1, skin, '#ffb976', .032);
      ctx.rotate(spin);
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(-.71, -.70);
        ctx.quadraticCurveTo(.27 + side * .14, -.18, .30 + side * .14, .92);
        ctx.strokeStyle = side < 0 ? '#e9b87c' : '#f7dad0';
        ctx.lineWidth = .055;
        ctx.setLineDash([.084, .043]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    });
  }

  function flight(t, begin, end, path, radius, alpha = 1) {
    if (t < begin || t > end || alpha <= 0) return;
    const p = progress(t, begin, end);
    const at = path(p);
    for (let trail = 2; trail >= 0; trail--) {
      ctx.save();
      ctx.globalAlpha *= alpha;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 12; i >= 0; i--) {
        const pointer = path(Math.max(0, p - i * .012));
        if (i === 12) ctx.moveTo(...pointer);
        else ctx.lineTo(...pointer);
      }
      const tail = path(Math.max(0, p - .14));
      ctx.strokeStyle = gradient(ctx, ...tail, ...at, [
        [0, 'transparent'], [.45, trail === 0 ? '#73dfff55' : '#2159ee66'],
        [1, ['#ffe5a4', '#33bfffad', '#145bff49'][trail]]
      ]);
      ctx.lineWidth = radius * [.23, .69, 1.65][trail];
      ctx.stroke();
      ctx.restore();
    }
    halo(...at, radius * 3.3, radius * 2.4, .62 * alpha, '49,176,255');
    ball(...at, radius, alpha, t * 15);
  }

  function noise(seed) {
    let value = seed;
    return () => {
      value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
      return value / 4294967296;
    };
  }

  const random = noise(82153);
  const sparks = Array.from({ length: 124 }, (_, i) => ({
    angle: random() * TAU, life: .45 + random() * 1.34, speed: 180 + random() * 730,
    pause: random() * .24, size: 1 + random() * 5, bend: random() - .5, color: colors[i % colors.length]
  }));
  const confetti = Array.from({ length: 92 }, (_, i) => ({
    x: (random() - .5) * 1180, y: random() * 430, spin: (random() - .5) * 13,
    drift: (random() - .5) * 180, size: 3 + random() * 10, color: colors[i % colors.length], speed: 80 + random() * 160
  }));

  function shock(t, x, y, amount, gold = false) {
    if (t < 0 || t > 2) return;
    const hit = 1 - progress(t, 0, .40);
    halo(x, y, 510, 244, hit * .85, gold ? '255,183,60' : '32,133,255');
    beam(x, y, 680, hit, gold ? '255,210,126' : '79,202,255');
    for (let index = 0; index < 3; index++) {
      const step = t - index * .105;
      if (step < 0 || step > .8) continue;
      const radius = 38 + 610 * out(step / .8);
      layer(x, y, 1, (1 - step / .8) * .82, () => {
        ellipse(radius, radius * .35, null, index === 1 ? '#ffcf71' : '#69deff', 2.8 - 2 * step);
      }, -.11);
    }
    ctx.save();
    ctx.lineCap = 'round';
    for (const spark of sparks) {
      const age = t - spark.pause;
      if (age < 0 || age > spark.life) continue;
      const a = spark.angle + age * spark.bend * .18;
      const vx = Math.cos(a) * spark.speed * amount;
      const vy = Math.sin(a) * spark.speed * amount * .57;
      const p = 1 - Math.exp(-2 * age);
      const sx = x + vx * p;
      const sy = y + vy * p + age * age * 48;
      ctx.globalAlpha = (1 - age / spark.life) ** 1.5;
      ctx.beginPath();
      ctx.moveTo(sx - vx * .039, sy - vy * .039);
      ctx.lineTo(sx, sy);
      ctx.strokeStyle = spark.color;
      ctx.lineWidth = spark.size * .62;
      ctx.stroke();
      if (spark.size > 4.6) {
        ctx.fillStyle = '#e4fcff';
        ctx.fillRect(sx - 1, sy - 1, 3, 3);
      }
    }
    ctx.restore();
  }

  function metal(g, y0, y1) {
    return gradient(g, 0, y0, 0, y1, [
      [0, '#fffbe8'], [.13, '#f6d786'], [.30, '#b67a31'], [.45, '#ffe9a6'],
      [.49, '#fff9d5'], [.53, '#b46f22'], [.71, '#e6ae55'], [.92, '#ffdfa1'], [1, '#8b4c1b']
    ]);
  }

  function titleImage(text, px, maxWidth) {
    const key = text + '|' + px;
    if (titles.has(key)) return titles.get(key);
    const tile = document.createElement('canvas');
    let g = tile.getContext('2d');
    const font = 'italic 900 ' + px + 'px Arial Black, Impact, Arial, sans-serif';
    g.font = font;
    const metric = g.measureText(text);
    const horizontal = Math.min(1, maxWidth / metric.width);
    tile.width = Math.ceil(metric.width * horizontal + 104);
    tile.height = Math.ceil(px * 1.18 + 66);
    g = tile.getContext('2d');
    g.setTransform(horizontal, 0, 0, 1, 48, 0);
    g.font = font;
    g.lineJoin = 'round';
    const baseline = px * .97;
    g.strokeStyle = '#03112c';
    g.lineWidth = 23;
    g.strokeText(text, 0, baseline + 12);
    for (let z = 17; z >= 1; z--) {
      g.fillStyle = z % 3 ? '#103477' : '#1c509b';
      g.fillText(text, -z * .38, baseline + z);
    }
    g.strokeStyle = '#0a1b3e';
    g.lineWidth = 12;
    g.strokeText(text, 0, baseline);
    g.strokeStyle = '#5edbff';
    g.lineWidth = 5;
    g.strokeText(text, 0, baseline);
    g.strokeStyle = '#734616';
    g.lineWidth = 2;
    g.strokeText(text, 0, baseline);
    g.fillStyle = metal(g, baseline - px * .73, baseline + px * .03);
    g.fillText(text, 0, baseline);
    const highlight = gradient(g, 0, baseline - px * .7, 0, baseline, [[0, '#fff9dc'], [.36, '#ffdf8555'], [.78, '#8a431359'], [1, '#fff1b497']]);
    g.strokeStyle = highlight;
    g.lineWidth = 1.4;
    g.strokeText(text, 0, baseline - .65);
    titles.set(key, tile);
    return tile;
  }

  function title(text, x, y, size, width) {
    const img = titleImage(text, size, width);
    ctx.drawImage(img, x - img.width / 2, y - size * .62);
  }

  function fan(side, spread, scale) {
    layer(side * (319 + (1 - spread) * -127), 6, scale, spread, () => {
      ctx.scale(side, 1);
      for (let i = 4; i >= 0; i--) {
        const y = i * 24;
        const reach = 365 - i * 44;
        const alloy = gradient(ctx, 0, y - 84, 0, y + 95, [
          [0, '#fff0b6'], [.23, '#d29e55'], [.33, '#4b271c'], [.56, '#e6ad5a'], [1, '#40213a']
        ]);
        polygon([[1, y + 62], [112, y - 43], [reach, y - 107], [reach - 58, y - 51], [94, y + 62]], alloy, '#6f542f', 1.4);
        polygon([[29, y + 52], [126, y - 38], [reach - 13, y - 96], [reach - 60, y - 65], [81, y + 52]], '#102f69', '#3d8dd3', 1.8);
        polygon([[121, y - 30], [reach - 28, y - 86], [reach - 66, y - 70]], '#76d9ff');
      }
    });
  }

  function plate(w, h, reveal, crest) {
    halo(0, 0, w * 1.34, h * 2.7, .95, '15,77,232');
    fan(-1, reveal, .93);
    fan(1, reveal, .93);
    const profile = [[-w, -h*.44], [-w*.79, -h*.93], [-w*.22, -h*.93], [0, -h*1.17],
      [w*.22, -h*.93], [w*.79, -h*.93], [w, -h*.44], [w*.94, h*.45],
      [w*.52, h*.91], [0, h*1.16], [-w*.52, h*.91], [-w*.94, h*.45]];
    const border = metal(ctx, -h, h);
    polygon(profile.map(([x,y]) => [x * 1.018, y + 10]), '#040d22', '#020718', 12);
    polygon(profile, '#0b2969', '#1d52a3', 14);
    polygon(profile, '#071830', border, 5);
    const enamel = gradient(ctx, -w, -h, w, h, [[0, '#06152d'], [.25, '#0c2c66'], [.47, '#102f73'], [.72, '#070f27'], [1, '#124384']]);
    polygon(profile.map(([x,y]) => [x * .97, y * .93]), enamel, '#499acd', 1.4);
    for (const side of [-1, 1]) {
      polygon([[0, -h*1.04], [side*w*.79, -h*.87], [side*w*.97, -h*.41], [side*w*.53, -h*.6]], '#77cbff16');
      polygon([[0, h*1.03], [side*w*.53, h*.83], [side*w*.89, h*.39], [side*w*.59, h*.52]], '#1b63c94b');
      polygon([[side*w*.77, -h*.82], [side*w*.92, -h*.54], [side*w*.82, -h*.66]], '#8febff');
      polygon([[side*w*.95, -h*.18], [side*w*.91, h*.37], [side*w*.86, h*.43]], '#e9ac57');
    }
    if (crest) {
      polygon([[-29,-h*.87], [-23,-h-8], [-10,-h+2], [0,-h-16], [10,-h+2], [23,-h-8], [29,-h*.87]], border, '#ffefbd', 1);
    }
  }

  function orbit(t, size, tilt, strength) {
    layer(0, 0, 1, strength, () => {
      for (let i = 0; i < 4; i++) {
        const turn = t * .66 + i * 1.62;
        const rx = size + i * 27;
        ellipse(rx, rx * .24, null, '#1f63ef41', 10, turn, turn + 1.28);
        ellipse(rx, rx * .24, null, i % 2 ? '#ffcc70b0' : '#7de9ffd0', 2, turn, turn + 1.28);
        const point = turn + 1.28;
        beam(rx * Math.cos(point), rx * .24 * Math.sin(point), 67, .65);
      }
    }, tilt);
  }

  function branch(side, grow) {
    layer(side * 62, 122, 1, grow, () => {
      ctx.scale(side, 1);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(178, 13, 298, -55, 348, -229);
      ctx.strokeStyle = metal(ctx, -235, 4);
      ctx.lineWidth = 3;
      ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const p = i / 11;
        layer(24 + 320 * (1 - (1 - p)**1.6), -226 * p**2.1, 1 - p*.22, 1, () => {
          const leaf = metal(ctx, -27, 19);
          polygon([[-5, 0], [16, -25], [63, -30], [35, -8], [7, 2]], leaf, '#8d5b33');
          polygon([[0, 2], [23, 11], [61, 14], [36, 25], [9, 16]], leaf, '#8d5b33');
        }, -.13 - p * 1.14);
      }
    });
  }

  function stumps(t, image, strike, x = 983, y = 480, size = 1) {
    const age = Math.max(0, t - strike);
    const width = 184 * size;
    const cell = image.width / 3;
    const height = width * image.height / image.width;
    const fade = range(t, 0, .23, strike + .34, strike + 1.20);
    for (let i = 0; i < 3; i++) {
      const side = i - 1;
      layer(x + side * 59 * size + side * age * 258 - age * 46, y - 154 * Math.sin(Math.min(age, .8)*2.2) + age*age*185,
        1, fade, () => ctx.drawImage(image, i * cell, 0, cell, image.height, -width/6, -height/2, width/3, height),
        age * (side*4.4 + 1.3));
    }
    for (const side of [-1, 1]) {
      layer(x + side*(30 * size + 313*age), y - height*.49 - 388*age + 305*age*age, size, fade, () => {
        polygon([[-30,-7], [25,-7], [31,-3], [31,5], [-29,5]], metal(ctx, -7, 5), '#a65b2a', 2);
      }, side * age * 7);
    }
  }

  function wicket(t, art, effect) {
    halo(973, 423, 610, 314, range(t, .03, .50, 1.36, 2.28) * .74);
    stumps(t, art.stumps, effect.strike);
    flight(t, .03, effect.strike, p => [-110 + 1081*p, 279 + 131*p + 39*p*p], 32, enter(t, .05, .33));
    flight(t, effect.strike, 1.58, p => [971 + 608*p, 449 - 198*p + 50*p*p], 25, 1 - enter(t, 1.30, 1.58));
    shock(t - effect.strike, 971, 449, 1.04);
    const p = progress(t, effect.titleAt, effect.titleAt + .49);
    layer(960, 456, mix(.83, 1, out(p)), p, () => {
      plate(481, 113, p, true);
      title('WICKET!', 0, 9, 190, 910);
      beam(Math.sin((t - .92) * 3) * 380, -95, 202, .71);
    });
  }

  function six(t, effect) {
    flight(t, .03, effect.strike, p => [24 + 936*p, 864 - 787*p + 238*p*p], 32, enter(t, .04, .38));
    shock(t - effect.strike, 960, 315, 1.17, true);
    const p = progress(t, effect.strike, effect.strike + .62);
    layer(960, 392, mix(.45, 1, out(p)), p, () => {
      halo(0, 0, 676, 425, .86);
      orbit(t, 592, -.18, p);
      orbit(t + 2, 492, .24, p*.56);
      const bezel = gradient(ctx, 0, -290, 0, 224, [[0, '#338fd1'], [.48, '#061b4d'], [1, '#03112bcc']]);
      polygon([[-304,-165], [-165,-277], [165,-277], [304,-165], [283,117], [0,238], [-283,117]], bezel, metal(ctx, -270, 240), 4);
      polygon([[-284,-154], [-158,-260], [158,-260], [284,-154], [262,105], [0,220], [-262,105]], '#0b2155', '#3b89c4', 3);
      title('6', -4, -29, 615, 560);
      beam(114 * Math.sin(t * 2.4), -183, 260, .74, '255,218,131');
    }, -.035 * (1 - p));
    const copy = enter(t, effect.titleAt, effect.titleAt + .44);
    layer(960, 687 - (1 - copy) * 34, .91 + copy * .09, copy, () => {
      plate(419, 69, copy, false);
      title('VROOM! SIX', 0, 3, 132, 782);
    });
  }

  // The contact point follows the fielder's leading palm through the freeze.
  function catchPoint(t) {
    const inbound = progress(t, .42, 1.70);
    const carry = sweep(t, 1.70, 2.19);
    return [mix(1580, 725, inbound) - 45 * carry, mix(379, 411, inbound) + 9 * carry];
  }

  function catchPlay(t, art, effect) {
    const contact = effect.strike;
    const aim = catchPoint(t);
    const reach = enter(t, 1.05, 1.47);
    const fade = range(t, .42, .75, 3.03, 3.57);
    const flash = range(t, contact, contact + .04, contact + .06, contact + .25);
    halo(aim[0] + 238, aim[1] + 30, 583, 246, fade * .83, '19,95,224');
    layer(aim[0] + 403, aim[1] + 89, 1, fade * .62 * (1 - enter(t, 1.72, 2.22)), () => {
      const tracer = gradient(ctx, -227, 0, 410, 0, [[0, '#71ddffcc'], [.23, '#1a99ff69'], [1, '#1f4cf400']]);
      for (let i = 0; i < 6; i++) {
        polygon([[-204+i*21, i*15], [340-i*21,i*13-28], [402-i*17,i*13-31], [33,i*15+11]], tracer);
      }
    }, -.07);
    sprite(art.launch, aim[0] + 4, aim[1] + 37, 672, fade * (1 - reach), -.12 * (1 - reach), .025, .41);
    sprite(art.dive, aim[0], aim[1], 705, fade * reach, .034 * (1 - enter(t, 1.16, contact)), .022, .27);
    flight(t, .06, contact, p => [-66 + 791*p, 157 + 192*p + 62*p*p], 25, enter(t, .06, .38));
    if (t > contact) ball(...aim, 19, fade * enter(t, contact, contact + .045), t * .4);
    shock(t - contact, 725, 411, .67);
    halo(...aim, 201, 154, flash, '255,217,124');
    const p = progress(t, effect.titleAt, effect.titleAt + .48);
    layer(960, 602 + (1 - p) * 51, .88 + .12 * out(p), p, () => {
      plate(576, 104, p, true);
      title('AWESOME CATCH!', 0, 10, 146, 1094);
      beam(395 * Math.cos(t * 2.2), -92, 188, .64);
    });
  }

  function win(t, art, effect) {
    const lift = sweep(t, .12, 1.43);
    const trophyY = mix(611, 309, lift);
    halo(960, 366, 694, 413, enter(t, .09, .94), '18,81,218');
    layer(960, trophyY + 18, 1, lift, () => {
      orbit(t * .76, 470, -.13, lift);
      branch(-1, enter(t, .83, 1.52));
      branch(1, enter(t, .83, 1.52));
    });
    sprite(art.trophy, 960, trophyY, 355 + lift * 19, enter(t, .19, .63));
    shock(t - effect.strike, 960, 477, .85, true);
    const time = t - .86;
    if (time > 0) {
      for (const bit of confetti) {
        const x = 960 + bit.x * (.75 + .21 * time) + bit.drift * time;
        const y = 46 - bit.y + bit.speed * time;
        layer(x, y, 1, range(time, 0, .26, 3.88, 5.0) * .88, () => {
          const width = Math.max(1, Math.abs(Math.cos(time * bit.spin)) * bit.size);
          polygon([[-width,-3], [width,-5], [width,4], [-width,5]], bit.color);
        }, time * bit.spin);
      }
    }
    const p = progress(t, effect.titleAt, effect.titleAt + .55);
    layer(960, 635 + (1 - p) * 70, .83 + .17 * out(p), p, () => {
      plate(609, 128, p, false);
      title('CONGRATULATIONS', 0, -28, 115, 1151);
      title('ON THE WIN!', 0, 74, 87, 682);
      beam(396 * Math.cos(t * 1.9), -116, 221, .72, '255,216,139');
    });
  }

  function runOut(t, art, effect) {
    const strike = effect.strike;
    const crossing = 1108;
    const wicketX = 1271;
    const wicketY = 503;
    const dash = progress(t, .02, strike);
    const reach = enter(t, .89, 1.30);
    const slide = sweep(t, strike, 2.08);
    const live = range(t, .07, .39, 2.03, 2.8);
    const batTip = -30 + 1091 * dash + 123 * slide;
    const footline = 659;
    const bodyBounce = 13 * Math.sin(t * 19) * (1 - reach);
    halo(972, 494, 710, 296, live * .86, '18,101,255');
    layer(crossing, footline, 1, live, () => {
      const paint = gradient(ctx, -730, 12, 492, 3, [
        [0, '#10305700'], [.28, '#16447763'], [.68, '#0c255fba'], [1, '#10305700']
      ]);
      polygon([[-770, 45], [-530, -25], [465, -25], [569, 45]], paint);
      polygon([[-123, 49], [37,-36], [45,-36], [-113,49]], '#b2edff', '#49a6f2', 2);
      polygon([[143, 49], [249,-36], [254,-36], [149,49]], '#4c9fcb90');
    });
    stumps(t, art.stumps, strike, wicketX, 548, .54);
    sprite(art.runner, batTip, footline + bodyBounce, 524, live * (1 - reach), .008, .99, .97);
    sprite(art.lunge, batTip, footline + 6, 590, live * reach, .014, .99, .97);
    if (t <= strike) {
      flight(t, .39, strike, p => [1995 - 724*p, 259 + 114*p + 130*p*p], 25, enter(t, .39, .68));
    } else {
      flight(t, strike, 1.88, p => [wicketX - 338*p, wicketY + 60*p + 180*p*p], 22, 1 - enter(t, 1.58, 1.88));
    }
    shock(t - strike, wicketX, wicketY, .90);
    const p = progress(t, effect.titleAt, effect.titleAt + .54);
    layer(960, 464 + (1 - p) * 54, .84 + .16 * out(p), p, () => {
      plate(584, 118, p, true);
      title('EXCELLENT RUN OUT!', 0, 13, 148, 1110);
      beam(430 * Math.cos(t * 2.45), -104, 211, .72);
    });
  }

  function drop(x, y, scale, alpha, turn) {
    layer(x, y, scale, alpha, () => {
      const water = gradient(ctx, -17, -8, 18, 14, [
        [0, '#eaffff'], [.25, '#88e5ff'], [.68, '#2588ef'], [1, '#061d76']
      ]);
      ctx.beginPath();
      ctx.moveTo(0, -28);
      ctx.bezierCurveTo(8, -13, 16, -1, 16, 8);
      ctx.bezierCurveTo(16, 28, -16, 28, -16, 8);
      ctx.bezierCurveTo(-16, -1, -8, -13, 0, -28);
      ctx.closePath();
      ctx.fillStyle = water;
      ctx.fill();
      ctx.strokeStyle = '#aff2ff';
      ctx.lineWidth = 1.7;
      ctx.stroke();
      polygon([[-8, 9], [-5, -2], [-2, -4], [-3, 11]], '#f6ffffcc');
    }, turn);
  }

  function tears(t, x, y, width, height, opacity, start) {
    for (const side of [-1, 1]) {
      for (let i = 0; i < 14; i++) {
        const birth = start + i * .115;
        const age = t - birth;
        if (age <= 0 || age >= .87) continue;
        const stagger = i % 3;
        const dx = side * (width*.15 + age*(190 + 49 * stagger));
        const dy = -height*.22 - (210 - 21*stagger)*age + 455*age*age;
        drop(x + 24 + dx, y + dy, (1.05 - age*.62) * (.73 + .16*stagger),
          opacity * Math.min(1, age * 20) * (1 - enter(age, .48, .87)), side * age * 3.6);
      }
    }
  }

  function duck(t, art, effect) {
    const arrival = sweep(t, .03, .85);
    const lift = Math.max(0, t - effect.strike);
    const wobble = Math.sin(lift * 15) * (1 - enter(t, 4.25, 5.20));
    const sob = Math.max(range(t, .94, 1.02, 1.67, 1.77), range(t, 2.14, 2.22, 3.24, 3.40));
    const alpha = enter(t, .04, .44);
    const x = 960 + wobble * 10;
    const y = 345 - 281 * (1 - arrival) - Math.abs(wobble) * 11;
    const width = 310 + wobble * 7;
    const height = width * art.duck.height / art.duck.width;
    halo(960, 345, 548, 356, alpha * .78, '17,96,240');
    layer(960, 402, 1, alpha * arrival, () => {
      orbit(t + .8, 418, -.10, .64);
      beam(0, 72, 384, .32, '255,206,106');
    });
    shock(t - .80, 960, 501, .48, true);
    sprite(art.duck, x, y, width, alpha * (1 - sob), wobble * .043);
    sprite(art.sob, x, y, width, alpha * sob, wobble * .043);
    tears(t, x, y, width, height, alpha, .96);
    tears(t, x, y, width, height, alpha, 2.18);
    const p = progress(t, effect.titleAt, effect.titleAt + .45);
    layer(960, 635 + (1 - p) * 47, .81 + .19 * out(p), p, () => {
      plate(402, 122, p, false);
      title('DUCK!', 0, -19, 164, 725);
      title('0 RUNS', 0, 74, 69, 395);
      beam(293 * Math.cos(t * 2.25), -104, 152, .72);
    });
  }


  let generation = 0;
  let frame = 0;
  let current = null;
  const renderers = { wicket, six: (t, art, e) => six(t, e), catch: catchPlay, win, 'run-out': runOut, duck };
  for (const extension of extensions) {
    const renderExtension = extension.makeRenderer({ ctx, gradient, layer, halo, polygon, ellipse, beam, sprite, title, plate, orbit, branch, shock,
      flight, ball, stumps, clamp, progress, mix, enter, range, sweep, out });
    for (const id of Object.keys(extension.definitions)) renderers[id] = renderExtension;
  }
  const preview = document.body.classList.contains('preview');

  function render(time) {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    if (!current) return;
    const { id, art, effect } = current;
    if (time < effect.duration) {
      ctx.save();
      ctx.globalAlpha = 1 - enter(time, effect.duration - .68, effect.duration);
      renderers[id](time, art, effect);
      ctx.restore();
    }
    if (preview) document.dispatchEvent(new CustomEvent('fxframe', { detail: time }));
  }

  function stop() {
    generation++;
    cancelAnimationFrame(frame);
    current = null;
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    canvas.dataset.state = 'idle';
  }

  async function play(id) {
    if (!Object.prototype.hasOwnProperty.call(effects, id)) return false;
    stop();
    const job = generation;
    const effect = effects[id];
    canvas.dataset.state = 'loading';
    try {
      const loaded = await Promise.all(effect.assets.map(async name => [name, await asset(name)]));
      if (job !== generation) return false;
      current = { id, art: Object.fromEntries(loaded), effect };
      // Cache typography before starting the on-air clock.
      if (id === 'wicket') titleImage('WICKET!', 190, 910);
      if (id === 'six') { titleImage('6', 615, 560); titleImage('VROOM! SIX', 132, 782); }
      if (id === 'catch') titleImage('AWESOME CATCH!', 146, 1094);
      if (id === 'win') { titleImage('CONGRATULATIONS', 115, 1151); titleImage('ON THE WIN!', 87, 682); }
      if (id === 'run-out') titleImage('EXCELLENT RUN OUT!', 148, 1110);
      if (id === 'duck') { titleImage('DUCK!', 164, 725); titleImage('0 RUNS', 69, 395); }
      canvas.dataset.state = 'playing';
      let start;
      const tick = now => {
        if (start === undefined) start = now;
        const time = Math.min((now - start) / 1000, effect.duration);
        render(time);
        if (time < effect.duration) frame = requestAnimationFrame(tick);
        else canvas.dataset.state = 'finished';
      };
      frame = requestAnimationFrame(tick);
      return true;
    } catch (error) {
      if (job === generation) {
        canvas.dataset.state = 'error';
        console.error('LevelUp Broadcast FX', error);
      }
      return false;
    }
  }

  function seek(time) {
    if (!current || !Number.isFinite(time)) return;
    cancelAnimationFrame(frame);
    render(Math.max(0, Math.min(time, current.effect.duration)));
    canvas.dataset.state = 'paused';
  }

  window.levelUpFX = { play, seek, stop, effects };
  if (!preview) {
    const id = document.body.dataset.effect || new URLSearchParams(location.search).get('effect');
    if (Object.hasOwn(effects, id)) play(id);
    else stop();
  }
})();
