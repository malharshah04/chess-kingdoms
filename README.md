# Chess Kingdoms

**▶ Play it in the browser: https://malharshah04.github.io/chess-kingdoms/**

A strategy game on a map of medieval India. Pick one of 13 rulers, attack your neighbours and win every battle on the chessboard.

![Title screen](docs/home.jpg)

| War map | Fort battle |
| --- | --- |
| ![War map](docs/war.jpg) | ![Fort battle](docs/fort-battle.jpg) |

| Shared map | Live battle |
| --- | --- |
| ![Shared map](docs/shared-map.jpg) | ![Live battle](docs/live-battle.jpg) |

## Features

- **War on the map of India.** 25 regions, 2 or 3 AI rivals and four levels: Easy, Normal, Hard and Expert.
- **Puzzle battles.** Every attack and defence is a chess puzzle with one winning move. Forests bring forks, mountains bring endgames, deserts bring pins, plains bring checkmates and coasts bring loose pieces.
- **Fort battles.** In a ruler's own fort you play a short game against them. Each ruler has a chess style and a special power.
- **Strategy.** Gold, troops, walls, markets, schools, ports, sea attacks, spies, fog of war, alliances and random events.
- **Army pieces.** Knights jump over a region, bishops give hints, rooks add time and the queen forgives one mistake.
- **Learning.** After every puzzle the game shows the right moves and explains why they work.
- **Story campaign.** 10 chapters, each teaching one chess idea.
- **Daily challenge.** The same five-region march for everyone each day.
> The game server is being set up. Live battles, the shared map, the leaderboard and the secret code will appear in the menu when it is running.

- **Live battles with a friend.** Send a link and play a full game, each on your own device. Other people can watch.
- **Shared map.** All players fight on one map of India for 13 kingdoms. The kingdom with the most regions at the end of the month wins.
- **Leaderboard.** Monthly seasons that everyone can see. There is no sign-in, only a player name.
- **Fair play.** The server checks every move and clock, and finished live battles are compared with Stockfish.
- **Secret code.** Type it on another device to get your name, rank, medals and war back.
- **Puzzle maker.** Set up a position, record the winning moves, check them with Stockfish and share the puzzle as a link.
- **Ranks, medals and map replay.**
- **English and Hindi**, with narration, subtitles, music and sound.

![A puzzle explained in Hindi](docs/puzzle-hindi.jpg)

## How it works

```mermaid
flowchart LR
  A[Pick a ruler and level] --> B[Map: recruit, build, choose a target]
  B --> C{Ruler's own fort?}
  C -- No --> D[Chess puzzle against the clock]
  C -- Yes --> E[Short game against the ruler]
  D --> F{Won?}
  E --> F
  F -- Yes --> G[Take the region]
  F -- No --> H[Lose troops, see the right moves]
  G --> I[End turn: rivals move and attack]
  H --> I
  I --> B
  G --> J[All rival capitals taken: you are Samrat]
```

```mermaid
flowchart TD
  index[index.html] --> main[main.js: screens and flow]
  main --> war[war.js: map rules and AI rivals]
  main --> battle[battle.js: puzzle and fort battles]
  battle --> board[board.js: chessboard]
  battle --> bot[bot.js: ruler's moves, in a worker]
  battle --> puzzles[(data/puzzles.json)]
  main --> online[online.js: live battles, shared map, leaderboard]
  main --> maker[maker.js: puzzle maker]
  online --> net[net.js] --> server[(server/: Cloudflare Worker)]
  maker --> engine[engine.js: Stockfish, in a worker]
  online --> engine
  main --> art[art.js: portraits, forts, story scenes]
  main --> audio[audio.js: music, sounds, narration]
  main --> store[(store.js: saved in the browser)]
```

## Libraries

| Library | Used for |
| --- | --- |
| chess.js 1.4.0 | Chess rules. Already in `lib/`. |
| js-chess-engine 2.4.6 | The rulers' moves. Already in `lib/`. |
| Stockfish.js 19 (lite) | Checks made puzzles and finished live battles. Already in `lib/`, loaded only when needed. |
| Wrangler 4 | Runs and publishes the online server. Needed only for the server. |
| Google Fonts: Yatra One and Mukta | Lettering in both scripts |

There is no framework and no build step. `package.json` lists the extra tools needed only to make new puzzles.

## Start the project

**Before you run it**

- A modern browser: Chrome, Edge, Firefox or Safari.
- Python 3, or any other small web server. Opening `index.html` by double-clicking does not work, because browsers block game files loaded that way.

**Steps**

1. Download the project: `git clone https://github.com/malharshah04/chess-kingdoms.git`
2. Open the folder: `cd chess-kingdoms`
3. Start a web server: `python3 -m http.server 8000` (on Windows: `python -m http.server 8000`)
4. Open http://localhost:8000 in the browser.

**Run the online server (optional, needs Node.js 22)**

The game on your own computer looks for the server at `http://localhost:8787`. Without it, everything except the online parts still works.

1. `cd server`
2. `npm install`
3. `npm run dev`

To publish your own server, make a free Cloudflare account (the free plan is enough) and run `npm run deploy`. Then put its address in `API` at the top of `js/net.js`.

**Make more puzzles (optional, needs Node.js 22)**

1. `npm install`
2. `mkdir out`
3. `node tools/generate-puzzles.cjs 1 30` runs for 30 minutes. The first number is a seed, so use a new one each time.
4. `node tools/build-puzzles.cjs` checks every move and rewrites `data/puzzles.json` from the files in `out/`.
5. `node tools/check-puzzles.cjs` rechecks every puzzle with Stockfish and lists any that have more than one winning move.

`npm run balance` plays 600 wars without graphics to check how hard each level is.

## Database

There is none to set up. Progress, settings and the current war are saved in the browser's local storage, under the key `chess-kingdoms-1`. Clearing the browser's site data erases them, unless you have a player name and secret code.

The server keeps online data in Cloudflare Durable Objects, which create their own tables:

| Object | What it keeps |
| --- | --- |
| `League` | Player names, season points, ratings, daily scores and saved progress. Secret codes are stored only as hashes. |
| `Realm` | The shared map and who fights for which kingdom |
| `Game` | One live battle each. Deleted 30 days after it ends. |

The 590 puzzles are in `data/puzzles.json`, one per line:

| Field | Meaning |
| --- | --- |
| `id` | Number of the puzzle |
| `fen` | The position |
| `line` | The winning moves and the replies |
| `r` | Estimated difficulty |
| `t` | Themes, such as fork, pin or mate2 |

## Keys

None are needed to play or to run the project. Each player's secret code is made by the server and stays in their browser.

## Licences of included work

- Map outlines: [svg-maps, Map of India](https://github.com/VictorCazanave/svg-maps) by Victor Cazanave, CC BY 4.0, joined into regions and simplified.
- Chess piece drawings: Cburnett and Rfc1394, Wikimedia Commons, CC BY-SA 3.0.
- chess.js: BSD 2-Clause. js-chess-engine: MIT. Stockfish.js: GPL v3.

Made with love ❤️ by Malhar Shah
