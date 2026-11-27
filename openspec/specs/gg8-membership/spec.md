# gg8-membership Specification

## Purpose
Lists the Grand Golf Business Training Club Membership (GG8 TC) at Rp 5.000.000 per month and lets a signed-in CCG account apply for it. Applications are kept in GG8 TC's own database and read by staff on GG8 TC's own staff page.

## Requirements

### Requirement: The membership is listed publicly with its price
`/gg8/membership` MUST be served to any visitor. It MUST show exactly one plan, "Grand Golf Business Training Club Membership", priced at "Rp 5.000.000 per month". It MUST show:
- the plan's inclusions
- that membership is open only to a CEO, business owner or GM
- the seat limit per session
- that payment is arranged with GG8 TC after the application is reviewed, and that the site takes no payment

It MUST link to `/gg8/membership/apply`. Other plans, prices, discounts and billing periods MUST NOT appear.

#### Scenario: Anonymous visitor sees the plan
- **WHEN** a visitor with no session opens `/gg8/membership`
- **THEN** the response is 200
- **AND** the page shows "Grand Golf Business Training Club Membership" and "Rp 5.000.000 per month"
- **AND** it states that membership is for a CEO, business owner or GM
- **AND** it states that no payment is taken on the site
- **AND** it links to `/gg8/membership/apply`

#### Scenario: Only one price
- **WHEN** the listing is rendered
- **THEN** "Rp 5.000.000" is the only currency amount on the page
- **AND** no yearly plan or per-event price is shown

### Requirement: Applying needs a signed-in CCG account
`/gg8/membership/apply` and the application endpoint MUST be served only to a request with a valid, unexpired, unrevoked CCG session, whatever the account's role. A signed-out visitor opening the apply page MUST be redirected to the GG8 TC sign-in page with `/gg8/membership/apply` as the return page, and returned there after signing in, registering, or using Google. GG8 TC MUST NOT have accounts or passwords of its own.

#### Scenario: Signed-out visitor opens the apply page
- **WHEN** a visitor with no session opens `/gg8/membership/apply`
- **THEN** they are redirected to `/gg8/sign-in?next=/gg8/membership/apply`

#### Scenario: Register and return
- **WHEN** a new visitor registers at `/register?next=/gg8/membership/apply`
- **THEN** a MEMBER account is created and signed in
- **AND** the visitor lands on `/gg8/membership/apply`

#### Scenario: The form shows who is applying
- **WHEN** a signed-in account opens `/gg8/membership/apply`
- **THEN** the page shows the account's name and email as the applicant, as text rather than editable fields
- **AND** it shows the plan name and "Rp 5.000.000 per month"

### Requirement: A signed-in account can apply for the membership
An application MUST store:
- the account's id, current full name and email (any name or email in the submission is ignored)
- the applicant's position, which MUST be one of CEO, Owner or GM
- the company name (1–200 characters)
- a phone number (1–40 characters)
- an optional message (up to 2000 characters)
- the plan, and the monthly price of IDR 5,000,000 that was shown
- the time consent was given
- the status SUBMITTED

The application MUST be stored only in GG8 TC's own database, never in the CCG database.

#### Scenario: Successful application
- **WHEN** a signed-in MEMBER applies with position CEO, a company, a phone number and consent
- **THEN** one application is stored in the GG8 TC database with the account's name and email, position CEO, the plan, IDR 5,000,000 and status SUBMITTED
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
- **THEN** a JSON caller receives 401, or an HTML-form caller is redirected to `/gg8/sign-in?next=/gg8/membership/apply`
- **AND** nothing is stored and no email is sent

#### Scenario: Cross-origin application
- **WHEN** an application is posted from another origin
- **THEN** the response is 403 and nothing is stored

### Requirement: Applications are protected and acknowledged
Applications MUST require consent and MUST apply a hidden spam trap. Each account MUST be limited to 5 application attempts per 10 minutes. An account with a SUBMITTED application MUST NOT open a second one. Each stored application MUST trigger a notice email to the staff inbox whose subject names Grand Golf Business Training Club Membership, and MUST record whether that email was SENT or FAILED.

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
- **AND** the apply page tells the account its application is already with GG8 TC

#### Scenario: Rate limited
- **WHEN** one account makes a sixth application attempt within 10 minutes
- **THEN** the response is 429 with a Retry-After header and nothing is stored

#### Scenario: Staff notice
- **WHEN** an application is stored and email sending is configured
- **THEN** a notice email goes to the staff inbox with a subject naming Grand Golf Business Training Club Membership and the applicant's position and company
- **AND** the application's email status records SENT or FAILED

### Requirement: The application form works without JavaScript
The apply page MUST be a real form post that works with JavaScript off. After posting, the visitor MUST return to `/gg8/membership/apply` with the outcome shown.

#### Scenario: Form post with JavaScript off
- **WHEN** a signed-in account posts the application form as a plain HTML form
- **THEN** the response is a 303 redirect to `/gg8/membership/apply?application=sent` on success, or `/gg8/membership/apply?application=<ERROR>` on failure
- **AND** the page states the outcome

### Requirement: Applications wait when the GG8 TC database is not set up
When the GG8 TC database is not configured, the overview and the membership listing MUST still be served. The apply page MUST say that applications are not open yet and show no form. The application endpoint MUST answer 503 and store nothing.

#### Scenario: No GG8 TC database
- **WHEN** the server runs without a GG8 TC database and a signed-in account opens `/gg8/membership/apply`
- **THEN** the page says applications are not open yet and shows no form
- **AND** `/gg8/membership` still shows the plan and price

### Requirement: Staff read membership applications on the GG8 TC staff page
`/gg8/staff` MUST list every membership application, newest first, with:
- the time received
- the applicant's name, email, position and company
- the phone number and message
- the plan and price
- the status
- the notice email status

It MUST be served only to signed-in STAFF, EDITOR, ADMIN or OWNER accounts. A signed-out visitor MUST be sent to the GG8 TC sign-in page. A signed-in MEMBER MUST NOT see any application.

#### Scenario: Staff list
- **WHEN** a STAFF account opens `/gg8/staff`
- **THEN** every application is listed, newest first, with its applicant details, position, company, plan, price and status

#### Scenario: Member is refused
- **WHEN** a MEMBER account opens `/gg8/staff`
- **THEN** no application is shown and the account is sent to `/gg8`

#### Scenario: Signed-out visitor
- **WHEN** a visitor with no session opens `/gg8/staff`
- **THEN** they are redirected to `/gg8/sign-in`
