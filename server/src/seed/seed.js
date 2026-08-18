
import 'dotenv/config';
import { connectDB } from '../config/db.js';
import { Config } from '../models/Config.js';
import { Lead } from '../models/Lead.js';
import { seedConfig, seedLeads } from './seedData.js';

function toNumberOrUndefined(value) {
  if (value === undefined || value === null || value === '') return undefined;
  const n = Number(value);
  return Number.isNaN(n) ? undefined : n;
}

function normalizeQuestions(questions) {
  return questions.map((q, index) => ({
    ...q,
    order: index,
    options: q.options?.map((opt) => ({
      ...opt,
      rate_per_sqft: toNumberOrUndefined(opt.rate_per_sqft),
      multiplier: toNumberOrUndefined(opt.multiplier),
      tear_off_per_sqft: toNumberOrUndefined(opt.tear_off_per_sqft)
    }))
  }));
}

async function run() {
  await connectDB(process.env.DATABASE_URL);

  const normalized = {
    ...seedConfig,
    questions: normalizeQuestions(seedConfig.questions)
  };

  await Config.deleteMany({});
  const config = await Config.create(normalized);
  console.log(`[seed] active config created (version ${config.config_version})`);

  for (const lead of seedLeads) {
    const { id, ...rest } = lead;
    await Lead.findOneAndUpdate(
      { name: rest.name, email: rest.email, captured_at: rest.captured_at },
      rest,
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }
  console.log(`[seed] ${seedLeads.length} historical leads upserted`);

  process.exit(0);
}

run().catch((err) => {
  console.error('[seed] failed:', err);
  process.exit(1);
});
