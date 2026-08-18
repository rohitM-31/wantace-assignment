import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { getMe } from '../../services/api.js';

export default function AuthGuard({ children }) {
  const [status, setStatus] = useState('checking'); 

  useEffect(() => {
    let cancelled = false;
    getMe()
      .then(() => !cancelled && setStatus('authed'))
      .catch(() => !cancelled && setStatus('anonymous'));
    return () => {
      cancelled = true;
    };
  }, []);

  if (status === 'checking') {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        <span className="h-8 w-8 border-2 border-gray-300 border-t-brand-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (status === 'anonymous') {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}
