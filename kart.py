"""Render the share card, optionally addressed to a guest, with headless Chrome."""

import os
import subprocess
import tempfile
from pathlib import Path
from shutil import which
from urllib.parse import quote

from PIL import Image

TEMPLATE = Path(__file__).resolve().parent / 'art' / 'paylasim-karti.html'
MAC_CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
WIDTH, HEIGHT = 1200, 630


def find_chrome():
    for candidate in (os.environ.get('CHROME'), which('google-chrome'), which('chromium'), MAC_CHROME):
        if candidate and Path(candidate).exists():
            return candidate
    raise SystemExit('Chrome bulunamadı. CHROME ortam değişkeniyle yolunu verin.')


def render_card(target, guest=''):
    url = TEMPLATE.as_uri() + (f'?ad={quote(guest)}' if guest else '')
    with tempfile.TemporaryDirectory() as workdir:
        png = Path(workdir) / 'kart.png'
        subprocess.run([
            find_chrome(),
            '--headless=new',
            # The page is this repository's own template, rendered on build machines where the
            # Linux sandbox may be unavailable.
            '--no-sandbox',
            '--disable-gpu',
            '--hide-scrollbars',
            '--allow-file-access-from-files',
            f'--user-data-dir={workdir}/profile',
            '--virtual-time-budget=5000',
            f'--window-size={WIDTH},{HEIGHT}',
            f'--screenshot={png}',
            url,
        ], check=True, capture_output=True)
        with Image.open(png) as image:
            if image.size != (WIDTH, HEIGHT):
                raise SystemExit(f'Kart {image.size} boyutunda üretildi, {WIDTH}×{HEIGHT} bekleniyordu.')
            image.convert('RGB').save(target, 'JPEG', quality=88, optimize=True, progressive=True)
