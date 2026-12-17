#!/usr/bin/env python3
"""Build the website from source and the assets that cannot be rebuilt locally."""
from pathlib import Path
import hashlib
import json
import os
import re
import shutil
import subprocess
import tempfile
import zipfile

REPO=Path(__file__).resolve().parent.parent
SOURCE=REPO/'portfolio-source'
SITE=SOURCE/'site'
REVISION='aurora-10.0'
STATIC_INPUTS = {'assets/portrait-white-960.b8bfe698eef3.webp',
                 'honor/live-honor-2026.jpeg', 'poster/poster.png'}

def run(*args):
    subprocess.run(args,cwd=REPO,check=True)


def archive_inputs(names):
    inputs = STATIC_INPUTS | {name for name in names if name.startswith('game/') and not name.endswith('/')}
    return inputs


def fingerprint_portfolio_artwork(root):
    """Give mutable game previews immutable URLs on every portfolio page."""
    replacements = {}
    current = set()
    for source in sorted((root/'assets').glob('garden-current-*.webp')):
        # Overrides carry the canonical unversioned inputs. Inherited hashes are
        # removed only after all generated page references have been updated.
        if re.search(r'\.[a-f0-9]{12}\.webp$', source.name):
            continue
        name = source.stem + '.' + hashlib.sha256(source.read_bytes()).hexdigest()[:12] + '.webp'
        target = source.with_name(name)
        target.write_bytes(source.read_bytes())
        replacements[source.name] = name
        current.add(name)
    if not replacements:
        return
    for page in root.rglob('*.html'):
        content = page.read_text()
        for previous, name in replacements.items():
            stem = re.escape(previous.removesuffix('.webp'))
            content = re.sub(stem + r'(?:\.[a-f0-9]{12})?\.webp', name, content)
        page.write_text(content)
    for old in (root/'assets').glob('garden-current-*.webp'):
        if old.name not in current:
            old.unlink()

def prepare(preserve_game=False):
    if SITE.exists(): shutil.rmtree(SITE)
    SITE.mkdir(parents=True)
    with zipfile.ZipFile(REPO/'deploy.zip') as archive:
        names = archive.namelist()
        inputs = archive_inputs(names)
        if len(set(names)) != len(names) or not inputs.issubset(names):
            raise RuntimeError('Duplicate or missing build input in deploy.zip')
        for name in inputs:
            if not (SITE/name).resolve().is_relative_to(SITE):
                raise RuntimeError('Unsafe archive entry: ' + name)
        frozen_game = {name: archive.read(name) for name in inputs if name.startswith('game/')} if preserve_game else None
        if preserve_game and not frozen_game:
            raise RuntimeError('Portfolio-only release requires the published game snapshot')
        archive.extractall(SITE, sorted(inputs))
    (SITE/'.nojekyll').touch()
    artwork=SOURCE/'assets-overrides'
    if artwork.exists(): shutil.copytree(artwork,SITE/'assets',dirs_exist_ok=True)
    overrides=SOURCE/'game-overrides'
    if overrides.exists(): shutil.copytree(overrides,SITE/'game',dirs_exist_ok=True)
    import sys
    sys.path.insert(0, str(SOURCE/'optics'))
    from render_field import build as build_optical_field
    build_optical_field(SITE)
    from game_release import fingerprint
    fingerprint(SITE/'game')
    from clean_release import clean
    clean(SITE)
    # Publish only the new game's runtime, independently of the archived tower defense game.
    harbor = REPO / 'water-world'
    output = SITE / 'water-world'
    shutil.copytree(harbor/'assets', output/'assets')
    # Content hashes keep the HTML, scripts and font in sync across cached releases.
    def versioned(name):
        return name + '?v=' + hashlib.sha256((output/name).read_bytes()).hexdigest()[:12]
    pages = {
        'index.html': ('deep.css', 'logbook.js', 'abyss.js', 'vault.js', 'seascape.js', 'expedition.js'),
        'brief.html': ('logbook.js', 'abyss.js'),
        'legacy.html': ('style.css', 'model.js', 'tactics.js', 'bay.js', 'motion.js', 'arcade.js',
                        'passage.js', 'oceanview.js', 'game.js', 'explore.js'),
    }
    for entry, files in pages.items():
        page = (harbor/entry).read_text(encoding='utf-8')
        for name in files:
            if name.endswith('.js'):
                shutil.copy2(harbor/name, output/name)
            else:
                css = (harbor/name).read_text(encoding='utf-8')
                css = re.sub(r'url\((assets/[\w.-]+)\)', lambda m: 'url(' + versioned(m[1]) + ')', css)
                (output/name).write_text(css, encoding='utf-8')
            page = page.replace('"' + name + '"', '"' + versioned(name) + '"')
        (output/entry).write_text(page, encoding='utf-8')
    run('node', '--test', *[str(p.relative_to(REPO)) for p in sorted(harbor.glob('*.test.cjs'))])
    with tempfile.TemporaryDirectory() as temp:
        offline = Path(temp) / 'WaterWorld.html'
        run('node', str(harbor/'package-game.cjs'), str(offline))
        with zipfile.ZipFile(output/'WaterWorld.zip', 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as bundle:
            bundle.writestr(zipfile.ZipInfo(offline.name, date_time=(2026, 1, 1, 0, 0, 0)),
                            offline.read_bytes(), compress_type=zipfile.ZIP_DEFLATED)
    run('python3','portfolio-source/build_site.py')
    fingerprint_portfolio_artwork(SITE)
    # Only the build consumes this manifest. The runtime uses fingerprinted URLs.
    (SITE/'assets/optical-field.json').unlink()
    # A portfolio-only release keeps the published game and its offline cache exact.
    # Build tools may normalize aliases, so restore the input snapshot at the boundary.
    if frozen_game is not None:
        shutil.rmtree(SITE/'game')
        for name, payload in frozen_game.items():
            target = SITE/name
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(payload)
    digest=hashlib.sha256((REPO/'resume.pdf').read_bytes()).hexdigest()
    release={'commit':os.environ.get('GITHUB_SHA','local-review'),'siteRevision':REVISION,
             'resume':{'file':'resume-'+digest[:12]+'.pdf','sha256':digest},'visitorAnalytics':{'enabled':False}}
    (SITE/'release.json').write_text(json.dumps(release,ensure_ascii=False))
    run('python3','portfolio-source/audit_release.py',str(SITE))
    temporary=REPO/'deploy.next.zip'
    with zipfile.ZipFile(temporary,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as archive:
        game_files = (path.relative_to(SITE).as_posix() for path in (SITE/'game').rglob('*') if path.is_file())
        for name in sorted(archive_inputs(game_files)):
            item=zipfile.ZipInfo(name,date_time=(2026,1,1,0,0,0))
            item.compress_type=zipfile.ZIP_DEFLATED
            item.external_attr=0o100644 << 16
            archive.writestr(item,(SITE/name).read_bytes())
    temporary.replace(REPO/'deploy.zip')
    published=REPO/'_site'
    if published.exists(): shutil.rmtree(published)
    shutil.copytree(SITE,published)
    pdf=REPO/'resume.pdf'
    name='resume-'+hashlib.sha256(pdf.read_bytes()).hexdigest()[:12]+'.pdf'
    shutil.copy2(pdf,published/'resume.pdf')
    shutil.copy2(pdf,published/name)
    pattern=r'''(href=["'])([^"']*?)resume\.pdf(?:\?[^"']*)?(["'])'''
    for page in published.rglob('*.html'):
        text=page.read_text(encoding='utf-8')
        page.write_text(re.sub(pattern,lambda m:m[1]+m[2]+name+m[3],text),encoding='utf-8')
    if frozen_game is not None:
        # Assert the final upload tree too; no incidental aliases may reach Pages.
        for path in (published/'game').rglob('*'):
            if path.is_file() and path.relative_to(published).as_posix() not in frozen_game:
                path.unlink()
        for name, payload in frozen_game.items():
            (published/name).write_bytes(payload)
        current = {path.relative_to(published).as_posix(): path.read_bytes()
                   for path in (published/'game').rglob('*') if path.is_file()}
        if current != frozen_game:
            raise RuntimeError('Published game changed during a portfolio-only release')
    run('python3','validate_site.py',str(published),'--published','--pdf','resume.pdf')

if __name__=='__main__':
    import argparse
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--preserve-game', action='store_true',
                        help='Publish portfolio changes while retaining every current game file byte-for-byte')
    args = parser.parse_args()
    prepare(preserve_game=args.preserve_game)
