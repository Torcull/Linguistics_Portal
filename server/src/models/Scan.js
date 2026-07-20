import mongoose from 'mongoose';

const scanSchema = new mongoose.Schema(
  {
    item: { type: mongoose.Schema.Types.ObjectId, ref: 'IntellectualItem', required: true },
    filePath: { type: String, required: true },
    isRepresentative: { type: Boolean, default: false },
    mixedContentNote: { type: String },
    visibility: { type: String, enum: ['public', 'restricted', 'hidden'], default: 'public' },
  },
  { timestamps: true }
);

export default mongoose.model('Scan', scanSchema);
