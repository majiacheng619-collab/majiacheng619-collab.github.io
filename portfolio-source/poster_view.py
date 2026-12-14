"""Readable poster evidence without loading the original portfolio shell."""
from html import escape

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


def render_poster_view(root, preview, size):
    width, height = size
    target = root / 'poster' / 'view.html'
    target.write_text(f'''<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,follow">
<meta name="description" content="我在面包挑战现场使用的活动海报。">
<title>面包挑战 · 现场海报</title>
<link rel="icon" href="data:,">
{READING_STYLE}
<style>
figure{{margin:1rem 0}}figure img{{display:block;width:100%;max-width:32rem;height:auto}}
</style>
</head>
<body>
<header><nav class="links" aria-label="作品导航"><a href="../projects/index.html#field-work">返回面包挑战作品卡</a></nav></header>
<main id="main">
<h1>面包挑战 · 现场海报</h1>
<p>我用这张海报向现场参与者说明收费、规则和奖励。</p>
<div class="links"><a href="poster.png">打开海报原件（PNG）</a><a href="index.html#thinking">查看活动筹备与执行</a></div>
<figure><img src="../{escape(preview, quote=True)}" width="{width}" height="{height}" alt="面包挑战现场海报，列出了参与价格、挑战规则和分档奖励。"></figure>
</main>
</body>
</html>''', encoding='utf-8')
