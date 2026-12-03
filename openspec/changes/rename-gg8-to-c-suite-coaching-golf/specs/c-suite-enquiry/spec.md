## Purpose

Takes C-Suite enquiries from signed-in CCG accounts on the members-only form `/c-suite/contact`, stores them in CCG's lead table under the C-Suite channel, keeps those stored before the rename readable, lets staff read them alongside CCG enquiries marked by channel, and keeps the public CCG enquiry flow unchanged.

## ADDED Requirements

### Requirement: Staff read C-Suite enquiries by channel
Every enquiry MUST carry a channel of CCG or C-Suite. Accounts that may read enquiries (STAFF, EDITOR, ADMIN, OWNER) MUST see each enquiry's channel and MUST be able to filter the list to CCG or C-Suite. A MEMBER MUST NOT be able to read any enquiry. The stored channel and interest MUST always agree: a C-Suite interest only with the C-Suite channel, and CCG interests only with the CCG channel. C-Suite enquiries stored before the section was separated MUST stay readable, whatever name they were stored under. New C-Suite enquiries MUST come only from the members-only form defined below, never from the public enquiry endpoint.

#### Scenario: Staff filter
- **WHEN** a STAFF account opens the staff enquiry list filtered to C-Suite
- **THEN** only C-Suite enquiries are listed, each showing its channel

#### Scenario: Member cannot read enquiries
- **WHEN** a MEMBER account opens the staff enquiry list
- **THEN** it is redirected to `/account` and sees no enquiries

#### Scenario: Channel and interest disagree
- **WHEN** a write tries to store an enquiry with channel C-Suite and interest `general`, or channel CCG and interest `c-suite-event`
- **THEN** the database rejects the row

#### Scenario: Earlier enquiries stay readable under the new name
- **WHEN** staff filter the enquiry list to C-Suite after the rename
- **THEN** the enquiries stored earlier under the former channel name are listed, each showing the C-Suite channel and a C-Suite interest

#### Scenario: No C-Suite enquiries from the public endpoint
- **WHEN** a visitor posts interest `c-suite-event` to the public enquiry endpoint
- **THEN** the response is 400, and nothing is stored

### Requirement: Signed-in accounts send C-Suite enquiries from the members-only form
`/c-suite/contact` and its endpoint `/c-suite/enquiries` MUST be served only to a request with a valid CCG session, whatever the account's role (owner, 3 December 2026: the retired members-only form is restored). A signed-out visitor opening the page MUST be sent to `/c-suite/sign-in?next=/c-suite/contact`, and a signed-out post MUST store nothing (401 for JSON, the same sign-in page for a form). The form MUST ask for an interest (`c-suite-event`, `c-suite-partnership` or `c-suite-general`), and optionally a phone, an organization and a message, with consent required and a honeypot; the field limits are the public form's. The sender's name and email MUST come from the signed-in account, never from the request. The enquiry MUST be stored in CCG's lead table with channel C-Suite and the account's id, MUST send the staff notice email, and MUST NOT depend on the section's own database. Posts MUST count toward the same per-address enquiry limit as the public form. The page MUST work without JavaScript, MUST NOT be indexed, and MUST NOT link to any CCG page. Every C-Suite page's footer MUST link to it.

#### Scenario: Signed-in enquiry
- **WHEN** a signed-in MEMBER submits `/c-suite/contact` with interest `c-suite-partnership`, consent ticked, and a different name and email in the request
- **THEN** the response redirects with 303 to `/c-suite/contact?enquiry=sent`
- **AND** one lead is stored with channel C-Suite, the account's id, name and email, and interest `c-suite-partnership`
- **AND** staff see it on the enquiry list filtered to C-Suite

#### Scenario: Signed-out visitor
- **WHEN** a visitor with no session opens `/c-suite/contact`
- **THEN** it is redirected to `/c-suite/sign-in?next=/c-suite/contact`, and signing in there returns it to the form

#### Scenario: Signed-out post
- **WHEN** a request with no session posts JSON to `/c-suite/enquiries`
- **THEN** the response is 401 and nothing is stored

#### Scenario: CCG interest on the members-only form
- **WHEN** a signed-in account posts interest `group-coaching` to `/c-suite/enquiries`
- **THEN** the response is 400 (INVALID) and nothing is stored

### Requirement: The public CCG enquiry flow is unchanged
The public `/contact` page and the public enquiry endpoint MUST keep their current behaviour. Their enquiries MUST be stored with channel CCG, and they MUST reject C-Suite interests. Enquiries stored before this change MUST read as channel CCG.

#### Scenario: Public enquiry
- **WHEN** a visitor submits a valid enquiry at `/contact` with interest `leadership-advisory`
- **THEN** it is stored with channel CCG and no account link
- **AND** the response codes are unchanged (202, 400, 429)

#### Scenario: C-Suite interest on the public endpoint
- **WHEN** a visitor posts interest `c-suite-event` to the public enquiry endpoint
- **THEN** the response is 400 (INVALID) and nothing is stored

#### Scenario: Existing enquiries
- **WHEN** staff view enquiries that existed before this change
- **THEN** each one shows channel CCG, or channel C-Suite for those stored under the former GG8 channel
