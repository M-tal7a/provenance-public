"""Project Natural Earth data and Pleiades representative points onto a local SVG."""

import csv, gzip, json
from pathlib import Path
from urllib.request import urlretrieve

root = Path(__file__).resolve().parents[1]


def cached(path, url):
    f = root / ".cache" / path
    f.parent.mkdir(exist_ok=True)
    if not f.exists():
        urlretrieve(url, f)
    return f


base = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/"


def xy(lon, lat):
    return [round((float(lon) - 24) * 40, 1), round((32.8 - float(lat)) * 45, 1)]


def path(points):
    commands = []
    for lon, lat in points:
        if lat < 21.8:
            continue
        x, y = xy(lon, lat)
        if not commands or abs(x - a) + abs(y - b) > 1.3:
            commands.append(f"{x:g},{y:g}")
            a, b = x, y
    return "M" + " ".join(commands) if commands else ""


country = json.loads(
    cached(
        "ne_10m_admin_0_countries.json", base + "ne_10m_admin_0_countries.geojson"
    ).read_text()
)
egypt = next(f for f in country["features"] if f["properties"]["NAME"] == "Egypt")
land = "".join(
    path(poly[0]) + "Z"
    for poly in egypt["geometry"]["coordinates"]
    if len(poly[0]) > 40
)
rivers = json.loads(
    cached("rivers.json", base + "ne_50m_rivers_lake_centerlines.geojson").read_text()
)
nile = "".join(
    path(line)
    for f in rivers["features"]
    if f["properties"].get("name") == "Nile"
    for line in f["geometry"]["coordinates"]
)
ids = {
    243245493: "Abu Rawash",
    442962448: "Giza",
    797229144: "Lisht",
    736953: "Lahun",
    149576487: "Amarna",
    756593: "Asyut",
    756512: "Abydos",
    786017: "Thebes",
}
sites = []
with gzip.open(
    cached(
        "sites.csv.gz",
        "https://atlantides.org/downloads/pleiades/dumps/pleiades-places-latest.csv.gz",
    ),
    "rt",
) as f:
    for row in csv.DictReader(f):
        i = int(row["id"])
        if i in ids:
            x, y = xy(row["reprLong"], row["reprLat"])
            sites.append(
                dict(
                    name=ids[i],
                    id=i,
                    x=x,
                    y=y,
                    credit=row["creators"],
                    lat=float(row["reprLat"]),
                    lon=float(row["reprLong"]),
                )
            )
assert len(sites) == 8 and land and nile
(root / "src/map.json").write_text(
    json.dumps(
        dict(land=land, nile=nile, sites=sorted(sites, key=lambda s: s["y"])),
        ensure_ascii=False,
    )
)
print(len(land), len(nile), [(s["name"], s["x"], s["y"]) for s in sites])
