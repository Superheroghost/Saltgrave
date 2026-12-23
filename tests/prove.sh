# Solve the world, replay it with the real player, forbid what the player missed, and repeat until a solve needs none of the forbidden moves.
# Ends 0 when a clean solve is repeated in full, 1 when something is out of reach without the missed moves, 2 when five rounds were not enough.
cd "$(dirname "$0")/.."; rm -f tests/out/bans.json; end=2; node tests/world.cjs > tests/out/world.txt 2>&1
for i in 1 2 3 4 5; do node tests/replay.cjs --add > tests/out/replay.txt 2>&1; n=$(head -1 tests/out/replay.txt); node tests/world.cjs --bans > tests/out/world.txt 2>&1; code=$?; echo "round $i: $n; without the missed moves: $(grep -E '^(THINGS|EXITS|BAD)' tests/out/world.txt | tr '\n' ' ') exit $code"; set -- $n; [ $code -ne 0 ] && { end=1; break; }; [ "$1" = "$3" ] && { end=0; break; }; done
echo "proof ends $end"; exit $end
