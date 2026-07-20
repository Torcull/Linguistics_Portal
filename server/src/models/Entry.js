import mongoose from 'mongoose';

const entrySchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    // Free text, not a fixed enum — real holdings span linguistics, anthropology,
    // archaeology, ethnobotany, correspondence, personal/biographical material, and
    // more; the category list is still emerging as more Nachlässe are surveyed.
    discipline: { type: String, default: 'linguistics' },
    language: { type: mongoose.Schema.Types.ObjectId, ref: 'Language', default: null },
    // Named `collectionRef`, not `collection` — Mongoose reserves `collection` as a
    // Document property (the raw MongoDB collection handle) and warns against reuse.
    collectionRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Collection', required: true },
    visibility: { type: String, enum: ['public', 'restricted', 'hidden'], default: 'public' },
    restrictionReason: { type: String },
    titleTranslations: { type: Map, of: String, default: {} },
    notes: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model('Entry', entrySchema);
