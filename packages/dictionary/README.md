# @word-clash/dictionary

Production English word list for Word Clash, derived from **SCOWL / ESDB size 60**
(**en_GB-ise**, British traditional spelling).

## Source

| Field | Value |
|--------|--------|
| Upstream | [en-wl/wordlist](https://github.com/en-wl/wordlist) release `rel-2026.02.25` |
| Generation | ESDB `./scowl word-list 60 B 1` (expanded surface forms, not Hunspell stems) |
| SCOWL size | 60 (default speller dictionary) |

License: see [`Copyright`](./Copyright) and [`NOTICE`](./NOTICE).

## Versioning

[`manifest.json`](./manifest.json) defines a stable `id`, `generationMethod`, and a content
`version` (SHA-256 prefix of `data/en-gb-ise-scowl-60.txt`). `loadDictionarySync` verifies the
file matches the manifest before use. Online matches should pin `dictionaryId` and
`dictionaryVersion` to this manifest.

## Regenerating the word list

1. Clone [en-wl/wordlist](https://github.com/en-wl/wordlist) at tag **`rel-2026.02.25`** (tarball
   unpack is preferred over zip for speller scripts).
2. Prerequisites: Python 3.7+, SQLite 3.33+; run `make` in the ESDB root → `scowl.db`.
3. From `packages/dictionary`:

```bash
export ESDB_ROOT=/path/to/wordlist
chmod +x scripts/generate-from-esdb.sh
./scripts/generate-from-esdb.sh
```

Or manually:

```bash
./scowl --db scowl.db word-list 60 B 1 > /tmp/wl.txt
node scripts/postprocess-wordlist.mjs /tmp/wl.txt
```

Post-processing keeps only lowercase alphabetic words (`^[a-z]+$`), matching
`parseDictionary` in `@word-clash/game-engine`.

## Usage

**Node (API):**

```ts
import {loadDictionarySync, getDictionaryManifest} from '@word-clash/dictionary';
```

**Browser (Vite):**

```ts
import wordlistText from '@word-clash/dictionary/wordlist?raw';
```