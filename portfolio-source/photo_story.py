"""A single index of on-device shots, linked from the portfolio and the guide."""
from html import escape
from navigation import BACK, NEXT, WATER, PLAY, SCREENS, GUIDE, link

FRAMES = (
    ('inlet', '泅渡靠岸', '水面视角下的拖船修造厂和登岸入口',
     '没买船也能出发。沿着码头游到修造厂，靠近黄色扶梯，登岸。', 'first-run'),
    ('firstloot', '搜查工具箱', '入口工具箱的搜查面板和陶瓷保险丝',
     '等搜查完成，把陶瓷保险丝放进安全箱。即使撤离失败，也能带回箱里的物资。', 'first-run'),
    ('rescue', '南堤接应', '两盏绿灯之间的接应船',
     '第一次从修造厂原路下水，向南堤的两盏绿灯游过去。在撤离区停稳 4 秒。', 'first-run'),
    ('carry', '出发整备', '枪械、胸挂、口袋、背包和安全箱分开显示的整备界面',
     '把常用物资放在胸挂或口袋里。选好武器后，看看随身重量和背包剩余容积。', 'loadout'),
    ('land', '港区探索', '从码头进入修造厂时的第一人称视角',
     '集装箱之间的通道很窄。搜查时留意脚步声，移动或受伤都会中断搜查。', 'district-map'),
    ('sea', '海上航行', '驾驶船只穿过外港水面',
     '有了船舱，就能把重货吊上甲板。船速会随载重下降，记得给返航留出时间。', 'hull-title'),
)

def url(key):
    return f'{SCREENS}#{key}'

def build_photos(render,img):
    frames=[]
    for i,(k,label,alt,caption,target) in enumerate(FRAMES):
        src=f'water-world/guide/{k}.jpg'
        frames.append(f'''<figure class="story-frame" id="{k}" data-photo>
<a class="photo-original" href="{src}" aria-label="打开原图，{label}">{img(src,alt,'photo-still',eager=i==0)}</a>
<figcaption><div><h2>{label}</h2><p>{escape(caption)}</p></div>
<a class="more" href="{GUIDE}#{target}">查看玩法{NEXT}</a></figcaption>
</figure>''')
    pages=''.join(f'<a href="#{k}" class="photo-thumb" title="{name}" aria-label="{name}">'
                  f'{img("water-world/guide/"+k+".jpg","")}</a>' for k,name,*_ in FRAMES)
    body=f'''<article id="gallery" class="photo-story" aria-labelledby="album-title">
  <div class="photo-head"><a href="{WATER}#screens" data-photo-return>{BACK}<span>游戏介绍</span></a>
   <h1 id="album-title">实机画面</h1>{link('试玩',PLAY,'buy')}</div>
  <div class="photo-sequence">{''.join(frames)}</div>
  <div class="photo-navigation">
    <button type="button" id="gallery-prev" aria-label="上一张" hidden>{BACK}</button>
    <div class="photo-thumbs">{pages}</div>
    <span class="photo-caption" role="status" aria-live="polite"></span>
    <button type="button" id="gallery-next" aria-label="下一张" hidden>{NEXT}</button>
  </div></article>'''
    render(SCREENS,'狂疯水世界实机画面','从泅渡登岸、搜查到带着战利品撤离。用六张实机画面看一趟港口行动。',body)

