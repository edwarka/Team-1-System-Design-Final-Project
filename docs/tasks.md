# Vehicle Maintenance Tracker — Tasks

**When:** Week 5, then updated through Weeks 6–8  
**Owner:** Delivery Lead (Kaleb Edwards)  
**Done when:** Every item in the SVC Self-Check is true.

**Approval status:** Approved for Week 8 demo.
**Document owner:** Kaleb Edwards — Delivery Lead.
**Authorization:** Project-level authorization.
**Date:** 2026-12-09 local / 2026-12-10 UTC.
**Scope:** Week 8 demonstration build.
**Demo scope:** The Week 8 authorization covers the demo only. Individual portfolio approvals follow.

**Product Owner approval:** Approved by Michal Broniek for the portfolio on December 15, 2026.

**Architecture Lead approval:** Approved by DeLorean Wiggins for the portfolio on December 16, 2026. This approval covers the task list and its mapping to the Plan. Human acceptance and teammate verification are recorded separately in Section 4.

**Project-level Week 8 demo authorization:** Granted 2026-12-09 local / 2026-12-10 UTC. This authorizes documented demo decisions only and is not an individual owner approval or task sign-off.

**Filled-in Example:** `docs/examples/tasks-example.md`

Tasks break the Plan into small steps that can be built and checked one at a time.

---

## 1. Task List

One row per task, P1 first, following the Plan's build order. Each task should take less than one day. Every task's Done when check identifies where to verify the result.

| ID | Task | Priority | Traces to (R# / ADR) | Depends on | Done when | Status |
|---|---|---|---|---|---|---|
| T0 | Scaffold the app using the collection-template starter named in ADR-00. | P1 | ADR-00 | — | The starter template's sample pages open in the browser and the project runs from the repository root. | Done |
| T1 | Create the shared simulated data service using JSON seed data and browser storage. | P1 | R1, R4–R13, R24–R28 / ADR-00, ADR-03 | T0 | The data service loads the sample sanitized driver, linked car, supported maintenance schedule and an empty completion list; the browser console does not show phone or password hash data. | Done |
| T2 | Add simulated account creation with phone number and password validation. | P1 | R24, R27, R28 / ADR-05 | T1 | Signing up with a valid 10-digit phone number and an 8-character password creates a new account; invalid inputs show the specified error messages on the sign-up screen. | In progress |
| T3 | Add simulated sign-in and driver-specific data access. | P1 | R13, R25, R26 / ADR-05, ADR-08 | T2 | Signing in with the correct demo credentials opens the driver's account, while an incorrect password shows the specified error and does not display another driver's car. | In progress |
| T4 | Build the car setup form with the four required fields. | P1 | R1, R2, R3 / ADR-00, Screen 4 | T3 | Entering Honda, Civic, 2015 and 60,000 saves the car; leaving mileage blank displays "Please enter your car's mileage." | In progress |
| T5 | Implement the supported-vehicle maintenance schedule and Q1 calculation rules. | P1 | R4, R5, R8, R10 / ADR-03 | T1 | A supported sample car displays its maintenance tasks in soonest-due order with due mileage or date, while an unsupported car displays the exact R8 message. | In progress |
| T6 | Connect the car dashboard to the saved car and upcoming maintenance service. | P1 | R4, R5, R8, R13, R14 / ADR-03, Screen 2 | T4, T5 | The My Car screen displays the signed-in driver's car and upcoming tasks in the correct order without horizontal scrolling at 320px. | In progress |
| T7 | Build the maintenance task detail screen with plain-language explanations. | P1 | R6, R7 / Screen 5 | T6 | Opening a maintenance task shows what it is, why it matters and the exact message "General guidance. Check your owner's manual or ask a mechanic." | In progress |
| T8 | Build the mark-maintenance-done form with date and mileage validation. | P1 | R9, R11, R12, R33 / ADR-06, Screen 6 | T7 | A valid completion is saved with its date and mileage; a future date or invalid same-day mileage shows the specified error and saves nothing. | In progress |
| T9 | Implement automatic car mileage updates and next-due recalculation after a completion. | P1 | R10, R32, R34 / ADR-03, ADR-06 | T8 | Saving an oil change at 60,500 when the car shows 60,000 updates the car to 60,500, displays the R32 success message and calculates the next due mileage from 60,500 plus the interval. | In progress |
| T10 | Add clear completion feedback and confirm saved data persists after reload. | P1 | R9, R10, R32, R34 / ADR-06, Screen 6 | T9 | After reloading the browser, the completed task, updated car mileage and next due value remain visible. | In progress |
| T11 | Check responsive layouts, form labels and keyboard accessibility across P1 screens. | P1 | R14, R15 / Screen 2–6 | T6, T7, T8 | Before the Week 8 human acceptance check, every P1 screen works at 320px without horizontal scrolling, every form field has a visible label, and all interactive controls can be used with a keyboard. | In progress |
| T12 | Implement the update-mileage form and overdue calculation. | P2 | R16, R17 / Screen 7 | T10 | Updating a car from 60,500 to 61,200 saves the new mileage and marks a task due at 61,000 as overdue. | In progress |
| T13 | Build the maintenance history screen. | P2 | R18, R19 / Screen 8 | T10 | The history screen displays all completed tasks newest first with their dates and mileages, or "No maintenance recorded yet." when empty. | In progress |
| T14 | Build the simulated password reset flow. | P2 | R27, R29, R30, R31 / ADR-05, Screen 9 | T3 | Requesting a reset displays a fabricated reset code; a valid unused code changes the password, while an incorrect, used or expired code displays the specified error. | In progress |
| T15 | Check upcoming maintenance list performance. | P2 | R23 / Screen 2 | T6 | The upcoming maintenance list for a car with 10 tasks loads within 3 seconds on the agreed home connection. | In progress — exact Fast 4G human run outstanding |
| T16 | Build reminder preferences and email validation. | P3 | R20, R21 / Screen 10 | T3 | Turning on reminders without an email asks for one, and an invalid email displays "Please enter a valid email address." without enabling reminders. | In progress |
| T17 | Implement simulated reminder delivery and notification logging. | P3 | R22 / Screen 10 | T12, T16 | Updating mileage past a task's due threshold with reminders enabled creates a visible notification-log entry naming the task instead of sending a real email. | In progress |
| T18 | Run the final acceptance checks against the Specification. | P1 | R1–R15, R24–R28, R32–R34, R36–R39 / ADR-00, ADR-03, ADR-05, ADR-06 | T2–T11 | All P1 acceptance tests pass, and the results are recorded against the relevant requirement IDs. | In progress |

**Status:** Not started · In progress · Done · Blocked (Q#...)

**T0 setup note (December 9, 2026):** The collection-template starter was committed as `608edf3` and is published at the URL in Section 4. The live Home, Collection, item-detail and About pages rendered; the Collection page loaded 10 sample records. The starter uses CDN dependencies, so no package installation was required.

**T1 completion note (December 9, 2026):** Its local Done when check passed, and Michal Broniek verified the work on 2026-12-09. T1 is Done. The project-level authorization dated 2026-12-09 local / 2026-12-10 UTC resolves the documented Week 8 demo decisions; this does not complete their implementation or acceptance tasks.

**Note:** T14 and T17's demo simulation boundaries are project-authorized: reset codes are shown on screen, and reminders are written to an in-app log; neither feature is implemented. No real SMS or email provider is called.

---

## 2. Cross-Check (Week 5)

Every P1 requirement must be traceable through the Specification, Data & API Design, Plan and Task List. An empty cell indicates a gap that must be fixed before Week 6.

| Req ID | Data & API (entity / endpoint) | Plan (ADR / screen #) | Task(s) |
|---|---|---|---|
| R1 | Car / `POST /cars` | ADR-00 / Screen 4 | T1, T4 |
| R2 | Car / `POST /cars` | ADR-00 / Screen 4 | T4 |
| R3 | Car / `POST /cars` | ADR-00 / Screen 4 | T4 |
| R4 | MaintenanceSchedule / `GET /cars/:id/upcoming-maintenance` | ADR-03 / Screen 2 | T5, T6 |
| R5 | MaintenanceSchedule / `GET /cars/:id/upcoming-maintenance` | ADR-03 / Screen 2 | T5, T6 |
| R6 | MaintenanceSchedule / `GET /maintenance-tasks/:id` | ADR-03 / Screen 5 | T7 |
| R7 | MaintenanceSchedule / `GET /maintenance-tasks/:id` | ADR-03 / Screen 5 | T7 |
| R8 | MaintenanceSchedule / `GET /cars/:id/upcoming-maintenance` | ADR-03 / Screen 2, Screen 4 | T5, T6 |
| R9 | MaintenanceCompletion / `POST /cars/:id/completions` | ADR-06 / Screen 6 | T8, T9, T10 |
| R10 | MaintenanceCompletion / `POST /cars/:id/completions` | ADR-03, ADR-06 / Screen 6 | T5, T9, T10 |
| R11 | MaintenanceCompletion / `POST /cars/:id/completions` | ADR-06 / Screen 6 | T8 |
| R12 | MaintenanceCompletion, Car / `POST /cars/:id/completions` | ADR-06 / Screen 6 | T8 |
| R13 | Driver, Car, MaintenanceCompletion / All Member endpoints | ADR-05 / Screens 2–6 | T3, T6, T18 |
| R14 | All entities and endpoints that supply P1 screens | ADR-00 / Screens 2–6 | T6, T7, T8, T11 |
| R15 | Driver, Car, MaintenanceCompletion / `POST /drivers`, `POST /cars`, `POST /cars/:id/completions` | ADR-05 / Screens 3, 4, 6 | T2, T4, T8, T11 |
| R24 | Driver / `POST /drivers` | ADR-05 / Screen 3 | T2 |
| R25 | Driver / `POST /sessions` | ADR-05 / Screen 3 | T3 |
| R26 | Driver / `POST /sessions` | ADR-05 / Screen 3 | T3 |
| R27 | Driver / `POST /drivers` | ADR-05 / Screen 3 | T2 |
| R28 | Driver / `POST /drivers` | ADR-05 / Screen 3 | T2 |
| R32 | MaintenanceCompletion / `POST /cars/:id/completions` | ADR-06 / Screen 6 | T9, T10 |
| R33 | MaintenanceCompletion / `POST /cars/:id/completions` | ADR-06 / Screen 6 | T8 |
| R34 | MaintenanceCompletion, Car / `POST /cars/:id/completions` | ADR-06 / Screen 6 | T9, T10 |
| R36 | Car.initial_mileage and this car/task's MaintenanceCompletion / upcoming-maintenance list | ADR-03 / Screen 2 | T5, T6, T18 |
| R37 | Driver / `POST /drivers` duplicate-phone 409 | ADR-05, ADR-08 / Screen 3 | T2, T18 |
| R38 | Driver session and Car / `POST /sessions`, `GET /cars/me` | ADR-08 / Screens 3–4 | T2, T3, T4, T18 |
| R39 | Car.year / `POST /cars` validation | Screen 4 | T4, T18 |

### Cross-Check Result

All 27 P1 requirements in the current Specification are mapped to data entities/endpoints, Plan ADRs/screens, and implementation tasks, including R36–R39.

The following items still require attention before final approval:

1. **Database:** Resolved in the current Plan: ADR-00 specifies PostgreSQL via Supabase for the designed real database and a simulated browser-storage backend for this course build.
2. **Simulation boundaries:** Project-level authorization for the Week 8 demo was granted 2026-12-09 local / 2026-12-10 UTC. It does not claim named-owner approval or implementation completion.
3. **Prototype evidence:** Actual target-user observations still need review and incorporation where necessary.

**Result:** P1 requirements are traced across the documents. Q16, Q18 and Q19 are resolved by project-level Week 8 authorization. Human acceptance and teammate verification remain outstanding.


### SVC Self-Check

### Simple
- [X] Every task starts with a clear action verb.
- [X] Every task can reasonably be completed in less than one day.
- [X] Tasks follow the Plan's build order, with P1 before P2 and P3.
- [X] Every task has a one-sentence Done when check.
- [X] Every Done when check identifies where to verify the result.
- [X] T0 is included as the initial scaffolding task.

### Valuable
- [X] Every task traces to a requirement ID or ADR.
- [X] Every P1 requirement has at least one task.
- [X] Every task contributes to an agreed requirement or architecture decision.
- [X] Tasks implement one complete user journey at a time.
- [X] The cross-check connects every P1 requirement to the Data & API Design, Plan and Task List.

### Complete
- [X] All P1 requirements have been cross-checked.
- [X] No requirement is missing a corresponding task.
- [X] No task is unrelated to a requirement or ADR.
- [X] Dependencies are listed.
- [X] Outstanding questions are recorded in the Specification or marked resolved when project authorization provides the answer.
- [X] No task remains blocked by unresolved project-authorized Q16, Q18 or Q19.
- [X] Simulated behaviors are clearly distinguished from real services.
- [X] The Delivery Lead, Architecture Leads and Product Owner have reviewed and approved the task list.

**Approval status:** Project-level Week 8 demo authorization was granted 2026-12-09 local / 2026-12-10 UTC. Formal team review/sign-off remains pending. Automated implementation and live browser evidence are recorded; final human acceptance and teammate verification remain outstanding.

---

## 3. Gap Log (Weeks 6–7)

*During the Week 6 AI build, log every place the agent guessed, got stuck, or misread a document. In Week 7, each document's owner fixes their gaps; then mark whether the re-run confirmed the fix. The descriptions and re-run results below are historical records from before the Week 8 project-level authorization dated 2026-12-09 local / 2026-12-10 UTC; they are not current approval statuses.*

| What the agent got wrong or guessed | Which document & section caused it | Fix applied | Fixed in re-run? |
|-------------------------------------|------------------------------------|-------------|------------------|
| T1: Agent got stuck: T1 requires schedule seed records, but no supported make/model/year, task intervals, or manufacturer citations have been selected. The Plan says not to invent schedule values. | docs/plan.md Section 3, Screens & Build Order; docs/data-api-design.md Section 1, MaintenanceSchedule | true | Not fixed |
| T1: Historical Week 7 gap: T1 required a sample Driver, but at that time the simulated credentials were not approved and no fabricated account/password-hash fixture was specified. | docs/data-api-design.md Section 0, Proposed simulated behaviors, and Section 1, Driver; docs/plan.md ADR-05 | true | Not fixed in the Week 7 re-run; Q5 and project-level Week 8 authorization now define the fixture and demo boundary. |
| T1/T5: ASSUMPTION: Use the Honda Civic 2015 at 60,000 miles from R1, the 62,000 and 65,000 due points from R4, and the Plan's explicitly fabricated 5,000-mile fixture to seed 2,000- and 5,000-mile intervals. These are test fixtures, not verified manufacturer recommendations or citations. | docs/specification.md Section 4, R1 and R4; docs/plan.md Section 3, review cases and sample interval; docs/data-api-design.md Section 1, MaintenanceSchedule | true | Not fixed |
| T5: ASSUMPTION: Use "Oil change" and "Fluid check" for the two schedule task names and author short explanations, because R4 gives due points but no names or explanations for both tasks. | docs/specification.md Section 1, Problem and Evidence, and Section 4, R6; docs/data-api-design.md Section 1, MaintenanceSchedule | true | Not fixed |
| T1: ASSUMPTION: Hash the T1 fixture password using PBKDF2-HMAC-SHA-256 with 100,000 iterations and a fixed, non-secret salt, serialized inside password_hash. | docs/specification.md Section 5, Q5; docs/data-api-design.md Section 0, Week 8 simulated behaviors; Section 1, Driver | true | Fixed for the T1 fixture by Q5; Q13 project-authorizes reuse of the representation for new simulated T2 accounts. |
| T1: ASSUMPTION: Set reminders_enabled to false and use a fixed timestamp for the required created_at seed field; the Driver design does not specify their initial values for fabricated seed data. | docs/data-api-design.md Section 1, Driver; Section 4, POST /drivers | true | Not fixed |
| T1: ASSUMPTION: Log a sanitized Driver record in the browser console and omit phone/password_hash, because the task requests console visibility while the Data & API Design identifies both as sensitive. | docs/tasks.md Section 1, T1 Done when; docs/data-api-design.md Section 0, Sensitive fields | true | Fixed |
| T1: ASSUMPTION: Use the R24 formatted sample phone number in the seed record; R28 and POST /drivers specify 10 digits but do not say whether punctuation is accepted or normalized. | docs/specification.md Section 4, R24 and R28; docs/data-api-design.md Section 4, POST /drivers | true | Fixed |
| T1/T2: Historical Week 7 gap: use of R24's fabricated phone/password example as the sample Driver credential had not been approved or separately specified. | docs/specification.md Section 4, R24; docs/data-api-design.md Section 0, Proposed simulated behaviors; docs/plan.md ADR-05 | true | Not fixed in the Week 7 re-run; Q5 and project-level Week 8 authorization now define the separate fixture. |
| T1: ASSUMPTION: Use fixed valid UUID values for seed primary and foreign keys because the documents specify UUID types but no fixture IDs. | docs/data-api-design.md Section 1, Driver, Car, and MaintenanceSchedule | true | Fixed |
| T1: ASSUMPTION: Seed MaintenanceCompletion with an empty list because T1 requires no sample completion and no agreed completion fixture is specified. | docs/tasks.md Section 1, T1; docs/data-api-design.md Section 1, MaintenanceCompletion | true | Fixed |
| T1: ASSUMPTION: Load the first fabricated Driver and only its linked Car for console inspection; an active signed-in driver/session is not yet available in T1. | docs/plan.md Section 3, Shared data service; docs/data-api-design.md Section 4, POST /sessions; docs/tasks.md Section 1, T1 and T3 | true | Not fixed |
| T1: ASSUMPTION: Use developer-facing error text when the required sample Driver, linked Car, or supported schedule seed is absent; the documents define no seed-loading error copy. | docs/tasks.md Section 1, T1 Done when; docs/data-api-design.md Section 0, Build option | true | Not fixed |
| T2: T2/R24 expects sign-up to leave the driver signed in, but POST /drivers returns only {id, phone} and POST /sessions is a separate operation. | docs/specification.md Section 4, R24; docs/data-api-design.md Section 4, POST /drivers and POST /sessions | true | Fixed by calling POST /sessions after successful account creation; Q7 defines the session-failure recovery. |
| T3: Simulated session lifetime and browser storage behavior were not defined by the API contract. | docs/data-api-design.md Section 4, POST /sessions; docs/plan.md ADR-08 and Section 3, Session and navigation flow; docs/specification.md Section 5, Q14 | true | Fixed by project-level Q14 authorization on 2026-12-09 local / 2026-12-10 UTC: use ADR-08's tab-scoped `sessionStorage` behavior; no individual owner approval is claimed. T2 still holds its immediate sign-up session in memory only. T2 human acceptance is reported passed by the requester, but teammate verification is outstanding; T3 remains not started. |
| T3: ASSUMPTION: Use the visible label "Simulation only." because ADR-05 requires labeling the simulation but no exact label copy is provided. | docs/plan.md ADR-05 and Section 3, Screen 3; docs/data-api-design.md Section 0, Proposed simulated behaviors | true | Not fixed |
| T2: ASSUMPTION: After sign-up, route a new account to car setup and an existing account to My Car; the post-authentication destination is not specified. | docs/specification.md Section 3, S1; docs/plan.md Section 3, Screens 2–4 | true | Fixed |
| T2: The API defines a 409 duplicate-phone conflict but no exact message for the sign-up screen. | docs/data-api-design.md Section 4, POST /drivers; docs/style-guide.md Section 4, Form field | true | Fixed |
| T2: Phone formatting and normalization for account creation. | docs/specification.md Section 4, R28; docs/data-api-design.md Section 4, POST /drivers | true | Fixed by R28: ignore spaces, dashes, dots and parentheses when validating; use the resulting 10 digits for phone matching and uniqueness. |
| T4: ASSUMPTION: Use field-specific errors for missing make, model, or year and malformed integer values; only the missing-mileage message is exact. | docs/specification.md Section 4, R2–R3; docs/data-api-design.md Section 4, POST /cars; docs/style-guide.md Section 4, Form field | true | Fixed |
| T4: ASSUMPTION: Show an explicit error if a driver already has a car; the unique driver_id constraint has no specified user-facing conflict behavior. | docs/data-api-design.md Section 1, Car, and Section 4, POST /cars | true | Not fixed |
| T5: The endpoint's computed due fields and unsupported-car shape were unspecified. | docs/data-api-design.md Section 4, GET /cars/:id/upcoming-maintenance; docs/plan.md Section 2, Data handoff | true | Fixed by project-authorized Q8–Q10 response contract |
| T7: The task-detail endpoint requires a general-guidance notice but does not define its response field or shape. | docs/data-api-design.md Section 4, GET /maintenance-tasks/:id; docs/specification.md Section 4, R7 | true | Not fixed |
| T6: ASSUMPTION: Use concise UI states for no saved car and missing task because the 404/no-car cases have no exact screen copy. | docs/data-api-design.md Section 4, GET /cars/me and GET /maintenance-tasks/:id; docs/plan.md Section 3, Screens 2 and 5 | true | Not fixed |
| T8: ASSUMPTION: Use field-specific copy for an empty completion date/mileage and invalid negative or fractional mileage; the Style Guide defines numeric rules but not these exact messages. | docs/specification.md Section 4, R11–R12; docs/data-api-design.md Section 4, POST /cars/:id/completions; docs/style-guide.md Section 4, Form field | true | Fixed |
| T8: Completion validation conflicts: Data & API Section 1 rejects any mileage below the car reading, while Spec R33 and Data & API Section 4 allow lower mileage for past-dated entries. | docs/data-api-design.md Section 1, Failure behavior; Section 4, POST /cars/:id/completions; docs/specification.md Section 4, R12 and R33; docs/plan.md Section 2, Review items | true | Not fixed |
| T8: The Specification still marks Q4 as Open/ASSUMPTION while Plan ADR-07 treats historical maintenance as confirmed; this build follows R33/ADR-07. | docs/specification.md Section 5, Q4; docs/plan.md ADR-07 and Section 2, Review items | true | Fixed |
| T8: Historical completion ordering for same-date records and which timezone defines "today" are unspecified. | docs/plan.md Section 2, Review items before approval; docs/data-api-design.md Section 1, MaintenanceCompletion; docs/specification.md Section 4, R11–R12 and R33 | true | Not fixed |
| T9: The completion endpoint and Plan require a saved result and reload read-back, but exact response fields for the completion, car, and next due value are unfinished. | docs/data-api-design.md Section 4, POST /cars/:id/completions; docs/plan.md Section 2, Data handoff and review items; docs/specification.md Section 4, R9–R10 and R32–R34 | true | Resolved by project authorization as Q18. |
| T9: ASSUMPTION: Persist car and completion changes together in one browser-storage snapshot to honor all-or-nothing completion saves; the simulation's atomic storage mechanism is unspecified. | docs/plan.md ADR-06/09; docs/data-api-design.md Section 0, Authorized course-demo persistence boundary | true | ADR-09 boundary project-authorized for the demo; implementation remains outstanding. |
| T18: T18's task trace omits R32–R34 although Plan review says T18 must include them. | docs/tasks.md Section 1, T18; docs/plan.md Section 2, Task cross-review | true | Fixed |
| T11/T18: The user's no-testing rule prevents T11 responsive/keyboard checks and T18 acceptance tests/results, which their Done when checks require. | docs/tasks.md Section 1, T11 and T18; docs/plan.md Section 3, Task execution sequence | true | Fixed |
| T11: ASSUMPTION: Use #EFF6FF for the secondary button's light-blue hover because the Style Guide requires that treatment but gives no exact color. | docs/style-guide.md Section 2, Colors; Section 4, Button (secondary) | true | Fixed |
| T5: The API status `upcoming` conflicts with the earlier UI-status wording and no due-soon threshold was specified. | docs/style-guide.md Section 4, Card; docs/plan.md Section 3, Screen 2; Spec Q12 | true | Fixed by project-authorized Q12: display "Scheduled"; no due-soon threshold |
| T8: ASSUMPTION: Use "Please enter a valid date." for malformed calendar dates because the completion contract gives exact copy only for future dates. | docs/data-api-design.md Section 4, POST /cars/:id/completions; docs/style-guide.md Section 4, Form field | true | Fixed |
| T4: ASSUMPTION: Accept any whole-number car year because the Car field is an integer and the documents define no minimum, maximum, or supported input range. | docs/data-api-design.md Section 1, Car; docs/specification.md Section 4, R1–R3 | true | Fixed |
| T5: Empty supported schedules had no exact response or screen copy. | docs/data-api-design.md Section 4, GET /cars/:id/upcoming-maintenance; docs/plan.md Section 3, Screen 2; Spec Q10 | true | Fixed by project-authorized Q10 empty response and copy |
| T6: ASSUMPTION: Use "Loading..." and "Please wait" for loading/submission feedback; the documents require feedback and duplicate-submit prevention but do not define its copy. | docs/style-guide.md Section 4, Button (primary); docs/plan.md Section 3, Screens 2 and 6 | true | Fixed |
| T1/T5: Implementation error: the sample-data console log ran with an active session, and due-mileage calculation used completion records belonging to other cars. Both conflict with driver-only data access. | docs/specification.md Section 4, R13; docs/plan.md Section 3, Screens 1 and 3; docs/data-api-design.md Section 1, Car and MaintenanceCompletion | true | Fixed |
| T2: `POST /drivers` requires `reminders_enabled`, but its initial value was unspecified. | docs/data-api-design.md Section 1, Driver; Section 4, POST /drivers; docs/specification.md Section 5, Q6 | true | Fixed by project-authorized Q6 for the Week 8 demo: set it to `true`; no individual owner approval is claimed. |
| T2: `POST /drivers` requires `created_at`, but its source and time basis were unspecified. | docs/data-api-design.md Section 1, Driver; Section 4, POST /drivers; docs/specification.md Section 5, Q6 | true | Fixed by project-authorized Q6 for the Week 8 demo: generate it at successful account creation as a UTC ISO 8601 timestamp; no individual owner approval is claimed. |
| T5: The mileage-only schedule had no date interval or vehicle date baseline, so a calendar due date could not be calculated. | docs/specification.md Section 4, R5; docs/data-api-design.md Section 1, MaintenanceSchedule; docs/plan.md Section 3, Screen 2; Spec Q11 | true | Fixed by project-authorized Q11: preserve `due_date: null`, return computed `due_mileage`, and omit the calendar date in UI |
| T2/T3/T4/T5/T6/T18: Specification requirements R36–R39 are P1, but the Plan's P1 mapping and task list omit them; T18's trace also omits R36–R39. These cover the no-history baseline note, duplicate-phone feedback, routing to car setup when no car exists, and the car-year range. | docs/specification.md Section 4, R36–R39; docs/plan.md Sections 2–3; docs/tasks.md Section 1, T2–T6 and T18 | true | Resolved in Plan and Tasks crosswalks; acceptance checks remain outstanding. |
| T5: The documents identify supported vehicles by make/model/year but do not say whether matching is case-sensitive or ignores surrounding spaces. | docs/data-api-design.md Section 1, MaintenanceSchedule; docs/specification.md Section 5, Q15 | true | Resolved by project-authorized Q15: trim make/model, compare case-insensitively, compare year exactly. |
| T7: MaintenanceSchedule provides one `explanation` field, while the task detail screen must explain both what maintenance is and why it matters; the documents do not define separate copy or fields for those parts. | docs/data-api-design.md Section 1, MaintenanceSchedule; docs/plan.md Section 3, Screen 5; docs/style-guide.md Section 4, Maintenance task detail | true | Approved by project-level authorization on 2026-12-09 local / 2026-12-10 UTC: show the existing explanation as one passage covering what/why, then the separate R7 notice; add no fields. |
| T2: ADR-08 needed exact behavior if account creation succeeds but session creation fails. | docs/plan.md Section 3, Session and navigation flow; docs/data-api-design.md Section 4, POST /drivers and POST /sessions; docs/specification.md Section 5, Q7 | true | Fixed by project-authorized Q7 for the Week 8 demo: preserve the account, stay signed out, show the approved message and Sign in link, do not repeat registration, and log no sensitive account data; no individual owner approval is claimed. |
| T2: The password hash representation for newly created simulated accounts was unspecified; Q5 defines the representation for the T1 seed only. | docs/specification.md Section 5, Q5 and Q13; docs/data-api-design.md Section 0, Week 8 simulated behaviors; Section 1, Driver | true | Fixed by project-authorized Q13 for the Week 8 demo: reuse the Q5 PBKDF2-HMAC-SHA-256, 100,000-iteration fixed-salt format; no individual owner approval is claimed. This remains a simulation-only format, not production password storage. |
| T3: Historical documentation mismatch: an earlier gap log marked browser session persistence "Fixed" while Plan ADR-08 still treated `sessionStorage` as pending review. | docs/tasks.md Section 3, T3 gap; docs/plan.md ADR-08 and Section 3, Session and navigation flow; docs/specification.md Section 5, Q14 | true | Resolved in the current documents: Q14 records project-level authorization dated 2026-12-09 local / 2026-12-10 UTC; no session persistence is implemented in T2. |
| T1/T2: The R24 sign-up acceptance test uses phone 555-201-4477, so the T1 sample Driver needs a separate fabricated phone/password pair to avoid the R37 duplicate-phone outcome. | docs/specification.md Section 4, R24 and R37; docs/specification.md Section 5, Q5; docs/data-api-design.md Section 0 | true | Fixed — Q5 fixture uses 202-555-0101 and a separate fictional demo password. |
| T4: Duplicate-car request status, response and user-facing message were unspecified. | docs/specification.md Section 5, Q16; docs/data-api-design.md Section 4, POST /cars |  | Resolved by project authorization: `409`, existing-car field, exact user-facing message. |
| T8: The timezone that defines “today” for completion-date validation is unspecified. | docs/specification.md Section 5, Q17; docs/data-api-design.md Section 1, MaintenanceCompletion |  | Resolved from existing Specification §3 Dates: use the calendar date on the driver's phone or computer; no timezone assumption remains. |
| T9: Exact completion success response and storage-failure message were unspecified. | docs/specification.md Section 5, Q18–Q19; docs/data-api-design.md Section 4, POST /cars/:id/completions; docs/plan.md ADR-09 |  | Resolved by project authorization: Q18 `201` result body and Q19 exact retained-input error copy. |
---

## 4. Build Notes (Week 8)

*What the final test build simulated or left out. Together with the documents, this is the handoff to System Implementation.*

- **Live URL:** https://edwarka.github.io/Team-1-System-Design-Final-Project/
- **Deployment:** GitHub Pages runs [#6](https://github.com/edwarka/Team-1-System-Design-Final-Project/actions/runs/48452818905) for `353a08d`, [#7](https://github.com/edwarka/Team-1-System-Design-Final-Project/actions/runs/48453031653) for `588070b`, and [#8](https://github.com/edwarka/Team-1-System-Design-Final-Project/actions/runs/48454123551) for `6991718` succeeded on 2026-12-10. After the Week 8 demo/matcher commit `1a661f1`, Pages run [#10](https://github.com/edwarka/Team-1-System-Design-Final-Project/actions/runs/48456594209) succeeded. The live URL was checked after deployment; five sample maintenance cards loaded, About navigation worked, and no console/page errors were recorded. The browser test restored its temporary localStorage overrides. The cached-starter issue seen after run #4 was not present.
- **Deployment:** GitHub Pages run [#13](https://github.com/edwarka/Team-1-System-Design-Final-Project/actions/runs/48459252921) for commit `2fc6fa0` completed successfully on 2026-12-10. The live Home and Sign-in routes rendered, the fictional T1 fixture signed in, and My car showed all five scheduled Toyota maintenance cards at 50,000 or 55,000 miles. This live check is implementation evidence, not human or teammate acceptance.
- **Deployment:** GitHub Pages run [#15](https://github.com/edwarka/Team-1-System-Design-Final-Project/actions/runs/48459897538) for commit `e5932e0` and run [#16](https://github.com/edwarka/Team-1-System-Design-Final-Project/actions/runs/48460363349) for commit `19fc318` both completed successfully on 2026-12-10. The latest live application was opened with cache bypass and tested at 320px.
- **Deployment:** GitHub Pages run [#17](https://github.com/edwarka/Team-1-System-Design-Final-Project/actions/runs/48460560880) completed successfully for commit `19fc318` on 2026-12-10. The subsequent documentation commit `568593b` added records only; no application code changed.
- **Simulated:** T0–T5 and the P1 screens use fictional accounts and browser-only storage. Passwords use fixed-salt PBKDF2 demo format and are not production authentication. T3 stores only `{token,driver_id}` in `sessionStorage` under `team1-vmt-session-v1`. Data mutations use a single `team1-vmt-data-v1` JSON snapshot for ADR-09. Authorized P2 reset codes and P3 reminder log are not complete until P1 is Done. No real authentication, SMS or email provider is connected.
- **Not built:** P2 T12–T15 and P3 T16–T17 remain outstanding. T18, final human acceptance, teammate verification, and formal sign-off still require actual participation. P3 is not required for the P1 Week 8 objective.
- **Acceptance checks:** T0's published sample routes (Home, Collection, item detail, About) rendered; Collection showed 10 sample records. T1 local check (December 9, 2026): JavaScript syntax, seed JSON parsing, UUID/entity-field/linkage/hash checks, and `git diff --check` passed. Manual browser fixture inspection returned one linked 2020 Corolla at 45,000 miles, five schedule rows at 5,000/10,000-mile intervals, and zero completions; console diagnostic output contained no phone, email or password hash, and the page had no JavaScript errors. Browser checks also confirmed localStorage overrides are read and malformed saved JSON is reported. Michal Broniek verified T1 on 2026-12-09. Live T1 check (2026-12-10): explicitly imported `getDemoFixture()`; the published function returned the linked Corolla, five rows and zero completions, with no sensitive console output or JavaScript errors. After deployment, Home, Collection, detail and About navigation worked; 10 starter records appeared, the detail image loaded, and the walkthrough had no page errors. **T2 local implementation check (2026-12-10; human acceptance and teammate verification pending):** `node --check` passed for `data.js`, `app.js`, the sign-up component and landing component; `git diff --check` passed. Browser/API checks verified valid R24 sign-up with `555-201-4477` and `Oilchange#1` created an account with the exact documented Driver fields, normalized phone, `reminders_enabled: true`, UTC ISO `created_at`, and no plaintext password; the immediate session matched its Driver. R27 and R28 invalid-input messages were exact, inputs remained available for correction, and no account was saved. Duplicate phone returned 409 with R37 copy; `(555) 201-4477` and `5552014477` resolved to the same account. The Q7 session-failure path was exercised by rejecting the session hash operation after account creation: the account remained saved, no session was persisted, the exact recovery message and `#/sign-in` link appeared, registration could not be resubmitted, and the console contained only a generic failure message. Signup and landing pages fit 320px without horizontal overflow; form controls and button measured 44px high with the documented border/radius/colors. The fixture password hash remained compatible. After Pages run #6, the live URL accepted a valid test signup, loaded all five sample maintenance cards, and navigated to About; no browser page or console errors were observed, and test account data was cleaned. No teammate verification has been performed for T2.
- **T5 local implementation check (2026-12-09; human acceptance and teammate verification pending):** JavaScript syntax and `git diff --check` passed. Browser response for the sample car contained the exact `car_id` and item fields, five mileage-only items sorted at 50,000 then 55,000 miles, `due_date: null`, and API `status: "upcoming"`. Same-car latest-date/highest-mileage completion logic calculated 54,000 miles for the oil task, while another car's 90,000-mile completion was ignored. Unsupported car returned HTTP-equivalent 404 with the exact `CAR_NOT_FOUND` body and the screen displayed R8's exact message. UI showed "Scheduled" and "Due at [mileage] miles", omitted calendar dates, used the Style Guide card border/radius/padding, fit 320px without horizontal scrolling, and had no page or console errors. After run #6, the live My car route rendered five sample maintenance cards; the previous cached-starter issue was not present in the fresh browser. T5 human acceptance and teammate verification remain pending.
- **T5 live acceptance recheck (2026-12-10; human acceptance and teammate verification pending):** On the published site after Pages run #7, the supported sample car returned `car_id` and `items` with the exact documented item fields, five items sorted by due mileage (four at 50,000, one at 55,000), `due_date: null`, and API status `upcoming`; the UI showed five "Scheduled" cards and due mileage. An unsupported ID returned 404 with `CAR_NOT_FOUND` and the exact documented body, and the screen showed the exact R8 message. After restoring the fixture, all five cards returned. No browser page or console errors were observed. This automated browser/API run is not human acceptance or teammate verification.
- **T5 Q15 local matcher check (2026-12-10; automated, not human acceptance):** `node --check data.js` and `git diff --check` passed. The local API check verified the five seeded mileage-only items remain sorted and returned, trimmed/case-insensitive make/model values match, a different year does not match, and an unsupported car returns the documented 404. This validates the newly authorized matcher only; T5 human acceptance and teammate verification remain pending.
- **T5 Q15 live matcher check (2026-12-10; automated, not human acceptance):** After Pages run #10, the published `data.js` matched a fixture Car with trimmed, case-varied make/model values, excluded a schedule with a different year, returned all five expected items, and returned `404 CAR_NOT_FOUND` for an unsupported ID. The temporary fixture changes were restored. The live My Car page displayed four cards due at 50,000 miles and one at 55,000 miles, each labeled "Scheduled"; About navigation worked and a reload produced no console or page errors. T5 human acceptance and teammate verification remain pending.
- **P1 local browser walkthrough (2026-12-10; automated, not human acceptance):** The app loaded on a local HTTP server with JavaScript modules and navigation working. The fictional T1 fixture signed in successfully, the My car page showed five "Scheduled" cards in mileage order, and the Oil change detail showed the exact general-guidance notice and Mark as done action. A past-dated 46,000-mile oil-change completion displayed "Saved. Next oil change due at 56,000 miles.", reload preserved the session, and History showed the saved completion at 46,000 miles on 2026-12-09. This is implementation evidence, not teammate or human sign-off.
- **P1 verification matrix (2026-12-10; automated implementation evidence):** R1–R3 have implemented car setup and field validation; R4–R5 return and render due mileage; R6–R7 are implemented on the task detail screen; R8 maps unsupported schedules to the exact R8 message; R9–R12 implement history and date/mileage validation; R13 enforces the active owned car; R14 was checked in browser layouts but requires a 320px human pass; R15 gives visible labels; R24–R28 implement account validation and duplicate-phone handling; R32–R34 implement completion success, recalculation and higher-mileage advancement; R36–R39 implement no-history copy, duplicate sign-up, setup routing and year range. These checks do not replace human acceptance or teammate verification.
- **P2/P3 verification:** T12–T14 have implemented mileage, history and reset routes. T16–T17 have implemented reminder preferences and an in-app reminder log. Exact P2/P3 acceptance remains subject to human verification; T15 performance is awaiting the specified 10-task Fast 4G measurement.
- **T15 performance check (2026-12-10; automated, not human acceptance):** Controlled Chrome-compatible network approximation used 150 ms latency, 1.6 Mbps download and 750 Kbps upload. A fresh route transition from Home to My car loaded 10 temporary maintenance items in 11.4 ms, within the 3000 ms expected threshold. The direct API response returned 10 items in 0.1 ms. Temporary schedule/snapshot changes were restored; this substitutes for, and does not claim, the exact agreed home connection or human performance review.
- **P3 live check (2026-12-10; automated, not human acceptance):** Cache-bypassed live verification showed the Reminder Preferences route. Invalid `driver@` input returned "Please enter a valid email address."; valid `driver@example.com` returned "Reminder preferences saved."; the 320px layout had no horizontal overflow. Reminder-log threshold verification requires the mileage-regex correction below and a rerun.
- **P3 live reminder-log recheck (2026-12-10; automated, not human acceptance):** After signing in and enabling reminders for `driver@example.com`, updating mileage to 50,000 created named simulated entries for Tire rotation, Fluid level check, Brake inspection and Wiper inspection. No email was sent. The browser fixture and snapshot overrides were reset after testing.
- **Human acceptance status (2026-12-09 local / 2026-12-10 UTC):** The requester reported T2 and T5 human acceptance as Passed. No performer/date details or observed test cases were supplied. No teammate verification details were supplied for either task, so both remain In progress.
- **Known issues:** Human acceptance and teammate verification are not fabricated. P1 tasks and T18 remain subject to human acceptance; no named teammate verification is claimed. Q5–Q15 and ADR-09 are project-authorized; Q16, Q18 and Q19 are also resolved for the demo, not by named individual approval. The fixed-salt password-hash format is simulated and must not be used for production authentication. P2 T12–T14 and P3 T16–T17 need final human acceptance but implementation has been checked; T15 has a passing automated performance result. Formal document sign-offs remain outstanding. The Toyota schedule is model-year source-based, not VIN-specific.

---

## SVC Self-Check

- [X] **Simple** — each task is one action starting with a verb, small enough to finish in under a day, with a one-sentence Done when check.
- [X] **Valuable** — every task traces to a requirement or ADR; nothing is built "just because."
- [X] **Complete** — every P1 requirement has at least one task; P1 tasks come first in the Plan's build order; the cross-check has no empty cells; the implementation and gap fixes are recorded; the outstanding required items are teammate/human verification and formal document sign-off.
