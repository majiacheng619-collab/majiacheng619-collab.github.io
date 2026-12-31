"""One link inventory supplies the main bar, both levels of its menu and the directory."""
from html import escape

from identity import MARK
from water_links import TAPTAP

HOME = 'index.html'
WORK = 'projects/index.html'
WATER = 'projects/mad-water/index.html'
SCREENS = 'projects/mad-water/screens/index.html'
GARDEN = 'projects/sprout-patrol/index.html'
FIELD = 'poster/index.html'
CAREER = 'experience/index.html'
AWARD = 'honor/index.html'
CONTACT = 'contact/index.html'
PLAY = 'water-world/'
GUIDE = PLAY + 'brief.html'
TOWER = 'game/index.html'
POSTER = 'poster/view.html'

FEATURED = (('电商知识付费', CAREER+'#ecommerce'), ('直播运营', CAREER+'#livestream'))
CASES = FEATURED + (('宿舍打印店', CAREER+'#printing'), ('韩式炸鸡店', CAREER+'#store'),
                    ('街头活动', CAREER+'#field'), ('游戏策划', CAREER+'#digital-work'))
GROUPS = (
 ('journey', '实践经历', CAREER, (
    ('实践经历', FEATURED + (('多益网络实习', CAREER+'#internship'),) + CASES[2:]),
    ('个人信息', [('全部经历', CAREER), ('求职方向', CAREER+'#roles'), ('教育经历', CAREER+'#education'), ('工具与方法', CAREER+'#skills')]),
    ('更多信息', [('个人简介', 'about/'), ('荣誉', AWARD), ('联系方式', CONTACT)]),
 )),
 ('work', '作品', WORK, (
    ('浏览作品', [('全部作品', WORK), ('电商课程', CAREER+'#ecommerce'), ('狂疯水世界', WATER), ('萌芽保卫队', GARDEN), ('面包挑战', FIELD)]),
    ('直接体验', [('玩狂疯水世界', PLAY), ('玩萌芽保卫队', TOWER), ('查看现场海报', POSTER)]),
    ('探索游戏', [('玩法手册', GUIDE), ('实机画面', SCREENS), ('游戏对比', WORK+'#compare'), ('TapTap 详情', TAPTAP)]),
 )),
 ('award', '荣誉', AWARD, (
    ('荣誉', [('全部荣誉', AWARD), ('直播荣誉', AWARD+'#livestream-honor'), ('校园荣誉', AWARD+'#campus-honor')]),
    ('相关经历', [('直播运营', CAREER+'#livestream'), ('教育经历', CAREER+'#education')]),
 )),
 ('contact', '联系', CONTACT, (
    ('联系马嘉程', [('联系方式', CONTACT), ('发送邮件', 'mailto:19870043434@163.com'), ('拨打电话', 'tel:19870043434')]),
    ('求职信息', [('个人简介', 'about/'), ('求职方向', CAREER+'#roles'), ('代表作品', WORK)]),
 )),
)

def line_icon(path, size=20, stroke=1.6):
    return (f'<svg aria-hidden="true" focusable="false" width="{size}" height="{size}" viewBox="0 0 24 24" '
            f'fill="none" stroke="currentColor" stroke-width="{stroke}" stroke-linecap="round" stroke-linejoin="round">'
            f'<path d="{path}"/></svg>')

BACK = line_icon('m15 3-9 9 9 9', 21, 2)
NEXT = line_icon('m9 5 7 7-7 7', 16, 2)
DOWNLOAD = line_icon('M12 3v13m-5-5 5 5 5-5M4 16v4h16v-4', 20, 1.5)
SEARCH = line_icon('M16.5 9.8a6.7 6.7 0 1 1-13.4 0 6.7 6.7 0 1 1 13.4 0Zm-1.9 4.8 6.3 6.3', 20, 1.55)
PRIMARY = (HOME, CAREER, WORK, AWARD, CONTACT)

def link(name, href, cls='', *, context=''):
    attrs = f' class="{cls}"' if cls else ''
    if context:
        attrs+=f' aria-label="{escape(name)}，{escape(context)}"'
    if href==TAPTAP:
        attrs+=' target="_blank" rel="noopener noreferrer"'
    if href.endswith('.zip'):
        attrs+=' download'
    text=escape(name)
    if cls.startswith('button primary ') and context:
        text=f'<span class="button-face">{text}</span>'
    return f'<a href="{href}"{attrs}>{text}</a>'

def current(path):
    if path.startswith(('projects/', 'poster/')) or path==GUIDE:
        return WORK
    return path

def mainbar(path):
    def attrs(href):
        if href not in PRIMARY:
            return ''
        return ' data-dock-item data-dock-link' + (' aria-current="page"' if current(path)==href else '')
    bar = [link(title, dest, 'globalnav-feature') for title, dest in FEATURED]
    panels = []
    for key, name, url, cols in GROUPS:
        bar.append(f'''<div class="globalnav-item" data-category="{key}">
<a class="globalnav-link" href="{url}"{attrs(url)}>{name}</a>
<button type="button" class="globalnav-submenu-trigger" aria-controls="nav-{key}" aria-label="{name}菜单" aria-expanded="false" hidden>{name}{NEXT}</button></div>''')
        body = ''.join(f'<div class="globalnav-group"><h2>{title}</h2>' +
                       ''.join(link(text,href) for text,href in links)+'</div>' for title,links in cols)
        panels.append(f'<section class="globalnav-panel" aria-label="{name}" id="nav-{key}" hidden><div class="globalnav-columns">{body}</div></section>')

    action = (f'<a class="mast-action" href="resume.pdf" download="马嘉程-个人简历.pdf" aria-label="下载简历" title="下载简历">{DOWNLOAD}</a>'
              if path not in ('404.html', POSTER, CONTACT) else
              f'<a class="mast-action" href="mailto:19870043434@163.com" aria-label="发邮件">{line_icon("M3 5H21V19H3ZM3 6l9 7 9-7")}</a>')
    return f'''<header id="globalheader" class="site-mast">
<nav id="globalnav" class="globalnav" data-glass-dock aria-label="站点导航">
 <div class="globalnav-content">
  <a class="site-owner" href="{HOME}" aria-label="马嘉程首页"{attrs(HOME)}>{MARK}<span>马嘉程</span></a>
  <div class="globalnav-list" id="globalnav-list">{''.join(bar)}</div>
  <div class="mast-tools">
   <button type="button" class="globalnav-search" aria-label="搜索本站" data-open-companion hidden>{SEARCH}</button>
   {action}
   <button type="button" class="globalnav-menutrigger" aria-label="打开菜单" aria-controls="globalnav-list" aria-expanded="false" hidden>
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20"><path d="M3 7h14"/><path d="M3 13h14"/></svg><span class="nav-done">完成</span></button>
  </div>
 </div>
 <button class="globalnav-return" type="button" aria-label="返回主菜单" hidden>{BACK}<span>返回</span></button>
 <div class="globalnav-submenus">{''.join(panels)}</div>
</nav>
<div class="globalnav-curtain" hidden></div>
</header>'''

INDEX = (
    ('实践经历', FEATURED + (('多益网络实习', CAREER+'#internship'),) + CASES[2:4]),
    ('作品', [('所有作品', WORK), ('狂疯水世界', WATER), ('萌芽保卫队', GARDEN), ('面包挑战', FIELD)]),
    ('体验', [('网页试玩', PLAY), ('TapTap 详情', TAPTAP), ('玩法手册', GUIDE), ('花园塔防', TOWER), ('活动海报', POSTER)]),
    ('关于我', [('个人简介', 'about/'), ('求职方向', CAREER+'#roles'), ('教育经历', CAREER+'#education'), ('荣誉', AWARD), ('联系', CONTACT)]),
)
def directory(path):
    trail = ''
    if path!=HOME:
        names={url:title for _,title,url,_ in GROUPS}
        names.update({WATER:'狂疯水世界', GARDEN:'萌芽保卫队', FIELD:'面包挑战', SCREENS:'实机画面', GUIDE:'玩法手册'})
        name=names.get(path,'现场海报' if path==POSTER else '页面未找到')
        parent=('<a href="'+WORK+'">作品</a>'+NEXT) if current(path)==WORK and path!=WORK else ''
        if path in (SCREENS,GUIDE):parent+=link('狂疯水世界',WATER)+NEXT
        trail = f'<div class="site-crumb"><a href="{HOME}" aria-label="马嘉程首页">{MARK}</a>{NEXT}{parent}<span>{name}</span></div>'
    columns=''.join(f'<details open><summary>{title}{NEXT}</summary><div>'+''.join(link(t,u) for t,u in rows)+'</div></details>' for title,rows in INDEX)
    return f'''<footer class="site-footer"><div class="footer-content">{trail}
<div class="footer-directory">{columns}</div>
<p class="footer-contact"><a href="mailto:19870043434@163.com">19870043434@163.com</a></p>
<div class="footer-bottom"><span>Copyright © 2026 马嘉程</span><a href="{HOME}">首页</a></div>
</div></footer>'''
