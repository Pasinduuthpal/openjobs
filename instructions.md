# AI Agent Instructions: Updating Jobs from `jobs.md`

Follow this exact procedure whenever the user asks you to add, update, or remove jobs based on `jobs.md`.

## 1. Strict Rules & Constraints

- **Static-only architecture:** Never add a backend, database, CMS, or authentication.
- **Dedicated URL per job:** Every active job must have its own static HTML file at `jobs/<slug>.html` with valid `application/ld+json` `JobPosting` structured data in `<head>`.
- **100% Content Parity:** The visible HTML content on `jobs/<slug>.html` (title, company, location, salary, employment type, dates, and full description) **must match** the JSON-LD `JobPosting` data.
- **Keep sample files intact unless asked to remove them:** Leave `jobs/sample-onsite-job.html` and `jobs/sample-remote-job.html` as reference templates unless the user explicitly asks to remove sample listings.
- **Preserve the configured domain:** Check `<link rel="canonical">` in `index.html` (either `https://YOUR_DOMAIN.com` or the user's live domain) and use that exact same base URL in new job pages and `sitemap.xml`.

---

## 2. Step-by-Step Workflow

### Step 1: Parse `jobs.md`
Read `jobs.md`. Jobs are separated by dashed lines (`------------------------------------------------------------------`). For each job, extract:
- **Job Title**
- **Company Name** (e.g., `Posted by <Company>`)
- **Compensation / Salary** (e.g., `$7 - $8/hr` -> `USD`, `minValue: 7`, `maxValue: 8`, `unitText: "HOUR"`)
- **Required Skills**
- **Employment Type** (`Full-time` -> `"FULL_TIME"`, `Part-time` -> `"PART_TIME"`, `Contract` -> `"CONTRACTOR"`, `Intern` -> `"INTERN"`)
- **Location** (`Remote` vs. physical address)
- **Description Sections** (`The Role`, `What You'll Do`, `What We're Looking For`, `Nice to Have`, `Compensation & Benefits Notice`, etc.)
- **Application URL** (the link at the end of the job block)

### Step 2: Choose a Slug
Create a clean, lowercase, kebab-case filename under `jobs/`, for example:
- `jobs/mts-model-training-post-training-research.html`

Check existing files in `jobs/` first:
- If the job already has a file, update it in place.
- If it is a new job, create a new file.

### Step 3: Create or Update `jobs/<slug>.html`
Use the appropriate template:
- **Remote job:** Base the structure on `jobs/sample-remote-job.html` (uses `"jobLocationType": "TELECOMMUTE"` and `"applicantLocationRequirements": { "@type": "Country", "name": "..." }`, omitting `streetAddress`).
- **On-site job:** Base the structure on `jobs/sample-onsite-job.html` (uses `"jobLocation"` with full `PostalAddress`: `streetAddress`, `addressLocality`, `addressRegion`, `postalCode`, `addressCountry`).

Checklist for every `jobs/<slug>.html`:
1. `<title>`, `<meta name="description">`, and `<link rel="canonical" href="<BASE_URL>/jobs/<slug>.html">`.
2. `<link rel="stylesheet" href="../styles.css">`.
3. `<script type="application/ld+json">` with:
   - `@context`: `"https://schema.org/"`
   - `@type`: `"JobPosting"`
   - `title`: Exact job title
   - `description`: Full HTML-formatted description (`<h3>`, `<p>`, `<ul>`, `<li>`) matching the visible `<section class="job-description">` content 100% (escape `&` as `&amp;` and any `"` as `\"` inside JSON strings)
   - `datePosted`: Today's date in `YYYY-MM-DD` (preserve existing `datePosted` when editing)
   - `validThrough`: Expiry datetime in `YYYY-MM-DDTHH:MM` (default to 2 months from `datePosted` at `23:59` if not specified)
   - `employmentType`: `"FULL_TIME"`, `"PART_TIME"`, `"CONTRACTOR"`, or `"INTERN"`
   - `hiringOrganization`: `{ "@type": "Organization", "name": "...", "sameAs": "..." }`
   - `baseSalary`: `{ "@type": "MonetaryAmount", "currency": "...", "value": { "@type": "QuantitativeValue", "minValue": ..., "maxValue": ..., "unitText": "HOUR" | "MONTH" | "YEAR" } }`
   - Location fields (`jobLocation` for on-site, or `jobLocationType` + `applicantLocationRequirements` for remote)
4. Visible body content:
   - Skip link (`<a href="#main-content" class="skip-link visually-hidden">`)
   - Back link (`<a href="../index.html" class="back-link">&larr; Back to All Jobs</a>`)
   - `<h1>` with exact job title, company link, `<dl class="job-meta-grid">` with Location, Compensation, Employment Type, Date Posted, and Valid Through
   - Direct **"Apply Now"** button (`class="btn btn-primary"`) pointing to the application URL from `jobs.md`
   - `<section class="job-description">` matching the JSON-LD `description`

### Step 4: Update `index.html`
Inside `<ul id="job-list" class="job-list">`:
1. Add (or update) the `<li class="job-card">` for each active job, placing newly added jobs at the top.
2. Ensure all `data-*` attributes are set accurately so client-side search, filters, and expiry checks work:
   - `data-title`
   - `data-company`
   - `data-location` (e.g., `"Remote"` or `"Colombo"`)
   - `data-type` (`"Full-time"`, `"Part-time"`, or `"Contract"`)
   - `data-remote` (`"true"` or `"false"`)
   - `data-valid-through` (`YYYY-MM-DDTHH:MM`)
3. If you introduce a new on-site city/location, add a corresponding `<option>` to `<select id="location-filter">`.
4. Update the initial `<p id="results-status">` text to match the total number of active cards.

### Step 5: Remove Expired or Deleted Jobs
When a job is removed from `jobs.md` or needs to be taken down:
1. Delete `jobs/<slug>.html`.
2. Remove its `<li class="job-card">` from `index.html`.
*(Deleting the HTML file ensures `.github/workflows/deploy-and-index.yml` sends a `URL_DELETED` notification to Google on push to `main`.)*

### Step 6: Regenerate `sitemap.xml` & Validate
After every update, run these two commands from the project root:

```sh
node scripts/generate-sitemap.js
```

*(If a live domain is configured instead of `https://YOUR_DOMAIN.com`, pass `SITE_URL=https://your-domain.com node scripts/generate-sitemap.js`.)*

Then validate that every `jobs/*.html` file contains parseable `JobPosting` JSON-LD with all required fields:

```sh
node -e '
const fs = require("fs");
for (const f of fs.readdirSync("jobs").filter(x => x.endsWith(".html")).sort()) {
  const html = fs.readFileSync("jobs/" + f, "utf8");
  const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (!m) throw new Error("Missing JSON-LD in " + f);
  const d = JSON.parse(m[1]);
  for (const k of ["@context","@type","title","description","datePosted","validThrough","employmentType","hiringOrganization","baseSalary"]) {
    if (!d[k]) throw new Error(`Missing ${k} in ${f}`);
  }
  console.log("VALID:", f, "->", d.title);
}
'
```
