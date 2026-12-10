"""Build the invitation and personalized Open Graph pages for static hosting."""

import argparse
from hashlib import sha256
from html import escape
from pathlib import Path
from shutil import copy2
from unicodedata import normalize
from urllib.parse import urlsplit, urlunsplit

from kart import render_card

SOURCE = Path(__file__).resolve().parent
CARD = 'kart.jpg'
EVENT = '16 Ocak 2027 Cumartesi · 19.00 · Çamlıca Köşk, Cam Salon'


def page_html(template, site_url, path='', guest=''):
    page_url = site_url + path
    og = {
        'type': 'website',
        'locale': 'tr_TR',
        'title': guest or 'Nişan davetiyesi',
        'description': EVENT,
        'url': page_url,
        'image': page_url + CARD,
        'image:type': 'image/jpeg',
        'image:width': '1200',
        'image:height': '630',
        'image:alt': (f'Sevgili {guest}. ' if guest else '') + 'Altın varak yazılı, çiçekli nişan davetiyesi: Erva Nur Demirci ve Barış Delikaya. ' + EVENT,
    }
    tags = [f'<meta property="og:{key}" content="{escape(value, quote=True)}">' for key, value in og.items()]
    tags.append(f'<link rel="canonical" href="{escape(page_url, quote=True)}">')
    if guest:
        tags.extend(['<base href="../../">', '<meta name="robots" content="noindex">'])

    html = template.replace('<!-- share-metadata -->', '\n  '.join(tags))
    if guest:
        html = html.replace(
            '<p class="envelope-recipient" hidden></p>',
            f'<p class="envelope-recipient">{escape(guest)}</p>',
        ).replace(
            '<p class="salutation" id="salutation" hidden></p>',
            f'<p class="salutation" id="salutation">Sevgili {escape(guest)},</p>',
        )
    return html


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('site_url', help='Public site root, including any repository subpath')
    parser.add_argument('output', type=Path, help='New or empty directory for the generated site')
    parser.add_argument('guests', nargs='*', help='Each entry is one person, couple or family')
    args = parser.parse_args()

    url = urlsplit(args.site_url)
    local = url.scheme == 'http' and url.hostname in ('localhost', '127.0.0.1')
    if not ((url.scheme == 'https' or local) and url.hostname and not (
        url.query or url.fragment or url.username or url.password
    )):
        parser.error('Use an absolute HTTPS URL with no credentials, query or fragment.')
    site_url = urlunsplit(url._replace(path=url.path.rstrip('/') + '/'))
    if args.output.exists() and (not args.output.is_dir() or any(args.output.iterdir())):
        parser.error('Choose a new or empty output directory.')
    guests = dict.fromkeys(normalize('NFC', ' '.join(guest.split())) for guest in args.guests)
    if any(not guest or len(guest) > 100 for guest in guests):
        parser.error('Each guest label must contain 1–100 characters.')

    template = (SOURCE / 'index.html').read_text(encoding='utf-8')
    fonts = [path.relative_to(SOURCE).as_posix() for path in sorted((SOURCE / 'fonts').iterdir())]
    for asset in ('style.css', 'invitation.js', 'nisan.ics', 'art/roses.svg', 'art/peonies.svg', *fonts):
        target = args.output / asset
        target.parent.mkdir(parents=True, exist_ok=True)
        copy2(SOURCE / asset, target)

    (args.output / 'index.html').write_text(page_html(template, site_url), encoding='utf-8')
    render_card(args.output / CARD)
    print(site_url)

    for guest in guests:
        code = sha256(guest.encode('utf-8')).hexdigest()[:20]
        path = f'd/{code}/'
        target = args.output / path
        target.mkdir(parents=True, exist_ok=True)
        (target / 'index.html').write_text(page_html(template, site_url, path, guest), encoding='utf-8')
        render_card(target / CARD, guest)
        print(f'{guest}\t{site_url}{path}')


if __name__ == '__main__':
    main()
