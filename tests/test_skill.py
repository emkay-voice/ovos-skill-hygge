"""The skill on a fake bus: quiet minutes, stepping aside, candles and the panel."""
import pytest
from ovos_bus_client.message import Message


def utterance(text, **data):
    return Message("test", dict(data, utterance=text))


def quiet(skill, minutes):
    skill._clock.t += minutes * 60
    skill._check()


def test_after_quiet_minutes_emkays_clock_comes(skill):
    quiet(skill, 4)
    assert skill.pages == []
    quiet(skill, 1.5)
    assert len(skill.pages) == 1 and "SCENES.clock =" in skill.pages[0]
    assert skill._shown == ["clock"] and skill.said == []


def test_in_season_the_scenes_for_the_time_of_year_come(skill):
    skill.settings["scene"] = "auto"
    quiet(skill, 5.5)
    assert len(skill.pages) == 1 and "SCENES.advent_wreath =" in skill.pages[0]


def test_it_steps_aside_when_someone_speaks(skill):
    quiet(skill, 6)
    skill.bus.emit(Message("recognizer_loop:wakeword", {}))
    assert skill.released == 1 and skill._shown is None
    quiet(skill, 2)
    assert len(skill.pages) == 1                      # the quiet minutes start again


@pytest.mark.parametrize("name", ["recognizer_loop:record_begin", "ovos.listener.record.started",
                                  "recognizer_loop:utterance", "ovos.utterance.handle"])
def test_it_steps_aside_under_the_old_and_the_ovos_names(skill, name):
    quiet(skill, 6)
    skill.bus.emit(Message(name, {}))
    assert skill.released == 1 and skill._shown is None


@pytest.mark.parametrize("name", ["speak", "ovos.utterance.speak"])
def test_its_own_words_do_not_count(skill, name):
    skill.handle_candle(utterance("light a candle"))
    skill.bus.emit(Message(name, {"utterance": "x"}, {"skill_id": skill.skill_id}))
    assert skill.released == 0


def test_a_skill_holding_the_screen_keeps_it(skill):
    skill.bus.emit(Message("gui.page.show", {"page_names": ["SYSTEM_ImageFrame"], "__from": "coach", "__idle": True}))
    quiet(skill, 30)
    assert skill.pages == []
    skill.bus.emit(Message("mycroft.gui.screen.close", {"skill_id": "coach"}))
    quiet(skill, 6)
    assert len(skill.pages) == 1


def test_a_passing_page_just_counts_as_something_happening(skill):
    quiet(skill, 4)
    skill.bus.emit(Message("gui.page.show", {"page_names": ["x"], "__from": "weather", "__idle": None}))
    quiet(skill, 4)
    assert skill.pages == []
    quiet(skill, 2)
    assert len(skill.pages) == 1


def test_not_over_media(skill):
    skill.bus.emit(Message("ovos.common_play.player.state", {"state": 1}))
    quiet(skill, 30)
    assert skill.pages == []


def test_light_a_candle(skill):
    skill.handle_candle(utterance("light the advent wreath"))
    assert "SCENES.advent_wreath =" in skill.pages[0] and "SCENES.candle =" not in skill.pages[0]
    assert skill.said == ["There - the advent wreath is lit."]
    skill.handle_candle(utterance("light a candle"))
    assert "SCENES.candle =" in skill.pages[1]


def test_blow_out_the_candle(skill):
    skill.handle_candle(utterance("light a candle"))
    skill.bus.emit(Message("recognizer_loop:wakeword", {}))   # "hey Emkay": the candle steps aside
    skill.handle_blow(utterance("blow out the candle"))
    assert '"blown": true' in skill.pages[-1] and skill.said[-1] == "Whoosh."
    seconds, fn, args = skill.timers[-1]
    assert seconds == 9
    fn(*args)
    assert skill._shown is None
    skill.handle_blow(utterance("blow out the candle"))
    assert skill.said[-1] == "There's no candle lit right now."


def test_show_a_scene_by_name(skill):
    skill.handle_show(utterance("show the northern lights as screensaver", scene="the northern lights"))
    assert "SCENES.aurora =" in skill.pages[0] and "SCENES.snow =" not in skill.pages[0]


def test_the_longest_name_wins(skill):
    assert skill._find_scene("light the calendar candle") == "calendar_candle"
    assert skill._find_scene("the candle") == "candle"
    assert skill._find_scene("the weather") is None


def test_list_and_switch_off(skill):
    skill.handle_list(utterance("what screensavers do you have"))
    assert skill.said[0].startswith("I can show xfishtank, the aquarium") and " and Emkay's clock." in skill.said[0]
    skill.handle_off(utterance("turn off the screensaver"))
    quiet(skill, 60)
    assert skill.pages == [] and skill.settings["enabled"] is False
    skill.handle_on(utterance("turn on the screensaver"))
    assert skill.said[-1] == "The screensaver is on. It comes after 5 quiet minutes."


def test_the_control_panel(skill):
    answers = []
    skill.bus.on("ovos.hygge.scenes.response", lambda m: answers.append(m.data))
    skill.bus.emit(Message("ovos.hygge.scenes"))
    items = answers[0]["items"]
    assert items[0]["name"] == "xfishtank" and items[1]["name"] == "The aquarium"
    assert items[1]["picture"] == "aquarium.jpg" and all("season" in i for i in items)
    skill.bus.emit(Message("ovos.hygge.show", {"id": "rain"}))
    assert "SCENES.rain =" in skill.pages[-1]
    skill.bus.emit(Message("ovos.hygge.use", {"id": "snow"}))
    assert skill.settings["scene"] == "snow"
    skill.bus.emit(Message("ovos.hygge.hide"))
    assert skill._shown is None


def test_emkays_clock_shows_the_weather_when_it_can(skill, monkeypatch):
    import requests
    asked = []

    class Answer:
        def json(self):
            return {"current": {"temperature_2m": 3.4, "weather_code": 3, "is_day": 1}}

    def get(url, timeout):
        asked.append(url)
        return Answer()
    monkeypatch.setattr(requests, "get", get)
    monkeypatch.setattr(type(skill), "location", property(
        lambda s: {"coordinate": {"latitude": 55.99, "longitude": 12.48}, "city": {"name": "Kvistgård"}}))
    skill.bus.emit(Message("ovos.hygge.show", {"id": "clock"}))
    assert "SCENES.clock" in skill.pages[-1] and '"temp": 3.4' in skill.pages[-1]
    assert "latitude=55.99" in asked[0] and "Kvistg" not in asked[0]     # only the coordinates go out
    skill.bus.emit(Message("ovos.hygge.show", {"id": "clock"}))
    assert len(asked) == 1                                                # kept a while


def test_emkays_clock_goes_without_weather_offline_or_when_switched_off(skill, monkeypatch):
    import requests

    def offline(url, timeout):
        raise requests.ConnectionError("local only")
    monkeypatch.setattr(requests, "get", offline)
    monkeypatch.setattr(type(skill), "location", property(lambda s: {"coordinate": {"latitude": 55.99, "longitude": 12.48}}))
    skill.bus.emit(Message("ovos.hygge.show", {"id": "clock"}))
    assert '"weather": null' in skill.pages[-1]
    skill.settings["clock_weather"] = False
    skill._weather_cache = (None, -10 ** 9)
    assert skill._weather() is None


def test_on_emkay_light_only_the_clock_comes_by_itself_but_a_scene_asked_for_does(skill):
    skill.config_core["emkay"] = {"profile": "light"}
    skill.settings["scene"] = "auto"
    quiet(skill, 5.5)
    assert "SCENES.clock =" in skill.pages[-1] and "SCENES.snow =" not in skill.pages[-1]
    skill.bus.emit(Message("ovos.hygge.show", {"id": "aquarium"}))
    assert "SCENES.aquarium =" in skill.pages[-1]
