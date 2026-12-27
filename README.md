# Shreyansh Singh — space portfolio

Scroll-driven 3D portfolio built with **Next.js 16 (App Router)**, **Three.js / React Three Fiber** and **GSAP**.
Scrolling flies a camera through a solar system: the Sun is *About*, Mars is *Experience*, Saturn is *Projects*,
Neptune is *Blog*, Earth is *Contact*. The only click is opening a project's details.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in ./out
npm run preview    # serve ./out locally
```

## Edit your content

Everything lives in **`content/site.ts`**: name, bio, stats, skills, jobs, projects, shooting-star facts, contact links.
Blog posts are pulled automatically from your Hashnode RSS feed (`lib/blog.ts`) and refreshed hourly.

## Deploy to GitHub Pages

The site is a static export (`output: "export"`), deployed by `.github/workflows/deploy.yml`.

1. Create a repo on your GitHub account and push this folder's contents to the `main` branch.
   - Name it `<username>.github.io` for the site to live at `https://<username>.github.io/`.
   - Any other name works too; it will live at `https://<username>.github.io/<repo>/` (the workflow sets the base path automatically).
2. In the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Go to the **Actions** tab: the "Deploy to GitHub Pages" run builds and publishes the site (re-run it from there if it ran before step 2).
4. Optional custom domain: add it under Settings → Pages, then add a repository variable `SITE_URL` (Settings → Secrets and variables → Actions → Variables) set to e.g. `https://shreyansh.dev`, so canonical URLs, sitemap and share cards use it.
5. In **Google Search Console**, add the site and submit `<your-url>/sitemap.xml`. Link the site from your GitHub, LinkedIn and Hashnode profiles.

The workflow runs on every push to `main` and once a day, so new Hashnode posts appear automatically within a day.
The share image is `public/og.png`; regenerate it if you change your name or role.

## SEO included

- All text is server-rendered HTML (the 3D canvas is client-only and purely decorative), one `<h1>`, semantic sections.
- Metadata: title template, description, keywords, canonical, Open Graph (`profile`), Twitter large card, robots.
- JSON-LD: `WebSite`, `ProfilePage` → `Person` (job, employer, skills, `sameAs` profiles), `Blog` + `BlogPosting`, project list.
- `sitemap.xml`, `robots.txt`, web manifest, SVG favicon, generated 1200×630 share image, `llms.txt` for AI crawlers.
- Respects `prefers-reduced-motion`; works without JavaScript.

## Structure

```
app/            layout (metadata, fonts), page (all sections), sitemap/robots/manifest/OG image
components/     Intro, Motion (GSAP ScrollTrigger + SplitText), ProjectsGrid (dialog), ShootingFacts, Chrome (nav/HUD)
components/scene/  SpaceScene, CameraRig (scroll → camera flight), bodies (sun, planets, rings, belt), sky, shaders
lib/            blog (RSS), solar (orbits/launch), scroll (section → camera stage)
```
