# Rigging research, January 1, 2027

Nothing found is specific to GPT-6.3 Astra (December 11, 2026) or Opus 5.6 and tested on rigs. What was useful is general advice for AI working in Blender:

- Fix the skeleton first, then the weights. Collarbone high, elbow slightly back, knee slightly forward. At most 4 joints a point; hard parts follow one joint. (NeroJ7 and EL4CTEO Blender skills on GitHub, undated)
- Test at extremes, not only at rest: arms up, deep squat, elbows bent, then walk and run. One author's swapped joints passed at rest and failed in 23 of 25 frames of movement.
- Look at pictures as well as numbers. Passing numbers have hidden broken arms.
- A test on December 4, 2026 (one try each) had Blender's automatic weights bending better than an AI's own. Here automatic weights glued Dave's belly to his thighs, so the weights are painted by region and compared with a real Mixamo figure.
- Moving clips between skeletons: take each joint's turn away from its own rest pose and apply it to ours; scale hips by height; hold planted feet on the ground.
- Blender 5.3 (November 10, 2026) has nothing new for weights or skinning from a script. Its additions are for painting by hand.

Not found: exact joint offsets, a tested recipe for big bellies, anything on three.js r128.
