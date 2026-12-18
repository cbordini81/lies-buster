#!/usr/bin/env bash
#
# Rule 51, as a wall instead of a paragraph.
#
# A build is not an experiment. A feature nobody has ever seen work on a real
# phone gets exactly one build; the second is refused here, before Xcode, before
# the money, until the phone has answered and the answer is written down in
# OBSERVATION.md.
#
# Four builds were spent improving a share entry that had never once appeared in
# a share sheet. Each one proved the bytes were packed and was reported as if it
# proved the behaviour. This script exists so that cannot happen again.
#
#     bash require-observation.sh
#
# Exit 0 — clear to build. Exit 1 — refused, with the two steps that clear it.

set -euo pipefail
cd "$(dirname "$0")"

LEDGER="OBSERVATION.md"

if [ ! -f "$LEDGER" ]; then
  printf '\n\033[31mREFUSED — %s is missing.\033[0m\n' "$LEDGER" >&2
  printf 'Without the ledger there is no record of what has been seen working, and\n' >&2
  printf 'a build with no record is the thing this gate exists to stop.\n\n' >&2
  exit 1
fi

blocked=0

while IFS= read -r line; do
  case "$line" in ''|'#'*) continue ;; esac
  # The ledger is a markdown table, so each row arrives wrapped in its own
  # leading and trailing pipe. Stripped first: without this the first field is
  # empty, every row looks like a header, and the gate waves everything through
  # while appearing to work.
  line="${line#|}"
  line="${line%|}"
  IFS='|' read -r feature status build note <<< "$line"

  feature="$(printf '%s' "${feature:-}" | sed 's/^[[:space:]]*//;s/[[:space:]]*$//')"
  status="$(printf '%s' "${status:-}" | sed 's/^[[:space:]]*//;s/[[:space:]]*$//')"
  build="$(printf '%s' "${build:-}" | sed 's/^[[:space:]]*//;s/[[:space:]]*$//')"

  # Headers, the table's rule line and prose are not features.
  case "$feature" in ''|'#'*|feature) continue ;; esac
  case "$feature" in '---'*) continue ;; esac
  # A line with no status column is prose, not a ledger row.
  [ -n "$status" ] || continue

  if [ "$status" = "UNOBSERVED" ] && [ -n "$build" ] && [ "$build" != "-" ]; then
    printf '\n\033[31mREFUSED — %s has never been seen working.\033[0m\n' "$feature" >&2
    printf 'Build %s already carries it, and no one has watched it work on a phone.\n' "$build" >&2
    printf 'A second build is not allowed until the phone answers. Two steps clear it:\n' >&2
    printf '  1. On the phone, tap "Check this build" (or open liesbuster://diag in Safari)\n' >&2
    printf '     and read what it actually prints.\n' >&2
    printf '  2. Write what it said on the %s line in native/ios/%s and set that line\n' "$feature" "$LEDGER" >&2
    printf '     to OBSERVED. If it said the entry is missing, say so and fix that first —\n' >&2
    printf '     another build cannot answer a question the phone has already answered.\n' >&2
    blocked=1
  fi
done < "$LEDGER"

if [ "$blocked" -ne 0 ]; then
  printf '\n\033[31mNo build was started. Nothing was spent.\033[0m\n\n' >&2
  exit 1
fi

printf 'Observation gate: clear.\n'