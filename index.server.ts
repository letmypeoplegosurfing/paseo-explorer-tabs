import type { PluginServerContext } from "@getpaseo/plugin/server";
import { explorerPins, explorerPinsWatch } from "./shared/pins";

export default function contribute(server: PluginServerContext) {
  const settings = server.registerSettings(explorerPins);
  server.handle(explorerPinsWatch, async (_input, { push }) => {
    const send = (state: Awaited<ReturnType<typeof settings.read>>) => {
      if (state.status === "ready") void push(state.values);
    };
    const stop = settings.subscribe(send);
    send(await settings.read());
    return stop;
  });
  return () => {};
}
