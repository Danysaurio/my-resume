# DZ-01

## Blender and Three.js

The Patina source includes the studio and the animated greeting. Keep the frame 1 pose, the DZ_* hierarchy, Shell_Gaze, and the embedded materials. Export from a fresh Blender process so web mesh reductions never modify the editable file.

```sh
blender --factory-startup -b scripts/robot/DZ-01.blend --python-exit-code 1 -P scripts/robot/export_web.py
```

The active player in `src/arcade/player.js` blends the greeting with a standing pose, drives the eyelids and gaze, and animates the assembly, jump and spin. The arms extend along local +Y. `costumes.js` places each prop relative to a glove, then converts its position to torso space. Use `finish.js` for accessories only. The interactive fallback uses `vectorArt.js` and `vectorPlayer.js`.

## SVG blueprint and fallback

`public/r-*.svg` (original Illustrator / SVGator stages) → `public/robot/robot-master.svg` → `src/components/Robot/RobotArt.tsx`.

```bash
python3 scripts/robot/build_master.py   # regroup r-3s into named, pivoted parts + extras (blueprint, gears, bubble…)
python3 scripts/robot/gen_art.py        # master SVG → RobotArt.tsx (motion.* for animated parts)
```

Never edit `RobotArt.tsx` by hand. Poses live in `src/components/Robot/robotPoses.ts`.
