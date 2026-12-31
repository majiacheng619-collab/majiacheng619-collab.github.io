"""A single introduction per project, with the founder experience first."""
from navigation import CAREER, CONTACT, GARDEN, FIELD, PLAY, POSTER, TOWER, WATER, NEXT, link

PAUSE = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20"><rect x="4" y="3" width="4" height="14" rx=".9"/><rect x="12" y="3" width="4" height="14" rx=".9"/></svg>'
START = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20"><path d="M5 3.5q0-1.4 1.3-.7L17 9.2q1.3.8 0 1.6L6.3 17.2Q5 18 5 16.5Z"/></svg>'
REPLAY = '<svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2"><path d="M17.5 5.4a8.3 8.3 0 1 1-10.9-.2A8.2 8.2 0 0 1 12 3.5h2M11 1l3 2.5L11 6"/></svg>'

def inline(name, href, cls=''):
    return f'<a class="more {cls}" href="{href}">{name}{NEXT}</a>'

def artwork(img, key, alt='', eager=False):
    return img(f'assets/story-{key}.webp',alt,'studio-shot',eager=eager)

def tile(key, name, caption, media, actions, *, extra='', headline='h2', control=''):
    calls=''.join(link(text,href,'button '+('primary' if i==0 else 'secondary')+' '+cls,context=name)
                  for i,(text,href,cls) in enumerate(actions))
    return f'''<article id="{key}" data-tile-id="{key}" class="tile-wrapper {extra}" aria-labelledby="{key}-title">
 <div class="tile-content">
  <div class="tile-copy-wrapper">
   <{headline} class="tile-headline" id="{key}-title">{name}</{headline}>
   <p class="tile-subhead">{caption}</p>
  </div>
  <div class="tile-ctas">{calls}</div>
 </div>
 <div class="tile-image-wrapper">{media}</div>{control}
</article>'''

def film_control():
    return f'''<button class="film-control" type="button" data-film-control hidden aria-label="播放麦克风动画">
 <span data-mode="play">{START}</span>
 <span data-mode="pause">{PAUSE}</span>
 <span data-mode="replay">{REPLAY}</span>
</button>'''

def playback(label):
    return f'''<button class="playback" type="button" aria-label="暂停{label}" data-label="{label}" data-playback hidden>
<span class="playback-stop">{PAUSE}</span><span class="playback-start">{START}</span><span class="playback-replay">{REPLAY}</span></button>'''

def gallery(slides, label, *, family=False):
    panels=[]
    for i,slide in enumerate(slides):
        key,body=slide if family else (None,slide)
        attrs=f' id="{key}" tabindex="-1"' if key else ''
        cls='gallery-item studio-product' if family else 'gallery-item'
        panels.append(f'<article{attrs} class="{cls}" role="group" aria-roledescription="幻灯片" aria-label="第 {i+1} 张，共 {len(slides)} 张" data-slide>{body}</article>')
    style='work-gallery' if family else 'highlight-gallery'
    dots=''.join(f'<button type="button" class="page-dot" aria-label="第 {i+1} 张" data-dot><span></span></button>' for i in range(len(slides)))
    return f'''<div class="film-gallery {style}" data-gallery aria-label="{label}" role="region" aria-roledescription="轮播">
 <div class="gallery-track" data-track tabindex="0" role="group" aria-label="左右滑动或用方向键浏览{label}">{''.join(panels)}</div>
 <div class="gallery-controls" hidden>
  <div class="gallery-pagination">{dots}</div>{playback(label)}
 </div>
 <div class="sr-only" role="status" data-announcement></div>
</div>'''

def build_home(img):
    course=tile('practice-commerce','电商知识付费','我教近千名学员开网店。',
                artwork(img,'course','蓝色购物袋从翻开的书页间升起',True),
                [('了解项目',CAREER+'#ecommerce','practice-link'),('联系我',CONTACT,'contact-link')],extra='course-tile')
    live=tile('practice-live','直播运营','我的单场直播曝光超 30 万次。',
              artwork(img,'microphone','金属网罩和黑色支架的录音麦克风')+
              '<video class="studio-shot" data-film="assets/story-microphone.mp4" data-fallback="assets/story-microphone.webm" muted playsinline preload="none" disablepictureinpicture aria-hidden="true" tabindex="-1" hidden></video>',
              [('查看经历',CAREER+'#livestream','practice-link')],extra='dark-tile live-tile',control=film_control())
    water=tile('water-world','狂疯水世界','我做的海陆搜撤游戏。',
               artwork(img,'vessel','一艘橙色拖船破浪而出'),
               [('进一步了解',WATER,'water-more'),('网页试玩',PLAY,'web-play')],extra='sea-tile')
    promos=[]
    for key,title,caption,art,actions,extra in (
        ('practice-printing','宿舍打印店','只印一份，我也送上门。',artwork(img,'printing','蓝白相间的纸张层层展开'),
         [('查看经历',CAREER+'#printing','practice-link')],'printing-tile'),
        ('practice-store','韩式炸鸡店','从选址到出餐，我都参与。',artwork(img,'store','红色餐盒里的韩式炸鸡'),
         [('查看经历',CAREER+'#store','practice-link')],'store-tile'),
        ('selected-work','萌芽保卫队','我为花园设计了 20 关。',artwork(img,'sprouts','萌芽和开花的种子投手'),
         [('进一步了解',GARDEN,''),('开始游戏',TOWER,'')],'sprout-tile'),
        ('field-work','面包挑战','我用一张海报讲清规则。',artwork(img,'toast','面包片在空中叠成一座塔'),
         [('进一步了解',FIELD,''),('查看海报',POSTER,'')],'dark-tile bread-tile'),
    ):
        promos.append(tile(key,title,caption,art,actions,extra=extra,headline='h3'))
    portrait=img('assets/portrait-white-960.b8bfe698eef3.webp','马嘉程个人照片','profile-photo')
    return f'''<h1 class="sr-only">马嘉程的个人作品集</h1>
<section class="section section-hero" aria-label="代表经历与作品">{course}{live}{water}</section>
<section class="section section-promo" id="career-lens" aria-label="更多实践">
<h2 class="sr-only">更多实践</h2>{''.join(promos)}</section>
<section class="profile-strip" id="profile" aria-labelledby="profile-title">
 <div class="profile-frame">{portrait}</div><div><h2 id="profile-title">马嘉程</h2>
 <p>我在多益网络实习，参与云端智能体产品的功能验证。</p>
 <p class="profile-practice">我在校期间创业，多个项目累计净利润 50 万元以上。</p>
 <div class="profile-actions">{inline("关于我","about/")}{inline("求职方向",CAREER+"#roles")}{inline("联系我",CONTACT)}</div></div>
</section>'''
