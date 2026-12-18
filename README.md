# Visa interactive graphics: rebuilds

Two Visa interactive graphics, each in its own folder. Both are static sites with no build step.

| Folder | Project | What it is |
|---|---|---|
| [`moodys/`](moodys/) | The Impact of Electronic Payments (Visa / Moody's Analytics) | A rebuild with Visa's live data in a new visual language |
| [`olympics/`](olympics/) | The Gold Standard: Visa and the Olympic Games (2016–2018) | A 1:1 replica mirrored from the Internet Archive capture of 28 Feb 2018 |

`index.html` at the root links to both.

## Run locally

```sh
python3 -m http.server 8000
# open http://localhost:8000/moodys/ or http://localhost:8000/olympics/
```

Each folder's README has the details. Run the Moody's data refresh from inside its folder: `cd moodys && node scripts/fetch-data.mjs`.
