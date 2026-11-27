## Purpose

Carries a GG8 TC membership application from submission to a staff decision, records accepted members and the payments staff take by hand, shows each applicant their own state, keeps an unalterable audit trail, and erases applicants' contact details after the retention period.

## ADDED Requirements

### Requirement: ADMIN and OWNER decide applications
A signed-in ADMIN or OWNER account MUST be able to accept or decline a SUBMITTED application from the GG8 TC staff pages, with an optional note of up to 1000 characters. The decision MUST record who decided and when. Accepting MUST create the applicant's membership in the same step. STAFF and EDITOR accounts MUST be able to read applications but MUST NOT decide them. Only a SUBMITTED application can be decided. If two decisions arrive for the same application, exactly one MUST take effect. Decision requests MUST come from the site's own origin.

#### Scenario: Accept
- **WHEN** an ADMIN accepts a SUBMITTED application
- **THEN** the application becomes ACCEPTED with the ADMIN's name and the time recorded
- **AND** a membership exists for the applicant's account, linked to that application, at the application's plan and price, with no payment yet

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
- **Accept:** say the application is accepted and that GG8 TC will contact them to arrange payment.
- **Decline:** a short neutral note.

The email MUST NOT contain a price other than the plan price, or any payment details. Whether the email was SENT or FAILED MUST be recorded on the application. A failed email MUST NOT undo the decision.

#### Scenario: Acceptance email
- **WHEN** an application is accepted and email sending is configured
- **THEN** the applicant receives the acceptance email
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
- **THEN** they are redirected with 303 back to `/gg8/membership/apply` with the outcome shown

### Requirement: One live membership per account, and reapplying after a closed application
An account MUST have at most one membership that isn't cancelled. An account whose latest application was DECLINED or WITHDRAWN MUST be able to apply again. An account with a membership that isn't cancelled MUST NOT apply.

#### Scenario: Reapply after decline
- **WHEN** an account whose application was declined applies again
- **THEN** a new SUBMITTED application is stored

#### Scenario: Member applies again
- **WHEN** an account with an active, lapsed or pending-payment membership applies
- **THEN** the response is `409` (ALREADY_MEMBER) and nothing is stored

### Requirement: ADMIN and OWNER record payments by hand
An ADMIN or OWNER MUST be able to record a payment taken outside the site against a membership. A payment records:
- the number of whole months paid (1–12)
- the date it was paid
- a reference of up to 120 characters (receipt or invoice number only)
- who recorded it, and when

The amount MUST equal the number of months times the membership's plan price.

The membership's "paid through" date MUST then advance in calendar months in the Asia/Jakarta time zone:
- **First payment, or a payment after the membership has lapsed:** covers the month it was paid in plus the following months.
- **Payment while paid up:** extends from the current paid-through date.

A cancelled membership MUST NOT take payments. The site MUST NOT take payment or show bank details.

#### Scenario: First payment
- **WHEN** an ADMIN records a payment of 1 month paid on 15 December 2026 for a membership with no payments
- **THEN** the amount recorded is IDR 5,000,000
- **AND** the membership is paid through 31 December 2026

#### Scenario: Extending while paid up
- **WHEN** a membership paid through 31 December 2026 receives a 3-month payment on 20 December 2026
- **THEN** it is paid through 31 March 2027

#### Scenario: Paying after a lapse
- **WHEN** a membership paid through 31 October 2026 receives a 1-month payment on 10 December 2026
- **THEN** it is paid through 31 December 2026

#### Scenario: Wrong amount is impossible
- **WHEN** a payment would be stored with an amount that is not months times the plan price
- **THEN** the database rejects it

#### Scenario: Staff without payment rights
- **WHEN** a STAFF or EDITOR account posts a payment
- **THEN** the response is `403` and nothing is recorded

### Requirement: Membership state follows its dates
A membership's state MUST be derived from its dates, using today's date in Asia/Jakarta:
- **PENDING_PAYMENT:** no payment recorded and not cancelled.
- **ACTIVE:** paid through today or later, and not cancelled.
- **LAPSED:** paid through a date before today, and not cancelled.
- **CANCELLED:** cancelled.

An ADMIN or OWNER MUST be able to cancel a membership that isn't cancelled, with an optional note, recording who cancelled it and when. Staff MUST be able to list memberships with their state and paid-through date.

#### Scenario: Active turns lapsed
- **WHEN** a membership paid through 31 December 2026 is viewed on 1 January 2027 in Jakarta
- **THEN** its state is LAPSED

#### Scenario: Cancel
- **WHEN** an OWNER cancels an active membership
- **THEN** its state is CANCELLED and it takes no more payments
- **AND** the account may apply again

#### Scenario: Cancel twice
- **WHEN** a cancel is posted for a membership already cancelled
- **THEN** the response is `409` and nothing changes

#### Scenario: Members list
- **WHEN** a STAFF account opens `/gg8/staff/members`
- **THEN** each membership is listed with the member's name, email, plan, price, state, paid-through date and payments
- **AND** no payment or cancel controls are shown to it

### Requirement: The apply page shows the account's own state
For a signed-in account, `/gg8/membership/apply` MUST show:
- **No application, or latest one DECLINED or WITHDRAWN, or membership CANCELLED:** the application form.
- **SUBMITTED application:** that it is with GG8 TC since its date, with a withdraw control.
- **Membership PENDING_PAYMENT:** that the application is accepted and GG8 TC will contact them to arrange payment.
- **ACTIVE:** that they are a member, paid through the date.
- **LAPSED:** that the paid-through date has passed and GG8 TC will contact them.

#### Scenario: Pending payment view
- **WHEN** an account with an accepted application and no payment opens the apply page
- **THEN** it says the application is accepted and payment will be arranged
- **AND** shows no application form

#### Scenario: Active member view
- **WHEN** an account with an ACTIVE membership paid through 31 March 2027 opens the apply page
- **THEN** it says the account is a member, paid through 31 March 2027

### Requirement: Every lifecycle action leaves a permanent audit record
Applying, withdrawing, accepting, declining, recording a payment, cancelling and erasing personal fields MUST each write an audit record. The record holds the action, the account that acted (or the system for erasure), the time, and the application or membership concerned. It MUST be written together with the action, so neither exists without the other. Audit records MUST NOT hold phone numbers or messages, and MUST NOT be changeable or deletable.

#### Scenario: Decision audited
- **WHEN** an ADMIN accepts an application
- **THEN** an ACCEPT audit record exists naming the ADMIN, the application and the new membership

#### Scenario: Audit cannot be altered
- **WHEN** anything tries to update or delete an audit record
- **THEN** the database refuses

### Requirement: Contact details are erased after the retention period
Twelve months after an application was DECLINED or WITHDRAWN, its phone number and message MUST be erased and the time of erasure recorded. The applicant's name, email, company, position, plan, price, status and dates MUST be kept. Erasure MUST happen without a scheduled job, and MUST also be available on demand to operators. Each erasure MUST leave an audit record.

#### Scenario: Old declined application
- **WHEN** staff open `/gg8/staff` and an application was declined more than 12 months ago
- **THEN** its phone and message are erased and staff see it marked as erased

#### Scenario: Recent or accepted applications are kept
- **WHEN** an application was declined 11 months ago, or was accepted at any time
- **THEN** its phone and message are kept
