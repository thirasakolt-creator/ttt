# Online Farm Life Tycoon — Phase 1

Starter prototype for Phase 1: Game Foundation.

## Visual direction
- Stylized colorful farming world
- Top-down camera (not isometric camera)
- Zone-based map: My Farm and Central Town
- Small starter farm
- Mobile-first controls with virtual joystick
- Keyboard controls: WASD / Arrow keys
- Press Space near the gate to change zones

## Run locally
This prototype uses Phaser 3 from a CDN. Open `index.html` through a local web server or publish the repository with GitHub Pages.

## GitHub Pages deployment
1. Create a GitHub repository.
2. Upload all files and folders in this project.
3. Open Settings → Pages.
4. Under Build and deployment, select Deploy from a branch.
5. Select `main` and `/ (root)`, then Save.
6. Open the published Pages URL.

## Phase 1 scope
Included:
- Responsive game shell
- Top-down farm scene
- Basic character placeholder
- Keyboard movement
- Touch virtual joystick
- Basic farm props and crop plots
- Farm ↔ Central Town gate transition
- Basic HUD

Not included yet:
- Real multiplayer / shared world
- Authentication / persistent player saves
- Inventory, quests, farming interactions
- Production 3D models and animation
- GM dashboard

These are planned for later phases and must not be represented as completed.

## Important architecture note
This is a visual and control prototype. Before multiplayer launch, authoritative game state, authentication, database persistence, trading, inventory and rewards must be implemented on the server.
