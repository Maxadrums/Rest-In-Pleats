# Toolkit

How the code is used, for whoever builds the next house. Copy `source/`, run `npm install`, rename `pleats` in `plan.mjs`, `props.mjs`, `build.mjs`, `facecheck.mjs`, `walktest.mjs`, `page.html` and the package files.

## Tools

| Command | What it does |
|---|---|
| `node look.mjs list.mjs out.jpg` | draws single props on a plain background, no build needed |
| `node build.mjs --fast` | rough shadows, about 90 s |
| `node check.mjs` | limits, walk routes, overlapping faces, flicker, views too dark or burnt out, prints only problems |
| `node shots.mjs outdir views` or `extra` or `name:px,py,pz:lx,ly,lz[:fov]` | pictures, three pages at once, views live in `views.mjs` |
| `node sheet.mjs out.jpg cols width files` | many pictures in one |
| `node compare.mjs oldDir newDir out` | version 1 beside version 2 |
| `node tri.mjs` | triangles per part |
| `N=45 node facecheck.mjs` | the 45 largest overlaps with place and materials |

## Making things

- `sculpt.mjs`: `Sculpt` with `cap`, `ell`, `box` and `fn` (any distance function). Mesh options `cav` (darker hollows), `hot` (warm hollows), `keep` (drop triangles nobody sees). `S.hit(from, dir, reach)` finds point and normal on the form. A change in this file remakes every cached sculpt.
- `stamp(key, make, mat)`: a sculpt in any textured material, for example real wood grain or tarnished metal.
- `mort.mjs`: the full figure, bone hands (`boneHand`), a skull with lids, scythe and robe.
- `garments.mjs`: washing that is modelled once as cloth and dyed per piece: shirts, trousers, skirts, ghosts, long johns, socks, heaps, folded stacks, towels, real knife pleats. `machines.mjs`: washer, boiler, press, tanks, wringer, sewing machine, hourglass. `robe.mjs`: the cloth roof. `cloth.mjs`: sewn cloth.
- Steam: `puff(place, direction, width, height, strength, name)` adds a source for the web page and the json. Nothing of it is in the glb.
- `lite(share, fn, err)` thins a part. Boards and floors need err .003.
- `jit()` grows boxes 0 to 2.4 mm so beams do not share a plane.
- This house does not lean, it only sags a little: `setWarp(slump)` in shell.mjs.

## Pitfalls

- `surf`: a wrong `flip` looks fine in `look.mjs` and black on the page. Floors need `flip:true`, discs (u angle, v inwards) `flip:false`. Give it a `uv` in metres. `shade` is called (u, v, p).
- Prints partly under a frame turn black: use `frame:true`. Thin things go inside `noCast`.
- Two extruded shapes on top of each other: shift the upper one 2 cm.
- A light colour missing from `LC` crashes the bake; a wrong glow name gives NaN.
- Lamps: 3 to 4 candela at 1 m is enough inside, 1.7 for door lanterns.
- See-through lace shimmers from a distance. Use `scallops()`.
- Anything that touches a leaning wall is checked in a picture taken along the wall.
- Seeing the room below through floor gaps: a dark plate under the floor.
- Walk routes: waypoints 30 cm from walls. Test the stairs all the way up early.
- Do not change files while a full build runs.
- `glowGeo(...translate(world position))` inside an `at(...)` moves the thing twice. It then lies 12 m away and nobody notices, except as green ticks in the dark.
- A light under hanging clothes burns them white. Keep lamps 80 cm away from cloth.
- Hanging things block the view: nothing longer than 75 cm on an overhead rail near a door.
- The ground that throws shadow in the bake (`build.mjs`) stops at the quay. If a building has water or a pit lower than the street, move that edge, or everything down there is black.
- A sculpt that is carved hollow: look at it once from behind and once from above. The hood had holes for a whole version.
- Something meant to be seen from the street must not lie behind a bracket or sign. Draw the line from the eye at 9 m, or shoot from there before adding detail.
- Folds that depend on an angle pinch to a star at the pole. Fade them out there.

## Moving parts

- `A.inPart(name, origin, 'spin' | 'rail', draw).move = {...}` makes a part of its own. It is left out of the baked shadows, gets a line under `moving` in the json, and moves in the browser. The rail and its loop are in `rail.mjs`.
- `T=30 node shots.mjs ...` shows the building after 30 seconds. Check two moments, so nothing goes through a wall.
- `A.artShape(name, flat geometry, w, h)` cuts a picture to any outline: mirror, watch face, badge.
- `node compare.mjs old new prefix` prints how much of every view changed since the last version.
