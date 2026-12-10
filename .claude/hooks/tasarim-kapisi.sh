#!/bin/bash
# Tasarım kapısı (ADR-0052; ilk hâli Fatih kararı 2026-12-09, retro madde 1): ekran dosyasına (src/ altında .tsx ya da
# .css; test dosyası hariç) yazmadan önce oturumda skill haritasının (docs/agents/skill-haritasi.md) Kapı sütunu
# "açar" olan skill'lerinden biri çağrılmış olmalı. Liste haritadan okunur; burada ikinci kez yazılmaz. Write, Edit
# ve dosyaya yazan Bash komutlarını denetler.
in=$(cat)
tool=$(jq -r '.tool_name' <<<"$in")
transcript=$(jq -r '.transcript_path // empty' <<<"$in")
# A subagent's call carries the main session's transcript_path and its own agent_id; the subagent's record is
# <session>/subagents/agent-<id>.jsonl. Only its own Skill call counts (ADR-0047 madde 4).
agent=$(jq -r '.agent_id // empty' <<<"$in")
[ -n "$agent" ] && transcript="${transcript%.jsonl}/subagents/agent-$agent.jsonl"
screen='src/[^"'\'' ]*\.(tsx|css)'

deny() {
  jq -n --arg r "$1" '{hookSpecificOutput:{hookEventName:"PreToolUse",permissionDecision:"deny",permissionDecisionReason:$r}}'
  exit 0
}

hits_screen=false
case "$tool" in
  Write|Edit|MultiEdit)
    path=$(jq -r '.tool_input.file_path // empty' <<<"$in")
    if grep -Eq "$screen\$" <<<"$path" && ! grep -Eq '\.test\.tsx$' <<<"$path"; then hits_screen=true; fi
    ;;
  Bash)
    cmd=$(jq -r '.tool_input.command // empty' <<<"$in")
    paths=$(grep -Eo "$screen" <<<"$cmd" | grep -Ev '\.test\.tsx$')
    # A redirect counts only when its target is a screen file; the other write forms name the file elsewhere.
    writes='sed -i|perl -[a-z]*i|tee |>>?[[:space:]]*["'\'']?[^ ]*src/[^ ]*\.(tsx|css)|open\([^)]*["'\'']w|writeFile|\.write\('
    if [ -n "$paths" ] && grep -Eq "$writes" <<<"$cmd"; then hits_screen=true; fi
    ;;
esac
[ "$hits_screen" = true ] || exit 0

harita_rel=docs/agents/skill-haritasi.md
harita="$(cd "$(dirname "$0")/../.." && pwd)/$harita_rel"
# Rows whose last cell is "açar"; every backticked lowercase name in them is a gate skill. JSON array, [] if unreadable.
allowed=$( { [ -f "$harita" ] && grep -E '\|[[:space:]]*açar[[:space:]]*\|[[:space:]]*$' "$harita"; } \
  | grep -Eo '`[a-z0-9-]+`' | tr -d '`' | sort -u | jq -R . | jq -sc .)
[ -n "$allowed" ] || allowed='[]'
list=$(jq -r 'join(", ")' <<<"$allowed")

# Only a real call counts: a Skill tool call by the agent (plugin prefix dropped), or a /<skill> the user typed. Text
# that merely mentions the name (this script, a grep) does not.
called_gate_skill() {
  [ -n "$transcript" ] && [ -f "$transcript" ] || return 1
  [ "$(jq -n --argjson ok "$allowed" 'first(inputs | (
      (select(.type == "assistant") | .message.content[]? | select(.type == "tool_use" and .name == "Skill")
        | .input.skill | strings | sub("^.*:"; "") | select(. as $s | $ok | index($s))),
      (select(.type == "user") | .message.content | (if type == "string" then . else (.[]? | select(.type == "text") | .text) end)
        | strings | select(startswith("<command-message>"))
        | capture("<command-name>/(?<n>[^<]+)</command-name>").n | sub("^.*:"; "") | select(. as $s | $ok | index($s)))
    ) | true) // false' "$transcript" 2>/dev/null)" = true ]
}
[ "$allowed" != '[]' ] && called_gate_skill && exit 0

[ "$allowed" = '[]' ] && deny "Tasarım kapısı: skill haritası okunamadı ($harita_rel); kapı kapalı kalır. Haritanın 'Adım → skill' tablosunda Kapı sütunu 'açar' olan satırları düzelt (ADR-0052)."
deny "Tasarım kapısı: ekran dosyasına (src/ altında .tsx ya da .css) yazmadan önce bu oturumda haritanın ekran skill'lerinden birini çağır: $list. Hangisi: $harita_rel 'Adım → skill' tablosu; yeni yüzey ve yeni görünüşte impeccable, Fatih'e göstermeden önce better-interface (ADR-0052)."
