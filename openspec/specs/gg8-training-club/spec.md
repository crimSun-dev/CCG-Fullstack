# gg8-training-club Specification

## Purpose
Provides GG8 Training Club, the members-only section of the CCG site for the CCG × SWA Business Training + Golf programme, reachable by any registered CCG account and returning visitors to GG8 after they sign in.

## Requirements

### Requirement: GG8 pages require a signed-in CCG account
Every page under `/gg8` MUST be served only to a request carrying a valid, unexpired, unrevoked CCG session, whatever the account's role (MEMBER, STAFF, EDITOR, ADMIN, or OWNER). A request without one MUST be redirected to sign in, with the requested GG8 page as the return page. The redirect is a 307, the status the framework gives a page redirect, the same as `/account` and `/admin`. GG8 content, including the GG8 page title and description, MUST NOT appear in that response.

#### Scenario: Anonymous visitor opens GG8
- **WHEN** a visitor with no session cookie requests `/gg8`
- **THEN** the response is a 307 redirect to `/login?next=/gg8` on the public site host
- **AND** the response body contains no GG8 content

#### Scenario: Anonymous visitor opens the GG8 contact page
- **WHEN** a visitor with no session cookie requests `/gg8/contact`
- **THEN** the response is a 307 redirect to `/login?next=/gg8/contact`

#### Scenario: Any role may enter
- **WHEN** a signed-in MEMBER, STAFF, EDITOR, ADMIN, or OWNER account requests `/gg8`
- **THEN** the response is 200 and shows the GG8 overview

#### Scenario: Expired or revoked session
- **WHEN** a request to `/gg8` carries a session cookie whose session has expired or been revoked
- **THEN** the request is treated as anonymous and redirected to sign in

#### Scenario: The gate offers registration
- **WHEN** an anonymous visitor reaches the sign-in page from a GG8 redirect
- **THEN** the page links to registration
- **AND** that link carries the same GG8 return page

### Requirement: Sign-in returns the visitor to the GG8 page they asked for
Password sign-in, registration, and Google sign-in MUST accept a requested return page. They MUST honour it only when it exactly equals an allowed GG8 page (`/gg8` or `/gg8/contact`). Any other value MUST be ignored, and the account lands on its usual role home. Every redirect MUST use the public site host, never the server's bind address.

#### Scenario: Password sign-in from the gate
- **WHEN** an existing account signs in with a valid email and password at `/login?next=/gg8`
- **THEN** the response sets the session cookie and redirects with 303 to `/gg8`

#### Scenario: Registration from the gate
- **WHEN** a new visitor registers at `/register?next=/gg8/contact` with a valid email, password, and full name
- **THEN** the account is created as MEMBER and signed in
- **AND** the response redirects with 303 to `/gg8/contact`

#### Scenario: Google sign-in from the gate
- **WHEN** a visitor starts Google sign-in with return page `/gg8` and completes it with an identity that signs in
- **THEN** the callback redirects with 303 to `/gg8`

#### Scenario: Disallowed return pages are ignored
- **WHEN** sign-in succeeds with a return page of `//evil.example`, `https://evil.example/gg8`, `/\evil.example`, `/gg8/../admin`, `/admin`, or an empty value
- **THEN** the account lands on its role home (`/account` for MEMBER, `/admin` for staff roles)
- **AND** the redirect never points off the public site host

#### Scenario: Failed sign-in keeps the return page
- **WHEN** a sign-in attempt from `/login?next=/gg8` fails with wrong credentials
- **THEN** the login failure response (401) is shown
- **AND** a retry from that page still returns to `/gg8` on success

#### Scenario: Already signed in
- **WHEN** a signed-in account opens `/login?next=/gg8`
- **THEN** it is redirected with 303 to `/gg8`

### Requirement: GG8 names appear in their assigned places
The section MUST use the GG8 name lineup consistently:
- "GG8 TC" in navigation and links
- "GG8 Training Club" as the page heading
- "Go Go Training Club" only as secondary text beneath or beside the heading
- "Golf Group 8 Training Club" in formal text such as page descriptions and staff email subjects

#### Scenario: Overview headings
- **WHEN** a signed-in account opens `/gg8`
- **THEN** the page's top-level heading reads "GG8 Training Club"
- **AND** "Go Go Training Club" appears as secondary text, not as a heading

#### Scenario: Navigation and account entry points
- **WHEN** a page with the site navigation is served by the server app, or a signed-in account opens `/account`
- **THEN** a link labelled "GG8 TC" points to `/gg8`

### Requirement: GG8 content comes only from the programme deck
GG8 page copy MUST be limited to statements in the CCG × SWA Business Training + Golf deck. That covers the three pillars, the reasons for the event, the one-day agenda, the training flow and themes, the golf format, and the CCG and SWA partnership roles. The agenda MUST be labelled as a draft that may change with venue and golf format. GG8 pages MUST NOT show prices, payment, an event date, a venue, faculty or partner names, sponsor names, or testimonials.

#### Scenario: Draft agenda
- **WHEN** a signed-in account views the agenda on `/gg8`
- **THEN** the agenda lists the deck's times and items from 07:00 Registration through 17:30 Clubhouse Networking & Closing
- **AND** it is labelled as a draft

#### Scenario: Nothing invented
- **WHEN** the GG8 pages are rendered
- **THEN** they contain no price, currency amount, calendar date, venue name, or person name

### Requirement: GG8 pages stay private to search and to the static site
Every GG8 page MUST tell search engines not to index or follow it. The GitHub Pages static copy of the site MUST NOT contain GG8 pages or a navigation link to them.

#### Scenario: Not indexed
- **WHEN** a signed-in account receives any GG8 page
- **THEN** the page carries a robots directive of `noindex, nofollow`

#### Scenario: Static site build
- **WHEN** the site is built for GitHub Pages
- **THEN** the output contains no `gg8` pages
- **AND** the navigation in that output has no "GG8 TC" link
