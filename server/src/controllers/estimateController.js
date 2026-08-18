import { getActiveConfig } from '../services/configService.js';
import { calculateEstimate, validateAnswers, EstimateValidationError } from '../services/calculator.js';
import { Lead } from '../models/Lead.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateContact({ name, phone, email }) {
  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    throw new EstimateValidationError('Please enter your full name', 'name');
  }
  if (!phone || typeof phone !== 'string' || phone.trim().length < 7) {
    throw new EstimateValidationError('Please enter a valid phone number', 'phone');
  }
  if (!email || typeof email !== 'string' || !EMAIL_RE.test(email.trim())) {
    throw new EstimateValidationError('Please enter a valid email address', 'email');
  }
}

export async function postEstimate(req, res, next) {
  try {
    const { name, phone, email, answers } = req.body || {};

    validateContact({ name, phone, email });
    const config = await getActiveConfig();
    validateAnswers(config, answers);

    const { estimate_low, estimate_high } = calculateEstimate(config, answers);

    const lead = await Lead.create({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim().toLowerCase(),
      answers,
      estimate_low,
      estimate_high,
      config_version: config.config_version,
      captured_at: new Date()
    });

    res.status(201).json({
      lead_id: lead._id,
      config_version: config.config_version,
      currency: config.business?.currency || 'USD',
      estimate_low,
      estimate_high
    });
  } catch (err) {
    if (err instanceof EstimateValidationError) {
      return res.status(400).json({ error: err.message, field: err.field });
    }
    next(err);
  }
}
