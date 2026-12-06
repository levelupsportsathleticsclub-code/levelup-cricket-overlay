# LevelUp Broadcast FX

[Open the animation preview](https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/fx/). Select a celebration, replay it, or scrub to a specific frame on the court, midnight, or transparency backdrop. The court is a contrast test for the colors and approximate court lighting.

## Cricket sources

| FX | OBS Browser Source URL | Playback |
| --- | --- | ---: |
| WICKET | https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/fx/wicket/ | 4.7 s |
| Vroom! Six | https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/fx/six/ | 5.1 s |
| AWESOME CATCH | https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/fx/catch/ | 5.7 s |
| CONGRATULATIONS ON THE WIN | https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/fx/win/ | 6.2 s |
| EXCELLENT RUN OUT | https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/fx/run-out/ | 5.4 s |
| CRYING DUCK | https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/fx/duck/ | 5.8 s |

## More cricket cues

Use these from the Cricket tab, or add their individual links as Browser Sources. The six original routes still work. The phone panel can trigger any cue from the Cricket tab with the current relay kit.

| FX | OBS Browser Source | Playback | Cue |
| --- | --- | ---: | --- |
| Free Hit | [Source](https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/fx/live/?effect=free-hit) | 4.8 s | Announces the next delivery |
| Bang! Four | [Source](https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/fx/live/?effect=four) | 5.1 s | Grounded boundary |
| Stumped | [Source](https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/fx/live/?effect=stumped) | 5.3 s | Wicketkeeper breaks the wicket |
| Caught Behind | [Source](https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/fx/live/?effect=caught-behind) | 5.4 s | Bat edge into the wicketkeeper’s gloves |
| Out | [Source](https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/fx/live/?effect=out) | 4.4 s | General dismissal cue |
| Half-Century | [Source](https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/fx/live/?effect=fifty) | 5.8 s | An individual batter reaches 50 runs |
| Hat-Trick | [Source](https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/fx/live/?effect=hat-trick) | 5.9 s | The third wicket completes the hat-trick |
| Hat-Trick Ball | [Source](https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/fx/live/?effect=hat-trick-ball) | 5.0 s | Cue before the potential third wicket |
| All Out | [Source](https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/fx/live/?effect=all-out) | 5.4 s | The batting innings ends all out |


## OBS Studio setup

1. Add each cue you want as a separate Browser Source in the cricket scene. Use the URLs above, leave **Local file** off, and set **Width** to **1920** and **Height** to **1080**. Use **Fit to screen** if the scene canvas has a different resolution. Start at **30 FPS** if you enable a custom frame rate.
2. Put the effects above the camera and below your CricClubs scoreboard, LPCL Royal Shield wings, season badge, marquee, and other permanent graphics.
3. Enable **Shutdown source when not visible** on each effect. Leave **Refresh browser when scene becomes active** off for show/hide triggering. Hide each source after setup.
4. Show one source to play it. It plays once and clears to full transparency. Hide it before playing it again. Hiding during the animation cuts it off. Play one effect at a time to avoid overlapping titles.

A refresh also starts the animation again. Use refresh while off-air to rehearse or recover a cached page. [OBS Browser Source settings](https://obsproject.com/kb/browser-source)

## Trigger from OBS Blade

1. In OBS Studio, open **Tools → WebSocket Server Settings**, enable the server, and set authentication. On the same reachable network, connect OBS Blade to the OBS computer using its LAN address, the configured WebSocket port (default **4455**), and the password.
2. In OBS Blade, select the cricket program scene and open its scene items. Use **Edit Visibility** or the corresponding visibility control in your app version. Set the chosen effect **Visible**, then set it **Hidden** at the end. To replay, toggle **Hidden → Visible**. Verify the source on the Program output when using Studio Mode.
3. If a hidden item is reused in another visible scene or group, OBS can keep its browser loaded. Use independent sources in the actual program scene for visibility-triggered replays.

OBS Blade controls OBS scene-item visibility. The browser page controls playback, and finishing an FX clip does not flip the source's visibility switch. Playback is silent and manually triggered, with no automatic scoring integration or queue. The initial loads need the Pages site or cached assets, and time to first frame depends on the connection and the OBS computer. Rehearse one full cycle for each source on the actual streaming computer. [OBS Blade setup and controls](https://obs-blade.kounex.com/)

## Artwork and playback

The effects play at a 1920 × 1080 logical resolution using a self-contained 2D compositor and local alpha artwork. Wicket uses individual stump and bail motion. Vroom! Six follows the rising ball into a metallic numeral 6. Awesome Catch stages ball flight, fielder launch, contact and freeze before the title. The win FX lifts a trophy through gold laurels, sparks and confetti. Excellent Run Out shows a batter racing the throw to the crease. For Crying Duck, trigger the effect only after a batter is dismissed on zero runs. The mascot sobs under a DUCK! / 0 RUNS banner.

The fielder is a photo-style pose composite. Fully articulated body and hand motion, realistic camera movement, professionally rendered volumetric lighting and optional sound design would require a dedicated VFX pass. Browser playback is frame-rate independent and designed to end transparent. Reserve performance sign-off for the production OBS computer and scene.

The existing `/moments/` and `/m/` links remain available alongside Phase 1.


## Multisport library

Open the [Broadcast FX library](https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/fx/) and choose a sport, then a celebration. The preview plays immediately, with playback, scrubbing, backdrop and URL copy controls. Use the copied source URL in OBS. Sport and effect links stay stable. The same show/hide workflow applies to the cricket cues.

| Phase | Sport | Celebrations |
| --- | --- | --- |
| 2 | Volleyball | Monster Smash, Ace Serve, Incredible Block, Epic Rally, Match Point, Victory Celebration |
| 2 | Pickleball | Perfect Dink, Epic Rally, Amazing Shot, Match Point, Game Winner, Champions |
| 3 | Futsal | GOOOAL!, Amazing Save, Hat-Trick, Penalty Winner, Player of the Match, Victory Celebration |
| 3 | Badminton | Power Smash, Ace, Incredible Rally, Match Point, Tournament Champion |
| 3 | Baseball / Softball | Home Run, Strikeout, Amazing Catch, Grand Slam, Game Winner |

These effects use separate ball and equipment trajectories, realistic action cutouts, and LevelUp's sapphire, cyan and gold titles. Playback is transparent, silent and frame-rate independent. For a 60 FPS production scene, use 60 FPS on the Browser Source if the OBS workstation has enough headroom. These are browser-composited motion graphics. Fully articulated footage, optional SFX and transparent video masters would require a separate production pass.

## Phone controls

The [public control panel](https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/fx/control/) previews all the buttons in demo mode. To send cues to OBS from the production computer or from a phone on the same network:

1. Download or clone the repository onto the OBS computer. Use Node.js 22 or later.
2. In OBS, turn on **Tools → WebSocket Server Settings** and enable authentication. Note the password. The default port is **4455**.
3. Add an enabled Browser Source named **LevelUp FX** directly in the current Program scene. Use **1920 × 1080** and start with the [idle source URL](https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/fx/live/). Put it above the camera and below the scoreboard. Leave **Shutdown source when not visible** and **Refresh browser when scene becomes active** off for this source.
4. On that computer, run this command from the downloaded repository. Enter the OBS WebSocket password when prompted.

   ```sh
   node fx/control/relay.mjs --lan
   ```

5. Open the private network link printed by the relay on your phone or the OBS computer. Choose a sport and tap a celebration. Tap the same cue again to restart it. **Clear FX** returns the source to its transparent idle page.

Use the command without **--lan** to keep the controls local to the production computer. Use **--obs-port** if you changed the OBS WebSocket port. The relay talks to OBS on the same computer and sends the phone a private control link that expires when the relay stops. Keep the link private and run LAN mode only on a trusted production network. The relay does not switch scenes, alter the scoreboard, or change visibility. It changes the URL on the enabled **LevelUp FX** source. Exit the relay after the broadcast.

A **Cue sent** confirmation means OBS accepted the Browser Source URL. First-frame latency still depends on media loading and the OBS computer. Check the first cue in OBS Program before going live. Manual per-source triggering via OBS Blade remains available. [OBS WebSocket protocol](https://github.com/obsproject/obs-websocket/blob/master/docs/generated/protocol.md)

