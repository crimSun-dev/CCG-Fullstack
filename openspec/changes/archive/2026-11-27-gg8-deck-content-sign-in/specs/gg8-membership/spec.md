## MODIFIED Requirements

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
