# CV / Resume

The downloadable CV on the site (`public/cv/Nawas-Hutchful-CV.pdf`) is generated from
**`resume/resume.json`**. Edit that file, then rebuild:

```sh
npm run resume:build          # writes the PDF and resume/preview.html
npm run resume:build -- --html  # only writes resume/preview.html, to check the layout
```

The PDF is printed with your installed Chrome or Edge. Set `CHROME_PATH` if it is somewhere unusual.

Any empty field (`""`) or empty list (`[]`) is left off the CV, so fill things in as you go.
One page fits the current content. Adding more moves the overflow onto a second page.

## Fields you can fill in later

```jsonc
"contact": {
  "email": "…", "phone": "+233 …", "location": "Accra, Ghana",
  "website": "https://…", "linkedin": "https://linkedin.com/in/…"
},

// Shown above "Selected work" as soon as it has entries
"experience": [
  {
    "role": "Product Designer",
    "company": "Company name",
    "location": "City",
    "start": "Jan 2024",
    "end": "Present",
    "summary": "Optional one-line description of the team or product.",
    "bullets": ["What you did and the result it had."]
  }
],

"education": [
  { "qualification": "BSc Computer Science", "school": "University", "year": "2020", "detail": "" }
],

"certifications": [
  { "name": "Professional Scrum Master I", "issuer": "Scrum.org", "year": "2025" }
],

"languages": ["English (fluent)"]
```

`projects`, `skills`, `tools`, `process`, `principles` and `highlights` are already filled in from the
portfolio. Tips for strong bullets: start with a verb, name the method, and end with a verified result
(a metric, adoption, or sign-off) where you have one.
