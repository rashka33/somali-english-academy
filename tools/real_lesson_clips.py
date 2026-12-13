"""Clip list and recording for the real lessons (Build 2 Item 2).

    python3 tools/real_lesson_clips.py --dry-run   # write reports/item2/clip-manifest-101-110.json only
    python3 tools/real_lesson_clips.py --build     # also synthesize, bundle and register the missing clips

--build uses the phase1_clips.py pipeline (Edge TTS en-US-AriaNeural / so-SO-UbaxNeural, mp3 22.05 kHz
mono 48 kb/s, 0.4 s gaps) and registers each clip in audio/index.json as [bundle, start, length]. Bundles
are written to r2-staging/item2/ and registered at their R2 address (as Fix 1 did); uploading them is a
separate step. An English line whose text is also a Somali key goes in clips_en, the English-voice override.
"""
import argparse
import asyncio
import json
from pathlib import Path
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
R2_BASE = "https://audio.somalienglishacademy.com/item2/"
STAGING = ROOT / "r2-staging/item2"
NODE = """
const vm = require('node:vm'), fs = require('node:fs');
const context = {};
vm.runInNewContext(fs.readFileSync('app/lessons-real.js','utf8'), context);
process.stdout.write(JSON.stringify(context.REAL_LESSONS));
"""


def norm(text):
    return " ".join(text.lower().split())


def lines(lesson, lang):
    suffix = lang.title()
    for word in lesson["vocab"]:
        yield "word", word[lang]
        yield "example", word["ex" + suffix]
    for _, en, so in lesson["dialogue"]:
        yield "dialogue", en if lang == "en" else so
    yield "reading", lesson["reading"][lang]
    for key in ("example", "example2"):
        yield "grammar", lesson["grammar"][key + ("So" if lang == "so" else "")]
    if lang == "en":
        # The sentence builder (grammar step, lessons up to 250) plays the first example up to its first full stop.
        yield "builder", lesson["grammar"]["example"].split(".")[0]
    if lang == "so":
        yield "goal", lesson["objSo"]
        yield "explanation", lesson["grammar"]["explainSo"]


def main():
    parser = argparse.ArgumentParser(allow_abbrev=False)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--dry-run", action="store_true")
    mode.add_argument("--build", action="store_true")
    args = parser.parse_args()
    lessons = json.loads(subprocess.check_output(["node", "-e", NODE], cwd=ROOT))
    clips = json.loads((ROOT / "audio/index.json").read_text())["clips"]
    have = {norm(text) for text in clips}
    # Keep the two voices separate even when the spelling matches (wayso).
    entries = {}
    for n in range(101, 111):
        for lang in ("en", "so"):
            for kind, text in lines(lessons[str(n)], lang):
                key = (lang, norm(text))
                entry = entries.setdefault(key, dict(lang=lang, text=text, kind=kind,
                                                      registered=key[1] in have, lessons=[]))
                if n not in entry["lessons"]:
                    entry["lessons"].append(n)
    rows = list(entries.values())
    totals = {}
    for lang in ("en", "so", "all"):
        group = [r for r in rows if lang == "all" or r["lang"] == lang]
        new = [r for r in group if not r["registered"]]
        words = sum(r["kind"] == "word" for r in new)
        totals[lang] = dict(lines=len(group), registered=len(group)-len(new),
                            missing=len(new), newWords=words, newTexts=len(new)-words)
    path = ROOT / "reports/item2/clip-manifest-101-110.json"
    path.parent.mkdir(parents=True, exist_ok=True)
    report = dict(soStatus=lessons["101"]["soStatus"], totals=totals, lines=rows)
    path.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf8")
    print(json.dumps(totals))
    if args.build:
        build([r for r in rows if not r["registered"]])


def build(todo):
    sys.path.insert(0, str(ROOT / "tools"))
    import phase1_clips as p1
    index_path = ROOT / "audio/index.json"
    idx = json.loads(index_path.read_text(encoding="utf8"))
    so_keys = {norm(k) for k in idx["clips"]} | {norm(r["text"]) for r in todo if r["lang"] == "so"}
    STAGING.mkdir(parents=True, exist_ok=True)
    chunks = -(-len(todo) // p1.PER_BUNDLE)
    size = -(-len(todo) // chunks)  # even bundles instead of a short last one
    with tempfile.TemporaryDirectory() as tmp:
        asyncio.run(p1.synth(todo, tmp))
        for start in range(0, len(todo), size):
            chunk = todo[start:start + size]
            b = len(idx["bundles"])
            name = "bundle-%d.mp3" % (b + 1)  # Fix 1 numbering: bundle-N sits at index N-1
            spans = p1.bundle(chunk, str(STAGING / name), tmp)
            idx["bundles"].append(R2_BASE + name)
            for it, (s, d) in zip(chunk, spans):
                table = "clips_en" if it["lang"] == "en" and norm(it["text"]) in so_keys else "clips"
                idx[table][it["text"]] = [b, s, d]
            print("wrote", name, len(chunk), "clips", flush=True)
    index_path.write_text(json.dumps(idx, ensure_ascii=False, separators=(",", ":")), encoding="utf8")


if __name__ == "__main__":
    main()
