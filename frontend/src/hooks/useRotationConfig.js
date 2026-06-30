import { useState, useEffect } from 'react';
import api from '../api/axios';

const CONFIG_DEFAUT = [
  { matin:'A', soir:'B', repos:'C' },
  { matin:'A', soir:'B', repos:'C' },
  { matin:'C', soir:'A', repos:'B' },
  { matin:'C', soir:'A', repos:'B' },
  { matin:'B', soir:'C', repos:'A' },
  { matin:'B', soir:'C', repos:'A' },
];

export function useRotationConfig() {
  const [cycles, setCycles]   = useState(CONFIG_DEFAUT);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/rotation-config/active')
      .then(res => {
        const data = res.data?.data;
        if (data?.cycles) setCycles(data.cycles);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return { cycles, loading };
}