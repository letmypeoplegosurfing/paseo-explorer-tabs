import {
  type PluginLayoutTab,
  type PluginSurfaceProps,
  useSettings,
  useTranslation,
} from "@getpaseo/plugin/client";
import {
  Icon,
  Loading,
  SettingsAction,
  SettingsCard,
  SettingsRow,
  SettingsSection,
  SettingsSwitch,
} from "@getpaseo/plugin/client/ui";
import { useEffect, useState } from "react";
import { Pressable, Switch, Text, View } from "react-native";
import { type ExplorerPins, explorerPins, type Pin } from "../shared/pins";
import type { WorkspaceFollower } from "./follow-workspaces";
import { messages } from "./messages";

/** Tabs that no plugin can open. */
const NOT_OPENABLE = ["paseo/new_tab", "paseo/draft", "paseo/setup"];

/** One entry per panel that could be pinned and is not in the list yet. */
function addable(tabs: PluginLayoutTab[], pins: Pin[]): PluginLayoutTab[] {
  const known = new Set([...NOT_OPENABLE, ...pins.map((pin) => pin.panelId)]);
  return tabs.filter((tab) => {
    // A tab with params shows one particular thing, such as a file, and fits one workspace only.
    const isGeneral = Object.values(tab.params).every((value) => value === undefined);
    if (known.has(tab.panelId) || !isGeneral || !tab.locations.includes("explorer")) return false;
    known.add(tab.panelId);
    return true;
  });
}

function useOpenTabs(follower: WorkspaceFollower): PluginLayoutTab[] {
  const [tabs, setTabs] = useState(() => follower.openTabs());
  useEffect(() => {
    // After a reload of the app, the workspaces arrive later than this screen.
    const timer = setInterval(() => setTabs(follower.openTabs()), 1000);
    return () => clearInterval(timer);
  }, [follower]);
  return tabs;
}

export function SettingsScreen({
  theme,
  follower,
}: PluginSurfaceProps & { follower: WorkspaceFollower }) {
  const { t } = useTranslation(messages);
  const settings = useSettings(explorerPins);
  const openTabs = useOpenTabs(follower);
  if (settings.status === "loading") return <Loading />;
  if (settings.status !== "ready") {
    return (
      <SettingsCard>
        <SettingsAction
          label={settings.error}
          actionLabel={t("reset")}
          onPress={() => void settings.reset()}
        />
      </SettingsCard>
    );
  }

  const { values, revision, saving, saveError } = settings;
  const { pins } = values;
  const save = (change: Partial<ExplorerPins>) =>
    void settings.save({ ...values, ...change }, revision);
  const move = (index: number, by: -1 | 1) => {
    const next = [...pins];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    save({ pins: next });
  };
  const titleOf = ({ panelId, title }: Pin) => {
    if (panelId === "paseo/files") return t("files");
    if (panelId === "paseo/changes") return t("changes");
    if (panelId === "paseo/pull-request") return t("pullRequest");
    return title;
  };
  const pluginOf = (panelId: string) => {
    const plugin = panelId.split("/")[0];
    return plugin === "paseo" ? undefined : plugin;
  };
  const arrow = (index: number, by: -1 | 1, title: string) => {
    const disabled = saving || pins[index + by] === undefined;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${t(by < 0 ? "moveUp" : "moveDown")}: ${title}`}
        disabled={disabled}
        onPress={() => move(index, by)}
        style={{ padding: 8, opacity: disabled ? 0.3 : 1 }}
      >
        <Icon
          name={by < 0 ? "ArrowUp" : "ArrowDown"}
          size={16}
          color={theme.colors.foregroundMuted}
        />
      </Pressable>
    );
  };
  const others = addable(openTabs, pins);

  return (
    <>
      <SettingsSection title={t("pinned")} info={t("pinnedHint")}>
        <SettingsCard>
          {pins.map((pin, index) => {
            const title = titleOf(pin);
            return (
              <SettingsRow key={pin.panelId} label={title} hint={pluginOf(pin.panelId)}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                  {arrow(index, -1, title)}
                  {arrow(index, 1, title)}
                  <Switch
                    // React Native for web colours the thumb of a switch that is on separately.
                    {...{ activeThumbColor: "#fff" }}
                    thumbColor="#fff"
                    accessibilityLabel={title}
                    value={pin.pinned}
                    disabled={saving}
                    trackColor={{ true: theme.colors.accent, false: theme.colors.border }}
                    onValueChange={(pinned) =>
                      save({
                        pins: pins.map((other) => (other === pin ? { ...pin, pinned } : other)),
                      })
                    }
                  />
                </View>
              </SettingsRow>
            );
          })}
        </SettingsCard>
      </SettingsSection>
      <SettingsSection title={t("open")} info={t("openHint")}>
        <SettingsCard>
          {others.length === 0 ? (
            <SettingsRow label={t("openEmpty")} hint={t("openHint")} />
          ) : (
            others.map(({ panelId, title }) => (
              <SettingsAction
                key={panelId}
                label={title}
                hint={pluginOf(panelId)}
                actionLabel={t("add")}
                disabled={saving}
                onPress={() => save({ pins: [...pins, { panelId, title, pinned: true }] })}
              />
            ))
          )}
        </SettingsCard>
      </SettingsSection>
      <SettingsSection title={t("opening")}>
        <SettingsCard>
          <SettingsSwitch
            label={t("startOnFirst")}
            hint={t("startOnFirstHint")}
            value={values.startOnFirst}
            disabled={saving}
            onValueChange={(startOnFirst) => save({ startOnFirst })}
          />
        </SettingsCard>
      </SettingsSection>
      {saveError ? <Text style={{ color: theme.colors.statusDanger }}>{saveError}</Text> : null}
    </>
  );
}
