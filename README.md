# CIN Checker v2 — Company name lookup

## Run in seconds
Open cin-checker-v2.html (portable single-file build) or index.html in the extracted source folder. Select **Load examples**, then **Check identifiers**. Five sourced names are bundled, including Reliance Industries, Infosys, TCS, Stride Industries LLP and PwC Services LLP. These are sourced snapshots, not a live MCA verification.

## Find names for your own IDs
### Option A — Free online lookup
Paste your identifiers, check them, and click **Find names online**. It queries the public GLEIF Legal Entity Identifier (LEI) index by exact registration number, then independently checks the returned registration authority is India's MCA (RA000394) and the returned ID exactly matches. The index only covers entities with an LEI. A miss, expired or inactive LEI is not proof of missing MCA registration. At most 25 unique IDs per online request; explicit user confirmation before sending them. LEI entity status is labelled as such and is not MCA filing status.

### Option B — Full offline/bulk lookup from data
Visit https://mcacdm.nic.in/company-master-details; select Company Master Details or LLP Master Details; complete the site's CAPTCHA manually and download a state-wise CSV. The Government Open Data site also provides company master data at https://data.gov.in/catalog/company-master-data. Extract any ZIP first. Import one or multiple UTF-8 CSV files using the website. Paste IDs and click Check identifiers; files are scanned as streams locally and only matching records retained. It supports common MCA column headers like CIN, LLPIN, CompanyName, LLPName, CompanyStatus, CompanyStateCode and DateOfIncorporation. If an export uses unusual headers, rename the identifier and name columns to CIN/LLPIN and CompanyName/LLPName. Do not invent missing fields. Imported records are explicitly labeled, and absent IDs remain unverified. Max 500 MB per CSV, 5,000 input IDs per batch. Conflicting names are reported rather than silently choosing a value.

### Option C — Optional authenticated live provider
Obtain a Verizol API key directly from the provider (check their latest terms/credits). Run the local server with Node.js 22+:

PowerShell:
    $env:VERIZOL_API_KEY="YOUR_KEY"
    npm start

macOS/Linux:
    VERIZOL_API_KEY="YOUR_KEY" npm start

Open http://127.0.0.1:3000. Paste IDs, check, then click **Live lookup** and confirm. At most 25 unique IDs per request. Provider calls can consume credits; live lookup is never run automatically. The key stays in the backend environment and is never embedded in frontend files or sent to the browser. Test keys starting vz_test are labelled sandbox rather than live verified. Keep the local server bound to loopback; production deployment would require authentication, rate limits, and secure secret management.

## Validation and provenance
Format validity, source matches, LEI matches, and authenticated provider responses are separate. Company/LLP names are not encoded in IDs. An unavailable API, a missing CSV row, or an LEI miss must not be treated as invalid registration. LLP state/year can be filled from a source only if available. The original format checks remain in place.

## Developer workflow
- npm test: 14 validation and 10 registry/adapter tests, including local mock server requests.
- npm run build: create portable HTML (all CSS and JS embedded).
- npm start: serve source and enable live lookup only if a key is configured.
- No dependencies or API keys required for local format checks or CSV lookup.

## Deploy to GitHub Pages
The repository includes a GitHub Actions workflow that publishes the static checker from `main`. Push to `main`, then check the **Actions** tab for the deployment; the published URL appears in the workflow's deployment job and under **Settings → Pages**.

GitHub Pages supports the browser-based checker, bundled examples, CSV import, and public LEI lookup. It does not run the optional Verizol API server. That server is deliberately restricted to local access; do not expose it directly or put an API key in frontend code.

## Core data sources
- MCA format metadata: https://www.mcacdm.nic.in/docs/metadata.pdf
- MCA CSV portal: https://mcacdm.nic.in/company-master-details
- Open Government Data master data: https://data.gov.in/catalog/company-master-data
- GLEIF public API: https://www.gleif.org/en/lei-data/gleif-api/
- Verizol API: https://verizol.ai/mca-data-api ; https://verizol.ai/llpAPI
- Individual publication/source links are embedded beside each bundled record.
- AAA-1234 source: https://lei.bloomberg.com/leis/view/9845003DIGME84E41D20 ; corroborated by https://www.tofler.in/stride-industries-limited-liability-partnership/company/AAA-1234

## Test limitations
GLEIF endpoint calls and authenticated provider calls use mock responses in automated tests. This runtime could not resolve the public API hostname, and no private provider key was available. Actual online access/credentials are therefore not verified. No full MCA dataset is bundled. CSV import and bundled source lookup are fully local.
