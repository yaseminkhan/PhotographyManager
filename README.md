# CPSC481_T06-2

## Development

```sh
npm install
npm run dev
```

The starter app uses React Router with hash-based URLs, so routes work when hosted on GitHub Pages.

## Demo account

Sign in as the photographer with `photographer@example.com` and `demo1234`. Visitors can browse public collections and images for sale without signing in. The photographer can manage collections, images, sale listings, and purchase history. The session lasts until logout or the browser tab is closed. Forgot password shows a confirmation screen but sends no email, since the prototype has no server.

## Deployment

The GitHub Actions workflow checks pull requests and deploys successful builds from `main` to GitHub Pages. Enable Pages in the repository under **Settings > Pages > Build and deployment > GitHub Actions**.