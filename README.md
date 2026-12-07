# Elara Interiors website

Static Astro site: Home, About, Services, Projects (one page per project), Gallery, Contact, Privacy Policy, Terms, 404. The design rationale is in `PLAN.md`.

## Run

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # outputs dist/
npm run preview   # serve the built site
```

Deploy to Netlify or Vercel: import the repo. The build command is `npm run build` and the output folder is `dist`. Both platforms detect Astro automatically.

## Where to edit content

| What | File |
|---|---|
| Phone, WhatsApp, email, address, hours, socials, map | `src/data/site.ts` |
| Packages, services, process, highlights, gallery, FAQ, form dropdowns | `src/data/content.ts` |
| Photos | `src/assets/photos/` (update the imports in `content.ts`) |
| Projects (names, text, facts) | `src/data/projects.ts` |
| Project photos | Paste raw photos into `project-originals/<slug>/`, then run `npm run photos` (see below) |
| Logo / favicon | `src/assets/brand/`, `public/favicon*`, `public/apple-touch-icon.png` |
| Colours, type scale | `src/styles/global.css` (`:root` tokens) |
| Legal text | `src/pages/privacy-policy.astro`, `src/pages/terms.astro` |

## Adding project photos

1. Paste the raw photos (any size) into `project-originals/<slug>/`. The folder name is the project's `slug` in `src/data/projects.ts`. These raw files are git-ignored.
2. Run `npm run photos`. Each photo is shrunk to max 2200px (about 300 to 600 KB) into `src/assets/projects/<slug>/`.
3. Commit `src/assets/projects/` and push. The project page lists the photos in filename order; a file named `cover.jpg` becomes the cover.

Never commit the raw 5 to 10 MB files: they bloat the repo and slow every build for no visible gain.

## Before launch (placeholders still in the site)

- [ ] **Contact details**: every `TODO` in `src/data/site.ts` holds a dummy phone, WhatsApp number, email, address, hours or social URL.
- [ ] **Domain**: `site` in `astro.config.mjs`, `public/robots.txt` and `public/llms.txt` use `www.elarainteriors.in`.
- [ ] **Photos**: all images are Unsplash stock placeholders. Replace them with Elara's project photos.
- [ ] **Projects**: the six projects in `src/data/projects.ts` use made-up names and stock photos until real photos are added to their folders.
- [x] **Enquiry form**: submissions go to `elarainteriors0@gmail.com` through Web3Forms. The access key is set in `web3formsKey` in `src/data/site.ts`. Before launch, change the form's website from `localhost` to `www.elarainteriors.in` in the Web3Forms dashboard.
- [ ] **Legal pages**: generic draft wording. The client must review or supply it.
- [ ] **Packages**: confirm the 4 BHK price (₹7,50,000) and whether a 3 BHK package exists.
- [ ] **Testimonials / figures**: none are shown until real ones are provided.
- [ ] **Font**: Gloock is a free stand-in for the brand's *The Seasons*.
