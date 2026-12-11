# Revian website

Static public website served by GitHub Pages at `https://revian.com.br`.

- `/` keeps the original minimal homepage.
- `/lp` redirects to `/lp/` and serves the Portuguese landing page for clinic
  operators (see [Landing page](#landing-page)).
- The landing page is not linked from the homepage or a sitemap, and declares
  `noindex, nofollow`. It is unlisted, not password protected.
- Pages publishes the root of `main`; no build step or external runtime is needed.

## Landing page

`lp/index.html`, `lp/styles.css`, `lp/swarm.js`, and `lp/script.js` contain the page.
It presents Revian as the intelligence layer for clinic operations; the WhatsApp agent
is one section among several. It uses Revian's palette, logos and typeface: white and
Mist ground with Ocean ink, one Ocean band, and an Ocean close and footer.

Feature names, labels and the purchase profiles follow the product. Check a claim
against the product before adding or changing it.

The purchase-profile tones (`.rfm-*`) and the agent mascots (the `<symbol id="m-…">`
shapes and their swatches) use the product's own colors and shapes, not the Revian
palette. Keep them in step with the product.

**The page is built at runtime.** `lp/swarm.js` moves named cursors that carry the
agent mascots (read from `<template id="swarm-crew">`) and build each part as it
scrolls in. Blocks marked `data-sw-block` are dragged out as a square frame with a
live W × H label; this is the default. `data-sw-block="erase"` covers a block with a
blackboard that an eraser wipes off, used on two large panels. Text marked
`data-sw-text` streams in word by word, or with `mark` gets a highlighter pass line
by line. The file header documents the markup. Elements wait at `opacity: 0`, not
`clip-path`: Chrome's IntersectionObserver treats a fully clipped target as
off-screen and it would never start. Without JavaScript, with
`prefers-reduced-motion`, or if the script has not arrived within 3 s, the page shows
complete. `?static` forces that finished state for screenshots and printing.

The product panels are HTML illustrations, not screenshots: the Clientes overview with
the profile map, the three-question checklist beside the nine profiles, return
deadlines, the segment builder, the client record, the conversations dashboard, the
atendimento console, the agent maker, the control toggle, the Giftback card, the
systems hub and the FAQ conversations. Clinic, people, procedures, times and counts are fictional and each panel
says so in its caption. They send nothing and collect nothing ("Copiar mensagem"
writes the sample text to the clipboard). The page has no tracking, no third-party
requests, and no testimonials.

**Third-party logos.** `lp/assets/logos/` holds the vendor logos shown in the systems
hub. They are the vendors' trademarks. A system without a file here is shown as
text; to add one, save the file in this folder and swap the `<b>` in its `<li>` for
an `<img>`.

| File | Source |
|---|---|
| `belle-software.png` | bellesoftware.com.br |
| `clinicorp.svg` | clinicorp.com |
| `clinica-experts.svg` | clinicaexperts.com.br; a `viewBox` was added so it scales |
| `belasis.png` | belasis.com.br |
| `trinks.png` | trinks.com |
| `avec.webp` | negocios.avec.app |
| `gendo.svg` | gendo.app |
| `feegow.svg` | feegowclinic.com.br; icon and wordmark |
| `clinica-nas-nuvens.svg` | clinicanasnuvens.com.br |

`lp/assets/` also holds the unmodified Liberation Sans files compressed to WOFF2, with
their license, and the official Revian logos from Media Kit v2. The TTF fonts and
`clinic-hero.jpg` there belonged to the earlier landing page and are no longer
referenced. `lp/` is published whole by the deploy allowlist in
`.github/workflows/pages.yml`.

All demonstration buttons open Pedro's WhatsApp at `+55 11 99222-3817` with:

> Olá, gostaria saber mais sobre a Revian para minha clínica

Preview with `npm run preview` and open `http://127.0.0.1:4178/lp/`. Check desktop and
a narrow mobile width, the mobile menu and Escape, the profile map and its
Clientes/Valor vendido toggle, the checklist tabs, "Montar de novo", "Criar campanha"
and "Exportar lista", "Copiar mensagem", the dashboard periods, the agent shape and
color pickers, the "Assumir conversa" toggle, the systems hub at both widths, the FAQ,
the exact WhatsApp message, and `?static`.

## UMC cardiology preview

`tavi-umc/` contains the new Portuguese campaign focused on TAVI, with related
content about catheterization and coronary angioplasty. Open
`http://127.0.0.1:4178/tavi-umc/` after `npm run preview`.

The TAVI section includes the selected Brazilian Portuguese SBHCI patient story,
embedded from Vimeo with native playback, volume, seeking and fullscreen controls.
The iframe is lazy-loaded with autoplay disabled and requires no custom JavaScript
or player SDK on the landing page. The video copy contains its description and
production credits.

The location section includes the UMC address, a lazy-loaded Google Maps embed,
and Google Maps/Waze links that remain usable without JavaScript. Sources,
candidates and browser-validation limits are recorded in
[educational resources and location](docs/tavi-umc/resources.md).

The questionnaire starts in the hero and has six questions, an urgent-care exit, contact validation,
explicit consent and a preview-only conclusion. **It currently sends no data.**
`tavi-umc/config.js` is deliberately set to `mode: "preview"` and an empty endpoint.
The future intake must use a server-side recipient; no internal address belongs
in public assets. See [the intake contract](docs/tavi-umc/intake.md).

SEO content is rendered in HTML, with title, description, canonical, social
metadata, MedicalWebPage/Hospital/Physician/FAQPage structured data, robots and sitemap. The existing `/lp/`
remains unlisted/noindex and is not added to the sitemap. No ranking or indexing
has been verified; this is an unpublished preview.

Run `npm test` (Node built-ins; no install or build required). Browser validation
and synthetic screenshots are recorded in [validation](docs/tavi-umc/validation.md).
Sources, confirmed decisions and asset provenance are documented in
[discovery](docs/tavi-umc/discovery.md), [design](docs/tavi-umc/design.md), and
[assets](docs/tavi-umc/assets.md).

Revision 3 rewrites the page for conversion: the quiz sits in the hero with five
one-tap questions (`umc-quiz-v3`) and coverage is optional at contact. Revision 2 added exertional symptoms, reported medical history, age and coverage;
uncertainty can continue after an urgent warning in preview. Live intake is gated
on documented clinical approval. Hero WebP variants and a 1200×630 share image are
included. First-party funnel instrumentation is implemented without clinical or
contact data; the live collector remains unconfigured. Campaign codes accompany
only the future lead submission. See the [UMC review packet](docs/tavi-umc/umc-validation.md).
