# Explorer Tabs

Choose which tabs the Explorer of [Paseo](https://paseo.sh) always opens with, and in what order. Tabs of any plugin can be pinned.

![Explorer Tabs](assets/settings.png)

What it does, its settings and its limits are described in [OVERVIEW.md](OVERVIEW.md).

## Install

Needs Paseo 0.22.4 or later.

```bash
paseo plugin install github:letmypeoplegosurfing/paseo-explorer-tabs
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
