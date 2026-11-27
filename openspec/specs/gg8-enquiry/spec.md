# gg8-enquiry Specification

## Purpose
Keeps GG8 enquiries stored before GG8 TC was separated from the CCG site readable by staff alongside CCG enquiries, marked by channel, and keeps the public CCG enquiry flow unchanged. The CCG site no longer accepts new GG8 enquiries.

## Requirements

### Requirement: Staff read GG8 enquiries by channel
Every enquiry MUST carry a channel of CCG or GG8. Accounts that may read enquiries (STAFF, EDITOR, ADMIN, OWNER) MUST see each enquiry's channel and MUST be able to filter the list to CCG or GG8. A MEMBER MUST NOT be able to read any enquiry. The stored channel and interest MUST always agree: a GG8 interest only with the GG8 channel, and CCG interests only with the CCG channel. GG8 enquiries stored before GG8 TC was separated MUST stay readable. The CCG site MUST NOT create new GG8 enquiries.

#### Scenario: Staff filter
- **WHEN** a STAFF account opens the staff enquiry list filtered to GG8
- **THEN** only GG8 enquiries are listed, each showing its channel

#### Scenario: Member cannot read enquiries
- **WHEN** a MEMBER account opens the staff enquiry list
- **THEN** it is redirected to `/account` and sees no enquiries

#### Scenario: Channel and interest disagree
- **WHEN** a write tries to store an enquiry with channel GG8 and interest `general`, or channel CCG and interest `gg8-event`
- **THEN** the database rejects the row

#### Scenario: Earlier GG8 enquiries stay readable
- **WHEN** staff filter the enquiry list to GG8 after GG8 TC was separated
- **THEN** the GG8 enquiries stored before the separation are listed

#### Scenario: No new GG8 enquiries from the CCG site
- **WHEN** a visitor posts interest `gg8-event` to the public enquiry endpoint, or posts to `/gg8/enquiries`
- **THEN** the response is 400 or 404 respectively, and nothing is stored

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
