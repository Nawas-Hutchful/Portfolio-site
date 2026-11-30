# Project images

Put each project's images in a folder named after its slug:

```
public/work/<slug>/cover.jpg
public/work/<slug>/flow.png
```

Then reference them from the site root, without `public`:

- In the case study builder: **Image file** → `/work/<slug>/cover.jpg`
- In `src/data/projects.json`: `"cover": { "src": "/work/<slug>/cover.jpg", ... }`

Set `width` and `height` to the image's real pixel size (the current covers are
1600 × 900). If `src` is empty or the file fails to load, the drawn
placeholder is shown instead.
