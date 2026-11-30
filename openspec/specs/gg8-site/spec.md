# gg8-site Specification

## Purpose
Provides Grand Golf Business Training Club (GG8 TC) as a section separate from the CCG coaching site: its own bare pages under `/gg8`, its own names, and public deck-based content, served by the same app but sharing none of CCG's page chrome.

## Requirements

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
`/gg8`, `/gg8/program`, `/gg8/about`, `/gg8/membership` and `/gg8/sign-in` MUST be served to any visitor, signed in or not. `/gg8` MUST show "Grand Golf Business Training Club" as its top-level heading, the club and its Learn, Connect and Play pillars, why the group convenes, and links to the program, about and membership pages. `/gg8/program` MUST show the draft one-day agenda, the masterclass, the golf format and the guest experience. `/gg8/about` MUST show the club's identity, its name lineup, how CCG delivers it, the outcomes it tracks, and the steps toward the first event.

#### Scenario: Anonymous visitor opens the overview
- **WHEN** a visitor with no session opens `/gg8`
- **THEN** the response is 200
- **AND** the top-level heading reads "Grand Golf Business Training Club"
- **AND** the page links to `/gg8/membership`

#### Scenario: Anonymous visitor opens the program and about pages
- **WHEN** a visitor with no session opens `/gg8/program` or `/gg8/about`
- **THEN** the response is 200
- **AND** `/gg8/program` shows the masterclass steps Frame, Explore and Apply
- **AND** `/gg8/about` shows the gold, white and green identity

#### Scenario: Former GG8 pages are gone
- **WHEN** a visitor requests `/gg8/contact` or posts to `/gg8/enquiries`
- **THEN** the response is 404

### Requirement: GG8 TC names appear in their assigned places
The section MUST use the proposal deck's name lineup:
- "Grand Golf Business Training Club" as the launch name: site name, page headings and formal text
- "GG8 TC" as the short name in links and labels
- "GG8 Training Club" as the short form of the launch name
- "Grand Golf Business Training Club Membership" as the name of the membership plan
- "Golden G8 (Gate) Training Club" for invitations and member access
- "Grand Golf 8 Training Club" as an alternate formal reading
- "Go Go Training Club" for practice sessions and member meetups
- "Golf Group 8 Training Club" for the peer-group reading

The spellings "Golden G8 Gate" and "Golf 8 (Business) Training Club" MUST NOT appear on any page.

#### Scenario: Overview names
- **WHEN** a visitor opens `/gg8`
- **THEN** the top-level heading reads "Grand Golf Business Training Club"

#### Scenario: The name lineup on the about page
- **WHEN** a visitor opens `/gg8/about`
- **THEN** each name in the lineup is shown with its purpose, together with the "Good Game" reading of GG

### Requirement: GG8 TC content comes from the programme deck and the owner's membership terms
Page copy MUST be limited to statements in the two programme decks: the GG8 Training Club proposal deck and the Business Training + Golf event concept deck. The marketing agent named in those decks MUST NOT appear on any GG8 TC page: "CCG × <agent>" reads "CCG", and only CCG's delivery role is shown. Membership copy MUST be limited to the plan terms in the gg8-membership capability. GG8 TC pages MUST NOT show an event date, a venue or course name, a faculty, guest, partner or sponsor person's name, or a testimonial. The only price on any GG8 TC page MUST be the membership price.

#### Scenario: Draft agenda on the overview
- **WHEN** a visitor views the agenda on `/gg8/program`
- **THEN** it lists the eight stops from 07:00 Registration & welcome coffee through 17:30 Clubhouse networking & closing
- **AND** it is labelled as a draft

#### Scenario: Nothing invented
- **WHEN** any GG8 TC page is rendered
- **THEN** it contains no calendar date, venue name, person name or testimonial
- **AND** no currency amount other than the membership price

#### Scenario: No marketing agent
- **WHEN** any GG8 TC page is rendered
- **THEN** it does not name the decks' magazine marketing agent

### Requirement: GG8 TC stays out of the static site and private pages stay out of search
The GitHub Pages static copy MUST NOT contain any GG8 TC page or link. The public GG8 TC content pages (`/gg8`, `/gg8/program`, `/gg8/about`, `/gg8/membership`) MAY be indexed by search engines. The sign-in, application and staff pages MUST tell search engines not to index or follow them.

#### Scenario: Static site build
- **WHEN** the site is built for GitHub Pages
- **THEN** the output contains no `gg8` pages and no link to `/gg8`

#### Scenario: Private pages not indexed
- **WHEN** a visitor receives `/gg8/sign-in`, or a signed-in account receives `/gg8/membership/apply` or `/gg8/staff`
- **THEN** the page carries a robots directive of `noindex, nofollow`

### Requirement: Every GG8 TC page carries the GG8 navigation
Every GG8 TC page MUST carry a GG8 navigation with links to Home (`/gg8`), Program (`/gg8/program`), About (`/gg8/about`) and Membership (`/gg8/membership`). It MUST say who is signed in, with a way to sign out, or else offer "Sign in with your CCG account" linking to `/gg8/sign-in`. It MUST NOT link to any CCG page.

#### Scenario: Signed-out navigation
- **WHEN** a visitor with no session opens any GG8 TC page
- **THEN** the page links to Home, Program, About and Membership, and to `/gg8/sign-in`

#### Scenario: Signed-in navigation
- **WHEN** a signed-in account opens any GG8 TC page
- **THEN** the page names the signed-in account and offers to sign out

### Requirement: Members sign in with their CCG account inside GG8 TC
`/gg8/sign-in` MUST sign in an existing CCG account by email and password, using the same session as the CCG site. GG8 TC MUST NOT hold accounts or passwords of its own. A failed sign-in MUST return to `/gg8/sign-in` and say the email or password is incorrect. A successful sign-in MUST land on the allowed return page if one was requested (only `/gg8/membership/apply`), and otherwise on `/gg8/membership`. The page MUST link to CCG account creation, Google sign-in and password reset, each returning to `/gg8/membership/apply`. Signing out from GG8 TC MUST end the session and return to `/gg8`. A signed-in account opening `/gg8/sign-in` MUST be sent straight on.

#### Scenario: Sign in and return to the application
- **WHEN** a CCG account signs in at `/gg8/sign-in?next=/gg8/membership/apply` with the right email and password
- **THEN** the session cookie is set and the response redirects with 303 to `/gg8/membership/apply`

#### Scenario: Sign in without a return page
- **WHEN** a CCG account signs in at `/gg8/sign-in` with no return page, or with a disallowed one such as `//evil.example` or `/admin`
- **THEN** it lands on `/gg8/membership`

#### Scenario: Wrong credentials
- **WHEN** a sign-in at `/gg8/sign-in` uses a wrong password
- **THEN** the visitor is returned to `/gg8/sign-in` with the return page kept
- **AND** the page says the email or password is incorrect, and no session is created

#### Scenario: Create a CCG account from GG8 TC
- **WHEN** a new visitor follows "Create a CCG account" from `/gg8/sign-in` and registers
- **THEN** a MEMBER account is created and the visitor lands on `/gg8/membership/apply`

#### Scenario: Sign out
- **WHEN** a signed-in account signs out from a GG8 TC page
- **THEN** the session is revoked and the visitor lands on `/gg8`

### Requirement: The membership poster is shown whole on narrow screens
On viewports 960px wide or narrower, the membership card on `/gg8/membership` and on `/gg8` MUST show the event poster uncropped. The crest, the "Grand Golf Business Training Club" title, the "Business training + golf" tagline and the landscape MUST all be visible. The poster MUST keep its own proportions: it is never stretched, squashed or letterboxed inside a box of a different shape. The poster MUST NOT be wider than the card, and on tablet-width screens it MUST NOT be wider than 440px.

#### Scenario: Phone opens the membership page
- **WHEN** a visitor opens `/gg8/membership` on a 390 × 844 or 411 × 780 viewport
- **THEN** the poster's displayed width-to-height ratio matches the poster image's own ratio within 1%
- **AND** the poster spans the card's width

#### Scenario: Phone reaches the offer on the home page
- **WHEN** a visitor on a 390 × 844 viewport scrolls `/gg8` to the membership card
- **THEN** the poster's displayed width-to-height ratio matches the poster image's own ratio within 1%

#### Scenario: Portrait tablet opens the membership page
- **WHEN** a visitor opens `/gg8/membership` on a 768 × 1024 viewport
- **THEN** the poster is shown whole at its own ratio, centred in the card, and no wider than 440px

### Requirement: The home club pillars are never clipped
On `/gg8`, the club act ("The Club" with its intro and the Learn, Connect and Play cards) MUST show every card's number, title, text and short line, and the whole intro, at any viewport. Where the viewport is wider than 960px and tall enough, the act MUST keep its pinned horizontal pan. Where the pan cannot fit the visible height, the act MUST show its cards as an ordinary scrolling layout instead of clipping them. Narrow viewports (960px or narrower), reduced motion and no-JavaScript visits MUST keep their current layouts.

#### Scenario: Landscape tablet
- **WHEN** a visitor on a 1440 × 727 or 1280 × 720 viewport scrolls through the club act of `/gg8`
- **THEN** at every point of the pan, the bottom of each card on screen is inside the act's visible area, above its bottom rule
- **AND** each card's short line ("Business insights & practical tools", "Peer exchange & executive networking", "Golf experience & relationship building") is fully visible when that card is on screen
- **AND** the intro's text is fully visible when the intro is on screen

#### Scenario: Small laptop
- **WHEN** a visitor on a 1366 × 650 viewport scrolls through the club act of `/gg8`
- **THEN** the act still pans horizontally
- **AND** no card or intro text is clipped

#### Scenario: Very short wide viewport
- **WHEN** a visitor on a 1024 × 600 viewport opens `/gg8`
- **THEN** the club act does not pin. The intro and the three cards scroll by as ordinary content, each card with its full picture, title, text and short line.

#### Scenario: Desktop keeps its pan
- **WHEN** a visitor on a 1440 × 900 or 1920 × 1080 viewport scrolls through the club act of `/gg8`
- **THEN** the act pins and pans horizontally as before, and no card or intro text is clipped

### Requirement: The GG8 header fits every desktop width
On viewports wider than 960px, the GG8 header MUST fit within the screen's width, signed in or signed out, so no GG8 page scrolls sideways because of it. Signed in, the header MUST still show the whole sentence "Signed in with your CCG account as {name}." for any name, wrapping it when needed, together with the link to the application and the sign-out button. Signed out, it MUST still show the link "Sign in with your CCG account". Viewports 960px or narrower keep the menu.

#### Scenario: Signed out on narrow desktops
- **WHEN** a visitor with no session opens any GG8 page at 961, 1024, 1100, 1280, 1366, 1440 or 1920px wide
- **THEN** the header reaches no further than the screen's right edge
- **AND** the page does not scroll sideways

#### Scenario: Signed in on narrow desktops
- **WHEN** a signed-in account opens a GG8 page at 961, 1024 or 1280px wide
- **THEN** the header reaches no further than the screen's right edge
- **AND** it shows "Signed in with your CCG account as {name}.", the link to the application and the sign-out button

#### Scenario: A long name
- **WHEN** a signed-in account with a long name opens a GG8 page at any width above 960px
- **THEN** the sentence wraps onto more lines within the header instead of widening the page
