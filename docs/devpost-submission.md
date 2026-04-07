# EvolvApp — Devpost Submission

## Project Title
EvolvApp: Evolutionary App Explorer powered by GLM 5.1 + MAP-Elites

## Short Description (< 120 chars)
Don't generate one app — explore the entire space. MAP-Elites + GLM 5.1 evolves 9 diverse app variants from one prompt.

## What it does
EvolvApp applies Quality-Diversity evolutionary search (MAP-Elites algorithm) to AI-powered code generation. Instead of generating a single app from your prompt, it explores the full design space — generating 9 unique, working app variants across two dimensions: complexity (minimal → standard → feature-rich) and style (playful → professional → experimental).

Each variant is a complete, self-contained HTML application rendered live in the browser. Pick your favorite, hit "Evolve," and EvolvApp generates a new generation biased toward that design region — preserving what you liked while exploring variations.

**Two modes:**
- **Mode 1 — Describe it:** Type "a habit tracker with social accountability" and get 9 diverse working implementations
- **Mode 2 — Drop a paper:** Paste a research paper abstract, GLM extracts the core concept, then evolves 9 diverse implementations of it

## How we built it
- **QD Engine:** Custom JavaScript implementation of MAP-Elites, where each niche in the 2D archive maps to a (complexity, style) combination. GLM 5.1 generates the initial population (illumination phase), then mutations create new variants biased by proximity to user-selected favorites.
- **LLM Integration:** Puter.js provides free, zero-config GLM-5-Turbo access. No backend, no API keys.
- **Frontend:** React 18 + Vite with a dark brutalist-futuristic design system. Generated apps render in sandboxed iframes.
- **Deployment:** Static site on Vercel — the entire app runs client-side.

## What makes it different
Every "AI app builder" in 2026 generates ONE output from ONE prompt. EvolvApp is fundamentally different: it generates a DIVERSE POPULATION and lets you explore the space of all possible outputs. This is powered by MAP-Elites, a Quality-Diversity algorithm from evolutionary computation research — not random sampling.

The key insight: instead of asking "what's the best app for this prompt?", we ask "what does the entire landscape of possible apps look like?"

## How GLM 5.1 is used
GLM 5.1 powers every code generation call:
1. **Illumination:** 9 parallel generation calls with different design constraint prompts
2. **Mutation:** Each evolution step makes 8 mutation calls, varying mutation strength by distance from the selected parent
3. **Paper extraction:** In Mode 2, GLM reads paper text and extracts implementable concepts
4. **Long-horizon coding:** Each variant is a complete, multi-hundred-line HTML application generated in a single pass

## Challenges we ran into
- Ensuring generated apps are self-contained (no external dependencies) required careful prompt engineering
- Rate limiting with 9 parallel API calls — solved with staggered delays
- Maintaining diversity in the archive when evolving — distant niches need "significant" mutations, nearby niches need "subtle" ones

## What we learned
Quality-Diversity search is a powerful paradigm for LLM-powered generation. Instead of optimizing for a single "best" output, exploring the space of diverse, high-quality outputs gives users far more creative control and serendipitous discovery.

## Built with
GLM 5.1, GLM-5-Turbo, Puter.js, React, Vite, MAP-Elites, JavaScript, Vercel

## Links
- GitHub: [YOUR_REPO_URL]
- Live demo: [YOUR_VERCEL_URL]
- Demo video: [YOUR_VIDEO_URL]
