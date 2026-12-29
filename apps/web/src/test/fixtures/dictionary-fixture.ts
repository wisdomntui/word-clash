import {parseDictionary, type WordDictionary} from '../../services/game-engine.ts';

const TEST_DICTIONARY_TEXT = `cat
cot
dog
cog
`;

export function createTestDictionary(): WordDictionary {
  return parseDictionary(TEST_DICTIONARY_TEXT);
}