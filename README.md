# 3DS themes skill

A Claude Code skill to create, edit, preview and package Nintendo 3DS HOME Menu themes. The scripts are plain Node with no dependencies and also work without Claude.

## Install
From the root of your project:

```
git clone https://github.com/imnider/3ds-themes-skill .claude/skills/3ds-themes
```

`SKILL.md` has the commands and the console measurements.

## Notes
The interface pieces that the simulator draws over each theme are rebuilt by `scripts/ui-art.js`. They reproduce the look of the Nintendo 3DS interface, which belongs to Nintendo.

`to-wav.js` and `calibration/frames.js` look for the browser in Windows paths.

Not affiliated with Nintendo.

## License
[MIT](LICENSE) for the code and documentation. It does not cover the Nintendo interface artwork reproduced by `scripts/ui-art.js`.
