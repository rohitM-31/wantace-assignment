

export class EstimateValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = 'EstimateValidationError';
    this.field = field;
  }
}

function findQuestion(questions, key) {
  return questions.find((q) => q.key === key);
}

function findOption(question, value) {
  if (!question?.options) return null;
  return question.options.find((opt) => opt.value === String(value)) || null;
}

/**
 * Validates raw answers against the active config's ACTIVE questions only.
 * Throws EstimateValidationError with a human-readable message on the first
 * problem found. Returns nothing on success.
 */
export function validateAnswers(config, answers) {
  if (!answers || typeof answers !== 'object') {
    throw new EstimateValidationError('answers payload is required');
  }

  const activeQuestions = (config.questions || []).filter((q) => q.active);

  for (const question of activeQuestions) {
    const raw = answers[question.key];
    const missing = raw === undefined || raw === null || raw === '';

    if (missing) {
      if (question.required) {
        throw new EstimateValidationError(`"${question.label}" is required`, question.key);
      }
      continue;
    }

    if (question.type === 'number') {
      const num = Number(raw);
      if (Number.isNaN(num)) {
        throw new EstimateValidationError(`"${question.label}" must be a number`, question.key);
      }
      if (question.min !== undefined && num < question.min) {
        throw new EstimateValidationError(
          `"${question.label}" must be at least ${question.min}${question.unit ? ' ' + question.unit : ''}`,
          question.key
        );
      }
      if (question.max !== undefined && num > question.max) {
        throw new EstimateValidationError(
          `"${question.label}" must be at most ${question.max}${question.unit ? ' ' + question.unit : ''}`,
          question.key
        );
      }
    }

    if (question.type === 'select') {
      const option = findOption(question, raw);
      if (!option) {
        throw new EstimateValidationError(`"${question.label}" has an invalid selection`, question.key);
      }
    }
  }
}

/**
 * Computes estimate_low / estimate_high from a validated answers payload.
 * Callers should run validateAnswers() first; this function is defensive
 * (falls back to neutral values) but does not itself validate ranges.
 */
export function calculateEstimate(config, answers) {
  const { questions, modifiers } = config;

  const roofArea = Number(answers.roof_area || 0);

  const materialQ = findQuestion(questions, 'material');
  const pitchQ = findQuestion(questions, 'pitch');
  const layersQ = findQuestion(questions, 'layers');
  const storiesQ = findQuestion(questions, 'stories');

  // If a question was toggled off by the owner, its contribution falls back
  // to a neutral value: multipliers default to 1 (no effect) and per-sqft
  // rates default to 0 (no charge for something we're no longer asking
  // about). This keeps the formula from throwing when Dale turns a question
  // off, rather than silently producing nonsense.
  const materialOpt = materialQ?.active ? findOption(materialQ, answers.material) : null;
  const pitchOpt = pitchQ?.active ? findOption(pitchQ, answers.pitch) : null;
  const layersOpt = layersQ?.active ? findOption(layersQ, answers.layers) : null;
  const storiesOpt = storiesQ?.active ? findOption(storiesQ, answers.stories) : null;

  const ratePerSqft = Number(materialOpt?.rate_per_sqft ?? 0);
  const pitchMultiplier = Number(pitchOpt?.multiplier ?? 1);
  const tearOffPerSqft = Number(layersOpt?.tear_off_per_sqft ?? 0);
  const storiesMultiplier = Number(storiesOpt?.multiplier ?? 1);

  const wasteFactor = Number(modifiers?.waste_factor ?? 0.1);
  const permitFlatFee = Number(modifiers?.permit_flat_fee ?? 350);
  const spread = Number(modifiers?.range_spread_pct ?? 12) / 100;

  const baseMaterialCost = roofArea * ratePerSqft * (1 + wasteFactor);
  const tearOffCost = roofArea * tearOffPerSqft;
  const adjustedSubtotal = (baseMaterialCost + tearOffCost) * pitchMultiplier * storiesMultiplier;
  const midEstimate = adjustedSubtotal + permitFlatFee;

  const estimateLow = Math.max(0, Math.round(midEstimate * (1 - spread)));
  const estimateHigh = Math.max(0, Math.round(midEstimate * (1 + spread)));

  return {
    estimate_low: estimateLow,
    estimate_high: estimateHigh,
    breakdown: {
      roof_area: roofArea,
      rate_per_sqft: ratePerSqft,
      pitch_multiplier: pitchMultiplier,
      tear_off_per_sqft: tearOffPerSqft,
      stories_multiplier: storiesMultiplier,
      waste_factor: wasteFactor,
      permit_flat_fee: permitFlatFee,
      spread,
      mid_estimate: Math.round(midEstimate)
    }
  };
}
