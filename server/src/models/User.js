import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['registered', 'verified', 'admin'], default: 'registered' },
    verifiedAs: { type: String, enum: ['native speaker', 'researcher', 'org', 'hobbyist', null], default: null },
    verified: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: 'dateJoined', updatedAt: true } }
);

export default mongoose.model('User', userSchema);
