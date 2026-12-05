"""我用同一份作品资料组织首页、作品台与详情。"""
from html import escape
from device_frames import device_frame

WORKS = {
    'product': dict(anchor='selected-work', title='萌芽保卫队', kind='网页游戏',
                    summary='从植物成长机制出发，做成一款可以直接玩的塔防游戏。',
                    role='我独立负责玩法策划、需求拆解与验收，代码由 Codex 辅助实现。',
                    detail='projects/sprout-patrol/index.html', proof='game/index.html', proof_label='开始游戏'),
    'ice': dict(anchor='ice-cathedral', title='冰之圣殿', kind='实时 3D',
                summary='科考船穿过蓝色冰川，鲸鱼在极光下跃出海面。',
                role='这个作品收录了可操作的实时场景，以及同一场景制作的 25 秒影片。',
                detail='ice/index.html', proof='index.html#introduction', proof_label='看作品影片'),
    'field': dict(anchor='field-work', title='面包挑战', kind='活动策划',
                  summary='把街头挑战的收费、玩法和奖励放到一张现场海报上。',
                  role='我与朋友共同筹备，参与规则设计、物料准备与现场执行。',
                  detail='poster/index.html', proof='poster/poster.png', proof_label='打开海报原件'),
}


def work_image(key, img, media, poster_preview, game_evidence, compact_hardware=None):
    specs = {
        'product': (game_evidence, '萌芽保卫队实际游戏画面'),
        'ice': (media['storyPoster'], '冰之圣殿：极光下航行的科考船'),
        'field': (poster_preview, '面包挑战现场使用的宣传海报'),
    }
    path, alt = specs[key]
    image = img(path, alt)
    return device_frame(image, "ipad", compact=compact_hardware) if key == "product" else image


def workbench(img, cta, media, poster_preview, compact_hardware=None):
    order = ('product', 'field', 'ice')
    items = []
    for key in order:
        entry = WORKS[key]
        artwork = work_image(key, img, media, poster_preview, 'assets/garden-current-home.webp', compact_hardware)
        if key == 'ice':
            actions = cta(entry['detail'], '进入实时场景') + cta(entry['proof'], entry['proof_label'], True)
        elif key == 'field':
            actions = cta('poster/view.html', '查看现场海报') + cta(entry['detail'], '查看活动案例', True)
        else:
            actions = cta(entry['proof'], entry['proof_label']) + cta(entry['detail'], '看策划与交付', True)
        items.append(f'''<article class="studio-panel studio-panel-{key}" id="preview-panel-{key}" role="tabpanel"
 aria-labelledby="preview-tab-{key}" data-studio-panel="{key}">
 <div class="studio-panel-copy"><p class="project-kicker">{entry['kind']}</p>
  <h3>{entry['title']}</h3><p>{entry['summary']}</p>
  <div class="actions">{actions}</div>
 </div>
 <figure class="story-art story-art-{key} studio-panel-media">{artwork}</figure>
 </article>''')
    tabs = ''.join(f'<button type="button" role="tab" id="preview-tab-{key}" aria-controls="preview-panel-{key}" '
                   f'aria-selected="{str(i == 0).lower()}" tabindex="{0 if i == 0 else -1}" data-studio-tab="{key}">'
                   f'{WORKS[key]["title"]}</button>' for i, key in enumerate(order))
    return f'''<section class="studio-preview story-home premium-shell" id="selected-work" tabindex="-1" aria-labelledby="preview-title">
 <div class="studio-preview-heading"><h2 id="preview-title">代表作品</h2><a class="section-link" href="projects/index.html">浏览全部作品</a></div>
 <div class="studio-workbench" data-studio-preview>
  <div class="studio-workbench-top"><div class="studio-tabs" role="tablist" aria-label="切换代表作品" hidden>{tabs}</div></div>
  {''.join(items)}
 </div>
 </section>'''


def catalogue(img, cta, media, poster_preview):
    items = []
    for key, entry in WORKS.items():
        artwork = work_image(key, img, media, poster_preview, 'assets/garden-current-play.webp')
        art = ' work-art' if key == 'product' else ''
        reveal = ' data-gallery-reveal' if key == 'product' else ''
        heading = f'work-title-{key}'
        entry_label = {'product': '查看策划与交付', 'ice': '进入冰之圣殿', 'field': '看活动与原始物料'}[key]
        items.append(f'''<article class="work-card work-hub-card story-card story-card-{key}" id="{entry['anchor']}" tabindex="-1" aria-labelledby="{heading}">
 <figure class="work-hub-media story-art story-art-{key}{art}"{reveal}>{artwork}</figure>
 <div class="work-copy"><p class="work-meta">{entry['kind']}</p>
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
