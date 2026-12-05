"""我以真实作品、业务证据和可直接操作的预览组织首页。"""
from film_player import build_film
from silk_art import silk_art
from work_story import workbench


NAME = "马嘉程"
SCHOOL = "南昌理工学院"
COHORT = "2027 届本科 · 智能制造工程"
POSITION = "从获客到交付，我都亲自做过。"
CAREER = "用户运营、内容策划和产品执行。"


def practice(cta):
    """I render every business with the same frame, rhythm and action position."""
    businesses = [
        ('commerce','2022.06—2024.12 · 独立操盘','电商教学与用户增长',
         '设计“先赚钱、后交学费＋经营分红”的服务模式，开发推广伙伴，负责教学、经营辅导与售后。',
         [('40 万+','项目净利润（元）'),('近 1,000','去重学员（人）'),('40–50','推广伙伴（人）')],
         'ecommerce','电商项目详情'),
        ('printing','2023.09—2024.12 · 校园创业','宿舍打印店创业',
         '针对校内打印排队久、价格高、离宿舍远的需求，在宿舍提供低价打印与送货上门，验证盈利后交接经营。',
         [('0.2 元','黑白打印'),('0.4 元','彩色打印'),('1 份','起送数量')],
         'printing','校园打印创业'),
        ('live','2026.02—2026.09 · 独立运营','直播内容与用户运营',
         '独立完成主题、封面、场景与开播筹备，通过社群和私信维护用户，持续调整内容与互动。',
         [('1 万+','抖音粉丝'),('30 万+','单场最高曝光'),('约 3 小时','日均直播')],
         'livestream','直播运营经历'),
        ('store','2025.08—2025.11 · 合伙经营','加盟门店筹备与经营',
         '参与韩式炸鸡加盟门店的选址、设备与食材采购、开业统筹，营业后承担定价、出餐和日常经营。',
         [('50%','合伙持股'),('筹备至营业','参与阶段')],
         'store','门店经营经历'),
    ]
    cards=[]
    for key,period,title,description,stats,anchor,label in businesses:
        facts=''.join(f'<div><dt>{name}</dt><dd>{value}</dd></div>' for value,name in stats)
        cards.append(f'<article class="practice-card practice-{key} practice-glass" aria-labelledby="{key}-title"><p class="practice-period">{period}</p><h3 id="{key}-title">{title}</h3><p class="practice-summary">{description}</p><dl class="practice-stats">{facts}</dl><a class="practice-link" href="experience/index.html#{anchor}">{label}</a></article>')
    return '<section class="practice-section premium-shell" id="career-lens" aria-labelledby="practice-title"><div class="practice-heading"><h2 id="practice-title">我做过的业务</h2><p class="practice-outcome"><strong>50 万+</strong><span>多项目累计净利润（元）</span></p></div><div class="practice-layout">'+''.join(cards)+'</div><div class="career-path-home">'+cta('experience/index.html#roles','按方向看经历',True)+'</div></section>'


def build_home(img, cta, media, transcript, poster_preview, compact_hero, compact_hardware):
    return f'''
<div class="premium-home studio-home">
<section class="premium-hero studio-hero era-hero" aria-labelledby="identity-title" data-era-hero data-dock-tone="dark">
 {silk_art(compact_hero)}
 <div class="era-hero-shade" aria-hidden="true"></div>
 <div class="era-masthead premium-shell"><span class="era-wordmark">{img('assets/portrait-white-960.b8bfe698eef3.webp','马嘉程个人照片',eager=True)}<span>个人作品集</span></span></div>
 <div class="premium-shell era-hero-layout">
  <div class="era-hero-content">
   <div class="premium-hero-copy"><p class="hero-intro">{COHORT}</p><h1 id="identity-title">{NAME}</h1></div>
   <p class="hero-positioning">{POSITION}</p>
   <p class="hero-career">{CAREER}</p>
   <div class="actions hero-actions">{cta('#selected-work','看代表作')}{cta('experience/index.html','查看经历',True)}{cta('resume.pdf','下载简历',True)}</div>
   <div class="hero-editions"><a class="hero-reader" href="text/index.html">文字版 · 适合慢网</a><a class="hero-reader" href="en/" lang="en" hreflang="en">English</a></div>
  </div>

 </div>
 <div class="era-hero-foot premium-shell">{SCHOOL}</div>
</section>
{workbench(img, cta, media, poster_preview, compact_hardware)}
{practice(cta)}
{build_film(media, transcript)}
</div>'''
