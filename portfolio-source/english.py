"""English editorial copy for the same public portfolio evidence."""
from html import escape as e

from case_studies import PATHS
from reading import READING_STYLE, link
from work_story import WORKS

# Keep the source case IDs so the two editions lead to the same evidence.
EN_CASES = {
    'digital-work': ('Game design & delivery', 'I designed the plant growth loop, broke the work into testable requirements, and tested the tutorial, progression and save recovery before release. Codex assisted with implementation.'),
    'printing': ('Campus printing service', 'I started a dorm-based printing service after noticing long waits and the distance to the campus shop. I set prices, offered delivery, confirmed that the service could turn a profit and handed over day-to-day operations.'),
    'field': ('Event rules & on-site operations', 'I worked with friends on the challenge rules and materials. On site, I explained the rules to participants and adjusted the setup when foot traffic changed.'),
    'ecommerce': ('E-commerce coaching & customer growth', 'I built a coaching service from early one-to-one teaching. I recruited referral partners and handled teaching materials, store operations guidance and follow-up support.'),
    'livestream': ('Livestream production & community', 'I planned topics and visuals, ran the broadcasts and kept in touch with viewers through group chats and direct messages. I received a district Top 100 award in Douyin’s 2026 Hometown Glory season.'),
    'store': ('Store launch & operations', 'I helped launch a Korean fried chicken franchise with a business partner. My work covered site selection, equipment and food sourcing, opening coordination, and day-to-day pricing and order fulfilment.'),
}


def render_english(root, resume, still, poster):
    exhibits = {
        'product': ('Sprout Patrol', 'A tower-defense game where plants grow from sprouts to mature defenders and then flower. I led gameplay design, requirements and release testing; Codex assisted with the code.',
                    (('game/index.en.html', 'Play in English'), ('assets/garden-current-home.webp', 'View game screenshot'))),
        'field': ('Bread Challenge', 'An in-person event I organised with friends. The original poster shows the entry price, challenge rules and prize tiers. The poster itself is in Chinese.',
                  ((poster, 'Preview poster'), (WORKS['field']['proof'], 'Open original poster (Chinese)'))),
        'ice': ('Cathedral of Ice', 'An interactive polar scene and a 25-second film set in the same world. A research ship crosses an icy channel as a whale breaks the surface under the aurora.',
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
    for key, _, _, entries in PATHS:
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
<meta name="description" content="Portfolio of Jiacheng Ma: product, user growth and content operations.">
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
