import mongoose from 'mongoose';

const AttendanceSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subject: { type: String, required: true, index: true },
    date: { type: Date, required: true },
    status: { type: String, enum: ['present', 'absent'], default: 'present' },
  },
  { timestamps: true },
);

AttendanceSchema.index({ userId: 1, subject: 1, date: 1 });

export default mongoose.model('Attendance', AttendanceSchema);