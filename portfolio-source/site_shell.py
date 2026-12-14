"""Shared page shell and the single cross-device navigation."""
from pathlib import Path
from html import escape
import re
from sprite_shell import CLOSE_ICON, companion


WORK_CARD_BY_DETAIL = {
 'projects/sprout-patrol/index.html': 'selected-work',
 'poster/index.html': 'field-work',
}

def copy_link(path, title):
 return (f'<div class="case-permalink" hidden><button type="button" data-copy-link="{escape(path)}" '
         f'aria-label="复制链接（{escape(title)}）"><svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true" '
         'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">'
         '<path d="M10 13a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2"/></svg>'
         '<span>复制链接</span></button><span role="status"></span></div>')


def page_heading(title, description):
 return (f'<div class="page-heading detail-shell"><h1>{escape(title)}</h1>'
         f'<p>{escape(description)}</p></div>')


def build_renderer(ROOT,CSS,JS,ICON,TOUCH_ICON):
 def glass_dock(path):
  icons = {
   'home':'<path d="m3.5 10 8.5-7 8.5 7v9a1.5 1.5 0 0 1-1.5 1.5h-4.5v-7h-6v7H5A1.5 1.5 0 0 1 3.5 19Z"/>',
   'work':'<rect x="3" y="6.5" width="18" height="14" rx="3"/><path d="M8.5 6.5V5A1.5 1.5 0 0 1 10 3.5h4A1.5 1.5 0 0 1 15.5 5v1.5M3.5 11.5a24 24 0 0 0 17 0M10 12.5v3h4v-3"/>',
   'journey':'<path d="M4 5h12a3 3 0 0 1 0 6H8a3 3 0 0 0 0 6h12M7 2 4 5l3 3m10 6 3 3-3 3"/>',
   'award':'<path d="M8 3.5h8v5a4 4 0 0 1-8 0Zm0 1H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4M12 12.5v5m-4 3h8m-7.5-3h7v3h-7Z"/>',
   'contact':'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4.5 7 7.5 6 7.5-6"/>'
  }
  entries=[('首页','index.html','home'),('作品','projects/index.html','work'),('经历','experience/index.html','journey'),('荣誉','honor/index.html','award'),('联系','contact/index.html','contact')]
  links=[]
  group_path='projects/index.html' if path.startswith('poster/') else path
  for label,href,icon in entries:
   active=group_path==href or (href!='index.html' and '#' not in href and group_path.startswith(href.removesuffix('index.html')))
   current=' aria-current="page"' if active else ''
   links.append(f'<a class="glass-dock__link" data-dock-item data-dock-link href="{href}"{current}><svg viewBox="0 0 24 24" aria-hidden="true">{icons[icon]}</svg><span>{label}</span></a>')
  initial_tone = ' data-over-media' if path == 'index.html' else ''
  return f'<nav class="glass-dock" data-glass-dock{initial_tone} aria-label="站点导航"><span class="glass-dock__lens" data-dock-lens aria-hidden="true"></span>'+''.join(links)+'</nav>'


 def render(path,title,desc,body):
  depth=len(Path(path).parts)-1; prefix='../'*depth
  scene = 'home' if path=='index.html' else 'experience' if path.startswith('experience/') else 'honor' if path.startswith('honor/') else 'contact' if path.startswith('contact/') else 'work'
  footer='<footer class="site-footer"><div class="footer-bottom"><span aria-hidden="true">✦</span>　© 2026　马嘉程</div></footer>'
  dialogs=f'<dialog id="image-dialog" class="image-dialog" aria-label="作品与照片大图"><button type="button" class="dialog-close" data-dialog-close aria-label="关闭大图">{CLOSE_ICON}</button><img data-dialog-image loading="lazy" decoding="async" src="assets/portrait-white-960.b8bfe698eef3.webp" alt="马嘉程证件照" width="960" height="960"/></dialog>'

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
  if(!['/','/experience/','/projects/','/projects/sprout-patrol/','/poster/','/honor/','/contact/'].includes(path)){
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
  # Keep the original poster and its download clear of floating controls.
  search = '' if path=='poster/view.html' else companion()
  doc=f'<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"/>{transition}<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"/><title>{title if path=="index.html" else title+"｜马嘉程"}</title><meta name="description" content="{desc}"/><meta property="og:title" content="{title if path=="index.html" else title+"｜马嘉程"}"/><meta property="og:description" content="{desc}"/><meta name="theme-color" content="#08182e"/><link rel="canonical" href="https://majiacheng619-collab.github.io/{"" if path=="index.html" else path.replace("index.html","")}"/><link rel="icon" href="{ICON}" type="image/svg+xml"/><link rel="apple-touch-icon" href="{TOUCH_ICON}"/><link rel="stylesheet" href="{CSS}"/><script defer src="{JS}"></script></head><body class="{'home-page' if path=='index.html' else 'inner-page'}" data-portfolio-ui="36" data-atmosphere="{scene}"><a class="skip-link" href="#main">跳转到正文</a><main id="main" tabindex="-1">{body}{footer}</main>{dialogs}{glass_dock(path)}{search}</body></html>'
  if path!='index.html':
   brand=f'<div class="studio-site-brand"><a href="index.html"><span class="night-emblem" aria-hidden="true">✦</span> 马嘉程</a><span>JIACHENG MA</span></div>'
   work_card=WORK_CARD_BY_DETAIL.get(path)
   return_link=(f'<div class="work-return detail-shell"><a class="work-return-link" '
                f'href="projects/index.html#{work_card}">返回作品台</a></div>') if work_card else ''
   doc=doc.replace('<main id="main" tabindex="-1">',f'<main id="main" tabindex="-1"><div class="night-sky" aria-hidden="true"><div class="horizon"><canvas></canvas></div></div>{brand}{return_link}')
  doc=doc.replace('</head>', '<meta name="robots" content="noindex,follow"/><meta name="color-scheme" content="dark"/><meta name="format-detection" content="telephone=no"/> <meta property="og:locale" content="zh_CN"/></head>')
  doc=doc.replace(f'{footer}</main>',f'</main>{footer}')
  ambient='<div class="ambient-field" aria-hidden="true"></div>'
  doc=doc.replace('<a class="skip-link"',ambient+'<a class="skip-link"')
  canonical=re.search(r'<link rel="canonical" href="([^"]+)"',doc).group(1)
  doc=doc.replace('</head>',f'<meta property="og:url" content="{canonical}"/><meta property="og:image" content="https://majiacheng619-collab.github.io/assets/portrait-white-960.b8bfe698eef3.webp"/></head>')
  def relative(match):
   attr,value=match.groups()
   return f'{attr}="{value if re.match(r"^(?:https?:|mailto:|tel:|#|data:)",value) else prefix+value}"'
  doc=re.sub(r'(href|src|poster)="([^"]+)"',relative,doc)
  target=ROOT/path; target.parent.mkdir(parents=True,exist_ok=True); target.write_text(doc)
  return doc

 return render
