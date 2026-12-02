#!/usr/bin/env bash
set -euo pipefail

# Only ephemeral GitHub Linux runners may change their package mirror.
if [[ "${GITHUB_ACTIONS:-}" != "true" || "${RUNNER_OS:-}" != "Linux" ]]; then
  echo "This preparation script is for GitHub Linux runners only." >&2
  exit 1
fi

sudo python3 - <<'PY'
from pathlib import Path
import re

for path in (Path('/etc/apt/sources.list'), Path('/etc/apt/sources.list.d/ubuntu.sources'), Path('/etc/apt/apt-mirrors.txt')):
    if not path.is_file():
        continue
    original = path.read_text()
    updated = re.sub(
        r'https?://[a-z0-9-]+\.ec2\.archive\.ubuntu\.com/ubuntu(?=/|\s|$)',
        'https://archive.ubuntu.com/ubuntu',
        original,
    )
    if updated != original:
        path.write_text(updated)
        print(f'Using primary Ubuntu mirror in {path}')
PY
