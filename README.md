# Astro Template

![wakatime](https://wakatime.com/badge/user/49414914-9ef6-458a-b15c-feb527a44bbd/project/c1c4391f-b706-4972-a1be-87113ebf8625.svg?style=flat-square "Wakatime")

This is an Astro template project that provides a starting point for building websites using the Astro framework. The template includes various configurations and tools to help developers get started quickly.

## Main Function Points

- Provides a pre-configured Astro project with common settings and dependencies
- Uses `astro-capo` for managing meta tags and SEO
- Adds a sitemap for better search engine optimization
- Uses Biome for formatting and ESLint for linting

## Technology Stack

- Astro: A static site generator for building fast and content-focused websites
- astro-capo: A library for managing HTML head tags, including meta tags and SEO
- Biome: A code formatter for maintaining consistent code style
- ESLint: A linter for identifying and fixing problems in JavaScript code

## Commands

| Command              | Action                                        |
| :------------------- | :-------------------------------------------- |
| `bun install`        | Installs dependencies                         |
| `bun run dev`        | Starts local dev server at `localhost:4321`   |
| `bun run build`      | Checks types and builds the site to `./dist/` |
| `bun run preview`    | Previews the production build locally         |
| `bun run astro sync` | Generates TypeScript types for Astro modules  |
| `bun run format`     | Formats code and sorts imports/CSS with Biome |
| `bun run lint`       | Lints with ESLint                             |

## Fluid sizes with Utopia

This template uses the `postcss-utopia` plugin with a custom alias for its `utopia.clamp()` function. In CSS and Astro styles, write `utopia-clamp(minSize, maxSize, minViewport, maxViewport)` with a hyphen instead of a dot and unitless pixel arguments:

```css
font-size: utopia-clamp(32, 64, 375, 1024);
```

This scales from 32 px at a viewport width of 375 px to 64 px at 1024 px, with the values clamped outside that range.

The alias keeps the source compatible with Biome, whose CSS parser does not accept the dotted `utopia.clamp()` name. During the build, `scripts/postcss-utopia-alias.cjs` runs before `postcss-utopia` and converts `utopia-clamp()` back to `utopia.clamp()`. Utopia then generates native CSS `clamp()` using its usual calculations. The browser receives standard CSS; no client-side JavaScript is needed.

`biome.json` also allows `utopia-clamp` via `linter.rules.correctness.noUnknownFunction.options.ignore`, so the editor accepts the custom function while still reporting other unknown functions.

## Upgrade

```sh
bunx @astrojs/upgrade
```
