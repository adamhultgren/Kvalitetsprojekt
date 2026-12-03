import { useMemo } from 'react';
import Fuse from 'fuse.js';
import { organizationOptions, personOptions, postOptions } from '../services/search/config';
import { ResultItem, SearchData } from '../types/search';
import { useDebounce } from './useDebounce';

export function useSearch(data: SearchData, query: string): ResultItem[] {
  // Indexet byggs bara när datan ändras, inte vid varje tangenttryck
  const indexes = useMemo(
    () => ({
      organizations: new Fuse(data.organizations, organizationOptions),
      people: new Fuse(data.people, personOptions),
      posts: new Fuse(data.posts, postOptions),
    }),
    [data],
  );

  const q = useDebounce(query.trim());

  return useMemo<ResultItem[]>(() => {
    if (q.length < 2) return [];

    const orgs = indexes.organizations.search(q, { limit: 3 });
    const people = indexes.people.search(q, { limit: 3 });
    const posts = indexes.posts.search(q, { limit: 30 });

    // Ordningen på sökresultaten, är ordnad efter listan
    // Först visas föreningar, sedan personer och sist event/inlägg
    // Vi kan ändra på denna ordning senare om vi vill :)
    return [
      ...orgs.map((r) => ({ type: 'organization' as const, key: `o-${r.item.id}`, data: r.item })),
      ...people.map((r) => ({ type: 'person' as const, key: `p-${r.item.id}`, data: r.item })),
      ...posts.map((r) => ({ type: 'post' as const, key: `e-${r.item.id}`, data: r.item })),
    ];
  }, [indexes, q]);
}
