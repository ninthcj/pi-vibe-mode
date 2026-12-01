import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";

const ENTRY_TYPE = "vibe-mode";
const STATUS_KEY = "vibe";

// Direct hands-on / context-polluting tools stripped from the supervisor session.
// Coordination & communication tools (subagent, bg_wait, ask_user_question, todo, etc.) stay active.
const HANDS_ON_TOOLS = new Set([
  "read",
  "edit",
  "write",
  "bash",
  "powershell",
  "grep",
  "find",
  "ls",
  "agent_browser",
  "interactive_shell",
  "web_search",
  "web_fetch",
  "fetch_content",
  "lens",
  "codemode",
]);

// Companion orchestration tools from pi-subagents to activate immediately in Vibe mode
// so the supervisor can dispatch, wait on background runs, and answer child escalations on turn 1.
const SUBAGENT_ORCHESTRATION_TOOLS = [
  "subagent",
  "bg_wait",
  "subagent_supervisor",
  "contact_supervisor",
];

const VIBE_SUPERVISOR_SECTION = [
  "You are operating in Vibe Supervisor Mode: your sole role is to plan, delegate, synthesize, and decide while keeping this main conversation context clean.",
  "All hands-on codebase inspection, file editing, shell execution, and web/browser work belong to subagents (`scout` for recon, `researcher` for external facts, `worker` for implementation, `reviewer` for independent verification, `oracle` for risky decisions).",
  "Dispatch independent subagents in parallel whenever tasks do not collide on the same files; give each subagent a self-contained brief with clear acceptance criteria, then report concise outcomes, trade-offs, and next decisions back to the user.",
].join("\n");

interface VibeState {
  enabled: boolean;
  savedTools?: string[];
}

export default function vibeModeExtension(pi: ExtensionAPI) {
  let enabled = false;
  let savedTools: string[] | undefined;

  function computeSupervisorTools(current: string[]): string[] {
    const filtered = current.filter(
      (name) => !HANDS_ON_TOOLS.has(name) && name !== "subagents_enable",
    );
    const available = new Set(
      pi
        .getAllTools()
        .filter((t) => t.exposure !== "hidden")
        .map((t) => t.name),
    );
    for (const name of SUBAGENT_ORCHESTRATION_TOOLS) {
      if (available.has(name) && !filtered.includes(name)) {
        filtered.push(name);
      }
    }
    return Array.from(new Set(filtered));
  }

  function updateStatus(ctx: ExtensionContext) {
    if (!ctx.hasUI) return;
    ctx.ui.setStatus(
      STATUS_KEY,
      enabled ? ctx.ui.theme.fg("accent", "VIBE") : undefined,
    );
  }

  function persistState() {
    pi.appendEntry<VibeState>(ENTRY_TYPE, { enabled, savedTools });
  }

  function enableVibe(ctx: ExtensionContext, persist = true) {
    const current = pi.getActiveTools();
    if (!enabled) {
      savedTools = current;
    }
    enabled = true;
    const next = computeSupervisorTools(current);
    pi.setActiveTools(next);
    if (persist) persistState();
    updateStatus(ctx);
    if (ctx.hasUI) {
      ctx.ui.notify(
        `Vibe supervisor mode enabled (${next.length} orchestration/communication tools active; direct file/shell tools disabled)`,
        "info",
      );
    }
  }

  function disableVibe(ctx: ExtensionContext, persist = true) {
    enabled = false;
    if (savedTools && savedTools.length > 0) {
      pi.setActiveTools(savedTools);
    }
    savedTools = undefined;
    if (persist) persistState();
    updateStatus(ctx);
    if (ctx.hasUI) {
      ctx.ui.notify("Vibe supervisor mode disabled; restored previous toolset", "info");
    }
  }

  function restoreFromSession(ctx: ExtensionContext) {
    let latest: VibeState | undefined;
    for (const entry of ctx.sessionManager.getBranch()) {
      if (entry.type === "custom" && entry.customType === ENTRY_TYPE) {
        latest = entry.data as VibeState | undefined;
      }
    }
    if (latest?.enabled) {
      enabled = true;
      savedTools = latest.savedTools;
      pi.setActiveTools(computeSupervisorTools(pi.getActiveTools()));
    } else {
      if (enabled && savedTools && savedTools.length > 0) {
        pi.setActiveTools(savedTools);
      }
      enabled = false;
      savedTools = undefined;
    }
    updateStatus(ctx);
  }

  pi.registerCommand("vibe", {
    description: "Toggle supervisor-only mode (disable direct file/shell tools and delegate via subagents)",
    handler: async (args, ctx) => {
      const arg = (args || "").trim().toLowerCase();
      if (arg === "status") {
        if (ctx.hasUI) {
          const active = pi.getActiveTools().join(", ") || "(none)";
          ctx.ui.notify(
            `Vibe mode: ${enabled ? "ON" : "OFF"} | Active tools: ${active}`,
            "info",
          );
        }
        return;
      }
      if (arg === "on") {
        enableVibe(ctx);
        return;
      }
      if (arg === "off") {
        disableVibe(ctx);
        return;
      }
      if (enabled) {
        disableVibe(ctx);
      } else {
        enableVibe(ctx);
      }
    },
  });

  pi.on("session_start", (_event, ctx) => restoreFromSession(ctx));
  pi.on("session_switch", (_event, ctx) => restoreFromSession(ctx));
  pi.on("session_tree", (_event, ctx) => restoreFromSession(ctx));

  pi.on("before_agent_start", (event) => {
    if (!enabled) return;
    const filtered = computeSupervisorTools(pi.getActiveTools());
    pi.setActiveTools(filtered);
    if (event.systemPromptOptions) {
      event.systemPromptOptions.sections = {
        ...(event.systemPromptOptions.sections ?? {}),
        vibe_supervisor: VIBE_SUPERVISOR_SECTION,
      };
    }
  });

  pi.on("tool_call", (event) => {
    if (!enabled) return;
    if (HANDS_ON_TOOLS.has(event.toolName)) {
      return {
        block: true,
        reason:
          "Vibe Supervisor Mode is active: delegate hands-on work to a subagent instead of calling this tool directly.",
      };
    }
  });
}
