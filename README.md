# harsh-d14.github.io

Personal portfolio of Harshvardan S M, served by GitHub Pages at
https://harsh-d14.github.io.

## Structure

```
index.html              Home page (styles and script: shared/next.css, shared/next.js)
projects.html           Projects page, plain HTML, pictures in shared/img
resume/index.html       Resume, prints to PDF (shared/pages.css)
world/index.html        The full globe
creative/               Redirects to the homepage (old page retired Dec 2026)
assets/images/          Site-wide images (profile photo, logos)
projects/<name>/        Original full-size pictures, not used by the pages
```

## Adding a project

1. Put its pictures in `shared/img/`.
2. In `projects.html`, copy an `<article>` (with a picture) or an `<li>` (text only) and edit it.
   `data-set` lists the pictures that open when it is clicked, separated by `|`.

## Running locally

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Then open http://localhost:8000.
