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
  const [retryCount, setRetryCount] = useState<number>(0); // ✅ Tambah state untuk retry count
  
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
        setRetryCount(0); 
      }
      
    } catch (err: any) {
      if (!isMounted) return;
      
      let errorMessage = 'Gagal memuat data';
      
      if (axios.isCancel(err)) {
        return;
      } else if (err.code === 'ECONNABORTED') {
        errorMessage = 'Request timeout - coba lagi';
      } else if (err.response) {
        const status = err.response.status;
        if (status === 500) {
          errorMessage = 'Server sedang bermasalah 😢\nCoba lagi beberapa menit';
        } else if (status === 404) {
          errorMessage = 'Data tidak ditemukan';
        } else if (status === 401) {
          errorMessage = 'Harus login ulang';
        } else {
          errorMessage = `Error ${status}`;
        }
      } else if (err.request) {
        errorMessage = 'Tidak dapat terhubung ke server\nCek koneksi internet';
      }
      if (retryCount < 3) {
        const delay = Math.pow(2, retryCount) * 1000; 
        console.log(`🔄 Retrying in ${delay}ms... (Attempt ${retryCount + 1}/3)`);
        
        setTimeout(() => {
          if (isMounted) {
            setRetryCount(prev => prev + 1);
          }
        }, delay);
        
        return; 
      }

      setError(errorMessage);
      console.log('🔧 Debug error:', err);
      
    } finally {
      if (isMounted) {
        setLoading(false);
      }
    }

    return () => {
      source.cancel('Component unmounted');
    };
  }, [url, config, retryCount]);


  const retry = useCallback(() => {
    setError(null);
    setRetryCount(0);
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { 
    data, 
    loading: loading && retryCount < 3, 
    error: retryCount >= 3 ? error : null, 
    retry,
    retryCount,
    maxRetries: 3 
  };
}

export default useFetch;