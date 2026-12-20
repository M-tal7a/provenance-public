"""Read-only SQL Server to public JSON. Requires the academic backend environment."""

import sys

sys.dont_write_bytecode = True
import argparse, json, hashlib, shutil
from pathlib import Path
from contextlib import closing

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument("--academic", type=Path, default=ROOT.parent / "Museum_Provenance")
academic = parser.parse_args().academic.resolve()
sys.path.insert(0, str(academic / "museum-web/backend"))
import main, provenance


def require(ok):
    if not ok:
        raise SystemExit(
            "Export stopped. Verify the reviewed Egyptian seed and database profile."
        )


seed = {
    r["objectID"]: r for r in json.loads((academic / "datasets/egypt.json").read_text())
}
require(len(seed) == 100)
data = []
try:
    with closing(main.connect()) as conn:

        def select(sql, *args):
            return main.rows(conn.cursor().execute(sql, *args))

        objects = select(
            """SELECT object_id,catalog_number,description FROM dbo.museum_object
            WHERE data_origin='REAL' AND ISJSON(description)=1 ORDER BY catalog_number"""
        )
        for obj in objects:
            meta = json.loads(obj["description"])
            if meta.pop("collection", None) != "ancient-egypt":
                continue
            key = meta["objectID"]
            require(
                key in seed
                and seed[key] == meta
                and meta["country"] == "Egypt"
                and meta["isPublicDomain"] is True
                and meta["objectURL"]
                == f"https://www.metmuseum.org/art/collection/search/{key}"
                and obj["catalog_number"] == "MET:" + meta["accessionNumber"]
            )
            src = academic / f"museum-web/frontend/public/egypt/{key}.webp"
            require(hashlib.sha256(src.read_bytes()).hexdigest() == meta["sha256"])
            row = {
                k: meta.get(k)
                for k in (
                    "objectID",
                    "accessionNumber",
                    "title",
                    "objectDate",
                    "period",
                    "dynasty",
                    "reign",
                    "medium",
                    "dimensions",
                    "region",
                    "subregion",
                    "locale",
                    "locus",
                    "geographyType",
                    "excavation",
                    "creditLine",
                    "repository",
                    "objectURL",
                    "artifactType",
                    "imageURL",
                    "isPublicDomain",
                )
            }
            oid = obj["object_id"]
            # IDs and raw free-text notes never go to the browser.
            doc = provenance.context(provenance.INDEX[obj["catalog_number"]])
            row["events"] = []
            for event in select(
                """SELECT e.event_type kind, YEAR(e.start_date_min) firstYear,
                    YEAR(e.start_date_max) lastYear,a.acquisition_method method
                    FROM dbo.event e LEFT JOIN dbo.acquisition a ON a.event_id=e.event_id
                    WHERE e.data_origin='REAL' AND e.object_id=? ORDER BY e.start_date_min""",
                oid,
            ):
                kind = event["kind"]
                require(kind in ("RESTORATION", "ACQUISITION"))
                if kind == "ACQUISITION":
                    plan = provenance.plan(provenance.INDEX[obj["catalog_number"]])
                    require(
                        plan
                        and (event["firstYear"], event["lastYear"], event["method"])
                        == (plan["start"], plan["end"], plan["method"])
                    )
                    text = plan["reason"]
                else:
                    require(key == 544450 and event["firstYear"] == 1993)
                    text = "Conservators used an inverted cast of the right eye to reconstruct the left eye."
                a, b = event["firstYear"], event["lastYear"]
                row["events"].append(
                    dict(
                        date=str(a) if a == b else f"{a}–{b}",
                        label=kind.title(),
                        body=text,
                        url=doc["eventSources"][kind],
                    )
                )
            row["events"] += doc["history"]
            for ex in select(
                """SELECT e.name,year(e.start_date) y1,year(e.end_date) y2 FROM exhibition e
                      JOIN exhibition_object x ON e.exhibition_id=x.exhibition_id
                      WHERE x.object_id=? AND e.data_origin='REAL'""",
                oid,
            ):
                require(
                    key in provenance.SHOWS[0][3]
                    and ex["name"] == provenance.SHOWS[0][0]
                )
                row["events"].append(
                    dict(
                        date=f"{ex['y1']}–{ex['y2']}",
                        label="Exhibition",
                        body=ex["name"] + " · The Met Fifth Avenue",
                        url=provenance.SOURCES["annals"][1],
                    )
                )
            row["ownership"] = select(
                """SELECT DISTINCT p.name AS owner,YEAR(o.start_date_min) AS firstYear,
                  YEAR(o.start_date_max) AS lastYear,s.reference_url AS url
                  FROM ownership_period o JOIN party p ON p.party_id=o.owner_id
                  JOIN claim c ON c.period_id=o.period_id JOIN claim_evidence ce ON ce.claim_id=c.claim_id
                  JOIN source s ON s.source_id=ce.source_id WHERE o.object_id=?
                  AND o.data_origin='REAL' AND p.data_origin='REAL' AND p.party_type='INSTITUTION'
                  AND c.data_origin='REAL' AND s.data_origin='REAL' AND ce.evidence_type='SUPPORTS'
                  AND c.review_status='ACCEPTED' AND o.review_status='ACCEPTED' ORDER BY url""",
                oid,
            )
            require(
                all(
                    r["owner"] == "Metropolitan Museum of Art"
                    and r["url"].startswith(
                        (
                            "https://www.metmuseum.org/",
                            "https://resources.metmuseum.org/",
                        )
                    )
                    for r in row["ownership"]
                )
            )
            row["events"].sort(key=lambda event: event["date"])
            data.append(row)
except main.pyodbc.Error:
    sys.exit(
        "SQL connection or query failed. Check local SQL Server and ODBC configuration."
    )
require(len(data) == len({r["objectID"] for r in data}) == 100)
target = ROOT / "public/art"
target.mkdir(exist_ok=True, parents=True)
for key in seed:
    shutil.copyfile(
        academic / f"museum-web/frontend/public/egypt/{key}.webp",
        target / f"{key}.webp",
    )
(ROOT / "src/collection.json").write_text(
    json.dumps(data, ensure_ascii=False, indent=2) + "\n"
)
print(
    len(data),
    "verified objects",
    sum(bool(r["ownership"]) for r in data),
    "with supported ownership",
    sum(len(r["events"]) for r in data),
    "timeline entries",
)
