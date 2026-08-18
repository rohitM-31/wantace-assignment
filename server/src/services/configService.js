import { Config } from '../models/Config.js';
export async function getActiveConfig() {
  const config = await Config.findOne().sort({ updatedAt: -1 }).lean();
  if (!config) {
    throw new Error('No config found. Have you run `npm run seed`?');
  }
  return config;
}
export function toPublicQuestion(question) {
  const { key, label, type, unit, required, min, max, active, order, options } = question;
  return {
    key,
    label,
    type,
    unit,
    required,
    min,
    max,
    active,
    order,
    options: options?.map(({ value, label: optLabel }) => ({ value, label: optLabel }))
  };
}

export function toPublicConfig(config) {
  return {
    config_version: config.config_version,
    business: config.business,
    questions: (config.questions || [])
      .filter((q) => q.active)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map(toPublicQuestion)
  };
}
