"""Add guests, publish their personal pages and print their links.

    python3 davet.py "Ad Soyad" ["Başka Ad" ...]   adds the guests and publishes
    python3 davet.py                                prints every published link

davetliler.txt (kept out of git) is the guest list; the GUESTS secret is a copy of it
for the publish workflow. GitHub never returns a secret's value, so keep this file safe.
"""

import subprocess
import sys
import time
from datetime import datetime, timedelta, timezone
from html import escape
from pathlib import Path
from urllib.error import URLError
from urllib.request import urlopen

from guests import clean_label, is_valid, page_path

REPO = 'donnerzeus/nisan'
SITE = 'https://donnerzeus.github.io/nisan/'
GUEST_FILE = Path(__file__).resolve().parent / 'davetliler.txt'


def gh(*args, check=True, **kwargs):
    result = subprocess.run(['gh', *args, '-R', REPO], text=True, **kwargs)
    if check and result.returncode:
        sys.exit(f'GitHub komutu başarısız oldu (gh {args[0]} {args[1]}): {(result.stderr or "").strip()}')
    return result


def read_guests():
    if not GUEST_FILE.exists():
        return []
    labels = (clean_label(line) for line in GUEST_FILE.read_text(encoding='utf-8').splitlines())
    return list(dict.fromkeys(label for label in labels if label))


def publish(guests):
    content = ''.join(f'{guest}\n' for guest in guests)
    gh('secret', 'set', 'GUESTS', input=content)
    # The secret now holds the new list, so the local copy must match it.
    GUEST_FILE.write_text(content, encoding='utf-8')

    # A little slack for clock skew between this machine and GitHub.
    started = (datetime.now(timezone.utc) - timedelta(seconds=15)).strftime('%Y-%m-%dT%H:%M:%SZ')
    gh('workflow', 'run', 'pages.yml', '--ref', 'main', capture_output=True)
    print('Yayın başladı, 1–2 dakika sürer…', flush=True)
    run_id = None
    for _ in range(30):
        found = gh(
            'run', 'list', '--workflow', 'pages.yml', '--event', 'workflow_dispatch', '-L', '5',
            '--json', 'databaseId,createdAt', '--jq', f'[.[] | select(.createdAt >= "{started}")][-1].databaseId // empty',
            capture_output=True,
        ).stdout.strip()
        if found:
            run_id = found
            break
        time.sleep(2)
    if not run_id:
        sys.exit('Yayın işi bulunamadı. GitHub Actions sekmesine bakın.')
    result = gh('run', 'watch', run_id, '--exit-status', stdout=subprocess.DEVNULL, check=False)
    if result.returncode:
        sys.exit(f'Yayın başarısız oldu: https://github.com/{REPO}/actions/runs/{run_id}')


def is_live(guest):
    url = SITE + page_path(guest)
    expected = f'og:title" content="{escape(guest, quote=True)}"'
    for _ in range(12):
        try:
            with urlopen(f'{url}?t={time.time_ns()}', timeout=10) as response:
                if expected in response.read().decode('utf-8'):
                    return True
        except URLError:
            pass
        time.sleep(5)
    return False


def main():
    guests = read_guests()
    requested = list(dict.fromkeys(clean_label(label) for label in sys.argv[1:]))
    invalid = [label for label in requested if not is_valid(label)]
    if invalid:
        sys.exit('Her ad 1–100 karakter olmalı.')

    new = [label for label in requested if label not in guests]
    if new:
        publish(guests + new)

    for guest in requested or guests:
        if guest in new and not is_live(guest):
            print(f'{guest}\tsayfa henüz görünmüyor, birkaç dakika sonra tekrar deneyin')
            continue
        note = '' if guest in new or not requested else '\t(zaten listedeydi)'
        print(f'{guest}\t{SITE}{page_path(guest)}{note}')


if __name__ == '__main__':
    main()
