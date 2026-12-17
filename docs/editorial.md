# Editorial guide

Add an English Markdown file in the matching directory under `src/content`. Use a stable, descriptive filename. The filename becomes part of the URL. Required common fields are `title`, `summary`, and `date` (YYYY-MM-DD). Use the actual publication date. Optional overrides are `seoTitle`, `seoDescription`, `shareImage`, and `shareImageAlt`. Supply alt text that describes any custom share image. Use level-two headings for Markdown sections because the page template supplies the level-one heading.

- **Blogs** — Add `author` and optionally `tags`, `related` blogs IDs, and a `cover` object with `src` and `alt`. Reading time comes from the Markdown body. Keep an existing `feedId` when moving a published post so subscribers do not see it as a new item.
  Set `draft: false` only after review. Drafts stay out of the generated site, sitemap, and Blogs feed. GitHub history remains visible in a public repository. Keep confidential drafts and raw participant material outside it. Review generated pages and direct links after publishing.

## Starter Kit

Regenerate the Starter Kit PDF from its Markdown and review the export before committing.

```sh
python3 -m venv /tmp/opendoers-print
/tmp/opendoers-print/bin/pip install -r scripts/print-requirements.txt
/tmp/opendoers-print/bin/python scripts/export-print.py
```

Static builds generate sharing cards for public routes. Set `shareImage: false` to omit a collection entry’s sharing image. An approved custom `shareImage` and its `shareImageAlt` take precedence. Search runs in the browser and indexes public pages and published collection entries.
