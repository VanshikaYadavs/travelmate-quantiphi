import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from './api.js';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [trips, setTrips] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    try {
      setError('');
      const [tripList, summary] = await Promise.all([api.get('/trips'), api.get('/dashboard')]);
      setTrips(tripList);
      setDashboard(summary);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to load your travel data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const value = useMemo(() => ({ trips, setTrips, dashboard, setDashboard, loading, error, setError, refresh }), [trips, dashboard, loading, error, refresh]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider');
  return context;
}
