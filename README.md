# Sarojini Market Rush

A lightweight browser-based 3D market game built with Three.js, JavaScript ES modules and Vite.

**Current version: 0.1.0 — Playable foundation**

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- A modern browser with WebGL support

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`). To test the production build:

```bash
npm run build
npm run preview
```

## Controls

- `W A S D`: move
- Mouse: look around (click the game to capture the pointer)
- `Shift`: jog
- `E`: interact
- `Esc`: pause / release pointer

Touch devices get an on-screen movement stick and action buttons.

## GitHub Pages deployment

1. Create a **public** GitHub repository named `sarojini-market-rush`.
2. Push this project to the repository's `main` branch.
3. In repository **Settings → Pages → Build and deployment**, choose **GitHub Actions** as the source.
4. The included workflow builds and deploys the game on each push to `main`.
5. The site URL will be `https://YOUR-USERNAME.github.io/sarojini-market-rush/`.

Vite's GitHub Pages base path is set by `GITHUB_PAGES=true` in the workflow. Local development uses `/`.

## Current implementation

- Procedurally generated low-poly market environment
- Third-person player movement and mouse camera
- Keyboard and basic touch joystick controls
- Shopper NPCs with lightweight wandering behaviour
- Vendor and market-officer role selection
- Basic stall interaction and sale economy for Vendor role
- HUD, pause screen, help screen and responsive menus
- Versioned local save for money, inventory, sales and settings structure
- GitHub Actions deployment workflow

## Planned / not yet implemented

This is the Version 0.1 foundation, not the complete 1.0 game. Customer purchase AI, detailed role objectives, inventory UI, inspection events, stall upgrades, audio, graphics presets, first-person camera and multiplayer are future milestones. Cross-browser and physical mobile-device testing still needs to be performed.

## Project structure

```text
src/
  game/       Game lifecycle and state orchestration
  world/      Procedural market environment
  player/     Player movement and camera
  npc/        Shopper characters and behaviour
  systems/    Economy and save state
  ui/         Menus and HUD
  styles/     Responsive game styling
public/
  assets/ audio/ textures/
.github/workflows/deploy.yml
```

## License

Source code is provided for learning and development. Add a license before accepting external contributions or redistributing third-party assets. No third-party game assets or music are bundled in this initial version.
