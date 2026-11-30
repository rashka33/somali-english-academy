#!/usr/bin/env python3
"""Recorded English clips for the ESL map: the 5 level names, 60 unit titles, 60 can-do lines, the map's UI text and
the example sentences each level gate's listening task plays (they had no clip above A1).

    python3 tools/esl_map_clips.py --dry-run    # list what is missing -> reports/esl-map/clip-manifest.json
    python3 tools/esl_map_clips.py              # synthesize with Edge TTS, bundle, register in audio/index.json

The lines come from app/esl-map.js itself (eslClipLines()), so a clip's key is exactly the text the map speaks.
English only: the Somali titles and can-do lines are not final (Zamzam check pending), so no Somali map clips are
made; once verified text is added to app/esl-map.js, add its clips the same way and the map plays them with no code change.
Synthesis and bundling reuse tools/phase1_clips.py (same voice, bundle format and registry shape).
"""
import argparse, asyncio, json, os, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import phase1_clips as P  # noqa: E402

# the real lessons are loaded too, so the listening sentences of each level gate are the ones the app will play
NODE = r'''
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = { window: {}, isUnlocked: () => true, renderHome: () => {}, console };
vm.createContext(ctx);
const core = fs.readFileSync(path.join(process.argv[1], 'app', 'core.js'), 'utf8');
['norm', 'shuffle'].forEach(f => { const m = core.match(new RegExp('function ' + f + '\\([^)]*\\)\\{.*?\\}(?=\\nfunction|\\n)', 's')); vm.runInContext(m[0], ctx); });
vm.runInContext(fs.readFileSync(path.join(process.argv[1], 'app', 'lessons.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(process.argv[1], 'app', 'esl-map.js'), 'utf8'), ctx);
process.stdout.write(JSON.stringify(vm.runInContext('eslClipLines()', ctx)));
'''


def lines():
    out = subprocess.check_output(['node', '-e', NODE, P.ROOT]).decode()
    seen, res = set(), []
    for x in json.loads(out):
        if x['text'].strip() and P.norm(x['text']) not in seen:
            seen.add(P.norm(x['text'])); res.append({'text': x['text'], 'lang': 'en', 'kind': x['kind']})
    return res


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--dry-run', action='store_true'); a = ap.parse_args()
    idx = json.load(open(P.INDEX, encoding='utf-8'))
    have = {P.norm(k) for k in idx['clips']}
    want = lines(); todo = [x for x in want if P.norm(x['text']) not in have]
    kinds = sorted({x['kind'] for x in want})
    summary = {'lines': len(want), 'registered': len(want) - len(todo), 'missing': len(todo),
               'by_kind': {k: sum(1 for x in want if x['kind'] == k) for k in kinds}, 'voice': P.VOICE['en']}
    os.makedirs(os.path.join(P.ROOT, 'reports', 'esl-map'), exist_ok=True)
    json.dump({'summary': summary, 'missing': todo}, open(os.path.join(P.ROOT, 'reports', 'esl-map', 'clip-manifest.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(json.dumps(summary, ensure_ascii=False))
    if a.dry_run or not todo:
        return
    with tempfile.TemporaryDirectory() as tmp:
        asyncio.run(P.synth(todo, tmp))
        for start in range(0, len(todo), P.PER_BUNDLE):
            chunk = todo[start:start + P.PER_BUNDLE]
            name = 'audio/bundle-%02d.mp3' % (len(idx['bundles']) + 1)
            spans = P.bundle(chunk, os.path.join(P.ROOT, name), tmp)
            idx['bundles'].append(name); b = len(idx['bundles']) - 1
            for it, (s, d) in zip(chunk, spans):
                idx['clips'][it['text']] = [b, s, d]
            open(P.INDEX, 'w', encoding='utf-8').write(json.dumps(idx, ensure_ascii=False))
            print('wrote', name, len(chunk), 'clips', flush=True)


if __name__ == '__main__':
    main()
