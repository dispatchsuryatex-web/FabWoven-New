# Fabwoven website, Phase 1: homepage

Next.js 15 (App Router) with GSAP and ScrollTrigger. All content is temporary.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm run start   # production check
```

Deploys to Vercel with no extra configuration. Do not set a custom build command.

## Replace the temporary content

Everything editable lives in `src/content/site.ts`.

- **Text:** anything in `[square brackets]` is a placeholder.
- **Contact details:** `brand.email`, `brand.whatsapp`, `brand.instagram`.
- **Category images:** `categories[].image`.
- **Featured products:** `featured[]` (name, category, image, colours, sizes, specs, description). Add or remove entries freely; the featured row adapts.
- **Other images:** `images.intro`, `images.innovation[]`, `images.sustainability`.
- **Share image:** `/public/images/placeholders/og.webp`, referenced in `src/app/layout.tsx`.

Put real photographs in `public/images/` and point the paths at them, or overwrite the files in
`public/images/placeholders/` using the same file names. Product cards use a 4:5 frame, so portrait
photos work best. Regenerate the placeholders with `python3 scripts/generate-placeholders.py`.

## Animations

| Animation | File |
|---|---|
| Preloader: counter, woven mark, wordmark reveal, curtain lift | `Preloader.tsx` |
| Header: slides in after preloader, hides on scroll down, returns on scroll up, soft background, switches to light text over dark sections | `Header.tsx` |
| Full-screen menu: circular wipe from the menu button, links rise in one by one | `MenuOverlay.tsx` |
| Opening screen: headline rises word by word, SAVE PLANET EARTH rises on the right and the tree sprig grows in on it and keeps swaying, copy fades up. | `BrandIntro.tsx` |
| Masked word-by-word headline reveal | `Reveal.tsx` |
| Image mask reveal and parallax | `MaskImage.tsx` |
| Category tiles: staggered mask reveal, zoom and arrow on hover | `CategoryShowcase.tsx` |
| Cursor bubble over elements marked `data-cursor="Label"` (desktop pointers only) | `Cursor.tsx` |
| Sustainability: background parallax, staggered pillars | `Sustainability.tsx` |
| Brand statement rows slide in opposite directions | `BrandStatement.tsx` |
| Collections: shop-style product layout. Thumbnails beside a large picture (hover or tap to switch, swipe on phones, tap to open the viewer); details, Enquire and Share on the right | `Catalogue.tsx` |
| Share button: phone share sheet on touch devices; WhatsApp, Email and Copy link menu elsewhere | `ShareButton.tsx` |
| Enquiry button leans toward the pointer | `MagneticLink.tsx` |
| Footer: slides up into place, wordmark rises | `Footer.tsx` |

Reduced motion: the preloader is skipped, nothing is pinned, nothing scrubs, the ribbon is a still
image, and the hero chapters become a plain list. Touch devices get no custom cursor.

## Structure

```
src/
  app/            layout.tsx, page.tsx, globals.css, placeholder routes (about, collections,
                  innovation, sustainability, contact)
  components/     one component per homepage section, plus shared Reveal, MaskImage,
                  ProductCard, Logo, Cursor, MagneticLink (each with its own CSS module)
  content/site.ts all copy, navigation, categories, products, image paths
  lib/gsap.ts     the only place GSAP is registered; shared media queries
public/images/placeholders/   temporary images
scripts/generate-placeholders.py
```

## Not done in Phase 1

- Internal pages are placeholders. The enquiry form, product detail pages and shop are Phase 2.
- No certifications, figures or specifications are stated anywhere.
- Fonts are Bricolage Grotesque and Figtree (self-hosted through Fontsource). Swap them in `layout.tsx` and `globals.css` if the brand uses others.
