<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="src/assets/brand/banner-light.png" />
    <source media="(prefers-color-scheme: light)" srcset="src/assets/brand/banner-dark.png" />
    <img alt="Varro" src="src/assets/brand/banner-dark.png" width="420" />
  </picture>
</p>

<h3 align="center">A Jellyfin web client.</h3>

<p align="center">
  <a href="LICENSE"><img alt="License: GPL-2.0" src="https://img.shields.io/badge/license-GPL--2.0-ffb2c6?style=flat-square&labelColor=0c0d1b" /></a>
  <img alt="Node 24+" src="https://img.shields.io/badge/node-24%2B-ccc2f5?style=flat-square&labelColor=0c0d1b" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-React-ffad36?style=flat-square&labelColor=0c0d1b" />
  <a href="https://github.com/HASANALI117/varro-site"><img alt="varro-site" src="https://img.shields.io/badge/website-varro--site-21254c?style=flat-square&labelColor=0c0d1b" /></a>
  <a href="https://github.com/HASANALI117/varro-plugin"><img alt="varro-plugin" src="https://img.shields.io/badge/plugin-varro--plugin-21254c?style=flat-square&labelColor=0c0d1b" /></a>
</p>

---

## Quick Start

### Prerequisites

- **Node.js** `>= 24`
- **npm** `>= 11`

### Install & Run

```sh
git clone https://github.com/HASANALI117/varro-web.git
cd varro-web
npm install
npm start
```

### Production Build

```sh
npm run build:production
```

This outputs the static bundle into `dist/`. Point your Jellyfin `12.4` server at it:

```sh
jellyfin --webdir dist
```

---

## Configuration

The Varro website URL is configured via `VARRO_SITE_URL` in [`src/utils/premium.ts`](src/utils/premium.ts):

```ts
export const VARRO_SITE_URL = 'http://localhost:4000';
```

Update this value before running `npm run build:production` when pointing at a hosted `varro-site` instance.

---

## Scripts

| Script | Description |
| :--- | :--- |
| `npm start` | Start the local webpack dev server |
| `npm run build:production` | Build the production bundle into `dist/` |
| `npm run build:development` | Build with sourcemaps into `dist/` |
| `npm run build:check` | TypeScript type check (`tsc --noEmit`) |
| `npm run lint` | Run ESLint |
| `npm run stylelint` | Run Stylelint on CSS and SCSS |
| `npm test` | Run Vitest unit tests |

---

## Related

- [varro-site](https://github.com/HASANALI117/varro-site): the homepage
- [varro-plugin](https://github.com/HASANALI117/varro-plugin): the Jellyfin server plugin for Sign in with Varro

---

## License

Licensed under [GPL-2.0](LICENSE). Forked from [jellyfin-web](https://github.com/jellyfin/jellyfin-web) `v12.4`; not affiliated with the Jellyfin project.
