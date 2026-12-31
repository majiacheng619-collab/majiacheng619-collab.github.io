#!/usr/bin/env python3
"""我在发布前核对当前源码、正式简历、文档与归档清理状态。"""
from pathlib import Path
import hashlib
import json
import re
import os
import subprocess
import zipfile

from prepare_release import archive_inputs

ROOT=Path(__file__).resolve().parent.parent
OBSOLETE_SOURCE=('water-world/compat','visitor-service','portfolio-source/analytics','portfolio-source/analytics-config.json','portfolio-source/editorial.py','portfolio-source/detail.css','portfolio-source/game-runtime/garden-legacy6.js','portfolio-source/content.py','visitor-service/setup.py','visitor-service/activate.py','visitor-service/wrangler.jsonc','portfolio-source/sprite-actions.js','portfolio-source/sprite-local-ai.js','portfolio-source/sprite-ai-worker.js','portfolio-source/game-overrides/replay-view.js','portfolio-source/game-runtime/garden-cloud.js')
OBSOLETE_ARCHIVE=('assets/fonts/OFL.txt', '.gitignore','assets/favicon.99c44e666ff1.svg','assets/apple-touch-icon.e2c55cba898e.png','assets/game-cover.jpg','assets/portrait-white-480.d1f641e10fd2.webp')
# 我逐次发现全部自撰文档，避免新增说明漏过固定名单。
DOCS=tuple(sorted(p.relative_to(ROOT).as_posix() for p in ROOT.rglob('*.md')
                  if '.git' not in p.relative_to(ROOT).parts and not any(x in p.relative_to(ROOT).parts for x in ('site','_site','node_modules')))) + ('portfolio-source/game-overrides/LICENSE.txt',)


def document_errors(name, text):
    errors=[]
    # Check the actual prose rather than file paths, language menus or badges.
    prose = re.sub(r'<[^>]+>|\]\([^)]+\)', '', text)
    voice = r'\bI\b' if name.endswith('.en.md') else '私' if name.endswith('.ja.md') else '我'
    if not re.search(voice, prose): errors.append('Missing first-person documentation: '+name)
    if re.search(r'该用户|为用户撰写|你可以|请你|your website|the user',text,re.I):
        errors.append('Review document viewpoint: '+name)
    return errors



def source_files(root):
    """Audit an extracted source ZIP without inheriting a parent's Git repository."""
    if (root/'.git').exists():
        names=subprocess.check_output(['git','ls-files','-z','--cached','--others','--exclude-standard'],
                                      cwd=root,text=True).split('\0')
        return {root/name for name in names if name and (root/name).is_file()}
    files=set()
    for directory,folders,names in os.walk(root):
        here=Path(directory)
        folders[:]=[d for d in folders if d not in {'.git','__pycache__','node_modules','_site'}
                    and here/d!=root/'portfolio-source/site']
        files.update(here/f for f in names if not f.endswith('.pyc') and f!='deploy.next.zip')
    return files


def audit():
    errors=[]
    files=sorted(source_files(ROOT))
    for relative in OBSOLETE_SOURCE:
        if (ROOT/relative).exists(): errors.append('Obsolete source remains: '+relative)
    pdfs=[p.relative_to(ROOT).as_posix() for p in files if p.suffix.lower()=='.pdf']
    if pdfs!=['resume.pdf']: errors.append('Expected only the current resume.pdf: '+repr(pdfs))
    for file in files:
        relative=file.relative_to(ROOT).as_posix()
        if file.stat().st_size==0: errors.append('Empty tracked file: '+relative)
        if re.search(r'(?:^|[._-])(?:backup|obsolete|old|bak)(?:[._-]|$)',file.name,re.I):
            errors.append('Review obsolete-looking filename: '+relative)
        if file.suffix in ('.py','.js','.mjs','.cjs','.md','.json','.yml','.yaml','.html','.txt'):
            text=file.read_text()
            # I report only paths, never matched secret values.
            if re.search(r'(?:ghp_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,}|cfat_[A-Za-z0-9_-]{25,})',text):
                errors.append('Possible embedded access token: '+relative)
    for relative in DOCS:
        text=(ROOT/relative).read_text()
        errors.extend(document_errors(relative,text))
    from introductions import PROFILES, readme
    for profile in PROFILES:
        document = ROOT / profile.filename
        if not document.is_file() or document.read_text() != readme(profile):
            errors.append('Regenerate the matching profile with introductions.py: '+profile.filename)
    with zipfile.ZipFile(ROOT/'deploy.zip') as archive:
        entries=archive.infolist();paths=archive.namelist()
        expected=archive_inputs(paths)
        if set(paths)!=expected or len(paths)!=len(expected):
            errors.append('Unexpected or missing archive inputs: '+repr(sorted(set(paths)^expected)))
        for entry in entries:
            if entry.is_dir(): errors.append('Directory entry in publication archive: '+entry.filename)
            if entry.file_size==0: errors.append('Empty publication file: '+entry.filename)
        if any(re.search(r'(?:^|/)garden-cloud(?:\.[a-f0-9]{12})?\.js$',name) for name in paths):
            errors.append('Disabled cloud runtime remains in archive')
        if any(re.search(r'(?:^|/)replay-view(?:\.[a-f0-9]{12})?\.js$',name) for name in paths):
            errors.append('Retired duplicate replay code remains in archive')
        for name in paths:
            if re.search(r'(?:^|/)garden-legacy[^/]*\.js$', name):
                errors.append('Historical game runtime remains: '+name)
            if name.startswith('assets/vendor/diyoriko-portfolio/'):
                errors.append('Retired template metadata remains: '+name)
            if re.search(r'(?:^|/)ambient\.[^/]+\.mp3$', name):
                errors.append('Unused ambient track remains: '+name)
        retired = re.compile(r'^(?:visitors|privacy)/|(?:^|/)(?:visitor-(?:tracker|privacy|config)|visitors\.|analytics-config)')
        for name in paths:
            if name.startswith('assets/companion-worker.'):
                errors.append('Retired model worker remains in archive: '+name)
            if not name.startswith('game/') and name.endswith(('.html','.js')) and re.search(r'webllm|huggingface|data-ai-load|sprite-local-ai', archive.read(name).decode(), re.I):
                errors.append('Retired AI runtime remains in archive: '+name)
            if retired.search(name): errors.append('Retired visitor module remains in archive: '+name)
            if re.search(r'(?:^|/)search-index(?:\.[a-f0-9]+)?\.json$', name):
                errors.append('Retired website search index remains in archive: '+name)
            if not name.startswith('game/') and name.endswith(('.html', '.js', '.json')) and re.search(r'data-search-open|id=[\"\']search-dialog|data-search-index', archive.read(name).decode()):
                errors.append('Retired website search reference in archive: '+name)
            if name.endswith(('.html', '.js', '.json')) and re.search(r'visitor-tracker|visitor-config|mjc-visitor-records-619\.pages\.dev|data-privacy-toggle', archive.read(name).decode()):
                errors.append('Retired analytics reference in archive: '+name)
        for name in paths:
            if name.endswith('.md') or name=='game/LICENSE.txt':
                errors.extend(document_errors(name,archive.read(name).decode()))
        for name in OBSOLETE_ARCHIVE:
            if name in paths: errors.append('Obsolete archived asset: '+name)
        if any(Path(name).suffix.lower()=='.pdf' for name in paths): errors.append('Resume must come from the single root source')
        if archive.read('game/LICENSE.txt')!=(ROOT/'portfolio-source/game-overrides/LICENSE.txt').read_bytes():
            errors.append('My game permission notice differs from its source')
    report={'ok':not errors,'sourceFiles':len(files),'authoredDocuments':len(DOCS),'currentResumeSHA256':hashlib.sha256((ROOT/'resume.pdf').read_bytes()).hexdigest(),'archiveFiles':len(entries),'archiveDirectoryEntries':sum(entry.is_dir() for entry in entries),'errors':errors}
    print(json.dumps(report,ensure_ascii=False,indent=2))
    return not errors

if __name__=='__main__':
    raise SystemExit(0 if audit() else 1)
