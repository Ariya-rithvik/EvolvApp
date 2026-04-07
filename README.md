# EvolvApp — Evolutionary App Explorer

> **Don't generate one app. Explore the entire space.**

EvolvApp uses **Quality-Diversity (MAP-Elites) evolutionary search** combined with **GLM 5.1** to generate not one, but a diverse grid of 9 working app variants from a single text prompt — each exploring a different point in the design space across complexity and style dimensions.

![EvolvApp Demo](./docs/demo.gif)

## 🧬 How It Works

Traditional AI app builders give you **one output**. EvolvApp gives you an **entire archive of possibilities**.

1. **Describe your idea** → "A habit tracker with a garden that grows"
2. **MAP-Elites fills a 3×3 grid** → 9 unique working apps across:
   - **X-axis (Complexity):** minimal → standard → feature-rich
   - **Y-axis (Style):** playful → professional → experimental
3. **Preview any variant** → Click to see it running live in full-screen
4. **Evolve from favorites** → Select your preferred variant, and the system generates a new generation biased toward that region of the design space
5. **Download & use** → Export any variant as a standalone HTML file

### The QD Engine

The core innovation is applying [MAP-Elites](https://arxiv.org/abs/1504.04909) (a Quality-Diversity algorithm from evolutionary computation) to LLM-powered code generation:

- **Behavioral Descriptors:** Each niche in the 2D grid is defined by (complexity, style) — ensuring the archive maintains diverse solutions
- **Illumination Phase:** GLM 5.1 generates initial variants for all 9 niches simultaneously
- **Evolution Phase:** When a user selects a favorite, nearby niches get subtle mutations while distant niches get reimagined — preserving the parent's strengths while exploring the space
- **Archive Persistence:** Every variant is a complete, runnable HTML application

This is fundamentally different from "generate → regenerate" workflows. EvolvApp **maps the entire solution landscape** so you can explore, compare, and evolve toward your ideal app.

## 🚀 Quick Start

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/evolvapp.git
cd evolvapp

# Install dependencies
npm install

# Start development server
npm run dev
```

Open `http://localhost:3000` — no API keys needed! EvolvApp uses [Puter.js](https://developer.puter.com/) for free GLM-5 access.

## 🏗️ Architecture

```
User prompt
    ↓
React Frontend (Vite + React 18)
    ↓
Puter.js → GLM-5-Turbo (free, no API key)
    ↓
QD Engine (MAP-Elites in browser):
  ├── Illumination: Fill 3×3 grid with diverse variants
  ├── Each variant = self-contained HTML/CSS/JS
  ├── Rendered in sandboxed iframes
  └── Evolution: Mutate from selected favorite
    ↓
Interactive Grid UI
    ↓
Preview / Download / Evolve
```

**Zero backend. Zero API keys. Zero cost.**

## 🧪 Tech Stack

| Component | Technology |
|-----------|------------|
| LLM | GLM 5.1 / GLM-5-Turbo via Puter.js |
| QD Algorithm | MAP-Elites (custom JS implementation) |
| Frontend | React 18 + Vite |
| Styling | Custom CSS (dark brutalist-futuristic) |
| Deployment | Vercel / Netlify (static) |
| App Rendering | Sandboxed iframes with blob URLs |

## 📐 Design Decisions

- **Why MAP-Elites over random sampling?** MAP-Elites guarantees *coverage* of the design space. Random sampling tends to cluster around modes. QD search ensures you see the full spectrum of what's possible.
- **Why Puter.js?** Zero-configuration GLM access. No backend, no API keys, no costs. The entire app is a static site.
- **Why self-contained HTML?** Each variant must be independently runnable. This makes them easy to preview, download, and share.
- **Why 3×3?** Balances exploration breadth against generation time. 9 variants is enough to see meaningful diversity without waiting too long.

## 🎯 Built for the Build with GLM 5.1 Challenge

This project demonstrates GLM 5.1's strengths:
- **Long-horizon coding:** Each variant is a complete application generated in one pass
- **Multi-step execution:** The QD loop chains multiple generation and mutation calls
- **Agentic reasoning:** The model must understand design constraints and make creative choices within them

## 📄 License

MIT

## 🙏 Credits

- **GLM 5.1** by [Z.ai](https://z.ai) — the LLM powering all code generation
- **MAP-Elites** algorithm — [Mouret & Clune, 2015](https://arxiv.org/abs/1504.04909)
- **Puter.js** — free GLM API access layer

---

**#buildwithglm** | Built with ❤️ for the GLM 5.1 Challenge
