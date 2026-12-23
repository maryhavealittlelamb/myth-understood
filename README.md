# Myth Understood

An open mythology encyclopedia: a web app to read it and a JSON API to share it.

Current collections: Egyptian, Aztec, Celtic (Irish and Welsh), Hindu, Yoruba, Philippine, Greek, Norse and Japanese.

## Run it

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

`npm run check` validates the entries. `npm run build` checks and builds the site into `dist/`.

## API

Read-only JSON, served with the site:

| Path | Returns |
| --- | --- |
| `api/index.json` | List of mythologies |
| `api/{id}.json` | Entries for one mythology, for example `api/yoruba.json` |

## Publish

1. Push this folder to a GitHub repository on the `main` branch.
2. In the repository, open Settings, then Pages, and set Source to **GitHub Actions**.
3. The included workflow builds and publishes the site. If the first run failed before step 2, run it again from the Actions tab.

## Roadmap

- More entries per mythology
- Page-level citations
- More mythologies
- Installable app (PWA)

## License

Code: MIT. Entry text in `public/api/`: CC BY-SA 4.0. See `LICENSE`.
