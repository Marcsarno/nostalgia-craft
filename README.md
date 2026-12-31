# Nostalgia Craft

[Play Nostalgia Craft](https://nostalgia-craft.vercel.app/)

This playable release includes the three flag runs, audio, both rooms and the link preview. The noindex header requests exclusion from search results. It does not restrict access.

## Local test

Run `python3 -m http.server 8080 --directory public` here and open http://localhost:8080/ in a WebGL 2 browser. Select Start to enable audio. Use WASD to move, drag to rotate the camera and press 1 to attack. Touch controls appear on mobile.

## Vercel

Import the repository root as a static site with the Other preset. The included vercel.json configures the build and public folder. There are no package dependencies. The game requests both 3D room assets from this same origin.

The editable Blender project and working files are separate. Earth textures by Solar System Scope, https://www.solarsystemscope.com/textures/ under CC BY 4.0.
