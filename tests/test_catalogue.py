"""The scenes, their seasons and the page that shows them."""
import datetime
import json
import re

import pytest

from conftest import ROOT
from ovos_skill_hygge import catalogue

D = datetime.date


@pytest.mark.parametrize("year, first", [(2024, D(2024, 12, 1)), (2025, D(2025, 11, 30)),
                                         (2026, D(2026, 11, 29)), (2027, D(2027, 11, 28)),
                                         (2028, D(2028, 12, 3)), (2033, D(2033, 11, 27))])
def test_first_sunday_in_advent(year, first):
    assert catalogue.first_advent(year) == first
    assert first.weekday() == 6


def test_one_more_candle_each_sunday_until_christmas_eve():
    assert catalogue.advent_candles(D(2026, 11, 28)) == 0
    assert catalogue.advent_candles(D(2026, 11, 29)) == 1
    assert catalogue.advent_candles(D(2026, 12, 5)) == 1
    assert catalogue.advent_candles(D(2026, 12, 6)) == 2
    assert catalogue.advent_candles(D(2026, 12, 20)) == 4
    assert catalogue.advent_candles(D(2026, 12, 24)) == 4
    assert catalogue.advent_candles(D(2026, 12, 25)) == 0


def test_the_calendar_candle_is_for_the_days_before_christmas():
    assert catalogue.calendar_day(D(2026, 12, 1)) == 1
    assert catalogue.calendar_day(D(2026, 12, 24)) == 24
    assert catalogue.calendar_day(D(2026, 12, 25)) == 0
    assert catalogue.calendar_day(D(2026, 11, 30)) == 0


def test_in_season():
    summer, december, january = D(2026, 7, 1), D(2026, 12, 10), D(2027, 1, 10)
    assert catalogue.choose(summer) == ["xfishtank", "aquarium", "candle", "rain", "night_sky",
                                        "lava_lamp", "grandfather_clock", "clock"]
    assert {"calendar_candle", "advent_wreath", "snow", "aurora"} <= set(catalogue.choose(december))
    assert "calendar_candle" not in catalogue.choose(january) and "snow" in catalogue.choose(january)


def test_a_named_scene_comes_in_or_out_of_season():
    assert catalogue.choose(D(2026, 7, 1), "advent_wreath") == ["advent_wreath"]


def test_choose_keeps_to_the_allowed_scenes():
    assert catalogue.choose(D(2026, 7, 1), allowed={"candle", "snow"}) == ["candle"]


def _params(html):
    return json.loads(re.search(r'const PARAMS = (\{.*?\});', html).group(1))


def test_the_page_holds_the_scenes_and_their_parameters():
    html = catalogue.page(["advent_wreath", "snow"], D(2026, 12, 13), change_seconds=600)
    assert "/*SCENES*/" not in html and "/*PARAMS*/" not in html
    assert "SCENES.advent_wreath =" in html and "SCENES.snow =" in html and "SCENES.candle =" not in html
    assert _params(html) == {"scenes": ["advent_wreath", "snow"], "change": 600, "advent": 3, "day": 13,
                             "blown": False, "christmas": True, "lang": "en-US", "hour12": False, "weather": None}


def test_after_christmas_no_father_christmas():
    assert _params(catalogue.page(["snow"], D(2026, 12, 27)))["christmas"] is False
    assert _params(catalogue.page(["snow"], D(2027, 1, 5)))["christmas"] is False


def test_out_of_season_the_wreath_has_all_four_lit():
    assert _params(catalogue.page(["advent_wreath"], D(2026, 7, 1)))["advent"] == 4


def test_xfishtank_brings_its_fish():
    html = catalogue.page(["xfishtank"], D(2026, 7, 1))
    assert "const XFISH" in html and html.index("const XFISH") < html.index("SCENES.xfishtank =")


def test_every_scene_has_its_script_and_picture():
    for name in catalogue.SCENES:
        assert (ROOT / "scenes" / f"{name}.js").read_text().startswith("//")
        assert f"SCENES.{name} = " in (ROOT / "scenes" / f"{name}.js").read_text()
        assert (ROOT / "images" / f"{name}.jpg").is_file()
    assert set(catalogue.CANDLES) <= set(catalogue.SCENES)


def test_emkays_clock_gets_the_language_hours_and_weather():
    weather = {"temp": 3.4, "code": 3, "day": True, "place": "Kvistgård", "unit": "celsius"}
    html = catalogue.page(["clock"], datetime.date(2026, 12, 15), lang="da-DK", hour12=False, weather=weather)
    assert "SCENES.clock" in html
    assert '"lang": "da-DK"' in html and '"hour12": false' in html and "Kvistg" in html
    assert '"weather": null' in catalogue.page(["clock"], datetime.date(2026, 12, 15))


def test_a_small_device_gets_only_the_clock_by_itself():
    day = datetime.date(2026, 12, 15)
    assert catalogue.choose(day, "auto", light=True) == ["clock"]
    assert catalogue.choose(day, "aquarium", light=True) == ["clock"]
    assert catalogue.choose(day, "clock", light=True) == ["clock"]
    assert "every: 1000" in (catalogue.HERE / "clock.js").read_text()
