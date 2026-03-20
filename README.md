# Axiom Bot Dashboard

A dark terminal-style trading dashboard for the Axiom meme coin bot.
Built with Next.js 14 — deploys to Vercel in under 2 minutes.

---

## Deploy to Vercel (3 steps)

### Step 1 — Push to GitHub

1. Create a new repo on github.com (call it `axiom-dashboard`)
2. Open a terminal in this folder and run:

```bash
git init
git add .
git commit -m "initial"
git remote add origin https://github.com/YOUR_USERNAME/axiom-dashboard.git
git push -u origin main
```

### Step 2 — Import into Vercel

1. Go to [vercel.com](https://vercel.com) and sign in (free account is fine)
2. Click **"Add New Project"**
3. Click **"Import"** next to your `axiom-dashboard` repo
4. Leave all settings at their defaults — Vercel auto-detects Next.js
5. Click **"Deploy"**

That's it. Vercel gives you a live URL like `axiom-dashboard.vercel.app`.

### Step 3 — Open on mobile

Open the Vercel URL in your phone's browser.
For an app-like feel: tap **Share → Add to Home Screen** in Safari (iOS)
or **⋮ → Add to Home Screen** in Chrome (Android).

---

## Run locally (optional)

```bash
npm install
npm run dev
# open http://localhost:3000
```

---

## File structure

```
axiom-dashboard/
├── src/
│   ├── app/
│   │   ├── layout.jsx   # Next.js root layout
│   │   └── page.jsx     # Entry point (imports Dashboard)
│   └── components/
│       └── Dashboard.jsx  # The full trading UI
├── package.json
├── next.config.js
├── jsconfig.json
└── .gitignore
```

---

## Notes

- The dashboard currently runs a **simulation** — no real trades are made from the UI
- Config values shown in the Config tab can be copy-pasted into `axiom_bot_final.py`
- To show live bot data, have the Python bot write a `state.json` each tick
  and fetch it from the dashboard on an interval
