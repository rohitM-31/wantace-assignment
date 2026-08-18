function formatCurrency(amount, currency) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD',
    maximumFractionDigits: 0
  }).format(amount);
}

export default function ResultStep({ result, businessName, onRestart }) {
  return (
    <div className="flex flex-col items-center text-center gap-4 py-6">
      <div className="h-14 w-14 rounded-full bg-green-100 flex items-center justify-center text-green-600 text-2xl">
        ✓
      </div>
      <h2 className="text-xl font-semibold text-gray-900">Here's your estimate</h2>
      <p className="text-sm text-gray-500 max-w-sm">
        This is a realistic range based on what you told us. {businessName} will follow up to confirm the exact
        scope.
      </p>
      <div className="text-3xl font-bold text-brand-700">
        {formatCurrency(result.estimate_low, result.currency)} – {formatCurrency(result.estimate_high, result.currency)}
      </div>
      <button
        type="button"
        onClick={onRestart}
        className="mt-4 text-sm text-brand-600 hover:text-brand-700 underline"
      >
        Start a new estimate
      </button>
    </div>
  );
}
