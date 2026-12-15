# Copyright 2026 emkay-voice
#
# Licensed under the Apache License, Version 2.0 (the "License");
# you may not use this file except in compliance with the License.
# You may obtain a copy of the License at
#
#     http://www.apache.org/licenses/LICENSE-2.0
#
# Unless required by applicable law or agreed to in writing, software
# distributed under the License is distributed on an "AS IS" BASIS,
# WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
# See the License for the specific language governing permissions and
# limitations under the License.

"""The scenes, when they are in season, and the page that shows them.

Every scene is a small script in scenes/<name>.js. They are put into one page
(scenes/base.html) with the skill's parameters, and the screen's own browser
draws them - so nothing goes over the bus while a scene runs."""
import datetime
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent / "scenes"

#: every scene, and the months it belongs to (empty: all year)
SCENES = {
    "xfishtank": (),
    "aquarium": (),
    "candle": (),
    "calendar_candle": (12,),
    "advent_wreath": (11, 12),
    "snow": (12, 1, 2),
    "rain": (),
    "night_sky": (),
    "aurora": (10, 11, 12, 1, 2, 3),
    "lava_lamp": (),
    "grandfather_clock": (),
    "clock": (),
}

#: scripts a scene needs besides its own
NEEDS = {"xfishtank": ("xfishtank_fish",)}

#: the scenes with a flame, which can be lit and blown out
CANDLES = ("candle", "calendar_candle", "advent_wreath")


def first_advent(year):
    """The first Sunday in advent: the fourth Sunday before Christmas Day."""
    christmas = datetime.date(year, 12, 25)
    days_back = christmas.weekday() + 1          # to the Sunday before Christmas Day
    return christmas - datetime.timedelta(days=days_back + 21)


def advent_candles(day):
    """How many candles on the advent wreath are lit on this day: one more
    each Sunday in advent, until Christmas Eve. 0 outside advent."""
    first = first_advent(day.year)
    if day < first or day > datetime.date(day.year, 12, 24):
        return 0
    return min(4, (day - first).days // 7 + 1)


def calendar_day(day):
    """The number the calendar candle is burnt down to: the date in December
    until the 24th; 0 outside."""
    return day.day if day.month == 12 and day.day <= 24 else 0


def in_season(name, day):
    """Is this scene one for this day? The calendar candle only until
    Christmas Eve, the advent wreath only in advent."""
    if name == "calendar_candle":
        return calendar_day(day) > 0
    if name == "advent_wreath":
        return advent_candles(day) > 0
    months = SCENES[name]
    return not months or day.month in months


#: the scenes a small device (Emkay Light) shows by itself: the ones drawn
#: once a second, not 30 times
LIGHT = ("clock",)


def choose(day, wanted="auto", allowed=None, light=False):
    """The scenes to show, in turn. "auto": those in season (and allowed);
    a scene's name: just that one, in season or not. On a small device
    (`light`) only the LIGHT ones come by themselves."""
    if light and wanted not in LIGHT:
        return list(LIGHT)
    if wanted in SCENES:
        return [wanted]
    names = [n for n in SCENES if (allowed is None or n in allowed) and in_season(n, day)]
    return names or [n for n in SCENES if not SCENES[n]]


def page(names, day, change_seconds=0, blown=False, lang="en-US", hour12=False, weather=None):
    """The whole page: the shared runner, the scenes' scripts and the
    parameters, as one HTML text for SYSTEM_HtmlFrame. Emkay's clock writes
    the time and date in `lang` (12 hours with AM/PM when `hour12`) and shows
    `weather` (see the skill's _weather) when it is known."""
    params = {
        "scenes": list(names),
        "change": int(change_seconds),
        # out of season (asked for by name) the wreath has all four lit, the
        # calendar candle is new
        "advent": advent_candles(day) or 4,
        "day": calendar_day(day) or 1,
        "blown": bool(blown),
        # Father Christmas flies by only until Christmas Eve; after that a
        # snowman stands in the snow
        "christmas": day.month == 11 or (day.month == 12 and day.day <= 24),
        "lang": lang,
        "hour12": bool(hour12),
        "weather": weather,
    }
    base = (HERE / "base.html").read_text(encoding="utf-8")
    scripts = [part for n in names for part in NEEDS.get(n, ()) + (n,)]
    code = "\n".join((HERE / f"{n}.js").read_text(encoding="utf-8") for n in dict.fromkeys(scripts))
    start, end = base.index("/*PARAMS*/"), base.index("/*END*/") + len("/*END*/")
    base = base[:start] + json.dumps(params) + base[end:]
    return base.replace("/*SCENES*/", code)
