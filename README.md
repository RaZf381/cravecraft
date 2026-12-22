# Cravecraft

> A playful pantry-improvisation game about turning a sudden craving into something delicious.

<p align="center">
  <a href="https://cravecraft.dev"><strong>▶ Play Cravecraft</strong></a> ·
  <a href="#how-to-play">How to play</a> ·
  <a href="#ai-pantry-chef">AI Pantry Chef</a> ·
  <a href="#run-locally">Run locally</a>
</p>

Cravecraft turns a familiar kitchen problem into a compact, replayable challenge. Choose from a random pantry, manage heat and hunger, hit the moving timing zones, and plate an improvised dish before time runs out.

## How to play

```mermaid
flowchart LR
  A[Craving hits] --> B[Choose 2–4 ingredients]
  B --> C[Prep, toss, season and rest]
  C --> D{Hit the timing zone}
  D -->|Perfect or Good| E[Build your score]
  D -->|Scorch| F[Recover and keep cooking]
  E --> G[Plate the dish]
  F --> G
  G --> H[Reveal your dish and recipe]
```

1. Pick a craving: savory, sweet, or spicy.
2. Select two to four ingredients from the random pantry.
3. Cook through the timing sequence. The target zone tightens as the round progresses, and the needle oscillates in both directions.
4. Balance hunger, heat, time, and score. Mistakes are recoverable.
5. Plate your creation to reveal dish-specific pixel art, effects, and your Crave Score.

## Game systems

| System | Purpose |
| --- | --- |
| Random pantry | Makes every round a new constraint. |
| Moving timing meter | Rewards rhythm and attention during cooking. |
| Heat and hunger | Adds trade-offs to aggressive actions. |
| Dish reveal | Gives every round a satisfying finish. |
| Personal best | Creates a simple replay goal. |
| Local fallback | Keeps the game playable when AI is unavailable. |

## AI Pantry Chef

After a round, the optional Gemini-powered chef turns the exact ingredients you chose into a practical recipe with a dish name, three steps, a useful tip, and an explanation of why the combination works.

The API key is server-side only. The browser never receives `GEMINI_API_KEY`, and the client falls back to a local recipe if the request times out or the service is unavailable.

## Run locally

```bash
git clone https://github.com/RaZf381/cravecraft.git
cd cravecraft
npm install
npm run dev
```

Open the local URL printed by Vite. The game, scoring, animations, sound effects, dish reveal, and fallback recipe work without an API key.

To run the Netlify Function locally too:

```bash
npm install -g netlify-cli
netlify dev
```

For live AI recipes, create a Gemini API key and add it to the hosting provider as the server-side variable `GEMINI_API_KEY`. Never use a `VITE_` prefix for this secret and never commit the real value.

## Build checks

```bash
npm run build
npm run lint
```

## Stack

- React and TypeScript
- Vite
- Motion for UI animation
- Lucide React icons
- Gemini through a server-side Netlify Function
- Netlify deployment with a custom domain

## Project map

```text
src/
├── App.tsx       # screens, game shell and AI chef request
├── App.css       # responsive visual system and motion states
├── Kitchen.tsx   # cooking controls, timing meter and dish reveal
└── game.ts       # state, scoring, pantry and fallback recipes
netlify/functions/chef.mts  # server-side Gemini recipe endpoint
public/cravecraft-mark.svg  # maker mark and favicon
```

## Security notes

- Keep API keys in server-side environment variables.
- Do not commit `.env` files or generated deployment folders.
- Validate all AI responses before displaying them to players.
