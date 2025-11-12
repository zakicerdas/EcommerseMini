import {useEffect, useState} from 'react';

export function useFetch <T = any>(url: string) {
    const [data, setData] = useState<T | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

 useEffect(() => {
  let isMounted = true;
  const controller = new AbortController();
  setLoading(true);
  setError(null);

  fetch(url, { signal: controller.signal })
    .then(res => {
      if (!res.ok) throw new Error("gagal memuat data");
      return res.json();
    })
    .then(json => { if (isMounted) setData(json); })
    .catch(err => {
      if (isMounted) setError(err.name === "AbortError" ? "dibatalkan" : err.message);
    })
    .finally(() => { if (isMounted) setLoading(false); });

  return () => { isMounted = false; controller.abort(); };
}, [url]);

    return {data, loading, error};
}

export default useFetch;