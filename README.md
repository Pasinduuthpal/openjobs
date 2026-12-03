# Static Job Board for Google for Jobs

A fast, zero-dependency static HTML/CSS/JS job board designed for **Google for Jobs** (`JobPosting` JSON-LD structured data), with automated `sitemap.xml` generation and Google Indexing API notifications via GitHub Actions.

## Project Structure

```text
/
├── index.html                        # Homepage listing all active jobs with search/filter
├── styles.css                        # Clean, responsive, mobile-first styling
├── sitemap.xml                       # Auto-generated XML sitemap of all active job URLs
├── robots.txt                        # Points crawlers to sitemap.xml
├── package.json                      # Dependencies for build & indexing scripts
├── scripts/
│   ├── generate-sitemap.js           # Scans /jobs/*.html and rebuilds sitemap.xml
│   └── index-jobs.js                 # Pings Google Indexing API for added/updated/deleted jobs
├── .github/
│   └── workflows/
│       └── deploy-and-index.yml      # GitHub Action to update sitemap & notify Google on push
└── jobs/
    ├── sample-onsite-job.html        # Example 1: On-site job with full PostalAddress schema
    └── sample-remote-job.html        # Example 2: 100% Remote job with TELECOMMUTE schema
```

---

## 1. Replace `https://YOUR_DOMAIN.com`

Before deploying, replace every occurrence of `https://YOUR_DOMAIN.com` with your live domain (for example, `https://jobs.example.com`):

1. `index.html` (`<link rel="canonical">`)
2. `robots.txt` (`Sitemap:` URL)
3. `.github/workflows/deploy-and-index.yml` (`SITE_URL` environment variable)
4. Every file in `jobs/*.html` (`<link rel="canonical">`)
5. Regenerate `sitemap.xml` locally:
   ```sh
   SITE_URL=https://jobs.example.com node scripts/generate-sitemap.js
   ```

---

## 2. Add a New Job (Under 2 Minutes)

1. **Duplicate a sample job file** in `jobs/`:
   - Use `jobs/sample-onsite-job.html` for on-site roles (includes `PostalAddress`).
   - Use `jobs/sample-remote-job.html` for 100% remote roles (uses `jobLocationType: "TELECOMMUTE"` and `applicantLocationRequirements`).
   - Name the new file with a clean URL slug, e.g. `jobs/backend-engineer-colombo.html`.
2. **Update the new job file**:
   - Update `<title>`, `<meta name="description">`, and `<link rel="canonical">`.
   - Update the `<script type="application/ld+json">` `JobPosting` block (`title`, `description`, `datePosted`, `validThrough`, `employmentType`, `hiringOrganization`, `baseSalary`, and location fields).
   - Update the visible HTML body (`<h1>`, metadata grid, job description, responsibilities, requirements, and the "Apply Now" link) so it **100% matches** the JSON-LD schema.
3. **Add a card to `index.html`**:
   - Copy one `<li class="job-card">` block inside `#job-list`, update its `data-*` attributes (`data-title`, `data-company`, `data-location`, `data-type`, `data-remote`, `data-valid-through`) and visible text, and link it to `jobs/<your-slug>.html`.
4. **Push to `main`**:
   - GitHub Actions will automatically rebuild `sitemap.xml` and send a `URL_UPDATED` notification to the Google Indexing API (if `GOOGLE_INDEXING_KEY` is configured).

---

## 3. Remove an Expired Job

Deleting a job's HTML file is the primary way to remove it from Google for Jobs:

1. Delete the file from `jobs/` (e.g. `git rm jobs/old-role.html`).
2. Remove its corresponding `<li class="job-card">` from `index.html`.
3. Commit and push to `main`.
4. GitHub Actions detects the deleted file (`D` in `git diff`), updates `sitemap.xml`, and runs `node scripts/index-jobs.js --deleted <url>` to send a `URL_DELETED` notification to Google.

> **Note:** As a client-side safeguard, `index.html` also checks each card's `data-valid-through` timestamp and hides expired listings in the browser.

---

## 4. Google Indexing API Setup (Optional)

To enable automated indexing notifications in GitHub Actions:

1. Create a Google Cloud project, enable the **Web Search Indexing API**, and create a **Service Account** with a JSON key.
2. Add the Service Account's `client_email` as an **Owner** in **Google Search Console** for your domain.
3. In your GitHub repository, go to **Settings → Secrets and variables → Actions** and add a secret named `GOOGLE_INDEXING_KEY` containing the full JSON key contents.
4. For local testing, save the key as `service_account.json` (already in `.gitignore`) and run:
   ```sh
   npm install
   node scripts/index-jobs.js --updated https://YOUR_DOMAIN.com/jobs/sample-onsite-job.html
   ```

---

## 5. Validate with Google's Rich Results Test

1. Deploy your site to a public URL (e.g. GitHub Pages, Cloudflare Pages, or Netlify), or copy the rendered HTML of a job page.
2. Open Google's **Rich Results Test**: <https://search.google.com/test/rich-results>
3. Paste your live job URL (`https://YOUR_DOMAIN.com/jobs/sample-onsite-job.html`) or the full HTML source under the **Code** tab.
4. Confirm that **Job posting** is detected with **0 errors** and **0 warnings**, and verify that every field in the preview matches the visible page content.
# openjobs
