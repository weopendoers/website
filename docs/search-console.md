# OpenDoers search audit and Search Console setup

The target is for the canonical homepage, `https://weopendoers.org/`, to appear as the top organic result for **OpenDoers** and **WeOpenDoers**. Search Console can measure progress after the release. Google chooses the indexed canonical, displayed site name, and ranking.

## Audit on November 26, 2026

| Check                          | Live site at the time of the audit                                                                                                                                               | Update in this checkout                                                                                                                                                                                                                                            |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Crawl and discovery            | Eight public HTML pages, production canonicals, XML sitemap, and a robots file that allows crawling and advertises the sitemap.                                                  | Smoke tests compare the sitemap against the full set of generated pages, traverse internal links and fragments, and check canonical URLs and robots directives.                                                                                                    |
| Drafts and errors              | The unpublished founder essay and a sample missing URL both returned HTTP 404. The custom error template already used `noindex`.                                                 | The Journal RSS feed and homepage use the same published-content filter as the sitemap and detail routes.                                                                                                                                                          |
| Brand identity                 | The homepage had Organization markup with the OpenDoers GitHub organization. GitHub links back to the official site.                                                             | Connected WebSite and Organization markup names OpenDoers and its alternate WeOpenDoers. The Organization includes the approved logo, official GitHub profile, public inbox, and approved founder link. Add other profiles after verifying organization ownership. |
| Search and social metadata     | The shared layout already supplied titles, descriptions, canonicals, an Open Graph image, and the Twitter card type.                                                             | Added `og:site_name`, consistent Twitter card fields, and default image dimensions and alt text. Pages retain descriptive titles and one top-level heading. Journal articles have an article share type.                                                           |
| Favicon                        | The layout referenced the horizontal sprout SVG. The existing square PNG responded with `200 image/png`.                                                                         | The homepage and shared layout declare the stable, square 64 × 64 PNG.                                                                                                                                                                                             |
| Production and alternate hosts | HTTP on the .org apex redirected to HTTPS. Both HTTP and HTTPS on the .com apex redirected with 301 and preserved the path and query. `/about` redirected with 308 to `/about/`. | The apex redirect requires no change. See the optional host consolidation steps below.                                                                                                                                                                             |

Google documents the homepage site-name markup and the minimum favicon requirements. [Site names](https://developers.google.com/search/docs/appearance/site-names) · [Organization markup](https://developers.google.com/search/docs/appearance/structured-data/organization) · [Favicons in Search](https://developers.google.com/search/docs/appearance/favicon-in-search)

## Branded search baseline

In one built-in browser check on November 26, 2026, Google displayed results for “OpenDoors” for both queries, and the default results pages did not show the OpenDoers homepage. This is a point-in-time observation. Use the Search Console performance report to establish the measured baseline and compare it after deployment.

## Verify the Google property

1. In [Google Search Console](https://search.google.com/search-console/), select an existing **Domain** property for `weopendoers.org` if available. Otherwise choose **Add property → Domain** and enter `weopendoers.org`.
2. For a new property, copy the TXT verification value supplied by Google. In **Cloudflare → weopendoers.org → DNS → Records**, add a TXT record at the zone apex with that value and automatic TTL. Preserve existing mail and verification records.
3. Return to Search Console and select **Verify** once the TXT record resolves. Keep the record in DNS after verification.

[Property types](https://support.google.com/webmasters/answer/34592) · [DNS ownership verification](https://support.google.com/webmasters/answer/9008080)

## Submit and inspect after the release

1. Open **Sitemaps** and submit `https://weopendoers.org/sitemap.xml` if it has yet to be submitted. Check its reported status and compare discovered pages with the deployed sitemap.
2. Under **URL Inspection**, enter `https://weopendoers.org/` and run **Test live URL**. Verify that the homepage fetch succeeds and indexing is allowed. Confirm the rendered HTML includes its canonical, WebSite and Organization data, and favicon. Use the [Schema Markup Validator](https://validator.schema.org/) for the site-name graph.
3. Select **Request indexing** for the homepage after verifying the deployed change. Spot-check About and a newly published entry as applicable. Once Google has crawled them, compare the user-declared and Google-selected canonicals. Review **Page indexing** for unexpected blocked, duplicate, or soft-404 pages.
4. Under **Performance → Search results**, use search type **Web** and a query regex of `(?i)^(opendoers|weopendoers)$`. Use the **Queries** tab to track each term separately and the **Pages** tab to confirm which URL Google shows. Record impressions, clicks, and average position over successive 28-day windows. A low-volume query may be absent from the report. Average position measures observed impressions across searches, so use it as a trend rather than a single rank check.

[Submit a sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) · [URL Inspection](https://support.google.com/webmasters/answer/9012289) · [Performance filters](https://support.google.com/webmasters/answer/17011165)

## Cloudflare host consolidation

- Keep the .com apex 301. The live redirect from `https://weopendoers.com/about/?source=audit` returned `https://weopendoers.org/about/?source=audit`.
- Both `www` names returned NXDOMAIN. They are optional aliases. If the project chooses to support them, add proxied DNS records in their respective Cloudflare zones, confirm edge certificates, and create exact-host 301 rules to the .org apex. Preserve the path and query string. Keep the existing apex records and email routing.
- `https://opendoers.pages.dev/about/` returned 200 with a .org canonical. To consolidate this duplicate hostname, create an account-level Cloudflare Bulk Redirect from `opendoers.pages.dev` to `https://weopendoers.org`. Use 301, subpath matching, preserved path suffix, and preserved query string. Keep **Include subdomains** off if preview hosts should continue to work. After activation, check the home and a query-bearing nested URL, then confirm the custom domain and any intended preview still work. [Cloudflare Pages redirect guide](https://developers.cloudflare.com/pages/how-to/redirect-to-custom-domain/)

## Repeat the deployment checks

Follow the [deployment runbook](deployment.md) to release a validated artifact and record the deployed revision. The GET commands below expose redirects and response status without following them.

```sh
curl -sS -D - -o /dev/null 'http://weopendoers.org/'
curl -sS -D - -o /dev/null 'https://weopendoers.org/'
curl -sS -D - -o /dev/null 'https://weopendoers.com/about/?source=audit'
curl -sS -D - -o /dev/null 'https://opendoers.pages.dev/about/?source=audit'
curl -sS -D - -o /dev/null 'https://weopendoers.org/brand/favicon.png'
curl -sS -D - -o /dev/null 'https://weopendoers.org/seo-check-missing/'
curl -fsS 'https://weopendoers.org/robots.txt'
curl -fsS 'https://weopendoers.org/sitemap.xml'
```

The site currently serves English. If translated pages are published in the future, give them stable locale URLs and their own self-canonicals. Add reciprocal language alternatives after the translations exist.
