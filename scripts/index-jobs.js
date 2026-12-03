'use strict';

const fs = require('fs');
const path = require('path');
const { google } = require('googleapis');

const CREDENTIALS_PATH = path.resolve(__dirname, '..', 'service_account.json');
const INDEXING_SCOPE = 'https://www.googleapis.com/auth/indexing';

function parseUrlList(raw) {
  if (!raw) return [];
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseArgs(argv) {
  const result = {
    updated: parseUrlList(process.env.UPDATED_URLS),
    deleted: parseUrlList(process.env.DELETED_URLS),
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--updated' && argv[i + 1]) {
      result.updated = parseUrlList(argv[i + 1]);
      i += 1;
    } else if (arg.startsWith('--updated=')) {
      result.updated = parseUrlList(arg.slice('--updated='.length));
    } else if (arg === '--deleted' && argv[i + 1]) {
      result.deleted = parseUrlList(argv[i + 1]);
      i += 1;
    } else if (arg.startsWith('--deleted=')) {
      result.deleted = parseUrlList(arg.slice('--deleted='.length));
    }
  }

  return result;
}

async function notifyUrl(indexing, url, type) {
  try {
    const response = await indexing.urlNotifications.publish({
      requestBody: {
        url,
        type,
      },
    });
    const metadata = response.data.urlNotificationMetadata || {};
    console.log(`[OK] ${type} -> ${url} (status: ${response.status})`, JSON.stringify(metadata));
    return true;
  } catch (error) {
    const message =
      error.response && error.response.data
        ? JSON.stringify(error.response.data)
        : error.message;
    console.error(`[ERROR] ${type} -> ${url}: ${message}`);
    return false;
  }
}

async function main() {
  const { updated, deleted } = parseArgs(process.argv.slice(2));
  const totalCount = updated.length + deleted.length;

  if (totalCount === 0) {
    console.log('No updated or deleted job URLs provided. Nothing to notify.');
    return;
  }

  if (!fs.existsSync(CREDENTIALS_PATH)) {
    console.error(
      `Missing Google Service Account credentials at ${CREDENTIALS_PATH}. Skipping Indexing API calls.`
    );
    process.exitCode = 1;
    return;
  }

  const auth = new google.auth.GoogleAuth({
    keyFile: CREDENTIALS_PATH,
    scopes: [INDEXING_SCOPE],
  });

  const indexing = google.indexing({
    version: 'v3',
    auth,
  });

  let hasFailure = false;

  for (const url of updated) {
    const ok = await notifyUrl(indexing, url, 'URL_UPDATED');
    if (!ok) hasFailure = true;
  }

  for (const url of deleted) {
    const ok = await notifyUrl(indexing, url, 'URL_DELETED');
    if (!ok) hasFailure = true;
  }

  if (hasFailure) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('Unexpected error in index-jobs.js:', err);
  process.exitCode = 1;
});
