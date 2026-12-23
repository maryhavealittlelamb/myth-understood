# Myth Understood

A community mythology encyclopedia. Read about gods, creatures, heroes, stories, places and artifacts, and help improve the entries with sources.

**[Visit the live site](https://maryhavealittlelamb.github.io/myth-understood/)**

![Myth Understood home page](docs/screenshot.png)

## Features

- Interactive map of nine collections: Egyptian, Aztec, Celtic, Hindu, Yoruba, Philippine, Greek, Norse and Japanese
- Search, category filters and side-by-side comparison
- Pronunciation guides, connected figures, bookmarks and a myth of the day
- Suggested edits and new entries, checked by the community and approved by a moderator
- Reporting tools and [community guidelines](COMMUNITY_GUIDELINES.md)
- Open JSON data

## Built with

React, Vite, Supabase (sign-in and database), d3-geo, Lucide icons and GitHub Pages.

## Run it locally

Requires Node.js 20 or newer.

```bash
git clone https://github.com/maryhavealittlelamb/myth-understood.git
cd myth-understood
npm install
npm run dev
```

The app reads Supabase settings from `src/config.js`. Leave both values empty to run it read-only from the JSON files.

## Data

| Path | Contents |
| --- | --- |
| `api/index.json` | List of collections |
| `api/{id}.json` | Entries in one collection, such as `api/greek.json` |

Approved changes reach these files after a maintainer runs `node scripts/export.js` and pushes.

## Contributing

Use **Add** or **Edit entry** on the live site, or open a pull request. Read [CONTRIBUTING.md](CONTRIBUTING.md) and the [community guidelines](COMMUNITY_GUIDELINES.md) first.

## A note on accuracy

Entries are short introductions, not official versions. Many stories differ between communities, and some traditions are living religions. Corrections with sources are welcome.

## License

- Code: MIT
- Entry text: CC BY-SA 4.0
- Images keep their own licenses, shown on each entry

See [LICENSE](LICENSE).

## Acknowledgements

Built with AI assistance. Pronunciations are approximate.
