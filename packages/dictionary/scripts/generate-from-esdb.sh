#!/usr/bin/env bash
# Generate the production word list from a built ESDB (en-wl/wordlist) tree.
#
# Prerequisites: Python 3.7+, SQLite 3.33+, `make` completed in ESDB root.
#
# Usage:
#   ESDB_ROOT=/path/to/wordlist ./scripts/generate-from-esdb.sh
#
# Pins upstream release rel-2026.02.25; run from packages/dictionary.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PACKAGE_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"

if [[ -z "${ESDB_ROOT:-}" ]]; then
  echo "Set ESDB_ROOT to a checkout of en-wl/wordlist at tag rel-2026.02.25 with scowl.db built (make)." >&2
  exit 1
fi

SCOWL_DB="${ESDB_ROOT}/scowl.db"
SCOWL_BIN="${ESDB_ROOT}/scowl"

if [[ ! -f "${SCOWL_DB}" ]]; then
  echo "Missing ${SCOWL_DB}. Run 'make' in ESDB_ROOT first." >&2
  exit 1
fi

if [[ ! -x "${SCOWL_BIN}" ]]; then
  echo "Missing executable ${SCOWL_BIN}." >&2
  exit 1
fi

TMP_LIST="$(mktemp)"
trap 'rm -f "${TMP_LIST}"' EXIT

"${SCOWL_BIN}" --db "${SCOWL_DB}" word-list 60 B 1 > "${TMP_LIST}"
node "${SCRIPT_DIR}/postprocess-wordlist.mjs" "${TMP_LIST}"
echo "Done. Review manifest.json and run pnpm test in packages/dictionary."