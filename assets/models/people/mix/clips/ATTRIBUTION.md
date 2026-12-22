# Clip attribution

## CMU retargets (2026-12-22, Pass 3)
Files: Walk_Backwards.glb, Strafe_Left.glb, Strafe_Right.glb, Stop_Walking.glb,
Stop_Running.glb, Turn_Left_90.glb, Turn_Right_90.glb.
Source motion: CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu),
trials 09_12 (navigate), 16_33 (slow walk stop), 16_57 (run sudden stop),
16_17 / 16_19 (walk 90-degree turns), via the una-dinosauria/cmu-mocap BVH mirror.
License: free for all uses including commercial products; the data may not be
resold as data. Credit requested by CMU and given here: "The data used in this
project was obtained from mocap.cs.cmu.edu."
Conversion: BVH -> world-delta retarget onto the game's DEF-* rig -> animation-only
GLB (offline, 2026-12-22). Root motion removed (in-place), loops phase-trimmed,
feet grounding-baked to the rig's rest ankle height.
