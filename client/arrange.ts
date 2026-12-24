import type { PluginWorkspaceLayout } from "@getpaseo/plugin/client";
import type { ExplorerPins } from "../shared/pins";

function explorerPane(layout: PluginWorkspaceLayout) {
  return layout.get().panes.find((pane) => pane.kind === "explorer");
}

/** The Explorer's tabs in the order on screen, or none while it is hidden. */
function explorerTabs(layout: PluginWorkspaceLayout) {
  const { tabs } = layout.get();
  return (explorerPane(layout)?.tabIds ?? []).flatMap(
    (id) => tabs.find((tab) => tab.id === id) ?? [],
  );
}

/** Closing is asynchronous, and opening a tab that is still closing would only find the old one. */
async function closeAll(layout: PluginWorkspaceLayout, tabIds: string[]) {
  if (tabIds.length === 0) return;
  tabIds.forEach((id) => layout.close(id));
  const isOpen = () => layout.get().tabs.some((tab) => tabIds.includes(tab.id));
  await new Promise<void>((resolve) => {
    if (!isOpen()) return resolve();
    const done = () => {
      clearTimeout(timer);
      stop();
      resolve();
    };
    const timer = setTimeout(done, 2000);
    const stop = layout.subscribe(() => {
      if (!isOpen()) done();
    });
  });
}

/**
 * Makes a visible Explorer match the pins. Returns false when a pinned tab could not be opened,
 * because its plugin has not loaded yet or is not installed.
 *
 * It runs synchronously when the tabs already match, so an action that opens the Explorer on a given
 * tab, such as Reveal in Files, selects that tab afterwards and wins.
 */
export async function arrange(layout: PluginWorkspaceLayout, settings: ExplorerPins) {
  const { pins, startOnFirst } = settings;
  const before = explorerTabs(layout);
  const lastUsed = before.find((tab) => tab.id === explorerPane(layout)?.activeTabId)?.panelId;

  const isPinned = (panelId: string) => pins.some((pin) => pin.panelId === panelId && pin.pinned);
  const isOff = (panelId: string) => pins.some((pin) => pin.panelId === panelId && !pin.pinned);

  // A pinned tab the user moved to the main area stays there.
  const elsewhere = new Set(
    layout
      .get()
      .tabs.filter((tab) => !before.includes(tab))
      .map((tab) => tab.panelId),
  );
  const wanted = pins
    .filter((pin) => pin.pinned && !elsewhere.has(pin.panelId))
    .map((pin) => pin.panelId);

  // Tabs cannot be moved within a pane. Keep those that already lead in order and reopen the rest.
  const present = before.filter((tab) => isPinned(tab.panelId));
  let inOrder = 0;
  while (inOrder < present.length && present[inOrder].panelId === wanted[inOrder]) inOrder += 1;

  const off = before.filter((tab) => isOff(tab.panelId) && !tab.modified);
  const misplaced = present.slice(inOrder).filter((tab) => !tab.modified);
  const opening = wanted.slice(inOrder);
  let complete = true;
  if (off.length > 0 || misplaced.length > 0 || opening.length > 0) {
    // Open a missing first tab before closing, so the Explorer is never left empty.
    const openTab = (panelId: string) => {
      try {
        layout.open({ panelId }, { placement: { type: "explorer" }, intent: "background" });
      } catch {
        complete = false;
      }
    };
    if (inOrder === 0 && opening.length > 0 && !present.some((tab) => tab.panelId === opening[0])) {
      openTab(opening[0]);
    }
    // If its plugin is missing, the tabs that are off stay. They may be what it stands in for, as
    // Files+ does for Files.
    const closing = complete ? [...off, ...misplaced] : misplaced;
    await closeAll(
      layout,
      closing.map((tab) => tab.id),
    );
    opening.forEach(openTab);
  }

  // Focusing a tab shows the Explorer, which the user may have hidden meanwhile.
  const after = explorerTabs(layout);
  const last = startOnFirst ? undefined : after.find((tab) => tab.panelId === lastUsed);
  const first = wanted.flatMap((panelId) => after.find((tab) => tab.panelId === panelId) ?? [])[0];
  const selected = last ?? first;
  if (selected) layout.focus(selected.id);
  return complete;
}
