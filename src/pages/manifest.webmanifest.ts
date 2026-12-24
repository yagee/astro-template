import type { APIRoute } from "astro";
import { site } from "../config/site";

export const GET: APIRoute = () =>
  Response.json(
    {
      name: site.name,
      description: site.description,
      lang: site.lang,
      icons: [{ sizes: "any", src: "./favicon.svg", type: "image/svg+xml" }],
    },
    { headers: { "Content-Type": "application/manifest+json" } },
  );
