import type { PluginClientContext, PluginSurfaceProps } from "@getpaseo/plugin/client";
import { followWorkspaces } from "./client/follow-workspaces";
import { messages } from "./client/messages";
import { SettingsScreen } from "./client/settings-screen";

export default function contribute(client: PluginClientContext) {
  const follower = followWorkspaces(client);
  client.addSettingsScreen({
    id: "tabs",
    title: messages.message("pinned"),
    icon: "PanelRight",
    Component: (props: PluginSurfaceProps) => <SettingsScreen {...props} follower={follower} />,
  });
  client.addCommandCenterItem({
    id: "configure",
    title: messages.message("configure"),
    icon: "PanelRight",
    context: "global",
    keywords: ["explorer", "tabs", "pin", "탐색기", "탭", "고정"],
    onSelect({ openSettings }) {
      openSettings("tabs");
    },
  });
  return () => follower.stop();
}
