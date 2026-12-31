"""One compact local search surface, shared by portfolio pages."""


def companion():
    return '''<aside class="sprite" data-sprite data-sprite-state="welcome" data-sprite-view="answer" aria-label="站内搜索">
<section class="sprite-panel" id="sprite-panel" role="region" aria-labelledby="sprite-title" hidden inert>
<div class="sprite-top"><h2 id="sprite-title" class="sr-only">站内搜索</h2><button type="button" class="sprite-close" title="返回原页面">完成</button></div>
<form class="sprite-form" role="search" aria-label="搜索站内内容"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg><input type="search" name="query" aria-label="搜索经历、作品和联系方式" placeholder="搜索" maxlength="140" autocomplete="off" enterkeyhint="search"/><button type="button" data-sprite-clear-input class="sprite-clear-input" aria-label="清除搜索" hidden>清除</button><button type="submit" aria-label="搜索" disabled>搜索</button></form>
<span class="sprite-status sr-only" data-sprite-status role="status" aria-live="polite"></span>
<div class="sprite-scroll" role="region" aria-label="搜索结果" tabindex="0"><div class="sprite-quick"><h3>快速链接</h3>
<a href="experience/index.html#ecommerce">电商知识付费</a>
<a href="experience/index.html#livestream">直播运营</a>
<a href="projects/mad-water/index.html">狂疯水世界</a>
<a href="projects/sprout-patrol/index.html">萌芽保卫队</a>
<a href="experience/index.html#education">教育经历</a>
<a href="contact/index.html">联系与简历</a></div>
<div class="sprite-results"></div></div>
</section></aside>'''
