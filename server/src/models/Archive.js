import mongoose from 'mongoose';

const archiveSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    country: { type: String },
    website: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model('Archive', archiveSchema);
