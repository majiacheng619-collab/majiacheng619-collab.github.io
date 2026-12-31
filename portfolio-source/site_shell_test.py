"""Regression checks for the shared recruiting-site navigation contract."""
from html.parser import HTMLParser
from pathlib import Path
import tempfile
import unittest

from site_shell import build_renderer


class Elements(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.nodes = []
        self.feed(source)

    def handle_starttag(self, tag, attrs):
        self.nodes.append((tag, dict(attrs)))

    def matching(self, predicate):
        return [(tag, attrs) for tag, attrs in self.nodes if predicate(tag, attrs)]


class SharedNavigationTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.addCleanup(self.temporary.cleanup)
        self.root = Path(self.temporary.name)
        self.render = build_renderer(self.root, 'assets/site.css', 'assets/site.js',
                                     'favicon.svg', 'touch.png')

    def page(self, route):
        source = self.render(route, '马嘉程', '个人作品与经历', '<h1>马嘉程</h1>')
        self.assertEqual((self.root / route).read_text(), source)
        return Elements(source)

    def test_native_tab_and_home_screen_identity(self):
        page=self.page('projects/mad-water/index.html')
        titles={a['name']:a.get('content') for tag,a in page.nodes if tag=='meta' and 'name' in a}
        self.assertEqual(titles['application-name'],'马嘉程')
        self.assertEqual(titles['apple-mobile-web-app-title'],'马嘉程')
        links=[a for tag,a in page.nodes if tag=='link']
        self.assertTrue(any(a.get('rel')=='mask-icon' and a['href']=='../../favicon.svg' for a in links))
        self.assertTrue(any(a.get('rel')=='icon' and a['href']=='../../favicon.svg' for a in links))
        self.assertTrue(any(a.get('rel')=='apple-touch-icon' and a['href']=='../../touch.png' for a in links))

    def test_contact_copy_escapes_input_and_only_the_optional_tail_is_wrapped(self):
        from site_shell import page_heading
        rendered=page_heading('联系', '智能体应用，','也考虑销售岗位。')
        self.assertIn('智能体应用，<span>也考虑销售岗位。</span>',rendered)
        self.assertNotIn('&lt;span&gt;',rendered)
        self.assertIn('&lt;b&gt;',page_heading('联系','<b>'))

    def test_fragment_cannot_end_the_document_or_nest_a_second_page(self):
        for bad in ('</body>', '<HTML lang="zh-CN">', '<head>', '<main class="extra">'):
            with self.subTest(fragment=bad), self.assertRaises(ValueError):
                self.render('index.html', '马嘉程', '实践经历', bad)

    def test_every_portfolio_route_has_one_navigation_and_five_native_links(self):
        for route in ['index.html', 'projects/index.html', 'experience/index.html',
                      'honor/index.html', 'contact/index.html', 'poster/index.html',
                      'projects/sprout-patrol/index.html','projects/mad-water/index.html','projects/mad-water/screens/index.html', 'water-world/brief.html', '404.html']:
            with self.subTest(route=route):
                page = self.page(route)
                self.assertEqual(len(page.matching(lambda tag, attrs: tag == 'nav')), 1)
                self.assertEqual(len(page.matching(lambda tag, attrs: 'data-glass-dock' in attrs)), 1)
                items = page.matching(lambda tag, attrs: 'data-dock-item' in attrs)
                self.assertEqual([tag for tag, _ in items], ['a'] * 5)
                self.assertTrue(all(attrs.get('href') for _, attrs in items))
                self.assertEqual(len(page.matching(lambda tag, attrs: 'data-search-open' in attrs)), 0)
                self.assertLessEqual(sum('aria-current' in attrs for _, attrs in items), 1)

    def test_primary_routes_mark_one_corresponding_current_destination(self):
        for route, expected in [('index.html', 'index.html'), ('projects/index.html', '../projects/index.html'),
                                ('projects/sprout-patrol/index.html', '../../projects/index.html'),
                                ('projects/mad-water/index.html', '../../projects/index.html'),
                                ('experience/index.html', '../experience/index.html'), ('honor/index.html', '../honor/index.html'),
                                ('contact/index.html', '../contact/index.html'),
                                ('poster/index.html', '../projects/index.html')]:
            with self.subTest(route=route):
                current = self.page(route).matching(lambda tag, attrs: 'aria-current' in attrs)
                self.assertEqual(len(current), 1)
                self.assertEqual(current[0][1]['href'], expected)

    def test_category_panels_pair_buttons_with_real_links(self):
        for route in ('index.html','projects/mad-water/index.html'):
            page=self.page(route)
            groups=page.matching(lambda t,a:t=='div' and 'data-category' in a)
            self.assertEqual([a['data-category'] for _,a in groups],['journey','work','award','contact'])
            for _,a in groups:
                target='nav-'+a['data-category']
                self.assertEqual(len(page.matching(lambda t,b:t=='section' and b.get('id')==target)),1)
                self.assertEqual(len(page.matching(lambda t,b:t=='button' and b.get('aria-controls')==target)),1)
            self.assertEqual(len(page.matching(lambda t,a:t=='header' and a.get('id')=='globalheader')),1)
            self.assertTrue(page.matching(lambda t,a:t=='a' and 'taptap.cn/app/1181611?' in a.get('href','')))
            self.assertEqual(len(page.matching(lambda t,a:t=='a' and a.get('href','').endswith('resume.pdf'))),1)

    def test_contact_is_a_standalone_destination_from_every_page(self):
        for route, expected in [('index.html', 'contact/index.html'),
                                ('projects/sprout-patrol/index.html', '../../contact/index.html')]:
            with self.subTest(route=route):
                items = self.page(route).matching(lambda tag, attrs: 'data-dock-link' in attrs)
                self.assertEqual(items[-1][1]['href'], expected)
                self.assertNotIn('#', items[-1][1]['href'])

    def test_removed_navigation_and_analytics_are_not_rendered(self):
        page = self.page('projects/sprout-patrol/index.html')
        forbidden = page.matching(lambda tag, attrs: 'data-menu-open' in attrs
                                  or 'data-visitor-count' in attrs or 'data-privacy-toggle' in attrs
                                  or attrs.get('id') == 'menu-dialog'
                                  or 'chapter-nav' in attrs.get('class', '').split()
                                  or 'visitor-tracker' in attrs.get('src', ''))
        self.assertEqual(forbidden, [])
        self.assertEqual(len(page.matching(lambda tag, attrs: 'data-dock-lens' in attrs)), 0)
        self.assertEqual(len(page.matching(lambda tag, attrs: 'data-dock-projection' in attrs)), 0)

    def test_search_and_evidence_use_document_navigation(self):
        page = self.page('index.html')
        self.assertEqual(page.matching(lambda tag, attrs: attrs.get('id', '').startswith('search-')
                                      or any(key.startswith('data-search') for key in attrs)), [])
        self.assertFalse(page.matching(lambda tag, attrs: tag == 'dialog' or attrs.get('role') == 'dialog' or 'data-image-open' in attrs))
        self.assertEqual(len(page.matching(lambda tag, attrs: 'data-sprite' in attrs)), 1)
        panel = page.matching(lambda tag, attrs: attrs.get('id') == 'sprite-panel')
        self.assertEqual(len(panel), 1)
        self.assertEqual(panel[0][1]['role'], 'region')
        self.assertIn('hidden', panel[0][1])
        self.assertIn('inert', panel[0][1])
        self.assertEqual(len(page.matching(lambda tag, attrs: tag == 'main')), 1)
        self.assertTrue(page.matching(lambda tag, attrs: tag == 'a' and attrs.get('href') == '#main'))


class IntroductionTests(unittest.TestCase):
    def test_readmes_match_their_sources_and_the_shared_art(self):
        from introductions import ART, ROOT, PROFILES, readme
        from audit_repository import document_errors
        for profile in PROFILES:
            with self.subTest(language=profile.lang):
                text = (ROOT / profile.filename).read_text()
                self.assertEqual(text, readme(profile))
                self.assertEqual(document_errors(profile.filename, text), [])
                for other in PROFILES:
                    if other != profile:
                        self.assertIn(f'href="{other.filename}"', text)
                for theme in ('dark', 'light'):
                    asset = ART + 'story-mark-' + theme + '.webp'
                    self.assertIn(asset, text)
                    self.assertTrue((ROOT / asset).is_file())

    def test_other_languages_need_their_own_first_person_voice(self):
        from audit_repository import document_errors
        for file, good, bad in (
            ('README.en.md', 'I’m a product intern.', 'He is a product intern.'),
            ('README.ja.md', '私は馬嘉程です。', '馬嘉程のプロフィール'),
            ('README.zh-Hant.md', '我是馬嘉程。', '個人簡介'),
            ('README.md', '我是马嘉程。', '个人介绍'),
        ):
            self.assertEqual(document_errors(file, good), [])
            self.assertTrue(document_errors(file, '<img alt="我 I 私"> '+bad))

    def test_language_switches_and_cv_remain_native_links(self):
        from introductions import PROFILES, DESTINATIONS, render
        from collections import defaultdict
        sizes = defaultdict(lambda: (640, 340))
        for p in PROFILES:
            with self.subTest(language=p.lang):
                doc = render(p, 'intro.css', 'brand.svg', 'app.png', sizes)
                page = Elements(doc)
                links = [a for tag, a in page.nodes if tag == 'a']
                base = '../' * p.path.count('/')
                self.assertEqual([a['lang'] for a in links if 'aria-current' in a], [p.lang])
                self.assertEqual([a['href'] for a in links if 'lang' in a],
                                 [base+other.path for other in PROFILES])
                self.assertEqual([a['href'] for a in links if 'download' in a], [base+'resume.pdf'])
                self.assertNotIn('<script', doc)
                for (title, body), (url, _) in zip(p.stories, DESTINATIONS, strict=True):
                    self.assertIn(base + url, [a['href'] for a in links])
                    self.assertIn(title, doc)
                    self.assertIn(body, doc)

    def test_factual_copy_stays_consistent(self):
        import re
        from introductions import PROFILES
        for p in PROFILES:
            with self.subTest(language=p.lang):
                self.assertIn('2027', p.goal)
                self.assertIn('AI', p.goal)
                values = tuple(re.sub(r'(?<=\d),(?=\d)', '', copy) for _, copy in p.stories)
                self.assertTrue('近千' in values[0] or '1000' in values[0])
                self.assertIn('288', values[0])
                self.assertTrue('30 萬' in values[1] or '30 万' in values[1] or '300000' in values[1])
                self.assertIn('12.5', values[2])
                self.assertIn('20', values[3])
                self.assertIn('40', values[3])


if __name__ == '__main__':
    unittest.main()
