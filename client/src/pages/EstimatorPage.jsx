import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import EstimatorWizard from '../components/estimator/EstimatorWizard.jsx';
import { getPublicConfig, ApiError } from '../services/api.js';

export default function EstimatorPage() {
  const [config, setConfig] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    getPublicConfig()
      .then((data) => {
        if (!cancelled) setConfig(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : 'Could not load the estimator right now.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center justify-between">
          <span className="font-semibold text-gray-900">{config?.business?.name || 'Roof Estimator'}</span>
          <Link to="/admin/login" className="text-xs text-gray-400 hover:text-gray-600">
            Owner login
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-lg mx-auto w-full px-4 py-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-gray-500">
            <span className="h-8 w-8 border-2 border-gray-300 border-t-brand-600 rounded-full animate-spin" />
            <p>Loading the estimator...</p>
          </div>
        ) : error ? (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            <p className="font-medium">We couldn't load the estimator.</p>
            <p className="text-sm mt-1">{error}</p>
          </div>
        ) : !config?.questions?.length ? (
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg text-amber-800">
            There are no active questions configured right now. Please check back soon.
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Get a real roof estimate in 60 seconds</h1>
            <p className="text-sm text-gray-500 mb-6">
              Answer a few quick questions and we'll send you a cost range - no phone tag required.
            </p>
            <EstimatorWizard config={config} />
          </div>
        )}
      </main>
    </div>
  );
}
