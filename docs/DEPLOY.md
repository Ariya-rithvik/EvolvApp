# EvolvApp — Deployment Guide

## Local Development

```bash
# 1. Clone and install
git clone https://github.com/YOUR_USERNAME/evolvapp.git
cd evolvapp
npm install

# 2. Run dev server
npm run dev
# Opens at http://localhost:3000
```

## Deploy to Vercel (Recommended — fastest)

```bash
# Option A: Vercel CLI
npm i -g vercel
vercel

# Option B: Connect GitHub repo
# 1. Go to vercel.com
# 2. Import your GitHub repo
# 3. It auto-detects Vite — just click Deploy
# 4. Done. Get your URL.
```

## Deploy to Netlify (Alternative)

```bash
# Option A: Netlify CLI
npm i -g netlify-cli
npm run build
netlify deploy --prod --dir=dist

# Option B: Drag & drop
# 1. Run: npm run build
# 2. Go to app.netlify.com/drop
# 3. Drag the 'dist' folder
# 4. Done.
```

## Deploy to GitHub Pages

```bash
# 1. Add to vite.config.js:
#    base: '/evolvapp/',

# 2. Build
npm run build

# 3. Deploy
npx gh-pages -d dist
```

## Post-Deploy Checklist

- [ ] Test the live URL — generate an app, preview it, evolve
- [ ] Update README.md with the live URL
- [ ] Update GitHub repo description
- [ ] Record demo video (2-3 min screen recording with voiceover)
- [ ] Post X thread (see docs/x-thread-draft.md)
- [ ] Submit to Devpost (see docs/devpost-submission.md)
  - [ ] Add GitHub URL
  - [ ] Add live demo URL
  - [ ] Add demo video URL
  - [ ] Fill in submission form
  - [ ] Tag: @cara_catowner #buildwithglm

## Demo Video Tips

1. Open the live site
2. Type a compelling prompt (e.g., "a meditation timer with breathing animations and nature sounds")
3. Show the grid filling up in real-time (this is the money shot)
4. Click through 2-3 different variants to show diversity
5. Hit "Evolve" on your favorite — show the grid updating
6. Show code view + download
7. Switch to Paper Mode briefly
8. Keep it under 3 minutes
9. Use a screen recorder like OBS or Loom
10. Add voiceover explaining the QD concept simply
