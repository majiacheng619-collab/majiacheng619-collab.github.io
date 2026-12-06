"""English editorial copy for the same public portfolio evidence."""
from html import escape as e

from case_studies import PATHS
from reading import READING_STYLE, link
from work_story import WORKS

# Keep the source case IDs so the two editions lead to the same evidence.
EN_CASES = {
    'digital-work': ('Game design & delivery', 'I designed the plant growth system and tested the tutorial, level progression and saved games. I used Codex to help build the game.'),
    'printing': ('Campus printing service', 'I started a printing service in my dorm, set prices and delivered orders. I handed over operations after the service turned a profit.'),
    'field': ('Event rules & on-site operations', 'I helped write the rules and prepare materials. I explained the challenge to participants and moved the setup when foot traffic changed.'),
    'ecommerce': ('E-commerce coaching & customer growth', 'I recruited referral partners, created course materials and helped students run their online stores.'),
    'livestream': ('Livestream production & community', 'I planned and hosted livestreams and kept in touch with viewers. I placed in the district top 100 in Douyin’s 2026 Hometown Glory season.'),
    'store': ('Store launch & operations', 'I opened a Korean fried chicken franchise with a partner. I helped choose the site, buy supplies, set prices and prepare orders.'),
}


def render_english(root, resume, still, poster):
    exhibits = {
        'product': ('Sprout Patrol', 'I designed a tower-defense game where the plants you place grow through three stages.',
                    (('game/index.en.html', 'Play in English'), ('assets/garden-current-home.webp', 'View game screenshot'))),
        'field': ('Bread Challenge', 'I organised a street challenge with friends. I used this Chinese-language poster to explain the rules, entry fee and prizes.',
                  ((poster, 'Preview poster'), (WORKS['field']['proof'], 'Open original poster (Chinese)'))),
        'ice': ('Cathedral of Ice', 'I built an interactive polar scene with Three.js and GLSL and made a 25-second film from it.',
                ((still, 'View a still'), (WORKS['ice']['detail'], 'Open the live scene (Chinese interface)'))),
    }
    exhibits_html = ''
    for key, (title, description, links) in exhibits.items():
        exhibits_html += (f'<article id="{key}-work"><h3>{e(title)}</h3><p>{e(description)}</p>'
                          f'<div class="links">{"".join(link(*entry) for entry in links)}</div></article>')

    case_evidence = {
        'digital-work': '<a href="#product-work">See the game and screenshot</a>',
        'field': '<a href="#field-work">See the event poster</a>',
        'livestream': link('honor/live-honor-2026.jpeg', 'Open award certificate (Chinese)'),
    }
    directions = {'product': 'Product & delivery', 'operations': 'Operations & growth'}
    cases_html = ''
    for key, _, entries in PATHS:
        cases_html += f'<section><h3>{directions[key]}</h3>'
        for anchor, _, _ in entries:
            title, description = EN_CASES[anchor]
            original = link(f'experience/index.html#{anchor}', 'Read the full case in Chinese')
            cases_html += (f'<details id="{anchor}"><summary>{e(title)}</summary><p>{e(description)}</p>'
                           f'<div class="links">{case_evidence.get(anchor, "")}{original}</div></details>')
        cases_html += '</section>'

    target = root / 'en' / 'index.html'
    target.parent.mkdir(exist_ok=True)
    target.write_text(f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,follow">
<meta name="description" content="I’m Jiacheng Ma. Here are my projects, work experience and résumé.">
<title>Jiacheng Ma | Portfolio</title>
<link rel="icon" href="data:,">
{READING_STYLE}
</head>
<body>
<header><nav class="links" aria-label="Language"><a href="../" hreflang="zh-CN" lang="zh-CN">中文完整版</a><a href="../text/" hreflang="zh-CN" lang="zh-CN">中文文字版</a></nav></header>
<main id="main">
<p>Intelligent Manufacturing Engineering · Graduating in 2027</p>
<h1>Jiacheng Ma</h1>
<p>I study at Nanchang Institute of Technology. My work spans user acquisition, content planning and product delivery.</p>
<nav class="links" aria-label="On this page">
<a href="#works">Selected work</a><a href="#experience">Experience</a><a href="#contact">Contact &amp; résumé</a>
</nav>
<section aria-labelledby="works"><h2 id="works">Selected work</h2>{exhibits_html}</section>
<section aria-labelledby="experience"><h2 id="experience">Experience</h2>{cases_html}</section>
<section aria-labelledby="contact"><h2 id="contact">Contact &amp; résumé</h2>
<div class="links"><a href="mailto:19870043434@163.com">Email me</a>
<a href="../{e(resume, quote=True)}" download="马嘉程_个人简历.pdf">Download résumé (Chinese PDF)</a></div>
</section>
</main>
<footer><nav class="links" aria-label="Page footer"><a href="#main">Back to top</a></nav></footer>
</body>
</html>''', encoding='utf-8')
