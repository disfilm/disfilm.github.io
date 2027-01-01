import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('film card details-open path requests targeted site rating fields', async () => {
  const source = await readFile(new URL('../app-render.js', import.meta.url), 'utf8');
  assert.match(source, /FILM_CARD_DETAILS_FIELDS = \["site_rating", "site_rating_count"/);
  assert.match(source, /if \(btn\.dataset\.toggle === "details"\)/);
  assert.match(source, /if \(!detEl\.classList\.contains\("open"\)\)/);
  assert.match(source, /fetchMovieDetails\(movie, false, undefined, searchState\.aiInstruction \|\| "", FILM_CARD_DETAILS_FIELDS\)/);
  assert.match(source, /fetchMovieDetails\(movie, false, undefined, "", \["site_rating", "site_rating_count"\]\)/);
  assert.match(source, /DETAILS_FETCHED\.set\(card, \{ status: "loaded" \}\)/);
  assert.match(source, /currentState\?\.request !== detailRequest/);
  assert.match(source, /if \(!card\.isConnected\)/);
});
