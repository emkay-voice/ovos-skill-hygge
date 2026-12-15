# <img src='https://raw.githubusercontent.com/emkay-voice/ovos-skill-hygge/main/icon.png' card_color='#7A3E48' width='50' height='50' style='vertical-align:bottom'/> Hygge

**Something cosy on the screen when nothing else is going on.** After a few quiet minutes the screen
shows Emkay's clock – the time, the date and the weather outside – or, if you like, a scene: the fish from xfishtank, a candle, the calendar candle, the advent wreath, snow,
rain on the window, the night sky, the northern lights, lava or an old clock face – and the moment
you speak to the assistant, or another skill wants the screen, it steps aside. Made for
[Emkay](https://emkay.ai), works on any OpenVoiceOS with a screen that can show web pages.

*Hygge* (Danish, said "HOO-geh") is the feeling of a warm, quiet, cosy moment – candles lit, rain
outside, nowhere you need to be. That is what this skill tries to put on the screen.

![The scenes](https://raw.githubusercontent.com/emkay-voice/ovos-skill-hygge/main/docs/scenes.jpg)

## Examples

```
"hygge time"                          a scene now
"show the aquarium as screensaver"    that scene now
"light a candle"                      the candle, lit
"light the advent wreath"             the wreath, with as many candles lit as it's Sundays in advent
"blow out the candle"                 whoosh: the flame goes, a curl of smoke rises, the screen goes back
"what screensavers do you have?"
"turn off the screensaver" / "turn on the screensaver"

"hyggetid", "tænd et lys", "tænd adventskransen", "pust lyset ud",
"vis akvariet som pauseskærm", "slå pauseskærmen fra"          (Danish)
```

## The scenes

| | |
|---|---|
| **xfishtank** | The original fish from [xfishtank](https://sourceforge.net/projects/xfishtank/), the X11 aquarium from 1988 – all 36 of them, the shark and the jellyfish included, pixel sharp on a blue screen, two frames each, as they always swam. |
| **The aquarium** | Goldfish among swaying seaweed, a bubbler, light from above. |
| **The candle** | A candle burning quietly on the table. Not a fireplace – a candle. |
| **The calendar candle** | Burnt down to today's number. December, until Christmas Eve. |
| **The advent wreath** | Four candles in a ring of fir – one more lit each Sunday in advent, the first the most burnt down. From the first Sunday in advent to Christmas Eve. |
| **The snow** | Snow over a little street at night, light in the windows. Before Christmas, Father Christmas flies by now and then with his sleigh; after Christmas a snowman stands in the street and a reindeer wanders past. December to February. |
| **The rain** | Rain on the window pane, the lights outside blurred in the dusk, drops that run and leave a trail. |
| **The night sky** | The stars turning slowly round the pole star, a shooting star now and then, and the moon in tonight's phase. |
| **The northern lights** | Green and violet curtains over a still lake, mirrored in the water. October to March. |
| **The lava lamp** | The whole screen is the lamp: warm wax rising, merging and sinking again. |
| **The old clock** | The painted face and the top of an old Bornholm clock, showing the time. |
| **Emkay's clock** | The time, big and calm, the date, and the weather outside – in Emkay's own look. Drawn once a second, so it costs a phone next to nothing. The default. |

## When it comes, and when it goes

It comes when the assistant has been quiet for a while (5 minutes unless you change it): nobody
has said the wake word, nothing has been said, no other skill has shown anything, and no media is
playing. A skill that keeps the screen – the exercise coach during a workout, karaoke's words – holds
it back until it lets go of the screen.

It goes the moment the wake word is heard, something is said or spoken, or another skill shows a
page. Then the quiet minutes start again. A tap on the screen starts listening, as a tap on the face
does: the scenes are an HTML page in a frame of their own, so the page asks the screen around it
(`parent.postMessage({type: "mycroft.mic.listen"})`) – Emkay's screen listens for that; elsewhere
it does nothing.

On a small device – Emkay Light – only Emkay's clock comes by itself: the other scenes are drawn
30 times a second, which a phone shouldn't do for nobody. Asked for by name, any scene still comes.

## Settings

In the control panel (Hygge, under Everyday), and by voice where it says so:

- **Show a screensaver when it's quiet** – on or off ("turn off the screensaver").
- **Quiet minutes before it comes** – 5 to begin with.
- **Which scene** – *Emkay's clock* (the default); *In season*, which changes between the scenes for
  the time of year; or always one scene. The panel shows every scene with its picture, to show it now or to keep.
- **Minutes before the next scene** – how long each scene stays when it changes.
- **Show the weather outside on Emkay's clock** – on to begin with. The skill asks
  [Open-Meteo](https://open-meteo.com) (no account, no key) for the weather at the device's
  coordinates – only those go out – and keeps the answer 20 minutes. Offline, or when Emkay keeps to
  the device ("local only"), the clock just shows no weather.

## How it works

The scenes are small scripts drawn on a canvas (`scenes/<name>.js`). The skill puts the ones it
wants into one web page – `scenes/base.html`, with the date, the advent candles and so on filled in –
and shows it with OpenVoiceOS' standard `SYSTEM_HtmlFrame`. From then on the screen's own browser
draws them: nothing goes over the bus while a scene runs, which matters when it runs for hours. The
picture drifts a few pixels now and then so nothing burns into the screen.

It needs a screen that shows web pages in `SYSTEM_HtmlFrame`: Emkay (ovos-gui-visage in the
browser) and ovos-shell do. A screen without a web view shows nothing from this skill.

The skill tells the bus `ovos.hygge.shown` (with the scenes) and `ovos.hygge.hidden`, and the control
panel uses `ovos.hygge.scenes`, `.show`, `.use` and `.hide`.

A new scene is a new `scenes/<name>.js` – `SCENES.<name> = (params) => ({ draw(ctx, w, h, t, dt) })` –
an entry in `catalogue.py` (with its months), its names in every language, and its picture from
`tools/previews.py`.

## Languages

Catalan, Danish, Dutch, English, French, Galician, German, Italian, Norwegian (bokmål), Portuguese
(Brazil and Portugal), Spanish, Swedish and Basque. Everything except English and Danish is
machine translated and only loosely read through by a native Dane – corrections are very welcome.

## Category

**Entertainment**

## Tags

#screensaver #hygge #xfishtank #candle #advent #christmas #emkay

## Questions and ideas

Ask, share an idea or show what you made in [Store & Skills](https://github.com/orgs/emkay-voice/discussions/categories/store-skills) in Emkay's discussions – reading needs no account. Something that doesn't work goes in this repo's [issues](https://github.com/emkay-voice/ovos-skill-hygge/issues).

## License

Apache-2.0. Made by [emkay-voice](https://github.com/emkay-voice), maintained by Andreas Lorensen.

The xfishtank fish (`scenes/xfishtank_fish.js`, made from xfishtank's `src/fishes/*.xpm` by
`tools/xfishtank_sprites.py`) come from [xfishtank](https://sourceforge.net/projects/xfishtank/),
used under its license:

```
Copyright © 1988-1992 Jonathan Greenblatt, Dave Lemke, Eric Bina
Copyright © 2021 Eric Bina, Dave Black, TJ Phan, Vincent Renardias, Jim Rees, Willem Vermin

Permission is hereby granted, free of charge, to any person obtaining a copy of this
software and associated documentation files (the "Software"), to deal in the
Software without restriction, including without limitation the rights to use,
copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the
Software, and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED,
INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A
PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT
HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE
OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```

xfishtank itself goes back to xfish by John Bradley (1987).
