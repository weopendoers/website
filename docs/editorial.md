# Editorial guide

Add an English Markdown file in the matching directory under `src/content`. Use a stable, descriptive filename. The filename becomes part of the URL. Required common fields are `title`, `summary`, and `date` (YYYY-MM-DD). Use the actual publication date. Optional overrides are `seoTitle`, `seoDescription`, `shareImage`, and `shareImageAlt`. Supply alt text that describes any custom share image. Use level-two headings for Markdown sections because the page template supplies the level-one heading.

- **Journal** — Add `author` and optionally `tags`, `related` journal IDs, and a `cover` object with `src` and `alt`. Reading time comes from the Markdown body. The founder essay file is a draft placeholder.
- **Projects** — Add `status`, `audience`, `background`, `problem`, `aiApproach`, `implementation`, `outcomes`, `lessonsLearned`, and `privacy`. Optional arrays are `resources`, `publicCode`, and consented `photos`. For reproducibility, link to a README with pinned dependencies, exact setup and run commands, safe sample inputs, expected results, verification steps, and known limitations.
- **Resources** — Add `kind`, `audience`, and `useCase`. Set the optional `topic` to `everyday-life`, `small-business`, `learning`, or `community` to list the resource in that group. Include prerequisites, a small example, expected results, and a way to check the result in the Markdown body.

Set `draft: false` only after review. Drafts stay out of the generated site, sitemap, and Journal feed. GitHub history remains visible in a public repository. Keep confidential drafts and raw participant material outside it. Review generated pages and direct links after publishing.
