import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    studentId: { type: String, required: true, trim: true },
    role: { type: String, enum: ['student', 'admin'], default: 'student' },
    branch: { type: String, default: '' },
    year: { type: String, default: '' },
    phone: { type: String, default: '' },
    avatar: { type: String, default: '' },
    batches: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Batch' }], // batches this user belongs to
  },
  { timestamps: true },
);

UserSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

export default mongoose.model('User', UserSchema);