import mongoose from 'mongoose';

const intellectualItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    // Free text, not a fixed enum — real holdings include photographs, archaeological
    // sketches, ceramics catalogs, and bibliography notes well beyond a dictionary/
    // wordlist/grammar/field-notes/correspondence list.
    type: { type: String, default: 'other' },
    dateRange: { type: String },
    entry: { type: mongoose.Schema.Types.ObjectId, ref: 'Entry', required: true },
    language: { type: mongoose.Schema.Types.ObjectId, ref: 'Language', default: null },
    discipline: { type: String },
    isOriginalWork: { type: Boolean, default: true },
    hostedHere: { type: Boolean, default: false },
    externalLink: { type: String },
    mixedContentNote: { type: String },
    completeness: { type: String, enum: ['complete', 'partial', 'stub'], default: 'stub' },
    // Digitization triage — mirrors the client's own "Scan urgent?" spreadsheet column.
    scanPriority: { type: String, enum: ['necessary', 'unnecessary', 'uncertain'], default: 'uncertain' },
    visibility: { type: String, enum: ['public', 'restricted', 'hidden'], default: 'public' },
    restrictionReason: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model('IntellectualItem', intellectualItemSchema);
