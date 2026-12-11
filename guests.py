"""How a guest label is written and where its personal page lives."""

from hashlib import sha256
from unicodedata import normalize


def clean_label(label):
    return normalize('NFC', ' '.join(label.split()))


def is_valid(label):
    return 0 < len(label) <= 100


def page_path(label):
    return f'd/{sha256(label.encode("utf-8")).hexdigest()[:20]}/'
