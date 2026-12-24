# Astro Template

![wakatime](https://wakatime.com/badge/user/49414914-9ef6-458a-b15c-feb527a44bbd/project/c1c4391f-b706-4972-a1be-87113ebf8625.svg?style=flat-square "Wakatime")

This is an Astro template project that provides a starting point for building websites using the Astro framework. The template includes various configurations and tools to help developers get started quickly.

## Start a new site

In a fresh copy, run the following commands before creating a local `.env`:

```sh
bun install
bun run init
bun run dev
```

Skip `init` to explore the original demo. The one-time setup asks for project details and whether to keep the demo and GitHub Pages. Both are off by default. It backs up affected files in the system temp directory, updates package metadata and the lockfile, writes `.env` and `src/config/site.ts`, replaces README and adjusts AGENTS.md. It removes its own command and script. Without the demo it replaces the homepage and removes `src/components/Demo/`. Without Pages it removes the deployment workflow.

Set the public origin in the build environment before deployment. The local `.env` is ignored by Git. GitHub Pages supplies its own origin and base path.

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

## Site URL and page metadata

Set `SITE_URL` in the build environment or copy `.env.example` to `.env` and change the address. It is used for canonical URLs, Open Graph, the sitemap and `robots.txt`. The default is `http://localhost:4321`. Set the site name, description, language, Open Graph locale and author in `src/config/site.ts`. Layout uses these defaults unless a page overrides them.

The Astro config reads these values with Vite's `loadEnv()`. It loads `.env`, `.env.local` and files for `NODE_ENV` (`production` during a normal build, `development` during dev). Variables already set in the process environment take precedence.

Use `BASE_PATH` when publishing under a subdirectory, such as `/astro-template/`. It defaults to `/`. Generate local resource links with `withBase()` from `src/lib/urls.ts`; absolute external URLs and paths that already include the base are preserved.

Pass an optional social image through `Layout`:

```astro
<Layout
  title="Page title"
  description="Page description"
  image="/images/share.jpg"
>
  <!-- Page content -->
</Layout>
```

Provide the image file at the specified path. When `image` is omitted, no social image tags are generated and the Twitter card uses `summary`. Canonical and Open Graph page URLs omit query parameters.

## GitHub Pages demo

Live demo: [yagee.github.io/astro-template](https://yagee.github.io/astro-template/).

The demo is deployed from `main` by `.github/workflows/deploy.yml`. It can also be deployed manually using the workflow's **Run workflow** button. In repository **Settings → Pages**, select **GitHub Actions** as the publishing source.

The workflow uses Node 26.15.1 and Bun 1.3.12, runs lint and the checked production build, then publishes `dist/`. The public origin and base path come from GitHub Pages configuration, so the repository name is not hardcoded in the Astro config. Local development continues to use `/`.

To check the project-site configuration locally:

```sh
SITE_URL=https://yagee.github.io BASE_PATH=/astro-template/ bun run build
SITE_URL=https://yagee.github.io BASE_PATH=/astro-template/ bun run preview
```

Open the preview at `http://localhost:4321/astro-template/`. Rebuild without these overrides to return to the default deployment configuration.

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
