#!/usr/bin/env bash
set -euo pipefail
umask 077
altid_target="${1:-$HOME/.config/idun/altid/pkcs12-password}"
if [[ -e "$altid_target" ]]; then
  printf 'The password file already exists. It was not overwritten.\n' >&2
  exit 1
fi
mkdir -p "$(dirname "$altid_target")"
chmod 700 "$(dirname "$altid_target")"
IFS= read -r -s -p 'PKCS#12 password (hidden): ' altid_password </dev/tty
printf '\n' >&2
IFS= read -r -s -p 'Confirm password (hidden): ' altid_confirmation </dev/tty
printf '\n' >&2
if [[ "$altid_password" != "$altid_confirmation" || -z "$altid_password" ]]; then
  unset altid_password altid_confirmation
  printf 'Passwords did not match or were empty. No file was written.\n' >&2
  exit 1
fi
set -o noclobber
printf '%s' "$altid_password" > "$altid_target"
unset altid_password altid_confirmation
chmod 600 "$altid_target"
printf 'Password saved privately. Set ALTID_PKCS12_PASSWORD_FILE to: %s\n' "$altid_target"
