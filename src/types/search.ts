export type SearchEntry = {
  id: string;
  name: string;
  organizationName: string;
  // Föreningens färg. Hämtas från databasen sen
  organizationColor: string;
  avatarUrl: string | null;
};
