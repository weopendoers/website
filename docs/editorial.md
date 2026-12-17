# Editorial guide

Add an English Markdown file in the matching directory under `src/content`. Use a stable, descriptive filename. The filename becomes part of the URL. Required common fields are `title`, `summary`, and `date` (YYYY-MM-DD). Use the actual publication date. Optional overrides are `seoTitle`, `seoDescription`, `shareImage`, and `shareImageAlt`. Supply alt text that describes any custom share image. Use level-two headings for Markdown sections because the page template supplies the level-one heading.

- **Blogs** — Add `author` and optionally `tags`, `related` blogs IDs, and a `cover` object with `src` and `alt`. Reading time comes from the Markdown body. Keep an existing `feedId` when moving a published post so subscribers do not see it as a new item.
- **Projects** — Add `status`, `audience`, `background`, `problem`, `aiApproach`, `implementation`, `outcomes`, `lessonsLearned`, and `privacy`. Optional arrays are `resources`, `publicCode`, and consented `photos`. For reproducibility, link to a README with pinned dependencies, exact setup and run commands, safe sample inputs, expected results, verification steps, and known limitations.
- **Resources** — Add `kind`, `audience`, and `useCase`. Set the optional `topic` to `everyday-life`, `small-business`, `learning`, or `community` to record the resource group. Include prerequisites, a small example, expected results, and a way to check the result in the Markdown body.

Set `draft: false` only after review. Drafts stay out of the generated site, sitemap, and Blogs feed. GitHub history remains visible in a public repository. Keep confidential drafts and raw participant material outside it. Review generated pages and direct links after publishing.

## Archived sections

Our Work and Learn are archived. Their source entries and rendering templates stay in the repository. The public collection list in `src/editorial.ts` controls page generation, search, the sitemap, and sharing cards. Playbook PDFs live in `archive/print`. The Starter Kit remains public.

## Maintain a Playbook

Give a Playbook a permanent number in `playbook.number`, an estimated time in minutes, an example cost, a difficulty level, and an evidence level. Use `proposed` for worked examples and untested approaches. Move to `tested`, `field-tested`, `replicated`, or `sustained` only when an accompanying public record explains what was checked and the limitations. See the [Field Lab](https://weopendoers.org/field-lab/) for the evidence definitions.

Include a safe example, the instructions you actually tried or propose, expected results, the checks a reader can repeat, privacy considerations, and reuse notes. Keep the Playbook and the Starter Kit printable. After updating one, regenerate the PDF from its Markdown and review the export before committing.

```sh
python3 -m venv /tmp/opendoers-print
/tmp/opendoers-print/bin/pip install -r scripts/print-requirements.txt
/tmp/opendoers-print/bin/python scripts/export-print.py
```

Static builds generate sharing cards for public routes. Set `shareImage: false` to omit a collection entry’s sharing image. An approved custom `shareImage` and its `shareImageAlt` take precedence. Search runs in the browser and indexes public pages and published collection entries.
