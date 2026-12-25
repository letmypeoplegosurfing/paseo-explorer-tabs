# Explorer Tabs

**Stop reopening the same tabs.** Pick your tabs once, and the Explorer of [Paseo](https://paseo.sh) opens with them in your order, in every workspace.

![The Explorer with the pinned tabs Files+ and Changes](assets/explorer.png)

- **Your order, every time.** Files first, changes second, or the other way round.
- **Any plugin's tab can be pinned,** not only the built-in ones.
- **Hide what you do not use.** Tabs that are switched off are closed when the Explorer opens.
- **Unsaved work is safe.** A tab with unsaved changes is never closed.

It goes well with [Files+](https://github.com/letmypeoplegosurfing/paseo-files-plus), which can take the place of the built-in Files tab.

Everything it does, and its limits: [OVERVIEW.md](OVERVIEW.md).

## Install

Needs Paseo 0.22.4 or later.

```bash
paseo plugin install letmypeoplegosurfing/explorer-tabs
```

Plugins are trusted code: the server part runs without a sandbox on the machine of the Paseo daemon.

## Develop

```bash
git clone https://github.com/letmypeoplegosurfing/paseo-explorer-tabs
cd paseo-explorer-tabs
npm install
npm run typecheck
paseo plugin install "$PWD"
```

Run `paseo plugin reload paseo-explorer-tabs` after a change.
