# gg8-enquiry Specification

## Purpose
Lets a signed-in CCG account send an enquiry about GG8 Training Club, and lets staff read GG8 enquiries alongside CCG enquiries, marked by channel.

## Requirements

### Requirement: A signed-in account can send a GG8 enquiry
The system MUST accept a GG8 enquiry only from a request with a valid CCG session that comes from the site's own origin. An accepted enquiry MUST store:
- the account's current full name and email (any name or email in the submission is ignored)
- a link to the account
- the GG8 channel
- the chosen interest
- the optional phone, organization, and message
- the time consent was given

The interest MUST be one of `gg8-event`, `gg8-partnership`, or `gg8-general`.

#### Scenario: Successful GG8 enquiry
- **WHEN** a signed-in MEMBER submits a GG8 enquiry with interest `gg8-event`, consent given, and a message
- **THEN** one enquiry is stored with channel GG8, interest `gg8-event`, the account's name and email, and a link to the account
- **AND** a JSON caller receives 202

#### Scenario: Identity comes from the account
- **WHEN** a signed-in account submits a GG8 enquiry that also contains a different name and email
- **THEN** the stored enquiry has the account's name and email, not the submitted ones

#### Scenario: Anonymous submission
- **WHEN** a request without a valid session submits a GG8 enquiry
- **THEN** a JSON caller receives 401, or an HTML-form caller is redirected with 303 to sign in with return page `/gg8/contact`
- **AND** nothing is stored and no email is sent

#### Scenario: Cross-origin submission
- **WHEN** a GG8 enquiry is posted from another origin
- **THEN** the response is 403 and nothing is stored

#### Scenario: Interest outside the GG8 list
- **WHEN** a signed-in account submits a GG8 enquiry with interest `general` or `group-coaching`
- **THEN** the response is 400 (INVALID) and nothing is stored

### Requirement: GG8 enquiries keep the CCG enquiry protections
GG8 enquiries MUST apply the same consent rule, spam trap, per-IP rate limit, field limits, and staff notice email as CCG enquiries. The staff notice MUST name GG8 as the channel.

#### Scenario: No consent
- **WHEN** a signed-in account submits a GG8 enquiry without consent
- **THEN** the response is 400 (NO_CONSENT) and nothing is stored

#### Scenario: Spam trap filled
- **WHEN** a GG8 enquiry arrives with the hidden spam-trap field filled
- **THEN** the caller receives the same success response as a real enquiry
- **AND** nothing is stored and no email is sent

#### Scenario: Rate limited
- **WHEN** the same IP exceeds the enquiry rate limit within its window, counting CCG and GG8 posts together
- **THEN** the response is 429 with a Retry-After header and nothing is stored

#### Scenario: Staff notice
- **WHEN** a GG8 enquiry is stored and email sending is configured
- **THEN** a notice email is sent to the staff inbox whose subject names Golf Group 8 Training Club (GG8)
- **AND** the enquiry's email status records SENT or FAILED

### Requirement: The GG8 contact form works without JavaScript
The GG8 contact page MUST be a real form post that works with JavaScript off. After posting it MUST return the visitor to `/gg8/contact` with the outcome shown.

#### Scenario: Form post with JavaScript off
- **WHEN** a signed-in account posts the GG8 contact form as a plain HTML form
- **THEN** the response is a 303 redirect to `/gg8/contact?lead=sent` on success, or `/gg8/contact?lead=<ERROR>` on failure
- **AND** the page states the outcome

#### Scenario: The form shows who is sending
- **WHEN** a signed-in account opens `/gg8/contact`
- **THEN** the page shows the account's name and email as the sender, as text rather than editable fields
- **AND** it offers the three GG8 interests

### Requirement: Staff read GG8 enquiries by channel
Every enquiry MUST carry a channel of CCG or GG8. Accounts that may read enquiries (STAFF, EDITOR, ADMIN, OWNER) MUST see each enquiry's channel and MUST be able to filter the list to CCG or GG8. A MEMBER MUST NOT be able to read any enquiry. The stored channel and interest MUST always agree: a GG8 interest only with the GG8 channel, and CCG interests only with the CCG channel.

#### Scenario: Staff filter
- **WHEN** a STAFF account opens the staff enquiry list filtered to GG8
- **THEN** only GG8 enquiries are listed, each showing its channel

#### Scenario: Member cannot read enquiries
- **WHEN** a MEMBER account opens the staff enquiry list
- **THEN** it is redirected to `/account` and sees no enquiries

#### Scenario: Channel and interest disagree
- **WHEN** a write tries to store an enquiry with channel GG8 and interest `general`, or channel CCG and interest `gg8-event`
- **THEN** the database rejects the row

### Requirement: The public CCG enquiry flow is unchanged
The public `/contact` page and the public enquiry endpoint MUST keep their current behaviour. Their enquiries MUST be stored with channel CCG, and they MUST reject GG8 interests. Enquiries stored before this change MUST read as channel CCG.

#### Scenario: Public enquiry
- **WHEN** a visitor submits a valid enquiry at `/contact` with interest `leadership-advisory`
- **THEN** it is stored with channel CCG and no account link
- **AND** the response codes are unchanged (202, 400, 429)

#### Scenario: GG8 interest on the public endpoint
- **WHEN** a visitor posts interest `gg8-event` to the public enquiry endpoint
- **THEN** the response is 400 (INVALID) and nothing is stored

#### Scenario: Existing enquiries
- **WHEN** staff view enquiries that existed before this change
- **THEN** each one shows channel CCG
