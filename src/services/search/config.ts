import { IFuseOptions } from 'fuse.js';
import { EventPost, Organization, Person } from '../../types/search';

// bestämmer hur sökningen ska fungera.
// threshold: mellan 0-1 (0 = exakt matchning, 1 = alla resultat)
// ignoreLocation: om true -> ignorerar vart i strängen som matchningen sker
// minMatchCharLength: minsta antal tecken som måste matcha
// ignoreDiacritics: om true -> ignorerer apostrofer och accenter (å,ä,ö,á,é,ú, osv...)
const base = {
  threshold: 0.35,
  ignoreLocation: true,
  minMatchCharLength: 2,
  ignoreDiacritics: true,
};

// vad användaren kan söka på för en förening som finns på appen.
export const organizationOptions: IFuseOptions<Organization> = {
  ...base,
  keys: ['name'],
};

// vad användaren kan söka på för en person på appen
export const personOptions: IFuseOptions<Person> = {
  ...base,
  threshold: 0.3,
  keys: ['displayName'],
};

// vad användaren kan söka på för ett event/inlägg
export const postOptions: IFuseOptions<EventPost> = {
  ...base,
  keys: [
    { name: 'title', weight: 0.5 },
    { name: 'organization.name', weight: 0.3 },
    { name: 'author.displayName', weight: 0.2 },
  ],
};
