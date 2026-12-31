"""Isolate the game's real hull constructors in a lazily fetched ES module.

The component has no connection to the save manager or any gameplay loop.
Read the originals in the release tree so a ship change cannot silently diverge.
"""
import hashlib
import json
import re
import subprocess
from pathlib import Path

def package(root, asset):
    game = root/'water-world'
    # Read only the display data. The formula can run immediately even
    # when loading the viewer is slow or a device has no graphics context.
    quote = json.loads(subprocess.check_output([
        'node','-e', '''const {hulls,parts}=require('./refit.js');
        const price=require('./raid.js').ships[0].price;
        console.log(JSON.stringify({hulls,parts,price}));'''
    ],cwd=game))
    vista = game/'vista'
    parts = json.loads((vista/'parts.js').read_text().split('Parts5=')[1].rstrip(';\n'))
    bits = json.dumps({k:parts[k] for k in ('can','box')},separators=(',',':'))
    random_source=re.search(r'  function random\(seed\) \{.*?\n  \}', (game/'raid.js').read_text(),re.S)
    if not random_source:
        raise ValueError('The ship label grain generator is missing')
    three=hashlib.sha256((vista/'three.js').read_bytes()).hexdigest()[:12]
    engine=(Path(__file__).parent/'fleet.js').read_text()
    # All of the JS below runs within the module. The general game entry point
    # is deliberately never executed on a portfolio page.
    source='\n'.join((
        'const gameURL=new URL("../water-world/",import.meta.url);',
        'const mediaURL=key=>new URL(key,gameURL).href;',
        f'const threeURL=mediaURL("vista/three.js?v={three}");',
        (Path(__file__).parent/'fleet-turn.mjs').read_text(),
        'export async function mount(root,Refit,fits){',
        engine.split('/* MODELS */')[0],
        'const Raid={random:'+random_source[0]+'};',
        'const Parts5='+bits+';',
        *((vista/name).read_text() for name in ('yard.js','finish.js','boatyard.js','ship.js')),
        engine.split('/* MODELS */')[1],
        '}'
    ))
    path=asset(source,'fleet','js')
    for old in (root/'assets').glob('fleet.*.js'):
        if old.name!=Path(path).name:
            old.unlink()
    return path,quote
