"""The low-data edition reuses the public portfolio's actual case and work data."""
from html import escape as e

from case_studies import CASES, PATHS
from home import NAME, SCHOOL, COHORT, POSITION, CAREER
from work_story import WORKS


READING_STYLE = '''<style>
:root{color-scheme:light dark;background:#f6f9fe;color:#12263e}
*{box-sizing:border-box}
body{max-width:46rem;margin:auto;padding:1rem clamp(1rem,4vw,2rem) 3rem;font:1rem/1.65 system-ui,sans-serif}
h1,h2,h3{line-height:1.25;overflow-wrap:anywhere}h1{font-size:clamp(2.2rem,7vw,3.5rem);margin:.2em 0}
h2{font-size:1.45rem;margin:2.1rem 0 .75rem}h3{font-size:1.1rem;margin:1.2rem 0 .45rem}
p{margin:.45rem 0 .65rem}a{color:#07538c;text-underline-offset:.19em;overflow-wrap:anywhere}
a:focus-visible,summary:focus-visible{outline:2px solid currentColor;outline-offset:3px}
.links{display:flex;flex-wrap:wrap;gap:0 1.25rem;align-items:stretch}
.links a,summary{display:inline-flex;align-items:center;min-height:44px}
summary{display:list-item;padding:.5rem 0;cursor:pointer;color:#07538c}
article,details,footer{border-top:1px solid #a8b8ca}footer{margin-top:2rem}
@media(prefers-color-scheme:dark){:root{background:#0c1624;color:#e5eefb}a,summary{color:#a3d3ff}article,details,footer{border-color:#52657b}}
@media print{:root{background:white;color:black}a,summary{color:black}}
</style>'''

def link(path, label):
    return f'<a href="../{e(path, quote=True)}">{e(label)}</a>'


def render_reading(root, resume, still, poster):
    previews = {
        'product': ('assets/garden-current-home.webp', '查看游戏截图'),
        'field': (poster, '查看海报预览'),
        'ice': (still, '查看场景静帧'),
    }
    works = ''
    for key in ('product', 'field', 'ice'):
        work = WORKS[key]
        detail = '查看完整案例' if key != 'ice' else '进入实时场景'
        proof = link(work['proof'], work['proof_label']) if key != 'ice' else ''
        works += (f'<article><h3>{e(work["title"])}</h3><p>{e(work["summary"])}</p>'
                  f'<p>{e(work["role"])}</p><div class="links">{link(*previews[key])}'
                  f'{link(work["detail"], detail)}{proof}</div></article>')

    cases = {case['id']: case for case in CASES}
    evidence = {
        'digital-work': previews['product'],
        'field': previews['field'],
        'livestream': ('honor/live-honor-2026.jpeg', '查看荣誉凭证原图'),
    }
    paths = ''
    for _, direction, _, entries in PATHS:
        paths += f'<section><h3>{e(direction)}</h3>'
        for anchor, name, subtitle in entries:
            case = cases[anchor]
            actions = ''.join(f'<li>{e(action)}</li>' for _, action in case['actions'])
            proof = link(*evidence[anchor]) if anchor in evidence else ''
            paths += (f'<details><summary>{e(name)}</summary><p>{e(subtitle)}</p>'
                      f'<p>{e(case["role"])}</p><ul>{actions}</ul><p>{e(case["result"])}</p>'
                      f'<div class="links">{proof}{link("experience/index.html#" + anchor, "查看完整经历")}</div>'
                      '</details>')
        paths += '</section>'

    page = f'''<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,follow">
<title>{e(NAME)} · 文字版作品集</title>
<link rel="icon" href="data:,">
{READING_STYLE}
</head>
<body>
<header><nav class="links" aria-label="版本切换"><a href="../">返回完整版</a><a href="../en/" lang="en" hreflang="en">English</a></nav></header>
<main id="main">
<p>{e(COHORT)} · {e(SCHOOL)}</p>
<h1>{e(NAME)}</h1>
<p>{e(POSITION)}{e(CAREER)}</p>
<p>这是文字版。图片、视频和游戏只在点开后加载。</p>
<nav class="links" aria-label="本页目录">
<a href="#works">代表作品</a><a href="#experience">实践经历</a><a href="#contact">联系与简历</a>
</nav>
<section aria-labelledby="works"><h2 id="works">代表作品</h2>{works}</section>
<section aria-labelledby="experience"><h2 id="experience">实践经历</h2>{paths}</section>
<section aria-labelledby="contact"><h2 id="contact">联系与简历</h2>
<div class="links"><a href="../{e(resume, quote=True)}" download="马嘉程_个人简历.pdf">下载简历（PDF）</a>
<a href="mailto:19870043434@163.com">发邮件联系</a></div></section>
</main>
<footer><nav class="links" aria-label="页尾导航"><a href="#main">回到开头</a></nav></footer>
</body>
</html>'''
    target = root / 'text' / 'index.html'
    target.parent.mkdir(exist_ok=True)
    target.write_text(page, encoding='utf-8')
