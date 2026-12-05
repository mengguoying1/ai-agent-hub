#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const https = require('https');

const ROOT = path.join(__dirname, '..');
const HOST = 'www.waiagent.win';
const KEY = 'e8f4a2c91b7d4e6f9a3c5b2d8e1f0a7c';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1].trim());

console.log(`Submitting ${urls.length} URLs to IndexNow (Bing, DuckDuckGo, Yandex, ChatGPT Search)...`);

const payload = JSON.stringify({
  host: HOST,
  key: KEY,
  keyLocation: KEY_LOCATION,
  urlList: urls
});

const req = https.request({
  hostname: 'api.indexnow.org',
  path: '/indexnow',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(payload)
  }
}, res => {
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', () => {
    console.log(`IndexNow HTTP ${res.statusCode}:`, body || '(accepted)');
    if (res.statusCode === 200 || res.statusCode === 202) {
      console.log('Success! Bing / DuckDuckGo / Yandex / ChatGPT Search notified.');
    } else {
      console.error('IndexNow returned non-2xx status. Verify key file is live on GitHub Pages first.');
    }
  });
});

req.on('error', err => {
  console.error('IndexNow request failed:', err.message);
  process.exit(1);
});

req.write(payload);
req.end();
