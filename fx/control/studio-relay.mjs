import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';
import { networkInterfaces } from 'node:os';
import { readFile } from 'node:fs/promises';
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { runInNewContext } from 'node:vm';

const root = new URL('../', import.meta.url);
const webRoot = 'https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/fx/';
const source = 'LevelUp FX';
const settings = { lan: false, port: 8737, obsPort: 4455 };

for (let i = 2; i < process.argv.length; i++) {
  const flag = process.argv[i];
  if (flag === '--lan') { settings.lan = true; continue; }
  if (flag === '--port' || flag === '--obs-port') {
    const port = Number(process.argv[++i]);
    if (!Number.isInteger(port) || port < 1024 || port > 65535) throw Error('Choose a port between 1024 and 65535.');
    settings[flag === '--port' ? 'port' : 'obsPort'] = port;
    continue;
  }
  throw Error('Usage: node fx/control/relay.mjs [--lan] [--port 8737] [--obs-port 4455]');
}

let password = process.env.LEVELUP_OBS_PASSWORD;
if (password === undefined) {
  const muted = new Writable({ write(_chunk, _encoding, done) { done(); } });
  const input = createInterface({ input: process.stdin, output: muted, terminal: true });
  process.stdout.write('OBS WebSocket password: ');
  try { password = await input.question(''); }
  finally { input.close(); process.stdout.write('\n'); }
}
if (!password) throw Error('Set a password in OBS WebSocket Server Settings and restart the relay.');

const context = { window: {} };
runInNewContext(await readFile(new URL('catalog.js', root), 'utf8'), context);
const catalog = context.window.levelUpCatalog;
const token = randomBytes(24).toString('base64url');
const tokenBuffer = Buffer.from('Bearer ' + token);
const mime = { html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', webp: 'image/webp' };

function send(response, code, payload) {
  response.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(payload));
}

function authorized(request) {
  const supplied = Buffer.from(request.headers.authorization || '');
  return supplied.length === tokenBuffer.length && timingSafeEqual(supplied, tokenBuffer);
}

function hash(text) { return createHash('sha256').update(text).digest('base64'); }

async function withOBS(job) {
  const connection = new WebSocket('ws://127.0.0.1:' + settings.obsPort);
  const waiting = new Map();
  let ready;
  let failure;
  const identified = new Promise((resolve, reject) => { ready = resolve; failure = reject; });
  function rejectAll(error) {
    failure(error);
    for (const callback of waiting.values()) callback.reject(error);
    waiting.clear();
  }
  const timeout = setTimeout(() => {
    rejectAll(new Error('OBS did not respond. Check WebSocket Server Settings.'));
    connection.close();
  }, 5500);
  connection.addEventListener('error', () => rejectAll(new Error('Could not reach OBS on this computer.')));
  connection.addEventListener('close', () => rejectAll(new Error('OBS closed the connection. Check its WebSocket password.')));
  connection.addEventListener('message', event => {
    try {
      const { op, d } = JSON.parse(event.data);
      if (op === 0) {
        if (!d.authentication) {
          rejectAll(new Error('Enable authentication in OBS WebSocket Server Settings.'));
          connection.close();
          return;
        }
        const secret = hash(password + d.authentication.salt);
        connection.send(JSON.stringify({ op: 1, d: { rpcVersion: 1, eventSubscriptions: 0, authentication: hash(secret + d.authentication.challenge) } }));
      }
      if (op === 2) ready();
      if (op === 7) {
        const callback = waiting.get(d.requestId);
        if (!callback) return;
        waiting.delete(d.requestId);
        if (d.requestStatus.result) callback.resolve(d.responseData || {});
        else callback.reject(new Error(d.requestStatus.comment || 'OBS could not complete the request.'));
      }
    } catch {
      rejectAll(new Error('Invalid response from OBS WebSocket.'));
    }
  });

  async function call(requestType, requestData) {
    const requestId = randomBytes(8).toString('hex');
    return new Promise((resolve, reject) => {
      waiting.set(requestId, { resolve, reject });
      connection.send(JSON.stringify({ op: 6, d: { requestType, requestId, requestData } }));
    });
  }

  try {
    await identified;
    return await job(call);
  } finally {
    clearTimeout(timeout);
    connection.close();
  }
}

async function checkSource(call) {
  const { inputKind } = await call('GetInputSettings', { inputName: source });
  if (inputKind !== 'browser_source') throw Error('LevelUp FX must be an OBS Browser Source.');
  const { currentProgramSceneName: sceneName } = await call('GetCurrentProgramScene');
  const { sceneItemId } = await call('GetSceneItemId', { sceneName, sourceName: source });
  const { sceneItemEnabled } = await call('GetSceneItemEnabled', { sceneName, sceneItemId });
  if (!sceneItemEnabled) throw Error('Enable LevelUp FX in the current Program scene.');
}

async function readBody(request) {
  const parts = [];
  let size = 0;
  for await (const data of request) {
    size += data.length;
    if (size > 1024) throw Error('Request is too large.');
    parts.push(data);
  }
  return JSON.parse(Buffer.concat(parts).toString('utf8'));
}

let busy = false;

const server = createServer(async (request, response) => {
  try {
    const pathname = new URL(request.url, 'http://localhost').pathname;
    if (pathname.startsWith('/fx/control/api/')) {
      if (!authorized(request)) { send(response, 401, { error: 'Use the private link printed by the relay.' }); return; }
      if (pathname.endsWith('/status') && request.method === 'GET') {
        await withOBS(checkSource);
        send(response, 200, { ok: true });
        return;
      }

      if (pathname.endsWith('/studio/state') && request.method === 'GET') {
        const state = await withOBS(async call => {
          const scenes = (await call('GetSceneList')).scenes || [];
          const { currentProgramSceneName: program } = await call('GetCurrentProgramScene');
          const items = (await call('GetSceneItemList', { sceneName: program })).sceneItems || [];
          const allowed = /(?:logo|score|scroll|ticker|brand|promo|starting|break|thank|subscribe|technical|(?:^|\\s)ad(?:$|\\s))/i;
          const overlays = items.filter(x => allowed.test(x.sourceName) && x.sourceName !== source)
            .map(x => ({sourceName:x.sourceName,sceneItemId:x.sceneItemId,sceneItemEnabled:x.sceneItemEnabled}));
          const stream = await call('GetStreamStatus');
          const record = await call('GetRecordStatus');
          return {ok:true,scenes,program,overlays,streaming:!!stream.outputActive,recording:!!record.outputActive};
        });
        send(response,200,state);return;
      }
      if (pathname.endsWith('/studio/scene') && request.method === 'POST') {
        const {name} = await readBody(request);
        if (typeof name !== 'string' || name.length > 120) {send(response,400,{error:'Invalid scene.'});return;}
        await withOBS(async call => {
          const scenes=(await call('GetSceneList')).scenes || [];
          if (!scenes.some(s=>s.sceneName===name)) throw Error('Scene not found in OBS.');
          await call('SetCurrentProgramScene',{sceneName:name});
        });
        send(response,200,{ok:true});return;
      }
      if (pathname.endsWith('/studio/overlay') && request.method === 'POST') {
        const {id,enabled} = await readBody(request);
        if (!Number.isInteger(id) || typeof enabled!=='boolean') {send(response,400,{error:'Invalid overlay command.'});return;}
        await withOBS(async call=>{
          const {currentProgramSceneName:sceneName}=await call('GetCurrentProgramScene');
          const items=(await call('GetSceneItemList',{sceneName})).sceneItems||[];
          const item=items.find(x=>x.sceneItemId===id);
          const allowed=/(?:logo|score|scroll|ticker|brand|promo|starting|break|thank|subscribe|technical|(?:^|\\s)ad(?:$|\\s))/i;
          if(!item || item.sourceName===source || !allowed.test(item.sourceName))throw Error('This source cannot be toggled from the dashboard.');
          await call('SetSceneItemEnabled',{sceneName,sceneItemId:id,sceneItemEnabled:enabled});
        });
        send(response,200,{ok:true});return;
      }
      if (!pathname.endsWith('/play') || request.method !== 'POST') { send(response, 404, {}); return; }
      if (busy) { send(response, 409, { error: 'A cue is already being sent.' }); return; }
      busy = true;
      try {
        const { effect } = await readBody(request);
        if (effect !== null && (typeof effect !== 'string' || !Object.hasOwn(catalog.events, effect))) {
          send(response, 400, { error: 'Choose a celebration from the LevelUp library.' }); return;
        }
        const url = new URL(catalog.sourcePath(effect), webRoot);
        url.searchParams.set('cue', randomBytes(8).toString('hex'));
        await withOBS(async call => {
          await checkSource(call);
          await call('SetInputSettings', { inputName: source, inputSettings: { url: url.href }, overlay: true });
        });
        send(response, 200, { ok: true });
      } finally { busy = false; }
      return;
    }

    if (request.method !== 'GET' || !/^\/fx\/(?:[a-z0-9-]+\/)*(?:[a-z0-9-]+\.(?:html|css|js|webp))?$/.test(pathname)) {
      send(response, 404, {}); return;
    }
    const relative = pathname.slice(4) + (pathname.endsWith('/') ? 'index.html' : '');
    const bytes = await readFile(new URL(relative, root));
    response.writeHead(200, { 'Content-Type': mime[relative.split('.').pop()], 'Referrer-Policy': 'no-referrer' });
    response.end(bytes);
  } catch (error) {
    if (!response.headersSent) send(response, error.code === 'ENOENT' ? 404 : 503, { error: error.message });
    else response.end();
  }
});

server.listen(settings.port, settings.lan ? '0.0.0.0' : '127.0.0.1', () => {
  const addresses = ['127.0.0.1'];
  if (settings.lan) {
    for (const devices of Object.values(networkInterfaces())) {
      for (const device of devices) {
        if (device.family === 'IPv4' && !device.internal) addresses.push(device.address);
      }
    }
  }
  console.log('Open a private LevelUp control link. It expires when this relay exits.');
  for (const address of addresses) { console.log('FX: http://' + address + ':' + settings.port + '/fx/control/#' + token); console.log('STUDIO: http://' + address + ':' + settings.port + '/fx/studio/#' + token); }
});
server.on('error', error => { console.error(error.message); process.exitCode = 1; });
