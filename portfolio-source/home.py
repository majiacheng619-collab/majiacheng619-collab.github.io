"""我以真实作品、业务证据和可直接操作的预览组织首页。"""
from film_player import build_film
from silk_art import silk_art
from work_story import workbench


NAME = "马嘉程"
SCHOOL = "南昌理工学院"
COHORT = "2027 届本科 · 智能制造工程"
POSITION = "我做过用户运营、内容策划和产品交付。"


def practice(cta):
    """I render every business with the same frame, rhythm and action position."""
    businesses = [
        ('commerce','2022.06—2024.12 · 独立操盘','电商教学与用户增长',
         '我负责招募推广伙伴，为学员提供电商教学、店铺辅导和售后答疑。',
         [('40 万+','项目净利润（元）'),('近 1,000','去重学员（人）'),('40–50','推广伙伴（人）')],
         'ecommerce','电商项目详情'),
        ('printing','2023.09—2024.12 · 校园创业','宿舍打印店创业',
         '我在宿舍开了一家打印店，提供低价打印和上门配送。',
         [('0.2 元','黑白打印'),('0.4 元','彩色打印'),('1 份','起送数量')],
         'printing','校园打印创业'),
        ('live','2026.02—2026.09 · 独立运营','直播内容与用户运营',
         '我独立策划并主持直播，通过社群和私信与观众保持联系。',
         [('1 万+','抖音粉丝'),('30 万+','单场最高曝光'),('约 3 小时','日均直播')],
         'livestream','直播运营经历'),
        ('store','2025.08—2025.11 · 合伙经营','加盟门店筹备与经营',
         '我与朋友合伙开了一家韩式炸鸡店，参与选址、采购、定价和出餐。',
         [('50%','合伙持股')],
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
