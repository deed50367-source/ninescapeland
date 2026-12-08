#!/usr/bin/env python3
"""Pack dist/ into one archive plus a single-use PHP unpacker for Hostinger.

Uploading ~2,200 regenerated HTML files one by one over FTPS takes over an hour;
one archive uploads in minutes and unpacks on the server in seconds.
"""
import hashlib
import os
from pathlib import Path
import secrets
import sys
import zipfile

STATE_FILE = '.ftp-deploy-sync-state-geo.json'

def ordered_files(dist):
    files = [p for p in dist.rglob('*') if p.is_file()]
    # Assets first, then pages, then server rules: a page never points at a file not yet unpacked.
    def rank(path):
        rel = path.relative_to(dist).as_posix()
        if rel == '.htaccess': return (2, rel)
        if rel.endswith('.html'): return (1, rel)
        return (0, rel)
    return sorted(files, key=rank)

def build_archive(dist, archive):
    names = []
    with zipfile.ZipFile(archive, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as bundle:
        for path in ordered_files(dist):
            name = path.relative_to(dist).as_posix()
            bundle.write(path, name)
            names.append(name)
    return names

def unpacker(release_id, token, file_count):
    token_hash = hashlib.sha256(token.encode()).hexdigest()
    return f"""<?php
// Single-use release unpacker; deletes itself and its archive after running.
header('Content-Type: application/json');
header('Cache-Control: no-store');
$token = isset($_POST['token']) ? (string) $_POST['token'] : '';
if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !hash_equals('{token_hash}', hash('sha256', $token))) {{
  http_response_code(404); echo '{{}}'; exit;
}}
@set_time_limit(0);
@ignore_user_abort(true);
$archive = __DIR__ . '/release-{release_id}.zip';
if (!class_exists('ZipArchive')) {{ http_response_code(500); echo json_encode(['ok' => false, 'error' => 'ZipArchive missing']); exit; }}
$zip = new ZipArchive();
if ($zip->open($archive) !== true) {{ http_response_code(500); echo json_encode(['ok' => false, 'error' => 'archive unreadable']); exit; }}
$count = $zip->numFiles;
$done = $zip->extractTo(__DIR__);
$zip->close();
if (!$done || $count !== {file_count}) {{ http_response_code(500); echo json_encode(['ok' => false, 'error' => 'extract failed', 'files' => $count]); exit; }}
@unlink($archive);
// The FTP fallback must re-upload everything after an archive release.
@unlink(__DIR__ . '/{STATE_FILE}');
@unlink(__FILE__);
echo json_encode(['ok' => true, 'files' => $count]);
"""

def main(dist, out):
    dist, out = Path(dist), Path(out)
    out.mkdir(parents=True, exist_ok=True)
    release_id = secrets.token_hex(8)
    token = secrets.token_urlsafe(32)
    names = build_archive(dist, out / f'release-{release_id}.zip')
    (out / f'release-{release_id}.php').write_text(unpacker(release_id, token, len(names)))
    github_output = os.environ.get('GITHUB_OUTPUT')
    if github_output:
        print(f'::add-mask::{token}')
        with open(github_output, 'a') as handle:
            handle.write(f'id={release_id}\ntoken={token}\n')
    size = (out / f'release-{release_id}.zip').stat().st_size
    print(f'Release archive: {len(names)} files, {size / 1048576:.1f} MiB')

if __name__ == '__main__':
    main(*sys.argv[1:3])
