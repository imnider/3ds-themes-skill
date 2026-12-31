---
name: 3ds-themes
description: Create, edit, preview and package Nintendo 3DS HOME Menu themes (body_LZ.bin, bgm.bcstm, info.smdh, backgrounds, icon frames, folders, colors, sounds, music, preview.png; Theme Plaza, Anemone3DS). Use whenever the user asks to make, fix or propose a 3DS theme or any part of one, or wants to know how it will look on the console.
---
# Nintendo 3DS themes

`S` = the `scripts/` folder next to this file. Everything is plain Node with no dependencies. The measurements come from a direct screen capture of a real console (no camera): do not derive them again or ask for photos of anything already covered here.

## Working rules
1. **Always show proposals simulated**, never as loose textures: `node S/proposal.js output.png base.bin current folderA folderB --icons ...`. Look at the image before showing it.
2. Decide with sizes 3 and 4, the most used, and check that 1, 2 and 5 do not break (`preview.js --size all`).
3. Pixel art with few details: dark outline, two tones and one accent in the corners. Neither flat nor overloaded.
4. Deliver proposals as PNG, in the project's drafts folder if it has one. Do not pile up backups or old versions.
5. Do not install a proposal until the user picks it. Say that simulated results have not been tested on a console.

## A new theme, start to finish
```
node S/extract.js S/data/base.bin tex/             # blank templates with the right sizes (or from an existing theme)
node S/zones.js tex/ zones/                        # in magenta, what the console never shows
#  ...draw the PNGs in tex/ without resizing them...
node S/outline.js tex/ 35190f                      # optional: folder outline, exact to the silhouette
node S/build.js S/data/base.bin body_LZ.bin tex/
node S/colors.js body_LZ.bin > colors.json         # edit and apply back:
node S/colors.js body_LZ.bin body_LZ.bin colors.json
node S/to-wav.js song.mp3 song.wav && node S/music.js song.wav bgm.bcstm --db 0
node S/sounds.js body_LZ.bin body_LZ.bin sounds/   # optional; --no-sounds removes them
node S/info.js icon.png info.smdh "Title" "Author" "Description"     # 48x48 icon.png
node S/preview.js preview.png --theme body_LZ.bin --size 3 --cells ataacoaaaaa --digits 1,2 --icons icon.png,other.png
```
`node S/basic-info.js info.json dist/basic-information.txt` writes the text for the Theme Plaza upload form (name up to 32 characters, short description 64, description 2000, tags with A-Z a-z 0-9 -) and rejects anything over the limits. The format of info.json is at the top of the script.
The published preview.png shows both folders, closed on top and open right below, with digits 1 and 2: `--size 3 --cells ataacoaaaaa --digits 1,2` (8 icons). Size 3 lets more of the background show. The two never appear together like that on the console.
To edit a theme: `extract.js`, change only what is needed, and `build.js` with the theme itself as base. `build.js` touches nothing else.
A theme installs with `body_LZ.bin`, `bgm.bcstm` and `info.smdh`; `preview.png` (412x480) is used by Anemone and Theme Plaza. `preview.js --help` lists the options, including `--view folder` and `--view transition`.

## Screens
- Top: 512x256 texture, 400x240 visible from x=6 (the preview uses the first 412). The status bar takes the top 24 px, and two corners the bottom 24 px.
- Bottom: 1024x256 texture, 320x240 visible, and the background scrolls with the grid. Buttons take the top 32 px and a bar the bottom 25 px. Keep what matters between y=33 and y=214 and away from the icons (left side).

## Grid (320x240)
| Size | Rows | Frame | Icon | Pitch | Center of the first | Frame texture | Folder scale | Digit height |
|---|---|---|---|---|---|---|---|---|
| 1 | 6 | 26 | 20 | 28 | 34, 54 | small | 0.38 | 9 |
| 2 | 5 | 30 | 24 | 32 | 32, 60 | small | 0.44 | 10 |
| 3 | 4 | 36 | 28 | 40 | 40, 64 | small | 0.55 | 11 |
| 4 | 3 | 48 | 38 | 54 | 52, 70 | small | 0.71 | 13 |
| 5 | 2 | 70 | 48 | 84 | 76, 82 | large | 1 | 18 |

The icon is centered in the frame. At size 5 textures show 1:1. Icons fill each column first, top to bottom. Exact values are in `simulate.js` (SIZE, FOLDER, DIGIT, SHADOW) and silhouettes in `parts.js` (SILHOUETTE).

The console adds a blurred shadow shifted about 1.5 px down: next to the edge it darkens 16% below, 11% on the sides and almost nothing above, fading out in about 5 px. The simulator already adds it: do not draw it in the texture.

## Frames
- The texture is half an image: x=0 is the CENTER of the icon and grows towards the edge; the console mirrors it.
- Visible area from (0,0): 24x48 on the small one (32x64 PNG) and 35x70 on the large one (64x128 PNG). The Kame editor uses (1,1): drawing that way leaves a thick border on top, like a shadow, and cuts it at the bottom.
- Corners are rounded by the console: radius 7 on the small one and 12 on the large one. The outline must follow the curve; anything outside is lost.
- The icon covers the middle: about 5 px of border out of 48 remain on the small one, 11 out of 70 on the large one. At sizes 1-3 a 1 px detail almost disappears: keep ornaments for the large one.

## Folders (128x64 texture, u horizontal, v vertical)
- **Closed**: visible u 2..72, v 1.8..62, corner radius 1.8. Tab on the left up to u=30, with a diagonal edge; to its right it starts at v=5.8.
- **Open**: back u 5.4..77, v 1.5..19.5, with a tab up to u=34 and, to its right, starting at v=5.5. Front v 19.5..63, a trapezoid: u 2.2..80.5 at the top and 6.3..76.7 at the bottom, bottom corner radius 3.
- Use `outline.js` to draw the 2 px border along those silhouettes. At sizes 1 to 3 the console softens it, so it looks thinner and lighter.
- The top outline must follow the step of the tab, or it will look borderless.
- The console draws the first letter or digit of the name in the middle: dark grey stroke with a light border. On the closed folder it covers u 25..49, v 24..48; on the open one it is squashed to 3/4 and more transparent, u 29..53, v 33..54. Do not put eyes, mouths or important details there.
- **Small details (eyes, buttons, holes)**: when scaled down, a 3-texel bar can show as 1 or 2 px depending on its column, so two eyes that are symmetric in the texture can look different. Before drawing them run `node S/symmetry.js closed|open pair|row|height ...` and place them where it says. Confirmed example: 3-wide eyes at u=16 and 56 look uneven at size 3; at 17 and 54 they match. Avoid details under 4 texels next to the edge.
- When it opens, a menu covers the grid (see "Open folder menu"). The open folder is only fully visible during a 0.1 s transition; afterwards only what lies above y=64 in the first row shows: at sizes 4 and 5, just the back (v 0..20). Put the detail there.
- The panel color is `folder-panel` in colors.json: pick one that matches, it fills most of the screen.

### Open folder menu

`preview.js --view folder` draws it with the theme colors (`scripts/folder-menu.js`, colors in `scripts/ui.js`, icons in `scripts/ui-art.js`). Measured on direct captures of two themes; identical at all 5 sizes:

- Panel: from x 10.6 past the right edge, y 64.7..207.3, corner radius 4.5. Filled with `folder-panel.main`; 2 px border with 20% and 5% of `light`.
- Back tab: x 25..93, from y 45, almost opaque. `folder-back` gradient: 90% `light` at the top, down to 10% from the middle, where `dark` takes over (17% to 32%); the side edges use `dark`; the arrow uses `arrow`.
- 3 empty slots visible, centers (76,138), (160,138) and (244,138): 26x24, a faint `light` outline and up to 17% of `dark` inside, under the top edge.
- Cursor on the first slot: 4 curved, soft corners, about 82x82. It pulses between 76 and 82 px and from `cursor.main` to `glow`. Drawn at its widest.
- Right arrow inside a circle with a light ring (`arrow-button`, `arrow.normal`), cut by the screen edge.
- Everything behind darkens from top (0% at y=38) to bottom (29%), and the panel also casts a soft shadow of about 10 px.
- With an empty slot selected the bottom bar disappears and "enlarge" is disabled. In the normal grid at size 1 the disabled one is "shrink".
- The view with apps inside is not simulated.

### Colors of the rest of the interface
Each piece mixes `main`, `light` and `dark` of its group:
- Bottom corner buttons (`bottom-corner`): `main` with 35% `light` at the top, down to 11%. The border is a `light` line (81% on the sides, 45% below) and a `dark` one outside it. A black `light` gives a dark gradient; a clear one, a bright button. The icons are `icon` with 45% of `icon-light`.
- Bottom bar (`open`): 80% `light` on the top edge, plain `main` in the middle and 21% `dark` at the bottom.
- Side arrow (`arrow-button`): `light` ring of up to 54%, `dark` up to 18% on the lower part.
- Top corner buttons (`top-corner`): about 84% opaque, the background shows through.

## Format
- `body_LZ.bin`: LZ11, at most 0x150000 compressed. 8x8 Morton tiles; backgrounds RGB565, frames and folders RGB888 in BGR order.
- Header (u32): 0x0C/0x10/0x18 top background (type/frame/offset), 0x20/0x24/0x28 bottom, 0x3C/0x40/0x44 folders, 0x50/0x54/0x58 large and small frames, 0xB8/0xBC/0xC0 sounds (enabled/size/offset). Colors are listed in `colors.js`. Byte 5 enables the music: when it is 1 there must be a bgm.bcstm.
- `bgm.bcstm`: ALWAYS stereo, DSP-ADPCM, 32000 Hz, at most 0x337000 bytes (about 90 s). `music.js` complies.
- Sounds: under 0x2DC00 bytes in total. 16-bit WAVs named 1_ to 8_. Order confirmed on a console: 1 cursor, 2 launch app, 3 CREATE folder, 4 DELETE folder (not open and close, even though editors call them that), 5-7 unidentified (keep them very soft), 8 open the lid. Closing the lid has no sound. Peaks that worked well: cursor -17 dB, 5-7 -20 dB, create and delete -10 dB, launch and lid -8 dB.

## Known problems
- The console hangs or the theme does not apply: mono music, or sounds enabled with size 0. The first time you add sounds, also provide a body without them.
- Music plays quietly right after installing with Anemone: this is normal and goes away after a power cycle. Do not raise the volume because of it. An RMS near -21 dB was the final setting; anything louder was too much.
- themeplaza.art does not allow automated reading and its API cannot upload themes: upload by hand. Third-party or fan art needs permission and credit; also check the rules on AI-made art.

## What the simulator does not predict
- Grid and background scrolling (`--scroll` approximates it by hand), icons inside a folder, the 3D effect and the center buttons, which are fixed.
- Color groups set to null: it uses an approximate grey, not the exact factory color.
- Themes built from `data/base.bin` are confirmed on a console. Music made with `music.js` passes the format checks, but nobody has confirmed yet how it sounds there. Update this line when the user does.

## Checking against the console
The person making a theme should only have to look at the theme, never find faults in the interface around it. After any change to the simulator run `node calibration/check.js`: it draws the interface over any background and any colors and rejects gaps, residue and loose specks. Do not show or build anything while it reports `WRONG`, and look at the result enlarged on a light, a dark and a differently colored theme before showing it. If the user still finds a fault there, add it to the check besides fixing it.

The simulator was fitted with captures of two different themes, at all 5 sizes, with closed and open folders and the digits 1 and 8 (the others are approximate). After any change, compare again with captures of at least two themes with different colors: values fitted to one can be wrong for the other. If something looks wrong in the simulation, it will look wrong on the console: fix it before delivering. Tiny colored details look duller in the captures, but their brightness matches the simulation, which points to video color compression rather than the console. When calibrating, compare brightness and look at specific pixels as well as the average: an error of half a column barely moves the mean yet changes a whole eye.
The best source is a direct screen capture (400x480, top screen above and bottom screen at x=40, y=240); camera photos and videos only give a rough idea. `calibration/` has a frame extractor and a comparison tool: read its README.md. The open folder without the panel lasts one or two frames.
