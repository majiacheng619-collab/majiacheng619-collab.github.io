"""My public introduction in four languages, shared by GitHub and the website."""
from dataclasses import dataclass
from html import escape
from pathlib import Path

from identity import MARK

ROOT = Path(__file__).resolve().parent.parent
ORIGIN = 'https://majiacheng619-collab.github.io/'
ART = 'portfolio-source/assets-overrides/'
DESTINATIONS = (
    ('experience/#ecommerce', 'course-kit'),
    ('experience/#livestream', 'microphone'),
    ('water-world/', 'vessel'),
    ('game/', 'sprouts'),
)


@dataclass(frozen=True)
class Profile:
    lang: str
    label: str
    name: str
    hello: str
    work: str
    goal: str
    actions: tuple[str, str, str, str]
    language: str
    projects: str
    stories: tuple[tuple[str, str], ...]

    @property
    def path(self):
        return 'about/' if self.lang == 'zh-Hans' else 'about/' + self.lang.lower() + '/'

    @property
    def filename(self):
        return 'README.md' if self.lang == 'zh-Hans' else f'README.{self.lang}.md'


PROFILES = (
    Profile(
        'zh-Hans', '简体中文', '马嘉程', '我是马嘉程。',
        '我在多益网络实习，担任产品策划助理。我根据用户反馈，核对云端智能体的功能改动是否解决了实际问题。',
        '我预计 2027 年本科毕业，想做 AI 产品和智能体应用，也考虑销售岗位。',
        ('个人网站', '下载简历', '联系我', '开发说明'),
        '选择语言', '我的经历与作品',
        (
            ('电商知识付费', '我从教几位同学开店起步，后来辅导了近千名学员。学员盈利后，我才收 288 元学费。'),
            ('抖音直播', '我常从观众的私信和群聊里找选题。有一场直播，我播了约一小时，曝光超过 30 万次。'),
            ('狂疯水世界', '我独立策划、开发并运营这款海陆搜撤游戏。带走一块 12.5 公斤的金砖，还是轻装撤离？我让玩家自己选。'),
            ('萌芽保卫队', '我设计了 20 道关卡。幼芽长成要 40 秒。下一份阳光，可以用来补种，也可以让成株开花。'),
        )),
    Profile(
        'en', 'English', 'Jiacheng Ma', 'I’m Jiacheng Ma.',
        'I’m a product planning intern at Duoyi Network. I use customer feedback to test fixes and new features for cloud-based AI agents.',
        'I expect to graduate in 2027. I’m looking for an AI product role focused on agents, and I’m open to sales.',
        ('Portfolio', 'Résumé in Chinese', 'Contact me', 'Build notes in Chinese'),
        'Choose a language', 'Selected work',
        (
            ('Teaching e-commerce', 'I started by helping a few classmates open online stores. I went on to coach nearly 1,000 people, charging ¥288 only after a store turned a profit.'),
            ('Livestreaming on Douyin', 'I used messages from viewers to plan my next stream. One of my streams drew over 300,000 impressions in about an hour.'),
            ('Mad Water World', 'I designed and built this extraction game and now run it myself. Is a 12.5 kg gold bar worth a slower escape? I leave that call to the player.'),
            ('Sprout Patrol', 'I designed 20 levels around a 40-second growth cycle. Players can spend their sunlight on a new seedling or help a mature plant bloom.'),
        )),
    Profile(
        'zh-Hant', '繁體中文', '馬嘉程', '我是馬嘉程。',
        '我在多益網絡實習，擔任產品策劃助理。我依照使用者回報的步驟，確認雲端智能體的功能調整是否解決了實際問題。',
        '我預計在 2027 年大學畢業，想投入 AI 產品和智能體應用開發，也考慮業務工作。',
        ('個人網站', '下載簡歷', '聯絡我', '開發說明'),
        '選擇語言', '我的經歷與作品',
        (
            ('電商教學', '我從教幾位同學開網店開始，後來輔導了近千名學員。等學員獲利後，我才收取人民幣 288 元的學費。'),
            ('抖音直播', '我常從觀眾的私訊和群組對話中找靈感。有一場直播，我播了約一小時，曝光超過 30 萬次。'),
            ('狂瘋水世界', '我獨立策劃、開發並營運這款遊戲。為了一塊重 12.5 公斤的金磚，值得放慢撤離的腳步嗎？'),
            ('萌芽保衛隊', '我設計了 20 道關卡。幼芽長成需要 40 秒。下一份陽光，可以用來補種，也可以讓成株開花。'),
        )),
    Profile(
        'ja', '日本語', '馬嘉程', '馬嘉程です。',
        '私は多益網絡のプロダクト企画インターンです。利用者の声をもとに、クラウド型 AI エージェントの機能改善や不具合の修正を検証しています。',
        '2027 年に大学を卒業する予定です。AI エージェントを中心に、AI 製品の企画を志望しています。営業職にも関心があります。',
        ('ポートフォリオ', '履歴書（中国語）', '連絡先', '開発メモ（中国語）'),
        '言語を選ぶ', '私の活動と作品',
        (
            ('ネットショップ開業講座', '私が最初に開業を手伝ったのは数人の同級生でした。これまでの受講者は約 1,000 人。お店に利益が出てから、受講料として 288 元をいただきました。'),
            ('抖音でのライブ配信', '私は視聴者から届いたメッセージを次の配信に生かしました。最も反響のあった回は、約 1 時間で 30 万回を超える表示を記録しました。'),
            ('狂疯水世界', '私が一人で企画、開発し、運営しているゲームです。重さ 12.5 kg の金塊を持ち帰るか、身軽なまま脱出を急ぐか。プレイヤーに選択を委ねました。'),
            ('萌芽保卫队', '私は苗が育つまでの 40 秒を軸に、全 20 ステージを設計しました。集めた光で新しい苗を植えるか、育った株に花を咲かせるかを選びます。'),
        )),
)


def readme(profile):
    home, cv, contact, build = profile.actions
    languages = '　'.join(f'<b>{p.label}</b>' if p == profile else
                         f'<a href="{p.filename}">{p.label}</a>' for p in PROFILES)
    stories = '\n\n'.join(
        f'### [{title}]({ORIGIN}{path})\n\n{copy}'
        for (title, copy), (path, _) in zip(profile.stories, DESTINATIONS, strict=True)
    )
    return f'''<p align="center">{languages}</p>

<a href="{ORIGIN}{profile.path}">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="{ART}story-mark-dark.webp">
    <img src="{ART}story-mark-light.webp" width="100%" alt="{profile.name}">
  </picture>
</a>

# {profile.hello}

{profile.work}

{profile.goal}

[{home}]({ORIGIN})　[{cv}]({ORIGIN}resume.pdf)　[{contact}]({ORIGIN}contact/)

## {profile.projects}

{stories}

---

[{build}](docs/DEVELOPMENT.md)
'''


def write_readmes():
    for profile in PROFILES:
        (ROOT / profile.filename).write_text(readme(profile), encoding='utf-8')


def language_menu(profile, prefix):
    links = []
    for p in PROFILES:
        attrs = f'lang="{p.lang}" hreflang="{p.lang}"'
        current = ' aria-current="page"' if p == profile else ''
        links.append(f'<a {attrs} href="{prefix}{p.path}"{current}>{p.label}</a>')
    return f'<nav aria-label="{profile.language}">' + ''.join(links) + '</nav>'


def render(profile, stylesheet, icon, touch, dimensions):
    prefix = '../' * profile.path.count('/')
    home, cv, contact, _ = profile.actions
    alternates = ''.join(f'<link rel="alternate" hreflang="{p.lang}" href="{ORIGIN}{p.path}"/>\n'
                         for p in PROFILES)
    locale = {'zh-Hans':'zh_CN', 'zh-Hant':'zh_TW', 'en':'en_US', 'ja':'ja_JP'}[profile.lang]
    width, height = dimensions['assets/story-mark-light.webp']
    entries = []
    for (title, copy), (path, key) in zip(profile.stories, DESTINATIONS, strict=True):
        image = 'assets/story-' + key + '.webp'
        w, h = dimensions[image]
        entries.append(f'''<article class="item {key}">
 <a href="{prefix}{path}" hreflang="zh-Hans">
  <div class="photo"><img src="{prefix}{image}" width="{w}" height="{h}" loading="lazy" decoding="async" alt=""></div>
  <div class="caption"><h3>{escape(title)}<span aria-hidden="true"></span></h3><p>{escape(copy)}</p></div>
 </a>
</article>''')
    title, desc = escape(profile.hello), escape(profile.work)
    return f'''<!doctype html>
<html lang="{profile.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex,follow">
<meta name="color-scheme" content="light dark">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="apple-mobile-web-app-title" content="{profile.name}">
<meta name="application-name" content="{profile.name}">
<meta property="og:site_name" content="{profile.name}">
<meta property="og:type" content="profile">
<meta property="og:locale" content="{locale}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{ORIGIN}{profile.path}">
<meta property="og:image" content="{ORIGIN}assets/story-mark-light.webp">
<meta property="og:image:width" content="{width}">
<meta property="og:image:height" content="{height}">
<link rel="canonical" href="{ORIGIN}{profile.path}">
{alternates}<link rel="alternate" hreflang="x-default" href="{ORIGIN}about/">
<link rel="icon" sizes="any" href="{prefix}favicon.ico">
<link rel="icon" type="image/svg+xml" href="{prefix}{icon}">
<link rel="apple-touch-icon" href="{prefix}{touch}">
<link rel="stylesheet" href="{prefix}{stylesheet}">
</head>
<body>
<header><div class="bar">
 <a class="name" href="{prefix}index.html" aria-label="{profile.name}, {home}">{MARK}<span>{profile.name}</span></a>
 {language_menu(profile, prefix)}
</div></header>
<main id="main">
 <picture class="banner" aria-hidden="true">
  <source media="(prefers-color-scheme: dark)" srcset="{prefix}assets/story-mark-dark.webp">
  <img src="{prefix}assets/story-mark-light.webp" width="{width}" height="{height}" alt="" fetchpriority="high">
 </picture>
 <section class="intro" aria-labelledby="name">
  <h1 id="name">{title}</h1>
  <p>{desc}</p><p>{escape(profile.goal)}</p>
  <div class="actions">
   <a href="{prefix}resume.pdf" download="马嘉程-个人简历.pdf" hreflang="zh-Hans">{cv}</a>
   <a href="{prefix}contact/" hreflang="zh-Hans">{contact}<span aria-hidden="true"></span></a>
  </div>
 </section>
 <section class="work" aria-labelledby="work">
  <h2 id="work">{profile.projects}</h2>
  <div class="list">{''.join(entries)}</div>
 </section>
</main>
<footer><a href="{prefix}index.html">{home}<span aria-hidden="true"></span></a></footer>
</body></html>
'''


def publish(root, asset, icon, touch, dimensions):
    here = Path(__file__).parent
    styles = '\n'.join((here / f).read_text() for f in ('system-type.css', 'introductions.css'))
    stylesheet = asset(styles, 'introductions', 'css')
    for profile in PROFILES:
        page = root / profile.path / 'index.html'
        page.parent.mkdir(parents=True, exist_ok=True)
        page.write_text(render(profile, stylesheet, icon, touch, dimensions), encoding='utf-8')


if __name__ == '__main__':
    write_readmes()
