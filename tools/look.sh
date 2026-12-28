#!/bin/bash
# usage: look.sh out.jpg cols tilewidth  "path|width|positions" ...   runs in parallel, tiles the result
cd "$(dirname "$0")"; O=$1; C=$2; T=$3; shift 3; D=$(mktemp -d); i=0; F=()
for a in "$@"; do IFS='|' read -r p w s <<< "$a"; i=$((i+1)); n=$(printf %02d $i); (node shot.cjs "$p" "$w" "$D/$n" "$s" | sed "s#^#$p $w: #") & if [ "$s" = full ]; then F+=("$D/$n.png"); else for x in ${s//,/ }; do F+=("$D/$n-$x.png"); done; fi; [ $((i%4)) = 0 ] && wait; done; wait
node sheet.cjs "$O" "$C" "$T" "${F[@]}"
