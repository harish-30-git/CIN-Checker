# CIN Checker — Chat Transcript

**Date:** 30 December 2026  
**Participants:** Harish (User), ChatGPT (Assistant)

> Export scope: User messages, assistant replies and progress updates from the visible conversation through the export request. Interactive cards, badges and evidence citations have been converted to portable Markdown; project files are referenced rather than embedded. Tool logs and internal messages are not included.

---

## 1. User — Initial project request

Act as a software engineer who builds the projects by yourself with the checkpoints and the modules to be completed one by one by coding, testing, debugging and correcting the code to the end where it will be perfect. Make the website to be easy in use and also to be simpler way to understand as well. I will give you a task of what should you be design and create the project by your own with the informations which you get.

## he task: build a CIN checker

Every Indian company has a 21-character Corporate Identity Number (CIN), for example L17110MH1973PLC019786. Every LLP has an LLPIN, for example AAA-1234. Build a web page where someone pastes a list of CINs and LLPINs, one per line, and gets back what each one means:

- Valid or not (and if not, exactly what is wrong)
- Company or LLP
- Listed or unlisted
- State
- Year of incorporation
- Company type (public, private, one-person company, government company, …)

Research the CIN format yourself.

and some key points to the task as well

- How clear and pleasant it is to use, the first time, with no instructions
- Layout, typography, spacing and colour
- How it looks and works on a phone as well as on a laptop
- What it shows when the input is empty, wrong, or very long

### Assistant — Progress updates

- I’ll build this as a complete, responsive web app, starting with CIN/LLPIN format research, then the validation engine, interface, and edge-case testing.
- The official CIN structure confirms six meaningful segments. LLPINs are different: their state and incorporation year cannot be decoded from the number itself, so the app will show those as unavailable rather than inventing details.
- The validation engine and responsive interface are built. I’m now testing malformed IDs, mixed batches, blank input, long lists, filtering, and CSV export before packaging the project.
- All 14 automated validator tests passed, including the 5,000-entry limit. I’m checking the actual browser interaction now, particularly the mobile layout and results controls.
- The browser checks passed at desktop size and a true 390px mobile viewport. I also visually inspected the layouts. I’m packaging the source and a standalone version that opens directly in a browser without installation.

### Assistant — Final response

# CIN Checker — Project completed ✅

Harish, I've developed the complete website from scratch, following a modular software engineering workflow: research, implementation, UI design, testing, debugging and packaging.

**CINchecker — Bulk CIN & LLPIN validation tool**  
**Status:** Completed and tested

**Ready-to-use website**

[cin-checker.html](https://chatgpt.com/library?file_id=libfile_fde3_f-1966680964308191890f7ed11ab4af87_c4934bccc5448191a67f36a53574714b&account_id=personal)

Open directly in Chrome or Edge. No installation required.

**Complete source code**

[cin-checker-source.zip](https://chatgpt.com/library?file_id=libfile_fde3_f-432ff6a75fc08191a3e1b2205d090f0d_c4934bccc5448191a67f36a53574714b&account_id=personal)

## 1. Features implemented

- Bulk validation of up to 5,000 identifiers.
- Automatic CIN and LLPIN identification.
- Listing status, state, incorporation year and company type extraction.
- Detailed, position-specific validation errors.
- Responsive desktop and mobile layouts.
- Example inputs, result filtering, search and pagination.
- CSV export.
- Client-side processing for data privacy.

## 2. Development checkpoints

| Module | Status |
|---|---|
| CIN and LLPIN research | Completed |
| Validation engine | Completed |
| State and company type mapping | Completed |
| UI/UX development | Completed |
| Responsive design | Completed |
| Error and edge-case handling | Completed |
| Automated testing and debugging | Passed |
| Source code packaging | Completed |

## 3. Research-backed CIN decoding

The validation engine follows the six-part CIN structure documented by the Ministry of Corporate Affairs. [MCA metadata](https://www.mcacdm.nic.in/docs/metadata.pdf); [ASI manual](https://des.delhi.gov.in/sites/default/files/DES/generic_multiple_files/asi_instruction_manual_1.pdf).

**Example:** L17110MH1973PLC019786

| Segment | Meaning | Decoded value |
|---|---|---|
| L | Listing status | Listed |
| 17110 | Industry code | 17110 |
| MH | State | Maharashtra |
| 1973 | Incorporation year | 1973 |
| PLC | Company type | Public limited company |
| 019786 | Registration number | 019786 |

For LLPINs, the website correctly indicates that state and incorporation year are not encoded in the identifier. [Format guide](https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/); [LLPIN guide](https://datagalactica.com/blog/llpin-number-format-check-india).

## 4. Testing results

| Test | Result |
|---|---|
| Validator tests | 14/14 passed |
| Desktop browser checks | 8/8 passed |
| Mobile viewport checks | 8/8 passed at 390px |
| Batch capacity tested | 5,000 identifiers |

## 5. Technology stack

I intentionally selected **HTML5, CSS3 and vanilla JavaScript** instead of a heavier framework because this application requires no backend, database or external dependencies.

The source package also includes the validation module, automated tests, build script, README, research references and testing report.

**Important limitation:** The application validates identifier format and decodes its information; it does not verify whether a company actually exists in the live MCA registry. Mobile testing was performed using a simulated mobile viewport, and CSV serialization was tested without intercepting the actual browser download.

The project is ready for local use or deployment to Vercel, Netlify or GitHub Pages.

---

## 2. User — Missing company name

I can't see the name of the company in the results

### Assistant

You're right, Harish. The current version **decodes the CIN but does not retrieve the registered company name**.

A company name is not encoded within its CIN or LLPIN. To retrieve it, we need to integrate a company registry data source, such as MCA master data or an authorized third-party API.

I suggest upgrading the project to include:

- Registered company or LLP name
- CIN/LLPIN
- Registration status (Active, Struck Off, etc.)
- Listing status
- State
- Year of incorporation
- Company type

We should also distinguish between two validation levels:

| Status | Meaning |
|---|---|
| Valid format | Identifier follows the expected structure. |
| Verified company | Identifier matches an actual registry record. |
| Not verified | Format is valid, but a registry match has not been confirmed. |
| Invalid | Identifier contains formatting errors. |

For the next version, I recommend integrating a reliable company data source so that the website becomes a **CIN and LLPIN checker with company lookup**, rather than just a format decoder.

---

## 3. User — Upgrade approval

Do that!

### Assistant — Progress updates

- I’ll extend the checker with company-name lookup, while keeping registry verification separate from format validation. I’ll first check which data sources are practical and reliable for this project.
- MCA provides downloadable master-data records, but its interactive portal uses CAPTCHA. I’ll support official CSV imports for bulk lookups and an optional authenticated API for live lookups, rather than bypassing CAPTCHA or guessing company names.
- I found a useful additional option: public LEI records can match some CINs and LLPINs without an API key, including your `AAA-1234` example. I’ll add that as a free online lookup, with clear coverage limits.
- The upgraded checker now displays sourced company and LLP names, matches imported CSV records, and includes both online lookup adapters. The 24 automated tests passed; I’m finishing browser tests and checking the revised results layout.

### Assistant — Final response

# CIN Checker v2 — Company name lookup added ✅

I've upgraded the website to display registered company and LLP names alongside their decoded information.

**CINchecker v2.0 — Company and LLP identification tool**  
**Status:** 24 automated tests passed

**Updated website:** [cin-checker-v2.html](https://chatgpt.com/library?file_id=libfile_fde3_f-1d7376bc8c6081919741ba34103c6505_c4934bccc5448191a67f36a53574714b&account_id=personal)

**Complete source code:** [cin-checker-v2-source.zip](https://chatgpt.com/library?file_id=libfile_fde3_f-119c42e6f1708191a96c947f9f100044_c4934bccc5448191a67f36a53574714b&account_id=personal)

## Example of the updated results

### Reliance Industries Limited

**CIN:** L17110MH1973PLC019786  
**Status:** Valid format — Public source match

| Field | Value |
|---|---|
| Entity | Company |
| Listing status | Listed |
| State | Maharashtra |
| Incorporation year | 1973 |
| Company type | Public Limited Company |
| Registration number | 019786 |

Source: [Reliance Industries' published company disclosure](https://www.ril.com/sites/default/files/reports/BRSR202526.pdf).

### Stride Industries Limited Liability Partnership

**LLPIN:** AAA-1234  
**Status:** Valid format — Public source match

| Field | Value |
|---|---|
| Entity | LLP |
| Listing status | Not applicable |
| State | Maharashtra |
| Incorporation year | 2010 |

Source: [Public LEI registration record](https://lei.bloomberg.com/leis/view/9845003DIGME84E41D20).

## New lookup methods

| Method | Purpose |
|---|---|
| Built-in sourced records | Immediately demonstrates five real companies and LLPs. |
| Public LEI lookup | Free online name lookup for entities with LEI records. |
| MCA CSV import | Bulk company-name matching using downloaded master data. |
| Authenticated API | Live company and LLP lookup using configured API credentials. |

## How to use

1. Open the updated HTML file.
2. Paste your CINs or LLPINs.
3. Click **Check identifiers**.
4. Click **Find names online** to search public LEI records.
5. Export the results, including company names, as a CSV.

## Testing status

| Testing module | Result |
|---|---|
| CIN/LLPIN validation | 14/14 passed |
| Registry lookup and data parsing | 10/10 passed |
| Desktop browser testing | 8/8 passed |
| Mobile browser testing | 8/8 passed |

**Current limitation:** The bundled records and CSV import work without any API key. The online integrations have been implemented and tested with mock responses, but actual network calls could not be verified in my execution environment. Comprehensive live MCA lookup requires a configured provider API key or MCA master-data files.

All setup instructions are included in the source package's README.

---

## 4. User — Open the website

Open the webbsite

### Assistant

I've opened **CIN Checker v2.0** in your default browser.

Click **Load examples → Check identifiers** to view the company names and their decoded details.

---

## 5. User — Export request

I want you to export this chat as markdown file and give me and also keep it in zip file as well

### Assistant — Progress update

I’ll export the conversation as a readable Markdown transcript and package that same file in a ZIP archive.

---

*End of transcript.*
