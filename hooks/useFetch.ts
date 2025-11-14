import axios from 'axios';
import { useEffect, useState, useCallback } from 'react';
import { AxiosRequestConfig } from 'axios';
import apiClient from '../api/axiosConfig';
import { useNetInfo } from './useNetInfo';

export function useFetch<T = any>(
  url: string, 
  config?: AxiosRequestConfig
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  const netInfo = useNetInfo();

  const fetchData = useCallback(async () => {
    const source = axios.CancelToken.source();
    let isMounted = true;

    try {
      if (!isMounted) return;
      
      setLoading(true);
      setError(null);

      const response = await apiClient.get<T>(url, {
        cancelToken: source.token,
        timeout: 8000,
        ...config
      });

      if (isMounted) {
        setData(response.data);
      }
      
    } catch (err: any) {
      if (!isMounted) return;
      
      let errorMessage = 'Gagal memuat data';
      
      if (axios.isCancel(err)) {
        return;
      } else if (err.code === 'ECONNABORTED') {
        errorMessage = 'Request timeout';
      } else if (err.response) {
        errorMessage = `Error ${err.response.status}`;
      } else if (err.request) {
        errorMessage = 'Tidak dapat terhubung ke server';
      }

      setError(errorMessage);
      
    } finally {
      if (isMounted) {
        setLoading(false);
      }
    }

    return () => {
      source.cancel('Component unmounted');
    };
  }, [url, config]);

  const retry = useCallback(() => {
    setError(null);
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { 
    data, 
    loading, 
    error, 
    retry
  };
}

export default useFetch;