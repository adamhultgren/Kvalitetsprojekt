import { useEffect, useState } from 'react';
import { loadSearchData } from '../services/search/searchData';
import { SearchData } from '../types/search';

const empty: SearchData = { organizations: [], people: [], posts: [] };

export function useSearchData() {
  const [data, setData] = useState<SearchData>(empty);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadSearchData()
      .then((d) => !cancelled && setData(d))
      .catch((e) => !cancelled && setError(e.message ?? 'Okänt fel'))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  return { data, loading, error };
}
