# Vehicle Maintenance Tracker — Plan

> **When:** Week 3 (Sections 1–2), Week 4 (Sections 3–4)  
> **Owner:** DeLorean Wiggins — Architecture Lead, Plan  
> **Approval status:** Approved for Week 8 demo.
> **Document owner:** DeLorean Wiggins — Architecture Lead, Plan.
> **Authorization:** Project-level authorization.
> **Date:** 2026-12-09 local / 2026-12-10 UTC.
> **Scope:** Week 8 demonstration build.
>
> **Architecture Lead approval:** Approved by DeLorean Wiggins for the portfolio on December 15, 2026.\
> **Scope:** Design only. Human acceptance and teammate verification are tracked separately in Tasks.
>
> **Product Owner approval:** Approved by Michal Broniek for the portfolio on December 15, 2026.
>
>**Delivery Lead approval:** Approved by Kaleb Edwards for the portfolio on December 16, 2026.
>
> **Version:** 0.16 — December 15, 2026 (updated cross-references and build status)\
> **Status:** Updated for the Week 8 final build after the Week 7 re-run. Project-level authorization approved the documented demo decisions on 2026-12-09 local / 2026-12-10 UTC. Q16, Q18 and Q19 are resolved; Q17 is resolved by existing Specification text.
> **Done when:** every item in the SVC Self-Check is true.  
> **Filled-in Example:** `docs/examples/plan-example.md`

**Basis:** The [Specification](specification.md) now includes R1–R39 and resolves Q4 (PR #9). The [Week 7 gap log](tasks.md) records what happened in the re-run after Plan PR #8 was merged. [Data & API Design](data-api-design.md) defines the contracts; the [Style Guide](style-guide.md) defines presentation. The course build supports one car per driver and uses fabricated accounts stored in the browser.

## 1. Approach

The phone-friendly app lets a driver save one car, understand its upcoming maintenance, and record completed work. The course build uses made-up records and clearly labeled simulated accounts and storage. A shared data service follows Nasif's design for PostgreSQL via Supabase, so a later real backend can replace the simulation while keeping the same data and actions.

## 2. Key Decisions (ADRs)

These are architecture proposals for team review unless a source decision is explicitly identified. Product requirements remain in the Specification.

| ADR | Decision | Req IDs | Alternatives considered | Why this one |
|---|---|---|---|---|
| ADR-00 | **Course stack:** Vue, no build step; `collection-template` starter; simulated backend with JSON seed data and browser storage; GitHub Pages from the repository root. **Real database designed for:** PostgreSQL via Supabase, matching Nasif's Data & API Section 0. | R1, R4–R15, R24–R28, R32–R34, R36–R39; later R16–R23, R29–R31, R35 | Real backend during this course; frontend build toolchain | Keeps the course build focused on validating the documents while preserving the relational design for implementation later. Browser storage gives up real authentication and cross-device persistence; this build does not call Supabase. |
| ADR-03 | Put maintenance calculation in the shared data service. First resolve the active driver's owned car; filter completions by that car's `id` and the selected schedule's `id` before selecting its most recent service. Follow resolved Q1: curated manufacturer-sourced intervals for supported make/model/year combinations; R8 for unsupported cars. Use the owned car's `initial_mileage + MaintenanceSchedule.interval_miles` until that car/task has a completion, then its most recent completion's mileage plus its interval. | R4, R5, R8, R10, R13, R36; later R17, R35 | Rules duplicated in screens; live outside schedule API | One ownership-scoped rule keeps the list and saved result consistent and prevents another car's service history from changing the due point. Curated coverage needs source checking and remains limited; using setup mileage assumes fresh service when history is missing. |
| ADR-04 | **Superseded proposal — replaced by ADR-05:** a simulated user picker alone was proposed before Q3 was resolved; it is no longer the planned product sign-in flow. | R13, R24–R28 | Real authentication during the course | Retained as decision history. A picker alone omits the phone/password journey now required by S1 and R24–R28. |
| ADR-05 | Use the specified phone/password forms with fabricated identities and browser-only storage. Per Spec §2, warn drivers not to use a real password; project-level authorization on 2026-12-09 local / 2026-12-10 UTC approves showing fabricated reset codes on screen (P2) and writing reminder emails to an in-app log (P3), not sending them. Keep the T1 demo identity separate from the R24 new-account test. | R13, R24–R28, R37; later R20–R22, R29–R31 | Picker-only interface; real authentication, SMS and email | Exercises the sign-up and sign-in journeys on GitHub Pages. The simulation cannot establish real identity or deliver messages; Q5 documents the separate fictional T1 fixture credentials. |
| ADR-06 | Validate and save a completion through one data-service operation: add its history record, advance `Car.mileage` only if higher (R34), and derive the next due point. Show the R32 confirmation only after success. A rejected or failed save leaves all persisted records unchanged. | R9–R12, R32, R34 | Separate writes from each screen; a second mileage prompt | Prevents a history entry, odometer and success message from disagreeing. The simulation needs an all-or-nothing persistence boundary; the later real backend needs equivalent transaction behavior. |
| ADR-07 | Follow resolved Q4 and R10/R33: accept lower mileage for a past service. Within the same owned car and task, use the latest service date; on that date use the highest completed mileage. Keep `Car.initial_mileage` fixed and never lower `Car.mileage`. | R9–R12, R33, R34; later R18 | Reject every lower reading; let the last-entered record set the schedule | An older service stays in history without replacing a newer baseline. Data & API §1 now matches the historical-mileage rule; Spec §3 defines “today” as the driver's device-local date. |
| ADR-08 | **Approved for the Week 8 demo by project-level authorization on 2026-12-09 local / 2026-12-10 UTC; no individual owner approval is claimed:** retain the specified phone/password journey; after account creation, obtain a session through the existing `POST /sessions`, keep only its `{token, driver_id}` in tab-scoped session storage, and route by the signed-in driver's saved-car result. The Q7 account-created/session-failed recovery behavior is part of the same project authorization (Spec Q7). Details below. | R1, R13, R24–R28, R37, R38 | In-memory session lost on reload; persistent sign-in across browser sessions; creation endpoint also returns a session | Reuses the existing endpoints and supports reload during the demo. Tab-scoped simulated identity is not real authentication or cross-tab sign-out. Token and credential contracts still belong to the implementation. |
| ADR-09 | **Approved for the Week 8 demo by project-level authorization on 2026-12-09 local / 2026-12-10 UTC; no individual owner approval is claimed:** implement ADR-06 in the single-writer course demo with one serialized browser-storage snapshot containing the existing entity collections. Validate and prepare a candidate copy, then replace one storage key once; publish the result only after that succeeds. Details below. | R1, R9–R13, R24, R32–R34 | Independent entity-key writes; IndexedDB transactions; real Supabase transactions | Avoids splitting a completion and mileage update across separate writes without adding a database library. It does not solve simultaneous writers in different tabs or establish production durability; those limits are disclosed for this demo. |

**Data handoff:** use the existing `Driver`, `Car`, `MaintenanceSchedule`, `MaintenanceCompletion` and `PasswordReset` names and fields from Data & API Design. Capture `Car.initial_mileage` from setup mileage without adding a fifth field (R2). Due values are calculated, not stored as a second source of truth. `data.js` is the boundary between screens and the simulation. Implement documented methods and paths only; Q16, Q18 and Q19 are resolved project-authorized demo contracts.

**P1 cross-check for the final build.** Spec PR #9 added R36–R39. [Tasks §2](tasks.md) maps each requirement to the implementation tasks. T18 lists all 27 P1 requirements for human acceptance.

| P1 Req IDs | Data & API entity / operation | Plan connection | Build / acceptance task(s) |
|---|---|---|---|
| R24–R28 | `Driver`; `POST /drivers`, `POST /sessions` | ADR-05; screen 3 | T2, T3 |
| R1–R3 | `Car`; `POST /cars`, `GET /cars/me` | ADR-00; parts 1 and 4 | T1, T4 |
| R4, R5, R8 | `Car`, `MaintenanceSchedule`, `MaintenanceCompletion`; `GET /cars/:id/upcoming-maintenance` | ADR-03; parts 1–2 | T5, T6 |
| R6, R7 | `MaintenanceSchedule`; `GET /maintenance-tasks/:id` | Screen 5; its due display also uses the upcoming-list data | T7 |
| R9–R12, R32–R34 | `MaintenanceCompletion`, `Car`, `MaintenanceSchedule`; `POST /cars/:id/completions` | ADR-06/07; parts 1 and 6; response/read-back and ordering details remain below | T5, T8, T9, T10 |
| R13 | Driver ownership on `Car` and its completions; every Member operation | ADR-05; part 1 and every driver-data screen | T3, T6, T18 |
| R14, R15 | UI layout and visible labels; no separate stored entity or endpoint needed | Every screen/form, checked with the Style Guide | T2, T4, T6, T7, T8, T11 |
| R36 | `Car.initial_mileage` and this car/task’s `MaintenanceCompletion` records; upcoming list | ADR-03; parts 1–2: show the Spec’s no-history note per task | T5, T6, T18 |
| R37 | `Driver`; `POST /drivers` → `409` on a duplicate normalized phone | ADR-05/08; screen 3: show the Spec’s duplicate-phone message; keep the existing account | T2, T18 |
| R38 | `POST /sessions`, then `GET /cars/me`; only a no-car `404` means setup | ADR-08; screens 3 → 4 for a new or returning driver without a car | T2, T3, T4, T18 |
| R39 | `Car.year`; validate at setup and before a `POST /cars` save | Screen 4: accept whole years from 1990 through next year, inclusive | T4, T18 |

**Cross-document checks**

- **Task references:** T15 measures the upcoming list (part 10). T16 covers reminder preferences (part 11) and T17 covers reminder delivery (part 12). The task list still labels both reminder tasks as Screen 10. R35 stays P2. The P1 list uses the Q12 label “Scheduled” without a due-soon threshold.
- **Nasif Rahman:** R5 permits a date, mileage, or both; the current schedule has only `interval_miles`. Use mileage for a documented mileage interval. Do not invent dates, service intervals or manufacturer citations. Q15 now defines make/model matching for the demo. Calendar due dates remain null when no reliable interval and baseline are documented.
- **Nasif Rahman, with Kaleb Edwards:** The merged Spec settles historical lower-mileage behavior (Q4, R33), same-date ordering (R10), and device-local “today” (Spec §3; Q17 was resolved from this existing text). Data & API §1 has been aligned with those rules. Project authorization resolved Q16 (`409` duplicate-car contract), Q18 (`201` completion result), and Q19 (retained-input storage-failure copy) on 2026-12-09.
- **Week 8 project-level authorization (2026-12-09 local / 2026-12-10 UTC):** Q5–Q15 and ADR-09's single-writer persistence boundary are approved for the demo. This does not claim individual owner approval, implementation completion, or task acceptance. The P2 demo displays reset codes on screen. The P3 demo writes reminders to an in-app log. [Tasks §4](tasks.md) records the implementation evidence and remaining human checks.
- **Task-detail presentation:** display the existing `explanation` field as one passage covering *what the task is* and *why it matters*, then show the separate R7 notice. This behavior was approved for the demo by project-level authorization on 2026-12-09 local / 2026-12-10 UTC; do not split sentences in code or add API fields.

**What the Week 7 re-run established:** [Tasks §3](tasks.md) records 21 original gaps as **Fixed**, 20 as **Not fixed**, and six newly logged gaps without a result. Sign-up/session sequencing, routing, atomic saves and isolation between cars are marked Fixed in the re-run. Choosing the T1 demo identity and reporting missing seed data are separate rows that did not pass. Q5 now defines the designated fictional T1 account separately from the R24 test. Reserve R24’s phone number (including equivalent formats under R28) for creating an account in a clean test dataset. Do not silently select the first driver or reuse an existing account to make a sign-up check pass.

The [gap log](tasks.md) remains the record of observations. These Plan changes do not change those results. Michal’s PR #9 resolved Q4, set the R36 baseline wording, and defined R17’s at-or-beyond threshold; none needs a new product vote.

## 3. Screens & Build Order

Screen/part numbers are stable identifiers for cross-document references; follow the task execution sequence below rather than numeric screen order. Routes are proposed browser hash routes, not API endpoints. Apply Kaleb's Style Guide throughout: visible labels and errors, keyboard focus, retained invalid input, and layouts that fit 320 px. R13 applies to every driver-data read and write, including navigation and switching between demo accounts.

| # | Screen or part | Route | Shows / does | Req IDs | Priority |
|---|---|---|---|---|---|
| 1 | Shared data service and persistence | Not a screen | Seeds fabricated records and resolves the active driver's owned car before any read, write or due calculation. Filter completions by both that car and the selected schedule; never aggregate another car's history. Save/reload the one car and its completions, keep initial mileage fixed and derive due values centrally. Follow the ownership boundary below and Nasif's fields/contracts. | R1, R4–R13, R24–R28, R32–R34, R36 | P1 foundation |
| 2 | My car and upcoming maintenance | `#/car` | Show the owned car’s tasks soonest due first. Map API status `upcoming` to UI label "Scheduled". Show the documented date only when `due_date` is a reliable `YYYY-MM-DD` value, and show mileage independently when `due_mileage` is available; for mileage-only items with `due_date: null`, show mileage and no calendar date. Never derive a date from a mileage-only interval or use a due-soon threshold. For each task without a completion on this car, show R36’s note below. Use the R8 message for an unsupported car. For a supported car with no upcoming items, show heading "No upcoming maintenance" and message "There are no upcoming maintenance items for this vehicle right now. Your maintenance schedule will appear here when upcoming services are available." | R4, R5, R8, R13–R15, R36 | P1 |
| 3 | Account creation and sign-in | `#/sign-up`, `#/sign-in` | Use phone/password forms, R26–R28 validation and the R37 duplicate-phone message. Warn users not to use a real password. After sign-up or sign-in, route by the owned-car lookup (R38). Sign-out clears the active driver’s view. | R13–R15, R24–R28, R37, R38 | P1 |
| 4 | Car setup | `#/car/setup` | Collect only make, model, year and mileage. Show the R3 message for each missing field. Reject a year outside the inclusive R39 range without saving. Save one owned car and its initial mileage; continue to its schedule or the R8 state. | R1–R5, R8, R13–R15, R38, R39 | P1 |
| 5 | Maintenance detail | `#/maintenance/:taskId` | Show the task name, due point and full `explanation` (what it is and why it matters), followed by the exact R7 notice. Provides the completion action. With the earlier parts, completes S1. | R5–R7, R13–R15 | P1 |
| 6 | Mark maintenance done and saved result | `#/maintenance/:taskId/complete` | Accepts a completion date and mileage. Rejects future dates and lower mileage for today with R11/R12 messages; accepts past lower readings under R33/Q4. Saves through ADR-06, preserves current mileage for older lower readings, and updates it for higher readings. Displays “Saved. Next [task] due at [next due mileage or date].” from the resulting schedule, plus the saved completion details. Reload retains the record and current mileage. Completes S2 without requiring the P2 full-history screen. | R9–R15, R32–R34 | P1 |
| 7 | Update mileage | `#/car/mileage` | Save a non-decreasing reading; show the R12 error for a reduction. At or above the due mileage, mark the task overdue (R17); before that point, flag due soon when within 500 miles (R35). Changing current mileage does not move an uncompleted task’s baseline. | R12–R17, R35 | P2; shared P1 rules remain |
| 8 | Full maintenance history | `#/history` | Lists completed tasks with their service dates and mileage, newest service first, or R19's exact empty-state message. Does not reorder the maintenance baseline by entry time. | R9, R13–R15, R18, R19 | P2 |
| 9 | Password reset | `#/reset-password` | Shows request, code entry, expiry/error and new-password states; enforces the 10-minute validity and single-use behavior in Nasif's design. Show the code on screen as specified in Spec §2. | R13–R15, R27–R31 | P2 |
| 10 | Upcoming-list loading and performance | Part of `#/car` and the data service | Check R23 with 10 tasks and Chrome’s Fast 4G setting; the list must be visible within three seconds. | R4, R23 | P2; R4 already built at P1 |
| 11 | Reminder preferences | `#/reminders` | Collects an email only when reminders are enabled; validates it and keeps reminders off for invalid input. | R13–R15, R20, R21 | P3 |
| 12 | Reminder delivery | Not a screen; visible result in the reminder view | Uses the due calculation and preferences to produce the R22 task reminder. Write to the in-app reminder log per Spec §2; no email is sent during the course build. | R22 | P3 |

**Ownership boundary for the shared data service (R13):**

1. Resolve the active driver using the agreed simulated session. Resolve only a `Car` whose `driver_id` matches that driver's `id`; a supplied car ID or browser route does not establish ownership. Before any driver-owned read or write, enforce that relationship. Never fall back to the first stored driver/car when the session or owned car is absent.
2. For each maintenance task, select only `MaintenanceCompletion` records whose `car_id` matches the owned car's `id` and whose `schedule_id` matches that task's schedule `id`. Apply the service-ordering rule to this filtered set, then calculate the due value. If the set is empty, base mileage on that car’s fixed `initial_mileage` and show R36 on that task: “Based on your car's mileage when you added it. If you know when this was last done, add it.” After its first successful completion, remove that task’s note; keep it on tasks with no completion. Another car's completion must never affect the result, even when it references the same schedule.
3. On sign-out or a driver switch, clear the previous driver's displayed and derived data before loading another driver's car. Use Nasif's eventual session/error contracts; do not invent a login identity, response shape or sign-out endpoint to fill a missing contract.
4. T1's sample-data console inspection is an explicit development-only fixture step, not normal signed-in behavior. It must not run automatically with an active session or select the app's active driver. Use only the designated fabricated fixture, with a normalized phone different from R24’s signup number, omit sensitive account fields from diagnostic output, and log/resolve missing fixture choices rather than silently picking the first record.

**Session and navigation flow (ADR-08; approved for Week 8 demo by project-level authorization on 2026-12-09 local / 2026-12-10 UTC; no individual owner approval is claimed):**

1. For R24, call `POST /drivers`; after `201`, call `POST /sessions` with the just-submitted fabricated credentials, then clear the password. Match phone numbers after ignoring spaces, dashes, dots and parentheses (R28). On a duplicate `409`, show R37: “This phone number is already registered. Sign in instead.” Do not create a second account or change the original. Under project-authorized Q7, if creation succeeds but the session fails, keep the new account and remain signed out. Show “Your account was created, but you're not signed in yet.” and a **Sign in** link to `#/sign-in`; do not resubmit `POST /drivers`. Log no sensitive account data. A rejected password on a later sign-in is a separate R26 case.
2. On a successful `POST /sessions`, keep its documented `{token, driver_id}` under the app-specific `sessionStorage` key `team1-vmt-session-v1`; no password or hash belongs in this entry. Validate the shape and that the driver exists before any owned-data operation. A missing or invalid entry shows `#/sign-in` and no driver data. Use the browser page-session lifetime with no additional demo timeout; reload can retain the session and tab closure ends it. Explicit sign-out removes only this app's session entry, clears displayed/derived driver data and returns to `#/sign-in`, preserving saved cars/history. This is a local simulation behavior, not a new API endpoint. Nasif still specifies token generation/validation; no real session security is claimed. Browser session restore and copied tabs are not a guaranteed logout boundary.
3. For R38, after sign-up or returning sign-in, call existing `GET /cars/me`: an owned car (`200`) leads to `#/car`; confirmed no car (`404`) leads to `#/car/setup`. Other failures remain errors and must not be treated as an empty account. After successful `POST /cars`, go to `#/car` and load the existing upcoming-maintenance operation. A protected route with no valid session returns to sign-in; it never loads another driver's fixture. A missing task does not fabricate a task or completion. Use the existing Style Guide loading copy. Kaleb reviews missing/empty-state wording; Nasif defines error and result shapes.

**Approved course-demo save boundary (ADR-09; project-level authorization on 2026-12-09 local / 2026-12-10 UTC; the authorization covered the demo only):**

Use `localStorage` key `team1-vmt-data-v1` for one JSON object with arrays named `Driver`, `Car`, `MaintenanceSchedule`, `MaintenanceCompletion` and `PasswordReset`; their records retain Nasif's entity fields. These collection/key names are a proposed storage wrapper, not new entity fields or endpoints. Keep session state separate under ADR-08. Load and validate the stored snapshot before use. Seed only when the app's data key is absent and agreed fixtures are available; never overwrite malformed or unreadable saved data with defaults. Report the failure and let the team resolve the stored data or reset intentionally.

For a completion, verify ownership and all agreed date/mileage rules first. Prepare a copy containing the new completion and any higher `Car.mileage`, retain `Car.initial_mileage`, and compute the displayed result from that candidate using ADR-03/07. Serialize the whole candidate before one `setItem` replacement. Only after that write succeeds, replace the active data view and show R32. A validation, serialization or storage failure leaves the previous saved snapshot and active data unchanged, retains the completion inputs, and shows "We couldn't save that change. Your information is still here. Please try again." Reload reads the same snapshot. Serialize in-tab mutations and prevent duplicate submission; never retry a successful completion automatically. Sign-out must not clear the data key or unrelated site storage.

This project-authorized boundary covers one active writing tab during the course demo. Web Storage has no cross-tab locking; do not claim this is a multi-client transaction or cross-device sync. The later Supabase implementation still needs server-side ownership checks and a real database transaction. Technical references: [HTML Web Storage](https://html.spec.whatwg.org/multipage/webstorage.html) and [MDN sessionStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage).

**Build phase rules:** the course Build & Test guide Part A governs the Week 6 validation and Week 7 re-run. The whole team observes live, starts at T0, uses P1 tasks only in ignored `validation/`, and logs questions, assumptions and document mismatches. Unfinished tasks are allowed. Testing is not required in Part A; do not treat unperformed T11/T18 checks as failed acceptance tests or change task statuses. In Week 7, owners fix and version their documents, obtain dated re-approval, then start a fresh session with a clean `validation/` folder to see whether the same gaps recur. Mark a re-run result only after observing it. This does not waive R14/R15 or Week 8 human acceptance checks.

**Planned Week 8 build order:** T0–T1 scaffold the course starter and simulated data service. T2–T4 implement account creation, sign-in, routing and car setup (including R37–R39). T5–T7 connect the schedule, R36 note and task explanation to finish S1. T8–T10 implement completions, the mileage/due updates and reload feedback to finish S2. People check responsive layouts, labels and keyboard use at T11 and perform the Spec’s acceptance checks for all 27 P1 requirements at T18. Only after P1 passes may the team start P2 (T12–T15), then P3 (T16–T17).

**Changes from prototype feedback:**

| Evidence in the merged Spec | Effect on this Plan |
|---|---|
| E7–E8: next service named without a due point, and uncertainty about saving | Keep the next due point visible on the list/detail screens and show the R32 saved result after persistence succeeds. Do not use a success message before the save completes. |
| E9: remembering the screen and what to click was difficult | Keep current-page navigation, labels and the main action visible; preserve entered values when validation fails. Kaleb reviews the layout against the Style Guide. |
| E10: tester expected email reminders | Keep preferences and delivery explicit in the inventory, at their existing P3 priority. This feedback does not approve real email integration. |
| E11: tester wanted to enter past maintenance | Include the R33 path in the P1 completion screen, as Michal confirmed; an older record cannot replace a newer service baseline. |

E7–E10 came from a tester's solo, self-reported feedback shared by DeLorean; they are not a watched session or completed acceptance tests. E11 was reported by Michal. Earlier source inspection of the throwaway prototype found a moving due threshold when current mileage changed; Q1's fixed initial mileage addresses that design issue. The prototype itself remains disposable and is not copied into the app.

**Review cases and expected results**

[Tasks §4](tasks.md) records which checks were run. These examples describe the expected outcomes.

- With an explicitly fabricated 5,000-mile interval, setup at 60,000 gives a due point of 65,000. Raising current mileage to 66,000 must leave that due point at 65,000.
- A valid completion today at 60,500 on a car showing 60,000 saves both history and current mileage; reload retains both and R32 reports the next due point (R9, R10, R32, R34).
- With a newer completion already present, adding an older, lower-mileage service adds history but neither lowers the odometer nor changes the newer service's due baseline (R10, R33, R34; for two completions on the same date, use the higher completed mileage per R10).
- A future date or a lower reading entered for today leaves history and both mileage fields unchanged and shows the specified error, with no saved confirmation (R11, R12, R32).
- With two agreed fabricated drivers/cars sharing a schedule, a completion belonging to car B must not alter car A's due result. Switching drivers must clear the old view, and fixture console output must not run in an active session (R13). Record the observed result separately for each car.
- **R36 / T5–T6:** On a newly added car, check each task for the exact baseline note. Complete one task; only its note disappears.
- **R37–R38 / T2–T4:** Start with R24’s phone unused. A new driver lands in setup; signing out before saving a car and signing back in returns to setup. After saving a car, try registering the same phone again. Expect the R37 message, one account and the original car.
- **R39 / T4:** Derive the upper limit as the current calendar year plus one. In 2026, accept 1990 and 2027; reject 1989 and 2028 with “Please enter a year between 1990 and 2027.” and no saved car. Keep the example year out of the implementation.
- **Partial sign-up / T2:** In the demo, exercise a successful account creation followed by a session failure. Check for one account, no active session, and a working Sign in link that does not repeat registration.

The 5,000-mile example above uses an invented interval for testing. [Specification Q5](specification.md) and [Data & API Design §1](data-api-design.md) identify the fictional 2020 Toyota Corolla LE at 45,000 miles and cite the Toyota maintenance guide used for its schedule.

## 4. Risks & Assumptions

These ratings are proposals. The concrete review items in Section 2 are current dependencies; the table covers what could go wrong and how to limit it.

| Risk or assumption | Likelihood | Impact | Mitigation |
|---|---|---|---|
| A curated interval may not fit a particular car or be mistaken for specific advice. | Medium | High | Nasif and Michal record manufacturer sources and supported vehicles, retain R7's notice, and use R8 for unsupported cars. Do not invent schedule values. |
| No history means treating every task as freshly serviced at setup, potentially hiding overdue work. | High | High | Keep the initial baseline fixed; show the Spec’s R36 note on each task without a completion. Allow past-service entries under R33, without suggesting that unknown history proves recent service. |
| A historical entry could replace a newer baseline or reduce current mileage. | Medium | High | Apply ADR-07 and R10/R33/R34 together; use the higher service mileage on a tied date per R10. Nasif aligns the data contract. Check the older-entry case before accepting the build. |
| A partial save could show success while history or mileage was not stored. | Medium | High | Keep validation, persistence and the result in one operation; Nasif defines its errors. Display R32 only after success and check reload plus rejected-save cases. |
| Simulated accounts may be mistaken for real privacy protection. | Medium | High | Use fabricated identities/demo credentials and label the simulation. Design real backend ownership checks for implementation later; never use client storage as proof of secure authentication. |
| Browser storage may be cleared or mistaken for cross-device synchronization. | Medium | Medium | Document local persistence and reset behavior with Nasif; provide repeatable fabricated fixtures and make no synchronization promise. |
| Password recovery and reminders could introduce unplanned provider work. | Medium | High | Keep recovery at P2 and reminders at P3. Spec §2 calls for an on-screen reset code and an in-app reminder log. Record those simulations in final Build Notes. |
| Two prototype testers, including solo feedback, may miss important usability problems. | High | Medium | Treat E7–E11 as early findings. Michal and DeLorean use actual observed follow-up when available and record assistance and uncertainty; never count a repeat as another person. |
| The proposed 20 team hours may be insufficient for the agreed scope. | Medium | High | Kaleb estimates tasks after document approval; finish P1 before optional work and narrow supported schedule coverage with Michal and Nasif. |
| Plan, Spec, Style Guide, Data & API and Tasks may drift as contracts are completed. | Medium | High | DeLorean cross-reviews with Nasif, Michal and Kaleb; resolve Section 2's named mismatches, then recheck requirement IDs, fields, responses and task references before the Week 8 build and dated sign-off. |

## SVC Self-Check

- [X] **Simple** — the approach reads in under a minute; each ADR states one decision.
- [X] **Valuable** — every ADR and screen has a requirement ID; every “Why this one” names a real trade-off.
- [X] **Complete** — ADR-00 names the full stack, starter skill and database; every P1 requirement is covered by a screen or part; P1 comes first, one scenario end to end at a time; every risk has a mitigation; the team has approved it before Tasks are written.

**Review status:** The Plan maps all 27 P1 requirements in the merged Spec: R1–R15, R24–R28, R32–R34 and R36–R39. R35 remains P2. Project-level authorization resolved ADR-09 and Q16/Q18/Q19 on 2026-12-09 local / 2026-12-10 UTC. The Week 8 authorization covered the demo. DeLorean Wiggins approved the Plan for the portfolio on December 15, 2026. Human acceptance and teammate verification remain separate from document approval.
