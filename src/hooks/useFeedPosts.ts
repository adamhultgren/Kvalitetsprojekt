import { useCallback, useEffect, useRef, useState } from 'react';

import { fetchFeedPosts } from '@/services/posts';
import { supabase } from '@/services/supabase';
import type { Post } from '@/types/posts';

export function useFeedPosts() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mounted = useRef(true);

  const load = useCallback(async () => {
    try {
      const result = await fetchFeedPosts();
      if (!mounted.current) return;
      setPosts(result);
      setError(null);
    } catch (e) {
      if (mounted.current) setError(e instanceof Error ? e.message : 'Okänt fel');
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, []);

  // The database only allows signed-in users, and the dev sign-in in the root layout is async,
  // so we load once a session exists. This also fires right away if one is already stored.
  useEffect(() => {
    mounted.current = true;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) void load();
    });
    return () => {
      mounted.current = false;
      data.subscription.unsubscribe();
    };
  }, [load]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    if (mounted.current) setRefreshing(false);
  }, [load]);

  return { posts, loading, refreshing, error, refresh };
}
