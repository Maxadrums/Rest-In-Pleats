# Rest in Pleats

The laundry, dry cleaner and tailor of Mortimer J. Comsabach, the retired Grim Reaper, for Spectralvania. Outside and inside, made entirely by code.

The house wears Mort's old robe. It has been washed, pressed into knife pleats and pegged out over the rafters: the hood covers the gable, the care label hangs over the eaves, and a bone hand hangs out of each sleeve. In the shadow of the hood he is asleep, with his reading glasses on. The scythe is retired too: it is his grin, and it carries the neon sign. Inside, the house goes from cold blue to warm, and at the top all the sand from everyone's used-up hourglasses has become a private beach for the day off he never took.

![Street](previews/01_street.jpg)

| Mort | The day off |
|---|---|
| ![Mort](previews/close_mort.jpg) | ![Attic](previews/08_day_off.jpg) |

| River side, with the watch he stopped | Blind date at Single Socks |
|---|---|
| ![Back](previews/back.jpg) | ![Socks](previews/blind_date.jpg) |

| The laundromat | Dry cleaning |
|---|---|
| ![Laundromat](previews/03_laundromat.jpg) | ![Dry cleaning](previews/05_dry_cleaning.jpg) |

| Side with the hourglass | The laundromat from 30 cm |
|---|---|
| ![Right side](previews/side_right.jpg) | ![Dog](previews/dog_laundromat.jpg) |

## Look at it

Open `index.html` in a browser. It is one file and works without internet.

| Control | What it does |
|---|---|
| W A S D or arrow keys | walk |
| Shift | hurry |
| drag the mouse | look around |
| double-click | lock the mouse, Esc lets go |
| G | dog view, eye at 30 cm |
| 1 to 9 and 0 | jump to a view |
| H | hide the menu |
| phone or tablet | drag on the left to walk, on the right to look |

Doors open when you come close. The clothes rail and the river wheel turn by themselves.

![Version 1 left, version 2 right](previews/version_1_and_2.jpg)

Left the first version, right the second.

## Rooms

- **Laundromat**: Mort beside his counter, three barrel washers called Styx, Lethe and Acheron with hourglass timers, soap that got away, a moving rail of clean clothes, and a customer in a loan robe with nobody in it, because his only sheet is in machine two.
- **Dry cleaning**: the boiler with the eternal flame, three tanks that turn slime into less slime and then water, with a customer in each, the coffin press, and a wringer driven by the river wheel.
- **Single Socks**: a wall of niches, one sock in each, one pair that found each other, and a blind date for two that have not yet.
- **Tailor**: a gown with fifty-odd pleats for a lady who is mostly ribs, mirrors that show her as she remembers herself, the cutting table with Mort's Sunday robe and the cat that owns it now, and three customers who will never be easy.
- **Day off** (attic): beach, sun lamp, deckchair, a palm of old collars, a sandcastle of the house, the ferry on a sea of blue sheets, a sky of more sheets, a shirt that was never worn, and a letter from Agnes.

Outside: ghosts on the washing line, one that is escaping down a rope of socks, the great hourglass that feeds sand to the attic, the slime wheel, the pipe where the river goes in, the skull that gives it back washed, ducks on their way to the clean end, his stopped pocket watch, a chute for lost socks, and a night drop that somebody tried to use in person.

## Files

| File | What |
|---|---|
| `SM_D_pleats.glb` | the model, in named parts |
| `pleats.json` | outer size, 2 door leaves, 40 lights, 13 steam points, 26 moving parts and credits, in Unreal centimetres |
| `index.html` | the walk-through |
| `previews/` | pictures, person height and dog height |
| `source/` | the code, textures and fonts |
| `LICENSES.txt` | licences of third-party material |

## Size

Real metres, origin on the ground in the middle of the front door, street side along +x.

- The house is 10.6 m deep and 8.2 m wide at the walls. The highest chimney cap is at 16.0 m.
- With scythe, wheel, washing line and hourglass it takes x −15.1 to 3.6 m, z −7.1 to 7.4 m. That is 18.7 × 14.5 m, ducks and handcart included.
- The quay goes 1.5 m below ground. The river surface should lie 0.55 m below ground, from x −11.7 m outwards.
- Floors are level at 0.17, 3.60 and 6.80 m. The coffin door opening is 1.56 m at its widest and 2.63 m high.

## For Unreal

- `SM_D_pleats` is fixed. `_door` and `_door2` have their origin on the hinge. `_sign` and `_fx` (glass and water) are separate parts. `_col` is the simple collision mesh, with ramps on the stairs.
- `open_degrees` in `pleats.json` is the yaw to use in Unreal. In glTF viewers the same turn has the opposite sign.
- **Steam is not in the model.** `steam` in `pleats.json` lists each vent and chimney with place, direction, width, height and strength, ready for a particle system.
- No light is baked into the model, only soft corner shadows in the vertex colours. The browser page has its own baked light.
- The uneven stones close to the walls, the quay and the wheel belong to the model. The river, the far bank, the rest of the street, street lamps, sky and steam exist only on the browser page.
- **Moving parts** are listed under `moving` in `pleats.json`. `_wheel` has its origin on the axle and turns around X (`degrees_per_second`). `_hang01` to `_hang25` are the clothes, each with its origin on the rail. They follow the closed loop in `rail`, starting `start_cm` along it, and turn with the curve. Left alone they hang in a good still pose.
- Import into Unreal has not been tried yet.

## Build it again

Needs Node 22.

```
cd source
npm install
node build.mjs          # everything, a few minutes
node build.mjs --fast   # rougher shadows, under a minute
node check.mjs          # size limits, walk routes, overlapping faces, flicker, views too dark or too bright. Needs Chromium (set CHROME=path)
node look.mjs list.mjs out.jpg      # draws single props on a plain background
node tri.mjs            # triangles per part of the building
node atlas.mjs          # redraws signs and pictures
npm run previews
```

`source/TOOLKIT.md` explains the tools and the pitfalls. The robe roof is in `robe.mjs`, Mort in `mort.mjs`, clothes in `garments.mjs`, machines in `machines.mjs`, rooms in `rooms.mjs`, scythe, wheel and river side in `street.mjs`.

## Credits

See `source/credits.json`. Characters and artwork belong to Spectralvania. Craft was studied from davethegun's buildings; none of their geometry, code or drawings are used.
