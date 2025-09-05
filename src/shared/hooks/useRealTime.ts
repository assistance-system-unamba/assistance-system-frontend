'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

interface UseRealTimeOptions {
  interval?: number;
  enabled?: boolean;
}

export function useRealTime<T>(
  fetchFunction: () => Promise<T>,
  options: UseRealTimeOptions = {}
) {
  const { interval = 30000, enabled = true } = options;
  
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Usar useRef para evitar dependencias que cambien
  const fetchFunctionRef = useRef(fetchFunction);
  const intervalRef = useRef<NodeJS.Timeout | undefined>(undefined);

  // Actualizar ref cuando cambie la función
  useEffect(() => {
    fetchFunctionRef.current = fetchFunction;
  });

  const fetchData = useCallback(async () => {
    try {
      setError(null);
      const result = await fetchFunctionRef.current();
      setData(result);
    } catch (err) {
      console.error('Real-time fetch error:', err);
      setError(err instanceof Error ? err.message : 'Error desconocido');
      // En caso de error, mantener datos previos si existen
      if (data === null) {
        setData([] as unknown as T); // Solo si no hay datos previos
      }
    } finally {
      setLoading(false);
    }
  }, []); // Sin dependencias para evitar loops

  // Carga inicial
  useEffect(() => {
    if (enabled) {
      fetchData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]); // Solo depende de enabled

  // Configurar intervalo
  useEffect(() => {
    if (enabled && interval > 0) {
      intervalRef.current = setInterval(fetchData, interval);
      
      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }
  }, [enabled, interval, fetchData]);

  const refetch = useCallback(() => {
    if (enabled) {
      setLoading(true);
      fetchData();
    }
  }, [enabled, fetchData]);

  return {
    data: data || ([] as unknown as T),
    loading,
    error,
    refetch
  };
}