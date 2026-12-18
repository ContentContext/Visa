"""Normalise the data object extracted from the original bundle.js into data/olympics.json.

Usage: python3 scripts/normalise.py data/raw-bundle-data.json data/olympics.json

Rules
- Numbers stored as strings ("1,423", "0") become numbers.
- HTML entities (&rsquo; etc.) become real characters.
- Missing values stay null; they are never filled with zero.
- Duplicate fields in the source (olympic_countries / nations_olympic) are merged.
"""
import html
import json
import sys


def num(v):
    if v is None:
        return None
    if isinstance(v, (int, float)):
        return v
    s = str(v).replace(",", "").replace("%", "").replace("+", "").strip()
    return float(s) if "." in s else int(s)


def text(s):
    return html.unescape(s) if isinstance(s, str) else s


def side(loc, kind, held):
    """kind: 'olympic' or 'paralympic'"""
    k = kind
    athletes = loc.get(f"{k}_participants_total")
    out = {
        "held_here": held,
        "athletes": num(athletes),
        "change_pct": num(loc.get(f"{k}_participants_yoy")),
        "male_pct": num(loc.get(f"male_percentage_{k}")),
        "female_pct": num(loc.get(f"female_percentage_{k}")),
        "temp_f": num(loc.get(f"{k}_temperature")),
        "countries": num(loc.get(f"{k}_countries", loc.get(f"nations_{k}"))),
    }
    if k == "olympic":
        out["events"] = num(loc.get("events_numbers"))
        out["tickets_sold_pct"] = num(loc.get("tickets_sold"))
        out["tickets_label"] = loc.get("tickets_numbers")
    return out


def main(src, dst):
    raw = json.load(open(src))
    years, games = [], []
    for y in raw["years"]:
        row = {"year": y["year"], "context": text(y.get("contextual"))}
        row["games"] = []
        for loc in y.get("locations", []):
            gid = f"{loc['cityid']}-{y['year']}"
            g = {
                "id": gid,
                "year": y["year"],
                "city": loc["city"],
                "season": loc["season"],
                "olympic": side(loc, "olympic", not loc.get("paralympics_only")),
                "paralympic": side(loc, "paralympic", not loc.get("olympics_only")),
            }
            games.append(g)
            row["games"].append(gid)
        years.append(row)

    city_to_id = {(g["year"], g["city"]): g["id"] for g in games}
    categories, milestones = [], []
    for cat in raw["categories"]:
        categories.append({"id": cat["id"], "name": cat["name"]})
        for y in cat["years"]:
            buckets = [(None, y.get("points"))]
            buckets += [(city_to_id[(y["year"], l["city"])], l.get("points")) for l in y.get("locations", [])]
            for gid, pts in buckets:
                for p in pts or []:
                    milestones.append({
                        "id": f"{cat['id']}-{len(milestones) + 1}",
                        "category": cat["id"],
                        "year": y["year"],
                        "game": gid,
                        "headline": text(p["headline"]),
                        "copy": text(p["copy"]),
                    })

    out = {
        "meta": {
            "title": "The Gold Standard: Visa and the Olympic Games",
            "original_url": "https://www.visa.com/visa-olympics-30-years-interactive-graphic/index.html",
            "archived_url": "https://web.archive.org/web/20180228002115/https://www.visa.com/visa-olympics-30-years-interactive-graphic/index.html",
            "extracted_from": "dist/javascript/bundle.js, module 6 (data object)",
            "sources": ["Olympic.org", "Paralympic.org", "rio2016.com", "World Bank", "Guinness World Records", "USA.visa.com"],
            "notes": [
                "Temperature is the host country's average for the months in which the Games took place (World Bank data, available to 2012).",
                "Sochi 2014 has no temperature data.",
                "Rio 2016 had no statistics in the original; only milestones.",
                "change_pct compares athletes with the previous Games of the same season and type.",
                "In 1988 the Paralympic Winter Games were held in Innsbruck, separately from the Olympic Winter Games in Calgary.",
                "The original summary panel gave slightly different Paralympic athlete counts (Seoul 3,057; London 4,237; Sochi 547) from its own timeline (3,059; 4,302; 538). This rebuild uses the timeline figures throughout.",
            ],
        },
        "categories": categories,
        "years": years,
        "games": games,
        "milestones": milestones,
    }
    json.dump(out, open(dst, "w"), indent=1, ensure_ascii=False)
    print(f"{len(games)} games, {len(milestones)} milestones, {len(years)} years -> {dst}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
