#!/bin/bash
# Tasarım kapısı (Fatih kararı 2026-12-09, retro madde 1): ekran dosyasına (src/ altında .tsx ya da .css; test
# dosyası hariç) yazmadan önce oturumda `impeccable` skill'i çağrılmış olmalı (AGENTS.md "Tasarım işi"). Prototip de
# ekran işidir. Write, Edit ve dosyaya yazan Bash komutlarını denetler.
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

# Only a real call counts: a Skill tool call by the agent, or a /impeccable the user typed. Text that merely mentions
# the name (this script, a grep) does not.
called_impeccable() {
  [ -n "$transcript" ] && [ -f "$transcript" ] || return 1
  [ "$(jq -n 'first(inputs | (
      (select(.type == "assistant") | .message.content[]? | select(.type == "tool_use" and .name == "Skill" and .input.skill == "impeccable")),
      (select(.type == "user") | .message.content | (if type == "string" then . else (.[]? | select(.type == "text") | .text) end)
        | strings | select(startswith("<command-message>") and contains("<command-name>/impeccable</command-name>")))
    ) | true) // false' "$transcript" 2>/dev/null)" = true ]
}
called_impeccable && exit 0

deny "Tasarım kapısı: ekran dosyasına (src/ altında .tsx ya da .css) yazmadan önce bu oturumda impeccable skill'ini çağır; DESIGN.md ve ADR'lere karşı karar ondan gelir (AGENTS.md 'Tasarım işi'). Prototip de ekran işidir: prototype skill'iyle kurulur."
