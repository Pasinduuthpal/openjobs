'use strict';

const fs = require('fs');
const path = require('path');

const DEFAULT_SITE_URL = 'https://openroles-remote.web.app';
const siteUrl = (process.env.SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, '');

const rootDir = path.resolve(__dirname, '..');
const jobsDir = path.join(rootDir, 'jobs');
const indexPath = path.join(rootDir, 'index.html');
const sitemapPath = path.join(rootDir, 'sitemap.xml');

function escapeXml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatLastMod(filePath) {
  const stats = fs.statSync(filePath);
  return stats.mtime.toISOString();
}

function buildUrlEntry(loc, lastmod, changefreq, priority) {
  return [
    '  <url>',
    `    <loc>${escapeXml(loc)}</loc>`,
    `    <lastmod>${escapeXml(lastmod)}</lastmod>`,
    `    <changefreq>${changefreq}</changefreq>`,
    `    <priority>${priority}</priority>`,
    '  </url>',
  ].join('\n');
}

function generateSitemap() {
  const entries = [];

  if (fs.existsSync(indexPath)) {
    entries.push(
      buildUrlEntry(`${siteUrl}/index.html`, formatLastMod(indexPath), 'daily', '1.0')
    );
  }

  if (fs.existsSync(jobsDir)) {
    const jobFiles = fs
      .readdirSync(jobsDir, { withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
      .map((entry) => entry.name)
      .sort();

    for (const filename of jobFiles) {
      const filePath = path.join(jobsDir, filename);
      const loc = `${siteUrl}/jobs/${encodeURIComponent(filename)}`;
      entries.push(
        buildUrlEntry(loc, formatLastMod(filePath), 'weekly', '0.8')
      );
    }
  }

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n');

  fs.writeFileSync(sitemapPath, xml, 'utf8');
  console.log(`Generated sitemap.xml with ${entries.length} URL(s).`);
}

generateSitemap();
