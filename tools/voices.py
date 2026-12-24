"""Makes the missing voice files with Piper: python3 tools/voices.py <folder with the models> [--redo-joe]

Reads docs/audio-todo.md: every row with the status "ในโค้ด" is one sentence and one voice (joe or ljspeech). Each becomes an
mp3 like the existing ones (22,050 Hz, mono, 56 kb/s, named by the start of its sha256) and a line in web/js/58-voices.js.
The voice "ljspeech + joe" makes two files: the woman's has the sentence as its key, the man's "joe:" + the sentence (play() in 05-core.js).
--redo-joe also makes the old lines of the male voice again (docs/voices-joe.txt), see licenses/README.md.
Run by .github/workflows/voices.yml, by hand only. Needs piper-tts (checked with 1.9.2, the models need 1.5 or newer) and ffmpeg."""
from pathlib import Path
import hashlib, json, re, subprocess, sys, tempfile

root = Path(__file__).resolve().parent.parent
table = root / 'web/js/58-voices.js'
settings = {'joe': ['--noise-scale', '0.5', '--noise-w-scale', '0.333'], 'ljspeech': []}


def wanted(text, states=('ในโค้ด',)):
    rows = [[c.strip() for c in line.strip().strip('|').split('|')] for line in text.splitlines() if line.startswith('| ')]
    rows = [r for r in rows if len(r) == 4 and r[3] in states]
    rows = [[t, v] for r in rows for t, v in ([(r[0], 'ljspeech'), ('joe:' + r[0], 'joe')] if r[1] == 'ljspeech + joe' else [(r[0], r[1])])]
    bad = [r for r in rows if r[1] not in settings]
    if bad:
        raise SystemExit('unknown voice: ' + str(bad))
    return [(r[0], r[1]) for r in rows]


def check_card(folder, voice):
    """The old joe model descended from a voice that may not be used commercially, under the same file name."""
    card = (Path(folder) / f'{voice}.MODEL_CARD').read_text(encoding='utf8')
    if 'lessac' in card.lower() or voice == 'joe' and 'rdh base model' not in card:
        raise SystemExit(f'{voice}: this model card is not the version checked in licenses/')


def say(folder, voice, text, wav):
    subprocess.run(['piper', '-m', str(Path(folder) / f'en_US-{voice}-medium.onnx'), '-f', str(wav), *settings[voice], '--', text], check=True)


def make(folder, items, speaker=say):
    done = {}
    with tempfile.TemporaryDirectory() as tmp:
        for text, voice in items:
            wav, mp3 = Path(tmp) / 'a.wav', Path(tmp) / 'a.mp3'
            speaker(folder, voice, re.sub(r'^joe:|\s*— \w+$', '', text), wav)      # a letter's signature is not read aloud
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(wav), '-ar', '22050', '-ac', '1', '-b:a', '56k', str(mp3)], check=True)
            data = mp3.read_bytes()
            name = hashlib.sha256(data).hexdigest()[:16]
            (root / f'web/assets/mp3/{name}.mp3').write_bytes(data)
            done[text] = f'@@assets/mp3/{name}.mp3@@'
    return done


def write(done):
    """A line that already has a sound is changed where it stands and its old file goes; new lines go in the table."""
    new = dict(done)
    for part in (root / 'web/js').glob('*.js'):
        if part == table:
            continue
        code = part.read_text(encoding='utf8')
        for text in list(new):
            for quoted in {json.dumps(text), json.dumps(text, ensure_ascii=False)}:      # the tables use both \\u2019 and ’
                old = re.search(re.escape(quoted) + r': ?"@@assets/mp3/\w+\.mp3@@"', code)
                if old:
                    code = code.replace(old[0], quoted + ': "' + new.pop(text) + '"')
                    part.write_text(code, encoding='utf8')
                    break
    if new:
        old = dict(re.findall(r'^(".*"): "(@@assets/mp3/\w+\.mp3@@)"', table.read_text(encoding='utf8'), re.M)) if table.exists() else {}
        new = {**{json.loads(k): v for k, v in old.items()}, **new}          # the lines made earlier stay
        table.write_text('// Written by tools/voices.py. Do not edit by hand.\nObject.assign(voice,' + json.dumps(new, ensure_ascii=False, indent=0) + ')\n', encoding='utf8')
    code = ''.join(f.read_text(encoding='utf8') for f in (root / 'web/js').glob('*.js'))
    for f in (root / 'web/assets/mp3').glob('*.mp3'):
        if f.stem not in code:
            f.unlink()


def main(args):
    folder = args[0]
    items = wanted((root / 'docs/audio-todo.md').read_text(encoding='utf8'))
    if '--redo-joe' in args:
        items += [(t, 'joe') for t in (root / 'docs/voices-joe.txt').read_text(encoding='utf8').splitlines() if t]
    if not items:
        raise SystemExit('nothing to do: no row has the status ในโค้ด')
    for voice in {v for _, v in items}:
        check_card(folder, voice)
    write(make(folder, items))
    print(len(items), 'voice files')


if __name__ == '__main__':
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    main(sys.argv[1:])
