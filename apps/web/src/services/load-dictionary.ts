import dictionaryText from '../../../../packages/game-engine/data/words.txt?raw';
import {parseDictionary, type WordDictionary} from './game-engine.ts';

export function loadDictionary(): WordDictionary {
  const dictionary = parseDictionary(dictionaryText);

  if (dictionary.size === 0) {
    throw new Error('The word list is empty.');
  }

  return dictionary;
}
