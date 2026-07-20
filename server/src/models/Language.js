import mongoose from 'mongoose';

const languageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    // Historical/exonym names in active use by cataloguers (e.g. "Yunca" = Mochica,
    // "Cangiti" = Ipurina/Apurinã) — searches and CSV import match against these too.
    alternateNames: { type: [String], default: [] },
    isoCode: { type: String },
    family: { type: String },
    region: { type: String },
    // Free text, not Number — real speaker counts are approximate/ranged
    // ("2400 ~ 5000", "2 (maybe)"), which a numeric field would corrupt.
    l1Speakers: { type: String },
    status: { type: String },
    lastNativeSpeaker: { type: String },
    revitalizationEfforts: { type: String },
    // Tracks whether all known material for this language has been located yet —
    // distinct from per-item completeness, mirrors the client's own "Priority" sheet.
    surveyStatus: { type: String, enum: ['not_started', 'partial', 'complete'], default: 'not_started' },
    latitude: { type: Number },
    longitude: { type: Number },
    notes: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model('Language', languageSchema);
