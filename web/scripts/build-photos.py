"""Build the published photo set from the owner's supplied originals.

Run by hand on the dev machine; never part of `pnpm build` (no image work on Hostinger):

    python scripts/build-photos.py                 # photos and logos
    python scripts/build-photos.py --only photos
    python scripts/build-photos.py --only logos --composites <dir>

Reads the supplied folders under ../Assets (CCG/, C-Suite/, PEOPLE/ inside their December download
folders, the new files in Updated Format/CCG/ named by photo-brief.json, the files supplied loose in
Updated Format/ later (LATER_FRAMES), plus the two logo PNGs) and writes:

- public/photos/<id>-<width>.webp: WebP at quality 74, no EXIF, never wider than the source.
  Wide frames (ratio >= 1.3) at 640 / 1280 / 1920; tall frames at 480 / 960, and those that open
  behind a section also at 1440 and their own width; frames the owner cropped (frame-crops.json) only
  inside that crop; portraits cropped
  (portrait-crops.json) and published at the crop's own size, or at 640 / 1088 when it is wider. Files in photos-held-back.json are
  skipped. A source narrower than the top width is published at its own width instead.
- public/photos/v-<view>-<width>.webp: crops of golf frames cut for one C-Suite slot each
  (c-suite-views.json), at quality 82 and 640 / 1280 / up to 1920 px.
- public/photos/<id>-<width>.webp.json: provenance (origin file, consent, created date, source
  size) and the frame's measured edgeLuma and p95Luma.
- public/partners/<id>-<width>.webp (+ .json): the two partner logos, re-matted and trimmed.
- src/content/photo-measures.json: the measurements by id, read by src/content/photos.ts.

The widths rule must match publishedWidths() in src/content/photos.ts;
tests/unit/photo-files.test.ts checks that every width the registry expects exists here.
Originals stay in Assets/, which git ignores. Needs Pillow, numpy and scipy.
"""

from __future__ import annotations

import argparse
import io
import json
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageCms, ImageFilter, ImageOps
from scipy import ndimage

WEB = Path(__file__).resolve().parent.parent
ASSETS = WEB.parent / "Assets"
PHOTOS_OUT = WEB / "public" / "photos"
PARTNERS_OUT = WEB / "public" / "partners"
CLOSEUPS_OUT = WEB / "public" / "closeups"
MEASURES = WEB / "src" / "content" / "photo-measures.json"

QUALITY = 74
VIEW_QUALITY = 82  # grass and leaves go soft at 74 when a view fills its slot on a sharp screen
VIEW_WIDTHS = (640, 1280)
WIDE_RATIO = 1.3
WIDE_WIDTHS = (640, 1280, 1920)
TALL_WIDTHS = (480, 960)
TALL_OPEN_WIDTH = 1440
TOP_WIDTH = 1920
PORTRAIT_WIDTHS = (640, 1088)  # for a portrait crop wider than the last of them
CLOSEUP_WIDTHS = (240, 480)
CLOSEUP_TOP = 960
LOGO_WIDTHS = (320, 640)
CONSENT = "owner-confirmed 2026-12-02"
SUPPLIED_ON = "2026-12-02"
# Files the owner supplied after the first set, whose consent was confirmed on 2 December.
# The owner's fairway for the C-Suite Learn card, supplied loose in Updated Format/ on 6 December.
DEC6_FAIRWAY = "Updated Format/WhatsApp Image 2026-12-06 at 11.55.07.jpeg"
LATER = {"PEOPLE/OH3.jpeg": "2026-12-03", DEC6_FAIRWAY: "2026-12-06", "PEOPLE/SANDI.jpeg": "2026-12-23",
         "PEOPLE/ERRY SUNARLI MANAGEMENT.jpeg": "2026-12-23", "PEOPLE/ERRY SUNARLI for COACH.jpeg": "2026-12-23"}
# Event frames supplied after the brief of 4 December, by id; src/content/photos.ts names the same files.
LATER_FRAMES = {"n0005": DEC6_FAIRWAY}
# Frames the owner later took out of the brief, by id, at the path their file was moved to. They are held
# back (photos-held-back.json), so they are never built; naming them lets check_sources() tell a frame that
# was retired from one whose source has gone missing.
RETIRED_FRAMES = {"n0001": "Updated Format/CCG/Removed Parts/WhatsApp Image 2026-12-04 at 14.41.50.jpeg"}
# A portrait whose file is not named after its person.
PORTRAIT_IDS = {"OH3.jpeg": "p-oh", "ERRY SUNARLI MANAGEMENT.jpeg": "p-erry", "ERRY SUNARLI for COACH.jpeg": "p-erry-coach"}
# A second crop of a file that already gives a portrait, for /coach.
SECOND_CROPS = {"p-sandi-coach": "SANDI.jpeg"}
EDGE = 0.06  # each edge strip is 6% of the frame

# Shared with src/content/photos.ts: supplied files not published (with reasons), and portrait crops.
HELD_BACK = json.loads((WEB / "src" / "content" / "photos-held-back.json").read_text(encoding="utf-8"))
CROPS = json.loads((WEB / "src" / "content" / "portrait-crops.json").read_text(encoding="utf-8"))
# The owner's crops of whole frames, and the brief of 4 December 2026.
FRAME_CROPS = json.loads((WEB / "src" / "content" / "frame-crops.json").read_text(encoding="utf-8"))
BRIEF = json.loads((WEB / "src" / "content" / "photo-brief.json").read_text(encoding="utf-8"))
VIEWS_JSON = json.loads((WEB / "src" / "content" / "c-suite-views.json").read_text(encoding="utf-8"))
VIEWS = VIEWS_JSON["views"]
REVISIONS = json.loads((WEB / "src" / "content" / "photo-revisions.json").read_text(encoding="utf-8"))
BRIEF_ROOT = "Updated Format/CCG"
# The consent and day of the 4 December brief's new files. A file supplied later carries its own in the
# brief (`consent`, `on`): The Prominence, 16 December 2026.
CONSENT_NEW = "owner-confirmed 2026-12-04"
NEW_ON = "2026-12-04"
OWN_PROVENANCE = {
    f"{BRIEF_ROOT}/{folder}/{p['file']}": (p["consent"], p["on"])
    for folder, f in BRIEF["folders"].items()
    for p in f["photos"]
    if "consent" in p
}
# A light Gaussian blur (radius in px) before encoding, for a source whose colours were reduced to a GIF
# palette: it removes the dither from the sky and keeps the tower's light lines (16 Dec 2026).
DENOISE = {p["frame"]: p["denoise"] for f in BRIEF["folders"].values() for p in f["photos"] if "denoise" in p}
OPENS = {p["frame"] for f in BRIEF["folders"].values() if "fields" in f for p in f["photos"]}
NEW = {
    p["frame"]: f"{BRIEF_ROOT}/{folder}/{p['file']}"
    for folder, f in BRIEF["folders"].items()
    for p in f["photos"]
    if p.get("new")
}

LOGOS = {
    "l-c-suite": "C-Suite Coaching & Golf.png",
    "l-k-nity": "Neon Gradient K-nity Logo.png",
}

SRGB = ImageCms.ImageCmsProfile(ImageCms.createProfile("sRGB"))


# Named outright: Assets/Updated Format also holds a CCG and a C-Suite folder, with different files.
DOWNLOADS = {"CCG": "CCG -2026*", "C-Suite": "C-Suite-2026*", "PEOPLE": "PEOPLE-2026*"}


def find_folder(name: str) -> Path:
    found = [p / name for p in sorted(ASSETS.glob(DOWNLOADS[name])) if (p / name).is_dir()]
    if len(found) != 1:
        sys.exit(f"Expected one {DOWNLOADS[name]}/{name} folder under {ASSETS}, found {len(found)}")
    return found[0]


def stem(pid: str, kind: str) -> str:
    """The id as its file names carry it: see photo-revisions.json and revised() in photos.ts."""
    revision = REVISIONS[kind].get(pid)
    return f"{pid}r{revision}" if revision else pid


def event_files() -> dict[str, tuple[str, Path]]:
    """id -> (ledger source path, file) for every supplied event photo, held back or not."""
    out = {}
    for folder, prefix in (("CCG", "c"), ("C-Suite", "s")):
        for file in sorted(find_folder(folder).glob("*.jpg")):
            match = re.search(r"WA(\d{4})", file.name)
            if not match:
                sys.exit(f"Unexpected file name {file}")
            out[f"{prefix}{match.group(1)}"] = (f"{folder}/{file.name}", file)
    for pid, source in {**NEW, **LATER_FRAMES, **RETIRED_FRAMES}.items():
        if not (ASSETS / source).is_file():
            sys.exit(f"Missing {ASSETS / source}")
        out[pid] = (source, ASSETS / source)
    return out


def provenance(source: str) -> tuple[str, str]:
    """(consent, the day it was supplied) for a ledger source path."""
    if source in LATER:
        return f"owner-supplied {LATER[source]}", LATER[source]
    if source in OWN_PROVENANCE:
        return OWN_PROVENANCE[source]
    return (CONSENT_NEW, NEW_ON) if source.startswith(BRIEF_ROOT) else (CONSENT, SUPPLIED_ON)


def open_frame(pid: str, file: Path) -> tuple[Image.Image, tuple[int, int]]:
    """The photograph inside the owner's crop, when it has one, and the original's size."""
    im = open_srgb(file)
    original = im.size
    if pid in FRAME_CROPS:
        c = FRAME_CROPS[pid]
        im = im.crop((c["x"], c["y"], c["x"] + c["w"], c["y"] + c["h"]))
    if pid in DENOISE:
        im = im.filter(ImageFilter.GaussianBlur(DENOISE[pid]))
    return im, original


def sources() -> list[tuple[str, str, Path]]:
    """(id, ledger source path, file) for every supplied photo that is published."""
    out = [(pid, source, file) for pid, (source, file) in event_files().items() if source not in HELD_BACK]
    for file in sorted(find_folder("PEOPLE").iterdir()):
        if f"PEOPLE/{file.name}" in HELD_BACK or file.suffix.lower() not in (".jpg", ".jpeg"):
            continue
        out.append((PORTRAIT_IDS.get(file.name, f"p-{file.stem.lower()}"), f"PEOPLE/{file.name}", file))
    out += [(pid, f"PEOPLE/{name}", find_folder("PEOPLE") / name) for pid, name in SECOND_CROPS.items()]
    out.append(("p-ck-song", "/brand/ck-song.jpg", WEB / "public" / "brand" / "ck-song.jpg"))
    return out


def check_sources(measures: dict) -> None:
    """Stop before anything is deleted if a photo the site publishes has no source file any more.
    Seven golf originals were once moved to another folder: the next run would have removed four
    photographs from the site and rebuilt none of them."""
    held = {pid for pid, (source, _) in event_files().items() if source in HELD_BACK}
    found = set(event_files()) | {pid for pid, _, _ in sources()}
    published = {pid for pid in measures if not pid.startswith(("l-", "v-"))} - held
    cropped = {cid[:5] for cid in json.loads((WEB / "src" / "content" / "closeup-crops.json").read_text(encoding="utf-8"))}
    cropped |= {v["frame"] for v in VIEWS.values()}
    missing = sorted((published | cropped) - found)
    if missing:
        sys.exit(f"Nothing was changed. No source file under {ASSETS} for: {', '.join(missing)}")


def open_srgb(file: Path) -> Image.Image:
    """Open, apply EXIF orientation, and convert to plain sRGB with no metadata attached."""
    im = Image.open(file)
    im = ImageOps.exif_transpose(im)
    icc = im.info.get("icc_profile")
    if icc:
        im = ImageCms.profileToProfile(im, ImageCms.ImageCmsProfile(io.BytesIO(icc)), SRGB, outputMode="RGB")
    else:
        im = im.convert("RGB")
    clean = Image.new("RGB", im.size)
    clean.paste(im)
    return clean


def created_at(file: Path, supplied: str) -> str:
    """The original's capture date when the camera recorded one, else the day it was supplied."""
    try:
        exif = Image.open(file).getexif()
        stamp = exif.get_ifd(0x8769).get(36867) or exif.get(306)
        if stamp:
            day, _, _ = str(stamp).partition(" ")
            return day.replace(":", "-")
    except Exception:
        pass
    return supplied


def view_widths(width: int) -> list[int]:
    """The same rule as viewWidths() in src/content/c-suite-views.ts."""
    top = min(width, TOP_WIDTH)
    return [w for w in VIEW_WIDTHS if w < top] + [top]


def widths_for(pid: str, width: int, height: int) -> list[int]:
    if pid in VIEWS_JSON["only"]:  # nothing of it is published but its views
        return []
    if pid.startswith("p-"):  # a small crop is published at its own size
        return list(PORTRAIT_WIDTHS) if width > PORTRAIT_WIDTHS[-1] else [width]
    tall = width / height < WIDE_RATIO
    if tall and pid in OPENS:
        top = min(width, TOP_WIDTH)
        return [w for w in (*TALL_WIDTHS, TALL_OPEN_WIDTH) if w < top] + [top]
    standard = TALL_WIDTHS if tall else WIDE_WIDTHS
    fits = [w for w in standard if w <= width]
    return fits if len(fits) == len(standard) or fits[-1:] == [width] else fits + [width]


def luminance(rgb: np.ndarray) -> np.ndarray:
    """WCAG relative luminance, 0 to 1, per pixel."""
    c = rgb.astype(np.float64) / 255.0
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return lin[..., 0] * 0.2126 + lin[..., 1] * 0.7152 + lin[..., 2] * 0.0722


def measure(im: Image.Image) -> dict:
    small = im.copy()
    small.thumbnail((512, 512), Image.Resampling.LANCZOS)
    lum = luminance(np.asarray(small))
    h, w = lum.shape
    sy, sx = max(1, round(h * EDGE)), max(1, round(w * EDGE))
    strips = {"top": lum[:sy, :], "right": lum[:, w - sx :], "bottom": lum[h - sy :, :], "left": lum[:, :sx]}
    edges = {k: round(float(v.mean()), 4) for k, v in strips.items()}
    ring = np.concatenate([v.ravel() for v in strips.values()])
    return {
        "edgeLuma": round(float(ring.mean()), 4),
        "edges": edges,
        "p95Luma": round(float(np.percentile(lum, 95)), 4),
    }


def write_json(path: Path, data: dict) -> None:
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def build_photos(measures: dict) -> None:
    PHOTOS_OUT.mkdir(parents=True, exist_ok=True)
    # This folder holds nothing but this script's output: start clean so a held-back photo disappears.
    for stale in [*PHOTOS_OUT.glob("*.webp"), *PHOTOS_OUT.glob("*.webp.json")]:
        stale.unlink()
    for key in [k for k in measures if not k.startswith("l-")]:
        del measures[key]
    for pid, ledger_source, file in sources():
        im, original = open_frame(pid, file)
        if pid.startswith("p-"):
            c = CROPS[pid]
            im = im.crop((c["x"], c["y"], c["x"] + c["w"], c["y"] + c["h"]))
        m = measure(im)
        widths = widths_for(pid, im.width, im.height)
        measures[pid] = {**m, "source": {"width": im.width, "height": im.height}, "widths": widths}
        consent, supplied = provenance(ledger_source)
        created = created_at(file, supplied)
        for w in widths:
            h = round(im.height * w / im.width)
            out = PHOTOS_OUT / f"{stem(pid, 'photos')}-{w}.webp"
            im.resize((w, h), Image.Resampling.LANCZOS).save(out, "WEBP", quality=QUALITY, method=6)
            write_json(
                Path(f"{out}.json"),
                {
                    "origin": f"Owner-supplied photograph Assets/{ledger_source}, downscaled to {w}w WebP for the CCG public site.",
                    "consent": consent,
                    "createdAt": created,
                    "source": {"file": ledger_source, "width": original[0], "height": original[1]},
                    "width": w,
                    "height": h,
                    "edgeLuma": m["edgeLuma"],
                    "p95Luma": m["p95Luma"],
                },
            )
        print(f"{pid:8} {im.width}x{im.height} -> {widths} edge {m['edgeLuma']:.3f} p95 {m['p95Luma']:.3f}")


def build_views(measures: dict) -> None:
    """Crops of golf frames, each cut for one slot on a C-Suite page: see src/content/c-suite-views.json."""
    files = event_files()
    for vid, view in VIEWS.items():
        source, file = files[view["frame"]]
        consent, supplied = provenance(source)
        im, original = open_frame(view["frame"], file)
        b = view["box"]
        assert b["x"] + b["w"] <= im.width and b["y"] + b["h"] <= im.height, f"{vid}: the box leaves the frame"
        cut = im.crop((b["x"], b["y"], b["x"] + b["w"], b["y"] + b["h"]))
        m = measure(cut)
        widths = view_widths(cut.width)
        measures[f"v-{vid}"] = {**m, "source": {"width": cut.width, "height": cut.height}, "widths": widths}
        sizes = []
        for w in widths:
            h = round(cut.height * w / cut.width)
            out = PHOTOS_OUT / f"v-{stem(vid, 'views')}-{w}.webp"
            cut.resize((w, h), Image.Resampling.LANCZOS).save(out, "WEBP", quality=VIEW_QUALITY, method=6)
            sizes.append(f"{w}: {out.stat().st_size // 1024} KB")
            write_json(Path(f"{out}.json"), {
                "origin": f"View cropped from the owner-supplied photograph Assets/{source}, resized to {w}w WebP for the C-Suite pages.",
                "consent": consent, "createdAt": created_at(file, supplied),
                "source": {"file": source, "width": original[0], "height": original[1]},
                "width": w, "height": h, "edgeLuma": m["edgeLuma"], "p95Luma": m["p95Luma"],
            })
        print(f"{vid:20} {cut.width}x{cut.height} {', '.join(sizes)}")


def build_closeups() -> None:
    """Close-ups of people for the living photo fields: see src/content/closeups.ts."""
    crops = json.loads((WEB / "src" / "content" / "closeup-crops.json").read_text(encoding="utf-8"))
    CLOSEUPS_OUT.mkdir(parents=True, exist_ok=True)
    for stale in CLOSEUPS_OUT.glob("*.webp*"):
        stale.unlink()
    files = event_files()
    kept = {c for ids in BRIEF["kept"].values() for c in ids}
    for cid, (cx, cy, share, ratio) in crops.items():
        source, file = files[cid[:5]]
        consent, supplied = provenance(source)
        im, original = open_frame(cid[:5], file)
        h = share * min(im.size)
        w = h * ratio
        if w > im.width:
            w, h = im.width, im.width / ratio
        x = min(max(0, cx * im.width - w / 2), im.width - w)
        y = min(max(0, cy * im.height - h / 2), im.height - h)
        cut = im.crop((round(x), round(y), round(x + w), round(y + h)))
        assert cut.width >= 480, f"{cid}: the crop is only {cut.width}px wide"
        # The same widths as closeupWidths() in src/content/closeups.ts.
        top = min(CLOSEUP_TOP, int(w))
        for width in CLOSEUP_WIDTHS if cid in kept or top <= 480 else (*CLOSEUP_WIDTHS, top):
            height = round(width / ratio)
            out = CLOSEUPS_OUT / f"{stem(cid, 'closeups')}-{width}.webp"
            cut.resize((width, height), Image.Resampling.LANCZOS).save(out, "WEBP", quality=QUALITY, method=6)
            write_json(Path(f"{out}.json"), {
                "origin": f"Close-up cropped from the owner-supplied photograph Assets/{source}, resized to {width}w WebP for the CCG public site.",
                "consent": consent, "createdAt": created_at(file, supplied),
                "source": {"file": source, "width": original[0], "height": original[1]}, "width": width, "height": height,
            })
    print(f"{len(crops)} close-ups")


def rematte(file: Path) -> Image.Image:
    """Remove the speckled fringe: keep only the large solid shapes, make their cores opaque,
    keep the original soft edge one ring deep, and trim to the mark with a small margin."""
    im = Image.open(file).convert("RGBA")
    arr = np.asarray(im).astype(np.int32)
    rgb, alpha = arr[..., :3], arr[..., 3]

    # The fringe on the C-Suite mark is pure yellow; the letters are gold. Drop the yellow outright.
    yellow = (rgb[..., 0] > 230) & (rgb[..., 1] > 225) & (rgb[..., 2] < 60)
    solid = (alpha >= 160) & ~yellow

    labels, count = ndimage.label(solid, structure=np.ones((3, 3)))
    sizes = ndimage.sum(solid, labels, range(1, count + 1))
    min_area = solid.size * 0.0004  # about 630 px here; the smallest real glyph part is far larger
    keep = np.isin(labels, [i + 1 for i, s in enumerate(sizes) if s >= min_area])
    # Pinholes inside a glyph are filled; real counters (the holes in o, e, a, &) are far larger
    # and stay open.
    holes = ndimage.binary_fill_holes(keep) & ~keep
    hole_labels, hole_count = ndimage.label(holes)
    hole_sizes = ndimage.sum(holes, hole_labels, range(1, hole_count + 1))
    pinholes = np.isin(hole_labels, [i + 1 for i, s in enumerate(hole_sizes) if s < min_area])
    core = keep | pinholes

    ring = ndimage.binary_dilation(core, structure=np.ones((3, 3)), iterations=2) & ~core & ~yellow
    out_alpha = np.zeros_like(alpha)
    out_alpha[core] = 255
    out_alpha[ring] = alpha[ring]
    out_alpha[ring & (alpha < 16)] = 0  # under 6% opacity: haze, not edge
    # A ring pixel two steps out can sit apart from its glyph; anything not joined to a core goes.
    vis_labels, _ = ndimage.label(out_alpha > 0, structure=np.ones((3, 3)))
    joined = np.unique(vis_labels[core])
    out_alpha[~np.isin(vis_labels, joined[joined > 0])] = 0

    # Colour for newly opaque pixels comes from the nearest original glyph pixel, so no dark or
    # yellow edge appears where alpha was raised.
    source_ok = solid & core
    _, (iy, ix) = ndimage.distance_transform_edt(~source_ok, return_indices=True)
    out_rgb = rgb[iy, ix]
    out_rgb[source_ok] = rgb[source_ok]

    result = np.dstack([out_rgb, out_alpha]).astype(np.uint8)
    mark = Image.fromarray(result)
    box = mark.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox()
    mark = mark.crop(box)
    px, py = round(mark.width * 0.02), round(mark.height * 0.02)  # 2% per side, well under the 4% cap
    padded = Image.new("RGBA", (mark.width + 2 * px, mark.height + 2 * py), (0, 0, 0, 0))
    padded.paste(mark, (px, py))
    return padded


def _padding(mark: Image.Image) -> dict:
    """Transparent margin on each side, as a percentage of that dimension."""
    left, top, right, bottom = mark.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox()
    return {
        "left": round(100 * left / mark.width, 2),
        "top": round(100 * top / mark.height, 2),
        "right": round(100 * (mark.width - right) / mark.width, 2),
        "bottom": round(100 * (mark.height - bottom) / mark.height, 2),
    }


def build_logos(measures: dict, composites: Path | None) -> None:
    PARTNERS_OUT.mkdir(parents=True, exist_ok=True)
    for lid, name in LOGOS.items():
        mark = rematte(ASSETS / name)
        widths = [w for w in LOGO_WIDTHS if w <= mark.width]
        measures[lid] = {"source": {"width": mark.width, "height": mark.height}, "widths": widths}
        for w in widths:
            h = round(mark.height * w / mark.width)
            out = PARTNERS_OUT / f"{lid}-{w}.webp"
            mark.resize((w, h), Image.Resampling.LANCZOS).save(out, "WEBP", quality=90, alpha_quality=100, method=6)
            write_json(
                Path(f"{out}.json"),
                {
                    "origin": f"Owner-supplied partner logo Assets/{name}, re-matted (speckled fringe removed), trimmed, and resized to {w}w WebP.",
                    "consent": CONSENT,
                    "createdAt": SUPPLIED_ON,
                    "source": {"file": name, "width": 2172, "height": 724},
                    "width": w,
                    "height": h,
                },
            )
        if composites:
            composites.mkdir(parents=True, exist_ok=True)
            # The whole mark at 1x, plus its middle band at 4x, where the fringe was worst.
            for ground_name, ground in (("dark", (3, 5, 7)), ("paper", (241, 243, 245))):
                base = Image.new("RGB", mark.size, ground)
                base.paste(mark, (0, 0), mark)
                base.save(composites / f"{lid}-{ground_name}-1x.png")
                band = base.crop((0, base.height * 3 // 10, base.width // 2, base.height * 6 // 10))
                band.resize((band.width * 4, band.height * 4), Image.Resampling.NEAREST).save(
                    composites / f"{lid}-{ground_name}-4x-band.png"
                )
            # No stray fleck may survive: every visible component must be a real glyph part.
            visible = np.asarray(mark.getchannel("A")) > 8
            vl, vc = ndimage.label(visible, structure=np.ones((3, 3)))
            vs = ndimage.sum(visible, vl, range(1, vc + 1))
            flecks = int(sum(1 for s in vs if s < visible.size * 0.0004))
            pads = _padding(mark)
            print(f"{lid:10} components {vc}, flecks {flecks}, padding % {pads}")
        print(f"{lid:10} trimmed to {mark.width}x{mark.height} -> {widths}")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--only", choices=["photos", "logos", "closeups"])
    parser.add_argument("--composites", type=Path, help="write 4x logo composites on both grounds here")
    args = parser.parse_args()

    measures = json.loads(MEASURES.read_text(encoding="utf-8")) if MEASURES.exists() else {}
    if args.only != "logos":
        check_sources(measures)
    if args.only in (None, "photos"):
        build_photos(measures)
        build_views(measures)
    if args.only in (None, "closeups"):
        build_closeups()
    if args.only in (None, "logos"):
        build_logos(measures, args.composites)
    MEASURES.write_text(json.dumps(dict(sorted(measures.items())), indent=2) + "\n", encoding="utf-8")
    print(f"wrote {MEASURES.relative_to(WEB)}")


if __name__ == "__main__":
    main()
