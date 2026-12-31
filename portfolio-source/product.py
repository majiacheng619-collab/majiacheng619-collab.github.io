"""The work family, a light product story, a dark story and a field case."""
from html import escape
import json
from site_shell import copy_link
from photo_story import url as photo_url, build_photos
from home import artwork, gallery, inline
from navigation import (CAREER, FIELD, GARDEN, GUIDE, PLAY, POSTER, TOWER, WATER,
                        WORK, TAPTAP, NEXT, link, line_icon)

def chapter(img, poster):
    entries=[]
    for name,target,src in (
         ('电商课程','course-work','assets/story-lesson.webp'),
         ('狂疯水世界','water-world','assets/story-vessel.webp'),
         ('萌芽保卫队','selected-work','assets/story-sprouts.webp'),
         ('面包挑战','field-work',poster),
         ('游戏对比','compare',None)):
        if src:
            item=img(src,'','chapternav-icon')
        else:
            item='''<svg class="chapternav-icon comparison-symbol" aria-hidden="true" viewBox="0 0 76 66" width="76" height="66" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">
<rect width="23" height="39" rx="4" x="11" y="15"/><rect width="23" height="45" rx="4" x="42" y="9"/>
<path d="M20 19h5m26-6h5M15 48h15m16 0h15"/></svg>'''
        entries.append(f'<a class="chapternav-item" href="#{target}">{item}<span>{name}</span></a>')
    return f'''<nav class="chapternav" aria-label="作品分类"><div class="chapter-inner">
<button type="button" hidden class="chapter-prev" aria-label="向前浏览分类">{NEXT}</button>
<div class="chapternav-list">{''.join(entries)}</div>
<button type="button" hidden class="chapter-next" aria-label="向后浏览分类">{NEXT}</button></div></nav>'''


def catalogue(img,poster):
    items=[]
    for anchor,name,art,copy,primary,details in (
        ('course-work','电商知识付费',artwork(img,'course-kit','蓝色电商课程套盒与操作手册的概念图',True),
         '学员盈利后，我再收学费。',('查看项目',CAREER+'#ecommerce','commerce-lead'),CAREER+'#ecommerce'),
        ('water-world','狂疯水世界',artwork(img,'vessel','橙色港务拖船破浪而出'),
         '我把容积和负重分开算。',('网页试玩',PLAY,'web-play'),WATER),
        ('selected-work','萌芽保卫队',artwork(img,'sprouts','两株不同生长阶段的种子投手'),
         '我让幼芽在 40 秒后长大。',('开始游戏',TOWER,''),GARDEN),
        ('field-work','面包挑战',artwork(img,'toast','层层叠起的面包片'),
         '我用一张海报讲清玩法。',('看现场海报',POSTER,''),FIELD),
    ):
        label,url,cls=primary
        secondary='' if anchor=='course-work' else link('进一步了解',details,'more button primary',context=name)
        style=' '.join(x for x in ('buy',cls,'outline' if secondary else '') if x)
        caption='<span class="work-caption">课程套盒概念图</span>' if anchor=='course-work' else ''
        items.append((anchor,f'''<div class="intro-header">
  <div class="intro-text"><h2 class="hero-product" id="name-{anchor}"><a href="{details}">{name}</a></h2>
  <p class="intro-copy">{copy}</p></div>
  <div class="intro-cta">{link(label,url,style,context=name)}{secondary}{copy_link(details,name)}</div>
  {caption}
 </div>
 <div class="hero-product-visual">{art}</div>'''))

    comparison=[
        ('类型','海陆搜撤','植物塔防'),
        ('第一步','游到码头，搜查工具箱','收集阳光，种下幼芽'),
        ('取舍','多装物资，还是轻装撤离？','再种一株，还是等它开花？'),
        ('进度','3 张地图，按等级解锁','4 个世界，共 20 关'),
        ('特色',inline('试试装包',GUIDE+'#loadout','sea-guide'),inline('观察生长',GARDEN+'#mechanism')),
        ('试玩',link('网页试玩',PLAY,'buy')+link('TapTap 详情',TAPTAP,'island-lead'),
         link('开始游戏',TOWER,'buy')+inline('了解玩法',GARDEN,'garden-details')),
    ]
    rows=''.join(f'<tr><th scope="row">{label}</th><td>{left}</td><td>{right}</td></tr>' for label,left,right in comparison)
    return f'''<div class="catalog"><header class="family-heading"><h1>作品</h1></header>{chapter(img,poster)}
 {gallery(items,"代表作品",family=True)}
 <section class="compare-block" id="compare" aria-labelledby="compare-title" tabindex="-1">
  <h2 id="compare-title">两款游戏，怎么玩？</h2>
  <table><thead><tr><td></td><th scope="col">狂疯水世界</th><th scope="col">萌芽保卫队</th></tr></thead>
   <tbody>{rows}</tbody></table>
 </section></div>'''

def localbar(title, entries, action, *, dark=False):
    links=''.join(link(name,url) for name,url in entries)
    label,url=action
    button='探索' if dark else line_icon('m5 9 7 7 7-7',21,1.4)
    return f'''<nav class="local-nav {'float-nav' if dark else 'light-nav'}" aria-label="{title}导览">
<div class="localnav-wrap">
 <a class="local-title" href="#overview">{title}</a>
 <button class="local-trigger" aria-label="展开章节" type="button" aria-controls="local-list" aria-expanded="false" hidden>{button}</button>
 <div class="local-list" id="local-list">{links}</div>
 {link(label,url,'buy local-buy')}
</div></nav><div class="local-curtain" hidden></div>'''

def close_product(anchor, text, href):
    return f'''<div class="product-return">
     {inline(text,href)}
     {inline('返回作品',WORK+'#'+anchor,'work-return-link')}
    </div>'''

def screen(img,src,alt, *, eager=False):
    return f'<div class="product-screen">{img(src,alt,"screen-image",eager=eager)}</div>'

def gallery_tabs(group, name, cases, extra=''):
    controls,panels=[],[]
    for i,(title,art,text) in enumerate(cases):
        controls.append(f'<button type="button" id="{group}-tab-{i}" aria-controls="{group}-scene-{i}" data-choice>{title}</button>')
        panels.append(f'''<div class="choice-pane" id="{group}-scene-{i}" data-pane>
         <div class="choice-art">{art}</div><p class="choice-copy">{text}</p></div>''')
    return f'''<div class="choice-story {extra}" data-choice-story>
<div class="choice-tabs" aria-label="{name}" role="group" hidden>{''.join(controls)}<span class="choice-line" aria-hidden="true"></span></div>
{''.join(panels)}</div>'''

def garden_case(img):
    local=localbar('萌芽保卫队',[('成长机制','#mechanism'),('花园手记','#journey'),('引导与存档','#decisions'),('玩法指南','game/guide.html')],('开始游戏',TOWER))
    choices=[
        ('萌芽',img('assets/growth-seed-sprout.7bb54a6638c4.png','种子投手刚长出一对小叶'),
         '<strong>先保住这颗芽。</strong> 我让玩家从一行防线开始，收集第一颗阳光，选一块地种下幼芽。'),
        ('成株',img('assets/growth-seed-adult.701c242fe405.png','长大的种子投手'),
         '<strong>守住 40 秒，幼芽长大。</strong> 它有了作战能力，你可以把阳光花在另一行。'),
        ('开花',img('assets/growth-seed-flower.235d85314abb.png','开花后的种子投手'),
         '<strong>再为它投入阳光。</strong> 让它开花，强化已有的防线。下一次要留多少阳光，由你决定。')]
    return f'''{local}
<div class="garden-case" id="overview">
 <section class="garden-hero">
  <div class="garden-display"><div class="garden-unit">
   {screen(img,'assets/garden-current-play.webp','萌芽保卫队实机画面，花园里摆有多行植物防线',eager=True)}
  </div></div>
  <div class="garden-marquee"><h1>萌芽保卫队</h1><h2>一颗芽，<br class="small-only">一座花园。</h2>
   <p>我设计了 4 个世界、20 道关卡。<br>第一关，只需要守住一行。</p>
   {link('开始游戏',TOWER,'buy')}</div>
 </section>
 <section class="garden-stats" aria-label="关卡设计" id="product-process">
 <h2 class="sr-only">我的关卡设计</h2>
 <ul class="stats-list" role="list">
 <li>第 1 关，<br>只守一行。</li>
 <li>40 秒，<br>从萌芽到成株。</li>
 <li>3 个阶段，<br>一路开到花。</li>
 <li>走过 4 座花园，<br>守住 20 关。</li>
 </ul></section>
 <section class="garden-mechanism" id="mechanism" aria-labelledby="growth-title">
  <h2 class="story-heading" id="growth-title">这一颗阳光，<br>花在哪儿？</h2>
  {gallery_tabs('growth','生长阶段',choices,'growth-demo-product')}
 </section>
 <section class="journal" id="journey">
  <h2 class="story-heading">花园手记</h2>
  <p>我把走过的关卡留在手记里。想试试新的种法，就回到那座院子。</p>
  {inline('打开花园手记','game/journal.html')}
  {screen(img,'assets/garden-current-journey.webp','花园手记实机画面，展示已通过的关卡')}
 </section>
 <section class="decisions" id="decisions">
  <h2 class="story-heading">引导与存档</h2>
  <div class="garden-pair">
   <div>{img('assets/garden-current-home.webp','萌芽保卫队的游戏首页')}</div>
   <div><h3>从一颗阳光开始。</h3><p>第一步，我只让玩家拾取阳光。想知道每种植物能做什么，打开图鉴就能查。</p>
   {inline('打开图鉴','game/codex.html')}
   <h3>换个设备，也能接着玩。</h3><p>进度保存在当前浏览器里。换设备前，先在游戏内导出存档码。</p>
   {inline('查看玩法指南','game/guide.html')}</div>
  </div></section>
{close_product('selected-work','查看游戏设计经历',CAREER+'#digital-work')}</div>'''
def water_highlights(img):
    items=[]
    for src,title,copy,cls,href in (
        ('west/rush0','游过去，还是开船？','280 币，买下你的第一艘拖船。','wake','#fleet'),
        ('assets/operative','重甲还是轻装？','护甲能挡住子弹，也让你游得更慢。','suit',GUIDE+'#loadout'),
        ('west/steel0','背包还有空，已经超重。','一块金砖只有 850 毫升，却重 12.5 公斤。','vault',GUIDE+'#loadout'),
        ('west/bridge','带着门卡去海关。','现在就开保税库，还是带着门卡先撤？','cross',GUIDE+'#district-map'),
        ('west/ice','驶进北方封锁线。','升到 4 级，迎战极光下的旗舰。','ice','#harbor'),
    ):
        items.append(f'''{img("water-world/"+src+".webp","","highlight-art art-"+cls)}
        <a class="highlight-copy highlight-link" href="{href}">
         <h3>{title}</h3><p>{copy[:-3]}<span>{copy[-3:]}{line_icon("m9 5 7 7-7 7",17,2)}</span></p>
        </a>''')
    return f'''<section class="highlights" id="highlights" aria-labelledby="highlights-title">
 <div class="highlight-toolbar"><h2 id="highlights-title">先看亮点。</h2>{inline("查看玩法手册",GUIDE)}</div>
 {gallery(items,"玩法亮点")}</section>'''

def fleet(img, bundle):
    module,quote=bundle
    encoded=escape(json.dumps(quote,separators=(',',':'),ensure_ascii=False))
    ship_names=[h['name'] for h in quote['hulls']]
    kinds=[h['kind'] for h in quote['hulls']]
    costs=[f"购买 {quote['price']:,} 币"]+[f"改建 {h['cost']:,} 币" for h in quote['hulls'][1:]]
    features=['开局没有船，我留了一条能靠游泳走完的路线。买下鸬鹚，就有了自己的船舱。',
              '第一次改建后，甲板多了一个安装位。装联动炮塔，或把位置留给货架。',
              '双层甲板，多了第二个安装位。可以装自动炮塔，再配一座应急泵站。',
              '三层船楼，船体耐久增加 132 点。两处安装位，可以兼顾防卫与装运。']
    choices=[]
    for i,name in enumerate(ship_names):
        choices.append((name,img(f'water-world/assets/hull{i}.webp',name+'，'+kinds[i]),
                        f'<strong>{kinds[i]}，{costs[i]}</strong> {features[i]}'))
    return f'''<section id="fleet" class="fleet product-chapter" aria-labelledby="fleet-title" data-fleet data-module="{module}" data-catalog="{encoded}">
 <div class="chapter-copy"><p class="topic">船坞</p><h2 id="fleet-title">从一艘拖船，<br>到三层游轮。</h2></div>
 <div class="model-center">
  {gallery_tabs("vessel","选择船型",choices,"vessel-picker")}
  <div class="model-stage" hidden>
   <canvas tabindex="0" role="img" aria-label="鸬鹚三维模型，可拖动或用左右方向键转动"></canvas>
   <div class="model-actions">
    <button type="button" class="model-spin" aria-label="向左转动船身" data-rotate="-1">{line_icon('M8 5 3 10l5 5M4 10h10a6 6 0 0 1 0 12',19)}</button>
    <button type="button" data-reset-view>重置视角</button>
    <button type="button" class="model-spin" aria-label="向右转动船身" data-rotate="1">{line_icon('m16 5 5 5-5 5m4-5H10a6 6 0 0 0 0 12',19)}</button>
   </div>
  </div>
 </div>
 <div class="outfit-controls" hidden>
  <div class="deck-list" role="group" aria-label="选择安装位置">
   <button type="button" data-mount="0">前甲板<span></span></button>
   <button type="button" data-mount="1">后甲板<span></span></button>
  </div>
  <div class="part-list" role="group" aria-label="甲板选装"></div>
  <p class="part-spec" aria-live="polite"></p>
  <output aria-live="polite" class="ship-cost"></output>
 </div>
 <p class="fleet-note" role="status" aria-live="polite"></p>
 <div class="under-model">{inline("试算一趟航行的收益",GUIDE+"#hull-title")}</div>
</section>'''

def water_case(img,bundle):
    chapters=[('玩法亮点','#highlights'),('港口行动','#harbor'),('船坞与改建','#fleet'),('实机画面','#screens'),
              ('玩法手册',GUIDE),('TapTap 详情',TAPTAP)]
    bar=localbar('狂疯水世界',chapters,('试玩',PLAY),dark=True)
    chapters=[
      ('港口','water-world/west/city0.webp','<strong>初始开放。</strong> 先登上拖船修造厂。拿走入口工具箱里的保险丝，从南堤撤离。'),
      ('断桥航道','water-world/west/bridge.webp','<strong>2 级开放。</strong> 水雷封住了桥洞。绕开红灯，留意雾里的炮艇。'),
      ('北方封锁线','water-world/west/ice.webp','<strong>4 级开放。</strong> 两艘护卫舰贴身跟随白鲨号。给自己留一条撤退的航线。')]
    photos=[(title,img(path,title+'场景原画'),copy) for title,path,copy in chapters]
    screens=[(name,f'<a href="{photo_url(src)}">'+img('water-world/guide/'+src+'.jpg',name+'游戏实机截图')+'</a>',copy)
             for name,src,copy in [
              ('随身物资','carry','<strong>每件东西都算重量。</strong> 我把枪械、胸挂、口袋、背包和安全箱分开。贵重小件放进安全箱，行动失败也能保留。'),
              ('登岸','land','<strong>先听脚步，再翻箱子。</strong> 搜查时物资会逐件出现，移动或受伤都会打断搜查。'),
              ('驾驶','sea','<strong>回到自己的船上。</strong> 有了船舱，可以把重物吊上甲板。装得越重，船速也越慢。')]]
    return f'''{bar}
<div id="overview" class="water-case">
 <div class="water-intro">
 <div class="section-ribbon product-ribbon"><p class="ribbon-content">横屏试玩 V11，进度保存在当前浏览器。{inline('新手路线',GUIDE+'#first-run')}</p></div>
 <section class="water-marquee">
  <div class="marquee-caption">
   <h1>狂疯水世界</h1><h2>破浪，满载而归。</h2>
  </div>
  <div class="night-stage">
   <picture class="night-vessel">
    <source media="(max-width:734px)" width="1024" height="1536" srcset="assets/story-night-mobile.webp"/>
    {img('assets/story-night.webp','狂疯水世界主视觉，橙色港务拖船与金属 MAD 字样',eager=True)}
   </picture>
   <video class="beacon-clip" data-cover="assets/story-beacon-start.webp" data-film="assets/story-beacon.mp4" data-fallback="assets/story-beacon.webm" muted playsinline preload="none" disablepictureinpicture aria-hidden="true" tabindex="-1" hidden></video>
  </div>
  <div class="marquee-action">{link('网页试玩',PLAY,'web-play buy')}{link('TapTap 详情',TAPTAP,'island-lead')}</div>
 </section>
 </div>
 {water_highlights(img)}
 <section class="map-design product-chapter" id="harbor">
  <div class="map-motion">
   <div class="map-backdrop">{img("water-world/west/home.webp","航拍视角下的港区码头")}</div>
   <div class="map-heading"><p class="topic">航区</p><h2>从这里，<br>游上岸。</h2></div>
  </div>
  <p class="map-intro"><strong>码头就在眼前。</strong> 我把第一只工具箱放在修造厂入口，新手能沿着来时的路游回去。成功撤离，至少获得 100 经验。</p>
  {gallery_tabs("map","查看航区",photos,"map-switcher")}
 </section>
 {fleet(img,bundle)}
 <section class="screens product-chapter" id="screens">
  <div class="chapter-copy"><p class="topic">实机画面</p><h2>登岸之前，<br>先理好行囊。</h2></div>
  {gallery_tabs("proof","查看实机画面",screens)}
  <div class="under-model">{inline('模拟装包',GUIDE+'#loadout')}</div>
 </section>
 <section class="start-play"><h2>准备入港。</h2><div>{link('网页试玩',PLAY,'buy')}{inline('查看玩法手册',GUIDE)}</div></section>
 {close_product('water-world','查看游戏设计经历',CAREER+'#digital-work')}</div>'''

def bread_case(img,poster):
    nav=localbar('面包挑战',[('活动规则','#visual'),('现场海报','#evidence-poster'),('策划与执行','#thinking')],('看海报',POSTER))
    return f'''{nav}<div class="bread-case" id="overview">
<section class="bread-hero"><div><h1>面包挑战</h1><h2>一片面包，<br>四档奖励。</h2>
<p>南昌街头，2025 年夏、2026 年秋</p>{inline('查看活动经历',CAREER+'#field')}</div>
{artwork(img,'toast','旋转上升的面包片',True)}</section>
<section class="event-story" id="visual"><div class="event-caption"><h2>用时在左，<br>奖励在右。</h2>
 <p><span>每次 19.9 元，</span>按吃完一片面包的用时计奖。我把规则排成四行，<span>从 10 秒内奖 500 元，</span><span>到 40 秒内免单。</span></p>
 {inline("放大看现场海报",POSTER)}</div>
 <div id="evidence-poster"><a class="evidence-card" href="{POSTER}">
 {img(poster,'面包挑战现场海报原件预览')}</a><p>现场使用的 A3 海报</p></div>
</section>
<section class="field-notes" id="thinking"><h2>从海报到现场。</h2>
 <div><div><h3>活动开始前</h3><p>我和朋友一起定规则、备货。海报上半页写费用和奖励，下半页列出判定条件和安全提醒。</p></div>
 <div><h3>走上街头</h3><p>我负责现场物料和流程，跟着人流调整位置。每场通常安排 2–3 小时。</p></div></div>
 </section>{close_product('field-work','查看活动经历',CAREER+'#field')}</div>'''

def build_products(render,img,cta,poster_preview,bundle):
    build_photos(render,img)
    render(WORK,'作品','我录制了电商课程，做了两款游戏，也和朋友在南昌办过街头挑战。',catalogue(img,poster_preview))
    render(WATER,'狂疯水世界','我做的海陆搜撤游戏。比较船型与甲板设施，查看实机截图，或从港口开始试玩。',water_case(img,bundle))
    render(GARDEN,'萌芽保卫队','我策划并上线的网页塔防游戏。看看幼芽怎样长大，或者来花园守一关。',garden_case(img))
    render(FIELD,'面包挑战','我和朋友一起办的街头活动，这里有现场海报和活动规则。',bread_case(img,poster_preview))
