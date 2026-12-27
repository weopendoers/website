# Editorial guide

## Blogs

Add an English Markdown file under [src/content/blogs](../src/content/blogs/). A stable filename such as `checking-an-event-list.md` gives `/blogs/checking-an-event-list/`. Use level-two headings in the body. The template supplies the title and calculates reading time.

The [collection schema](../src/content.config.ts) requires `title`, `summary`, `date` (the actual publication date in YYYY-MM-DD form) and `author`. Optional fields include `tags`, `related` blog IDs, `seoTitle`, `seoDescription` and a `cover` with `src` and `alt`. Preserve an existing `feedId` when moving a published post so subscribers do not see a new item.

Set `draft: false` only after review. Drafts stay out of the generated site, sitemap and Blogs feed. GitHub history remains public. Keep confidential drafts and raw participant material outside it. Review the generated page, search results, feed and links after publishing.

## Sharing cards

Use the generated card or provide an approved `shareImage` with descriptive `shareImageAlt`. The [site tests](../tests/site.test.mjs) expect a sharing image for every listed route except [Introducing OpenDoers](../src/content/blogs/introducing-opendoers.md). Keep `shareImage: false` only on that article. Its visible cover remains separate.

## Starter Kit

The [Starter Kit page](../src/pages/starter-kit.astro) imports [its Markdown](../src/content/starter-kit.md) directly. Only Blogs uses the collection schema. Regenerate the Starter Kit PDF and review the export before committing.

```sh
python3 -m venv /tmp/opendoers-print
/tmp/opendoers-print/bin/pip install -r scripts/print-requirements.txt
/tmp/opendoers-print/bin/python scripts/export-print.py
```
