import { Fragment, useEffect, useState } from 'react';
import { getAdminLeads, ApiError } from '../../services/api.js';

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return Number.isNaN(d.getTime()) ? dateStr : d.toLocaleString();
}

function formatCurrency(amount) {
  if (amount === undefined || amount === null) return '-';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);
}


function toCsv(leads) {
  const headers = ['Name', 'Phone', 'Email', 'Submitted', 'Config Version', 'Estimate Low', 'Estimate High', 'Answers'];
  const escape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const rows = leads.map((lead) =>
    [
      lead.name,
      lead.phone,
      lead.email,
      formatDate(lead.captured_at),
      lead.config_version,
      lead.estimate_low,
      lead.estimate_high,
      JSON.stringify(lead.answers)
    ]
      .map(escape)
      .join(',')
  );
  return [headers.map(escape).join(','), ...rows].join('\n');
}

function downloadCsv(leads) {
  const csv = toCsv(leads);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `leads-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export default function LeadsTable() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    getAdminLeads()
      .then(setLeads)
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Could not load leads.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-gray-500">Loading leads...</p>;
  if (error) return <p className="text-red-600">{error}</p>;
  if (leads.length === 0) return <p className="text-gray-500">No leads captured yet.</p>;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-500">{leads.length} leads, most recent first</p>
        <button
          type="button"
          onClick={() => downloadCsv(leads)}
          className="px-3 py-1.5 text-sm rounded-lg border border-gray-300 hover:bg-gray-50"
        >
          Export CSV
        </button>
      </div>

      {/* Card layout on small screens, table on larger ones. */}
      <div className="sm:hidden flex flex-col gap-3">
        {leads.map((lead) => (
          <div key={lead._id} className="bg-white border border-gray-200 rounded-xl p-4">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-medium text-gray-900">{lead.name}</p>
                <p className="text-sm text-gray-500">{lead.phone}</p>
                <p className="text-sm text-gray-500">{lead.email}</p>
              </div>
              <p className="text-sm font-medium text-brand-700 text-right">
                {formatCurrency(lead.estimate_low)}–{formatCurrency(lead.estimate_high)}
              </p>
            </div>
            <p className="text-xs text-gray-400 mt-2">{formatDate(lead.captured_at)} · v{lead.config_version}</p>
            <button
              type="button"
              className="text-xs text-brand-600 mt-2 underline"
              onClick={() => setExpandedId(expandedId === lead._id ? null : lead._id)}
            >
              {expandedId === lead._id ? 'Hide answers' : 'View answers'}
            </button>
            {expandedId === lead._id ? (
              <dl className="mt-2 text-xs text-gray-600 grid grid-cols-2 gap-1">
                {Object.entries(lead.answers || {}).map(([key, value]) => (
                  <div key={key} className="contents">
                    <dt className="text-gray-400">{key}</dt>
                    <dd>{String(value)}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>
        ))}
      </div>

      <div className="hidden sm:block overflow-x-auto bg-white border border-gray-200 rounded-xl">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-left">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Phone</th>
              <th className="p-3">Email</th>
              <th className="p-3">Submitted</th>
              <th className="p-3">Estimate range</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => (
              <Fragment key={lead._id}>
                <tr className="border-t border-gray-100">
                  <td className="p-3 font-medium text-gray-900">{lead.name}</td>
                  <td className="p-3">{lead.phone}</td>
                  <td className="p-3">{lead.email}</td>
                  <td className="p-3 text-gray-500">{formatDate(lead.captured_at)}</td>
                  <td className="p-3 font-medium text-brand-700">
                    {formatCurrency(lead.estimate_low)}–{formatCurrency(lead.estimate_high)}
                  </td>
                  <td className="p-3 text-right">
                    <button
                      type="button"
                      className="text-brand-600 underline text-xs"
                      onClick={() => setExpandedId(expandedId === lead._id ? null : lead._id)}
                    >
                      {expandedId === lead._id ? 'Hide' : 'Details'}
                    </button>
                  </td>
                </tr>
                {expandedId === lead._id ? (
                  <tr className="bg-gray-50">
                    <td colSpan={6} className="p-3">
                      <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-gray-600">
                        {Object.entries(lead.answers || {}).map(([key, value]) => (
                          <div key={key}>
                            <dt className="text-gray-400">{key}</dt>
                            <dd className="font-medium text-gray-800">{String(value)}</dd>
                          </div>
                        ))}
                      </dl>
                      <p className="text-xs text-gray-400 mt-2">Config version at submission: {lead.config_version}</p>
                    </td>
                  </tr>
                ) : null}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
