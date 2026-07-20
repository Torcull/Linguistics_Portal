import mongoose from 'mongoose';

// Four separate nullable FKs (not a polymorphic pattern) to preserve referential
// integrity, per the brief. Exactly one of entry/item/physicalUnit/scan should be set
// — enforced in the controller, not the schema.
const commentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    entry: { type: mongoose.Schema.Types.ObjectId, ref: 'Entry', default: null },
    item: { type: mongoose.Schema.Types.ObjectId, ref: 'IntellectualItem', default: null },
    physicalUnit: { type: mongoose.Schema.Types.ObjectId, ref: 'PhysicalUnit', default: null },
    scan: { type: mongoose.Schema.Types.ObjectId, ref: 'Scan', default: null },
    identityTag: {
      type: String,
      enum: ['native speaker', 'researcher', 'hobbyist', 'community member', null],
      default: null,
    },
    content: { type: String, required: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export default mongoose.model('Comment', commentSchema);
