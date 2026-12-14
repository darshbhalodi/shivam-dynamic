# Shivam Dynamic

Website for Shivam Dynamic, the engineering studio of Darsh Bhalodi and Ayush Kavathiya (since 2023): graphics, branding, websites, apps, custom software and online services.

The site is an engineer's notebook that comes alive: a construction-drawing preloader, a notebook hero with the two partners drawn as pencil figures (hover or tap to see the photo), a scroll that turns the paper into a blueprint, and the services as stacked drawing sheets.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Images

All site images are generated from the photos in `PHOTOS/`:

1. `python scripts/cutout.py isnet-general-use` removes the photo backgrounds (needs `pip install rembg`) and writes `PHOTOS/cutout/`.
2. `npm run assets` builds the pencil sketches, colour cutouts, avatars, logo, stamp, favicon and social image.

## Stack

Next.js 16 (App Router), React 19, Tailwind CSS 4, Motion, Lenis.
