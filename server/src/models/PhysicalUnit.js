import mongoose from 'mongoose';

// Nests indefinitely (box within box within envelope) via self-referencing `parent`.
const physicalUnitSchema = new mongoose.Schema(
  {
    referenceNumber: { type: String },
    description: { type: String },
    parent: { type: mongoose.Schema.Types.ObjectId, ref: 'PhysicalUnit', default: null },
    // Named `collectionRef`, not `collection` — Mongoose reserves `collection` as a
    // Document property (the raw MongoDB collection handle) and warns against reuse.
    collectionRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Collection', required: true },
    archive: { type: mongoose.Schema.Types.ObjectId, ref: 'Archive', required: true },
    // Phase 1 simplification of the full LOCATION_LOG history table (Phase 2).
    currentLocation: { type: String },
    notes: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model('PhysicalUnit', physicalUnitSchema);
