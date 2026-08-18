import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ConfigEditor from '../components/owner/ConfigEditor.jsx';
import LeadsTable from '../components/owner/LeadsTable.jsx';
import { logout } from '../services/api.js';

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('leads');

  async function handleLogout() {
    await logout().catch(() => {});
    navigate('/admin/login', { replace: true });
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="font-semibold text-gray-900">Owner Panel</h1>
            <p className="text-xs text-gray-500">Roofing & Exteriors</p>
          </div>
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="text-sm px-3 py-1.5 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50"
            >
              ← Back to site
            </Link>
            <button type="button" onClick={handleLogout} className="text-sm text-gray-500 hover:text-gray-800">
              Log out
            </button>
          </div>
        </div>
        <div className="max-w-4xl mx-auto px-4 flex gap-6 border-t border-gray-100">
          {[
            { id: 'leads', label: 'Leads' },
            { id: 'config', label: 'Prices & Questions' }
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`py-3 text-sm font-medium border-b-2 -mb-px ${
                tab === t.id ? 'border-brand-600 text-brand-700' : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        {tab === 'leads' ? <LeadsTable /> : <ConfigEditor />}
      </main>
    </div>
  );
}
