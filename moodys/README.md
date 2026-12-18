# The Impact of Electronic Payments: rebuild

## Current version: Calm editorial (Material 3)
`index.html` is direction C from the style frames. It has:
- a scroll-driven story intro in five chapters; it never autoplays, and a pinned stage redraws for each chapter
- Data / Index primary tabs, with a sliding transition between the views
- an order-by chip that opens a menu, developed/developing filter chips, and search
- a hover card with each country's four-year bars
- a ranked index list
- a bottom-sheet country detail (tap the handle or drag it up for full height, drag down to close)
- a sources and methodology dialog

Motion uses Material 3 easing and durations; with reduced motion turned on, transitions become short fades.
The layout also works on phones. Add `#view=index&sort=gdp_bn&c=argentina` (any combination) to open a particular view.

Earlier versions: `versions/spec.html` (the iibstudio PDF spec) and `versions/editorial.html` (the first rebuild).

# Spec version notes

`index.html` follows the iibstudio design documents (02_TA_design_intro, 09_TA_design-amends,
10_TA_design_graph_panel, Moodys_redesign_charts, Moodys_resdesign_intro) with Visa's live 2015–2019 data.
`versions/editorial.html` is the earlier alternative visual language.

## Where the build departs from the PDFs, and why
- **Data years:** the PDFs show 2012–2015. The live data covers 2016–2019, so the charts and copy use those years.
- **Headline figures:** the PDFs say $296bn and 2.6m jobs. The intro uses Visa's current published figures,
  $245bn and 2.1m jobs; one bubble = 1 million jobs, and the last bubble is partly filled.
- **'Future' 1% / 3% / 5% scenario (charts 3b):** not built. The live data has no projections.
- **'Contribution to GDP (%)' summary line:** uses the source's average yearly % of GDP; "which equals" gives the 2016–2019 $ total.
- **Fonts:** Myriad Pro is used if it is installed. Otherwise the page uses Source Sans 3, the open version of the specified numeral face.
- **Host-site header:** the Visa logo and navigation are not reproduced. Only the gold rule is kept;
  the host page supplies the rest.
- **Sources pop-up:** adds a one-line data note after the Moody's disclaimer.
- Add `#skip-intro` to the URL to go straight to the explorer, or `#view=index` to open the index.

## Additions beyond the PDFs
- **View by: Data / Index** sits above "Order by". *Data* is the bubble field. *Index* is a ranked table of all
  70 countries and every field, ordered by the same setting; click a column header to re-order. Selecting a row
  opens the same country pop-up.
- **Order by** is now a dropdown in the pop-up panel style. Use the arrow keys to move through it and Esc to close.
  It adds "A - Z" and "Contribution to GDP ($)" (cumulative $bn) to the four options in the spec.
- The index's "By year" mini-bars show each country's 2016–2019 pattern on its own scale; a note under the table says so.

# Earlier notes

A local, dependency-free rebuild of Visa's Moody's Analytics graphic
(https://usa.visa.com/visa-everywhere/global-impact/moodys-graphic.html), using the same live data in a new visual language.

## Run
Open `index.html` in a browser. The data is embedded in the page, so it works from `file://`.
Fonts load from jsDelivr; offline, the page falls back to Georgia and system sans.

## Refresh the data from Visa
    cd moodys && node scripts/fetch-data.mjs      # Node 18+
This downloads Visa's `interactiveGraphics.min.js` bundle and reads only the `data.json` module (70 countries/regions),
then checks that yearly GDP sums to each total and yearly jobs average to each total.
It rewrites `data/data.json` and `data/data.csv` and re-embeds the data in `index.html`.

## Data
| field | meaning | unit |
|---|---|---|
| gdp_bn | GDP gain 2016–2019 (sum of 4 years) | US$ bn |
| gdp_pct | average annual contribution | % of GDP |
| gdp_by_year | 2016, 2017, 2018, 2019 | US$ bn |
| jobs_k | average jobs per year | thousands (inferred, see below) |
| jobs_by_year | 2016–2019 | thousands |
| population | 2019 | people |
| happiness_score / rank | World Happiness Report 2021 | 0–10 / rank; `null` = not available |
| market | IMF classification (2021); "in transition" counted as Emerging | – |

Checks: country GDP sums to $245.9bn, consistent with Visa's $245bn headline. Country jobs sum to about 1.5m a year,
against Visa's stated 2.1m. The source gives no unit for jobs, so the page flags this rather than hiding it.
Source values are rounded to 2 decimals.

## Design direction
"Editorial but not stuffy · precise but not cold · warm paper, not corporate glass."
- Type: Fraunces (display), IBM Plex Sans (UI, tabular numerals), IBM Plex Mono (kickers).
- Colour: cobalt for developed markets, vermilion for emerging markets. Validated for lightness, chroma, colour-blind (CVD)
  separation and contrast on both the light (#F3EFE6) and dark (#161A20) surfaces, with separate dark-mode steps.
- Circle **area** is proportional to GDP gain (square-root radius). The size key runs small to large and its values are labelled.
- Sorting reorders the grid with a short move animation (FLIP). It is turned off under `prefers-reduced-motion`.
- The state (sort, market, view, search, selected country) lives in the URL hash, so any view can be shared.
- Includes a table view with sortable headers (`aria-sort`) and a CSV export of the current rows.
- On mobile, the detail panel opens as a bottom sheet; the original page showed "desktop only" here.
