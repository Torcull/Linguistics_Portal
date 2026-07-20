import mongoose from 'mongoose';

// Explicit join collection (not an embedded array) because the pair itself
// carries data (`notes`) — one item can span multiple units and vice versa.
const itemPhysicalUnitSchema = new mongoose.Schema(
  {
    item: { type: mongoose.Schema.Types.ObjectId, ref: 'IntellectualItem', required: true },
    physicalUnit: { type: mongoose.Schema.Types.ObjectId, ref: 'PhysicalUnit', required: true },
    notes: { type: String },
  },
  { timestamps: true }
);

itemPhysicalUnitSchema.index({ item: 1, physicalUnit: 1 }, { unique: true });

export default mongoose.model('ItemPhysicalUnit', itemPhysicalUnitSchema);
