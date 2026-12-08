import importlib.util
from pathlib import Path
import tempfile
import unittest
import zipfile
spec = importlib.util.spec_from_file_location('release_package', Path(__file__).resolve().parents[1] / 'release_package.py')
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)

class ReleasePackageTests(unittest.TestCase):
    def test_assets_unpack_before_pages_and_rules_last(self):
        with tempfile.TemporaryDirectory() as tmp:
            dist = Path(tmp) / 'dist'
            for name in ('index.html', 'blog/a/index.html', 'assets/app.js', '.htaccess', 'sitemap.xml'):
                (dist / name).parent.mkdir(parents=True, exist_ok=True)
                (dist / name).write_text(name)
            archive = Path(tmp) / 'r.zip'
            module.build_archive(dist, archive)
            names = zipfile.ZipFile(archive).namelist()
            self.assertEqual(names[-1], '.htaccess')
            self.assertLess(names.index('assets/app.js'), names.index('index.html'))
            self.assertLess(names.index('sitemap.xml'), names.index('blog/a/index.html'))
            self.assertEqual(len(names), 5)
    def test_unpacker_never_contains_the_raw_token(self):
        php = module.unpacker('abc', 'secret-token-value', 3)
        self.assertNotIn('secret-token-value', php)
        self.assertIn('hash_equals', php)
        self.assertIn("$_SERVER['REQUEST_METHOD'] !== 'POST'", php)

if __name__ == '__main__':
    unittest.main()
