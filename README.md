# HQDev — Game development portfolio

A React + TypeScript showcase of personal game-development projects and non-commercial, technical evaluation demos. It is not a commercial game release or storefront.

## Build / deploy

Run `npm ci` and `npm run build`. The GitHub Pages workflow builds the portfolio, restores checksummed **compiled browser snapshots** from `demo-bundles/` and builds the two existing public browser games. Only `dist/` is published to Pages.

The private game repositories remain private. No original repository trees, mobile packages, private keys, production advertising credentials or development documents are stored here. Browser assets must be downloadable by a browser to run; these snapshots are not access-controlled. `scripts/materialize-demos.mjs` verifies the archive integrity before extraction. The source repositories do not have to be accessible to the Pages workflow and no special account token is needed.

Don't Crack Me snapshots are now updated automatically by the private game's GitHub Actions workflow after its tests and portfolio build pass. Only its compiled web snapshot and checksum manifest entry are pushed here; this repository's existing Pages workflow publishes the output. Other private demos remain manually reviewed snapshots.

To update a manual snapshot, build its browser target separately, remove source maps and production monetization, pack its web output (relative paths) into a tar.gz and split it into 512 KiB parts. Update the manifest with the SHA-256 and part count. Keep only a stable, explicitly reviewed demo version. Do not copy uncompiled project trees.

The custom domain and existing Android privacy/support routes are unchanged. Each project is presented as a portfolio preview; discontinued projects are not listed.
