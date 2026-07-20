import mongoose from 'mongoose';

const estateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    archive: { type: mongoose.Schema.Types.ObjectId, ref: 'Archive', required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Estate', estateSchema);
