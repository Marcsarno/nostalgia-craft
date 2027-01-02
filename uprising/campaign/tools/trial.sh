#!/bin/sh
# tools/trial.sh average 4 : every level by itself at a usual starting health, in parallel (quick look). Use balance.js for the real answer.
S=$(mktemp -d); for l in 1 2 3 4 5; do node "$(dirname "$0")/sim.js" "$1" "$2" 50 $l | tail -1 > $S/$l & done; wait
for l in 1 2 3 4 5; do node -e "const r=JSON.parse(require('fs').readFileSync('$S/$l','utf8')),q=r.levels[$l-1];console.log('$1 level $l  won',q.win+'/'+q.n,' health',(q.inn/q.n*100).toFixed(0),'>',(q.out/(q.win||1)*100).toFixed(0),' rounds',(q.rounds/q.n).toFixed(1),' knockdowns',(q.downs/q.n).toFixed(1))"; done
