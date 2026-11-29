# pi-vibe-mode

[中文文档](./README.zh-CN.md)

A lightweight, toggleable **Supervisor-Only ("Vibe") Mode** extension for the [Pi](https://github.com/earendil-works/pi-coding-agent) coding agent, designed to pair cleanly with [`pi-subagents`](https://github.com/nicobailon/pi-subagents).

## Why

During long coding sessions, direct `read`, `grep`, `edit`, and `bash` outputs rapidly pollute the parent context window and trigger compaction loss.

`pi-vibe-mode` lets you flip the current Pi session into a pure supervisor with `/vibe`:
- **Physically removes hands-on tools** (`read`, `edit`, `write`, `bash`, `grep`, `find`, `ls`, browser/web/shell tools) from the parent session's active toolset, plus a `tool_call` hard-block safety net.
- **Activates `pi-subagents` orchestration tools immediately** (`subagent`, `bg_wait`, `subagent_supervisor`, `contact_supervisor`) and drops the lazy `subagents_enable` loader so turn 1 can delegate directly.
- **Preserves prompt cache** by injecting supervisor guidance via Pi's diffed `systemPromptOptions.sections` rather than replacing the full system prompt.
- **Session-scoped & child-safe**: state is persisted per session branch via `pi.appendEntry`. Fresh child sessions spawned by `pi-subagents` start with Vibe mode **off**, keeping full read/edit/bash capabilities.
- **Instant toggle**: run `/vibe` again to restore your exact previous toolset.

## Install

Requires [`pi-subagents`](https://github.com/nicobailon/pi-subagents) (or another subagent extension):

```bash
pi install npm:pi-subagents
pi install git:github.com/ninthcj/pi-vibe-mode
```

## Usage

- `/vibe` — toggle Supervisor Mode on/off
- `/vibe on` — enable Supervisor Mode
- `/vibe off` — disable Supervisor Mode and restore previous tools
- `/vibe status` — inspect current state and active tool list

When active, a `VIBE` badge appears in the status bar.

## License

MIT
