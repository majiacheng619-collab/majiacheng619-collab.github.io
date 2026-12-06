from pathlib import Path
import hashlib, html, json, re
ROOT=Path(__file__).resolve().parent/'site'
from identity import build as build_identity
ICON, TOUCH_ICON = build_identity(ROOT)
transcript=html.escape((ROOT/'assets/media/intro-script.txt').read_text())
media=json.loads((Path(__file__).parent/'film-manifest.json').read_text())
STYLE_SOURCES = ('device-frame.css','glass-dock.css','sprite.css','control-glass.css','water-events.css','portfolio.css')
SCRIPT_SOURCES = ('interactions.js','glass-dock.js','portfolio-interactions.js','portfolio-studio.js','film-player.js','portfolio-sculpture.js','sprite-brain.js','sprite.js','control-glass.js','editorial-gallery.js','portfolio-material.js')
css='\n'.join((Path(__file__).parent/name).read_text() for name in STYLE_SOURCES)
resume_sha=hashlib.sha256((Path(__file__).resolve().parent.parent/'resume.pdf').read_bytes()).hexdigest()
resume_asset='resume-'+resume_sha[:12]+'.pdf'
js='\n'.join((Path(__file__).parent/name).read_text() for name in SCRIPT_SOURCES).replace('RESUME_PDF_ASSET',resume_asset)
def asset(text,stem,ext):
 name=f'assets/{stem}.{hashlib.sha256(text.encode()).hexdigest()[:12]}.{ext}'
 (ROOT/name).write_text(text)
 return name
# Retire the model worker from inherited release archives as well as this build.
for old in (ROOT/'assets').glob('companion-worker.*.js'):
 old.unlink()
import sys
sys.path.insert(0,str(Path(__file__).parent/'optics'))
optical_manifest=json.loads((ROOT/'assets/optical-field.json').read_text())
optical_asset=optical_manifest['fallback']
js+='\n'+(Path(__file__).parent/'portfolio-optical.js').read_text().replace('OPTICAL_FLOW_ASSET',optical_manifest['flow'])
css=css.replace('GLASS_FIELD_ASSET',optical_asset)
CSS=asset(css,'portfolio','css'); JS=asset(js,'portfolio','js')
def img(src,alt,classes='',eager=False):
 width,height=dimensions.get(src,(1280,720))
 return f'<img class="{classes}" src="{src}" alt="{alt}" width="{width}" height="{height}" decoding="async" '+('fetchpriority="high"' if eager else 'loading="lazy"')+'/>'
def cta(url,label,secondary=False): return f'<a class="button {"secondary" if secondary else "primary"}" href="{url}"'+(' download="马嘉程_个人简历.pdf"' if url.endswith('.pdf') else '')+f'>{label}</a>'
from device_frames import device_frame
from site_shell import build_renderer, page_heading
render=build_renderer(ROOT,CSS,JS,ICON,TOUCH_ICON)
dimensions=json.loads((Path(__file__).parent/'image-dimensions.json').read_text())
from PIL import Image
for current in (Path(__file__).parent/'assets-overrides').glob('garden-current-*.webp'):
 dimensions['assets/'+current.name]=Image.open(current).size
preview=Image.open(ROOT/'poster/poster.png').convert('RGB')
preview.thumbnail((1100,1600))
import io
preview_bytes=io.BytesIO(); preview.save(preview_bytes,format='WEBP',quality=86,method=6)
poster_preview='assets/poster-preview.'+hashlib.sha256(preview_bytes.getvalue()).hexdigest()[:12]+'.webp'
(ROOT/poster_preview).write_bytes(preview_bytes.getvalue())
dimensions[poster_preview]=preview.size
for old in (ROOT/'assets').glob('poster-preview.*.webp'):
 if old.name!=Path(poster_preview).name: old.unlink()



# The catalogue uses a light film still while the cinema keeps its original.
still=Image.open(ROOT/media['poster']).convert('RGB')
still.thumbnail((1280,720))
still_buffer=io.BytesIO()
still.save(still_buffer,format='WEBP',quality=85,method=6)
story_poster='assets/work-still.'+hashlib.sha256(still_buffer.getvalue()).hexdigest()[:12]+'.webp'
(ROOT/story_poster).write_bytes(still_buffer.getvalue())
dimensions[story_poster]=still.size
media['storyPoster']=story_poster
for old in (ROOT/'assets').glob('work-still.*.webp'):
 if old.name!=Path(story_poster).name: old.unlink()

def lightweight_webp(source, stem, target, quality):
 image=Image.open(ROOT/source)
 image.thumbnail(target,Image.Resampling.LANCZOS)
 output=io.BytesIO()
 image.save(output,format='WEBP',quality=quality,method=6,alpha_quality=96)
 data=output.getvalue()
 name=f'assets/{stem}.{hashlib.sha256(data).hexdigest()[:12]}.webp'
 (ROOT/name).write_bytes(data)
 for old in (ROOT/'assets').glob(stem+'.*.webp'):
  if old.name!=Path(name).name: old.unlink()
 return name

hero_asset=json.loads((Path(__file__).parent/'hero-art.json').read_text())['src']
compact_hero=lightweight_webp(hero_asset,'ribbon-mobile',(960,960),84)
compact_hardware=lightweight_webp('assets/ipad-pro-m5.d67558d91a2d.jpg','ipad-light',(1560,1560),88)

from home import build_home
from work_story import catalogue, detail_guide
from film_player import build_live
from reading import render_reading
from english import render_english
from poster_view import render_poster_view
render_reading(ROOT, 'resume.pdf', story_poster, poster_preview)
render_english(ROOT, 'resume.pdf', story_poster, poster_preview)
render_poster_view(ROOT, poster_preview, dimensions[poster_preview])
home=build_home(img, cta, media, transcript, poster_preview, compact_hero, compact_hardware)
render('index.html','马嘉程','我是马嘉程，预计 2027 年本科毕业。这里有我的简历、实践经历和代表作品。',home)
render('ice/index.html', '冰之圣殿', '我用 Three.js 和 GLSL 做的极地实时 3D 场景。', build_live(media, media['preview']))

# A shared, quiet layout for every portfolio destination.
def detail_open(name): return f'<div class="detail-page detail-{name}">'
def detail_close(): return '</div>'
def detail_hero(title,desc,actions=''):
 return f'<section class="detail-hero"><div class="detail-shell"><h1>{title}</h1>'+(f'<p class="detail-intro">{desc}</p>' if desc else '')+ (f'<div class="actions">{actions}</div>' if actions else '')+'</div></section>'
def detail_split(anchor,title,text,visual='',theme=''):
 return f'<section class="detail-split {theme}{" detail-copy-only" if not visual else ""}" id="{anchor}"><div class="detail-shell"><div class="detail-split-copy"><h2>{title}</h2>{text}</div>'+ (f'<div class="detail-split-media">{visual}</div>' if visual else '')+'</div></section>'
def detail_rows(anchor,title,entries):
 return f'<section class="detail-rows" id="{anchor}"><div class="detail-shell"><h2>{title}</h2><div class="detail-row-list">'+''.join(f'<article class="detail-row"><h3>{t}</h3><p>{d}</p></article>' for t,d in entries)+'</div></div></section>'
dimensions[media['poster']]=(media['width'],media['height'])
projects=detail_open('projects')
projects+=page_heading('作品','我做过的网页游戏、实时 3D 场景和线下活动。')
projects+=catalogue(img,cta,media,poster_preview)+detail_close()
render('projects/index.html','作品','我做过的网页游戏、实时 3D 场景和线下活动。',projects)

from case_studies import build_experience
experience=build_experience(cta,detail_rows)
render('experience/index.html','实践经历','我的电商教学、校园创业、直播运营、线下经营和教育经历。',experience)

game=detail_open('game')+detail_hero('萌芽保卫队','',cta('game/index.html','开始游戏'))
game+=detail_guide('product',[('mechanism','成长机制'),('journey','关卡与进度'),('decisions','引导与存档')], 'experience/index.html#digital-work')
game+='<section class="detail-game-visual"><div class="detail-shell"><a class="product-visual device-preview" href="game/index.html">'+device_frame(img('assets/garden-current-play.webp','萌芽保卫队7.0黄昏实战截图',eager=True),'ipad')+'</a></div></section>'
game+=detail_split('overview','我的分工','<p id="product-process">我把玩法拆成可测试的功能，逐项检查新手引导、关卡推进和存档恢复。</p>','<div class="detail-game-facts"><div><strong>4</strong><span>个世界</span></div><div><strong>20</strong><span>个关卡</span></div></div>')
game+='<section class="detail-growth" id="mechanism"><div class="detail-shell"><h2>成长机制</h2><p class="detail-intro">用阳光补充防线，或等待现有植物成长。</p><div class="growth-demo"><div class="growth-steps">'
for i,t in enumerate(['萌芽','成株','开花']):
 game+=f'<button type="button" data-growth-step="{i}" aria-controls="growth-panel-{i}" aria-pressed="{str(i==0).lower()}"><strong>{t}</strong></button>'
game+='</div>'
for i,(t,d) in enumerate([('争取时间','保护萌芽，等待它长成。'),('形成防线','成株获得作战能力。'),('强化能力','投入阳光，让植物开花。')]):
 growth_image=['assets/growth-seed-sprout.da294e149655.png','assets/growth-seed-adult.01b9f733e3e8.png','assets/growth-seed-flower.3fb952bbfb40.png'][i]
 game+=f'<div id="growth-panel-{i}" data-growth-panel="{i}"'+f'><img class="growth-real" src="{growth_image}" alt="种子投手的{["萌芽","成株","开花"][i]}阶段" width="384" height="384" loading="lazy" decoding="async"/><div><h3>{t}</h3><p>{d}</p></div></div>'
game+='</div></div></section>'
game+=detail_split('journey','花园旅程','<p>完成当前关卡后解锁下一关，可在旅程中查看进度。</p>','<a class="product-visual device-preview" href="game/journal.html">'+device_frame(img("assets/garden-current-journey.webp","萌芽保卫队7.0花园旅程与关卡进度"),'ipad')+'</a>')
game+=detail_rows('decisions','引导与存档',[('引导与图鉴','我在首关加入操作引导，并用图鉴说明植物和敌人的特点。'),('存档与继续','我加入了本地自动存档和存档码导出。')])

game+=detail_close()
render('projects/sprout-patrol/index.html','萌芽保卫队','我策划并上线的网页塔防游戏。',game)

poster=detail_open('poster')+detail_hero('面包挑战','我和朋友在 2025 年 7 至 8 月办过这项活动，2026 年 10 月再次开展。')
poster+=detail_guide('field',[('evidence-poster','现场海报'),('thinking','规则与执行')], 'experience/index.html#field')
poster+=detail_split('visual','参加费用','<dl class="event-facts"><div><dt>参与价格</dt><dd>19.9 元 / 次</dd></div></dl>')
poster+='<section class="detail-shell evidence-section" id="evidence-poster"><details class="proof-disclosure"><summary>查看现场使用的海报</summary><div class="proof-content"><a class="detail-poster-original" data-image-open data-image-target="image-dialog" href="poster/poster.png">'+img(poster_preview,'面包挑战实际使用的活动宣传海报，原始物料')+'</a></div></details></section>'
poster+=detail_rows('thinking','策划与执行',[('海报','我把玩法和奖励写进 A3 海报，方便路过的人看懂规则。'),('现场','我负责物料与流程，按人流调整位置。每场通常安排 2–3 小时。')])
poster+=detail_close()
render('poster/index.html','面包挑战','我和朋友一起办的街头活动，这里有现场海报和活动规则。',poster)

honor=detail_open('honor')+page_heading('荣誉','我在直播活动和校园服务中获得的荣誉。')
honor+=detail_split('livestream-honor','青山湖区区县 100 强','<p>2026 年抖音家乡荣耀季</p><div class="actions">'+cta('experience/index.html#livestream','回到直播运营经历',True)+'</div>',f'<a class="detail-certificate" data-image-open data-image-target="image-dialog" href="honor/live-honor-2026.jpeg">{img("honor/live-honor-2026.jpeg","2026抖音家乡荣耀季青山湖区区县100强荣誉凭证",eager=True)}</a>')
honor+=detail_split('campus-honor','校优秀学生干部','<p>2023 年 · 华东交通大学</p><div class="actions">'+cta('experience/index.html#education','教育经历')+'</div>')+detail_close()
render('honor/index.html','荣誉','我在直播活动和校园服务中获得的荣誉。',honor)

from contact import build_contact
render('contact/index.html','联系','我的邮箱、电话和简历下载。',build_contact(img,cta))

# Keep only the current generated portfolio CSS and JS.
for item in (ROOT/'assets').glob('portfolio.*'):
 if item.name not in [Path(CSS).name,Path(JS).name]: item.unlink()
print('Rebuilt portfolio pages with standalone contact and a shared minimal layout.')


# Stable entry points, crawl metadata and a useful destination for retired links.
not_found = '<section class="page-hero"><h1>页面未找到</h1><p class="lead">我的简历和作品可以从首页打开。</p><div class="actions" style="margin-top:30px">'+cta('index.html','返回首页')+cta('projects/index.html','浏览作品',True)+'</div></section>'
render('404.html', '页面未找到', '我的简历和作品可以从首页打开。', not_found)
page = ROOT/'404.html'
# Absolute site-root URLs remain valid for any missing multi-level route.
text = page.read_text()
text = re.sub(r'(href|src|poster)="(?!https?:|mailto:|tel:|#|data:|/)([^"]+)"', r'\1="/\2"', text)
page.write_text(text)
origin='https://majiacheng619-collab.github.io/'
# List only indexable routes; keep crawling allowed so personal pages can expose noindex.
urls=['game/','game/guide.html','game/codex.html','game/about.html']
(ROOT/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>'+origin+u+'</loc></url>' for u in urls)+'</urlset>\n')
(ROOT/'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: '+origin+'sitemap.xml\n')
# Metadata does not require JavaScript or remote fonts to be useful.
profile={'@context':'https://schema.org','@type':'Person','name':'马嘉程','url':origin,'description':'我在读智能制造工程，预计 2027 年本科毕业。'}
page=ROOT/'index.html'
page.write_text(page.read_text().replace('</head>', '<script type="application/ld+json">'+json.dumps(profile,ensure_ascii=False)+'</script></head>'))

# Bind the companion to the same copy visitors actually read in this release.
from sprite_content import build as build_sprite_content
companion_js = js.replace('[]/*SPRITE_CONTENT*/', json.dumps(build_sprite_content(ROOT), ensure_ascii=False))
companion_asset = asset(companion_js, 'portfolio', 'js')
for page in ROOT.rglob('*.html'):
 if page.parts[len(ROOT.parts)] != 'game':
  page.write_text(page.read_text().replace(Path(JS).name, Path(companion_asset).name))
(ROOT/JS).unlink()
