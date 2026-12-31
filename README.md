# 3DS themes skill

A Claude Code skill to create, edit, preview and package Nintendo 3DS HOME Menu themes. The scripts are plain Node with no dependencies and also work without Claude.

## Install
Clone this repository into `.claude/skills/3ds-themes` inside your project. `SKILL.md` has the commands and the console measurements.

## Notes
The interface pieces that the simulator draws over each theme are rebuilt by `scripts/ui-art.js`. They reproduce the look of the Nintendo 3DS interface, which belongs to Nintendo.

`to-wav.js` and `calibration/frames.js` look for the browser in Windows paths.

Not affiliated with Nintendo.
