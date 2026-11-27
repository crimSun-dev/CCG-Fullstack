## Purpose

Provides Grand Golf Business Training Club (GG8 TC) as a section separate from the CCG coaching site: its own bare pages under `/gg8`, its own names, and public deck-based content, served by the same app but sharing none of CCG's page chrome.

## ADDED Requirements

### Requirement: GG8 TC pages stand apart from the CCG site
Every page under `/gg8` MUST be rendered without any of the CCG site's page chrome: no CCG navigation, footer, logo, fonts, stylesheets, background effects or motion. The pages MUST be plain semantic HTML. Their browser title MUST end with "Grand Golf Business Training Club", never "CK Coaching Group". The CCG site MUST NOT link to GG8 TC from its navigation, its account page, or its sign-in and sign-up pages.

#### Scenario: GG8 page has no CCG chrome
- **WHEN** a visitor opens `/gg8`
- **THEN** the page has no CCG site navigation, no CCG footer, no CCG logo and no CCG stylesheet
- **AND** the browser title ends with "Grand Golf Business Training Club"

#### Scenario: CCG pages have no GG8 link
- **WHEN** a visitor opens any CCG page, including `/`, `/contact` and `/privacy`, or a signed-in account opens `/account`
- **THEN** the page contains no link to `/gg8` and no "GG8 TC" label

#### Scenario: CCG sign-in carries no GG8 wording
- **WHEN** a visitor opens `/login` or `/register`, with or without a return page
- **THEN** the page shows no GG8 TC name or wording

#### Scenario: CCG pages keep their URLs and look
- **WHEN** a visitor opens any CCG page that existed before this change
- **THEN** it is served at the same URL with the same CCG navigation, footer and styles as before

### Requirement: GG8 TC overview is public
`/gg8` MUST be served to any visitor, signed in or not. It MUST show "Grand Golf Business Training Club" as its top-level heading, the CCG × SWA Business Training + Golf programme copy from the deck, and a link to the membership listing at `/gg8/membership`.

#### Scenario: Anonymous visitor opens the overview
- **WHEN** a visitor with no session opens `/gg8`
- **THEN** the response is 200
- **AND** the top-level heading reads "Grand Golf Business Training Club"
- **AND** the page links to `/gg8/membership`

#### Scenario: Former GG8 pages are gone
- **WHEN** a visitor requests `/gg8/contact` or posts to `/gg8/enquiries`
- **THEN** the response is 404

### Requirement: GG8 TC names appear in their assigned places
The section MUST use this name lineup:
- "Grand Golf Business Training Club" as the site name, page headings and formal text
- "GG8 TC" as the short name in links and labels
- "Grand Golf Business Training Club Membership" as the name of the membership plan

The former names "GG8 Training Club", "Go Go Training Club", "Golf Group 8 Training Club", "Golf 8 (Business) Training Club" and "Golden G8 Gate" MUST NOT appear on any page.

#### Scenario: Overview names
- **WHEN** a visitor opens `/gg8`
- **THEN** the top-level heading reads "Grand Golf Business Training Club"
- **AND** none of the former names appear

### Requirement: GG8 TC content comes from the programme deck and the owner's membership terms
Overview copy MUST be limited to statements in the CCG × SWA Business Training + Golf deck. That covers the pillars, the reasons for the event, the draft one-day agenda labelled as a draft, the training flow and themes, the golf format, and the CCG and SWA partnership roles. Membership copy MUST be limited to the plan terms in the gg8-membership capability. GG8 TC pages MUST NOT show an event date, a venue or course name, a faculty, guest, partner or sponsor person's name, or a testimonial. The only price on any GG8 TC page MUST be the membership price.

#### Scenario: Draft agenda on the overview
- **WHEN** a visitor views the agenda on `/gg8`
- **THEN** it lists the deck's items from 07:00 Registration through 17:30 Clubhouse Networking & Closing
- **AND** it is labelled as a draft

#### Scenario: Nothing invented
- **WHEN** any GG8 TC page is rendered
- **THEN** it contains no calendar date, venue name, person name or testimonial
- **AND** no currency amount other than the membership price

### Requirement: GG8 TC stays out of the static site and private pages stay out of search
The GitHub Pages static copy MUST NOT contain any GG8 TC page or link. The public GG8 TC pages (`/gg8`, `/gg8/membership`) MAY be indexed by search engines. The application and staff pages MUST tell search engines not to index or follow them.

#### Scenario: Static site build
- **WHEN** the site is built for GitHub Pages
- **THEN** the output contains no `gg8` pages and no link to `/gg8`

#### Scenario: Private pages not indexed
- **WHEN** a signed-in account receives `/gg8/membership/apply` or `/gg8/staff`
- **THEN** the page carries a robots directive of `noindex, nofollow`
