# Vehicle Maintenance Tracker: Data & API Design

> **When:** Week 3 (Sections 0–2), Week 4 (Sections 3–4) · **Owner:** Architecture Lead (in a team of 4, the Data & API owner) · **Done when:** every item in the SVC Self-Check at the end is true.
>
> **Version:** 1.0
>
> **Approval status:** Approved for Week 8 demo.
> **Document owner:** Nasif Rahman — Architecture Lead, Data & API.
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
> **Filled-in Example:** `docs/examples/data-api-design-example.md`

This document turns the Spec's nouns into data and its user actions into endpoints. If the built app and this document disagree, this document wins until it's deliberately changed. Unresolved questions go in the Spec's Open Questions.

---

## 0. Database & Storage

**Database:** PostgreSQL via Supabase, aligned with Plan ADR-00. Relational fits this data well: every entity below is a clean table with foreign keys, and nothing needs document-style nesting.

**Build option:** Simulated backend for the course build (JSON seed data and browser storage, per ADR-00). Designing for the real database above so the simulation can be swapped out later without changing entity names, fields, or endpoints.

**Week 8 simulated behaviors (project-level authorization, 2026-12-09 local / 2026-12-10 UTC; no individual owner approval is claimed):** Sign-up and sign-in use fabricated identities and browser-only storage, clearly labeled as simulated. The T1 fixture and its limitations are recorded in Spec Q5. Passwords are stored only as `password_hash`; Q13 reuses the Q5 PBKDF2-HMAC-SHA-256 representation with 100,000 iterations and a fixed, non-secret salt for new simulated accounts. This fixed-salt format is not production password storage. Q6 and Q7 set new Drivers' `reminders_enabled` to `true`, generate `created_at` at successful account creation as a UTC ISO 8601 timestamp, and define recovery when session creation fails after account creation. Q14 specifies that T3 stores only the existing `POST /sessions` response's `{token, driver_id}` in `sessionStorage` under `team1-vmt-session-v1` for the browser page-session lifetime, validates the session shape and that the Driver exists before driver-owned reads, and removes only that entry on sign-out. Normal tab closure ends the page session; browser session restoration and copied tabs are not guaranteed logout boundaries. This client-side storage choice adds no endpoint or entity fields and is not real authentication or cross-device persistence; no session persistence has been added to T2. Q15 matches schedule make/model after trimming and case-insensitively, with exact year matching. P2 password reset and P3 reminder simulations are authorized only for this demo: a fabricated reset code is shown on screen instead of being texted, and reminder emails are written to a visible in-app notification log instead of being sent. No real authentication, SMS, or email provider is connected.

**Authorized course-demo persistence boundary (ADR-09):** Use one JSON snapshot in `localStorage` under `team1-vmt-data-v1`, containing arrays named `Driver`, `Car`, `MaintenanceSchedule`, `MaintenanceCompletion`, and `PasswordReset`. Prepare and validate a candidate snapshot and replace the key once; publish the candidate to the active data view only after the write succeeds. A failure leaves the prior snapshot and active view unchanged, retains the user's completion inputs, and shows "We couldn't save that change. Your information is still here. Please try again." (Spec Q19). This project authorization approves the single-writer demo boundary, not multi-tab locking, production durability, or a real database transaction.

**We store:** A driver's account (phone number, password), their one car (make, model, year, mileage), the maintenance schedule for supported vehicles, every completed maintenance task with its date and mileage, and short-lived password reset codes.

**We do NOT store:** Plaintext passwords (password_hash only). Reset codes outlive their 10-minute window only long enough to expire; an expired or used code is never valid again regardless of what's in the table.

**Sensitive fields:** phone (login identifier), password_hash, email (optional, reminders only), reset code. All four are scoped to a single driver and never exposed to another driver, per Constitution 2.

*This template assumes a relational database (tables, rows, keys).*

---

## 1. Entities

**Key:** `PK` = identifies each row · `FK → Entity` = points to another entity's PK · `Unique` = no two rows can share this value. For every FK, say what happens when the parent is deleted: **block** it, or **delete** the children too.

**Entity: Driver**

| Field | Type | Key | Required? | Req ID |
|-------|------|-----|-----------|--------|
| id | uuid | PK | Yes | |
| phone | string | Unique | Yes | R24, R25, R26, R28 |
| password_hash | string | | Yes | R24, R27 |
| email | string | | No | R20, R21, R22 |
| reminders_enabled | boolean | | Yes | R20 |
| created_at | timestamp | | Yes | |

For the T1 seed, `id` is a fixed valid UUID; the human-readable label `DEMO-DRIVER-001`, the supplied name, and the proposed account-type/status labels are not Driver fields. The demo phone, email, password-hash representation, `reminders_enabled`, and `created_at` assumptions are documented in Spec Q5. The seeded account is fictional and must never be treated as production authentication.

**Entity: Car**

| Field | Type | Key | Required? | Req ID |
|-------|------|-----|-----------|--------|
| id | uuid | PK | Yes | |
| driver_id | uuid | FK → Driver, Unique | Yes | R1, R13, Scope (one car per driver) |
| make | string | | Yes | R1, R2 |
| model | string | | Yes | R1, R2 |
| year | integer | | Yes | R1, R2 |
| mileage | integer | | Yes | R1, R2, R16 |
| initial_mileage | integer | | Yes | R10, R17 (Q1) |

`mileage` is the car's current reading, updated by R16 whenever the driver logs a new number. `initial_mileage` is captured once at setup (R1) and never changes again.

**Q1, missing-service-history rule:** a task's due point is `initial_mileage + interval_miles` until the driver actually logs a completion for it, at which point it becomes `completed_mileage + interval_miles` from that completion. Updating the car's current `mileage` (R16) never moves a due point; it only changes whether a task shows as overdue (current `mileage` ≥ due point, R17). This closes the bug Delorean found in the prototype, where raising a car's mileage was silently pushing an unlogged task's due point forward and hiding work that was actually due. The assumption built into `initial_mileage`: a car is treated as freshly serviced on every task as of setup, since setup only collects make, model, year, and mileage (R2 caps it at four fields, so there's no room to ask what was last done and when). This can show a task as "not due yet" when it's really overdue for a car that wasn't freshly serviced, and the team should decide if that tradeoff needs a caveat in the UI copy.

**Q15 schedule matching (approved for Week 8 demo by project-level authorization on 2026-12-09 local / 2026-12-10 UTC; no individual owner approval is claimed):** Trim make and model values, compare them case-insensitively, and compare year exactly. Do not normalize or alter stored entity fields.

Delete rule: if a Driver is deleted, their Car is deleted too. No requirement covers account deletion yet; this is an assumption to flag for the team, chosen because an orphaned car with no owner conflicts with Constitution 2.

**Entity: MaintenanceSchedule**

Reference data, not driver input; seeded for a limited, curated list of vehicles. Resolves Open Question Q1: schedules come from hand-built standard intervals sourced from published manufacturer-recommended intervals for a limited set of supported make/model/year combinations, not a live outside data source. A car whose make/model/year has no matching row falls back to R8's "we don't have a schedule for this car yet" message.

| Field | Type | Key | Required? | Req ID |
|-------|------|-----|-----------|--------|
| id | uuid | PK | Yes | |
| make | string | | Yes | R8 (Q1) |
| model | string | | Yes | R8 (Q1) |
| year | integer | | Yes | R8 (Q1) |
| task_name | string | | Yes | R6 |
| explanation | text | | Yes | R6, R7, Constitution 1 |
| interval_miles | integer | | Yes | R4, R10, R17 (Q1) |

**T1 Toyota Corolla fixture source (reference notes, not entity fields):** Toyota, *2020 Corolla Warranty & Maintenance Guide*, "Maintenance Log," printed p. 38, [official PDF](https://assets.sia.toyota.com/publications/en/omms-s/T-MMS-20Corolla/pdf/T-MMS-20Corolla.pdf). The 5,000-mile/6-month column lists tire rotation, tire inspection, fluid-level inspection, wiper-blade inspection, and visual inspection of brake linings/drums and pads/discs. The 10,000-mile/12-month column lists engine oil and oil filter replacement, tire rotation, and the corresponding inspections. The fixture uses mileage intervals only; the guide's time intervals are not represented in `MaintenanceSchedule`, whose documented fields have no date interval. The source is model-year specific, not VIN-specific; exact trim/engine applicability has not been independently verified.

The T1 fixture uses only the existing `MaintenanceSchedule` fields. Its schedule rows and plain-language explanations are listed in Spec Q5; no citation or vehicle-identity fields are added to the entity. The 45,000-mile `Car.initial_mileage` is the Q1 baseline because T1 includes no maintenance completions.

**Entity: MaintenanceCompletion**

| Field | Type | Key | Required? | Req ID |
|-------|------|-----|-----------|--------|
| id | uuid | PK | Yes | |
| car_id | uuid | FK → Car | Yes | R9, R13 |
| schedule_id | uuid | FK → MaintenanceSchedule | Yes | R9, R10 |
| completed_date | date | | Yes | R9, R11 |
| completed_mileage | integer | | Yes | R9, R12 |

Delete rules: if the Car is deleted, its completions are deleted too (same account-deletion assumption as above). If a MaintenanceSchedule row is deleted, that's blocked as long as any completion still references it, so completed history never loses its task name and explanation.

**Failure behavior:** a future-dated completion (R11), or a same-day completion with mileage lower than the car's last recorded mileage (R12), writes nothing. A past-dated completion may use lower mileage (R33); it is saved to history without lowering `Car.mileage`, and the service-ordering rule determines its effect on the due baseline. A rejected completion creates no `MaintenanceCompletion` row and changes neither `Car.mileage` nor `Car.initial_mileage`. A successful save runs ADR-06's single operation: write the completion, advance `Car.mileage` only if the completion's mileage is higher, and recalculate next due from the completion data rather than storing it separately. Determine “today” from the date on the driver's device, as specified in Spec §3 Dates.

**Entity: PasswordReset**

| Field | Type | Key | Required? | Req ID |
|-------|------|-----|-----------|--------|
| id | uuid | PK | Yes | |
| driver_id | uuid | FK → Driver | Yes | R29 |
| code | string | | Yes | R29, R31 |
| expires_at | timestamp | | Yes | R31 |
| used | boolean | | Yes | R30, R31 |

Delete rule: if the Driver is deleted, their reset records are deleted too.

---

## 2. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
  DRIVER ||--o| CAR : owns
  CAR ||--o{ MAINTENANCE_COMPLETION : has
  MAINTENANCE_SCHEDULE ||--o{ MAINTENANCE_COMPLETION : fulfills
  DRIVER ||--o{ PASSWORD_RESET : requests

  DRIVER {
    uuid id PK
    string phone UK
  }
  CAR {
    uuid id PK
    uuid driver_id FK "also Unique, one per driver"
  }
  MAINTENANCE_SCHEDULE {
    uuid id PK
  }
  MAINTENANCE_COMPLETION {
    uuid id PK
    uuid car_id FK
    uuid schedule_id FK
  }
  PASSWORD_RESET {
    uuid id PK
    uuid driver_id FK
  }
```

*`||--o{` means "one to zero-or-many". `||--o|` means "one to zero-or-one".*

---

## 3. Normalization Check

- [x] **1NF** — every field holds one value (no lists or comma-separated values in a field).
- [x] **2NF** — every field depends on the whole primary key.
- [x] **3NF** — no field depends on another non-key field (e.g. don't store `event_name` on a photo — store `event_id`).

**Intentional exceptions:** None. Every entity uses a single-column `id` as its primary key, so there's no partial-dependency risk under 2NF. Under 3NF, next-due values and overdue status are deliberately computed from `initial_mileage`, `completed_mileage`, and `interval_miles` rather than stored as their own fields — this avoids a second copy of that value going stale when mileage changes.

---

## 4. API Endpoints

*One row per user action. The path names a thing; the method says what to do with it.*

| Req ID | Method | Path | Request | Success response | Errors | Who can call it |
|--------|--------|------|---------|------------------|--------|-----------------|
| R24, R27, R28 | POST | `/drivers` | `{phone, password}` | `201` new driver `{id, phone}` | `400` password under 8 characters, `400` phone not 10 digits, `409` phone already registered | Anyone |
| R25, R26 | POST | `/sessions` | `{phone, password}` | `200` `{token, driver_id}` | `401` no match | Anyone |
| R29 | POST | `/password-resets` | `{phone}` | `200` "code sent" | — | Anyone |
| R30, R31 | PATCH | `/password-resets/:code` | `{new_password}` | `200` "password changed" | `400` code wrong or expired | Anyone |
| R1, R2, R3 | POST | `/cars` | `{make, model, year, mileage}` | `201` new car, sets `initial_mileage` to `mileage` | `400` names the missing field | Member |
| R1, R13 | GET | `/cars/me` | | `200` driver's own car | `404` no car yet | Member |
| R16, R17 | PATCH | `/cars/:id/mileage` | `{mileage}` | `200` updated car, overdue flags refreshed | `400` lower than last entry | Member |
| R4, R5, R8, R23 | GET | `/cars/:id/upcoming-maintenance` | | `200` `{data:{car_id,items:[{maintenance_id,service_name,due_date,due_mileage,status}]}}`; `due_date` and `due_mileage` are nullable when that due basis is unavailable; empty schedules return `items:[]` | `404` `{error:{code:"CAR_NOT_FOUND",message:"The requested vehicle was not found."}}` | Member |
| R6, R7 | GET | `/maintenance-tasks/:id` | | `200` `{task_name, explanation}` plus general-guidance notice | `404` | Member |
| R9, R10, R11, R12, R32, R33, R34 | POST | `/cars/:id/completions` | `{schedule_id, completed_date, completed_mileage}` | `201` completion saved; car mileage advances if the completion's mileage is higher; next-due recalculates | `400` future date, `400` mileage lower than car's current reading for a same-day entry | Member |
| R18, R19 | GET | `/cars/:id/completions` | | `200` history newest first, or "No maintenance recorded yet." | `404` | Member |
| R20, R21 | PATCH | `/drivers/:id/reminder-settings` | `{reminders_enabled, email}` | `200` updated settings | `400` invalid email | Member |

**Q16 duplicate-car contract (Approved for Week 8 demo, 2026-12-09 local / 2026-12-10 UTC):** `POST /cars` returns `409` with `{error:{code:"CAR_ALREADY_EXISTS",message:"You already have a saved car. Use My car to update it."}}`. No car record is written and the existing car remains unchanged.

**Q18 completion success contract (Approved for Week 8 demo, 2026-12-09 local / 2026-12-10 UTC):** `POST /cars/:id/completions` returns `201` `{completion:<MaintenanceCompletion>,car:<Car>,next_due:{due_date:null,due_mileage:<integer>}}`. The mileage-only demo uses `due_date:null`; no success response is shown unless the candidate snapshot is stored.

**Q19 storage-failure contract (Approved for Week 8 demo, 2026-12-09 local / 2026-12-10 UTC):** When the single snapshot write throws or cannot be committed, the app retains entered completion inputs and shows "We couldn't save that change. Your information is still here. Please try again." It makes no success or persisted-state claim and leaves the prior active snapshot unchanged.

*Common status codes: `200` OK · `201` Created · `400` bad input · `401` not logged in · `403` not allowed · `404` not found · `409` conflict (e.g. duplicate).*

R22 (sending the reminder email itself) isn't its own endpoint — it's a system action triggered when a mileage update crosses a due threshold. R13 is covered cross-cutting: every `Member` row above only ever operates on the signed-in driver's own data.

**Week 8 demo contract for `GET /cars/:id/upcoming-maintenance` (Q8–Q12 approved by project-level authorization on 2026-12-09 local / 2026-12-10 UTC; no individual owner approval is claimed):**

- `200 OK` success shape: `{ "data": { "car_id": "<requested Car.id UUID>", "items": [{ "maintenance_id": "<MaintenanceSchedule.id UUID>", "service_name": "<MaintenanceSchedule.task_name>", "due_date": null, "due_mileage": 50000, "status": "upcoming" }] } }`. `due_date` is a `YYYY-MM-DD` string only when a reliable calendar due date exists; otherwise it is `null`. For mileage-based items without a reliable date baseline, keep `due_date: null` and return `due_mileage` whenever available. Do not invent dates or assume annual mileage. The `DEMO-*` labels in the supplied decision are fixture labels, not entity IDs.
- `200 OK` supported but empty shape: `{ "data": { "car_id": "<requested Car.id UUID>", "items": [] } }`.
- `404 Not Found` unsupported-car shape: `{ "error": { "code": "CAR_NOT_FOUND", "message": "The requested vehicle was not found." } }`. When the saved car exists but has no supported schedule, the screen maps this response to R8's exact user-facing message. Q10's separate empty state is not an error.
- Match the requested `Car.id` exactly and never read another car's rows. For each matching schedule, filter completions by both `car_id` and `schedule_id`; omit completed occurrences but calculate the next service from the most recent matching completion under Q1. Sort by due date, using due mileage when applicable. Preserve API `status: "upcoming"` exactly; the Q12 UI maps that value to "Scheduled" without a due-soon threshold.
- `due_mileage` is computed from the car's fixed `initial_mileage` or the most recent matching completion mileage plus `interval_miles`. The Toyota fixture has no reliable calendar date calculation because `MaintenanceSchedule` has no date interval and `Car` has no date baseline, so its `due_date` is `null`; its `due_mileage` remains available.

---

## SVC Self-Check

- [X] **Simple** — entities are plain nouns from the Spec; paths are nouns, not verbs (`/photos`, not `/getPhotos`).
- [X] **Valuable** — every field and endpoint has a requirement ID; anything without one has been cut; sensitive fields are named and protected.
- [X] **Complete** — the documented entity and endpoint contracts match the Week 8 simulated implementation; project-level authorization resolves Q16, Q18 and Q19; no contract remains silently unresolved.
- [X] **Complete** — the database matches ADR-00; every P1 requirement that stores or reads data has its entity and endpoint; every FK has a delete rule; the ERD renders and shows cardinality; the normalization check is done, with any exception explained; every endpoint says who can call it; the team has approved it.
