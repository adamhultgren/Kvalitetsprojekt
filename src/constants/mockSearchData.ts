// Denna sida är mockdata för att testa sökfunkitonen
// Ska bytas ut mot databasen i Supabase

import { SearchData } from '../types/search';

const ewb = { id: 'o1', name: 'Ingenjörer utan gränser Umeå', logoUrl: null, color: null };

export const mockSearchData: SearchData = {
  organizations: [
    ewb,
    { id: 'o2', name: 'Kårspexet', logoUrl: null, color: null },
    { id: 'o3', name: 'Umeå Fotbollsförening', logoUrl: null, color: null },
  ],
  people: [
    { id: 'p1', displayName: 'Karolina Utsi', programme: null, avatarUrl: null },
    { id: 'p2', displayName: 'Jenny Nilsson', programme: null, avatarUrl: null },
  ],
  posts: [
    {
      id: 'e1',
      title: 'Informationskväll med pizza',
      location: 'Aula nordica',
      startsAt: '2026-12-19T18:00:00Z',
      author: { id: 'p1', displayName: 'Karolina Utsi', avatarUrl: null },
      organization: ewb,
    },
    {
      id: 'e2',
      title: 'Repetition inför vårspexet',
      location: null,
      startsAt: '2027-01-15T17:00:00Z',
      author: { id: 'p2', displayName: 'Jenny Nilsson', avatarUrl: null },
      organization: { id: 'o2', name: 'Kårspexet', logoUrl: null },
    },
    {
      id: 'e3',
      title: 'Fotbollsturnering för nybörjare',
      location: 'Idrottshuset',
      startsAt: '2027-01-20T12:00:00Z',
      author: { id: 'p2', displayName: 'Jenny Nilsson', avatarUrl: null },
      organization: { id: 'o3', name: 'Umeå Fotbollsförening', logoUrl: null },
    },
  ],
};
