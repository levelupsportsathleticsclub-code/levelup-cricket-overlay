# LevelUp Broadcast Studio — private LAN MVP (development branch)

**Status:** Development preview, not deployed to production. The existing working `fx/control/relay.mjs` is unchanged.

## Design
- All dashboard code is stored in GitHub. The actual authenticated control interface is **served locally** by `studio-relay.mjs` on the OBS Windows laptop; do not use the public GitHub Pages site to control OBS.
- The repository is **public**, so static source files are visible. GitHub Pages does not make this page private on a free public repository.
- A fresh unpredictable token is generated every time the relay starts; the token is accepted only in `Authorization: Bearer ...` for private OBS control routes. It is not committed to GitHub.
- Remote internet access is **not** implemented. Use only a trusted private facility Wi-Fi/LAN, with a Windows firewall rule limited to the facility network as appropriate. HTTP traffic on the LAN is not encrypted. Do not port-forward port 8737 or 4455.
- Keep WebSocket 4455 bound to localhost where practical; the relay speaks to `ws://127.0.0.1:4455`.

## Windows instructions (after a backup, when OBS is not streaming)
1. Download the **development branch** ZIP or check out this branch into a **separate directory**. Do not replace your working `D:\LevelUp FX Broadcast\levelup-cricket-overlay-main` folder yet.
2. Start OBS and the existing MediaMTX service as usual; ensure OBS WebSocket Server authentication is enabled on port 4455.
3. Ensure the current Program scene contains an enabled Browser Source named exactly `LevelUp FX` with the idle URL `https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/fx/live/`.
4. Stop the **old** `node fx/control/relay.mjs --lan` process first so port 8737 is free.
5. In PowerShell, from the downloaded development repository directory, run:

   ```powershell
   node fx/control/studio-relay.mjs --lan
   ```

6. Enter the OBS WebSocket password at the prompt. The terminal prints private links for **FX** and **STUDIO**, for example `http://10.1.10.131:8737/fx/studio/#<TOKEN>`. Use the actual link printed. Keep it private.
7. On the same facility Wi-Fi, open the **STUDIO** link on phone/iPad/laptop. Initial test off-air: verify status, trigger one cue, clear it, and test approved overlay visibility. Test scene switching only when not live.
8. To roll back: close the Studio relay terminal; start the original, unchanged `node fx/control/relay.mjs --lan`. No OBS scenes or config files are modified by installing this branch.

## MVP functionality
- All FX from the shared `fx/catalog.js` (cricket and other sports), using the same `LevelUp FX` source as before.
- Query real OBS Program scene, stream/record status, scene list and permitted graphic source states.
- Switch Program scene with confirmation. Strike Zone may show a blank camera if its physical feed is not installed.
- Toggle only eligible graphic scene items. Camera and FX visibility changes are intentionally blocked; the FX cue uses its existing URL-based method.
- **No** buttons to start/stop YouTube streaming or recording; no server passwords or YouTube keys in the frontend.
- The UI does not embed a live video preview: this requires a separate video preview pipeline, not provided by OBS WebSocket alone.

## Current limitations / future development
- No authentication for reading the local HTML assets; only control API calls are token-protected. Anyone with LAN access and the local URL could see the UI layout, but cannot control OBS without the token. For stronger operator-only access, use an authenticated TLS service and per-user accounts.
- The relay serves HTTP on LAN; use only trusted Wi-Fi and do not place on public/guest networks.
- The UI currently has no CricClubs scoring integration. Auto FX should use a supported CricClubs event feed or permissioned polling, proper score delta handling, duplicate suppression, scorer correction logic, and configurable delay relative to the camera feed.
- Do not automatically fire a wicket/four/six based solely on a scoreboard total changing; a ball-by-ball event is needed to avoid false triggers.

## Safe rollout checklist
- [ ] OBS Scene Collection and Profile exported
- [ ] Existing FX control relay still works
- [ ] Separate development folder created
- [ ] New studio relay starts on 8737 with original relay stopped
- [ ] Device can reach the new STUDIO link on same Wi-Fi
- [ ] FX test works off-air
- [ ] Scene switching tested off-air
- [ ] Existing operational workflow recovered by restarting original relay

No public broadcast was started or modified by this code change.
