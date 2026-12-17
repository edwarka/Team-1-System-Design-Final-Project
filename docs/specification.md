# Vehicle Maintenance Tracker: Specification

> **When:** Week 1 (Section 0), Week 2 (the rest), refined in Week 3 · **Owner:** Product Owner (Michal Broniek) · **Done when:** every item in the SVC Self-Check at the end is true.
>
> **Version:** 1.0
>
> **Approval status:** Approved for Week 8 demo.
> **Document owner:** Michal Broniek — Product Owner.
> **Authorization:** Project-level authorization.
> **Date:** 2026-12-09 local / 2026-12-10 UTC.
> **Scope:** Week 8 demonstration build.
>
> **Architecture Lead approval:** Approved by DeLorean Wiggins for the portfolio on December 15, 2026.
>
>**Delivery Lead approval:** Approved by Kaleb Edwards for the portfolio on December 16, 2026.
>
> **Architecture Lead – Data & API Design approval:** Approved by Nasif Rahman for the portfolio on December 16, 2026.
>
> **Scope:** Design only. Human acceptance and teammate verification are tracked separately in Tasks.
>
> **Project-level Week 8 demo authorization:** Granted 2026-12-09 local / 2026-12-10 UTC for documented demo decisions. This is not an individual owner approval.
>
> **Filled-in Example:** `docs/examples/specification-example.md`

The Spec is the source of truth for *what* you're building. Write it so a teammate, or an AI agent, could build from it without asking you a question.

---

## 0. Constitution

| # | Principle | Why it exists |
|---|-----------|---------------|
| 1 | Every maintenance task is explained in plain language (what it is and why it matters) and labeled as general guidance, pointing drivers to their owner's manual or a mechanic when in doubt. | Not knowing what the car needs is the problem we're solving, and these drivers can't tell when general advice is wrong for their car. |
| 2 | A driver's car details and maintenance history are visible only to that driver. | Maintenance records are personal. Anyone who sees a car can read its plate, and many could guess the owner's last name, so data must never be looked up by what's visible on the car alone. |
| 3 | The app never promotes or sells specific shops, parts, or products. | Drivers who can't judge advice for themselves need to trust that recommendations are about their car, not about selling them something. |

---

## 1. Problem & Evidence

**Problem and success:** Many drivers, especially first-time car owners, don't know what maintenance their car needs or when it's due. Oil changes and fluid checks get missed, and small problems turn into expensive repairs. Success: in testing with 5 to 10 drivers who don't know much about cars, at least 8 out of 10 can set up their car and tell us what maintenance is due next and when, without help.

**Evidence:**

| ID | What we heard or saw | From whom |
|----|----------------------|-----------|
| E1 | Couldn't name any maintenance beyond gas and wiper fluid, and relies on the mechanic to say what's needed. 2 of 5 drivers said this. | Drivers, interviews (Persons 2 and 4) |
| E2 | Skipped a recommended timing belt change; it snapped on the highway and destroyed the engine. All 5 described a missed or delayed task that cost them money or time. | Drivers, interviews (all 5; the story is Person 4's) |
| E3 | Agrees to whatever the shop recommends because they don't know enough to push back. | Driver, interview (Person 1) |
| E4 | Records were kept 5 different ways: glovebox receipts, the dealership's system, a notebook, the windshield sticker, a phone calendar. | Drivers, interviews (all 5) |
| E5 | Deleted a maintenance app because setup asked for too much information. Another driver installed CARFAX but kept forgetting to check it. | Drivers, interviews (Persons 4 and 1) |
| E6 | 2 of 5 wanted to check it on their phone, one while standing at the repair shop. The other 3 preferred email, a text message, or the car's dashboard screen. | Drivers, interviews (all 5; Persons 1 and 5 wanted the phone) |
| E7 | Set up the account and car without help, and named the oil change as the next service. Didn't say when it was due. | Prototype test, tester 1 (reported by Delorean Wiggins) |
| E8 | Wasn't sure the oil change had saved after marking it done. | Prototype test, tester 1 (reported by Delorean Wiggins) |
| E9 | Found it hard to remember what was on the screen and what to click. | Prototype test, tester 1 (reported by Delorean Wiggins) |
| E10 | Expected to get an email when maintenance is due. | Prototype test, tester 1 (reported by Delorean Wiggins) |
| E11 | Wanted to enter when maintenance was last done, and wasn't sure whether the app allowed past entries or how that would work. | Prototype test, tester 2 (reported by Michal Broniek) |

**Riskiest assumption:** Drivers will come back to check the app on their own, without being reminded, when maintenance is due. One interviewee installed CARFAX but kept forgetting to check it (E5), and 3 of 5 wanted reminders to come to them. In the Week 3 prototype test, tester 1 expected an email when maintenance was due (E10), which suggests the assumption doesn't hold. We added email reminders (S5, R20 to R22) as P3, so the core app works without them and we add them if time allows.

---

## 2. Scope

**In scope:** Setting up one car with its make, model, year, and mileage. Seeing upcoming maintenance with a plain-language explanation of each task. Marking tasks done with a date and mileage. Updating the car's mileage. Viewing past maintenance. Creating an account with a phone number and a password, signing in, and resetting a forgotten password by text. Logging maintenance that was done before the driver started using the app. Reminders when a task is due, if time allows (S5). Course build: the app runs without a real server, so reset codes appear on screen instead of being texted, and reminder emails are written to a reminder log in the app instead of being sent. Accounts are saved only in this browser, so the sign-in screen tells drivers not to use a real password.

**Out of scope:** More than one car per driver. Looking up a car by VIN or license plate. Connecting to the car, a sensor, or a dealer account. Recommending or booking shops, and selling parts or products. Repair cost estimates. Diagnosing problems or warning lights. A downloadable phone app. Deleting an account.

---

## 3. User Scenarios

**S1: Set up my car and see what it needs**, Priority: P1
- **Actor:** A driver who doesn't know much about cars
- **Trigger:** Wants to know what maintenance their car needs
- **Steps:** Opens the app → creates an account with a phone number and a password → enters make, model, year, and current mileage → sees upcoming maintenance, soonest first → opens a task to read what it is and why it matters
- **Success outcome:** Sees what's due next and when. Each task is explained in plain language and labeled as general guidance.
- **Failure outcome:** The app has no schedule for that car → sees "We don't have a schedule for this car yet. Check your owner's manual or ask a mechanic." If a supported car has no upcoming items → sees the heading "No upcoming maintenance" and "There are no upcoming maintenance items for this vehicle right now. Your maintenance schedule will appear here when upcoming services are available." If a detail is missing, the app says which one.

**S2: Mark maintenance as done**, Priority: P1
- **Actor:** Driver
- **Trigger:** Just had an oil change or another task done
- **Steps:** Signs in → opens their car → picks the task → marks it done with the date and mileage
- **Success outcome:** The task moves to their history, and the next time it's due shows up in the upcoming list.
- **Failure outcome:** The date is in the future, or a mileage entered for today is lower than the last recorded mileage → the task isn't saved, and the app says what to fix.

**S3: Update my car's mileage**, Priority: P2
- **Actor:** Driver
- **Trigger:** Has driven a while since last opening the app
- **Steps:** Opens their car → enters the current mileage
- **Success outcome:** The upcoming list updates, with anything due or overdue at the top.
- **Failure outcome:** The new mileage is lower than the last entry → it isn't saved, and they see "Mileage can't be lower than your last entry."

**S4: Look back at what's been done**, Priority: P2
- **Actor:** Driver
- **Trigger:** A shop recommends a service, and the driver wants to check when it was last done
- **Steps:** Opens their car → opens its maintenance history
- **Success outcome:** Sees every completed task with its date and mileage, newest first.
- **Failure outcome:** Nothing has been recorded yet → sees "No maintenance recorded yet."

**S5: Get reminded when something is due**, Priority: P3
- **Actor:** Driver
- **Trigger:** A task comes due while they aren't using the app
- **Steps:** Turns on reminders → gets a reminder when a task is due → opens the app to see it
- **Success outcome:** Finds out a task is due without having to remember to check.
- **Failure outcome:** The driver hasn't given a way to reach them → the app asks for one when they turn on reminders.

---

## 4. Requirements & Acceptance Tests

**Dates:** "Today" means the date on the driver's phone or computer, not a server or UTC date. When R10 picks the most recent completion and two completions share a date, the one with the higher mileage counts as more recent.

| ID | Requirement | Priority | Acceptance test (do → expect) | Evidence |
|----|-------------|----------|-------------------------------|----------|
| R1 | When a driver enters a car's make, model, year, and current mileage, the system shall save the car. | P1 | Enter Honda, Civic, 2015, 60,000 → reload the page → the car is still there with those details | E5 |
| R2 | The system shall not ask for more than four details to set up a car. | P1 | Start car setup → count the fields → no more than 4 | E5 |
| R3 | If a required car detail is missing, then the system shall show which detail is missing. | P1 | Leave each detail blank in turn and save → see "Please enter the car's make.", "Please enter the car's model.", "Please enter the car's year.", or "Please enter your car's mileage." for the one left blank, and no car is saved | WCAG 2.2 SC 3.3.1 (Error Identification), E5 |
| R4 | When a car is saved, the system shall list its upcoming maintenance tasks, soonest due first. | P1 | Save a sample car with one task due at 62,000 miles and one at 65,000 → the 62,000 task is listed first | E1 |
| R5 | The system shall show each upcoming task's next due date or mileage. | P1 | Load a mileage-only schedule → each item includes `due_date: null` and its computed `due_mileage`; the UI shows the mileage and no calendar date | E1 |
| R6 | When a driver opens a task, the system shall show what the task is and why it matters, in plain language. | P1 | Open "Oil change" → see a short explanation with no unexplained car terms | E1, E3, Constitution 1 |
| R7 | The system shall label every task "General guidance. Check your owner's manual or ask a mechanic." | P1 | Open any task → see "General guidance. Check your owner's manual or ask a mechanic." | Constitution 1 |
| R8 | If the system has no schedule for the entered car, then the system shall show "We don't have a schedule for this car yet. Check your owner's manual or ask a mechanic." | P1 | Enter a make and model not in the schedule data → that message appears and no task list is shown | Constitution 1 |
| R9 | When a driver marks a task done with a date and mileage, the system shall add it to the car's history. | P1 | Mark "Oil change" done on 2026-10-01 at 60,500 → reload the page → the oil change shows it was last done on 2026-10-01 at 60,500 | E4 |
| R10 | When a task is marked done, the system shall work out its next due date or mileage from its most recent completion. | P1 | Log an oil change at 55,000 on 2026-06-01, then one at 60,500 today → the next due mileage is 60,500 plus the interval, not 55,000 plus the interval. Log two oil changes on the same date at 60,500 and 60,800 → the next due mileage is 60,800 plus the interval | E2 (depends on Q1) |
| R11 | If a completion date is in the future, then the system shall reject it with "The date can't be in the future." | P1 | Mark a task done with tomorrow's date → message appears and nothing is saved | WCAG 2.2 SC 3.3.1 and 3.3.3 (Error Suggestion) |
| R12 | If a mileage entered for today is lower than the car's last recorded mileage, then the system shall reject it with "Mileage can't be lower than your last entry." | P1 | Car is at 60,500. Mark a task done today at 59,000 → message appears and nothing is saved. Update the car's mileage to 60,000 → message appears and the mileage stays 60,500 | WCAG 2.2 SC 3.3.1 and 3.3.3, E2 |
| R13 | The system shall show a driver only their own car and maintenance history. | P1 | Sign in as test driver A → none of test driver B's car or history appears anywhere | Constitution 2 |
| R14 | The system shall show every screen at 320 pixels wide without sideways scrolling. | P1 | Open each screen at 320 px wide → no horizontal scroll bar | WCAG 2.2 SC 1.4.10 (Reflow), E6 |
| R15 | The system shall give every form field a visible text label. | P1 | Inspect car setup and the mark-done form → each field has a label on screen | WCAG 2.2 SC 3.3.2 (Labels or Instructions) |
| R16 | When a driver enters a new current mileage, the system shall save it as the car's mileage. | P2 | Car is at 60,500. Enter 61,200 and save → reload → the car shows 61,200 | E2 |
| R17 | When a car's mileage reaches or passes a task's due mileage, the system shall mark that task as overdue. | P2 | A sample task is due at 61,000. Update mileage to 61,000 → that task is marked overdue | E2 |
| R18 | When a driver opens their car's maintenance history, the system shall list every completed task with its date and mileage, newest first. | P2 | Mark two tasks done, on 2026-09-01 and 2026-10-01 → history shows the 2026-10-01 task first, each with its date and mileage | E3, E4 |
| R19 | If no maintenance has been recorded, then the system shall show "No maintenance recorded yet." | P2 | Open history for a newly set up car → that message appears | E4 |
| R20 | If a driver turns on reminders with no email saved, then the system shall ask for an email address. | P3 | Turn on reminders with no email saved → the app asks for an email before reminders turn on | E5, E6 |
| R21 | If the email address entered for reminders isn't valid, then the system shall reject it with "Please enter a valid email address." | P3 | Enter "driver@" and save → message appears and reminders stay off | WCAG 2.2 SC 3.3.1 and 3.3.3 |
| R22 | When a task becomes due, the system shall send the driver an email reminder naming the task. | P3 | With reminders on, update mileage past a task's due mileage → an email reminder for that task is sent to the saved address | E5, E6 |
| R23 | When a driver opens the upcoming list, the system shall show it within 3 seconds on a typical phone connection. | P2 | In Chrome, set network speed to "Fast 4G" and open the upcoming list for a car with 10 tasks → the list is visible within 3 seconds | E5 |
| R24 | When a driver signs up with a phone number and a password, the system shall create an account. | P1 | Sign up with 555-201-4477 and "Oilchange#1" → signed in to a new, empty account | Constitution 2 |
| R25 | When a driver signs in with their phone number and password, the system shall open their account. | P1 | Sign out, then sign in with 555-201-4477 and "Oilchange#1" → their car appears | Constitution 2 |
| R26 | If the phone number and password don't match an account, then the system shall show "That didn't match an account. Check your phone number and password and try again." | P1 | Sign in with the wrong password → message appears and no car is shown | WCAG 2.2 SC 3.3.1, Constitution 2 |
| R27 | If a new password is shorter than 8 characters, then the system shall reject it with "Your password needs at least 8 characters." | P1 | Sign up with "car123" → message appears and no account is created | NIST SP 800-63B |
| R28 | If the phone number, ignoring spaces, dashes, dots, and parentheses, isn't 10 digits, then the system shall reject it with "Please enter a 10-digit phone number." | P1 | Sign up with 555-2014 → message appears and no account is created. Sign up with (555) 201-4477, sign out, then sign in with 5552014477 → the same account opens | WCAG 2.2 SC 3.3.1 and 3.3.3 |
| R29 | When a driver asks to reset their password, the system shall text a reset code to their account's phone number. | P2 | Tap "Forgot password," enter 555-201-4477 → a reset code is sent by text to that number | Constitution 2 |
| R30 | When a driver enters a valid reset code and a new password, the system shall replace the old password. | P2 | Enter the texted code and "Brakes#2026" → sign in works with the new password and not the old one | Constitution 2 |
| R31 | If a reset code is wrong or more than 10 minutes old, then the system shall reject it with "That code didn't work. Request a new one." | P2 | Enter a code 11 minutes after it was sent → message appears and the password doesn't change | WCAG 2.2 SC 3.3.1 and 3.3.3 |
| R32 | When a task is marked done, the system shall show "Saved. Next [task] due at [next due mileage or date]." | P1 | Mark "Oil change" done at 60,500 → see "Saved. Next oil change due at" followed by 60,500 plus the interval in the schedule data | E8, E7, WCAG 2.2 SC 4.1.3 (Status Messages) |
| R33 | When a driver marks a task done with a past date, the system shall accept a mileage lower than the car's current mileage. | P1 | Car is at 60,000. Mark "Oil change" done on 2026-06-01 at 55,000 → saved to history, and the next oil change is worked out from 55,000 | E11, Q4 |
| R34 | When a task is marked done with a mileage higher than the car's current mileage, the system shall update the car's mileage to match. | P1 | Car is at 60,000. Mark "Oil change" done today at 60,500 → reload → the car shows 60,500 | Team decision in #team-1 (Plan, mileage cross-review) |
| R35 | While a car's mileage is within 500 miles of a task's due mileage, the system shall mark that task as due soon. | P2 | A sample task is due at 61,000. Update mileage to 60,400 → it is not marked due soon. Update mileage to 60,600 → it is marked due soon | E2 |
| R36 | While a task has no completion logged, the system shall show "Based on your car's mileage when you added it. If you know when this was last done, add it." | P1 | Add a car at 60,000 → every task shows the note. Mark "Oil change" done → the note no longer shows on "Oil change" | E2, E11 |
| R37 | If a driver signs up with a phone number that already has an account, then the system shall show "This phone number is already registered. Sign in instead." | P1 | Sign up with 555-201-4477, sign out, then sign up again with 555-201-4477 → message appears, no new account is created, and the first account's car is still there | WCAG 2.2 SC 3.3.1 and 3.3.3, Constitution 2 |
| R38 | When a driver with no car saved signs up or signs in, the system shall open car setup. | P1 | Sign up with a new phone number → car setup opens. Sign out before saving a car, then sign in → car setup opens again | E5 |
| R39 | If the year entered is before 1990 or after next year, then the system shall reject it with "Please enter a year between 1990 and [next year]." | P1 | In 2026, enter 2105 → see "Please enter a year between 1990 and 2027." and no car is saved. Enter 2027 → the car saves | WCAG 2.2 SC 3.3.1 and 3.3.3 |

---

## 5. Decision Register and Open Questions

### Resolved / approved decisions

Resolved questions remain here as a decision record; only unanswered items appear under **Open Questions** below.

| ID | Question | Raised by | Owner | Status |
|----|----------|-----------|-------|--------|
| Q1 | How will the app decide which maintenance each car needs and when (hand-built rules, standard intervals by mileage/age, or an outside data source)? | Michal Broniek (Business Case §2) | Nasif Rahman | Resolved: hand-built intervals from published manufacturer recommendations, for a limited list of supported make, model, and year combinations. Cars not on the list get R8's message. A task is due at its setup mileage plus the interval until a completion is logged, then at the most recent completion's mileage plus the interval. See Data & API Design, MaintenanceSchedule. R4, R5, R8, and R10 no longer blocked. |
| Q2 | Does CARFAX Car Care already explain maintenance tasks in plain language? Someone on the team should try it before Business Case Section 3 is final. | Michal Broniek (Business Case §3) | Michal Broniek | Resolved: No. CARFAX Car Care does not explain maintenance in a way that people who know nothing about vehicles can easily understand. Business Case §3 updated. |
| Q3 | How does a driver get back to their saved car? One idea is last name and license plate, but anyone who sees the car could guess both, which breaks Constitution rule 2. Options: last name and plate plus a PIN, plate plus a PIN, an email link, or a regular login system with an email and password. A login system is the most familiar to drivers, but it adds account setup, which E5 says can drive people away. Affects R13. | Michal Broniek (Spec §3, R13) | Whole Team | Resolved: drivers create an account with a phone number and a password of at least 8 characters. Forgotten passwords are reset with a code sent by text. Email is only collected for reminders. This goes against E5, but it's the safest option. Scope, S1, S2, and R24 to R31 updated. |
| Q4 | Should drivers be able to log maintenance done before they started using the app, at a lower mileage than the car shows now? | Michal Broniek (E11, R12) | Whole Team | Resolved: yes. Drivers can log maintenance done before they started using the app, at a lower mileage than the car shows now. Confirmed by Michal Broniek in #team-1. R10, R12, R33, and Scope already reflect this. |
| Q5 | Which exact designated fabricated seed fixture should T1 use? Specify the supported make/model/year and MaintenanceSchedule task names, explanations, intervals and manufacturer citations; the sample Driver and demo-login fixture distinct from R24's test phone, including the approved password-hash representation; and initial `reminders_enabled` and `created_at` values. Confirm that the simulated account fixture is approved. | Kaleb Edwards (Week 8 T1 build) | Nasif Rahman | Approved for Week 8 demo by project-level authorization on 2026-12-09 (local date; 2026-12-10 UTC); no individual owner approval is claimed. See the fixture record below. |
| Q6 | For new Driver records created through `POST /drivers`, what values should the required `reminders_enabled` and `created_at` fields use? | Kaleb Edwards (Week 8 T2 build) | Nasif Rahman | Approved for Week 8 demo by project-level authorization on 2026-12-09 (local date; 2026-12-10 UTC); no individual owner approval is claimed. Set `reminders_enabled` to `true`; generate `created_at` when the account is successfully created as a UTC ISO 8601 timestamp. |
| Q7 | If `POST /drivers` succeeds but `POST /sessions` fails, what exact recovery behavior and message should the sign-up screen use? | Kaleb Edwards (Week 8 T2 build) | Kaleb Edwards | Approved for Week 8 demo by project-level authorization on 2026-12-09 (local date; 2026-12-10 UTC); no individual owner approval is claimed. Keep the created account, remain signed out, show "Your account was created, but you're not signed in yet.", provide a Sign in link without retrying account creation, and log no sensitive account data. |
| Q8–Q10 | What response, unsupported-vehicle error, and empty-schedule state should the upcoming-maintenance endpoint use? | Kaleb Edwards (Week 8 T5 build) | Nasif Rahman | Approved for Week 8 demo by project-level authorization on 2026-12-09 (local date; 2026-12-10 UTC); no individual owner approval is claimed. See the detailed contract below. |
| Q11 | How should `due_date` be populated for a mileage-only schedule when the response requires both `due_date` and `due_mileage`, but the existing schedule and car entities contain no date interval or date baseline? | Kaleb Edwards (Week 8 T5 build) | Nasif Rahman | Approved for Week 8 demo by project-level authorization on 2026-12-09 (local date; 2026-12-10 UTC); no individual owner approval is claimed. Keep `due_date` in the response, use a `YYYY-MM-DD` value only when a reliable calendar due date exists, otherwise return `null`; continue returning `due_mileage` when available. Do not infer dates or annual mileage. |
| Q12 | The Style Guide requires a maintenance card status, prohibits an invented "Upcoming" UI status, and gives no due-soon threshold; what status should the T5 list display? | Kaleb Edwards (Week 8 T5 build) | Kaleb Edwards | Approved for Week 8 demo by project-level authorization on 2026-12-09 (local date; 2026-12-10 UTC); no individual owner approval is claimed. Map API `status: "upcoming"` to the UI label "Scheduled". Do not add a due-soon threshold. Display due mileage independently and show a calendar date only when `due_date` contains a verified date; the T5 list omits completed occurrences. |
| Q13 | Which `password_hash` representation should `POST /drivers` use for newly created simulated Drivers? Q5 specifies the T1 fixture representation but does not state whether it applies to new accounts. | Kaleb Edwards (Week 8 T2 build) | Nasif Rahman | Approved for Week 8 demo by project-level authorization on 2026-12-09 (local date; 2026-12-10 UTC); no individual owner approval is claimed. Reuse the Q5 PBKDF2-HMAC-SHA-256, 100,000-iteration fixed-salt representation; do not add a Driver field or endpoint. |
| Q14 | What session lifetime and browser storage behavior should simulated `POST /sessions` use for T3 sign-in and driver-specific reads? | Kaleb Edwards (Week 8 T3 build) | Nasif Rahman | Approved for Week 8 demo by project-level authorization on 2026-12-09 (local date; 2026-12-10 UTC); no individual owner approval is claimed. Use ADR-08's tab-scoped `sessionStorage` behavior. |
| Q15 | How should make and model values be matched against supported maintenance schedules? | Kaleb Edwards (Week 8 T5 build) | Nasif Rahman | Approved for Week 8 demo by project-level authorization on 2026-12-09 (local date; 2026-12-10 UTC); no individual owner approval is claimed. Trim make/model and compare them case-insensitively; compare year exactly. |
| Q17 | Which timezone defines “today” when validating whether a maintenance completion date is in the future? | Kaleb Edwards (Week 8 T8 build) | Nasif Rahman | Resolved by existing Specification §3, Dates: use the calendar date on the driver's phone or computer (device-local date), not a server or UTC date. No new project-level decision is needed. |
| Q16 | What HTTP status, error response, and user-facing message should `POST /cars` use when the signed-in Driver already owns a Car? | Kaleb Edwards (Week 8 T4 build) | Nasif Rahman and Kaleb Edwards | Approved for Week 8 demo by project-level authorization on 2026-12-09 (local date; 2026-12-10 UTC); no individual owner approval is claimed. Return `409 Conflict` with field `car` and "You already have a saved car. Use My car to update it." |
| Q18 | What exact success response body should `POST /cars/:id/completions` return, including the saved completion, updated Car, and next due value? | Kaleb Edwards (Week 8 T9 build) | Nasif Rahman | Approved for Week 8 demo by project-level authorization on 2026-12-09 (local date; 2026-12-10 UTC); no individual owner approval is claimed. Return `201` `{completion, car, next_due:{due_date,due_mileage}}`; write no success state unless persistence succeeds. |
| Q19 | What exact user-facing error should appear when ADR-09 storage fails? | Kaleb Edwards (Week 8 T9 build) | Kaleb Edwards and Nasif Rahman | Approved for Week 8 demo by project-level authorization on 2026-12-09 (local date; 2026-12-10 UTC); no individual owner approval is claimed. Use "We couldn't save that change. Your information is still here. Please try again." Retain inputs and make no success or persisted-state claim. |

**Q6 decision (Approved for Week 8 demo by project-level authorization on 2026-12-09 local / 2026-12-10 UTC; no individual owner approval is claimed):** Set `reminders_enabled` to `true` for a new Driver. Generate `created_at` when the account is successfully created and store it as a UTC ISO 8601 timestamp.

**Q7 decision (Approved for Week 8 demo by project-level authorization on 2026-12-09 local / 2026-12-10 UTC; no individual owner approval is claimed):** If `POST /drivers` succeeds but `POST /sessions` fails, keep the account and do not retry account creation automatically. Remain signed out, show "Your account was created, but you're not signed in yet.", provide a Sign in link, and log the failure without sensitive account data.

**Q13 decision (Approved for Week 8 demo by project-level authorization on 2026-12-09 local / 2026-12-10 UTC; no individual owner approval is claimed):** Hash new simulated account passwords using the Q5 PBKDF2-HMAC-SHA-256 representation with 100,000 iterations and the same fixed, non-secret demo salt. This remains a browser-only demo and is not production password storage; do not add a salt field or endpoint.

**Q14 decision (Approved for Week 8 demo by project-level authorization on 2026-12-09 local / 2026-12-10 UTC; no individual owner approval is claimed):** For T3, store only `{token, driver_id}` from the existing `POST /sessions` response in `sessionStorage` under `team1-vmt-session-v1`. Use the browser page-session lifetime: reload retains the session and normal tab closure ends it; browser session restoration and copied tabs are not guaranteed logout boundaries. Validate the session shape and that its Driver exists before any driver-owned read; a missing or invalid session must not expose driver data. Sign-out removes only this session key and clears displayed driver data while preserving saved app data. This is client-side simulation behavior, not a new endpoint or entity field, and does not provide real authentication or cross-device persistence. T2 continues to hold its immediate sign-up session in memory only; T3's implementation and acceptance status are tracked in Tasks.

**Q8–Q10 decisions (Approved for Week 8 demo by project-level authorization on 2026-12-09 local / 2026-12-10 UTC; no individual owner approval is claimed):** `GET /cars/:id/upcoming-maintenance` returns the authorized `data.car_id` and `data.items` shape with `maintenance_id`, `service_name`, `due_date`, `due_mileage`, and `status` fields. Unsupported-car requests return 404 with `CAR_NOT_FOUND` and "The requested vehicle was not found." Match the requested car ID exactly, include only that car's maintenance, exclude completed occurrences while calculating the next interval from the latest matching completion, include upcoming date/mileage items, and sort by the nearest due date, using mileage when applicable. A supported car with no upcoming items returns 200 with an empty `items` array; show heading "No upcoming maintenance" and message "There are no upcoming maintenance items for this vehicle right now. Your maintenance schedule will appear here when upcoming services are available." The supplied `DEMO-*` identifiers are display labels; response IDs remain the documented UUID entity IDs. The API status remains `upcoming`; Q12 defines the separate UI label.

**Q11 decision (Approved for Week 8 demo by project-level authorization on 2026-12-09 local / 2026-12-10 UTC; no individual owner approval is claimed):** Keep `due_date` in every upcoming-maintenance item. Return a `YYYY-MM-DD` string only when the schedule and vehicle data provide a reliable calendar due date; return `null` for mileage-based maintenance without a reliable date baseline. Return `due_mileage` whenever it can be calculated. Never invent dates or assume annual mileage. For the existing mileage-only Toyota fixture, the upcoming items have `due_date: null` and computed mileage values.

**Q12 decision (Approved for Week 8 demo by project-level authorization on 2026-12-09 local / 2026-12-10 UTC; no individual owner approval is claimed):** The API status `upcoming` maps to the UI label "Scheduled". Do not display "Upcoming" as the UI status and do not implement a due-soon threshold. Show due mileage independently (for example, "Due at 50,000 miles"); display a calendar date only when `due_date` contains a verified date. Where completed maintenance is presented, use its documented completed status and corresponding UI label. T5's upcoming-maintenance list omits completed occurrences and does not add a completion status field to the endpoint or entity schemas.

**Q15 decision (Approved for Week 8 demo by project-level authorization on 2026-12-09 local / 2026-12-10 UTC; no individual owner approval is claimed):** Trim make and model values, compare them case-insensitively when matching a supported schedule, and compare the year exactly. Do not alter the stored entity fields.

### Open Questions

No implementation contract remains open under the project-wide Week 8 authorization. The following IDs are retained as historical entries only.

| ID | Question | Raised by | Owner | Status |
|----|----------|-----------|-------|--------|
| Q16 | Duplicate-car conflict | Kaleb Edwards (Week 8 T4 build) | Nasif Rahman and Kaleb Edwards | Resolved as project-authorized Week 8 demo decision above. |
| Q18 | Completion success response | Kaleb Edwards (Week 8 T9 build) | Nasif Rahman | Resolved as project-authorized Week 8 demo decision above. |
| Q19 | Storage-failure copy | Kaleb Edwards (Week 8 T9 build) | Kaleb Edwards and Nasif Rahman | Resolved as project-authorized Week 8 demo decision above. |

**Q5 fixture record (Week 8):** Use a fictional 2020 Toyota Corolla LE at 45,000 miles and a fictional Alex Morgan driver with `alex.morgan@example.com`. The official source is Toyota's [2020 Corolla Warranty & Maintenance Guide](https://assets.sia.toyota.com/publications/en/omms-s/T-MMS-20Corolla/pdf/T-MMS-20Corolla.pdf), printed p. 38 ("Maintenance Log"): tire rotation, tire inspection, fluid-level inspection, brake inspection and wiper inspection appear at 5,000 miles/6 months; engine oil and filter replacement appears at 10,000 miles/12 months. The p. 39 chart continues the schedule. The 2020 Corolla guide is model-year specific but is not VIN-specific; the supplied trim/engine details have not been independently verified against a vehicle identifier.

| App task name | Toyota schedule item | Interval (miles) | Plain-language explanation |
|---|---|---:|---|
| Oil change | Replace engine oil and oil filter | 10000 | Replace the engine oil and filter. Clean oil helps lubricate the engine and limit wear. |
| Tire rotation | Rotate tires | 5000 | Move tires to different positions. This helps the tires wear more evenly. |
| Fluid level check | Inspect and adjust all fluid levels | 5000 | Check and adjust the vehicle's fluid levels. This helps identify low fluid levels. |
| Brake inspection | Visually inspect brake linings/drums and brake pads/discs | 5000 | Look at the brake parts for visible wear. This helps identify parts that may need attention. |
| Wiper inspection | Inspect wiper blades | 5000 | Check the wiper blades for wear. Worn blades may not clear the windshield well. |

The existing API schema remains unchanged. `DEMO-DRIVER-001` and `DEMO-TOYOTA-2020-001` are human-readable fixture labels, not entity IDs. `Driver.id` and all other entity IDs remain UUIDs. The supplied driver name, account type and status, and vehicle trim, engine, identifier and fuel type are fixture description only and are not added as entity fields. `Car` stores only its documented fields; its `mileage` and `initial_mileage` are both 45000.

Required Driver fields omitted from the proposed fixture are filled for this fictional demo only: phone `202-555-0101`, reminders disabled, and `created_at` fixed to `2026-12-09T00:00:00Z`. The demo login password is `DemoOnly#1`; only its PBKDF2-HMAC-SHA-256 hash (100,000 iterations, fixed non-secret fixture salt) is stored.  These values are not real credentials and do not implement production authentication. Q6 separately tracks the defaults for newly created Drivers.

---

## SVC Self-Check

- [x] **Simple** — each requirement is one sentence in one EARS pattern; no jargon a new teammate wouldn't know.
- [X] **Valuable** — the Constitution has 2–3 principles that would actually stop a feature; the Evidence table has 3+ rows from real people outside the team, plus the prototype test; each P1 requirement cites evidence or a standard, or says ASSUMPTION; the riskiest assumption is named.
- [X] **Complete** — 3–5 scenarios, each with actor, trigger, steps, and both outcomes; P1 is 1–2 scenarios that make a complete journey; every requirement has a unique ID, a priority, and an acceptance test; no open question blocks a P1 requirement; project-level Week 8 authorization approves this demo document without claiming an individual signature.
