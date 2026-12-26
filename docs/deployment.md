# Deployment runbook

## Hosting choice

Both apex domains delegate to Cloudflare nameservers. Cloudflare Pages fits the existing DNS configuration and offers HTTPS plus a separate redirect for the secondary domain. GitHub Pages is a viable fallback but requires custom-domain setup and a separate HTTPS redirect service for the .com domain. Keep both zones at their current nameservers.

## Current production releases

The live site uses the Cloudflare Pages Direct Upload project `opendoers` and the `main` production branch. GitHub Actions validates the build. The production deploy job is gated, so upload the verified `dist/` from the intended source revision through the Cloudflare Pages dashboard while that job is disabled.

Record the source commit, build result, Cloudflare deployment status, and live verification. For canonical URLs, redirects, and indexing verification, use the [SEO and Search Console runbook](search-console.md).

Production offers [optional usage counts](counts.md). For routine releases verify the collector first, then use `PUBLIC_USAGE_COUNTS=yes npm run build` and `PUBLIC_USAGE_COUNTS=yes npm test` from the verified commit. Upload that build. Ordinary CI artifacts omit the optional control. Keep automatic deployment disabled unless the production build also preserves the control. Check Privacy and the absence of injected analytics after deployment.

## Initial setup and gated automation

1. Create a Cloudflare Pages **Direct Upload** project called `opendoers` with production branch `main`. Use a scoped Pages editing credential and store it as `CLOUDFLARE_API_TOKEN` in the GitHub `production` environment. Add `CLOUDFLARE_ACCOUNT_ID` as an environment variable. The GitHub workflow passes only the static build output and does not expose credentials to PRs.
2. Under the Pages project’s Custom domains, add `weopendoers.org`. Let Cloudflare create the apex CNAME to `opendoers.pages.dev` after reviewing existing apex records. Wait for the domain and certificate to become active. Preserve all unrelated DNS records including MX, TXT, SPF, DKIM, and DMARC.
3. In the `.com` zone, create a Single Redirect for host `weopendoers.com` with status 301, target expression `concat("https://weopendoers.org", http.request.uri.path)`, and **Preserve query string** enabled. Once the rule is active and the primary domain serves HTTPS, add the proxied apex CNAME from `weopendoers.com` to `weopendoers.org`. Review existing records before making changes.
4. Set repository variable `OPENDOERS_PRODUCTION_ENABLED` to `true`. Dispatch the workflow once on `main`, then subsequent merges into `main` will deploy automatically. Pull requests run checks and upload a reviewable build artifact.
5. Confirm the homepage, a nested URL, the canonical tag, sitemap, HTTPS certificate, and the .com redirect including the path and query. Check `http://` requests and enable Cloudflare’s Always Use HTTPS if necessary.

## Email routing

Cloudflare Email Routing forwards the inbound address `hello@weopendoers.org` to an owner-verified inbox. The private destination belongs in Cloudflare settings. Confirm delivery with a test before publishing the alias on the website. Inbound forwarding provides no outbound mailbox.

## Rollback

Use the Cloudflare Pages production deployment history to roll back to a known-good deployment, verify it live, then reconcile Git. A Git revert updates production only when the deployment job is enabled and succeeds. If a DNS or redirect change caused the issue, restore the previously recorded web records or rule and recheck both hosts.

## Official references

- [Cloudflare Pages custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/)
- [Cloudflare Pages Direct Upload with CI](https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/)
- [Cloudflare domain redirect examples](https://developers.cloudflare.com/rules/url-forwarding/single-redirects/examples/redirect-to-new-domain/)
- [GitHub Pages custom domains](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)

## GitHub access

Organization-wide two-factor authentication enforcement was off at initial review. Have owners enable strong two-factor authentication on their own accounts, and confirm member and collaborator readiness before enforcing it across the organization. Keep write access limited to maintainers. Once the repository is initialized, consider a reviewed rule for `main` that requires the validation job. Grant the production environment access only to the deployment identity and scope Cloudflare credentials to the intended account.
