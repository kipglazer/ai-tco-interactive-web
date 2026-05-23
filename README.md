# AI Total Cost of Ownership Interactive Web

This is a small React + Vite app for publishing the interactive AI Total Cost of Ownership web.

## What the app shows

Each slider represents how well a cost driver is tended. When attention drops:

- neglect increases
- the web stretches outward
- the Total Cost Index rises
- Organization Health declines

## Local setup

```bash
npm install
npm run dev
```

## Build for publishing

```bash
npm run build
```

Vercel should detect this as a Vite project.

Recommended Vercel settings:

- Framework Preset: Vite
- Build Command: npm run build
- Output Directory: dist
