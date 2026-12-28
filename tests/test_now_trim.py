"""now-trim: a NOW.md under the cap with nothing left to move is not a failure."""
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / 'scripts' / 'qa' / 'now-trim.mjs'


def run(now_text):
    with tempfile.TemporaryDirectory() as d:
        d = Path(d)
        (d / 'NOW.md').write_text(now_text, encoding='utf-8')
        (d / 'docs' / 'history').mkdir(parents=True)
        (d / 'docs' / 'history' / 'LOG.md').write_text('# Log\n', encoding='utf-8')
        return subprocess.run(['node', str(SCRIPT)], cwd=d, capture_output=True, text=True)


def now(body_bytes):
    return ('# Now\n\n## What changed recently\n\n- one\n\n## Notes\n\n' + 'x' * body_bytes + '\n')


@unittest.skipUnless(shutil.which('node'), 'node is not installed')
class NowTrim(unittest.TestCase):
    def test_between_target_and_cap_with_nothing_to_move_passes(self):
        self.assertEqual(run(now(15000)).returncode, 0)

    def test_over_cap_with_nothing_to_move_still_fails(self):
        self.assertEqual(run(now(17000)).returncode, 1)

    def test_under_target_passes(self):
        self.assertEqual(run(now(100)).returncode, 0)


if __name__ == '__main__':
    unittest.main()
