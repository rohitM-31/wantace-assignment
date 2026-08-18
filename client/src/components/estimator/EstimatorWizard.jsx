import { useState } from 'react';
import QuestionField from '../dynamic/QuestionField.jsx';
import ContactStep, { validateContact } from './ContactStep.jsx';
import ResultStep from './ResultStep.jsx';
import { postEstimate, ApiError } from '../../services/api.js';

function validateQuestionAnswer(question, value) {
  if (value === undefined || value === '' || value === null) {
    return question.required ? 'This is required' : null;
  }
  if (question.type === 'number') {
    const num = Number(value);
    if (Number.isNaN(num)) return 'Enter a number';
    if (question.min !== undefined && num < question.min) return `Must be at least ${question.min}`;
    if (question.max !== undefined && num > question.max) return `Must be at most ${question.max}`;
  }
  return null;
}

export default function EstimatorWizard({ config }) {
  const questions = config.questions; 
  const totalSteps = questions.length + 1;

  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [contact, setContact] = useState({ name: '', phone: '', email: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [result, setResult] = useState(null);

  const isContactStep = stepIndex === questions.length;
  const currentQuestion = !isContactStep ? questions[stepIndex] : null;

  function updateAnswer(key, value) {
    setAnswers((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => ({ ...prev, [key]: null }));
  }

  function updateContactField(field, value) {
    setContact((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => ({ ...prev, [field]: null }));
  }

  function goNext() {
    if (currentQuestion) {
      const error = validateQuestionAnswer(currentQuestion, answers[currentQuestion.key]);
      if (error) {
        setFieldErrors((prev) => ({ ...prev, [currentQuestion.key]: error }));
        return;
      }
    }
    setStepIndex((i) => Math.min(i + 1, totalSteps - 1));
  }

  function goBack() {
    setSubmitError(null);
    setStepIndex((i) => Math.max(i - 1, 0));
  }

  async function handleSubmit() {
    const errors = validateContact(contact);
    if (Object.keys(errors).length > 0) {
      setFieldErrors((prev) => ({ ...prev, ...errors }));
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      const response = await postEstimate({ ...contact, answers });
      setResult(response);
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleRestart() {
    setStepIndex(0);
    setAnswers({});
    setContact({ name: '', phone: '', email: '' });
    setFieldErrors({});
    setResult(null);
    setSubmitError(null);
  }

  if (result) {
    return <ResultStep result={result} businessName={config.business?.name} onRestart={handleRestart} />;
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>
            Step {stepIndex + 1} of {totalSteps}
          </span>
        </div>
        <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-brand-600 transition-all"
            style={{ width: `${((stepIndex + 1) / totalSteps) * 100}%` }}
          />
        </div>
      </div>

      {currentQuestion ? (
        <QuestionField
          question={currentQuestion}
          value={answers[currentQuestion.key]}
          onChange={updateAnswer}
          error={fieldErrors[currentQuestion.key]}
        />
      ) : (
        <ContactStep contact={contact} onChange={updateContactField} errors={fieldErrors} />
      )}

      {submitError ? (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{submitError}</div>
      ) : null}

      <div className="flex justify-between gap-3">
        <button
          type="button"
          onClick={goBack}
          disabled={stepIndex === 0 || submitting}
          className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 disabled:opacity-40"
        >
          Back
        </button>

        {isContactStep ? (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="px-5 py-2 rounded-lg bg-brand-600 text-white font-medium hover:bg-brand-700 disabled:opacity-60 flex items-center gap-2"
          >
            {submitting ? (
              <>
                <span className="h-4 w-4 border-2 border-white/60 border-t-white rounded-full animate-spin" />
                Calculating...
              </>
            ) : (
              'Get my estimate'
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={goNext}
            className="px-5 py-2 rounded-lg bg-brand-600 text-white font-medium hover:bg-brand-700"
          >
            Next
          </button>
        )}
      </div>
    </div>
  );
}
