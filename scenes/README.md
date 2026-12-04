# LevelUp OBS broadcast scenes

Reusable HTML Browser Sources for the LevelUp YouTube production. These pages use the **existing official logo at `g/assets/logo.png`**. The old CricClubs overlay, gallery, marquee, promos and technical-difficulties BRB remain unchanged.

GitHub Pages base: `https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/scenes/`

## Scene URLs

| OBS scene | Browser Source URL | Visual type |
| --- | --- | --- |
| LevelUp - Starting Soon | `https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/scenes/?scene=starting` | Full-screen holding screen |
| LevelUp - Football / Futsal | `https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/scenes/?scene=futsal` | Transparent lower-third, **over live camera** |
| LevelUp - Scheduled Break | `https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/scenes/?scene=break` | Full-screen pause screen |
| LevelUp - Closing | `https://levelupsportsathleticsclub-code.github.io/levelup-cricket-overlay/scenes/?scene=closing` | Full-screen closing screen |

**Note:** The existing `/brb/` scene is for technical difficulties; `?scene=break` is for a normal scheduled intermission.

## OBS setup

1. Open OBS Studio → **Scenes** → **+** → create the desired scene.
2. Under Sources, select **+ → Browser** and create a new Browser Source.
3. Paste one of the URLs above. Set Width = **1920**, Height = **1080**, and use **Fit to Screen** (Ctrl+F) if necessary.
4. For **Starting Soon**, **Scheduled Break**, and **Closing**, keep the Browser Source as the full-screen visual.
5. For **Football / Futsal**, also add the existing MediaMTX camera Media Source, place it **below** the Browser Source, and place the Browser Source above it. The bottom bar will be transparent elsewhere.
6. Enable **Refresh browser when scene becomes active** if you want a refreshed state when switching; if changes don't appear after a GitHub deploy, right-click Browser Source → **Refresh cache of current page**.
7. Test these URLs in a browser before broadcasting, and confirm GitHub Pages deployment has completed.

## Customizable text (URL query parameters)

- Starting: `?scene=starting&title=LevelUp%20Pickleball%20Tournament`
- Break: `?scene=break&title=Second%20Half%20Starts%20Soon&note=PLEASE%20STAY%20TUNED`
- Closing: `?scene=closing&title=Thanks%20For%20Watching`
- Futsal: `?scene=futsal&title=Team%20A%20vs%20Team%20B&note=LIVE%20NOW`

Parameters: `title` changes the main supporting text (or football matchup), `note` changes the orange/green status bar, `sport` changes the futsal category line. Encode spaces as `%20` or `+`.

**Football/Futsal is a branded lower third, not an automatic live score integration.** Match title text can be supplied in the URL. Dynamic live score automation would need a separate score feed.

## Technical notes

- Uses local static HTML/CSS/JS, no API keys or passwords.
- Full-screen pages have opaque backgrounds. Futsal scene has a transparent background for OBS compositing.
- Optional `?scene=futsal&preview=1` adds a background only to preview its lower third outside OBS.
- Browser Sources do not start or stop YouTube streams; broadcast start/stop remains controlled in OBS/YouTube.
