# Law Wei Chuan | Personal Website

A fully static personal portfolio site, written in plain **HTML, CSS and JavaScript**: no frameworks, no build step, no backend.

## Structure

```
index.html          Home page (profile, skills, current work, projects, publications, hobbies, education, contact)
full-stack.html     Full stack case study: Digital Twin platform (Phase 1)
software.html       Software development projects
robotics.html       Robotics development gallery (filterable)
rendering.html      3D rendering gallery
drawings.html       Drawing & design gallery
assets/css/style.css
assets/js/main.js   Theme toggle, nav, scroll-spy, reveal animations, lightbox, filters, hero canvas
assets/images/      Web-optimised images (WebP)
.nojekyll           Tells GitHub Pages to serve files as-is
```

## Run locally

Open `index.html` directly in a browser, or serve the folder:

```bash
python -m http.server 8000
# then visit http://localhost:8000
```

## Deploy to GitHub Pages

1. Create a GitHub repository and push this folder to the `main` branch.
2. In the repository, go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, pick `main` and `/ (root)`, then save.
4. After about a minute the site is live at `https://<username>.github.io/<repository>/`.
   (Name the repository `<username>.github.io` to serve it at the root domain.)

Every later `git push` to `main` redeploys the site automatically.

## Updating content

- **"Last updated" date**: change `lastUpdated` at the top of `assets/js/main.js`.
- **Images**: add web-sized images (ideally WebP, ≤ 2000 px wide) to `assets/images/`.
- Gallery items are plain `<a class="tile">` blocks in the gallery pages; copy one to add a new item.
