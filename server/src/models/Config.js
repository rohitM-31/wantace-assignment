import mongoose from 'mongoose';

// One "option" inside a select-type question, e.g. a material choice or a
// pitch band. Only the rate fields relevant to that option's role need to be
// set (a material carries rate_per_sqft, a pitch carries multiplier, etc.) -
// this schema stays loose on purpose because Dale may add option types later.
const OptionSchema = new mongoose.Schema(
  {
    value: { type: String, required: true },
    label: { type: String, required: true },
    rate_per_sqft: { type: Number },
    multiplier: { type: Number },
    tear_off_per_sqft: { type: Number }
  },
  { _id: false }
);

const QuestionSchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    label: { type: String, required: true },
    type: { type: String, enum: ['number', 'select'], required: true },
    unit: { type: String },
    required: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
    min: { type: Number },
    max: { type: Number },
    active: { type: Boolean, default: true },
    options: { type: [OptionSchema], default: undefined }
  },
  { _id: false }
);

const ConfigSchema = new mongoose.Schema(
  {
    // Incremented every time an owner saves changes. Stamped onto every lead
    // so we always know which question set/rates produced a given estimate.
    config_version: { type: Number, required: true, default: 1 },
    business: {
      name: { type: String, required: true },
      region: { type: String },
      currency: { type: String, default: 'USD' }
    },
    questions: { type: [QuestionSchema], default: [] },
    modifiers: {
      waste_factor: { type: Number, default: 0.1 },
      permit_flat_fee: { type: Number, default: 350 },
      // Stored as a whole-number percent (12 = 12%), matching the seed data
      // shape. The calculator divides by 100 when applying it.
      range_spread_pct: { type: Number, default: 12 }
    }
  },
  { timestamps: true }
);

export const Config = mongoose.model('Config', ConfigSchema);
