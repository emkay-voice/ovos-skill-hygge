"""Shared fixtures. The package is installed (pip install -e .), so it is
imported as ovos_skill_hygge."""
import datetime
import itertools
import json
import os
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

# keep the tests' configuration and data out of the user's folders
_TMP = tempfile.mkdtemp(prefix="hygge-tests-")
os.environ["XDG_CONFIG_HOME"] = os.path.join(_TMP, "config")
os.environ["XDG_DATA_HOME"] = os.path.join(_TMP, "data")

import pytest  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
#: Emkay's languages (emkay-voice/design's languages.json) have every text. Other
#: languages come one file at a time from OVOS Localize, so they may be partial.
LANGS = ["ca-ES", "da-DK", "de-DE", "en-US", "es-ES", "eu-ES", "fr-FR", "gl-ES", "it-IT", "nb-NO", "nl-NL",
         "pt-BR", "pt-PT", "sv-SE"]
_ids = itertools.count(1)


def load(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))


class Clock:
    """A clock the tests move on by hand."""

    def __init__(self):
        self.t = 1000.0

    def __call__(self):
        return self.t


@pytest.fixture
def skill():
    from ovos_utils.fakebus import FakeBus
    from ovos_skill_hygge import HyggeSkill
    import ovos_skill_hygge as package
    HyggeSkill.__del__ = lambda self: None
    package.random.choice = lambda options: options[0]     # the first way of saying it
    package.random.shuffle = lambda items: None
    s = HyggeSkill(bus=FakeBus(), skill_id=f"ovos-skill-hygge.test{next(_ids)}")
    s.said, s.pages, s.released, s.timers = [], [], 0, []
    s.speak = lambda text, *a, **k: s.said.append(text)
    s.gui.show_html = lambda html, **k: s.pages.append(html)

    def release():
        s.released += 1
    s.gui.release = release
    s._later = lambda seconds, fn, *args: s.timers.append((seconds, fn, args))
    s._clock = Clock()
    s._today = lambda: datetime.date(2026, 12, 13)        # third Sunday in advent
    s._quiet_since = s._clock()
    yield s
    s.shutdown()
