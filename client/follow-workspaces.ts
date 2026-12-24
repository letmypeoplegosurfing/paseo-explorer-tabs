import type {
  PluginClientContext,
  PluginLayoutTab,
  PluginWorkspaceLayout,
} from "@getpaseo/plugin/client";
import { type ExplorerPins, explorerPinsWatch } from "../shared/pins";
import { arrange } from "./arrange";

const RETRY_MS = 1000;
const MAX_RETRIES = 5;

/** Applies the pins each time the Explorer of one workspace opens. */
function followExplorer(layout: PluginWorkspaceLayout, pins: () => ExplorerPins) {
  let wasVisible = false;
  let running = false;
  let retry: ReturnType<typeof setTimeout> | undefined;

  const apply = (retries: number) => {
    clearTimeout(retry);
    if (running) return;
    running = true;
    arrange(layout, pins())
      .then((complete) => {
        // At startup another plugin may load later than this one.
        if (!complete && retries > 0) retry = setTimeout(() => apply(retries - 1), RETRY_MS);
      })
      .catch((error: unknown) => console.warn("[paseo-explorer-tabs]", error))
      .finally(() => {
        running = false;
      });
  };
  const check = () => {
    const isVisible = layout.get().panes.some((pane) => pane.kind === "explorer");
    const opened = isVisible && !wasVisible;
    // Set first: arranging the tabs changes the layout and calls this again.
    wasVisible = isVisible;
    if (opened) apply(MAX_RETRIES);
    if (!isVisible) clearTimeout(retry);
  };
  const unsubscribe = layout.subscribe(check);
  check();
  return {
    layout,
    pinsChanged() {
      wasVisible = false;
      check();
    },
    stop() {
      clearTimeout(retry);
      unsubscribe();
    },
  };
}

export interface WorkspaceFollower {
  /** The tabs open in any workspace of the host. */
  openTabs(): PluginLayoutTab[];
  stop(): void;
}

/** Follows every workspace of the host, including ones created later. */
export function followWorkspaces(client: PluginClientContext): WorkspaceFollower {
  const followed = new Map<string, ReturnType<typeof followExplorer>>();
  let pins: ExplorerPins | null = null;
  let stopped = false;
  let release: (() => unknown) | undefined;

  const follow = (id: string) => {
    if (stopped || followed.has(id)) return;
    followed.set(
      id,
      followExplorer(client.workspaceLayout(id), () => pins as ExplorerPins),
    );
  };
  const unfollow = (id: string) => {
    followed.get(id)?.stop();
    followed.delete(id);
  };

  const start = async () => {
    const directory = await client.paseo.workspaces.list({ subscribe: {} });
    release = () => directory.subscription.release();
    if (stopped) return void release();
    directory.subscription.subscribe({
      snapshot: ({ entries }) => entries.forEach((workspace) => follow(workspace.id)),
      update(message) {
        if (message.type !== "workspace_update") return;
        if (message.payload.kind === "remove") unfollow(message.payload.id);
        else follow(message.payload.workspace.id);
      },
    });
    directory.entries.forEach((workspace) => follow(workspace.id));
  };

  const stopPins = client.subscribe(explorerPinsWatch, {}, (next) => {
    const isFirst = pins === null;
    // A reconnect sends the same pins again; that must not rearrange an open Explorer.
    const isSame = JSON.stringify(pins) === JSON.stringify(next);
    pins = next;
    if (isFirst) {
      start().catch((error: unknown) => console.warn("[paseo-explorer-tabs]", error));
    } else if (!isSame) {
      followed.forEach((workspace) => workspace.pinsChanged());
    }
  });

  return {
    openTabs: () => [...followed.values()].flatMap(({ layout }) => layout.get().tabs),
    stop() {
      stopped = true;
      stopPins();
      void release?.();
      [...followed.keys()].forEach(unfollow);
    },
  };
}
