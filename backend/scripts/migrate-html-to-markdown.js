/**
 * One-time migration: converts existing rich-text fields stored as Quill-generated
 * HTML into Markdown, now that the frontend editors write Markdown instead of HTML.
 *
 * Usage:
 *   node scripts/migrate-html-to-markdown.js --dry-run   (preview only, no writes)
 *   node scripts/migrate-html-to-markdown.js             (apply changes)
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const TurndownService = require('turndown');
const { gfm } = require('turndown-plugin-gfm');

const sequelize = require('../config/database');
const Documentation = require('../models/Documentation');
const GroupDocumentation = require('../models/GroupDocumentation');
const KnowledgeBase = require('../models/KnowledgeBase');
const BugHistory = require('../models/BugHistory');
const Deployment = require('../models/Deployment');
const Backlog = require('../models/Backlog');

const turndown = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced' });
turndown.use(gfm);

const TARGETS = [
  { model: Documentation, fields: ['content'] },
  { model: GroupDocumentation, fields: ['content'] },
  { model: KnowledgeBase, fields: ['content'] },
  { model: BugHistory, fields: ['description', 'causesAndTroubleshoot'] },
  { model: Deployment, fields: ['instructions', 'testingInstructions'] },
  { model: Backlog, fields: ['content'] },
];

// Strong signals that content is already Markdown (fenced code, ATX headings, bold/italic,
// list markers, links). Quill never emits these literally — it emits real <pre>/<h1>/<strong>
// tags instead — so any one of these rules out HTML, regardless of stray `<`/`>` characters
// elsewhere in the text (e.g. mermaid's `<<stereotype>>` annotations and `..>` arrows).
const MARKDOWN_SIGNAL_RE = /```|^#{1,6}\s|\*\*[^*]+\*\*|^[-*+]\s|^\d+\.\s|\[[^\]]*\]\([^)]*\)/m;

// A single, bounded, whitelisted HTML tag — no nested `<`, so it can't span across
// unrelated later `>` characters in the rest of the document.
const HTML_TAG_RE = /<\/?(p|div|span|h[1-6]|ul|ol|li|strong|em|b|i|u|s|br|a|img|blockquote|pre|code|table|thead|tbody|tr|td|th)\b[^<>]*>/i;

function looksLikeHtml(value) {
  if (typeof value !== 'string' || !value.trim()) return false;
  if (MARKDOWN_SIGNAL_RE.test(value)) return false;
  return HTML_TAG_RE.test(value);
}

async function run() {
  const dryRun = process.argv.includes('--dry-run');
  await sequelize.authenticate();
  console.log(`Connected to database. Mode: ${dryRun ? 'DRY RUN (no writes)' : 'LIVE (will write changes)'}\n`);

  const backup = [];
  let recordsChanged = 0;
  let recordsSkipped = 0;

  for (const { model, fields } of TARGETS) {
    const rows = await model.findAll();
    for (const row of rows) {
      const updates = {};
      for (const field of fields) {
        const original = row[field];
        if (!looksLikeHtml(original)) continue;
        const markdown = turndown.turndown(original).trim();
        updates[field] = markdown;
        backup.push({ model: model.name, id: row.id, field, original });
      }
      if (Object.keys(updates).length === 0) {
        recordsSkipped += 1;
        continue;
      }
      recordsChanged += 1;
      console.log(`[${model.name} ${row.id}] converting: ${Object.keys(updates).join(', ')}`);
      if (!dryRun) {
        await row.update(updates);
      }
    }
  }

  if (backup.length > 0) {
    const backupDir = path.join(__dirname, 'backups');
    fs.mkdirSync(backupDir, { recursive: true });
    const backupFile = path.join(backupDir, `html-to-markdown-${Date.now()}.json`);
    fs.writeFileSync(backupFile, JSON.stringify(backup, null, 2));
    console.log(`\nBackup of original HTML content saved to: ${backupFile}`);
  }

  console.log(`\nDone. Records converted: ${recordsChanged}. Records skipped (no HTML detected): ${recordsSkipped}.`);
  if (dryRun) console.log('This was a DRY RUN — no changes were written. Re-run without --dry-run to apply.');

  await sequelize.close();
}

run().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
