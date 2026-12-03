## Purpose

Lets a signed-in CCG account sign up for the C-Suite Business Coaching & Golf Membership, carries the application through staff review to an active or cancelled membership, shows each applicant their own state, keeps an unalterable audit trail, and erases applicants' contact details after the retention period. No price or payment exists anywhere in it. Applications are kept in the section's own database and read by staff on its own staff page.

## ADDED Requirements

### Requirement: The membership is listed publicly with no price
`/c-suite/membership` MUST be served to any visitor. It MUST show exactly one membership, "C-Suite Business Coaching & Golf Membership". It MUST show:
- the membership's inclusions
- that membership is open only to a CEO, COO, CFO, CIO, CMO or CTO, a business owner or a GM
- the seat limit per session
- that every sign-up is reviewed and the applicant is then contacted

It MUST offer a "Sign up" call to action that links to `/c-suite/membership/apply`. No page, email or staff screen of the section MAY show a price, a currency amount, a billing period, a discount, a bank detail or any other plan, and the section MUST NOT take payment.

#### Scenario: Anonymous visitor sees the membership
- **WHEN** a visitor with no session opens `/c-suite/membership`
- **THEN** the response is 200
- **AND** the page shows "C-Suite Business Coaching & Golf Membership"
- **AND** it states that membership is for a CEO, COO, CFO, CIO, CMO or CTO, a business owner or a GM
- **AND** it states that every sign-up is reviewed
- **AND** it links to `/c-suite/membership/apply`

#### Scenario: No price anywhere
- **WHEN** `/c-suite`, `/c-suite/program`, `/c-suite/about`, `/c-suite/membership`, `/c-suite/membership/apply`, the staff pages and every email the section sends are read
- **THEN** none contains a currency amount, "Rp", "per month", "price" or a payment instruction

#### Scenario: No payment endpoint
- **WHEN** anything posts to the former payment-recording address of a membership
- **THEN** the response is 404 and nothing is stored

### Requirement: Signing up needs a signed-in CCG account
`/c-suite/membership/apply` and the application endpoint MUST be served only to a request with a valid, unexpired, unrevoked CCG session, whatever the account's role. A signed-out visitor opening the apply page MUST be redirected to the C-Suite sign-in page with `/c-suite/membership/apply` as the return page, and returned there after signing in, registering, or using Google. The section MUST NOT have accounts or passwords of its own.

#### Scenario: Signed-out visitor opens the apply page
- **WHEN** a visitor with no session opens `/c-suite/membership/apply`
- **THEN** they are redirected to `/c-suite/sign-in?next=/c-suite/membership/apply`

#### Scenario: Register and return
- **WHEN** a new visitor registers at `/register?next=/c-suite/membership/apply`
- **THEN** a MEMBER account is created and signed in
- **AND** the visitor lands on `/c-suite/membership/apply`

#### Scenario: The form shows who is applying
- **WHEN** a signed-in account opens `/c-suite/membership/apply`
- **THEN** the page shows the account's name and email as the applicant, as text rather than editable fields
- **AND** it shows the membership's name and no price

### Requirement: A signed-in account can apply for the membership
An application MUST store:
- the account's id, current full name and email (any name or email in the submission is ignored)
- the applicant's position, which MUST be one of CEO, COO, CFO, CIO, CMO, CTO, Owner or GM (widened by the owner on 3 December 2026; the C-Suite database enforces the same list)
- the company name (1–200 characters)
- a phone number (1–40 characters)
- an optional message (up to 2000 characters)
- the time consent was given
- the status SUBMITTED

An application MUST NOT store a price or a plan. It MUST be stored only in the section's own database, never in the CCG database. An account whose earlier applications were all DECLINED or WITHDRAWN MUST be able to apply again.

#### Scenario: Successful application
- **WHEN** a signed-in MEMBER applies with position CEO, a company, a phone number and consent
- **THEN** one application is stored in the C-Suite database with the account's name and email, position CEO and status SUBMITTED, and no price
- **AND** nothing is written to the CCG database
- **AND** a JSON caller receives 202

#### Scenario: Position outside the allowed list
- **WHEN** a signed-in account applies with position "Manager" or no position
- **THEN** the response is 400 (INVALID) and nothing is stored

#### Scenario: Identity comes from the account
- **WHEN** a signed-in account applies with a different name and email in the submission
- **THEN** the stored application has the account's name and email

#### Scenario: Anonymous application
- **WHEN** a request without a valid session posts an application
- **THEN** a JSON caller receives 401, or an HTML-form caller is redirected to `/c-suite/sign-in?next=/c-suite/membership/apply`
- **AND** nothing is stored and no email is sent

#### Scenario: Cross-origin application
- **WHEN** an application is posted from another origin
- **THEN** the response is 403 and nothing is stored

#### Scenario: Applying again after a closed application
- **WHEN** an account whose only earlier application was DECLINED or WITHDRAWN applies with valid details and consent
- **THEN** a new SUBMITTED application is stored

### Requirement: Applications are protected and acknowledged
Applications MUST require consent and MUST apply a hidden spam trap. Each account MUST be limited to 5 application attempts per 10 minutes, counting every submission, including invalid ones and repeats of an application already with C-Suite. An account with a SUBMITTED application MUST NOT open a second one. An account with a membership that isn't cancelled MUST NOT apply. Each stored application MUST trigger a notice email to the staff inbox whose subject names C-Suite Business Coaching & Golf Membership, and MUST record whether that email was SENT or FAILED.

#### Scenario: No consent
- **WHEN** a signed-in account applies without consent
- **THEN** the response is 400 (NO_CONSENT) and nothing is stored

#### Scenario: Spam trap filled
- **WHEN** an application arrives with the hidden spam-trap field filled
- **THEN** the caller receives the same success response as a real application
- **AND** nothing is stored and no email is sent

#### Scenario: Already applied
- **WHEN** an account that already has a SUBMITTED application applies again
- **THEN** the response is 409 (ALREADY_APPLIED) and no second application is stored
- **AND** the apply page tells the account its application is already with C-Suite

#### Scenario: Already a member
- **WHEN** an account with a membership that isn't cancelled applies
- **THEN** the response is 409 (ALREADY_MEMBER) and nothing is stored

#### Scenario: Rate limited
- **WHEN** one account makes a sixth application attempt within 10 minutes
- **THEN** the response is 429 with a Retry-After header and nothing is stored

#### Scenario: Repeated duplicates are limited
- **WHEN** an account whose SUBMITTED application was made more than 10 minutes ago posts six more applications within 10 minutes
- **THEN** the first five are answered 409 (ALREADY_APPLIED) and the sixth is answered 429

#### Scenario: Staff notice
- **WHEN** an application is stored and email sending is configured
- **THEN** a notice email goes to the staff inbox with a subject naming C-Suite Business Coaching & Golf Membership and the applicant's position and company
- **AND** the application's email status records SENT or FAILED

### Requirement: The application form works without JavaScript
The apply page MUST be a real form post that works with JavaScript off. After posting, the visitor MUST return to `/c-suite/membership/apply` with the outcome shown.

#### Scenario: Form post with JavaScript off
- **WHEN** a signed-in account posts the application form as a plain HTML form
- **THEN** the response is a 303 redirect to `/c-suite/membership/apply?application=sent` on success, or `/c-suite/membership/apply?application=<ERROR>` on failure
- **AND** the page states the outcome

### Requirement: Applications wait when the C-Suite database is not set up
When the C-Suite database is not configured, can't be reached, or hasn't had this build's migrations applied, the C-Suite overview and the membership listing MUST still be served. The apply page MUST say that applications are not open right now and show no form. The application and withdrawal endpoints MUST answer 503 and store nothing. The C-Suite staff pages MUST say the C-Suite database is unavailable, with the reason (not set up, unreachable, or not yet migrated), and show no data or controls. None of these conditions MUST affect any CCG page.

#### Scenario: No C-Suite database
- **WHEN** the server runs without a C-Suite database and a signed-in account opens `/c-suite/membership/apply`
- **THEN** the page says applications are not open right now and shows no form
- **AND** `/c-suite/membership` still shows the membership

#### Scenario: C-Suite database unreachable
- **WHEN** the C-Suite database can't be reached and a signed-in account posts an application
- **THEN** the response is 503 and nothing is stored
- **AND** the CCG home page still returns 200

#### Scenario: C-Suite database behind on migrations
- **WHEN** the C-Suite database is reachable but lacks the newest migration this build expects
- **THEN** the apply page says applications are not open right now
- **AND** a STAFF account opening `/c-suite/staff` is told the database is not yet migrated

### Requirement: Staff read membership applications on the C-Suite staff page
`/c-suite/staff` MUST list membership applications, newest first, 50 per page, with a filter by status (SUBMITTED, ACCEPTED, DECLINED, WITHDRAWN, or all). Each row MUST show:
- the time received
- the applicant's name, email, position and company
- the phone number and message, or that they were erased under the retention rule
- the status, who decided and when, and the decision note
- the notice email status and the decision email status

It MUST be served only to signed-in STAFF, EDITOR, ADMIN or OWNER accounts. Accept and decline controls MUST be shown only to ADMIN and OWNER accounts. A signed-out visitor MUST be sent to the C-Suite sign-in page. A signed-in MEMBER MUST NOT see any application.

#### Scenario: Staff list
- **WHEN** a STAFF account opens `/c-suite/staff`
- **THEN** the newest 50 applications are listed, newest first, with their applicant details, position, company and status
- **AND** no accept or decline controls are shown

#### Scenario: Paging and filter
- **WHEN** an ADMIN opens `/c-suite/staff?status=SUBMITTED&page=2`
- **THEN** only SUBMITTED applications are listed, from the 51st newest onwards
- **AND** each has accept and decline controls

#### Scenario: Member is refused
- **WHEN** a MEMBER account opens `/c-suite/staff`
- **THEN** no application is shown and the account is sent to `/c-suite`

#### Scenario: Signed-out visitor
- **WHEN** a visitor with no session opens `/c-suite/staff`
- **THEN** they are redirected to `/c-suite/sign-in`

### Requirement: ADMIN and OWNER decide applications
A signed-in ADMIN or OWNER account MUST be able to accept or decline a SUBMITTED application from the C-Suite staff pages, with an optional note of up to 1000 characters. The decision MUST record who decided and when. Accepting MUST create the applicant's membership in the same step. STAFF and EDITOR accounts MUST be able to read applications but MUST NOT decide them. Only a SUBMITTED application can be decided; two decisions made at the same moment MUST NOT both take effect.

#### Scenario: Accept
- **WHEN** an ADMIN accepts a SUBMITTED application
- **THEN** the application becomes ACCEPTED with the ADMIN's name and the time recorded
- **AND** a membership exists for the applicant's account, linked to that application, in the active state

#### Scenario: Decline
- **WHEN** an OWNER declines a SUBMITTED application with a note
- **THEN** the application becomes DECLINED with the OWNER's name, the time and the note recorded
- **AND** no membership is created

#### Scenario: Two staff decide at once
- **WHEN** two ADMIN accounts submit decisions for the same SUBMITTED application at the same moment
- **THEN** one decision takes effect
- **AND** the other is answered `409` (ALREADY_DECIDED) and changes nothing

#### Scenario: Staff without decision rights
- **WHEN** a STAFF or EDITOR account posts a decision
- **THEN** the response is `403` and the application is unchanged

#### Scenario: Deciding a decided application
- **WHEN** a decision is posted for an application that is already ACCEPTED, DECLINED or WITHDRAWN
- **THEN** the response is `409` (ALREADY_DECIDED)

### Requirement: The applicant is told the decision
After a decision, the system MUST email the applicant at the email recorded on the application:
- **Accept:** say the application is accepted and that C-Suite will be in touch with the next steps.
- **Decline:** a short neutral note.

The email MUST NOT contain a price, a payment instruction or bank details. Whether the email was SENT or FAILED MUST be recorded on the application. A failed email MUST NOT undo the decision.

#### Scenario: Acceptance email
- **WHEN** an application is accepted and email sending is configured
- **THEN** the applicant receives the acceptance email, which names C-Suite Business Coaching & Golf Membership and contains no price
- **AND** the application's decision email status is SENT

#### Scenario: Email fails
- **WHEN** the decision email cannot be sent
- **THEN** the decision stands
- **AND** the decision email status is FAILED and is shown to staff

### Requirement: An applicant may withdraw
The signed-in account that owns a SUBMITTED application MUST be able to withdraw it from the apply page. Withdrawal MUST set the status to WITHDRAWN. Only the owning account may withdraw, and only while the application is SUBMITTED.

#### Scenario: Withdraw
- **WHEN** an applicant withdraws their SUBMITTED application
- **THEN** it becomes WITHDRAWN
- **AND** the apply page shows the application form again

#### Scenario: Nothing to withdraw
- **WHEN** an account with no SUBMITTED application posts a withdrawal
- **THEN** the response is `409` and nothing changes

#### Scenario: Withdraw with JavaScript off
- **WHEN** an applicant posts the withdraw form as a plain HTML form
- **THEN** they are redirected with 303 back to `/c-suite/membership/apply` with the outcome shown

### Requirement: One live membership per account, and reapplying after a closed application
An account MUST have at most one membership that isn't cancelled. An account whose latest application was DECLINED or WITHDRAWN MUST be able to apply again. An account with a membership that isn't cancelled MUST NOT apply.

#### Scenario: Reapply after decline
- **WHEN** an account whose application was declined applies again
- **THEN** a new SUBMITTED application is stored

#### Scenario: Member applies again
- **WHEN** an account with an active membership applies
- **THEN** the response is `409` (ALREADY_MEMBER) and nothing is stored

### Requirement: A membership is active until it is cancelled
A membership's state MUST be ACTIVE from the moment its application is accepted until it is cancelled, and CANCELLED afterwards. No date, payment or price MUST affect it. An ADMIN or OWNER MUST be able to cancel a membership that isn't cancelled, with an optional note, recording who cancelled it and when. Staff MUST be able to list memberships with their state.

#### Scenario: Accepted means active
- **WHEN** an application is accepted
- **THEN** the membership's state is ACTIVE, and it stays ACTIVE as time passes

#### Scenario: Cancel
- **WHEN** an OWNER cancels an active membership
- **THEN** its state is CANCELLED with the OWNER's name, the time and the note recorded
- **AND** the account may apply again

#### Scenario: Cancel twice
- **WHEN** a cancel is posted for a membership already cancelled
- **THEN** the response is `409` and nothing changes

#### Scenario: Cancel without rights
- **WHEN** a STAFF or EDITOR account posts a cancel
- **THEN** the response is `403` and nothing changes

#### Scenario: Members list
- **WHEN** a STAFF account opens `/c-suite/staff/members`
- **THEN** each membership is listed with the member's name, email and state
- **AND** no cancel control is shown to it, and no payment or price is shown

### Requirement: The apply page shows the account's own state
For a signed-in account, `/c-suite/membership/apply` MUST show:
- **No application, or latest one DECLINED or WITHDRAWN, or membership CANCELLED:** the application form.
- **SUBMITTED application:** that it is with C-Suite since its date, with a withdraw control.
- **Membership ACTIVE:** that they are a member, accepted on its date.

#### Scenario: Submitted view
- **WHEN** an account with a SUBMITTED application opens the apply page
- **THEN** it says the application has been with C-Suite since its date and offers to withdraw it
- **AND** shows no application form

#### Scenario: Active member view
- **WHEN** an account with an ACTIVE membership accepted on 2 January 2027 opens the apply page
- **THEN** it says the account is a member, accepted on 2 January 2027, with no price or payment wording
- **AND** shows no application form

### Requirement: Every lifecycle action leaves a permanent audit record
Applying, withdrawing, accepting, declining, cancelling and erasing personal fields MUST each write an audit record. The record holds the action, the account that acted (or the system for erasure), the time, and the application or membership concerned. It MUST be written together with the action, so neither exists without the other. Audit records MUST NOT hold phone numbers or messages, and MUST NOT be changeable or deletable, including those written before payments were removed.

#### Scenario: Decision audited
- **WHEN** an ADMIN accepts an application
- **THEN** an ACCEPT audit record exists naming the ADMIN, the application and the new membership

#### Scenario: Audit cannot be altered
- **WHEN** anything tries to update or delete an audit record
- **THEN** the database refuses

### Requirement: Contact details are erased after the retention period
Twelve months after an application was DECLINED or WITHDRAWN, its phone number and message MUST be erased and the time of erasure recorded. The applicant's name, email, company, position, status and dates MUST be kept. Erasure MUST happen without a scheduled job, and MUST also be available on demand to operators. Each erasure MUST leave an audit record.

#### Scenario: Old declined application
- **WHEN** staff open `/c-suite/staff` and an application was declined more than 12 months ago
- **THEN** its phone and message are erased and staff see it marked as erased

#### Scenario: Recent or accepted applications are kept
- **WHEN** an application was declined 11 months ago, or was accepted at any time
- **THEN** its phone and message are kept
