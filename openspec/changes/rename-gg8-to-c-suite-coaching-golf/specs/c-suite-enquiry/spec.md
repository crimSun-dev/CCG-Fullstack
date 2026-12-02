## Purpose

Keeps C-Suite enquiries stored before the section was separated from the CCG site readable by staff alongside CCG enquiries, marked by channel, and keeps the public CCG enquiry flow unchanged. The CCG site no longer accepts new C-Suite enquiries.

## ADDED Requirements

### Requirement: Staff read C-Suite enquiries by channel
Every enquiry MUST carry a channel of CCG or C-Suite. Accounts that may read enquiries (STAFF, EDITOR, ADMIN, OWNER) MUST see each enquiry's channel and MUST be able to filter the list to CCG or C-Suite. A MEMBER MUST NOT be able to read any enquiry. The stored channel and interest MUST always agree: a C-Suite interest only with the C-Suite channel, and CCG interests only with the CCG channel. C-Suite enquiries stored before the section was separated MUST stay readable, whatever name they were stored under. The CCG site MUST NOT create new C-Suite enquiries.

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

#### Scenario: No new C-Suite enquiries from the CCG site
- **WHEN** a visitor posts interest `c-suite-event` to the public enquiry endpoint, or posts to `/c-suite/enquiries`
- **THEN** the response is 400 or 404 respectively, and nothing is stored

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
