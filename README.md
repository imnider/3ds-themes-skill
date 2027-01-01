# 3DS themes skill

A Claude Code skill to create, edit, preview and package Nintendo 3DS HOME Menu themes. The scripts are plain Node with no dependencies and also work without Claude.

## Example
"Adventure Time Pixel", a theme made with this skill:

![Preview of the Adventure Time Pixel theme](images/preview.png)

The simulator shows how a theme will look before installing it. Console on the left, simulator on the right (app icons covered in grey; the cursor and the text of the bottom bar are not simulated):

![The same theme on a real console and in the simulator](images/console-vs-simulator.png)

The assets of this theme, including the background art, are not mine: they belong to their respective authors, and Adventure Time and its characters to their owners. They are shown only as an example, and the theme itself is not included here.

## Install
From the root of your project:

```
git clone https://github.com/imnider/3ds-themes-skill .claude/skills/3ds-themes
```

`SKILL.md` has the commands and the console measurements.

## Notes
The interface pieces that the simulator draws over each theme are rebuilt by `scripts/ui-art.js`. They reproduce the look of the Nintendo 3DS interface, which belongs to Nintendo.

Works on Windows, macOS and Linux. Only `to-wav.js` and `calibration/frames.js` need a browser: they look for Edge, Chrome, Chromium or Brave, and `BROWSER_PATH` sets another one.

Not affiliated with Nintendo.

## License
[MIT](LICENSE) for the code and documentation. It does not cover the Nintendo interface artwork reproduced by `scripts/ui-art.js` or the theme shown in `images/`.
