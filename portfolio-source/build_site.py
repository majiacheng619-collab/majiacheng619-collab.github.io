from pathlib import Path
import hashlib, html, json, re
ROOT=Path(__file__).resolve().parent/'site'
from identity import build as build_identity
ICON, TOUCH_ICON = build_identity(ROOT)
STYLE_SOURCES = ('system-type.css','portfolio.css','glass-dock.css','launch.css','product.css','photo-story.css',
                 'experience.css','motion.css','sprite.css')
SCRIPT_SOURCES = ('glass-dock.js','portfolio-interactions.js','portfolio-studio.js','sprite-brain.js','sprite.js','motion.js','film.js','showcase.js','product.js','photo-story.js')
css='\n'.join((Path(__file__).parent/name).read_text() for name in STYLE_SOURCES)
resume_sha=hashlib.sha256((Path(__file__).resolve().parent.parent/'resume.pdf').read_bytes()).hexdigest()
resume_asset='resume-'+resume_sha[:12]+'.pdf'
js='\n'.join((Path(__file__).parent/name).read_text() for name in SCRIPT_SOURCES).replace('RESUME_PDF_ASSET',resume_asset)
js=js.replace('/* FLEET_CONTROLS */',(Path(__file__).parent/'fleet-controls.js').read_text())
def asset(text,stem,ext):
 name=f'assets/{stem}.{hashlib.sha256(text.encode()).hexdigest()[:12]}.{ext}'
 (ROOT/name).write_text(text)
 return name
CSS=asset(css,'portfolio','css'); JS=asset(js,'portfolio','js')
def img(src,alt,classes='',eager=False):
 width,height=dimensions.get(src,(1280,720))
 return f'<img class="{classes}" src="{src}" alt="{alt}" width="{width}" height="{height}" decoding="async" '+('fetchpriority="high"' if eager else 'loading="lazy"')+'/>'
def cta(url,label,secondary=False): return f'<a class="button {"secondary" if secondary else "primary"}" href="{url}"'+(' download="马嘉程-个人简历.pdf"' if url.endswith('.pdf') else '')+f'>{label}</a>'
from site_shell import build_renderer, page_heading
render=build_renderer(ROOT,CSS,JS,ICON,TOUCH_ICON)
dimensions=json.loads((Path(__file__).parent/'image-dimensions.json').read_text())
from PIL import Image
for current in (Path(__file__).parent/'assets-overrides').glob('*.webp'):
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

for directory in ('water-world/guide','water-world/assets','water-world/west'):
 for path in (ROOT/directory).glob('*'):
  if path.suffix in ('.jpg','.webp'):
   dimensions[path.relative_to(ROOT).as_posix()]=Image.open(path).size
from home import build_home
from product import build_products
from fleet_release import package
fleet_asset=package(ROOT,asset)
from water_release import render_guide
render_guide(ROOT,render)
from poster_view import render_poster_view
render_poster_view(render, poster_preview, dimensions[poster_preview])
home=build_home(img)
render('index.html','马嘉程 - AI 产品与智能体应用','我是马嘉程，在多益网络实习，参与云端智能体的功能验证。我辅导过近千名电商学员，独立开发并上线了两款游戏。',home)

# A shared, quiet layout for every portfolio destination.
def detail_open(name): return f'<div class="detail-page detail-{name}">'
def detail_close(): return '</div>'
def detail_split(anchor,title,text,visual='',theme=''):
 return f'<section class="detail-split {theme}{" detail-copy-only" if not visual else ""}" id="{anchor}"><div class="detail-shell"><div class="detail-split-copy"><h2>{title}</h2>{text}</div>'+ (f'<div class="detail-split-media">{visual}</div>' if visual else '')+'</div></section>'
def detail_rows(anchor,title,entries):
 return f'<section class="detail-rows" id="{anchor}"><div class="detail-shell"><h2>{title}</h2><div class="detail-row-list">'+''.join(f'<article class="detail-row"><h3>{t}</h3><p>{d}</p></article>' for t,d in entries)+'</div></div></section>'
build_products(render,img,cta,poster_preview,fleet_asset)

from case_studies import build_experience
experience=build_experience(cta,detail_rows,img)
render('experience/index.html','实践经历','我在多益网络实习，验证云端智能体的功能。我也教过电商、做过直播，独立开发了两款游戏。',experience)

honor=detail_open('honor')+page_heading('荣誉','直播运营与校园服务。')
honor+=detail_split('livestream-honor','青山湖区 100 强','<p>2026 年抖音家乡荣耀季</p><div class="actions">'+cta('experience/index.html#livestream','回到直播运营经历',True)+'</div>',f'<a class="detail-certificate" aria-label="查看荣誉凭证原图" href="honor/live-honor-2026.jpeg">{img("honor/live-honor-2026.jpeg","2026 年抖音家乡荣耀季青山湖区 100 强荣誉凭证",eager=True)}</a>')
honor+=detail_split('campus-honor','校优秀学生干部','<p>2023 年，华东交通大学</p><div class="actions">'+cta('experience/index.html#education','教育经历')+'</div>')+detail_close()
render('honor/index.html','荣誉','我在直播活动和校园服务中获得的荣誉。',honor)

from contact import build_contact
render('contact/index.html','联系','我在寻找 AI 产品与智能体应用相关的工作，也考虑销售岗位。这里有我的邮箱、电话和简历。',build_contact(img,cta))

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
profile={'@context':'https://schema.org','@type':'Person','name':'马嘉程','url':origin,'description':'我就读于南昌理工学院，预计 2027 年本科毕业。我在多益网络实习，担任产品策划助理，参与云端智能体产品的功能验证。'}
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

# The language pages have native navigation and share the same CV.
from introductions import publish as publish_introductions
publish_introductions(ROOT, asset, ICON, TOUCH_ICON, dimensions)
