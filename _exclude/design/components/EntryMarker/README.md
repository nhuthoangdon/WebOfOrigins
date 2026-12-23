# EntryMarker

The shape-and-colour code for entries, shared by the map, the Atlas, Ask AI answers, legends and illustrations. Shape carries the tier, so meaning never rests on colour alone:

| Shape | Tiers | Token |
| --- | --- | --- |
| Circle | Product | `node-product` |
| Hexagon | Ingredient | `node-ingredient` |
| Square | Source, raw material | `node-source` |
| Downward triangle | Industry | `node-industry` |
| Diamond | Concern / consequence / impact | `node-concern`, `node-consequence`, `node-impact` (get darker in that order) |

- `sustainable` refills any shape with `node-sustainable`, which differs in lightness from `node-source`, `node-industry` and `node-ingredient`, so the tier still shows through the shape.
- `hollow` (dashed outline on `stage`) marks an entry linked on one side only, or not linked yet. The database is still growing, so expect hollow entries.
- Markers are decorative next to a visible name. When a marker stands alone, pass `label`.
