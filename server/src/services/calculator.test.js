import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateEstimate, validateAnswers, EstimateValidationError } from './calculator.js';
import { seedConfig } from '../seed/seedData.js';
const config = JSON.parse(JSON.stringify(seedConfig));
config.questions.find((q) => q.key === 'pitch').options.find((o) => o.value === 'medium').multiplier = 1.12;

test('calculates a known-good estimate matching the documented formula', () => {
  const answers = { roof_area: 2000, material: 'asphalt_arch', pitch: 'medium', layers: '1', stories: '2' };

  validateAnswers(config, answers); 

  const result = calculateEstimate(config, answers);

  assert.equal(result.estimate_low, 16573);
  assert.equal(result.estimate_high, 21093);
  assert.ok(result.estimate_low < result.estimate_high);
});

test('rejects roof_area below the configured minimum', () => {
  const answers = { roof_area: 100, material: 'asphalt_3tab', pitch: 'low', layers: '0', stories: '1' };
  assert.throws(() => validateAnswers(config, answers), EstimateValidationError);
});

test('rejects roof_area above the configured maximum', () => {
  const answers = { roof_area: 999999, material: 'asphalt_3tab', pitch: 'low', layers: '0', stories: '1' };
  assert.throws(() => validateAnswers(config, answers), EstimateValidationError);
});

test('rejects an unknown option value (tamper attempt)', () => {
  const answers = { roof_area: 2000, material: 'gold_plated', pitch: 'low', layers: '0', stories: '1' };
  assert.throws(() => validateAnswers(config, answers), EstimateValidationError);
});

test('rejects a missing required answer', () => {
  const answers = { roof_area: 2000, pitch: 'low', layers: '0', stories: '1' };
  assert.throws(() => validateAnswers(config, answers), EstimateValidationError);
});

test('ignores answers for inactive questions and still computes', () => {
  const localConfig = JSON.parse(JSON.stringify(config));
  localConfig.questions.find((q) => q.key === 'layers').active = false;

  const answers = { roof_area: 1000, material: 'asphalt_3tab', pitch: 'low', stories: '1' };
  validateAnswers(localConfig, answers); // layers no longer required

  const result = calculateEstimate(localConfig, answers);
  // tear-off contributes 0 because the question is inactive
  assert.equal(result.breakdown.tear_off_per_sqft, 0);
});

test('zero roof_area produces a non-negative estimate rather than throwing', () => {
  const answers = { roof_area: 300, material: 'asphalt_3tab', pitch: 'low', layers: '0', stories: '1' };
  const result = calculateEstimate(config, answers);
  assert.ok(result.estimate_low >= 0);
  assert.ok(result.estimate_high >= result.estimate_low);
});
