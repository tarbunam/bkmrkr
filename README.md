# bkmrkr

An overly complicated means of storing bookmarks.

Bookmark manager and searchable command palette built with TypeScript, Vite, and TOML-backed configuration.


## Features

- Search bookmarks, search engines, and recent query history from one command palette.
- Add bookmarks and search engines via configuration files.
- Supports fuzzy search for fast matching.
- Dark mode toggle for a better browsing experience.
- Uses browser `localStorage` to persist search history.
- Single HTML output, for easy distribution and opening as a local `file://` URL

## Configuration

Bookmark and search engine data are generated from TOML files in the `config/` directory.
A build-time script compiles these into a TypeScript configuration module under `src/gen/configuration.ts`.

Example config files:

- `config/example/bookmarks.toml`
- `config/example/engines.toml`


## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Build the project:

```bash
npm run build
```

This runs the config generator and bundles the application using Vite.

3. Open `dist/index.html` in a browser.

## Project Structure

- `index.html` — HTML entrypoint and bookmark template.
- `src/styles/main.css` — Application styles.
- `config/` — TOML configuration files for bookmarks and search engines.
- `scripts/generate-config.js` — Generates `src/gen/configuration.ts` from TOML.
- `templates/configuration.ts.j2` — Nunjucks template for generated config.
- `src/gen/configuration.ts` — Generated configuration module.

## Notes

- The project uses `@leeoniya/ufuzzy` for fuzzy matching.
- The build is configured with `vite` and TypeScript.
- `localStorage` stores search history automatically.

## AI Usage

I am not a writer, so AI generated most of this readme.

I am not a web developer, so AI was used to generate an initial implementation of the javascript & CSS. I reviewed & tweaked until I thought I understood it.
