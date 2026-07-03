import mongoose from 'mongoose';

const NoticeSchema = new mongoose.Schema(
  {
    adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    adminName: { type: String, default: 'Admin' },
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    category: { type: String, enum: ['Exam', 'Event', 'General'], default: 'General' },
    fileUrl: { type: String, default: '' },
  },
  { timestamps: true },
);

export default mongoose.model('Notice', NoticeSchema);