# Source register

Keep originals in their approved systems. Exclude credentials, raw emails, private customer records and unnecessary media. Add one stable ID per approved source system or scoped collection you read, such as GMAIL, GRANOLA and DRIVE. A completed check with no matching records may use the scoped account, folder or search itself as the pointer, with the result "checked; no matching records". Use letters, digits, dots, underscores or hyphens, starting with a letter.

| Source ID | System / owner scope | Dated title and version | Authorized pointer | Coverage / limits | Evidence status |
|---|---|---|---|---|---|
| [Pending] | [Unknown] | [Unknown] | [Unknown] | [Unknown] | [Unknown] |

Use each collection ID as a key in [checkpoint.json](../checkpoint.json) under `cursors`. To cite individual documents separately, add their rows and an optional `Cursor` column naming the collection whose cursor tracks them; leave that cell empty on collection rows. Existing packs may keep one cursor per document. Record unavailable or excluded sources there and in the log without citing them as evidence. Keep these fields for each source.

| Field | What to record |
|---|---|
| coverage | complete, partial, failed, unavailable, excluded or pending |
| lastSuccessfulCursor | Last fully covered and verified position, initially null |
| attemptedCutoff | Bounded end of the attempted read, null before an attempt |
| pending | Error, limit or next step for a held source, otherwise null |
| verifiedRevision | Saved revision supporting the last successful cursor, initially null |
| pendingItems | Optional list of nonsecret descriptions of individual unreadable items and why to retry them |

Keep positions nonsecret. Store a stable timestamp or record ID if a provider's token grants access. Keep the previous cursor and revision together until verification succeeds. If a whole source fails or pagination is incomplete, hold that source and continue with others. If only an individual item cannot be read, record it in `pendingItems` and retry later; the source may be complete if everything else was covered.

For a new source, copy this blank record under its own ID in `cursors`. Fill in the pending reason before saving.

```json
{
  "coverage": "pending",
  "lastSuccessfulCursor": null,
  "attemptedCutoff": null,
  "pending": null,
  "verifiedRevision": null
}
```
