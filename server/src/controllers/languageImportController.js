import { parse } from 'csv-parse/sync';
import Language from '../models/Language.js';

// Maps the client's existing spreadsheet columns (brief Section 9) onto Language
// fields. Unrecognized columns (Material found, IAI catalogue/description, Original
// work, Published, Scan, Comments, etc.) are entry/item-level, not language-level —
// they're ignored here rather than guessed at.
const COLUMN_MAP = {
  language: 'name',
  iso: 'isoCode',
  isocode: 'isoCode',
  family: 'family',
  country: 'region',
  region: 'region',
  numberofl1speakersca: 'l1Speakers',
  numberofl1speakers: 'l1Speakers',
  l1speakers: 'l1Speakers',
  status: 'status',
  lastnativespeaker: 'lastNativeSpeaker',
  lastnativespeakerpriortorevival: 'lastNativeSpeaker',
  revitalizationefforts: 'revitalizationEfforts',
  revitalisationefforts: 'revitalizationEfforts',
  alternatenames: 'alternateNames',
  alsoknownas: 'alternateNames',
  aka: 'alternateNames',
  notes: 'notes',
  comments: 'notes',
};

function normalizeHeader(h) {
  return h.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export async function importCsv(req, res) {
  const { csv } = req.body;
  if (!csv) return res.status(400).json({ error: 'csv text is required' });

  let records;
  try {
    records = parse(csv, { columns: true, skip_empty_lines: true, trim: true });
  } catch (err) {
    return res.status(400).json({ error: `Could not parse CSV: ${err.message}` });
  }

  let created = 0;
  let updated = 0;
  const errors = [];

  for (const [i, row] of records.entries()) {
    const doc = {};
    for (const [key, value] of Object.entries(row)) {
      const field = COLUMN_MAP[normalizeHeader(key)];
      if (!field || value === '' || value == null) continue;
      if (field === 'alternateNames') {
        doc.alternateNames = String(value)
          .split(/[;/]/)
          .map((s) => s.trim())
          .filter(Boolean);
      } else if (field === 'l1Speakers') {
        // Kept as-is, not parsed to a number — real counts are approximate/ranged
        // ("2400 ~ 5000", "2 (maybe)") and a numeric coercion would corrupt them.
        doc.l1Speakers = String(value).trim();
      } else {
        doc[field] = value;
      }
    }
    if (!doc.name) {
      errors.push({ row: i + 2, error: 'Missing Language name (expected a "Language" column)' });
      continue;
    }
    try {
      // Matches on the primary name OR a known alternate name, so a row filed under
      // an old exonym (e.g. "Yunca") updates the existing "Mochica" record instead
      // of creating a duplicate.
      const existing = await Language.findOne({
        $or: [{ name: doc.name }, { alternateNames: doc.name }],
      });
      if (existing) {
        const setDoc = { ...doc };
        // Merge alternate names rather than overwrite, so a later import with fewer
        // aliases listed doesn't shrink the existing set.
        const altNames = new Set([...(existing.alternateNames || []), ...(doc.alternateNames || [])]);
        if (existing.name !== doc.name) {
          // Matched via an alternate name (e.g. row says "Qhichwa" but the canonical
          // record is "Southern Quechua") — don't clobber the canonical name, just
          // fold the row's label into the alias list instead.
          delete setDoc.name;
          altNames.add(doc.name);
        }
        altNames.delete(existing.name);
        setDoc.alternateNames = [...altNames];
        await Language.findByIdAndUpdate(existing._id, { $set: setDoc });
        updated++;
      } else {
        await Language.create(doc);
        created++;
      }
    } catch (err) {
      errors.push({ row: i + 2, error: err.message });
    }
  }

  res.json({ total: records.length, created, updated, errors });
}
