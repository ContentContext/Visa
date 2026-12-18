# The Gold Standard: Visa and the Olympic Games — 1:1 replica

A faithful local replica of Visa's interactive timeline "The Gold Standard: Visa and the Olympic Games"
(originally at visa.com/visa-olympics-30-years-interactive-graphic/, live 2016–2018).

Every file is the original, mirrored byte-for-byte from the Internet Archive capture of 28 February 2018
(`web.archive.org/web/20180228002115id_/…`, raw mode, no archive rewriting). Same HTML, CSS, JavaScript bundle,
images, background photo and fonts, so layout, motion, scroll animations, carousel and loading behaviour are identical.

## Run locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

## Changes from the original (all marked `[replica]` where in code)

1. **Visa.com global nav header and footer disabled.** They were iframes loaded live from
   `apps.usa.visa.com/assets/includes-external-new/`, not part of the graphic. Commented out in `index.html`.
2. **`img/rio.svg` is a blank placeholder.** The original "Rhythm of Rio curves" footer graphic was never captured:
   Visa's server returned Access Denied to the archive in 2016, and no other capture exists.

Nothing else is changed.

## Not included

- `fonts/*.eot|ttf|svg`: legacy font formats for old IE; modern browsers use the `.woff` files, which are included.

## Third-party loads at runtime

- `bundle.js` loads the Facebook JS SDK (`connect.facebook.net`) for the share button, as the original did.

## Rights

Code, copy, data, the Visa logo, photographs and the Myriad Pro webfonts belong to their respective owners
(Visa; photo agencies; Adobe). Check licences before publishing this replica publicly.

## Data

`data/` holds the dataset extracted from the original bundle (module 6) and a normalised version:

- `data/raw-bundle-data.json`: the data object exactly as in `bundle.js`
- `data/olympics.json`: normalised (numbers parsed, entities decoded, missing values kept as null)
- `data/normalise.py`: `python3 data/normalise.py data/raw-bundle-data.json data/olympics.json`
