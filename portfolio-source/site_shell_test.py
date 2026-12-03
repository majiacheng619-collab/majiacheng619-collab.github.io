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
                                     'favicon.svg', 'touch.png', 'M', {'music': 'assets/music.mp3'})

    def page(self, route):
        source = self.render(route, '马嘉程', '个人作品与经历', '<h1>马嘉程</h1>')
        self.assertEqual((self.root / route).read_text(), source)
        return Elements(source)

    def test_every_portfolio_route_has_one_navigation_and_five_native_links(self):
        for route in ['index.html', 'projects/index.html', 'experience/index.html',
                      'honor/index.html', 'contact/index.html', 'updates/index.html', 'poster/index.html',
                      'projects/sprout-patrol/index.html', '404.html']:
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
                                ('experience/index.html', '../experience/index.html'), ('honor/index.html', '../honor/index.html'),
                                ('contact/index.html', '../contact/index.html'),
                                ('poster/index.html', '../projects/index.html'), ('updates/index.html', '../experience/index.html')]:
            with self.subTest(route=route):
                current = self.page(route).matching(lambda tag, attrs: 'aria-current' in attrs)
                self.assertEqual(len(current), 1)
                self.assertEqual(current[0][1]['href'], expected)

    def test_work_detail_links_return_to_their_cards(self):
        for route, expected in [
                ('projects/sprout-patrol/index.html', '../../projects/index.html#selected-work'),
                ('ice/index.html', '../projects/index.html#ice-cathedral'),
                ('poster/index.html', '../projects/index.html#field-work'),
                ('projects/index.html', None), ('experience/index.html', None)]:
            with self.subTest(route=route):
                links = self.page(route).matching(lambda tag, attrs:
                    tag == 'a' and attrs.get('class') == 'work-return-link')
                self.assertEqual([attrs.get('href') for _, attrs in links],
                                 [] if expected is None else [expected])

    def test_contact_is_a_standalone_destination_from_every_page(self):
        for route, expected in [('index.html', 'contact/index.html'),
                                ('projects/sprout-patrol/index.html', '../../contact/index.html')]:
            with self.subTest(route=route):
                items = self.page(route).matching(lambda tag, attrs: 'data-dock-link' in attrs)
                self.assertEqual(items[-1][1]['href'], expected)
                self.assertNotIn('#', items[-1][1]['href'])

    def test_removed_navigation_and_analytics_are_not_rendered(self):
        page = self.page('projects/sprout-patrol/index.html')
        forbidden = page.matching(lambda tag, attrs: tag == 'header' or 'data-menu-open' in attrs
                                  or 'data-visitor-count' in attrs or 'data-privacy-toggle' in attrs
                                  or attrs.get('id') == 'menu-dialog'
                                  or 'chapter-nav' in attrs.get('class', '').split()
                                  or 'visitor-tracker' in attrs.get('src', ''))
        self.assertEqual(forbidden, [])
        self.assertEqual(len(page.matching(lambda tag, attrs: 'data-dock-lens' in attrs)), 1)
        self.assertEqual(len(page.matching(lambda tag, attrs: 'data-dock-projection' in attrs)), 0)

    def test_companion_and_image_viewer_remain_accessible(self):
        page = self.page('index.html')
        self.assertEqual(page.matching(lambda tag, attrs: attrs.get('id', '').startswith('search-')
                                      or any(key.startswith('data-search') for key in attrs)), [])
        self.assertEqual(len(page.matching(lambda tag, attrs: tag == 'dialog' and attrs.get('id') == 'image-dialog')), 1)
        self.assertTrue(page.matching(lambda tag, attrs: 'data-dialog-close' in attrs and attrs.get('aria-label') == '关闭大图'))
        self.assertEqual(len(page.matching(lambda tag, attrs: 'data-sprite' in attrs)), 1)
        panel = page.matching(lambda tag, attrs: attrs.get('id') == 'sprite-panel')
        self.assertEqual(len(panel), 1)
        self.assertEqual(panel[0][1]['role'], 'dialog')
        self.assertIn('hidden', panel[0][1])
        self.assertIn('inert', panel[0][1])
        self.assertEqual(len(page.matching(lambda tag, attrs: tag == 'main')), 1)
        self.assertTrue(page.matching(lambda tag, attrs: tag == 'a' and attrs.get('href') == '#main'))


if __name__ == '__main__':
    unittest.main()
