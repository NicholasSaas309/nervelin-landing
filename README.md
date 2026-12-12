# Nervelin — Landing Page

Static landing page for the Nervelin nervous-system support supplement.

## Structure

```
index.html        # main landing page
terms.html        # terms of use
privacy.html      # privacy policy
css/style.css     # styles
js/main.js        # interactions (nav, reveal, lightbox, looping video + mute toggle)
img/              # product images + favicon
videos/           # testimonial videos (autoplay, muted, loop)
```

## Deploy on Vercel

This is a plain static site with `index.html` at the repository root, so no build
step or configuration is required.

1. Import this repository in Vercel.
2. Framework preset: **Other** (no build command, output directory = root).
3. Deploy.

Because `index.html` sits at the root, the deployment serves correctly with no 404.
