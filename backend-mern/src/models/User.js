import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    id: { type: Number, unique: true, index: true },
    username: { type: String, required: true, unique: true, index: true },
    hashed_password: { type: String, required: true },
    role: { type: String, required: true },
    citizen_reference: { type: String, default: null, index: true },
    officer_reference: { type: String, default: null, index: true },
    jurisdiction_code: { type: String, default: null, index: true },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
