## MODIFIED Requirements

### Requirement: A signed-in account can apply for the membership
An application MUST store:
- the account's id, current full name and email (any name or email in the submission is ignored)
- the applicant's position, which MUST be one of CEO, Owner or GM
- the company name (1–200 characters)
- a phone number (1–40 characters)
- an optional message (up to 2000 characters)
- the plan, and the monthly price of IDR 5,000,000 that was shown, which MUST match a stored plan
- the time consent was given
- the status SUBMITTED

The application MUST be stored only in GG8 TC's own database, never in the CCG database. An account whose earlier applications were all DECLINED or WITHDRAWN MUST be able to apply again.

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

#### Scenario: Applying again after a closed application
- **WHEN** an account whose only earlier application was DECLINED or WITHDRAWN applies with valid details and consent
- **THEN** a new SUBMITTED application is stored

### Requirement: Applications are protected and acknowledged
Applications MUST require consent and MUST apply a hidden spam trap. Each account MUST be limited to 5 application attempts per 10 minutes, counting every submission, including invalid ones and repeats of an application already with GG8 TC. An account with a SUBMITTED application MUST NOT open a second one. An account with a membership that isn't cancelled MUST NOT apply. Each stored application MUST trigger a notice email to the staff inbox whose subject names Grand Golf Business Training Club Membership, and MUST record whether that email was SENT or FAILED.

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
- **THEN** a notice email goes to the staff inbox with a subject naming Grand Golf Business Training Club Membership and the applicant's position and company
- **AND** the application's email status records SENT or FAILED

### Requirement: Applications wait when the GG8 TC database is not set up
When the GG8 TC database is not configured, can't be reached, or hasn't had this build's migrations applied, the GG8 TC overview and the membership listing MUST still be served. The apply page MUST say that applications are not open right now and show no form. The application and withdrawal endpoints MUST answer 503 and store nothing. The GG8 TC staff pages MUST say the GG8 TC database is unavailable, with the reason (not set up, unreachable, or not yet migrated), and show no data or controls. None of these conditions MUST affect any CCG page.

#### Scenario: No GG8 TC database
- **WHEN** the server runs without a GG8 TC database and a signed-in account opens `/gg8/membership/apply`
- **THEN** the page says applications are not open right now and shows no form
- **AND** `/gg8/membership` still shows the plan and price

#### Scenario: GG8 TC database unreachable
- **WHEN** the GG8 TC database can't be reached and a signed-in account posts an application
- **THEN** the response is 503 and nothing is stored
- **AND** the CCG home page still returns 200

#### Scenario: GG8 TC database behind on migrations
- **WHEN** the GG8 TC database is reachable but lacks the newest migration this build expects
- **THEN** the apply page says applications are not open right now
- **AND** a STAFF account opening `/gg8/staff` is told the database is not yet migrated

### Requirement: Staff read membership applications on the GG8 TC staff page
`/gg8/staff` MUST list membership applications, newest first, 50 per page, with a filter by status (SUBMITTED, ACCEPTED, DECLINED, WITHDRAWN, or all). Each row MUST show:
- the time received
- the applicant's name, email, position and company
- the phone number and message, or that they were erased under the retention rule
- the plan and price
- the status, who decided and when, and the decision note
- the notice email status and the decision email status

It MUST be served only to signed-in STAFF, EDITOR, ADMIN or OWNER accounts. Accept and decline controls MUST be shown only to ADMIN and OWNER accounts. A signed-out visitor MUST be sent to the GG8 TC sign-in page. A signed-in MEMBER MUST NOT see any application.

#### Scenario: Staff list
- **WHEN** a STAFF account opens `/gg8/staff`
- **THEN** the newest 50 applications are listed, newest first, with their applicant details, position, company, plan, price and status
- **AND** no accept or decline controls are shown

#### Scenario: Paging and filter
- **WHEN** an ADMIN opens `/gg8/staff?status=SUBMITTED&page=2`
- **THEN** only SUBMITTED applications are listed, from the 51st newest onwards
- **AND** each has accept and decline controls

#### Scenario: Member is refused
- **WHEN** a MEMBER account opens `/gg8/staff`
- **THEN** no application is shown and the account is sent to `/gg8`

#### Scenario: Signed-out visitor
- **WHEN** a visitor with no session opens `/gg8/staff`
- **THEN** they are redirected to `/gg8/sign-in`
