import { mockSearchData } from '../../constants/mockSearchData';
import { SearchData } from '../../types/search';

// hämtar just nu mockdata för sökfunktionen
// ska bytas ut mot Supabase-databasen senare :))
export async function loadSearchData(): Promise<SearchData> {
  return mockSearchData;
}
