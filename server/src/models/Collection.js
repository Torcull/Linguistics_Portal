import mongoose from 'mongoose';

const collectionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String },
    estate: { type: mongoose.Schema.Types.ObjectId, ref: 'Estate', required: true },
    archive: { type: mongoose.Schema.Types.ObjectId, ref: 'Archive', required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Collection', collectionSchema);
