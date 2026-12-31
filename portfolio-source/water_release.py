"""Publish the verified V11 web game and the field guide, without distributable archives."""
from pathlib import Path
import hashlib
import re
import shutil
import subprocess
from urllib.parse import urljoin

from water_links import TAPTAP


# Sorted paths and SHA-256 values cover every asset from the owner's V11.
V11 = '7c0fa559b7cb4a4f77ec20b4553df98859bebc004ec2dbc5f0a316a458021dbe'


def snapshot_id(root):
    digest=hashlib.sha256()
    for path in sorted(f for f in root.rglob('*') if f.is_file()):
        digest.update(path.relative_to(root).as_posix().encode()+b'\0')
        digest.update(hashlib.sha256(path.read_bytes()).digest())
    return digest.hexdigest()


def build(harbor: Path, output: Path):
    runtime = harbor / 'game'
    if snapshot_id(runtime)!=V11:
        raise ValueError('The published build must use the verified V11 snapshot')
    runtime_tests = [harbor / 'tests' / f'{module}.test.cjs' for module in ('frontier', 'raid', 'tide')]
    tests = [*runtime_tests, *sorted(harbor.glob('sim*.js')), harbor/'path6.js']
    subprocess.run(['node', '--test', '--test-concurrency=2', *tests], check=True, cwd=harbor)
    # Only runtime files go to Pages. No dev fixtures, build tools or browser histories.
    for asset in sorted(runtime.rglob('*')):
        if asset.is_dir():
            continue
        if asset.is_symlink() or asset.suffix not in {'.js', '.css', '.html', '.woff', '.webp', '.txt'}:
            raise ValueError('Unexpected runtime file ' + asset.name)
        target = output / asset.relative_to(runtime)
        target.parent.mkdir(exist_ok=True, parents=True)
        shutil.copyfile(asset, target)
    shutil.copytree(harbor/'guide', output/'guide')
    page = (harbor/'brief.html').read_text(encoding='utf-8')
    if '{{TAPTAP}}' not in page:
        raise ValueError('Guide requires the TapTap destination')
    (output/'brief.html').write_text(page.replace('{{TAPTAP}}', TAPTAP), encoding='utf-8')

    def version(name):
        path = output / name
        if not path.resolve().is_relative_to(output.resolve()) or not path.is_file():
            raise ValueError('Missing or unsafe web resource ' + name)
        return name + '?v=' + hashlib.sha256(path.read_bytes()).hexdigest()[:12]

    # Version the external resources in dependency order. Keep links, saves and
    # the runtime folder stable, even for returning players on the old URL.
    for css in output.glob('*.css'):
        text = re.sub(r'''url\((['"]?)([\w/.-]+)\1\)''',
                      lambda m: 'url(' + version(m[2]) + ')', css.read_text(encoding='utf-8'))
        css.write_text(text, encoding='utf-8')
    for html in output.glob('*.html'):
        text = re.sub(r'''((?:src|href)=")([\w/.-]+\.(?:css|js|woff|webp|jpg))"''',
                      lambda m: m[1] + version(m[2]) + '"', html.read_text(encoding='utf-8'))
        html.write_text(text, encoding='utf-8')


def render_guide(root, render):
    # The authored links are relative to the game. Rebase exactly once before
    # passing the fragment to the shared shell, which also renders nested pages.
    source='water-world/brief.html'
    fragment=(root/source).read_text()
    fragment=re.sub(r'(href|src)="(?!#|https?:)([^"]+)"',
                    lambda m: m[1]+'="'+urljoin(source,m[2])+'"', fragment)
    style='water-world/guide/guide.css'
    version=hashlib.sha256((root/style).read_bytes()).hexdigest()[:12]
    render(source, '狂疯水世界玩法手册','从第一趟泅渡到购买船只，试装装备、查看海图和撤离路线。',
           fragment,stylesheet=style+'?v='+version)
