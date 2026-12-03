# Vehicle Maintenance Tracker — Plan

> **When:** Week 3 (Sections 1–2), Week 4 (Sections 3–4)  
> **Owner:** DeLorean Wiggins — Architecture Lead, Plan  
> **Version:** 0.14 review draft — December 2, 2026  
> **Status:** Week 7 session, navigation and persistence proposals, cross-reviewed against Kaleb’s December 1 Tasks and Style Guide fixes. Team decisions, dated re-approval, remaining owner fixes and a fresh re-run are pending.  
> **Approved on:** Pending  
> **Approved by:** DeLorean Wiggins — pending; Nasif Rahman — pending; Michal Broniek — pending; Kaleb Edwards — pending.  
> **Done when:** every item in the SVC Self-Check is true.  
> **Filled-in Example:** `docs/examples/plan-example.md`

**Basis:** Specification v1.0 after merged PR #5 (R1–R34), Data & API Design v1.0 Sections 0–4, the current Style Guide, and Tasks including the Week 6 gap log committed as `5039870` on November 26. Michal merged Plan v0.12 in PR #7 on November 29 (Eastern); its ownership-filter and validation-phase clarifications are now on main. Tasks and Style Guide were cross-reviewed against Kaleb’s December 1 (Eastern) commit `e10ed51`; completed corrections are credited below. This revision requires new review. The product supports one car per driver and phone/password account access. Q1–Q3 are recorded as resolved. Michal confirmed in #team-1 that historical maintenance is allowed and Q4 should be closed; the Spec still labels Q4 Open/ASSUMPTION, so he needs to record that answer. Feature support and a merge do not establish whole-document approval.

## 1. Approach

The phone-friendly app lets a driver save one car, understand its upcoming maintenance, and record completed work. The course build uses made-up records and clearly labeled simulated accounts and storage. A shared data service follows Nasif's design for PostgreSQL via Supabase, so a later real backend can replace the simulation while keeping the same data and actions.

## 2. Key Decisions (ADRs)

These are architecture proposals for team review unless a source decision is explicitly identified. Product requirements remain in the Specification.

| ADR | Decision | Req IDs | Alternatives considered | Why this one |
|---|---|---|---|---|
| ADR-00 | **Course stack:** Vue, no build step; `collection-template` starter; simulated backend with JSON seed data and browser storage; GitHub Pages from the repository root. **Real database designed for:** PostgreSQL via Supabase, matching Nasif's Data & API Section 0. | R1, R4–R15, R24–R28, R32–R34; later R16–R23, R29–R31 | Real backend during this course; frontend build toolchain | Keeps the course build focused on validating the documents while preserving the relational design for implementation later. Browser storage gives up real authentication and cross-device persistence; this build does not call Supabase. |
| ADR-03 | Put maintenance calculation in the shared data service. First resolve the active driver's owned car; filter completions by that car's `id` and the selected schedule's `id` before selecting its most recent service. Follow resolved Q1: curated manufacturer-sourced intervals for supported make/model/year combinations; R8 for unsupported cars. Use the owned car's `initial_mileage + MaintenanceSchedule.interval_miles` until that car/task has a completion, then its most recent completion's mileage plus its interval. | R4, R5, R8, R10, R13; later R17 | Rules duplicated in screens; live outside schedule API | One ownership-scoped rule keeps the list and saved result consistent and prevents another car's service history from changing the due point. Curated coverage needs source checking and remains limited; using setup mileage assumes fresh service when history is missing. |
| ADR-04 | **Superseded proposal — replaced by ADR-05:** a simulated user picker alone was proposed before Q3 was resolved; it is no longer the planned product sign-in flow. | R13, R24–R28 | Real authentication during the course | Retained as decision history. A picker alone omits the phone/password journey now required by S1 and R24–R28. |
| ADR-05 | **Pending Michal and Nasif's review:** use the specified phone/password forms with a simulated account service, fabricated identities and designated demo credentials. Label the simulation. Follow Data & API Section 0's proposed on-screen reset code and in-app reminder log for later P2/P3 work. | R13, R24–R28; later R20–R22, R29–R31 | Picker-only interface; real authentication, SMS and email now | Exercises the specified journeys without collecting real credentials or relying on messaging providers. It requires more work than a picker and cannot establish real privacy or delivery; Michal must approve the affected simulation boundaries. |
| ADR-06 | Validate and save a completion through one data-service operation: add its history record, advance `Car.mileage` only if higher (R34), and derive the next due point. Show the R32 confirmation only after success. A rejected or failed save leaves all persisted records unchanged. | R9–R12, R32, R34 | Separate writes from each screen; a second mileage prompt | Prevents a history entry, odometer and success message from disagreeing. The simulation needs an all-or-nothing persistence boundary; the later real backend needs equivalent transaction behavior. |
| ADR-07 | **Historical maintenance confirmed by Michal in #team-1:** accept past-dated, lower-mileage completions under R33. Calculate each task's due point from its most recent service, not the record entered last; retain `Car.initial_mileage` and never reduce current `Car.mileage`. | R9–R12, R33, R34; later R18 | Reject all lower readings; let the last-entered record set the schedule | Lets drivers record earlier work without undoing newer service or lowering the odometer. Nasif still needs to specify historical ordering and same-date handling in the contracts; Michal needs to record the confirmed Q4 answer in the Spec. |
| ADR-08 | **Proposal — DeLorean, Nasif and Michal to review:** retain the specified phone/password journey; after account creation, obtain a session through the existing `POST /sessions`, keep only its `{token, driver_id}` in tab-scoped session storage, and route by the signed-in driver's saved-car result. Details below. | R1, R13, R24–R28 | In-memory session lost on reload; persistent sign-in across browser sessions; creation endpoint also returns a session | Reuses Nasif's current endpoints and supports reload during the demo. Tab-scoped simulated identity is not real authentication or cross-tab sign-out. Token and credential contracts still belong to Nasif, with Michal confirming the simulation. |
| ADR-09 | **Proposal — DeLorean and Nasif, with Michal's scope review:** implement ADR-06 in the single-writer course demo with one serialized browser-storage snapshot containing the existing entity collections. Validate and prepare a candidate copy, then replace one storage key once; publish the result only after that succeeds. Details below. | R1, R9–R13, R24, R32–R34 | Independent entity-key writes; IndexedDB transactions; real Supabase transactions | Avoids splitting a completion and mileage update across separate writes without adding a database library. It does not solve simultaneous writers in different tabs or establish production durability; those limits need explicit team acceptance. |

**Data handoff:** use the existing `Driver`, `Car`, `MaintenanceSchedule`, `MaintenanceCompletion` and `PasswordReset` names and fields from Data & API Design. Capture `Car.initial_mileage` from setup mileage without adding a fifth field (R2). Due values are calculated, not stored as a second source of truth. `data.js` is the proposed boundary between screens and the simulation. Nasif has now filled in Sections 3–4; use his documented methods and paths below. Where a response is only described in prose, Nasif must finish its exact shape before the build.

**Week 5 cross-review — November 22:** the paths below exist in Data & API Section 4, and Kaleb has added T0–T18 and all 23 P1 rows to Tasks Sections 1–2. Screen numbers refer to the stable inventory in Section 3 of this Plan; task IDs refer to Kaleb's backlog. Neither adds routes or endpoints.

| P1 Req IDs | Data & API entity / operation | Plan connection | Current task(s) |
|---|---|---|---|
| R24–R28 | `Driver`; `POST /drivers`, `POST /sessions` | ADR-05; screen 3 | T2, T3 |
| R1–R3 | `Car`; `POST /cars`, `GET /cars/me` | ADR-00; parts 1 and 4 | T1, T4 |
| R4, R5, R8 | `Car`, `MaintenanceSchedule`, `MaintenanceCompletion`; `GET /cars/:id/upcoming-maintenance` | ADR-03; parts 1–2 | T5, T6 |
| R6, R7 | `MaintenanceSchedule`; `GET /maintenance-tasks/:id` | Screen 5; its due display also uses the upcoming-list data | T7 |
| R9–R12, R32–R34 | `MaintenanceCompletion`, `Car`, `MaintenanceSchedule`; `POST /cars/:id/completions` | ADR-06/07; parts 1 and 6; response/read-back and ordering details remain below | T5, T8, T9, T10 |
| R13 | Driver ownership on `Car` and its completions; every Member operation | ADR-05; part 1 and every driver-data screen | T3, T6, T18 |
| R14, R15 | UI layout and visible labels; no separate stored entity or endpoint needed | Every screen/form, checked with the Style Guide | T2, T4, T6, T7, T8, T11 |

**Task cross-review for Kaleb:** all 23 P1 IDs now have mappings; task completion and cross-check approval remain pending. Current findings, including Kaleb’s December 1 fixes:

- **T8 and the R33 row:** make the existing R33 acceptance case explicit: on a car at 60,000, save an oil change dated 2026-06-01 at 55,000, retain current mileage and calculate due mileage from that service when no newer completion exists. Trace ADR-07 as well as ADR-06. Include the newer-service preservation case from R10/ADR-07 before accepting the completion journey.
- **T18 / phase wording:** Kaleb added R32–R34 to T18 and named Week 8 in T11 on December 1. Those corrections are present. T18 still appears after optional tasks in the displayed list; execute it before T12–T17 as this Plan requires. All 23 P1 acceptance tests must be checked before optional work in Week 8; Section 3 does not require those tests during Weeks 6–7. This records document changes, not test results.
- **Plan references:** T15's performance check maps to part 10 as well as screen 2. T16's reminder preferences map to screen 11, and T17's delivery/logging maps to part 12; part 10 is not a reminder screen.
- **Cross-check result:** its Plan v0.8 database finding is stale now that PR #6 is merged. The Plan on `main` specifies PostgreSQL via Supabase in ADR-00; Kaleb can update that finding after checking both documents. E7–E11 are already reflected below, with the limits of the prototype evidence retained.

Keep R14/R15 mapped to layout/label checks rather than inventing API calls. These are document-review findings, not task completions, test results or approval.

**Review items before approval:**

- **Michal:** record the confirmed historical-maintenance answer in Q4 and update the R33 evidence reference. DeLorean has already requested this in #team-1, and Nasif acknowledged the request to align his mileage rules. No new vote on allowing historical maintenance is needed; formal document review is separate.
- **Nasif, with DeLorean's cross-review:** Sections 3–4 are present. Section 4's `POST /cars/:id/completions` correctly limits the lower-mileage error to same-day entries, but Section 1's failure paragraph still rejects every lower reading. Align that paragraph with R12/R33 and make the calculation use the most recent service, not merely the newly entered record. Define same-date service ordering, which date counts as “today,” and all-or-nothing errors. The upcoming-list and completion responses still need exact fields for due values and the R32 result; define how R9's saved service date/mileage is read back after reload without requiring the P2 history screen.
- **Michal and Nasif:** Q1's source and baseline choice is resolved. The remaining implementation details are the supported vehicles, actual manufacturer references, and the boundary between “due now” and “overdue”: Data & API currently uses `>=`, while R17's wording says mileage “passes” the due point. Agree these before claiming the calculation's acceptance checks pass.
- **Michal and Kaleb:** decide how to explain the setup-baseline assumption when no past service is known. Keep R7's required general-guidance notice. Kaleb’s December 1 Style Guide update now allows past-dated lower readings without lowering current mileage and includes the R32 saved message. Use that wording; the Data & API Section 1 conflict remains Nasif’s follow-up.
- **Michal and Nasif:** confirm the simulated account, password-reset and reminder behavior against R13, R20–R22 and R24–R31. A proposed simulation is not proof of real authentication, SMS or email delivery.

R34 now records the automatic mileage change raised in DeLorean's cross-review; the earlier request to extend R9's test is no longer pending. Keep existing ADR history when replacing a decision.

**Week 7 response to the recorded gap log — November 26:**

| Recorded gap in Tasks Section 3 | Plan clarification in this revision | Verification status |
|---|---|---|
| Sample-data console logging ran during an active session, and completions from other cars affected due-mileage calculations. | ADR-03 and Section 3's ownership boundary make the driver → owned car → matching completion filter explicit and separate T1 fixture diagnostics from signed-in behavior. This reinforces existing R13; the reported code behavior already violated it. | Document clarified; team review and fresh re-run pending. No code fix or runtime result claimed. |
| The validation run treated the lack of T11/T18 testing as a blocker. | Section 3 distinguishes Part A's gap-finding build from Week 8's human acceptance checks. Testing is not required during Part A, and validation does not change task statuses. | Document clarified against the course Build & Test guide; team review and fresh re-run pending. |

**Remaining Week 7 decisions — December 2:** the following row numbers are counting references to the 41 data rows in Tasks Section 3 at commit `5039870`, not new requirement IDs. Match the quoted topic if that table is reordered. A pending dependency is not a closed gap or an approved deferral.

| Gap rows / topic | Plan response and required owner action | Current disposition |
|---|---|---|
| 12 and 39: first-driver console inspection; another car's completions | Section 3's ownership boundary and ADR-03 were clarified in merged PR #7. Kaleb should link that actual fix in Tasks. | Document fix merged; fresh re-run result pending. |
| 32: T11/T18 treated as validation testing blockers | Section 3 separates Part A validation from Week 8 human checks. Kaleb’s December 1 T11 wording now names Week 8; task statuses remain unchanged during Part A. | Plan clarification merged in PR #7; task clarification committed; fresh re-run pending. |
| 14, 15 and 17: sign-up session, session lifecycle, post-authentication destination | ADR-08 and the proposed navigation flow below give a concrete option. Nasif reviews session/error contracts; Michal reviews the journey and simulation. | Proposed in v0.13; not approved or implemented. |
| 30: atomic browser-storage mechanism | ADR-09 and the proposed save boundary below describe one candidate mechanism and its limits. Nasif aligns the data-service contract; Michal reviews the single-writer limitation. | Proposed in v0.13; not approved or implemented. |
| 1–3, 5 and 9: schedule/credential fixtures and hash format | Nasif supplies supported vehicles, cited intervals, fabricated identities and a specified credential/hash fixture; Michal confirms simulation choices. R1/R4 examples and the Plan's test interval are not manufacturer evidence. | Blocked on named data/product decisions; do not invent values. |
| 22, 26–29: response fields, historical validation, Q4, service ordering/today | Nasif completes response/error shapes, read-back, service ordering and time basis; Michal records the already-confirmed Q4 answer. Existing Plan review items remain. | Pending owner updates and cross-review. |
| 31 and 38: T18 trace and loading/saving copy | Kaleb added R32–R34 to T18 and specified “Loading...” / “Saving...” in the Style Guide on December 1. Use the existing copy and requirement list. | Document corrections committed in `e10ed51`; dated re-approval and re-run pending. |
| 16, 24, 34 and 37: simulation label, missing/empty states and maintenance status | Kaleb’s update prohibits invented “Upcoming” labels/thresholds and requires displaying the computed due value. Michal/Nasif still define exact due-now/overdue semantics and response fields; Kaleb supplies the remaining simulation and missing/empty-state copy. ADR-08 proposes routing, not new messages or status codes. | Status guidance partly clarified; remaining copy/contracts pending. |

**Gap-log cross-check — December 2:** Kaleb marked 13 “Fix applied” cells `true`; every “Fixed in re-run?” cell is still blank. Those flags are not observed rerun results. His new T1 wording specifies sanitized records and an empty completion list. It does not yet name the selected fixture identity or missing-seed error text, so the corresponding rows still need an exact document reference or completion of that detail. Keep those issues separate from the merged ownership rule.

The validation agent's logged assumptions are not approved decisions. Retain every unresolved row in the shared gap log; only its owner records a fix or an explicit reason for deferral, and only actual re-run evidence supplies Yes/No.

## 3. Screens & Build Order

Screen/part numbers are stable identifiers for cross-document references; follow the task execution sequence below rather than numeric screen order. Routes are proposed browser hash routes, not API endpoints. Apply Kaleb's Style Guide throughout: visible labels and errors, keyboard focus, retained invalid input, and layouts that fit 320 px. R13 applies to every driver-data read and write, including navigation and switching between demo accounts.

| # | Screen or part | Route | Shows / does | Req IDs | Priority |
|---|---|---|---|---|---|
| 1 | Shared data service and persistence | Not a screen | Seeds fabricated records and resolves the active driver's owned car before any read, write or due calculation. Filter completions by both that car and the selected schedule; never aggregate another car's history. Save/reload the one car and its completions, keep initial mileage fixed and derive due values centrally. Follow the ownership boundary below and Nasif's fields/contracts. | R1, R4–R13, R24–R28, R32–R34 | P1 foundation |
| 2 | My car and upcoming maintenance | `#/car` | Shows one car, soonest-due tasks, their due mileage, and R8's exact unsupported-car message. Connect the account/setup journey and the shared schedule calculation in T6. Keep the current page and next action visible. | R4, R5, R8, R13–R15 | P1 |
| 3 | Account creation and sign-in | `#/sign-up`, `#/sign-in` | Shows phone/password forms and R26–R28 validation messages. Demonstrates sign-out and returning sign-in with fabricated credentials. Shows no other driver's car or history and labels the agreed simulation. | R13–R15, R24–R28 | P1 |
| 4 | Car setup | `#/car/setup` | Collects only make, model, year and mileage; shows R3's missing-field message; saves one car and its initial mileage; reaches the schedule or unsupported state. | R1–R5, R8, R13–R15 | P1 |
| 5 | Maintenance detail | `#/maintenance/:taskId` | Shows task name, due point, what it is, why it matters and the exact R7 guidance notice. Provides the completion action. With the earlier parts, completes S1. | R5–R7, R13–R15 | P1 |
| 6 | Mark maintenance done and saved result | `#/maintenance/:taskId/complete` | Accepts a completion date and mileage. Rejects future dates and lower mileage for today with R11/R12 messages; accepts past lower readings under R33/Q4. Saves through ADR-06, preserves current mileage for older lower readings, and updates it for higher readings. Displays “Saved. Next [task] due at [next due mileage or date].” from the resulting schedule, plus the saved completion details. Reload retains the record and current mileage. Completes S2 without requiring the P2 full-history screen. | R9–R15, R32–R34 | P1 |
| 7 | Update mileage | `#/car/mileage` | Saves a non-decreasing current reading; shows the R12 error for a reduction. Refreshes due/overdue status without moving an uncompleted task's baseline. | R12–R17 | P2; shared P1 rules remain |
| 8 | Full maintenance history | `#/history` | Lists completed tasks with their service dates and mileage, newest service first, or R19's exact empty-state message. Does not reorder the maintenance baseline by entry time. | R9, R13–R15, R18, R19 | P2 |
| 9 | Password reset | `#/reset-password` | Shows request, code entry, expiry/error and new-password states; enforces the 10-minute validity and single-use behavior in Nasif's design. Uses the proposed on-screen code only if Michal approves the simulation. | R13–R15, R27–R31 | P2 |
| 10 | Upcoming-list loading and performance | Part of `#/car` and the data service | Loads the list and measures R23 against its 10-task fixture. Michal must define the “home connection” test conditions before the three-second result is repeatable. | R4, R23 | P2; R4 already built at P1 |
| 11 | Reminder preferences | `#/reminders` | Collects an email only when reminders are enabled; validates it and keeps reminders off for invalid input. | R13–R15, R20, R21 | P3 |
| 12 | Reminder delivery | Not a screen; visible result in the reminder view | Uses the due calculation and preferences to produce the R22 task reminder. Follow the proposed in-app notification log only after Michal confirms that simulation; do not imply a real email was sent. | R22 | P3 |

**Ownership boundary for the shared data service (R13):**

1. Resolve the active driver using the agreed simulated session. Resolve only a `Car` whose `driver_id` matches that driver's `id`; a supplied car ID or browser route does not establish ownership. Before any driver-owned read or write, enforce that relationship. Never fall back to the first stored driver/car when the session or owned car is absent.
2. For each maintenance task, select only `MaintenanceCompletion` records whose `car_id` matches the owned car's `id` and whose `schedule_id` matches that task's schedule `id`. Apply the service-ordering rule to this filtered set, then calculate the due value. If the set is empty, use that car's fixed `initial_mileage`. Another car's completion must never affect the result, even when it references the same schedule.
3. On sign-out or a driver switch, clear the previous driver's displayed and derived data before loading another driver's car. Use Nasif's eventual session/error contracts; do not invent a login identity, response shape or sign-out endpoint to fill a missing contract.
4. T1's sample-data console inspection is an explicit development-only fixture step, not normal signed-in behavior. It must not run automatically with an active session or select the app's active driver. Use only the agreed fabricated fixture, omit sensitive account fields from diagnostic output, and log/resolve missing fixture choices rather than silently picking the first record.

**Proposed session and navigation flow (ADR-08; pending team review):**

1. For R24, call the existing `POST /drivers`; after its `201`, call `POST /sessions` with the just-submitted fabricated credentials. Keep the password only for those calls, then clear it. Do not invent a session in the UI from `{id, phone}` or change the creation response. If creation fails, show its agreed error and do not sign in. If creation succeeds but session creation fails, retain the account, remain signed out and offer the existing sign-in route; do not repeat account creation automatically. Kaleb and Nasif must settle that failure's exact copy/contract.
2. On a successful `POST /sessions`, keep its documented `{token, driver_id}` under the proposed app-specific `sessionStorage` key `team1-vmt-session-v1`; no password or hash belongs in this entry. Validate the shape and that the driver exists before any owned-data operation. A missing or invalid entry shows `#/sign-in` and no driver data. Use the browser page-session lifetime with no additional demo timeout; reload can retain the session. Explicit sign-out removes only this app's session entry, clears displayed/derived driver data and returns to `#/sign-in`, preserving saved cars/history. This proposes a local simulation action, not a new API endpoint. Nasif still specifies token generation/validation; no real session security is claimed. Browser session restore and copied tabs are not a guaranteed logout boundary.
3. After sign-up or returning sign-in, call existing `GET /cars/me`: an owned car (`200`) leads to `#/car`; confirmed no car (`404`) leads to `#/car/setup`. Other failures remain errors and must not be treated as an empty account. After successful `POST /cars`, go to `#/car` and load the existing upcoming-maintenance operation. A protected route with no valid session returns to sign-in; it never loads another driver's fixture. A missing task does not fabricate a task or completion. Exact missing/error/empty/loading copy remains Kaleb's decision with Nasif supplying the response shapes.

**Proposed save boundary (ADR-09; pending team review):**

Use `localStorage` key `team1-vmt-data-v1` for one JSON object with arrays named `Driver`, `Car`, `MaintenanceSchedule`, `MaintenanceCompletion` and `PasswordReset`; their records retain Nasif's entity fields. These collection/key names are a proposed storage wrapper, not new entity fields or endpoints. Keep session state separate under ADR-08. Load and validate the stored snapshot before use. Seed only when the app's data key is absent and agreed fixtures are available; never overwrite malformed or unreadable saved data with defaults. Report the failure and let the team resolve the stored data or reset intentionally.

For a completion, verify ownership and all agreed date/mileage rules first. Prepare a copy containing the new completion and any higher `Car.mileage`, retain `Car.initial_mileage`, and compute the displayed result from that candidate using ADR-03/07. Serialize the whole candidate before one `setItem` replacement. Only after that write succeeds, replace the active data view and show R32. A validation, serialization or storage failure leaves the previous saved snapshot and active data unchanged, retains the completion inputs, and displays no success; Kaleb/Nasif define the exact storage-error presentation. Reload reads the same snapshot. Serialize in-tab mutations and prevent duplicate submission; never retry a successful completion automatically. Sign-out must not clear the data key or unrelated site storage.

This proposal covers one active writing tab during the course demo. Web Storage has no cross-tab locking; do not claim this is a multi-client transaction or cross-device sync. Nasif and Michal must accept that demo boundary or select a different mechanism before approval. The later Supabase implementation still needs server-side ownership checks and a real database transaction. Technical references for review: [HTML Web Storage](https://html.spec.whatwg.org/multipage/webstorage.html) and [MDN sessionStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage); these explain browser behavior, not team approval.

**Build phase rules:** the course Build & Test guide Part A governs the Week 6 validation and Week 7 re-run. The whole team observes live, starts at T0, uses P1 tasks only in ignored `validation/`, and logs questions, assumptions and document mismatches. Unfinished tasks are allowed. Testing is not required in Part A; do not treat unperformed T11/T18 checks as failed acceptance tests or change task statuses. In Week 7, owners fix and version their documents, obtain dated re-approval, then start a fresh session with a clean `validation/` folder to see whether the same gaps recur. Mark a re-run result only after observing it. This does not waive R14/R15 or Week 8 human acceptance checks.

**Week 8 final-build execution sequence:** scaffold the starter (T0) and shared service (T1); implement account creation/sign-in and car setup (T2–T4); connect schedules, dashboard and task explanation (T5–T7) to finish S1; implement completion, mileage/due updates and reload feedback (T8–T10) to finish S2; have people check responsive layouts, labels and keyboard use (T11), then run all P1 acceptance checks (T18). Only after P1 passes may the team start P2 (T12–T15), then P3 (T16–T17), respecting their dependencies. Keep each screen connected to its data as it is added.

**Changes from prototype feedback:**

| Evidence in the merged Spec | Effect on this Plan |
|---|---|
| E7–E8: next service named without a due point, and uncertainty about saving | Keep the next due point visible on the list/detail screens and show the R32 saved result after persistence succeeds. Do not use a success message before the save completes. |
| E9: remembering the screen and what to click was difficult | Keep current-page navigation, labels and the main action visible; preserve entered values when validation fails. Kaleb reviews the layout against the Style Guide. |
| E10: tester expected email reminders | Keep preferences and delivery explicit in the inventory, at their existing P3 priority. This feedback does not approve real email integration. |
| E11: tester wanted to enter past maintenance | Include the R33 path in the P1 completion screen, as Michal confirmed; an older record cannot replace a newer service baseline. |

E7–E10 came from a tester's solo, self-reported feedback shared by DeLorean; they are not a watched session or completed acceptance tests. E11 was reported by Michal. Earlier source inspection of the throwaway prototype found a moving due threshold when current mileage changed; Q1's fixed initial mileage addresses that design issue. The prototype itself remains disposable and is not copied into the app.

**Review cases for the later build, not executed tests:**

- With an explicitly fabricated 5,000-mile interval, setup at 60,000 gives a due point of 65,000. Raising current mileage to 66,000 must leave that due point at 65,000.
- A valid completion today at 60,500 on a car showing 60,000 saves both history and current mileage; reload retains both and R32 reports the next due point (R9, R10, R32, R34).
- With a newer completion already present, adding an older, lower-mileage service adds history but neither lowers the odometer nor changes the newer service's due baseline (R10, R33, R34; Nasif's exact ordering contract still pending).
- A future date or a lower reading entered for today leaves history and both mileage fields unchanged and shows the specified error, with no saved confirmation (R11, R12, R32).
- With two agreed fabricated drivers/cars sharing a schedule, a completion belonging to car B must not alter car A's due result. Switching drivers must clear the old view, and fixture console output must not run in an active session (R13). This is a future verification case, not a recorded pass.

The sample interval above is a test fixture, not a verified recommendation. Nasif and Michal still select and cite the real schedule seed data.

## 4. Risks & Assumptions

These ratings are proposals. The concrete review items in Section 2 are current dependencies; the table covers what could go wrong and how to limit it.

| Risk or assumption | Likelihood | Impact | Mitigation |
|---|---|---|---|
| A curated interval may not fit a particular car or be mistaken for specific advice. | Medium | High | Nasif and Michal record manufacturer sources and supported vehicles, retain R7's notice, and use R8 for unsupported cars. Do not invent schedule values. |
| No history means treating every task as freshly serviced at setup, potentially hiding overdue work. | High | High | Keep the initial baseline fixed; Michal and Kaleb agree clear wording for the assumption. Allow past-service entries under R33, without suggesting that unknown history proves recent service. |
| A historical entry could replace a newer baseline or reduce current mileage. | Medium | High | Apply ADR-07 and R10/R33/R34 together; Nasif defines service ordering and same-date handling. Check the older-entry case before accepting the build. |
| A partial save could show success while history or mileage was not stored. | Medium | High | Keep validation, persistence and the result in one operation; Nasif defines its errors. Display R32 only after success and check reload plus rejected-save cases. |
| Simulated accounts may be mistaken for real privacy protection. | Medium | High | Use fabricated identities/demo credentials and label the simulation. Design real backend ownership checks for implementation later; never use client storage as proof of secure authentication. |
| Browser storage may be cleared or mistaken for cross-device synchronization. | Medium | Medium | Document local persistence and reset behavior with Nasif; provide repeatable fabricated fixtures and make no synchronization promise. |
| Password recovery and reminders could introduce unplanned provider work. | Medium | High | Keep recovery at P2 and reminders at P3. Michal confirms the proposed on-screen/log simulations before implementation; real providers remain outside the proposed course build. |
| Two prototype testers, including solo feedback, may miss important usability problems. | High | Medium | Treat E7–E11 as early findings. Michal and DeLorean use actual observed follow-up when available and record assistance and uncertainty; never count a repeat as another person. |
| The proposed 20 team hours may be insufficient for the agreed scope. | Medium | High | Kaleb estimates tasks after document approval; finish P1 before optional work and narrow supported schedule coverage with Michal and Nasif. |
| Plan, Spec, Style Guide, Data & API and Tasks may drift as contracts are completed. | Medium | High | DeLorean cross-reviews with Nasif, Michal and Kaleb; resolve Section 2's named mismatches, then recheck requirement IDs, fields, responses and task references before the fresh Week 7 re-run. |

## SVC Self-Check

- [ ] **Simple** — the approach reads in under a minute; each ADR states one decision.
- [ ] **Valuable** — every ADR and screen has a requirement ID; every “Why this one” names a real trade-off.
- [ ] **Complete** — ADR-00 names the full stack, starter skill and database; every P1 requirement is covered by a screen or part; P1 comes first, one scenario end to end at a time; every risk has a mitigation; the team has approved it before Tasks are written.

**Review status:** Sections 1–4 and the task mapping cover all 23 current P1 IDs: R1–R15, R24–R28 and R32–R34. PR #7 is merged. ADR-08/09 and the session/navigation/save details remain proposals requiring a team decision, dated re-approval and a fresh re-run. Remaining completion still depends on recording the confirmed Q4 answer, simulation/session and persistence decisions, Nasif's response/ordering details, the named cross-document fixes, and review by DeLorean Wiggins, Nasif Rahman, Michal Broniek and Kaleb Edwards. This revision records no new team approval, code fix or re-run/acceptance-test result.


