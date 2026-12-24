# Little Arcade
A React + TypeScript portal for original browser games by Hong Quan.
 
## Develop
`npm ci` then `npm run dev`. `npm run build` typechecks and emits `dist/`.
The Pages workflow builds the portal and the original Punch a Pic repo, then copies the compiled game to `dist/games/punch-a-pic/`. No game source is duplicated here. The game remains playable in an iframe or a separate page.
 
## Add a game
Add its metadata to `games.ts`, add a checkout/build/copy step to the deployment workflow, and supply its cover. For local play, build the game's Vite project with `--base=./` and place its output under `public/games/<id>/`.
 
## Deploy
GitHub Pages is configured to publish from GitHub Actions on pushes to main, manual dispatch and daily rebuilds. Configure a custom domain in Pages and a CNAME in the authoritative DNS provider.
