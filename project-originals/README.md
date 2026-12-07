# Project photos: drop the raw files here

One folder per project. The folder name must match the project's `slug` in `src/data/projects.ts`.

```
project-originals/
  teak-residence/
    cover.jpg        <- optional: the photo used on the project card and banner
    01-living.jpg
    02-kitchen.jpg
    ...
```

Then run:

```bash
npm run photos
```

That shrinks every photo (max 2200px on the long side, about 300 to 600 KB each) into
`src/assets/projects/<slug>/`. Commit that folder; this folder (the raw 5 to 10 MB files) is git-ignored.

- Photos show in filename order (`01-`, `02-`, ... or just the camera's own numbering).
- A file called `cover.*` becomes the cover. Without one, the first photo is used.
- JPG, PNG, WebP and TIFF are accepted. Re-running only converts new or changed photos.
