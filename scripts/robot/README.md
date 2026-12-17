# DZ-01

## Blender and Three.js

Open `scripts/robot/DZ-01.blend` in Blender. Keep the `DZ_*` pivot names and hierarchy. Export the active scene to `public/robot/DZ-01.glb` with Y up, no lights or cameras, and one scene animation at 24 fps. The web player samples frames 1–51 for the wave and 52–100 for the jump and spin. Keep the first frame as the neutral pose.

`RobotModel.tsx` maps gestures and page sections to the rig. `robot3D.ts` loads the model, samples its animation and adds the live pose, gaze, jets and chest display. When changing projects, keep `ProjectItems.tsx` aligned with Work and check the gestures in `projectReactions.ts`.

## SVG blueprint and fallback

`public/r-*.svg` (original Illustrator / SVGator stages) → `public/robot/robot-master.svg` → `src/components/Robot/RobotArt.tsx`.

```bash
python3 scripts/robot/build_master.py   # regroup r-3s into named, pivoted parts + extras (blueprint, gears, bubble…)
python3 scripts/robot/gen_art.py        # master SVG → RobotArt.tsx (motion.* for animated parts)
```

Never edit `RobotArt.tsx` by hand. Poses live in `src/components/Robot/robotPoses.ts`.
