import importlib.util
from pathlib import Path
import unittest
import json
import tempfile
from unittest.mock import patch
spec = importlib.util.spec_from_file_location('production_acceptance', Path(__file__).resolve().parents[1] / 'production_acceptance.py')
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)

class ProductionAcceptanceTests(unittest.TestCase):
    def test_svg_accessibility_title_is_not_page_seo_title(self):
        page, _ = module.evidence('<html lang="ar"><head><title>المشاريع | NinescapeLand</title></head><body><h1>قصص نجاح عالمية</h1><svg><title>استكشف انتشارنا العالمي</title></svg></body></html>')
        self.assertEqual(page['tags']['title'], ['المشاريع | NinescapeLand'])
        self.assertEqual(page['h1'], ['قصص نجاح عالمية'])
    def test_real_duplicate_head_titles_still_fail(self):
        page, _ = module.evidence('<html lang="ar"><head><title>Projects</title><title>Home</title></head><body><h1>Projects</h1></body></html>')
        self.assertIn('title', module.local_errors('/ar/projects', page))
    def test_svg_title_cannot_substitute_for_missing_head_title(self):
        page, _ = module.evidence('<html lang="ar"><head></head><body><h1>Projects</h1><svg><title>World map</title></svg></body></html>')
        self.assertIn('title', module.local_errors('/ar/projects', page))
    def test_stale_metadata_fails_acceptance(self):
        expected = {'language': 'pt', 'tags': {'title': ['Contact'], 'canonical': [module.ORIGIN + '/pt/contact']}, 'h1': ['Contact']}
        actual = {**expected, 'tags': {'title': ['Home'], 'canonical': [module.ORIGIN + '/']}}
        self.assertEqual(module.differences(expected, actual), ['tags'])
    def test_wrong_language_fails_acceptance(self):
        self.assertEqual(module.differences({'language': 'ar'}, {'language': 'en'}), ['language'])
    def test_old_body_and_schema_fail_acceptance(self):
        self.assertEqual(module.differences({'body_text': 'Updated content', 'schemas': ['updated']}, {'body_text': 'Old content', 'schemas': ['old']}), ['body_text', 'schemas'])
    def test_changed_asset_has_different_digest(self):
        self.assertNotEqual(module.digest(b'current equipment video'), module.digest(b'old equipment video'))

    def test_cdn_resized_jpeg_is_accepted(self):
        self.assertTrue(module.image_ok('/__l5e/a/trampoline.jpg', 'image/jpeg', b'\xff\xd8\xff' + b'0' * 600))
    def test_html_served_for_image_fails(self):
        self.assertFalse(module.image_ok('/__l5e/a/trampoline.jpg', 'text/html', b'<!doctype html>' + b'0' * 600))
    def test_truncated_image_fails(self):
        self.assertFalse(module.image_ok('/__l5e/a/ninja.jpg', 'image/jpeg', b'\xff\xd8\xff'))

    def check_unknown_status(self, status):
        revision = 'routing-test-revision'
        def response(url):
            if 'deployment-version.json' in url:
                return 200, 'application/json', json.dumps({'revision': revision}).encode()
            return status, 'text/html', b'<meta name="robots" content="noindex">'
        with tempfile.TemporaryDirectory() as temp:
            manifest = Path(temp) / 'manifest.json'
            report = Path(temp) / 'report.json'
            manifest.write_text(json.dumps({'revision': revision, 'pages': {}, 'assets': {}}))
            with patch.object(module, 'request', side_effect=response):
                if status == 404:
                    module.verify(manifest, report)
                else:
                    with self.assertRaises(ValueError):
                        module.verify(manifest, report)
            return json.loads(report.read_text())

    def test_unknown_page_http_200_fails_even_with_noindex(self):
        report = self.check_unknown_status(200)
        self.assertEqual(len(report['failures']), 6)

    def test_unknown_page_http_404_passes_all_six_languages(self):
        report = self.check_unknown_status(404)
        self.assertEqual(report['failures'], [])
        self.assertEqual(len([result for result in report['results'] if result['kind'] == '404']), 6)

if __name__ == '__main__': unittest.main()
