import { defineSettings, defineSubscription } from "@getpaseo/plugin";
import { z } from "zod";

const pinSchema = z.object({
  /** Qualified, such as `paseo/changes` or `my-plugin/review`. */
  panelId: z.string(),
  /** The tab's title when it was added, for while no such tab is open. */
  title: z.string(),
  /** On: opened with the Explorer. Off: closed when the Explorer opens. */
  pinned: z.boolean(),
});

const schema = z.object({
  /** In the order they appear in the Explorer. */
  pins: z.array(pinSchema).default([
    { panelId: "paseo-files-plus/files", title: "Files+", pinned: true },
    { panelId: "paseo/files", title: "Files", pinned: false },
    { panelId: "paseo/changes", title: "Changes", pinned: true },
    { panelId: "paseo/pull-request", title: "Pull request", pinned: false },
  ]),
  /** Select the first pinned tab each time the Explorer opens, instead of the one used last. */
  startOnFirst: z.boolean().default(true),
});

export type Pin = z.infer<typeof pinSchema>;
export type ExplorerPins = z.infer<typeof schema>;

export const explorerPins = defineSettings({
  id: "explorer-pins",
  scope: "host",
  version: 1,
  schema,
});

/** Sends the saved pins at once and again after each change. */
export const explorerPinsWatch = defineSubscription({
  name: "explorer-pins.watch",
  input: z.object({}),
  event: schema,
});
