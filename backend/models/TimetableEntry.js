import mongoose from 'mongoose';

const TimetableSchema = new mongoose.Schema(
  {
    day: { type: String, enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], required: true },
    time: { type: String, required: true },
    subject: { type: String, required: true },
    room: { type: String, default: '' },
    teacher: { type: String, default: '' },
  },
  { timestamps: true },
);

export default mongoose.model('TimetableEntry', TimetableSchema);