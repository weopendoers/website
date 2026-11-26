# OpenDoers contributor instructions

Use English for source, documentation, public content, commits, and review notes. The public brand is **OpenDoers**. The GitHub handle is `weopendoers`. Keep these approved statements verbatim.

- Tagline — Making AI work for everyone.
- Mission — Helping everyone use and benefit from AI in their everyday lives.
- Vision — A world where everyone can actively participate in the AI era and share in its benefits.
- Values — Learn, Do, Share.

## Open projects that people can reproduce

OpenDoers intends its code and reproducible project materials to be open source so that another OpenDoer can learn from the work, do it independently, and share or improve it. Use an approved license before offering reuse rights. Keep branding, original editorial material, and participant material outside the code license unless specifically approved.

For each project, make the same source of truth easy for a person to inspect and an AI agent to read. Use a plain-English README and structured Markdown frontmatter or a documented manifest. Include the problem, audience, scope, maintainer, current status, prerequisites, pinned versions, exact setup and run commands, input and output examples, verification commands, expected results, known limitations, and linked source and evidence. Include a small synthetic or appropriately licensed fixture. Explain the real-world result, decision tradeoffs, failed attempts, and how to adapt or reproduce the work. Ask another person or agent to reproduce it from a clean checkout before marking it reproducible. Use stable paths, open formats, documented interfaces, and a lockfile. Keep credentials, personal data, and private participant material out of public artifacts.

## Website

Astro builds a static English site. Shared metadata and visibility flags live in `src/site.ts`. Templates live in `src/pages` and `src/layouts`. Design tokens live in `src/styles/site.css`. Markdown content lives in `src/content` with typed schemas in `src/content.config.ts`. Routes use trailing slashes. Keep content separate from navigation and templates as additional languages are introduced.

Run `npm ci`, then `npm run check`, `npm run lint`, `npm run format:check`, `npm run build`, and `npm test`. Inspect local changes at 390, 768, 1280, and 1440 pixels. Review keyboard navigation, focus, metadata, visibility of draft content, and broken links.

Entries default to draft. Publish only approved claims, materials, and photography. Verify the public inbox before enabling its display. Founder material requires explicit approval. Keep deployments disabled until the owner approves a preview and the launch checklist. See the deployment runbook for rollback.
