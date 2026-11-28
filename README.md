[![Make.fun bounty](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/iryckcorp2-commits/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/iryckcorp2-commits/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Gobble's Great Escape

A turkey runs from Thanksgiving dinner. Gobble the turkey sprints across the farmyard, the barnyard and the farmhouse kitchen, jumping fences, hay bales and the oven, ducking the swinging carving knife, grabbing corn, and outrunning the farmer for 1000 metres. Three stumbles and the farmer catches him; reach 1000 metres and he is free.

## How it works

Run `node main.ts` (Node 22, standard library only) to copy `game/` and `screenshots/` to the output directory and write `dossier.json`. Or serve the game locally with `node serve.ts` and open http://localhost:8080 to play it in a desktop browser.

Controls: Space, Up or click to jump; Down to duck; Enter to start or restart; P pauses; M mutes the sound. The game is plain static files under `game/` with no network request: a 2D canvas game in vanilla JavaScript, with Web Audio bleeps and no image or sound assets. Screenshots in `screenshots/` are real renders of the game, staged with `?shot=start|play|kitchen|end&seed=7`.

## The run

- Farmyard (0-300 m): fences and hay bales to jump, corn to grab.
- Barnyard (300-700 m): the carving knife joins in, duck under it.
- Kitchen (700-1000 m): the oven is in the way, the farmer is right behind you.
- The farmer gains on every stumble and falls back while Gobble runs clean.
- Score is distance plus 10 points per corn cob; the best score is kept in the browser.
