# cromwellhaus.com

Markdown blog built with [Eleventy](https://www.11ty.dev/) 3. Content before 2021 was recovered from the Wayback Machine and the 2021 posts from the Contentful-backed site; the captures and scripts that produced `src/posts` live in `recovery/` (see `recovery/README.md`).

## Run

```
npm install
npm start          # dev server with live reload at http://localhost:8080
npm run build      # static output in _site/
npm run check-links  # fail on broken internal links/images in _site/
npm run check-search # verify sitemap, canonical URLs and robots.txt
```

## Layout

```
src/
  posts/YYYY-MM-DD-slug.md   URL comes from `permalink` (/YYYY/MM/slug/, same as WordPress)
  pages/*.md                 About, Presentations, etc. (each sets its own `permalink`)
  images/                    recovered images, referenced as /images/...
  _includes/layouts/         base, post, page (Nunjucks)
  _data/site.js            title, description, URL, nav
  css/style.css              the only stylesheet (light + dark)
  index.njk                  home, 10 per page (/page/N/)
  archive.njk, categories.njk, category.njk
  feed.njk                   Atom feed at /feed.xml
  sitemap.njk, robots.njk    generated sitemap and crawler discovery file
  redirects.njk              _redirects: /feed/ and old Community Server .aspx URLs -> new permalinks
scripts/check-links.mjs      internal link checker (run in CI)
recovery/                    Wayback captures + extraction scripts; not part of the build
.github/workflows/build.yml  CI: npm ci, build, check-links and check-search on every push and PR
```

## Writing a new post

Create `src/posts/2026-11-20-my-post.md`:

```markdown
---
title: "My post"
date: 2026-11-20
categories: ["Leadership"]
permalink: /2026/11/my-post/
---

Write here.
```

Optional front matter: `redirect_from: ["/old-path"]` adds 301s to `_redirects`; `external_url` (with `permalink: false`) makes a listing-only entry that links to something published elsewhere.

`permalink` is optional; without it Eleventy uses `/posts/2026-11-20-my-post/`. Markdown is not run through a template engine, so `{{ }}` in code samples is safe.

Recovered posts carry extra front matter (`original_urls`, `wayback_source`, `excerpt_only`). The post layout uses `excerpt_only` to show an "excerpt only" notice; clear that flag once you have restored or rewritten the full post. The `wayback_source` field is retained as recovery metadata but is not displayed on the site.

## Deploying

Every push to `main` builds and deploys to GitHub Pages (`.github/workflows/build.yml`) at https://cromwellhaus.com; pull requests build and link-check only.

- `PATH_PREFIX` / `SITE_URL` come from the Pages config (`/` and https://cromwellhaus.com with the custom domain; `/cromwellhaus-site/` on plain github.io). Locally both default to `/` and https://cromwellhaus.com.
- GitHub Pages ignores `_redirects`, so every old URL also gets an HTML stub (`src/redirect-stubs.njk`, from the `redirects` collection) that meta-refreshes to the new permalink. `_redirects` is still emitted for Netlify / Cloudflare Pages.
- Feed readers don't follow meta refresh: subscribers on `/feed/` or `rss.aspx` need a real 301, which Pages can't do.

### DNS (DNSimple)

Switched from Heroku on 2026-11-14. Apex `A` 185.199.108–111.153 and `AAAA` 2606:50c0:8000–8003::153; `www` `CNAME` cromwellryan.github.io. Mail (Google MX/SPF, `mail`, `calendar`) and `vpn` records are unrelated and unchanged. Custom domain and Enforce HTTPS are set in repo Settings → Pages; if the domain is ever re-set, re-run the workflow so the build picks up the new base path/URL.

## Known gaps from the recovery

- 5 posts are excerpt-only (they show a notice). “We’re Agile, We do Scrum” was restored from the full AIS article supplied by the author; the original recovery snapshot is preserved under `recovery/`.
- 173 images were never archived; those `<img>` tags still point at the dead original URLs. List: `recovery/content/images-missing.txt`.
- No comments.

## Search indexing

`/sitemap.xml` lists self-canonical public HTML pages, including individual articles, category archives and paginated listings. Redirect stubs, external-only entries, the feed and the custom 404 page are excluded. `/robots.txt` allows crawling and advertises the sitemap. CI verifies that the sitemap matches the generated indexable HTML. Submit `https://cromwellhaus.com/sitemap.xml` in Google Search Console.
