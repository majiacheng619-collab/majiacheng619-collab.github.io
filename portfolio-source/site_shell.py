"""Shared page shell and the single cross-device navigation."""
from pathlib import Path
from html import escape
import re
from sprite_shell import companion
from navigation import SCREENS, mainbar, directory, WATER, GARDEN, HOME, WORK, FIELD, CAREER, GUIDE


def copy_link(path, title):
 return (f'<div class="case-permalink" hidden><button type="button" data-copy-link="{escape(path)}" '
         f'aria-label="复制链接（{escape(title)}）"><svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" '
         'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">'
         '<path d="M10 13a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2"/></svg>'
         '<span>复制链接</span></button><span role="status"></span></div>')


def page_heading(title, description, tail=''):
 closing=f'<span>{escape(tail)}</span>' if tail else ''
 return (f'<div class="page-heading detail-shell"><h1>{escape(title)}</h1>'
         f'<p>{escape(description)}{closing}</p></div>')


def build_renderer(ROOT,CSS,JS,ICON,TOUCH_ICON):
 def render(path,title,desc,body,*,stylesheet=None):
  depth=len(Path(path).parts)-1; prefix='../'*depth
  scene = 'home' if path=='index.html' else 'experience' if path.startswith('experience/') else 'honor' if path.startswith('honor/') else 'contact' if path.startswith('contact/') else 'work'
  footer=directory(path)
  # Declare cross-page transitions before external CSS arrives. The old viewport's
  # snapshot cannot be used after a resize. Keep the new document visible then.
  transition = r'''<style>@media(prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}</style>
<script>
// Only documents using this shell participate. Standalone pages (game,
// full-size poster) open without a snapshot.
addEventListener('pageswap',event=>{
  const url=event.activation?.entry?.url;
  if(!event.viewTransition||!url)return;
  const path=new URL(url).pathname.replace(/index[.]html$/,'');
  if(!['/','/experience/','/projects/','/projects/sprout-patrol/','/projects/mad-water/','/projects/mad-water/screens/','/water-world/brief.html','/poster/','/honor/','/contact/'].includes(path)){
    event.viewTransition.skipTransition();
  }
});
addEventListener('pagereveal',event=>{
  const transition=event.viewTransition;
  if(!transition)return;
  transition.ready.catch(error=>{
    if(error.name==='InvalidStateError'&&/viewport size changed/i.test(error.message)){
      transition.skipTransition();
      return;
    }
    if(error.name!=='AbortError')throw error;
  });
});
</script>'''
  search=companion()
  title=escape(title if path==HOME else title+' - 马嘉程')
  dark=path in (WATER, SCREENS, GUIDE)
  classes='home-page' if path==HOME else 'inner-page'
  if path==WORK:
   classes+=' catalog-page'
  if path in (WATER, GARDEN, FIELD, SCREENS, GUIDE):
   classes+=' product-page'
  if dark:
   classes+=' dark-product'
  canonical='https://majiacheng619-collab.github.io/' + path.removesuffix('index.html')
  artwork={HOME:'assets/story-course.webp', WORK:'assets/story-course-kit.webp', CAREER:'assets/story-lesson.webp',
           GARDEN:'assets/story-sprouts.webp', SCREENS:'water-world/guide/inlet.jpg', WATER:'assets/story-night.webp',
           FIELD:'assets/story-toast.webp', GUIDE:'water-world/west/rush0.webp'}
  share=artwork.get(path,'assets/portrait-white-960.b8bfe698eef3.webp')
  preload=f'<link rel="preload" as="image" href="{share}" fetchpriority="high"/>' if path in (HOME,WORK,FIELD) else ''
  if path==WATER:
   preload='<link rel="preload" as="image" media="(max-width:734px)" href="assets/story-night-mobile.webp" fetchpriority="high"/><link rel="preload" as="image" media="(min-width:735px)" href="assets/story-night.webp" fetchpriority="high"/>'
  # Share cards are separate from the high-priority image painted on screen.
  # The personal card omits the ID photo and contact details.
  share_meta=''
  share_alt={GARDEN:'萌芽保卫队里的花朵和幼芽',WATER:'橙色港务拖船与金属 MAD 字样',
             FIELD:'十片吐司',GUIDE:'狂疯水世界港口场景',SCREENS:'狂疯水世界港口实机画面',
             WORK:'电商课程的蓝色套盒与手册概念图'}.get(path)
  if not share_alt:
   share='assets/story-profile.jpg'
   share_alt='马嘉程，AI 产品与智能体应用'
   share_meta=('\n<meta property="og:image:type" content="image/jpeg"/>'
               '\n<meta property="og:image:width" content="1200"/>'
               '\n<meta property="og:image:height" content="630"/>')
  extra_css=f'<link rel="stylesheet" href="{stylesheet}"/>' if stylesheet else ''
  if re.search(r'</?(?:!doctype|html|head|body|main)\b', body, flags=re.I):
   raise ValueError('Expected a content fragment without document or main tags for '+path)
  doc=f"""<!doctype html>
<html lang="zh-CN" class="no-js">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"/>
<title>{title}</title>
<meta name="description" content="{escape(desc)}"/>
<meta name="theme-color" content="{'#000000' if dark else '#fafafc'}"/>
<meta name="color-scheme" content="light"/>
<meta name="format-detection" content="telephone=no"/>
<meta name="robots" content="noindex,follow"/>
<meta name="application-name" content="马嘉程"/>
<meta name="apple-mobile-web-app-title" content="马嘉程"/>
<meta property="og:site_name" content="马嘉程"/>
<meta property="og:locale" content="zh_CN"/>
<meta property="og:type" content="website"/>
<meta property="og:title" content="{title}"/>
<meta property="og:description" content="{escape(desc)}"/>
<meta property="og:url" content="{canonical}"/>
<meta property="og:image" content="https://majiacheng619-collab.github.io/{share}"/>
<meta property="og:image:alt" content="{share_alt}"/>{share_meta}
<meta name="twitter:card" content="summary_large_image"/>
<link rel="canonical" href="{canonical}"/>
<link rel="icon" href="favicon.ico?v={Path(ICON).stem.split('.')[-1]}" sizes="16x16 32x32 48x48"/>
<link rel="icon" href="{ICON}" type="image/svg+xml" sizes="any"/>
<link rel="mask-icon" href="{ICON}" color="#1d1d1f"/>
<link rel="apple-touch-icon" sizes="180x180" href="{TOUCH_ICON}"/>
{preload}
{transition}
<link rel="stylesheet" href="{CSS}"/>
{extra_css}
<script defer src="{JS}"></script>
</head>
<body class="{classes}" data-portfolio-ui="39" data-atmosphere="{scene}">
<a class="skip-link" href="#main">跳转到正文</a>
{mainbar(path)}
{search}
<main id="main" tabindex="-1">{body}</main>
{footer}

</body></html>"""
  def relative(match):
   attr,value=match.groups()
   return f'{attr}="{value if re.match(r"^(?:https?:|mailto:|tel:|#|data:)",value) else prefix+value}"'
  doc=re.sub(r'(href|src|poster|srcset|data-module|data-film|data-fallback|data-cover)="([^"]+)"',relative,doc)
  target=ROOT/path; target.parent.mkdir(parents=True,exist_ok=True); target.write_text(doc)
  return doc

 return render
