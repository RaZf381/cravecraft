# Cravecraft — by Ship Happens

Cravecraft is a browser game based on a real daily problem: a sudden craving when the kitchen has too few ingredients. Players pick from a random pantry, race hunger and the clock, manage heat, and turn a few ordinary items into a dish. The optional Gemini Pantry Chef invents a practical recipe from the exact ingredients the player chose.

## Play locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. The game loop and a fallback recipe work without an API key. The live AI recipe runs on Netlify with `GEMINI_API_KEY` set for Functions. `netlify dev` serves the function locally when configured.

## Set up the AI endpoint

Create a Gemini API key in Google AI Studio. In the Netlify project, open **Project configuration → Environment variables**, add `GEMINI_API_KEY` as a secret for the Functions scope and Production context, then redeploy. Never place the key in a `VITE_` variable or commit it to Git.

The endpoint accepts 2–4 known pantry ingredients and returns a short recipe name, three steps, a cooking tip, and an explanation. It has input validation, an eight-second client timeout, and a local fallback when the AI is unavailable.

## Build checks

```bash
npm run build
npm run lint
```

## Hackathon brief

**Problem:** Sudden cravings do not wait for a stocked kitchen. It is frustrating to want something specific and find only a few mismatched ingredients.

**Game solution:** Cravecraft makes that constraint playable: choose what is available, improvise under time and hunger pressure, and learn how the ingredients can become a satisfying dish.

Built from scratch during LARPATHON 2026. The repository was created after the official 11:45 AM IST kickoff on December 22, 2026.
