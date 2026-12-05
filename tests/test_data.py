"""Every language has every text, and the control panel's page agrees with them."""
import re

import pytest

from conftest import LANGS, ROOT, load
from ovos_skill_hygge import catalogue

INTENTS = ("show", "candle", "blow", "list", "off", "on")


def _fields(text):
    return [set(re.findall(r"\{\w+\}", t)) for t in (text if isinstance(text, list) else [text])]


@pytest.mark.parametrize("lang", LANGS)
def test_every_language_has_every_text(lang):
    english = load(ROOT / "locale" / "en-US" / "hygge.json")
    texts = load(ROOT / "locale" / lang / "hygge.json")
    assert set(texts["scenes"]) == set(catalogue.SCENES)
    for scene in texts["scenes"].values():
        assert scene["name"] and scene["text"] and isinstance(scene["names"], list)
    assert set(texts["say"]) == set(english["say"])
    for key, text in english["say"].items():
        wanted = _fields(text)[0]
        for fields in _fields(texts["say"][key]):
            assert fields == wanted, (lang, key)


@pytest.mark.parametrize("lang", LANGS)
def test_intents(lang):
    for name in INTENTS:
        lines = [l for l in (ROOT / "locale" / lang / f"{name}.intent").read_text(encoding="utf-8").splitlines() if l]
        assert len(lines) >= 3, (lang, name)
        for line in lines:
            assert line.count("(") == line.count(")") and "||" not in line and "(|" not in line and "|)" not in line
            assert set(re.findall(r"\{(\w+)\}", line)) <= {"scene"}


@pytest.mark.parametrize("lang", LANGS)
def test_skill_json(lang):
    info = load(ROOT / "locale" / lang / "skill.json")
    assert info["skill_id"] == "ovos-skill-hygge.emkay-voice" and info["author"] == "emkay-voice"
    assert info["license"] == "Apache-2.0" and "emkay" in info["tags"]
    assert info["icon"].endswith("/main/icon.png") and len(info["examples"]) >= 5


@pytest.mark.parametrize("lang", LANGS)
def test_control_panel_texts(lang):
    page = (ROOT / "controlpanel.json").read_text(encoding="utf-8")
    wanted = set(re.findall(r'"(hygge\.[\w.]+)"', page))
    texts = load(ROOT / "locale" / lang / "controlpanel.json")
    assert wanted <= set(texts), sorted(wanted - set(texts))


def test_the_form_offers_every_scene():
    page = load(ROOT / "controlpanel.json")
    form = next(b for b in page["blocks"] if b["type"] == "form")
    scene = next(f for f in form["fields"] if f["name"] == "scene")
    assert [o["value"] for o in scene["options"]] == ["auto"] + list(catalogue.SCENES)
