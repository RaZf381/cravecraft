<div align="center">

<img src="https://raw.githubusercontent.com/RaZf381/cravecraft/main/public/cravecraft-mark.svg" width="96" alt="Cravecraft maker mark" />

# CRAVECRAFT

### Make something delicious from almost nothing.

<p>A tiny pantry. A real craving. One chance to cook your way out.</p>

<a href="https://cravecraft.dev"><strong>🎮 PLAY THE LIVE GAME</strong></a>

<br /><br />

<a href="https://github.com/RaZf381/cravecraft/actions"><img src="https://img.shields.io/badge/status-playable-9be7b5?style=flat-square&labelColor=17251f" alt="Playable" /></a>
<img src="https://img.shields.io/badge/React-TypeScript-a8c7fa?style=flat-square&labelColor=17251f" alt="React and TypeScript" />
<img src="https://img.shields.io/badge/AI-Gemini-ffb36d?style=flat-square&labelColor=17251f" alt="Gemini AI" />
<img src="https://img.shields.io/badge/deploy-Netlify-9be7b5?style=flat-square&labelColor=17251f" alt="Netlify" />

</div>

<br />

> **Cravecraft** is a browser game about the surprisingly good meal you can make when the craving arrives before the groceries do.

<div align="center">

| **🎲 Every round is different** | **🥘 Every mistake is recoverable** | **✨ Every dish gets a reveal** |
|:---:|:---:|:---:|
| Random ingredients create the constraint. | Manage heat, hunger, and timing. | Pixel art, effects, score, and recipe. |

</div>

## Jump in

<p align="center">
  <a href="https://cravecraft.dev">▶ Play now</a> ·
  <a href="#the-round">See the round</a> ·
  <a href="#ai-pantry-chef">Meet the AI chef</a> ·
  <a href="#run-it-yourself">Run it yourself</a>
</p>

<details open>
<summary><strong>🍳 The round, in one glance</strong></summary>

```mermaid
flowchart LR
  A[Craving] --> B[Choose 2–4 items]
  B --> C[Prep]
  C --> D[Toss on the beat]
  D --> E[Rest or season]
  E --> F{Plate?}
  D -. miss .-> G[Heat rises]
  G --> E
  F --> H[Dish reveal]
  H --> I[AI recipe]
```

</details>

## The round

### 1. Pick your constraint

Choose a craving—**savory**, **sweet**, or **spicy**—then select two to four ingredients from a randomized pantry. There is no perfect pantry; that is the point.

### 2. Cook with rhythm

Prep the ingredients, toss the pan when the oscillating needle reaches the green or amber zone, rest when the heat climbs, and season after a successful toss. The timing zone narrows as the round gets harder.

### 3. Plate the improvisation

Serve whenever you are ready. The game reveals a dish-specific pixel illustration, atmosphere effects, your score, and a recipe built around the ingredients you actually chose.

## Why it stays replayable

<table>
<tr>
<td width="33%"><h3>🎲 Random pantry</h3>Different ingredients create a new problem every round.</td>
<td width="33%"><h3>🎵 Timing meter</h3>Good rhythm earns progress; perfect rhythm earns stability.</td>
<td width="33%"><h3>🔥 Heat trade-off</h3>Push harder for points, or rest before the pan scorches.</td>
</tr>
<tr>
<td><h3>🍽️ Dish reveal</h3>Noodles, rice, sandwiches, eggs, sweets, and chilled bowls get their own visual identity.</td>
<td><h3>🏆 Personal best</h3>A small score chase gives the next craving a reason.</td>
<td><h3>🛟 Local fallback</h3>The game remains playable when the live AI chef is unavailable.</td>
</tr>
</table>

## AI Pantry Chef

After the cooking round, Gemini turns the exact ingredients in your basket into a practical recipe:

- a dish name that fits the available ingredients;
- three concise cooking steps;
- a useful chef tip;
- a short explanation of why the combination works.

The key is used only inside the server-side function. The browser never receives `GEMINI_API_KEY`; if the request fails or times out, Cravecraft serves a local fallback recipe instead.

<details>
<summary><strong>How the AI integration works</strong></summary>

```text
Browser → POST /api/chef → Netlify Function → Gemini
Browser ← validated recipe JSON ← Netlify Function
                         ↘ local fallback on failure
```

</details>

## Run it yourself

```bash
git clone https://github.com/RaZf381/cravecraft.git
cd cravecraft
npm install
npm run dev
```

Open the local Vite URL. The complete game loop, animations, sound effects, pixel-art reveal, scoring, and fallback chef work without credentials.

<details>
<summary><strong>Enable live AI recipes locally</strong></summary>

Install the Netlify CLI and run the project through Netlify’s local function proxy:

```bash
npm install -g netlify-cli
netlify dev
```

Set `GEMINI_API_KEY` in the hosting provider’s server-side environment. Never put the real key in a `VITE_` variable, client code, or a committed file.

</details>

## Verify it

```bash
npm run build
npm run lint
```

## Under the hood

```text
src/
├── App.tsx                    # screens, game shell, and chef request
├── App.css                    # responsive visual system and motion
├── Kitchen.tsx                # cooking controls and dish reveal
└── game.ts                   # game state, scoring, pantry, fallbacks
netlify/functions/chef.mts    # server-side Gemini endpoint
public/cravecraft-mark.svg    # maker mark and favicon
```

| Layer | Technology |
| --- | --- |
| UI | React + TypeScript |
| Build | Vite |
| Motion | Motion |
| Icons | Lucide React |
| AI | Gemini through a Netlify Function |
| Hosting | Netlify + `cravecraft.dev` |

## Security checklist

- Keep API keys in server-side environment variables.
- Keep `.env` files, deployment state, agent notes, and generated output out of Git.
- Validate AI response shape before displaying it.
- Keep the game playable when external services are unavailable.

<div align="center">

### Got a craving?

<a href="https://cravecraft.dev"><strong>Open Cravecraft →</strong></a>

</div>
