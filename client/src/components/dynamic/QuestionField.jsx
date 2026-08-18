
export default function QuestionField({ question, value, onChange, error }) {
  if (question.type === 'number') {
    return (
      <div className="flex flex-col gap-2">
        <label className="text-lg font-semibold text-gray-900">
          {question.label}
          {question.unit ? <span className="text-gray-500 font-normal"> ({question.unit})</span> : null}
        </label>
        <input
          type="number"
          inputMode="numeric"
          min={question.min}
          max={question.max}
          value={value ?? ''}
          onChange={(e) => onChange(question.key, e.target.value === '' ? '' : Number(e.target.value))}
          className={`p-3 border rounded-lg text-lg focus:outline-none focus:ring-2 focus:ring-brand-500 w-full ${
            error ? 'border-red-400' : 'border-gray-300'
          }`}
          placeholder={
            question.min !== undefined && question.max !== undefined
              ? `Between ${question.min} and ${question.max}`
              : 'Enter a value'
          }
        />
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
      </div>
    );
  }

  if (question.type === 'select') {
    return (
      <div className="flex flex-col gap-2">
        <label className="text-lg font-semibold text-gray-900">{question.label}</label>
        <div className="grid grid-cols-1 gap-2">
          {(question.options || []).map((opt) => (
            <label
              key={opt.value}
              className={`p-3 border rounded-lg cursor-pointer flex items-center justify-between transition ${
                value === opt.value
                  ? 'bg-brand-50 border-brand-600 font-medium ring-1 ring-brand-600'
                  : 'border-gray-300 hover:bg-gray-50'
              }`}
            >
              <span>{opt.label}</span>
              <input
                type="radio"
                name={question.key}
                value={opt.value}
                checked={value === opt.value}
                onChange={() => onChange(question.key, opt.value)}
                className="h-4 w-4 text-brand-600"
              />
            </label>
          ))}
        </div>
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
      </div>
    );
  }

  return (
    <p className="text-sm text-amber-600">
      Unsupported question type "{question.type}" for "{question.label}".
    </p>
  );
}
