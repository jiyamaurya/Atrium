import mongoose from 'mongoose';

const BatchSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true }, // auto: "2024-CS-A"
    enrollmentYear: { type: String, required: true }, // e.g., "2024"
    branch: { type: String, required: true },         // branch code e.g., "CS"
    branchName: { type: String, default: '' },        // full name e.g., "Computer Science"
    section: { type: String, required: true },        // "A", "B", etc.
    subject: { type: String, default: '' },           // primary subject (optional)
    adminIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    studentIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true },
);

export default mongoose.model('Batch', BatchSchema);