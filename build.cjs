// Supply absolute sharing metadata for the active deployment.
const fs = require('node:fs')
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
if (host) {
  if (!/^[a-zA-Z0-9.-]+$/.test(host)) throw Error("Invalid deployment host")
  const file = 'public/index.html'
  const source = fs.readFileSync(file, 'utf8')
  const html = source.replace(/(<meta [^>]*content=")(?:https:\/\/[a-zA-Z0-9.-]+\/|\.\/)(nostalgia-card\.jpeg)?"/g,
    (_, prefix, image) => prefix + 'https://' + host + '/' + (image || '') + '"')
  fs.writeFileSync(file, html)
}
