## REMOVED Requirements

### Requirement: A signed-in account can send a GG8 enquiry
**Reason**: GG8 TC is separated from the CCG site, and its data moves to its own database. The CCG-hosted GG8 enquiry form and its handler, which wrote into CCG's enquiry table, are removed.
**Migration**: Prospective members apply through the membership application (gg8-membership). Partnership and sponsorship questions use the public CCG `/contact` form until GG8 TC has a contact form of its own.

### Requirement: GG8 enquiries keep the CCG enquiry protections
**Reason**: No GG8 enquiries are written to the CCG database any more.
**Migration**: Membership applications carry their own consent, spam trap, rate limit and notice (gg8-membership, "Applications are protected and acknowledged").

### Requirement: The GG8 contact form works without JavaScript
**Reason**: The GG8 contact page is removed.
**Migration**: The membership application form works without JavaScript (gg8-membership).

## MODIFIED Requirements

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
