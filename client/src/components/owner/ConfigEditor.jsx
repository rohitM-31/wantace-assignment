import { useEffect, useState } from 'react';
import { getAdminConfig, putAdminConfig, ApiError } from '../../services/api.js';

function detectRateField(question) {
  const candidates = ['rate_per_sqft', 'multiplier', 'tear_off_per_sqft'];
  const opt = question.options?.[0];
  if (!opt) return null;
  return candidates.find((c) => opt[c] !== undefined) || null;
}

const RATE_FIELD_LABEL = {
  rate_per_sqft: 'Rate ($ / sq ft)',
  multiplier: 'Multiplier (x)',
  tear_off_per_sqft: 'Tear-off rate ($ / sq ft)'
};

function Toggle({ checked, onChange, label }) {
  return (
    <label className="inline-flex items-center gap-2 cursor-pointer select-none">
      <span
        onClick={() => onChange(!checked)}
        className={`w-10 h-6 rounded-full transition-colors relative ${checked ? 'bg-brand-600' : 'bg-gray-300'}`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 bg-white rounded-full shadow transition-transform ${
            checked ? 'translate-x-4' : 'translate-x-0.5'
          }`}
        />
      </span>
      {label ? <span className="text-sm text-gray-700">{label}</span> : null}
    </label>
  );
}

export default function ConfigEditor() {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);
  const [saveError, setSaveError] = useState(null);

  useEffect(() => {
    getAdminConfig()
      .then(setConfig)
      .catch((err) => setLoadError(err instanceof ApiError ? err.message : 'Could not load config.'))
      .finally(() => setLoading(false));
  }, []);

  function updateQuestion(index, patch) {
    setConfig((prev) => {
      const questions = [...prev.questions];
      questions[index] = { ...questions[index], ...patch };
      return { ...prev, questions };
    });
  }

  function updateOption(qIndex, oIndex, patch) {
    setConfig((prev) => {
      const questions = [...prev.questions];
      const options = [...questions[qIndex].options];
      options[oIndex] = { ...options[oIndex], ...patch };
      questions[qIndex] = { ...questions[qIndex], options };
      return { ...prev, questions };
    });
  }

  function updateModifier(field, value) {
    setConfig((prev) => ({ ...prev, modifiers: { ...prev.modifiers, [field]: value } }));
  }

  function updateBusiness(field, value) {
    setConfig((prev) => ({ ...prev, business: { ...prev.business, [field]: value } }));
  }

  async function handleSave() {
    setSaving(true);
    setSaveMessage(null);
    setSaveError(null);
    try {
      const saved = await putAdminConfig(config);
      setConfig(saved);
      setSaveMessage(`Saved. The live estimator is now using version ${saved.config_version}.`);
    } catch (err) {
      setSaveError(err instanceof ApiError ? err.message : 'Could not save changes.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="text-gray-500">Loading configuration...</p>;
  if (loadError) return <p className="text-red-600">{loadError}</p>;
  if (!config) return null;

  return (
    <div className="flex flex-col gap-8">
      <section className="bg-white border border-gray-200 rounded-xl p-5">
        <h2 className="font-semibold text-gray-900 mb-4">Business info</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm text-gray-600">Business name</label>
            <input
              className="p-2 border border-gray-300 rounded-lg"
              value={config.business?.name || ''}
              onChange={(e) => updateBusiness('name', e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm text-gray-600">Region</label>
            <input
              className="p-2 border border-gray-300 rounded-lg"
              value={config.business?.region || ''}
              onChange={(e) => updateBusiness('region', e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm text-gray-600">Currency</label>
            <input
              className="p-2 border border-gray-300 rounded-lg"
              value={config.business?.currency || ''}
              onChange={(e) => updateBusiness('currency', e.target.value)}
            />
          </div>
        </div>
      </section>

      <section className="bg-white border border-gray-200 rounded-xl p-5">
        <h2 className="font-semibold text-gray-900 mb-1">Global pricing settings</h2>
        <p className="text-sm text-gray-500 mb-4">Applied to every estimate, on top of the material/pitch/story rates below.</p>
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm text-gray-600">Waste factor (%)</label>
            <input
              type="number"
              step="1"
              className="p-2 border border-gray-300 rounded-lg"
              value={Math.round((config.modifiers?.waste_factor ?? 0) * 100)}
              onChange={(e) => updateModifier('waste_factor', Number(e.target.value) / 100)}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm text-gray-600">Permit flat fee ($)</label>
            <input
              type="number"
              className="p-2 border border-gray-300 rounded-lg"
              value={config.modifiers?.permit_flat_fee ?? 0}
              onChange={(e) => updateModifier('permit_flat_fee', Number(e.target.value))}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm text-gray-600">Estimate range spread (%)</label>
            <input
              type="number"
              className="p-2 border border-gray-300 rounded-lg"
              value={config.modifiers?.range_spread_pct ?? 0}
              onChange={(e) => updateModifier('range_spread_pct', Number(e.target.value))}
            />
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="font-semibold text-gray-900">Questions</h2>
        {config.questions.map((question, qIndex) => {
          const rateField = detectRateField(question);
          return (
            <div key={question.key} className="bg-white border border-gray-200 rounded-xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <input
                  className="text-base font-medium text-gray-900 border-b border-transparent hover:border-gray-300 focus:border-brand-500 focus:outline-none flex-1 min-w-[200px]"
                  value={question.label}
                  onChange={(e) => updateQuestion(qIndex, { label: e.target.value })}
                />
                <div className="flex items-center gap-4">
                  <Toggle
                    checked={question.active}
                    onChange={(val) => updateQuestion(qIndex, { active: val })}
                    label={question.active ? 'Shown on site' : 'Hidden'}
                  />
                </div>
              </div>

              {question.type === 'number' ? (
                <div className="flex gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-gray-500">Min</label>
                    <input
                      type="number"
                      className="p-2 border border-gray-300 rounded-lg w-28"
                      value={question.min ?? ''}
                      onChange={(e) => updateQuestion(qIndex, { min: Number(e.target.value) })}
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-gray-500">Max</label>
                    <input
                      type="number"
                      className="p-2 border border-gray-300 rounded-lg w-28"
                      value={question.max ?? ''}
                      onChange={(e) => updateQuestion(qIndex, { max: Number(e.target.value) })}
                    />
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {question.options.map((opt, oIndex) => (
                    <div key={opt.value} className="flex flex-wrap items-center gap-3 bg-gray-50 rounded-lg p-3">
                      <input
                        className="flex-1 min-w-[160px] p-2 border border-gray-300 rounded-lg bg-white"
                        value={opt.label}
                        onChange={(e) => updateOption(qIndex, oIndex, { label: e.target.value })}
                      />
                      {rateField ? (
                        <div className="flex items-center gap-2">
                          <label className="text-xs text-gray-500 whitespace-nowrap">{RATE_FIELD_LABEL[rateField]}</label>
                          <input
                            type="number"
                            step="0.01"
                            className="p-2 border border-gray-300 rounded-lg w-28 bg-white"
                            value={opt[rateField] ?? 0}
                            onChange={(e) => updateOption(qIndex, oIndex, { [rateField]: Number(e.target.value) })}
                          />
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </section>

      <div className="sticky bottom-4">
        <div className="bg-white border border-gray-200 rounded-xl p-4 flex items-center justify-between gap-4 shadow-lg">
          <div className="text-sm text-gray-500">
            Current live version: <span className="font-medium text-gray-900">{config.config_version}</span>
            {saveMessage ? <p className="text-green-600 mt-1">{saveMessage}</p> : null}
            {saveError ? <p className="text-red-600 mt-1">{saveError}</p> : null}
          </div>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2.5 rounded-lg bg-brand-600 text-white font-medium hover:bg-brand-700 disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
