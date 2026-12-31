To check the simulator against a direct screen capture (400x480):
1. `node frames.js folder output sheet name`: sheet with thumbnails and times (the video is folder/name.mp4). Needs Edge, Chrome, Chromium or Brave with H.264 support.
2. `node frames.js folder output frames name t0 t1 0.0167`: exact frames. For the open folder, use the first one without cursor or panel.
3. `node compare.js body_LZ.bin output.png size column row closed|open frame.png digit`: console on the left, simulator on the right. Mean differences after calibration: from 5 (size 5) to 14 (sizes 1 and 2), almost all caused by video compression.

Without a capture, `node check.js` verifies that the interface is clean over any background. Run it after every change to the simulator.
