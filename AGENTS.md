# OpenDoers website

Use the existing static Astro, TypeScript and Markdown architecture. See the [README](README.md) for setup, contribution and licensing. The MIT grant excludes brand assets, founder photography, original editorial content and participant material. Respect third-party licenses.

## Content and navigation

- Follow the [brand guide](docs/brand.md). Keep the approved sprout, wordmark, homepage illustration with the sprout at its center and distinct 2027 campaign mark in the site and previews.
- Follow the [editorial guide](docs/editorial.md). Preserve approved Blogs, RSS, original redirects and published identities. Keep drafts out of routes, sitemap and feeds. Verify time-sensitive founder details against [his site](https://www.zhengxiang-wang.me/) and get approval for substantive founder copy.
- Keep search and Discovery in the browser. Keep the site free of accounts, server-handled forms and third-party tracking. Use the approved [two levels of first-party counts](docs/counts.md). Keep third-party beacons off. Preserve regional restrictions, independent refusal and opt-in for return visits. Exclude fundraising, paid services, fees, speculative programs, Marketplace, Learn and Our Work. Keep standalone 2027 and Field Lab pages out of navigation, search and the sitemap.

## Menumoir

Use [Meet Menumoir](https://weopendoers.org/everyday-ai/meet-menumoir/) as the only article URL, RSS link and GUID. Keep retired article routes and aliases removed. On Home and EverydayAI, lead with [Open Menumoir](https://menumoir.weopendoers.org/). Link both the secondary text and the entire cover to Meet Menumoir. Keep the [sample journal](https://menumoir.weopendoers.org/demo) link in the article. The PWA owns the sample journal. Preserve the former website demo [redirects](public/_redirects) and check the article’s breakfast examples against the PWA sample when changing them.

## Verification and release

Run the [README checks](README.md#run-locally) in order with Node 24.16.0 or later in the 24.x series. Build before running the smoke tests. Before release, review affected pages and states at relevant widths including 390, 768, 1280 and 1440 px as appropriate. Check links, assets, readability, contrast and image alternatives against WCAG 2.2 AA.

Follow the [deployment runbook](docs/deployment.md). Confirm the Cloudflare Pages project and automation gate. Code publication does not authorize deployment. When automation is disabled, upload the verified static build through the dashboard only after release approval. A Git revert alone cannot roll back that deployment. Obtain approval for enabling automation, outbound mail and unrelated DNS changes. Verify the first automated release against its commit before relying on it.
