# Source register

Keep originals in their approved systems. Exclude credentials, raw emails, private customer records and unnecessary media. Add one stable ID per scoped source you read. Use letters, digits, dots, underscores or hyphens, starting with a letter.

| Source ID | System / owner scope | Dated title and version | Authorized pointer | Coverage / limits | Evidence status |
|---|---|---|---|---|---|
| [Pending] | [Unknown] | [Unknown] | [Unknown] | [Unknown] | [Unknown] |

Use each ID as a key in [checkpoint.json](../checkpoint.json) under `cursors`. Record unavailable or excluded sources there and in the log without citing them as evidence. Keep these fields for each source.

| Field | What to record |
|---|---|
| coverage | complete, partial, failed, unavailable, excluded or pending |
| lastSuccessfulCursor | Last fully covered and verified position, initially null |
| attemptedCutoff | Bounded end of the attempted read, null before an attempt |
| pending | Error, limit or next step for a held source, otherwise null |
| verifiedRevision | Saved revision supporting the last successful cursor, initially null |

Keep positions nonsecret. Store a stable timestamp or record ID if a provider's token grants access. Keep the previous cursor and revision together until verification succeeds.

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
