"""Download the exact Met Open Access originals and encode local zoom copies."""

import json, time, sys
from pathlib import Path
from io import BytesIO
from urllib.request import urlopen
from urllib.parse import quote
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageOps

root = Path(__file__).resolve().parents[1]
art = root / "public/art"
cache = root / ".cache"
cache.mkdir(exist_ok=True)
art.mkdir(exist_ok=True, parents=True)


def sync(row):
    key = row["objectID"]
    dest = art / f"{key}-large.webp"
    if dest.exists():
        return True
    for attempt in range(3):
        try:
            time.sleep(0.4)
            meta = cache / f"{key}.json"
            if not meta.exists():
                with urlopen(
                    f"https://collectionapi.metmuseum.org/public/collection/v1/objects/{key}",
                    timeout=20,
                ) as f:
                    meta.write_text(json.dumps(json.load(f)))
            d = json.loads(meta.read_text())
            if (
                d["objectID"] != key
                or d["isPublicDomain"] is not True
                or d["accessionNumber"] != row["accessionNumber"]
            ):
                raise ValueError(key)
            url = d["primaryImage"]
            if not url.startswith("https://images.metmuseum.org/"):
                raise ValueError(key)
            with urlopen(quote(url, safe=":/%()"), timeout=35) as f:
                im = Image.open(BytesIO(f.read()))
            im.draft("RGB", (1800, 1800))
            im = ImageOps.exif_transpose(im).convert("RGB")
            im.thumbnail((2048, 2048))
            tmp = cache / f"{key}.tmp"
            im.save(tmp, format="WEBP", quality=87)
            tmp.replace(dest)
            print(key, im.size, flush=True)
            return True
        except (OSError, ValueError, KeyError) as e:
            print(key, e, flush=True)
            time.sleep(3 * (attempt + 1))
    return False


if __name__ == "__main__":
    data = json.loads((root / "src/collection.json").read_text())
    with ThreadPoolExecutor(max_workers=4) as pool:
        results = list(
            pool.map(
                sync,
                sorted(
                    data,
                    key=lambda r: r["objectID"]
                    not in [544184, 544690, 544709, 545147, 543864, 544442],
                ),
            )
        )
    print("Zoom copies", sum(results))
    if not all(results):
        sys.exit(1)
    hero = Image.open(art / "544184-large.webp")
    hero.thumbnail((920, 1200))
    hero.save(root / "public/portrait.webp", "WEBP", quality=82)
