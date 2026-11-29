"""Exercise the real extraction verifier's owned-server success barrier."""
from pathlib import Path
import hashlib
import shutil
import subprocess
import sys
import tempfile
import time
import unittest
import zipfile
import json
import importlib.util
from unittest.mock import patch
from release_fixture import identity_for, manifest_for

ROOT = Path(__file__).resolve().parents[1]
PAGE = b'<!doctype html><title>Synthetic release readiness</title>exact fixture bytes'


class ReleaseServerTests(unittest.TestCase):
    def run_verifier(self, server_source):
        with tempfile.TemporaryDirectory(prefix='dmz-release-readiness-') as directory:
            root = Path(directory)
            (root / 'scripts').mkdir()
            (root / 'release').mkdir()
            for name in ('verify-release.py', 'server-readiness.mjs'):
                shutil.copyfile(ROOT / 'scripts' / name, root / 'scripts' / name)
            files = {'dist/index.html': b'<!doctype html><title>Synthetic reader fixture</title>', 'dist/maps/index.html': PAGE, 'scripts/serve.mjs': server_source}
            manifest = manifest_for(files)
            with zipfile.ZipFile(root / 'release/dmz-guide-static.zip', 'w') as archive:
                for name, body in files.items():
                    archive.writestr(name, body)
                archive.writestr('PRODUCTION-MANIFEST.json', json.dumps(manifest))
            started = time.monotonic()
            result = subprocess.run([sys.executable, str(root / 'scripts/verify-release.py')],
                                    capture_output=True, text=True, timeout=22)
            self.assertLess(time.monotonic() - started, 20)
            return result

    def test_actual_server_exact_content_can_report_success(self):
        result = self.run_verifier((ROOT / 'scripts/serve.mjs').read_bytes())
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn('owned Node child and exact content', result.stdout)

    def test_exited_child_cannot_report_release_success(self):
        result = self.run_verifier(b'console.error("synthetic release exit"); process.exit(7);')
        self.assertNotEqual(result.returncode, 0)
        self.assertNotIn('Clean extraction verified', result.stdout)
        self.assertIn('synthetic release exit', result.stderr)

    def test_wrong_content_cannot_report_release_success(self):
        result = self.run_verifier(b'''
import { createServer } from 'node:http';
createServer((req, res) => { res.writeHead(200, {'Content-Type': 'text/html'}); res.end('wrong build'); })
.listen(Number(process.env.PORT), '127.0.0.1', () => console.log(`DMZ Guide: http://127.0.0.1:${process.env.PORT}`));
''')
        self.assertNotEqual(result.returncode, 0)
        self.assertNotIn('Clean extraction verified', result.stdout)
        self.assertIn('content mismatch', result.stderr)

    def test_default_startup_deadline_cannot_fall_through_to_release_success(self):
        result = self.run_verifier(b'setInterval(() => {}, 1000);')
        self.assertNotEqual(result.returncode, 0)
        self.assertNotIn('Clean extraction verified', result.stdout)
        self.assertIn('deadline', result.stderr)


class ReleaseWatchdogTests(unittest.TestCase):
    def setUp(self):
        spec = importlib.util.spec_from_file_location('verify_release', ROOT / 'scripts/verify-release.py')
        self.module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(self.module)
        self.directory = tempfile.TemporaryDirectory(prefix='dmz-release-watchdog-')
        self.addCleanup(self.directory.cleanup)
        self.root = Path(self.directory.name)
        (self.root / 'scripts').mkdir()
        (self.root / 'dist/maps').mkdir(parents=True)
        (self.root / 'dist/maps/index.html').write_bytes(PAGE)
        shutil.copyfile(ROOT / 'scripts/server-readiness.mjs', self.root / 'scripts/server-readiness.mjs')
        (self.root / 'scripts/serve.mjs').write_text(
            "import {writeFileSync} from 'node:fs'; writeFileSync('child.pid', String(process.pid)); setInterval(() => {}, 1000);"
        )
        self.module.root = self.root

    def assert_child_gone(self):
        pid = int((self.root / 'child.pid').read_text())
        # Node's signal-0 liveness probe is portable. Python os.kill(pid, 0) is
        # deliberately avoided because its Windows semantics differ.
        result = subprocess.run(['node', '-e',
            f'try {{process.kill({pid}, 0); process.exit(1)}} catch (e) {{process.exit(e.code === "ESRCH" ? 0 : 2)}}'],
            timeout=3)
        self.assertEqual(result.returncode, 0)

    def test_outer_watchdog_cancels_real_helper_and_awaits_its_child_cleanup(self):
        with self.assertRaisesRegex(RuntimeError, 'outer watchdog; cancellation sent and helper exited'):
            self.module.verify_server(self.root, timeout=1, cleanup_timeout=5)
        self.assert_child_gone()

    def test_interrupt_cancels_real_helper_before_reraising(self):
        real_popen = subprocess.Popen
        class InterruptOnce:
            def __init__(self, *args, **kwargs):
                self.process = real_popen(*args, **kwargs)
                self.stdin = self.process.stdin
            def wait(self, **kwargs):
                time.sleep(1)
                raise KeyboardInterrupt()
            def communicate(self, **kwargs):
                return self.process.communicate(**kwargs)
        with patch.object(self.module.subprocess, 'Popen', InterruptOnce):
            with self.assertRaises(KeyboardInterrupt):
                self.module.verify_server(self.root)
        self.assert_child_gone()

    def test_unresponsive_helper_fails_bounded_and_does_not_claim_child_cleanup(self):
        # No grandchild is spawned by this synthetic hung helper. It deliberately
        # ignores the cancellation pipe so the portable fallback is exercised.
        (self.root / 'scripts/server-readiness.mjs').write_text('setInterval(() => {}, 1000);')
        started = time.monotonic()
        with self.assertRaisesRegex(RuntimeError, 'forced termination; owned server cleanup could not be confirmed'):
            self.module.verify_server(self.root, timeout=.3, cleanup_timeout=.3)
        self.assertLess(time.monotonic() - started, 3)

    def test_packager_does_not_include_verification_helper(self):
        self._exercise_packager()

    def test_packager_tracks_item_receipt_without_publishing_private_cache(self):
        self._exercise_packager(with_item_receipt=True)

    def _exercise_packager(self, with_item_receipt=False):
        # Execute the unchanged packager in an isolated synthetic fixture. The
        # helper is present in scripts but must never enter the static ZIP.
        for name in ('package-release.py', 'release_paths.py'):
            shutil.copyfile(ROOT / 'scripts' / name, self.root / 'scripts' / name)
        (self.root / 'dist/index.html').write_bytes(PAGE)
        for name in ('LICENSE', 'docs/release.md', 'docs/content-studio.md',
                     'specs/009-repository-content-studio/acceptance.md'):
            path = self.root / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text('Explicitly synthetic packaging fixture.')
        output_files = {path.relative_to(self.root).as_posix(): path.read_bytes() for path in (self.root / 'dist').rglob('*') if path.is_file()}
        identity = identity_for(output_files)
        for folder in ('src', 'schemas', 'content'):
            (self.root / folder).mkdir(exist_ok=True)
        for name in ('content/site.json', 'content/weapon-intel.json', 'content/weapon-acquisition.json', 'package.json', 'package-lock.json'):
            (self.root / name).write_text('{}')
        source_paths = [self.root / name for name in ('content/site.json', 'content/weapon-intel.json', 'content/weapon-acquisition.json', 'package.json', 'package-lock.json')]
        source_paths += [path for folder in ('src', 'schemas', 'scripts') for path in (self.root / folder).rglob('*') if path.is_file() and '__pycache__' not in path.parts and path.suffix not in ('.pyc', '.pyo')]
        if with_item_receipt:
            reference = self.root / 'content/references/item-sources-20261128.json'
            reference.parent.mkdir(parents=True)
            reference.write_text('{"version":1,"label":"synthetic-0"}')
            source_paths.append(reference)
            private = self.root / '.local/item-icons/synthetic.png'
            private.parent.mkdir(parents=True)
            private.write_bytes(b'fictional private image fixture')
            backup = self.root / '.local/private-backups/synthetic.json'
            backup.parent.mkdir(parents=True)
            backup.write_text('{"fixture":true}')
        identity.pop('buildId')
        identity['sourceFiles'] = {path.relative_to(self.root).as_posix(): hashlib.sha256(path.read_bytes()).hexdigest() for path in source_paths}
        identity['buildId'] = hashlib.sha256(json.dumps(identity, ensure_ascii=False, separators=(',', ':')).encode()).hexdigest()
        (self.root / 'dist/assets').mkdir(exist_ok=True)
        (self.root / 'dist/assets/build-identity.json').write_text(json.dumps(identity))
        result = subprocess.run([sys.executable, str(self.root / 'scripts/package-release.py')],
                                capture_output=True, text=True, timeout=5)
        self.assertEqual(result.returncode, 0, result.stderr)
        with zipfile.ZipFile(self.root / 'release/dmz-guide-static.zip') as archive:
            self.assertIn('scripts/serve.mjs', archive.namelist())
            self.assertFalse(any('server-readiness' in name for name in archive.namelist()))
            self.assertFalse(any('.local/' in name for name in archive.namelist()))
            self.assertNotIn('content/references/item-sources-20261128.json', archive.namelist())
        if with_item_receipt:
            archive_path = self.root / 'release/dmz-guide-static.zip'
            before_archive = archive_path.read_bytes()
            before_reference = reference.read_bytes()
            reference.write_text('{"version":1,"label":"synthetic-1"}')
            result = subprocess.run([sys.executable, str(self.root / 'scripts/package-release.py')], capture_output=True, text=True, timeout=5)
            self.assertNotEqual(result.returncode, 0)
            self.assertIn('Build source changed', result.stderr)
            self.assertEqual(archive_path.read_bytes(), before_archive)
            reference.write_bytes(before_reference)
            reference.unlink()
            result = subprocess.run([sys.executable, str(self.root / 'scripts/package-release.py')], capture_output=True, text=True, timeout=5)
            self.assertNotEqual(result.returncode, 0)
            self.assertIn('Build source inventory changed', result.stderr)
            self.assertEqual(archive_path.read_bytes(), before_archive)
            reference.write_bytes(before_reference)
        # Fresh payload hashing must not disguise stale or changed build output.
        target = self.root / 'dist/index.html'
        target.write_bytes(PAGE + b' tampered')
        result = subprocess.run([sys.executable, str(self.root / 'scripts/package-release.py')], capture_output=True, text=True, timeout=5)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn('Build output missing, extra or changed', result.stderr)
        target.write_bytes(PAGE)
        extra = self.root / 'dist/extra.json'
        extra.write_text('{}')
        result = subprocess.run([sys.executable, str(self.root / 'scripts/package-release.py')], capture_output=True, text=True, timeout=5)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn('Build output missing, extra or changed', result.stderr)
        extra.unlink()
        old_launcher = (self.root / 'scripts/serve.mjs').read_bytes()
        (self.root / 'scripts/serve.mjs').write_text('changed source')
        result = subprocess.run([sys.executable, str(self.root / 'scripts/package-release.py')], capture_output=True, text=True, timeout=5)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn('Build source changed', result.stderr)
        (self.root / 'scripts/serve.mjs').write_bytes(old_launcher)
        document = self.root / 'docs/release.md'
        original_document = document.read_bytes()
        document.unlink()
        try:
            document.symlink_to(self.root / 'LICENSE')
        except OSError:
            document.write_bytes(original_document)
        else:
            result = subprocess.run([sys.executable, str(self.root / 'scripts/package-release.py')], capture_output=True, text=True, timeout=5)
            self.assertNotEqual(result.returncode, 0)
            self.assertIn('Refusing symlink', result.stderr)
            document.unlink()
            document.write_bytes(original_document)
        identity_path = self.root / 'dist/assets/build-identity.json'
        with identity_path.open('wb') as stream:
            stream.truncate(16 * 1024 * 1024 + 1)
        result = subprocess.run([sys.executable, str(self.root / 'scripts/package-release.py')], capture_output=True, text=True, timeout=5)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn('File byte safety limit exceeded', result.stderr)
