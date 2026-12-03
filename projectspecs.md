#### Project Specification: Static Job Board for Google for Jobs

#### 1. Objective

Build a fast, zero-dependency, static HTML/CSS/JS website designed purely to list hardcoded job openings and get them indexed by **Google for Jobs** (JobPosting structured data). 

**Strict Constraints:** 

* Do **NOT** add user authentication, login walls, applicant portals, backend databases, or CMS frameworks.
* Every job opening **MUST** have its own dedicated static HTML URL (jobs/<slug>.html) containing valid application/ld+json JobPosting schema.
* Visible HTML content on each job page must **100% match** the data inside its JSON-LD schema (strict Google policy requirement).

#### 2. Directory & File Structure

Create the following exact folder structure: 

text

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

Use code with caution.

Copy code text to clipboard.

#### 3. Page Requirements

#### A. Homepage (index.html)

* Clean, modern header with site title and brief tagline.
* Simple client-side JavaScript search bar & filter pills (filter by **Location** or **Employment Type**: Full-time, Part-time, Contract, Remote).
* Hardcoded list/cards of active jobs linking directly to jobs/<slug>.html.
* Each card displays: **Job Title**, **Company Name**, **Location (or Remote badge)**, **Salary Range**, **Employment Type**, and **Date Posted**.
* Expired jobs (past validThrough) should be clearly marked or hidden via lightweight client-side date check, though deleted HTML files remain the primary removal method.

#### B. Individual Job Pages (jobs/<slug>.html)

Every job page must include: 

1. **SEO & Meta Tags:** <title>, <meta name="description">, and canonical <link rel="canonical" href="https://YOUR_DOMAIN.com/jobs/<slug>.html">.
2. **Valid JobPosting JSON-LD Schema in <head>:** 

  * @context: "https://schema.org/"
  * @type: "JobPosting"
  * title: Exact job title
  * description: Full HTML-formatted job description (<p>, <ul>, <li>)
  * datePosted: ISO 8601 date (YYYY-MM-DD)
  * validThrough: ISO 8601 datetime (YYYY-MM-DDTHH:MM)
  * employmentType: "FULL_TIME", "PART_TIME", "CONTRACTOR", or "INTERN"
  * hiringOrganization: { "@type": "Organization", "name": "...", "sameAs": "..." }
  * baseSalary: { "@type": "MonetaryAmount", "currency": "LKR" (or USD), "value": { "@type": "QuantitativeValue", "minValue": ..., "maxValue": ..., "unitText": "MONTH" } }
  * **For On-Site Jobs:** Include jobLocation with complete PostalAddress (streetAddress, addressLocality, addressRegion, postalCode, addressCountry).
  * **For Remote Jobs:** Omit streetAddress or use "jobLocationType": "TELECOMMUTE" and "applicantLocationRequirements": { "@type": "Country", "name": "Sri Lanka" } (or target country).
3. **Visible Body Content:** 

  * Back link to ../index.html ("← Back to All Jobs").
  * Clear display of Title, Company, Location, Salary, Employment Type, Date Posted, and Valid Through date.
  * Full Job Description, Responsibilities, and Requirements matching the JSON-LD description.
  * Direct **"Apply Now"** CTA button (linking to an external application URL or mailto: address).

#### 4. Automation Scripts

#### A. Sitemap Generator (scripts/generate-sitemap.js)

* Write a Node.js script (using built-in fs and path modules—no extra packages needed).
* Reads SITE_URL from environment variable or fallback constant (https://YOUR_DOMAIN.com).
* Scans the /jobs/ directory for all .html files.
* Outputs a valid sitemap.xml in the root directory containing index.html and every jobs/<filename>.html with <lastmod> set to each file's modified date.

#### B. Google Indexing API Script (scripts/index-jobs.js)

* Uses googleapis npm package.
* Reads Google Service Account JSON credentials from ./service_account.json (which must be listed in .gitignore).
* Accepts CLI arguments or environment variables for changed files: 

  * --updated <comma-separated-urls> -> Sends URL_UPDATED notification.
  * --deleted <comma-separated-urls> -> Sends URL_DELETED notification.
* Logs success/error responses clearly for each URL.

#### C. GitHub Actions Workflow (.github/workflows/deploy-and-index.yml)

* Triggers on push to main when files inside jobs/** or index.html change.
* Steps: 

  1. Checkout repo with fetch-depth: 2.
  2. Setup Node.js 20 and run npm install.
  3. Run node scripts/generate-sitemap.js and auto-commit sitemap.xml if changed.
  4. Use git diff --name-status HEAD~1 HEAD -- jobs/ to detect: 

    * Added (A) or Modified (M) files -> map to full live URLs -> pass to node scripts/index-jobs.js --updated.
    * Deleted (D) files -> map to full live URLs -> pass to node scripts/index-jobs.js --deleted.
  5. Writes ${{ secrets.GOOGLE_INDEXING_KEY }} to service_account.json only during the workflow run (if secret exists).

#### 5. Additional Files & Documentation

* **robots.txt**: Allow all user-agents and declare Sitemap: https://YOUR_DOMAIN.com/sitemap.xml.
* **.gitignore**: Ignore node_modules/, service_account.json, and .DS_Store.
* **README.md**: Provide clear, step-by-step instructions on: 

  1. Replacing https://YOUR_DOMAIN.com placeholder across files.
  2. How to duplicate a sample job HTML file to add a new job in under 2 minutes.
  3. How to delete an expired job file so GitHub Actions automatically sends URL_DELETED.
  4. How to validate pages using Google's Rich Results Test.

#### 6. Execution Instructions for Agent

1. Generate the complete file structure and all code files cleanly without placeholders or TODOs inside logic.
2. Ensure HTML and JSON-LD in both sample job files pass Google Rich Results schema validation rules with zero errors or warnings.
3. Keep the CSS clean, lightweight, accessible, and responsive with zero external CSS frameworks required.