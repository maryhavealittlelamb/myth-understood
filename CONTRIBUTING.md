# Contributing

Corrections and new entries are welcome through pull requests.

## Entry format

Add an object to the right file in `public/api/`:

```json
{
  "id": "lowercase-with-hyphens",
  "name": "Name",
  "culture": "Specific culture, such as Irish or Welsh",
  "type": "deity, creature, hero, story, place or artifact (pick one)",
  "summary": "One or two sentences in your own words.",
  "description": "A short paragraph with more detail.",
  "tags": ["water"],
  "sources": ["Author, Title (year), page or chapter"]
}
```

## Rules

- Write in your own words. Do not paste text from books or websites.
- Cite at least one reliable source that you have checked. Add the page or chapter.
- Say when tellings differ.
- Treat living religions, such as Hindu and Yoruba traditions, with respect.

## New mythology

Create `public/api/your-id.json`, then add it to `public/api/index.json`.

Run `npm run check` before opening a pull request.

By contributing, you agree that code is released under MIT and entry text under CC BY-SA 4.0.
