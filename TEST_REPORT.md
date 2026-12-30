# Test report — v2
- 14 original validation checks passed.
- 10 registry tests passed: source names, exact identifier matching, streamed CSV parsing, conflicting rows, malformed CSV, provider response identity, GLEIF authority filtering, provider error/sandbox handling, mocked local server route and safe CSV export.
- Desktop Chrome: 8 browser interaction checks passed.
- Simulated 390px mobile viewport: same 8 checks passed.
- Browser checks include actual File-object CSV import, seeded names, filtering, searching by registered name, mocked public online lookup, clearing and no horizontal overflow.
- Desktop result layout visually inspected.
- Internet DNS resolution was unavailable; public online lookup was tested with mocks only. No live provider credential available. No claim of complete MCA coverage or active status based on format alone.
