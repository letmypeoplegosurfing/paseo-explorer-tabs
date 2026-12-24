Explorer Tabs lets you decide which tabs the Explorer, the panel on the right, opens with and in what order. It works like the settings for the sidebar.

In the plugin's settings:

- Switch a tab on to pin it. A pinned tab is opened whenever the Explorer opens and it is missing.
- Switch a tab off to keep it out. It is closed when the Explorer opens.
- Use the arrows to set the order.
- Add a tab of any other plugin. Paseo does not tell plugins which panels exist, so open the tab once in a workspace and it appears under "Open tabs".

Tabs that are not in the list are left alone. A tab with unsaved work is never closed. Tabs that show one particular thing, such as a file, a terminal or an agent, cannot be pinned.

By default the list has Files+ (from the `paseo-files-plus` plugin) and Changes on, and the built-in Files and Pull request off. Tabs of plugins that are not installed are skipped. If the first tab in the list is one of them, tabs that are off stay open, so you keep the built-in Files without Files+.

Putting tabs in order closes and reopens the ones that are out of place, which resets what they show, such as expanded folders. This only happens when the order differs from the list.

The list is saved on the host and applies to all of its workspaces. Nothing is sent elsewhere.
