"""The evidence viewer shares the portfolio shell and works without scripts."""
def render_poster_view(render, preview, size):
    width,height=size
    render("poster/view.html","面包挑战 · 现场海报","我用这张海报说明现场的收费、规则和奖励。",f'''
<div class="detail-page evidence-view">
 <div class="work-return detail-shell"><a class="work-return-link" href="projects/index.html#field-work">返回面包挑战作品卡</a></div>
 <div class="page-heading detail-shell"><h1>现场海报</h1><p>我把收费、规则和奖励印在同一张 A3 纸上。路过的人一眼就能看到，吃完几片面包能拿到多少奖金。</p></div>
 <section class="poster-sheet detail-shell"><figure><img src="{preview}" width="{width}" height="{height}" alt="面包挑战现场海报，列出了参与价格、挑战规则和分档奖励。"></figure>
 <div class="actions"><a class="button primary" href="poster/poster.png">打开海报原件（PNG）</a><a class="button secondary" href="poster/index.html#thinking">查看活动筹备与执行</a></div></section>
</div>''')
