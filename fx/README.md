# LevelUp Broadcast FX · Cricket Phase 1

[Open the animation preview](https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/fx/). Select a celebration, replay it, or scrub to a specific frame on the court, midnight, or transparency backdrop. The court is a contrast test for the colors and approximate court lighting.

| FX | OBS Browser Source URL | Playback |
| --- | --- | ---: |
| WICKET | https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/fx/wicket/ | 4.7 s |
| SUPER SIX | https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/fx/six/ | 5.1 s |
| AWESOME CATCH | https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/fx/catch/ | 5.7 s |
| CONGRATULATIONS ON THE WIN | https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/fx/win/ | 6.2 s |
| EXCELLENT RUN OUT | https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/fx/run-out/ | 5.4 s |
| CRYING DUCK | https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/fx/duck/ | 5.8 s |

## OBS Studio setup

1. Add six separate Browser sources to the cricket scene. Use the URLs above, leave **Local file** off, and set **Width** to **1920** and **Height** to **1080**. Use **Fit to screen** if the scene canvas has a different resolution. Start at **30 FPS** if you enable a custom frame rate.
2. Put the effects above the camera and below your CricClubs scoreboard, LPCL Royal Shield wings, season badge, marquee, and other permanent graphics.
3. Enable **Shutdown source when not visible** on each effect. Leave **Refresh browser when scene becomes active** off for show/hide triggering. Hide all six after setup.
4. Show one source to play it. It plays once and clears to full transparency. Hide it before playing it again. Hiding during the animation cuts it off. Play one effect at a time to avoid overlapping titles.

A refresh also starts the animation again. Use refresh while off-air to rehearse or recover a cached page. [OBS Browser Source settings](https://obsproject.com/kb/browser-source)

## Trigger from OBS Blade

1. In OBS Studio, open **Tools → WebSocket Server Settings**, enable the server, and set authentication. On the same reachable network, connect OBS Blade to the OBS computer using its LAN address, the configured WebSocket port (default **4455**), and the password.
2. In OBS Blade, select the cricket program scene and open its scene items. Use **Edit Visibility** or the corresponding visibility control in your app version. Set the chosen effect **Visible**, then set it **Hidden** at the end. To replay, toggle **Hidden → Visible**. Verify the source on the Program output when using Studio Mode.
3. If a hidden item is reused in another visible scene or group, OBS can keep its browser loaded. Use independent sources in the actual program scene for visibility-triggered replays.

OBS Blade controls OBS scene-item visibility. The browser page controls playback, and finishing an FX clip does not flip the source's visibility switch. Playback is silent and manually triggered, with no automatic scoring integration or queue. The initial loads need the Pages site or cached assets, and time to first frame depends on the connection and the OBS computer. Rehearse one full cycle for each source on the actual streaming computer. [OBS Blade setup and controls](https://obs-blade.kounex.com/)

## Artwork and playback

The effects play at a 1920 × 1080 logical resolution using a self-contained 2D compositor and local alpha artwork. Wicket uses individual stump and bail motion. Super Six follows the rising ball into a metallic numeral 6. Awesome Catch stages ball flight, fielder launch, contact and freeze before the title. The win FX lifts a trophy through gold laurels, sparks and confetti. Excellent Run Out shows a batter racing the throw to the crease. For Crying Duck, trigger the effect only after a batter is dismissed on zero runs. The mascot sobs under a DUCK! / 0 RUNS banner.

The fielder is a photo-style pose composite. Fully articulated body and hand motion, realistic camera movement, professionally rendered volumetric lighting and optional sound design would require a dedicated VFX pass. Browser playback is frame-rate independent and designed to end transparent. Reserve performance sign-off for the production OBS computer and scene.

The existing `/moments/` and `/m/` links remain available alongside Phase 1.

