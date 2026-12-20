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

"""Hygge: something cosy on the screen when nothing else is going on.

After a few quiet minutes the screen shows a scene - xfishtank's fish, a
candle, the calendar candle, the advent wreath, snow, rain on the window,
the night sky, the northern lights, lava, a Bornholm clock - and the moment
someone speaks to the assistant, or something else wants the screen, it
steps aside. "Light a candle" lights one at once; "blow out the candle"
blows it out. Made for Emkay, works on any OpenVoiceOS with a screen that
can show web pages. See README.md.
"""
import datetime
import random
import threading
import time

from ovos_bus_client.message import Message
from ovos_bus_names import add_event_both, is_name
from ovos_utils import classproperty
from ovos_utils.process_utils import RuntimeRequirements
from ovos_workshop.decorators import intent_handler
from ovos_workshop.skills import OVOSSkill

from . import catalogue

BUS = "ovos.hygge."
DEFAULTS = {
    "enabled": True,
    "idle_minutes": 5,
    # Emkay's clock unless chosen otherwise; "auto" changes with the seasons
    "scene": "clock",
    "change_minutes": 15,
    "clock_weather": True,
}
#: the weather on Emkay's clock is fetched again after this long (seconds)
WEATHER_SECONDS = 20 * 60
#: Open-Meteo: no key, and only the coordinates go out
WEATHER_URL = ("https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}"
               "&current=temperature_2m,weather_code,is_day&temperature_unit={unit}")
#: how often the skill looks whether it is quiet enough (seconds)
CHECK_SECONDS = 20
#: a blown-out candle smokes this long before the screen goes back
BLOWN_SECONDS = 9
#: "blow out the candle" still finds the candle this long after it was shown
CANDLE_MEMORY_SECONDS = 15 * 60
#: what someone doing something sounds like on the bus (a skill's page on
#: the screen too - see handle_page)
ACTIVITY = ("recognizer_loop:wakeword", "recognizer_loop:record_begin",
            "recognizer_loop:utterance", "speak")


def _title(name):
    """A scene's name to show: capitalised, except xfishtank, which is a name."""
    return name if name == "xfishtank" else name[:1].upper() + name[1:]


class HyggeSkill(OVOSSkill):

    @classproperty
    def runtime_requirements(self):
        # the scenes are drawn on the device: no network needed (Emkay's clock
        # shows the weather outside when it can, and goes without it otherwise)
        return RuntimeRequirements(
            internet_before_load=False, network_before_load=False,
            requires_internet=False, requires_network=False,
            no_internet_fallback=True, no_network_fallback=True)

    def __init__(self, *args, **kwargs):
        self._clock = time.monotonic            # the tests use their own
        self._today = datetime.date.today        # the tests use their own
        self._quiet_since = time.monotonic()
        self._shown = None                       # the scenes on the screen now, or None
        self._last_candle = (None, 0.0)          # the last candle shown, and when
        self._playing = False                    # media is playing: no scenes over it
        self._holding = {}                       # skills holding the screen: skill_id -> until
        self._timer = None
        self._weather_cache = (None, -WEATHER_SECONDS)   # (weather, when)
        self._lock = threading.Lock()
        super().__init__(*args, **kwargs)

    def initialize(self):
        self._quiet_since = self._clock()
        for msg_type in ACTIVITY:
            add_event_both(self, msg_type, self.handle_activity)   # and its ovos.* name, once
        self.add_event("gui.page.show", self.handle_page)
        self.add_event("mycroft.gui.screen.close", self.handle_page_closed)
        self.add_event("ovos.common_play.player.state", self.handle_player_state)
        for msg_type, handler in (("scenes", self.handle_panel_scenes),
                                  ("show", self.handle_panel_show),
                                  ("use", self.handle_panel_use),
                                  ("hide", self.handle_panel_hide)):
            self.add_event(BUS + msg_type, handler)
        self._later(CHECK_SECONDS, self._check)

    def shutdown(self):
        if self._timer:
            self._timer.cancel()
        super().shutdown()

    # -- settings and texts -------------------------------------------------

    def _setting(self, key):
        return self.settings.get(key, DEFAULTS[key])

    def _flag(self, key):
        value = self._setting(key)
        if isinstance(value, str):
            return value.strip().lower() not in ("false", "0", "no", "off", "")
        return bool(value)

    def _minutes(self, key, low, high):
        try:
            return max(low, min(high, float(self._setting(key))))
        except (TypeError, ValueError):
            return DEFAULTS[key]

    def _texts(self):
        return self.resources.load_json_file("hygge.json")

    def _say(self, key, **values):
        text = self._texts()["say"][key]
        if isinstance(text, list):
            text = random.choice(text)
        self.speak(text.format(**values))

    def _name(self, scene):
        return self._texts()["scenes"][scene]["name"]

    def _find_scene(self, utterance):
        """The scene an utterance names, by any of its names, or None.
        The longest name wins ("the calendar candle" before "the candle")."""
        utterance = (utterance or "").lower()
        found = []
        for scene, words in self._texts()["scenes"].items():
            for name in [words["name"]] + words.get("names", []):
                if name.lower() in utterance:
                    found.append((len(name), scene))
        return max(found)[1] if found else None

    # -- quiet or busy ---------------------------------------------------------

    def _later(self, seconds, fn, *args):
        """fn(*args) in `seconds`, beside the skill (on Emkay, on the browser's
        event loop)."""
        timer = threading.Timer(seconds, fn, args)
        timer.daemon = True
        timer.start()
        if fn == self._check:
            self._timer = timer

    def handle_activity(self, message):
        """Someone talks to the assistant, or it speaks: not quiet any more,
        and the scene steps aside."""
        if is_name(message.msg_type, "speak") and message.context.get("skill_id") == self.skill_id:
            return                                # our own words
        self._busy()

    def handle_page(self, message):
        """Another skill shows a page. One that keeps the screen (an exercise
        on the coach's screen, karaoke's words) holds the scenes back until it
        lets go; any other page just counts as something happening."""
        source = message.data.get("__from")
        if source == self.skill_id:
            return                                # our own scene
        keep = message.data.get("__idle")
        if keep is True:
            self._holding[source] = float("inf")
        elif isinstance(keep, (int, float)) and keep > 0:
            self._holding[source] = self._clock() + keep
        self._busy()

    def handle_page_closed(self, message):
        self._holding.pop(message.data.get("skill_id"), None)
        self._quiet_since = self._clock()

    def _busy(self):
        self._quiet_since = self._clock()
        if self._shown is not None:
            self._hide()

    def handle_player_state(self, message):
        # OCP's player: 1 is playing, 2 paused, 0 stopped
        self._playing = message.data.get("state") == 1
        self._quiet_since = self._clock()

    def _check(self):
        try:
            if self._quiet_enough():
                self._show_scenes()
        finally:
            self._later(CHECK_SECONDS, self._check)

    def _quiet_enough(self):
        now = self._clock()
        held = any(until > now for until in self._holding.values())
        return (self._flag("enabled") and self._shown is None and not self._playing and not held
                and self._clock() - self._quiet_since >= self._minutes("idle_minutes", 1, 240) * 60)

    # -- the screen --------------------------------------------------------------

    def _show_scenes(self, scenes=None, blown=False):
        """Put scenes on the screen: those asked for, or what the settings
        and the time of year choose. The screen draws them itself."""
        today = self._today()
        if scenes is None:
            scenes = catalogue.choose(today, self._setting("scene"), light=self._light())
            random.shuffle(scenes)
        change = 0 if blown else self._minutes("change_minutes", 1, 240) * 60
        hour12 = self.config_core.get("time_format", "full") == "half"
        weather = self._weather() if "clock" in scenes else None
        html = catalogue.page(scenes, today, change_seconds=change, blown=blown,
                              lang=self.lang, hour12=hour12, weather=weather)
        with self._lock:
            self._shown = list(scenes)
            first_candle = next((s for s in scenes if s in catalogue.CANDLES), None)
            if first_candle and not blown:
                self._last_candle = (first_candle, self._clock())
            self.gui.show_html(html, override_idle=True)
        self.bus.emit(Message(BUS + "shown", {"scenes": list(scenes), "blown": blown}))

    def _light(self):
        """On a small device – Emkay Light (emkay.profile "light" in
        mycroft.conf) – only Emkay's clock comes by itself: it is drawn once a
        second, the other scenes 30 times. Asked for by name, any scene comes."""
        return (self.config_core.get("emkay") or {}).get("profile") == "light"

    def _weather(self):
        """The weather outside for Emkay's clock: {temp, code, day, place, unit},
        or None. Only the device's coordinates go to Open-Meteo, and only when the
        setting allows it; without the network (offline, or Emkay's "local only")
        the clock just shows no weather. Kept a while, so a clock shown again
        doesn't ask again."""
        if not self._flag("clock_weather"):
            return None
        cached, when = self._weather_cache
        if self._clock() - when < WEATHER_SECONDS:
            return cached
        weather = None
        try:
            import requests
            coord = self.location.get("coordinate", {})
            lat, lon = coord.get("latitude"), coord.get("longitude")
            if lat is not None and lon is not None:
                unit = "fahrenheit" if self.config_core.get("system_unit") == "imperial" else "celsius"
                now = requests.get(WEATHER_URL.format(lat=lat, lon=lon, unit=unit), timeout=5).json()["current"]
                weather = {"temp": now["temperature_2m"], "code": now["weather_code"], "day": bool(now["is_day"]),
                           "place": (self.location.get("city") or {}).get("name", ""), "unit": unit}
        except Exception as e:   # offline, local only, or no answer: no weather on the clock
            self.log.debug(f"no weather for the clock: {e}")
        self._weather_cache = (weather, self._clock())
        return weather

    def _hide(self):
        with self._lock:
            if self._shown is None:
                return
            self._shown = None
            self.gui.release()
        self.bus.emit(Message(BUS + "hidden", {}))

    # -- what you can say ----------------------------------------------------------

    @intent_handler("show.intent")
    def handle_show(self, message):
        """"Hygge time", "show the aquarium as a screensaver": a scene now."""
        scene = self._find_scene(message.data.get("scene") or message.data.get("utterance"))
        self._say("showing")
        self._show_scenes([scene] if scene else None)

    @intent_handler("candle.intent")
    def handle_candle(self, message):
        """"Light a candle": the candle - or the calendar candle or the advent
        wreath, when they are named - right away."""
        scene = self._find_scene(message.data.get("utterance"))
        if scene not in catalogue.CANDLES:
            scene = "candle"
        self._say("lit", name=self._name(scene))
        self._show_scenes([scene])

    @intent_handler("blow.intent")
    def handle_blow(self, message):
        """"Blow out the candle": the last candle shown is blown out - the
        flame goes, smoke curls up - and the screen goes back."""
        scene, when = self._last_candle
        if not scene or self._clock() - when > CANDLE_MEMORY_SECONDS:
            self._say("no_candle")
            return
        self._last_candle = (None, 0.0)
        self._show_scenes([scene], blown=True)
        self._say("blown")
        self._later(BLOWN_SECONDS, self._hide)

    @intent_handler("list.intent")
    def handle_list(self, message):
        names = [self._name(s) for s in catalogue.SCENES]
        self._say("list", list=self._join(names))

    @intent_handler("off.intent")
    def handle_off(self, message):
        self.settings["enabled"] = False
        self.settings.store()
        self._hide()
        self._say("off")

    @intent_handler("on.intent")
    def handle_on(self, message):
        self.settings["enabled"] = True
        self.settings.store()
        self._say("on", minutes=int(self._minutes("idle_minutes", 1, 240)))

    def _join(self, names):
        word = self._texts()["say"]["and"]
        return names[0] if len(names) == 1 else ", ".join(names[:-1]) + f" {word} " + names[-1]

    def can_stop(self, message=None) -> bool:
        """ovos-workshop 8 asks before it stops a skill: only while a scene is shown."""
        return self._shown is not None

    def stop(self):
        if self._shown is not None:
            self._hide()
            return True
        return False

    # -- the control panel -----------------------------------------------------------

    def handle_panel_scenes(self, message):
        """Every scene, with its picture, what it is and whether it is in season."""
        texts = self._texts()
        today = self._today()
        items = [{"id": s, "name": _title(texts["scenes"][s]["name"]),
                  "text": texts["scenes"][s]["text"], "picture": f"{s}.jpg",
                  "season": catalogue.in_season(s, today)} for s in catalogue.SCENES]
        self.bus.emit(message.response({"items": items, "shown": self._shown or [],
                                        "scene": self._setting("scene")}))

    def handle_panel_show(self, message):
        scene = (message.data or {}).get("id")
        if scene not in catalogue.SCENES:
            self.bus.emit(message.response({"error": "unknown scene"}))
            return
        self._show_scenes([scene])
        self.bus.emit(message.response({"shown": scene}))

    def handle_panel_use(self, message):
        scene = (message.data or {}).get("id")
        if scene not in catalogue.SCENES and scene != "auto":
            self.bus.emit(message.response({"error": "unknown scene"}))
            return
        self.settings["scene"] = scene
        self.settings.store()
        self.bus.emit(message.response({"scene": scene}))

    def handle_panel_hide(self, message):
        self.bus.emit(message.response({"hidden": self.stop()}))
