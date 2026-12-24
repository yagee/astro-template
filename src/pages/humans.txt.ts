import type { APIRoute } from "astro";
import { site } from "../config/site";

export const GET: APIRoute = () => {
  const text = [
    site.author && `/* TEAM */\n  Front-end: ${site.author}\n`,
    "/* SITE */",
    `  Name: ${site.name}`,
    `  Language: ${site.lang}`,
    "  Components: Astro, PostCSS, Utopia",
  ]
    .filter(Boolean)
    .join("\n");

  return new Response(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
