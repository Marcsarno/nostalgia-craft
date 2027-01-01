Jolt Physics for the browser, version 1.1.2 (MIT), from github.com/jrouwe/JoltPhysics.js by way of its npm package `jolt-physics`.
One file with everything inside (3.2 MB). It is an ES module: `const Jolt = await (await import('./vendor/jolt/jolt-physics.wasm-compat.js')).default()`.
Not loaded by the game yet. Load it only when something first breaks, so the page still opens fast.
`jolt-check.html` is the test: a brick wall, a ball thrown through it. Open it from a web server.
