#!/bin/bash
# kol.sh chiqish a b c d : 4 ta rasmni bitta varaqqa
cd "$(dirname "$0")/rasm"; o=$1; shift
ffmpeg -v error -y -i $1.jpg -i $2.jpg -i $3.jpg -i $4.jpg -filter_complex "[0]scale=960:540[a];[1]scale=960:540[b];[2]scale=960:540[c];[3]scale=960:540[d];[a][b]hstack[x];[c][d]hstack[y];[x][y]vstack" -frames:v 1 -q:v 3 $o.jpg
