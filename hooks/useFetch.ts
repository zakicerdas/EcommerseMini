import {useEffect, useState} from 'react';

const useFetch = <T>(url: string) => {
    const [data, setData] = useState<T | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let isMounted = true;
        setLoading(true);
        setError(null);

        fetch(url)
        .then((res) => {
            if (!res.ok) throw new Error ("gagal memuat data");
            return res.json();
        })
         .then((json) => {
        if (isMounted) {
          setData(json);
        }
      })
      .catch((err) => {
        if (isMounted) setError(err.message);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
    },[url] );

    return {data, loading, error};
}

export default useFetch;