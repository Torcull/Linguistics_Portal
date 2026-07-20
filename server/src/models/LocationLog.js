import mongoose from 'mongoose';

// Full movement history for a physical unit (box merged/split/moved over time).
// Brought into Phase 1 because the client already has dated observations of this
// exact kind ("present Dec 2025, absent Jul 2026") that a single currentLocation
// string on PhysicalUnit would just overwrite and lose.
const locationLogSchema = new mongoose.Schema(
  {
    physicalUnit: { type: mongoose.Schema.Types.ObjectId, ref: 'PhysicalUnit', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    action: { type: String, required: true },
    // When the movement/observation happened, as distinct from when it was entered
    // into the system — lets old field notes be backfilled with their real dates.
    observedAt: { type: Date, default: Date.now },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

locationLogSchema.index({ physicalUnit: 1, observedAt: 1 });

export default mongoose.model('LocationLog', locationLogSchema);
