# 3DS themes skill

A Claude Code skill to create, edit, preview and package Nintendo 3DS HOME Menu themes. The scripts are plain Node with no dependencies and also work without Claude.

## Install
Clone this repository into `.claude/skills/3ds-themes` inside your project. `SKILL.md` has the commands and the console measurements.

## Status
The simulator (`preview.js`, `proposal.js`, `simulate.js`) needs four interface images in `scripts/data/` that are not included because they come from Nintendo's UI: `ui-top.png`, `ui-bottom.png`, `folder-menu.png` and `corners.png`. Without them it does not run yet. A replacement is pending.

`to-wav.js` and `calibration/frames.js` look for the browser in Windows paths.

Not affiliated with Nintendo.
