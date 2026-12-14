"""我用同一份作品资料组织首页、作品台与详情。"""
from html import escape
from device_frames import device_frame
from site_shell import copy_link

WORKS = {
    'product': dict(anchor='selected-work', title='萌芽保卫队', kind='网页游戏',
                    summary='我把花园做成了一张立体棋盘。手里的阳光只够做一件事时，你会种下新芽，还是让老朋友开花？',
                    role='我独立策划玩法，用 Codex 辅助开发，并测试了新手引导、关卡进度和存档。',
                    detail='projects/sprout-patrol/index.html', proof='game/index.html', proof_label='开始游戏'),
    'field': dict(anchor='field-work', title='面包挑战', kind='活动策划',
                  summary='我和朋友在南昌街头办过面包挑战。路人停下来的时间很短，我把参加费用、玩法和奖励写在同一张海报上。',
                  role='我参与制定规则、准备物料，并根据人流调整摊位。',
                  detail='poster/index.html', proof='poster/poster.png', proof_label='打开海报原件'),
}


def work_image(key, img, poster_preview, game_evidence, compact_hardware=None):
    specs = {
        'product': (game_evidence, '萌芽保卫队实际游戏画面'),
        'field': (poster_preview, '面包挑战现场使用的宣传海报'),
    }
    path, alt = specs[key]
    image = img(path, alt)
    return device_frame(image, "ipad", compact=compact_hardware) if key == "product" else image


def workbench(img, cta, poster_preview, compact_hardware=None):
    order = ('product', 'field')
    highlights = {
        'product': ('3D 塔防', '4 个世界', '20 个关卡'),
        'field': ('南昌街头', '19.9 元一次', 'A3 海报'),
    }
    items = []
    for key in order:
        entry = WORKS[key]
        artwork = work_image(key, img, poster_preview, 'assets/garden-current-home.webp', compact_hardware)
        if key == 'field':
            actions = cta('poster/view.html', '查看现场海报') + cta(entry['detail'], '查看活动案例', True)
        else:
            actions = cta(entry['proof'], entry['proof_label']) + cta(entry['detail'], '看策划与交付', True)
        items.append(f'''<article class="studio-panel studio-panel-{key}" id="preview-panel-{key}" role="tabpanel"
 aria-labelledby="preview-tab-{key}" data-studio-panel="{key}">
 <div class="studio-panel-copy"><p class="project-kicker">{entry['kind']}</p>
  <h3>{entry['title']}</h3><p>{entry['summary']}</p>
  <ul class="work-highlights">{''.join(f'<li>{value}</li>' for value in highlights[key])}</ul>
  <div class="actions">{actions}</div>
 </div>
 <a class="story-art story-art-{key} studio-panel-media" href="{entry['detail']}" aria-label="了解《{entry['title']}》">{artwork}</a>
 </article>''')
    tabs = ''.join(f'<button type="button" role="tab" id="preview-tab-{key}" aria-controls="preview-panel-{key}" '
                   f'aria-selected="{str(i == 0).lower()}" tabindex="{0 if i == 0 else -1}" data-studio-tab="{key}">'
                   f'{WORKS[key]["title"]}</button>' for i, key in enumerate(order))
    return f'''<section class="studio-preview story-home premium-shell" id="selected-work" tabindex="-1" aria-labelledby="preview-title">
 <div class="studio-preview-heading"><h2 id="preview-title"><span class="section-number" aria-hidden="true">01</span>代表作品</h2><a class="section-link" href="projects/index.html">浏览全部作品</a></div>
 <div class="studio-workbench" data-studio-preview>
  <div class="studio-workbench-top"><div class="studio-tabs" role="tablist" aria-label="切换代表作品" hidden>{tabs}</div></div>
  {''.join(items)}
 </div>
 </section>'''


def catalogue(img, cta, poster_preview):
    items = []
    for key, entry in WORKS.items():
        artwork = work_image(key, img, poster_preview, 'assets/garden-current-play.webp')
        art = ' work-art' if key == 'product' else ''
        reveal = ' data-gallery-reveal' if key == 'product' else ''
        heading = f'work-title-{key}'
        entry_label = {'product': '查看策划与交付', 'field': '看活动与原始物料'}[key]
        items.append(f'''<article class="work-card work-hub-card story-card story-card-{key}" id="{entry['anchor']}" tabindex="-1" aria-labelledby="{heading}">
 <figure class="work-hub-media story-art story-art-{key}{art}"{reveal}>{artwork}</figure>
 <div class="work-copy"><div class="case-byline"><p class="work-meta">{entry['kind']}</p>{copy_link(entry['detail'], entry['title'])}</div>
  <h2 id="{heading}">{entry['title']}</h2><p class="story-summary">{entry['summary']}</p>
  <p class="story-role">{entry['role']}</p>
  <div class="actions">{cta(entry['detail'], entry_label)}{cta(entry['proof'], entry['proof_label'], True)}</div>
 </div></article>''')
    return '<section class="work-gallery work-hub story-grid detail-shell" aria-label="作品与项目">' + ''.join(items) + '</section>'


def detail_guide(key, links, career=None):
    entry = WORKS[key]
    actions = ''.join(f'<a href="#{escape(anchor)}">{escape(label)}</a>' for anchor, label in links)
    if career:
        actions += f'<a href="{escape(career, quote=True)}">对应实践经历</a>'
    return f'''<div class="story-guide detail-shell" aria-label="本作品导览">
 <p>{entry['role']}</p><div class="story-jumps">{actions}</div>
 </div>'''
