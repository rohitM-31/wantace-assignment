import { Config } from '../models/Config.js';
import { Lead } from '../models/Lead.js';
import { getActiveConfig } from '../services/configService.js';

export async function getAdminConfig(req, res, next) {
  try {
    const config = await getActiveConfig();
    res.json(config);
  } catch (err) {
    next(err);
  }
}

function toNumberOrUndefined(value) {
  if (value === undefined || value === null || value === '') return undefined;
  const n = Number(value);
  return Number.isNaN(n) ? undefined : n;
}

// Defensive normalization on the way in, same idea as the seed script: a
// non-technical admin UI built with plain <input> elements can still hand
// us numeric strings, and we'd rather coerce them here than let a string
// silently corrupt a future calculation.
function normalizeQuestions(questions) {
  if (!Array.isArray(questions)) return [];
  return questions.map((q, index) => ({
    key: q.key,
    label: q.label,
    type: q.type,
    unit: q.unit,
    required: Boolean(q.required),
    order: q.order ?? index,
    min: toNumberOrUndefined(q.min),
    max: toNumberOrUndefined(q.max),
    active: Boolean(q.active),
    options: q.options?.map((opt) => ({
      value: String(opt.value),
      label: opt.label,
      rate_per_sqft: toNumberOrUndefined(opt.rate_per_sqft),
      multiplier: toNumberOrUndefined(opt.multiplier),
      tear_off_per_sqft: toNumberOrUndefined(opt.tear_off_per_sqft)
    }))
  }));
}

export async function putAdminConfig(req, res, next) {
  try {
    const { business, questions, modifiers } = req.body || {};

    if (!business?.name) {
      return res.status(400).json({ error: 'business.name is required' });
    }
    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ error: 'At least one question is required' });
    }
    for (const q of questions) {
      if (!q.key || !q.label || !['number', 'select'].includes(q.type)) {
        return res.status(400).json({ error: `Question "${q.key || '(missing key)'}" is missing a key/label/type` });
      }
    }

    const current = await Config.findOne().sort({ updatedAt: -1 });
    if (!current) {
      return res.status(404).json({ error: 'No config exists yet - run the seed script first' });
    }

    current.business = {
      name: business.name,
      region: business.region,
      currency: business.currency || 'USD'
    };
    current.questions = normalizeQuestions(questions);
    current.modifiers = {
      waste_factor: toNumberOrUndefined(modifiers?.waste_factor) ?? current.modifiers.waste_factor,
      permit_flat_fee: toNumberOrUndefined(modifiers?.permit_flat_fee) ?? current.modifiers.permit_flat_fee,
      range_spread_pct: toNumberOrUndefined(modifiers?.range_spread_pct) ?? current.modifiers.range_spread_pct
    };
    // This is the whole reason the public estimator never restarts to pick
    // up new prices: it's the same document, just bumped and re-read fresh
    // on the very next /api/config or /api/estimate call.
    current.config_version += 1;

    await current.save();
    res.json(current);
  } catch (err) {
    next(err);
  }
}

export async function getAdminLeads(req, res, next) {
  try {
    const leads = await Lead.find().sort({ captured_at: -1 }).lean();
    res.json(leads);
  } catch (err) {
    next(err);
  }
}
