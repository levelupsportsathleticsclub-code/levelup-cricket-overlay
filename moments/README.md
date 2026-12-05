# LevelUp anime-inspired cricket character moments

Four separate, **transparent** OBS Browser Source overlays using original inline SVG characters with real motion (animated limbs, bat swing, ball travel, diving fielder, team jumps) and burst effects.

| Moment | Short URL | Direct URL | Length |
|---|---|---|---|
| Wicket | https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/m/?w | ../moments/?m=wicket | 4s |
| Super Six | https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/m/?s | ../moments/?m=six | 4.5s |
| Awesome Catch | https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/m/?c | ../moments/?m=catch | 4.5s |
| Congratulations on the Win | https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/m/?v | ../moments/?m=win | 5.5s |

## OBS setup
1. Add each URL as an independent **Browser** source, width=1920, height=1080, not Local File.
2. Position these four sources **above the Media camera feed** and below the permanent LPCL scoreboard, branding and scrolling lower-thirds.
3. Hide all 4 by default. In each Browser Source Properties, enable **Shutdown source when not visible**; this reloads on every visibility toggle and replays the animation.
4. Start each effect by toggling its eye on (OBS or OBS Blade). It automatically becomes transparent when finished; toggle it off before another replay.
5. Do not leave two celebrations on simultaneously. For a clean visual, keep an effect on-screen approximately 4–6 seconds, then turn its source off.

## Preview
Open ../moments/?m=wicket&preview=1 to show a dark background. **Do not use preview=1 in OBS**, because the live picture must remain visible underneath.

## Notes
- Pure HTML/CSS/SVG. No external scripts or video files. No copyrighted franchise characters.
- No audio or auto recognition; effects are triggered manually.
- Timings and character art are a first functional character-animation prototype; professional hand-drawn 12–24 fps acting animation would require dedicated sprites or video assets.
- Keep original LevelUp scene and existing scoreboard untouched.
