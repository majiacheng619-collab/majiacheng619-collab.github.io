"""我以真实作品、业务证据和可直接操作的预览组织首页。"""
from work_story import workbench


NAME = "马嘉程"
SCHOOL = "南昌理工学院"
COHORT = "2027 届本科 · 智能制造工程"
COACHING = "我在宿舍开过打印店，也教过近千人开网店。"



def practice(cta):
    """I render every business with the same frame, rhythm and action position."""
    businesses = [
        ('commerce','2022.06—2024.12 · 独立运营','电商知识付费',
         '我录课、陪学员开店，等他们赚到钱再收学费。最早的一批学员后来也帮我介绍新学员。',
         [('40 万+','项目净利润（元）'),('近 1,000','去重学员（人）'),('40–50','推广伙伴（人）')],
         'ecommerce','电商项目详情'),
        ('printing','2023.09—2024.12 · 校园创业','宿舍打印店',
         '校内打印店离宿舍远，排队又久。我在宿舍接单，按校内店的四折收费，一份也送上门。',
         [('0.2 元','黑白打印'),('0.4 元','彩色打印'),('1 份','起送数量')],
         'printing','校园打印创业'),
        ('live','2026.02—2026.09 · 独立运营','直播内容与用户运营',
         '每场直播的选题、封面和主持都由我负责。我从私信和群聊里找下一场的话题。',
         [('1 万+','抖音粉丝'),('30 万+','单场最高曝光'),('约 3 小时','日均直播')],
         'livestream','直播运营经历'),
        ('store','2025.08—2025.11 · 合伙经营','韩式炸鸡加盟店',
         '我和朋友合伙开店。从选址、比价采购到协调装修，我参与了开业筹备，也在店里定价、出餐。',
         [('50%','合伙持股')],
         'store','门店经营经历'),
    ]
    symbols = {
        'commerce': 'M3 4h2l3 12h11l2-9H6M9 20h1m7 0h1M11 11h5',
        'printing': 'M7 8V3h10v5M7 17H3V8h18v9h-4M7 14h10v7H7zM17 11h1',
        'live': 'M8 6a4 4 0 0 1 8 0v5a4 4 0 0 1-8 0zM4 11a8 8 0 0 0 16 0M12 19v3M9 22h6',
        'store': 'M4 10v11h16V10M3 9l2-6h14l2 6q-3 5-6 0-3 5-6 0-3 5-6 0ZM10 21v-6h4v6',
    }
    cards=[]
    for key,period,title,description,stats,anchor,label in businesses:
        facts=''.join(f'<div><dt>{name}</dt><dd>{value}</dd></div>' for value,name in stats)
        cards.append(f'<article class="practice-card practice-{key} practice-glass" aria-labelledby="{key}-title"><p class="practice-period">{icon(symbols[key])}{period}</p><h3 id="{key}-title">{title}</h3><p class="practice-summary">{description}</p><dl class="practice-stats">{facts}</dl><a class="practice-link" href="experience/index.html#{anchor}">{label}</a></article>')
    return '<section class="practice-section premium-shell" id="career-lens" aria-labelledby="practice-title"><div class="practice-heading"><h2 id="practice-title"><span class="section-number" aria-hidden="true">02</span>创业与运营</h2><p class="practice-outcome"><strong>50 万+</strong><span>多项目累计净利润（元）</span></p></div><div class="practice-layout">'+''.join(cards)+'</div><div class="career-path-home">'+cta('experience/index.html#roles','按方向看经历',True)+'</div></section>'


def icon(path):
    return f'<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="{path}"/></svg>'


def featured(img):
    """首页与作品页共用一对可直接打开的项目入口。"""
    arrow = icon('M4 12h16m-7-7 7 7-7 7')
    bag = icon('M5 8h14l2 13H3L5 8ZM9 10V6a3 3 0 0 1 6 0v4')
    return f'''<div class="feature-pair">
      <div class="sea-feature">
      <a class="island-lead" href="water-world/" aria-label="立即开玩《狂疯水世界》">
        {img('water-world/assets/breakout.webp','狂疯水世界实机泊位，鸬鹚号拖船在栈桥旁待命',eager=True)}
        <span class="island-kind">海陆搜打撤 · 单人</span>
        <div class="island-caption" id="water-world">
          <div><h2>狂疯水世界</h2><p>登岸夺下电台，建起自己的港口。</p></div>
          <span class="launch-island"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><path fill="currentColor" d="M3 1v14L15 8Z"/></svg>立即开玩</span>
        </div>
      </a>
      <a class="sea-guide" href="water-world/brief.html">玩法介绍 {arrow}</a>
      </div>
      <a class="commerce-lead" href="experience/index.html#ecommerce">
        <span class="course-mark">{bag}</span>
        <div><h2>电商知识付费</h2><p>我陪学员开店，等他们盈利再收学费。</p></div>
        <span class="commerce-jump">查看案例{arrow}</span>
      </a>
    </div>'''


def build_home(img, cta, poster_preview):
    arrow = icon('M4 12h16m-7-7 7 7-7 7')
    download = icon('M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4')
    works = cta('#selected-work','看代表作').replace('</a>', arrow + '</a>')
    resume = cta('resume.pdf','下载简历',True).replace('</a>', download + '</a>')
    return f'''
<div class="premium-home studio-home">
<section class="premium-hero studio-hero era-hero" aria-labelledby="identity-title" data-era-hero data-dock-tone="dark">
 <div class="night-sky" aria-hidden="true"><div class="horizon"><canvas></canvas></div></div>
 <div class="era-masthead premium-shell">
  <span class="folio-brand"><span class="night-emblem" aria-hidden="true">✦</span> 个人作品集</span>
  <span class="folio-date">南昌　·　2026</span>
 </div>
 <div class="premium-shell era-hero-layout">
  {featured(img)}
  <div class="era-hero-content">
   <figure class="profile-plate">
    {img('assets/portrait-white-960.b8bfe698eef3.webp','马嘉程个人照片',eager=True)}
    <figcaption class="hero-intro">{SCHOOL}<span>{COHORT}</span></figcaption>
   </figure>
   <div class="premium-hero-copy"><h1 id="identity-title">{NAME}</h1><span lang="en">Jiacheng Ma</span></div>
   <p class="hero-positioning">用户运营<span> / </span>内容策划<span> / </span>游戏设计</p>
   <p class="hero-story">{COACHING}<br>我还做了两款可以直接玩的网页游戏。</p>
   <div class="actions hero-actions">{works}{cta('experience/index.html','查看经历',True)}{resume}</div>
  </div>

 </div>
 <div class="era-hero-foot premium-shell">
  <div class="hero-results">
   <a href="experience/index.html#ecommerce"><strong>近 1,000 <small>人</small></strong><span>电商学员{arrow}</span></a>
   <a href="experience/index.html#livestream"><strong>30 <small>万+</small></strong><span>单场最高曝光{arrow}</span></a>
   <a href="projects/sprout-patrol/index.html#journey"><strong>20 <small>关</small></strong><span>塔防游戏{arrow}</span></a>
  </div>
 </div>
</section>
{workbench(img, cta, poster_preview)}
{practice(cta)}
<section class="home-closing premium-shell" aria-labelledby="closing-title">
 <div><h2 id="closing-title">和我聊聊</h2><p>我在找 2027 届产品或运营岗位，期待在一线或新一线城市工作。</p></div>
 {cta('contact/index.html','联系我')}
</section>
</div>'''
