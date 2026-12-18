# Final Learn and Contact compliance closure

> Historical record of one review pass. Some files it names were later removed or changed: `src/lib/sections.ts` and `src/pages/[section].astro` are gone (no "Coming soon" pages remain), and the stock is now mixed (a stone may have no IGI report). The current state is in `site-audit.md`.

This final pass verifies the four findings left by the prior review and checks the current Learn and Contact implementation for regressions. Contact now describes the WhatsApp disclosure boundary without an unpaired brand name, editorial SVG labels resolve to the self-hosted Jost face, treatment records enforce exact post-growth details at the data boundary, and the Contact regression check decodes both generated destinations. No new blocking issue was found.

Watch for: no unresolved review findings.

**Verdict**: APPROVED

## High-level view

Contact keeps inquiry data in the browser and builds encoded WhatsApp and email drafts through one shared helper. The privacy copy now distinguishes disclosure to WhatsApp from delivery to the business, and the regression check verifies the decoded WhatsApp text plus the email recipient, subject, and body.

The desktop editorial illustrations reference Astro’s `--font-jost` variable rather than a family name that Astro does not register. A rendered Chrome platform-font check confirmed that the Learn SVG label uses the custom Jost Regular file while the page heading uses Jost Light.

Stone and jewelry records now share a discriminated treatment union. Runtime guards reject an unnamed post-growth treatment, an empty detail, or a non-null detail on an as-grown record before catalog rendering begins.

Learn remains indexable in production, while Contact remains outside the sitemap and carries `noindex, nofollow` as long as required business fields contain placeholders. Both routes retain one H1, valid metadata, and wording-check coverage.

<details>
<summary>Issues (0)</summary>

No actionable concerns.

</details>

<details>
<summary>Details</summary>

### The four prior findings are closed

The Contact notice now uses “our team” instead of repeating the brand without its descriptor, while retaining the accurate third-party boundary (`website/web/src/pages/contact.astro:151-153`). The desktop SVGs reference `var(--font-jost)` at every text group (`website/web/src/assets/editorial/contact-conversation.svg:15,26,34,38`; `website/web/src/assets/editorial/learn-cvd-process.svg:45,58`; `website/web/src/assets/editorial/learn-report-check.svg:14`). Chrome reported `Jost-Regular` with `isCustomFont: true` for the rendered “CVD GROWTH” label.

Treatment is now a discriminated `TreatmentInfo` union, and both catalog loaders call `assertTreatmentInfo` before casting imported JSON (`website/web/src/lib/stones.ts:49-70`; `website/web/src/lib/jewelry.ts:50-56`). Every formatter call receives a detail from one of those validated records, so a malformed post-growth sample fails the build path instead of reaching the confirmation placeholder.

The Contact check now parses the generated `wa.me` and `mailto:` URLs and asserts the WhatsApp number and text plus the email recipient, subject, and body (`website/web/scripts/check-contact.mjs:17-27`). This covers the generated-link behavior identified in the prior pass; the page script delegates both destinations and the preview to that same helper (`website/web/src/scripts/contact.ts:12-27`).

### Learn and Contact retain their intended launch behavior

Contact derives its page-level noindex state from the legal name, address, GSTIN, IEC, hours, and reply-time placeholders (`website/web/src/pages/contact.astro:8-9,31-37`). The static sitemap independently excludes `/contact/`, while Learn enters the production sitemap (`website/web/astro.config.mjs:6-12`). Learn’s guidance continues to require explicit report support for “as grown” and an exact name for any post-growth treatment (`website/web/src/pages/learn.astro:18-24,179-198`).

### Validation

`npm run check`, the default build, a `PUBLIC_PREVIEW=false` production build, the wording checker, and `git diff main --check` passed. The production output gives Learn `index, follow`, gives Contact `noindex, nofollow`, includes only Learn in the sitemap, and renders one H1 on each page. A headless Chrome platform-font inspection confirmed custom Jost files for both HTML and SVG text.

</details>

<details>
<summary>File map</summary>

- `.kiro/steering/project-context.md` — records the final brand, wording, disclosure, and language requirements.
- `README.md`, `website-brief.md`, `website/web/README.md`, `site-audit.md` — document the implementation, audit results, and remaining business inputs.
- `brand/photo-brief.md` — distinguishes explanatory artwork from evidence that requires real photography.
- `website/web/astro.config.mjs` — makes Learn eligible for the sitemap while retaining Contact’s launch exclusion.
- `website/web/package.json` — adds Contact link checks to the diagnostics command.
- `website/web/scripts/check-contact.mjs` — checks inquiry text and decoded WhatsApp and email destinations.
- `website/web/scripts/check-wording.mjs` — expands visitor-facing terminology enforcement.
- `website/web/scripts/generate-sample-stones.mjs`, `website/web/scripts/generate-sample-jewelry.mjs` — populate exact treatment details.
- `website/web/src/assets/editorial/*.svg` — supplies responsive Contact, CVD-process, and report-check illustrations using the site font.
- `website/web/src/components/DiamondSearch.astro`, `Footer.astro`, `Header.astro`, `SearchPage.astro` — tighten terminology, mobile controls, headings, pagination metadata, and breadcrumbs.
- `website/web/src/data/stones.sample.json`, `jewelry.sample.json` — add exact treatment details to sample records.
- `website/web/src/layouts/Base.astro` — supports concise titles while preserving brand pairing and robots behavior.
- `website/web/src/lib/contact-message.ts` — centralizes Contact draft and destination generation.
- `website/web/src/lib/stones.ts`, `jewelry.ts`, `render.ts` — enforce and render exact treatment details across product outputs.
- `website/web/src/lib/sections.ts` — removes completed placeholders and updates visitor-facing terminology.
- `website/web/src/pages/contact.astro`, `learn.astro` — replace placeholder routes with the Contact workflow and buying guide.
- `website/web/src/pages/[section].astro`, `about.astro`, `index.astro`, `shortlist.astro` — update wording, heritage copy, and metadata.
- `website/web/src/pages/jewelry/index.astro`, `jewelry/[slug].astro`, `laboratory-grown-diamonds/[slug].astro` — tighten product metadata and disclose treatment details.
- `website/web/src/scripts/contact.ts` — updates the Contact preview and destinations from form input.
- `website/web/src/scripts/global.ts`, `search.ts` — synchronize mobile controls and update search wording.
- `website/web/src/styles/global.css` — limits typography to approved Jost weights and styles the new form preview.

Full tracked diff: `git diff main`. New files: `git ls-files --others --exclude-standard`.

</details>
