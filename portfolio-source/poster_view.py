"""Readable poster evidence without loading the original portfolio shell."""
from html import escape

from reading import READING_STYLE
from work_story import WORKS


def render_poster_view(root, preview, size):
    field = WORKS['field']
    width, height = size
    target = root / 'poster' / 'view.html'
    target.write_text(f'''<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,follow">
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
<p>{escape(field['role'])}这张海报用来在现场说明收费、挑战规则和奖励。</p>
<div class="links"><a href="poster.png">打开海报原件（PNG）</a><a href="index.html#thinking">查看活动筹备与执行</a></div>
<figure><img src="../{escape(preview, quote=True)}" width="{width}" height="{height}" alt="面包挑战现场海报，列出了参与价格、挑战规则和分档奖励。"></figure>
</main>
</body>
</html>''', encoding='utf-8')
