import mongoose from 'mongoose';

const NoteSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    content: { type: String, default: '' },
    subject: { type: String, default: '' },
    isPinned: { type: Boolean, default: false },
    attachments: [{ url: String, filename: String }],
  },
  { timestamps: true },
);

export default mongoose.model('Note', NoteSchema);