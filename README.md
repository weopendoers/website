# OpenDoers website

Making AI work for everyone.

This is the English-language site for OpenDoers, an independent, community-driven AI initiative starting in the San Francisco Bay Area.

## Run locally

Use npm and Node 24.16.0 or later in the 24.x series. Confirm the worktree and source revision before following its instructions. Compare the local branch and edits with the intended GitHub branch. Preserve unrelated work and stop publication if any difference is unexplained.

```sh
npm ci
npm run dev
```

Use `npm run build` followed by `npm run preview` to review the default static build. Production needs a [separate counts-enabled build](docs/deployment.md#current-production-releases). Before opening a pull request, run `npm run format:check`, `npm run lint`, `npm run check`, `npm run build`, and `npm test` in that order. The smoke tests read the built files.

## Maintain the site

- Review the [editorial guide](docs/editorial.md) for Blogs and the Starter Kit. Use the [pilot runbook](docs/pilots.md) to document fieldwork and reproducible results.
- Keep third-party tracking off. Check the two [first-party usage choices](docs/counts.md#data-flow-and-choices) and [exclude internal tests](docs/counts.md#internal-testing).
- Review the [deployment runbook](docs/deployment.md) for CI, hosting, DNS, and rollback.
- Review the [SEO audit and Search Console guide](docs/search-console.md) for discovery, indexing, and branded search monitoring.
- Update the site configuration in `src/site.ts`. Add a social URL only after verifying the account. The inbox and founder section have explicit publication flags.
- Check the [brand guide](docs/brand.md) before editing artwork. Running `node scripts/export-brand.mjs` overwrites the PNG exports and six generated SVGs, including all three horizontal lockups.

The organization’s public profile belongs in `weopendoers/.github` under `profile/README.md`. This repository contains website source and deployment configuration.

## Contributing

Open a small pull request with a clear description and validation evidence. Include the reason for each change and screenshots when the layout changes. Keep drafts in draft state and private material outside the repository.

## License

Website code and technical documentation are licensed under the [MIT License](LICENSE). The OpenDoers marks and artwork in `public/brand`, original editorial content, founder photography, and participant materials are outside this grant. Third-party dependencies retain their own licenses.
