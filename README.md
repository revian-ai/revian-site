# Revian website

Static public website served by GitHub Pages at `https://revian.com.br`.

- `/` keeps the original minimal homepage.
- `/lp` redirects to `/lp/` and serves the Portuguese clinic landing page.
- The landing page is not linked from the homepage or a sitemap, and declares
  `noindex, nofollow`. It is unlisted, not password protected.
- Pages publishes the root of `main`; no build step or external runtime is needed.

## Landing page

`lp/index.html`, `lp/styles.css`, and `lp/script.js` contain the page, responsive
styles, mobile navigation, and feature illustrations. FAQs use native HTML
accordions. The content remains readable if JavaScript is unavailable.

Motion follows the reference page’s fade-and-slide entrances: staged hero content,
scroll-triggered section headings and cards, sequential interface illustrations,
feature-panel transitions, and hover feedback. Entrances run once. System reduced
motion preferences disable these effects, including when changed during the visit.
No animation library, continuous scroll handler, or autoplay carousel is required.

All demonstration buttons open Pedro's WhatsApp at `+55 11 99222-3817` with:

> Olá, gostaria saber mais sobre a Revian para minha clínica

LinkedIn is the only social-profile link: `https://www.linkedin.com/company/revian-ai/`.
The page has no videos, embedded players, tracking scripts, or lead collection.
The testimonial text, names, and clinics are placeholders supplied for this design;
they are not evidence of real customer endorsements. Per the requested presentation,
the page does not show the former placeholder labels.
Lead follow-up, AI charting, and voice AI are marked **Em breve**, following the
reference's feature availability labels. Review these labels as the offering evolves.

## Brand and assets

Official Ocean + Sage palette and unmodified SVG logos from Revian Media Kit v2:
Ocean `#17232C`, Turquoise `#5EBAB2`, Sage `#8BC1A1`, Mist `#F0F5F4`, and Dark
Turquoise `#2A6F69`. Liberation Sans is hosted locally; its license is included.

`lp/assets/clinic-hero.jpg` is an original illustrative image created with the
built-in image-generation tool on 2026-11-09 and optimized for web delivery.
It does not depict an actual client, clinician, or testimonial author.

Image prompt: an original editorial portrait of a fictional Brazilian aesthetics
clinic professional in deep ocean blue scrubs, using a tablet in an airy clinic
with mist white, sage, and light oak details; natural daylight, realistic skin
texture, a relaxed smile, vertical 4:5 composition, negative space on the left
for interface overlays, no text, logos, or watermark.

## Local preview

Run `python3 -m http.server 4176 --bind 127.0.0.1` from this directory and open
`http://127.0.0.1:4176/lp/`. No package installation is required.

Check desktop and narrow mobile widths, all seven feature controls, keyboard
navigation, FAQ accordions, mobile menu and Escape, the exact WhatsApp message,
local asset responses, and the unchanged homepage before publishing.

## UMC cardiology preview

`tavi-umc/` contains the new Portuguese campaign focused on TAVI, with related
content about catheterization and coronary angioplasty. Open
`http://127.0.0.1:4178/tavi-umc/` after `npm run preview`.

The TAVI section includes a Brazilian Portuguese SBHCI patient story, embedded
from Vimeo with click-to-play/pause and no native toolbar. The player loads only
on activation and pauses when the tab is hidden. It uses the official Vimeo SDK,
separate from questionnaire logic. The educational procedure video remains a
content-review item: the Portuguese Precare embeds reject external playback, and
YouTube alternatives cannot guarantee the requested absence of platform overlays.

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
