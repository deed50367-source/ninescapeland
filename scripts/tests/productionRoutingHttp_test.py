"""Exercise the actual release .htaccess on Apache, using isolated fixture files.

Run with: nix shell nixpkgs#apacheHttpd -c python3 scripts/tests/productionRoutingHttp_test.py
Only the HTTPS redirect is omitted from this local HTTP fixture; public routing is unchanged.
"""
import json
from pathlib import Path
import shutil
import socket
import subprocess
import tempfile
import unittest
from urllib.request import urlopen
from urllib.error import HTTPError

ROOT = Path(__file__).resolve().parents[2]


@unittest.skipUnless(shutil.which('httpd'), 'Apache integration requires apacheHttpd')
class ProductionRoutingHttpTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory(prefix='cms-routing-', dir='/tmp')
        base = Path(cls.temp.name)
        base.chmod(0o755)
        cls.web = base / 'web'
        cls.web.mkdir()
        for name, html in {
            'index.html': '<html><body>CMS shell</body></html>',
            'faq/index.html': '<html><body>Known FAQ</body></html>',
            '404/index.html': '<html><head><meta name="robots" content="noindex, nofollow"></head><body>Not found</body></html>',
            'blog/retired-post/index.html': '<html><body>Stale retired article</body></html>',
            'fr/products/retired-product/index.html': '<html><body>Stale retired product</body></html>',
        }.items():
            target = cls.web / name
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(html)
        generated = subprocess.check_output(['bun', '-e', "import {productionFallbackRules} from './scripts/lib/productionRouting.mjs'; import {retiredRouteRules} from './scripts/lib/cmsReleaseInventory.mjs'; console.log(JSON.stringify({known:productionFallbackRules(['/es/registered-topic']),retired:retiredRouteRules(['/blog/retired-post','/fr/products/retired-product'])}));"], cwd=ROOT, text=True)
        rules = json.loads(generated)
        import re
        template = (ROOT / 'public/.htaccess').read_text()
        template = template.replace('  RewriteCond %{HTTPS} off\n  RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]\n', '')
        template = re.sub(r'  # BEGIN GENERATED PUBLIC ROUTES[\s\S]*?  # END GENERATED PUBLIC ROUTES', lambda _: rules['known'], template)
        template = re.sub(r'  # BEGIN GENERATED RETIRED ROUTES[\s\S]*?  # END GENERATED RETIRED ROUTES', lambda _: rules['retired'], template)
        (cls.web / '.htaccess').write_text(template)
        apache = Path(shutil.which('httpd')).resolve()
        home = apache.parents[1]
        with socket.socket() as sock:
            sock.bind(('127.0.0.1', 0))
            cls.port = sock.getsockname()[1]
        import pwd, grp
        user = pwd.getpwnam('nobody')
        group = grp.getgrgid(user.pw_gid).gr_name
        modules = '\n'.join(f'LoadModule {name}_module "{home}/modules/mod_{name}.so"' for name in ['mpm_event', 'unixd', 'authz_core', 'authz_host', 'dir', 'mime', 'rewrite'])
        config = base / 'httpd.conf'
        config.write_text(f'''ServerRoot "{home}"
Listen 127.0.0.1:{cls.port}
ServerName localhost
PidFile "{base}/httpd.pid"
ErrorLog "{base}/error.log"
{modules}
User {user.pw_name}
Group {group}
TypesConfig "{home}/conf/mime.types"
DocumentRoot "{cls.web}"
DirectoryIndex index.html
<Directory "{cls.web}">
Require all granted
AllowOverride All
Options -Indexes
</Directory>
''')
        cls.server = subprocess.Popen([str(apache), '-f', str(config), '-DFOREGROUND'], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        import time
        for _ in range(100):
            if cls.server.poll() is not None:
                raise RuntimeError(cls.server.communicate()[1].decode() + (base / 'error.log').read_text())
            try:
                with socket.create_connection(('127.0.0.1', cls.port), timeout=0.1):
                    break
            except OSError:
                time.sleep(0.02)  # server process startup, not browser settling
        else:
            cls.server.terminate()
            raise RuntimeError('Apache did not start')

    @classmethod
    def tearDownClass(cls):
        cls.server.terminate()
        cls.server.communicate(timeout=10)
        cls.temp.cleanup()

    def response(self, path):
        try:
            with urlopen(f'http://127.0.0.1:{self.port}{path}', timeout=5) as response:
                return response.status, response.read().decode()
        except HTTPError as response:
            return response.code, response.read().decode()

    def test_static_and_registered_pages(self):
        for path in ['/', '/faq', '/faq/', '/es/registered-topic', '/admin/login']:
            with self.subTest(path=path):
                self.assertEqual(self.response(path)[0], 200)

    def test_new_cms_details_in_six_languages(self):
        for prefix in ['', '/ar', '/de', '/es', '/pt', '/fr']:
            for kind in ['blog', 'products']:
                for suffix in ['', '/']:
                    with self.subTest(prefix=prefix, kind=kind, suffix=suffix):
                        status, body = self.response(f'{prefix}/{kind}/new-unlisted-page{suffix}')
                        self.assertEqual(status, 200)
                        self.assertIn('CMS shell', body)

    def test_unknown_pages_are_real_noindex_404s(self):
        for prefix in ['', '/ar', '/de', '/es', '/pt', '/fr']:
            with self.subTest(prefix=prefix):
                status, body = self.response(prefix + '/unknown-page?audit=1')
                self.assertEqual(status, 404)
                self.assertIn('noindex', body)
                self.assertNotIn('CMS shell', body)

    def test_retired_pages_block_stale_html(self):
        for path in ['/blog/retired-post', '/blog/retired-post/', '/blog/retired-post/index.html', '/fr/products/retired-product']:
            with self.subTest(path=path):
                self.assertEqual(self.response(path)[0], 404)

    def test_missing_assets_and_nested_paths(self):
        for path in ['/assets/missing.png', '/blog/missing.jpg', '/blog/page/extra', '/products/page/extra', '/it/blog/page']:
            with self.subTest(path=path):
                self.assertEqual(self.response(path)[0], 404)


if __name__ == '__main__':
    unittest.main(verbosity=2)