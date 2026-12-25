#!/usr/bin/env python3
"""Save local copies of the photos in cards.js, with their credits.

Wikimedia asks automated tools to say who is running them, so set a contact first:

    WIKIMEDIA_CONTACT="you@example.com" python3 fetch-photos.py

It is sent to Wikimedia only and is not saved. Re-running skips finished photos.
"""
import html, json, os, re, sys, time, urllib.error, urllib.parse, urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
API = "https://commons.wikimedia.org/w/api.php?"
contact = os.environ.get("WIKIMEDIA_CONTACT", "").strip()
if not contact:
    sys.exit(__doc__)
AGENT = f"DuceODuci/1.0 ({contact})"


def get(url):
    for _ in range(6):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": AGENT})
            with urllib.request.urlopen(req, timeout=40) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code != 429:
                raise
            wait = e.headers.get("Retry-After", "")
            time.sleep(min(int(wait) if wait.isdigit() else 10, 60) + 1)
    raise RuntimeError("still rate-limited, try again later")


def plain(s):
    return " ".join(html.unescape(re.sub(r"<[^>]+>", " ", s or "")).split())


def main():
    src = (HERE / "cards.js").read_text(encoding="utf-8")
    cards = [(i, a or b) for i, a, b in
             re.findall(r"""id: '([^']+)'.*?file: (?:'([^']+)'|"([^"]+)")""", src)]
    out = HERE / "photos.js"
    m = re.search(r"const PHOTOS = (\{.*\});", out.read_text(encoding="utf-8"), re.S) if out.exists() else None
    photos = json.loads(m[1]) if m else {}
    todo = [c for c in cards if not (c[0] in photos and (HERE / photos[c[0]]["img"]).exists())]
    (HERE / "img").mkdir(exist_ok=True)
    failed = []
    for n in range(0, len(todo), 40):
        batch = todo[n:n + 40]
        data = json.loads(get(API + urllib.parse.urlencode({
            "action": "query", "format": "json", "formatversion": 2, "prop": "imageinfo",
            "titles": "|".join("File:" + f for _, f in batch),
            "iiprop": "url|extmetadata", "iiurlwidth": 960,
            "iiextmetadatafilter": "Artist|LicenseShortName"})))
        pages = {p["title"]: p["imageinfo"][0] for p in data["query"]["pages"] if p.get("imageinfo")}
        for cid, name in batch:
            info = pages.get("File:" + name)
            if not info:
                failed.append(f"{cid}: not found on Commons ({name})")
                continue
            url = info.get("thumburl") or info["url"]
            ext = ".png" if urllib.parse.urlparse(url).path.lower().endswith(".png") else ".jpg"
            try:
                (HERE / "img" / (cid + ext)).write_bytes(get(url))
            except Exception as e:
                failed.append(f"{cid}: {e}")
                continue
            meta = info.get("extmetadata", {})
            photos[cid] = {"img": f"img/{cid}{ext}",
                           "by": plain(meta.get("Artist", {}).get("value")) or "Unknown author",
                           "lic": plain(meta.get("LicenseShortName", {}).get("value")) or "see file page"}
            out.write_text("// Written by fetch-photos.py: local copies and credits, by card id.\nconst PHOTOS = "
                           + json.dumps(photos, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
            print("saved", cid)
            time.sleep(1)
    print(f"{len(photos)} of {len(cards)} photos saved.")
    if failed:
        sys.exit("Not saved:\n  " + "\n  ".join(failed))


if __name__ == "__main__":
    main()
