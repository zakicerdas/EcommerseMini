import axios from 'axios';
import { useEffect, useState } from 'react';
import { AxiosRequestConfig } from 'axios';
import apiClient from '../api/axiosConfig';

export function useFetch<T = any>(
  url: string, 
  config?: AxiosRequestConfig
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const source = axios.CancelToken.source();
    let isMounted = true;

    const fetchData = async () => {
      try {
        if (!isMounted) return;
        
        setLoading(true);
        setError(null);

        // 🎯 Timeout 7 detik sesuai modul (soal a)
        const response = await apiClient.get<T>(url, {
          cancelToken: source.token,
          timeout: 7000,
          ...config
        });

        if (isMounted) {
          setData(response.data);
        }
        
      } catch (err: any) {
        if (!isMounted) return;
        
        if (axios.isCancel(err)) {
          setError('Request dibatalkan');
        } else if (err.code === 'ECONNABORTED') {
          setError('Request timeout - terlalu lama');
        } else if (err.response) {
          setError(`Server Error: ${err.response.status}`);
        } else if (err.request) {
          setError('Network Error: Tidak dapat terhubung');
        } else {
          setError(err.message || 'Terjadi kesalahan');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      isMounted = false;
      source.cancel('Component unmounted');
    };
  }, [url, config]);

  return { data, loading, error };
}

export default useFetch;