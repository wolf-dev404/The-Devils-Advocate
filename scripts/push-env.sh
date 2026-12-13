#!/usr/bin/env bash
set -u

ENV_FILE="${1:-.env}"

if [ ! -f "$ENV_FILE" ]; then
  echo "Missing $ENV_FILE"
  exit 1
fi

while IFS= read -r line || [ -n "$line" ]; do
  line="${line%$'\r'}"

  case "$line" in
    ''|'#'*) continue ;;
  esac

  case "$line" in
    export\ *) line="${line#export }" ;;
  esac

  case "$line" in
    *=*) ;;
    *) continue ;;
  esac

  name="${line%%=*}"
  value="${line#*=}"
  name="$(printf '%s' "$name" | tr -d '[:space:]')"

  case "$name" in
    ''|*[!A-Za-z0-9_]*) echo "Invalid variable name, failed"; continue ;;
  esac

  case "$value" in
    \"*\") value="${value#\"}"; value="${value%\"}" ;;
    \'*\') value="${value#\'}"; value="${value%\'}" ;;
  esac

  vercel env rm "$name" production --yes >/dev/null 2>&1 || true

  if printf '%s' "$value" | vercel env add "$name" production >/dev/null 2>&1; then
    echo "$name ok"
  else
    echo "$name failed"
  fi
done < "$ENV_FILE"
