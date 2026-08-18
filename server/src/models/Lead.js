import mongoose from 'mongoose';

// `answers` is stored as a loose object rather than a strict schema because
// the question set changes over time (Dale can add/remove/rename questions
// from the owner panel). A lead's answers are a snapshot tied to whatever
// config_version was active when it was submitted - see DECISIONS.md for
// how this handles legacy leads whose shape doesn't match today's config.
const LeadSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    answers: { type: mongoose.Schema.Types.Mixed, required: true, default: {} },
    estimate_low: { type: Number, required: true },
    estimate_high: { type: Number, required: true },
    config_version: { type: Number, required: true },
    captured_at: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

LeadSchema.index({ captured_at: -1 });

export const Lead = mongoose.model('Lead', LeadSchema);
