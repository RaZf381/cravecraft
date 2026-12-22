# Cravecraft

> **A playable pantry-improvisation game about turning a sudden craving into something delicious.**

<p align="center">
  <a href="https://cravecraft-rzan.netlify.app"><strong>▶ Play the live game</strong></a> ·
  <a href="#how-to-play">How to play</a> ·
  <a href="#the-ai-pantry-chef">AI Pantry Chef</a> ·
  <a href="#run-locally">Run locally</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/LARPATHON_2026-Playable_game-ffb36d?style=for-the-badge&labelColor=17251f" alt="LARPATHON 2026" />
  <img src="https://img.shields.io/badge/React-TypeScript-9be7b5?style=for-the-badge&labelColor=17251f" alt="React and TypeScript" />
  <img src="https://img.shields.io/badge/AI-Gemini-a8c7fa?style=for-the-badge&labelColor=17251f" alt="Gemini AI" />
</p>

Cravecraft is a browser game based on a real daily problem: a sudden craving when the kitchen has too few ingredients. Players pick from a random pantry, race hunger and the clock, manage heat, and turn a few ordinary items into a dish. The optional Gemini Pantry Chef invents a practical recipe from the exact ingredients the player chose.

Built for **LARPATHON 2026**, sponsored by **Name.com**.

## How to play

```mermaid
flowchart LR
  A[Craving hits] --> B[Pick 2–4 pantry items]
  B --> C[Prep, toss, season and rest]
  C --> D{Hit the moving timing zone}
  D -->|Perfect / Good| E[Build your score]
  D -->|Scorch| F[Recover and keep cooking]
  E --> G[Plate the dish]
  F --> G
  G --> H[Reveal your dish and recipe]
```

1. Pick a craving: savory, sweet, or spicy.
2. Select two to four ingredients from the random pantry.
3. Cook through a timing sequence. The target zone gets tighter as the round progresses, and the needle oscillates in both directions.
4. Balance hunger, heat, time, and score. You can still recover from a mistake.
5. Plate your creation to reveal pixel art, dish-specific effects, and your Crave Score.

## What makes it a game

| System | What it adds |
| --- | --- |
| Random pantry | Every round creates a different constraint. |
| Moving timing meter | Prep and toss actions reward rhythm and attention. |
| Heat and hunger | Strong actions can score more while pushing the dish toward a scorch. |
| Dish reveal | The finish moment celebrates what the player made. |
| Personal best | A replay loop gives the next round a reason to exist. |
| Local fallback | The core game remains playable if the live AI is unavailable. |

## The AI Pantry Chef

After the round, the optional Gemini-powered chef turns the exact ingredients you chose into a short, practical recipe: a dish name, three steps, a useful tip, and an explanation of why the combination works.

The API key stays server-side in a Netlify Function. The browser never receives `GEMINI_API_KEY`. If the request times out or the service is unavailable, Cravecraft uses a local recipe fallback so the playable experience is not blocked.

## Play locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. The game loop and a fallback recipe work without an API key. The live AI recipe runs on Netlify with `GEMINI_API_KEY` set for Functions. `netlify dev` serves the function locally when configured.

## Set up the AI endpoint

Create a Gemini API key in Google AI Studio. In the Netlify project, open **Project configuration → Environment variables**, add `GEMINI_API_KEY` as a secret for the Functions scope and Production context, then redeploy. Never place the key in a `VITE_` variable or commit it to Git.

The endpoint accepts 2–4 known pantry ingredients and returns a short recipe name, three steps, a cooking tip, and an explanation. It has input validation, an eight-second client timeout, and a local fallback when the AI is unavailable.

To run the Netlify Function locally as well, install the Netlify CLI and use:

```bash
netlify dev
```

For live AI recipes, add `GEMINI_API_KEY` to the Netlify Functions environment and redeploy. Never use a `VITE_` prefix for this secret and never commit it.

## Build checks

```bash
npm run build
npm run lint
```

## Stack

- React 19 + TypeScript
- Vite
- Motion for purposeful UI animation
- Lucide React icons
- Gemini through a server-side Netlify Function
- Netlify for deployment

## Project map

```text
src/
├── App.tsx       # screens, game shell, AI chef request
├── App.css       # responsive visual system and motion states
├── Kitchen.tsx   # cooking controls, timing meter and dish reveal
└── game.ts       # game state, scoring, pantry and fallback recipes
netlify/functions/chef.mts  # server-side Gemini recipe endpoint
public/cravecraft-mark.svg  # Cravecraft maker mark and favicon
```

## Hackathon brief

**Problem:** Sudden cravings do not wait for a stocked kitchen. It is frustrating to want something specific and find only a few mismatched ingredients.

**Game solution:** Cravecraft makes that constraint playable: choose what is available, improvise under time and hunger pressure, and learn how the ingredients can become a satisfying dish.

Built from scratch during LARPATHON 2026. The repository was created after the official 11:45 AM IST kickoff on December 22, 2026.
