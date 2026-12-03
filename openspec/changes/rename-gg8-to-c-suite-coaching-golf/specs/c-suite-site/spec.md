## Purpose

Provides C-Suite Business Coaching & Golf as a section separate from the CCG coaching site: its own bare pages under `/c-suite`, one name, no logo and no price, real event photographs only, and public content from the programme decks. It is served by the same app but shares none of CCG's page chrome, and it replaces the former Grand Golf section.

## ADDED Requirements

### Requirement: C-Suite pages stand apart from the CCG site
Every page under `/c-suite` MUST be rendered without any of the CCG site's page chrome: no CCG navigation, footer, logo, fonts, stylesheets, background effects or motion. The pages MUST be plain semantic HTML. Their browser title MUST end with "C-Suite Business Coaching & Golf", never "CK Coaching Group". The CCG site MUST NOT link to the section from its navigation, its account page, or its sign-in and sign-up pages. The single permitted CCG link to the section is the "C-Suite Business Coaching & Golf" tile in the Programs section of `/` and `/programs`, which links to `/c-suite`; no other CCG page, and no other place on those two pages, links to the section.

#### Scenario: C-Suite page has no CCG chrome
- **WHEN** a visitor opens `/c-suite`
- **THEN** the page has no CCG site navigation, no CCG footer, no CCG logo and no CCG stylesheet
- **AND** the browser title ends with "C-Suite Business Coaching & Golf"

#### Scenario: CCG pages have no C-Suite link
- **WHEN** a visitor opens any CCG page other than `/` and `/programs`, including `/contact` and `/privacy`, or a signed-in account opens `/account`
- **THEN** the page contains no link to `/c-suite`

#### Scenario: The Programs tile is the one link
- **WHEN** a visitor opens `/` or `/programs` on the live site
- **THEN** the page contains exactly one link to `/c-suite`, inside the Programs section on the tile labelled "C-Suite Business Coaching & Golf"
- **AND** its navigation and footer contain no link to `/c-suite`

#### Scenario: CCG sign-in carries no C-Suite wording
- **WHEN** a visitor opens `/login` or `/register`, with or without a return page
- **THEN** the page shows no C-Suite name or wording

#### Scenario: CCG pages keep their URLs and look
- **WHEN** a visitor opens any CCG page that existed before this change
- **THEN** it is served at the same URL with the same CCG navigation and footer as before
- **AND** its styling differs from before only by the photographic layer defined in the `ccg-public-site` capability

### Requirement: C-Suite overview is public
`/c-suite`, `/c-suite/program`, `/c-suite/about`, `/c-suite/membership` and `/c-suite/sign-in` MUST be served to any visitor, signed in or not. `/c-suite` MUST show "C-Suite Business Coaching & Golf" as its top-level heading, the Learn, Connect and Play pillars, why the group convenes, and links to the program, about and membership pages. `/c-suite/program` MUST show the draft one-day agenda, the masterclass, the golf format and the guest experience. `/c-suite/about` MUST show how CCG delivers the day, the outcomes it tracks, and the steps toward the first event. It MUST NOT show an account of the former name or of any crest.

#### Scenario: Anonymous visitor opens the overview
- **WHEN** a visitor with no session opens `/c-suite`
- **THEN** the response is 200
- **AND** the top-level heading reads "C-Suite Business Coaching & Golf"
- **AND** the page links to `/c-suite/membership`

#### Scenario: Anonymous visitor opens the program and about pages
- **WHEN** a visitor with no session opens `/c-suite/program` or `/c-suite/about`
- **THEN** the response is 200
- **AND** `/c-suite/program` shows the masterclass steps Frame, Explore and Apply
- **AND** `/c-suite/about` shows how CCG delivers the day and the outcomes it tracks

#### Scenario: The enquiry form is members-only
- **WHEN** a visitor with no session requests `/c-suite/contact`
- **THEN** it is redirected to `/c-suite/sign-in?next=/c-suite/contact` (see `c-suite-enquiry`)

### Requirement: The section has one name and no logo
The section MUST use one name set: "C-Suite Business Coaching & Golf" as the site name, page headings, browser titles and formal text; "C-Suite" as the short name in links and labels; and "C-Suite Business Coaching & Golf Membership" as the name of the membership. The names "GG8", "GG8 TC", "GG8 Training Club", "Grand Golf" and the alternate readings "Golden G8 (Gate) Training Club", "Grand Golf 8 Training Club", "Go Go Training Club" and "Golf Group 8 Training Club" MUST NOT appear in any page, page title, image description, email, or address the section serves, other than as the source of the redirect defined below. The section MUST show no logo of its own: no crest, emblem, wordmark, lockup or monogram, no poster that carries one, and no 3D logo scene, in its pages, its browser tab or its emails. The name is set as type. The one mark allowed is CCG's own, on the button that signs in with a CCG account.

#### Scenario: Overview names
- **WHEN** a visitor opens `/c-suite`
- **THEN** the top-level heading reads "C-Suite Business Coaching & Golf"

#### Scenario: No former name anywhere
- **WHEN** the text, titles, image descriptions and markup of every public and staff C-Suite page, and the subject and body of every email the section sends, are searched
- **THEN** none contains "GG8", "Grand Golf", "Golden G8", "Go Go Training Club" or "Golf Group 8"

#### Scenario: No logo
- **WHEN** a visitor opens any C-Suite page
- **THEN** the page shows no crest, emblem, wordmark, lockup or logo-bearing poster, and runs no 3D logo scene
- **AND** the only mark on the page is CCG's, on the "Sign in with your CCG account" button
- **AND** the browser tab shows no logo
- **AND** a request for any of the former logo or poster files answers 404

#### Scenario: The doors carry no logo
- **WHEN** a visitor moves between C-Suite pages and the page-transition doors close and open
- **THEN** no crest, emblem or other image is shown across the doors' seam
- **AND** the doors still close and open as before

### Requirement: C-Suite content comes from the programme decks and the owner's sign-up terms
Page copy MUST be limited to statements in the two programme decks (the proposal deck, and the event deck as approved on 3 December 2026, which names the offer "Business Coaching + Golf") and to the sign-up terms in the `c-suite-membership` capability. Where those decks and the owner's terms use more than one word for the offer, the page MUST use the approved event deck's: "Coaching". The marketing agent named in those decks MUST NOT appear on any C-Suite page: "CCG × <agent>" reads "CCG", and only CCG's delivery role is shown. C-Suite pages MUST NOT show an event date, a faculty, guest, partner or sponsor person's name, a testimonial, or a venue or course name in text, except that the Jakarta course guide MAY list courses in and around Jakarta, and says it is not a list of venues the section uses. C-Suite pages MUST NOT show a price or any currency amount.

#### Scenario: Draft agenda on the program page
- **WHEN** a visitor views the agenda on `/c-suite/program`
- **THEN** it lists the eight stops from 07:00 Registration & welcome coffee through 17:30 Clubhouse networking & closing
- **AND** it is labelled as a draft

#### Scenario: Nothing invented
- **WHEN** any C-Suite page is rendered
- **THEN** it contains no calendar date, no person name, no testimonial and no venue name outside the course guide
- **AND** it contains no currency amount

#### Scenario: No marketing agent
- **WHEN** any C-Suite page is rendered
- **THEN** it does not name the decks' magazine marketing agent

#### Scenario: The offer is named as the approved deck names it
- **WHEN** the hero, the footer, the page descriptions and the membership inclusions of the C-Suite pages are read
- **THEN** none says "Business Training + Golf", "Business Training & Golf" or "business training"
- **AND** the offer is named once in each place, as "C-Suite Business Coaching & Golf"

#### Scenario: English only
- **WHEN** any C-Suite page is rendered
- **THEN** it contains no text marked as Indonesian and none of the earlier event deck's Indonesian lines

### Requirement: C-Suite photographs are real event photographs
Every photograph on a C-Suite page MUST be a frame from the supplied C-Suite event set, or a credited, licensed photograph in the Jakarta course guide. No generated, illustrated or stock image MAY stand for a photograph, and no image MAY carry a baked-in title or logo; the one exception is the generated gate in the home page's first screen, which the owner kept (3 December 2026). Each event frame MUST be assigned to exactly one place on the whole site, counted together with the CCG pages, and the site's photo ledger MUST record where. Each photograph MUST fade or sit within its section without a visible box that clips a face: the focal region recorded for the frame MUST stay fully visible at every viewport width, no photograph MAY be displayed wider than its source image's pixel width in CSS pixels, and no page MAY scroll horizontally because of a photograph. A photograph that carries meaning MUST have alternative text that describes what it shows; a purely decorative one MUST have none. Photographs below the first screen MUST load lazily and reserve their space so the page does not shift as they arrive. With reduced motion, or without JavaScript, every photograph MUST be fully visible and at rest.

#### Scenario: Every page shows its assigned frames
- **WHEN** a visitor opens `/c-suite`, `/c-suite/program`, `/c-suite/membership` or `/c-suite/sign-in`
- **THEN** every frame the ledger assigns to that page is present, and no other event frame is

#### Scenario: No generated imagery
- **WHEN** any C-Suite page is loaded and every image it requests is listed
- **THEN** none is one of the former generated deck images other than the home page's gate, and the other former image files answer 404

#### Scenario: The golf frames moved from CCG
- **WHEN** the ledger is read
- **THEN** each of the 19 golf and clubhouse frames that were on CCG's `/programs` page is assigned to a C-Suite page or held back with a recorded reason, and none is assigned twice
- **AND** no golf frame is assigned to a CCG page

#### Scenario: A phone shows the membership photograph whole
- **WHEN** a visitor opens `/c-suite/membership` on a 390 × 844 viewport
- **THEN** the page's featured photograph is shown at its own proportions within 1%, uncropped, and no wider than its section

#### Scenario: Faces stay in frame
- **WHEN** any C-Suite photograph is rendered at 390, 768, 1024 or 1440 px viewport width
- **THEN** its recorded focal region is fully inside the visible part of the image

#### Scenario: Reduced motion
- **WHEN** a visitor with a reduced-motion preference, or with JavaScript off, opens any C-Suite page
- **THEN** every photograph is fully visible and nothing about the photographs moves, scales or fades in

### Requirement: Former addresses redirect to the new ones
On the live site, `/gg8` and every path under it MUST answer with a permanent redirect to the same path under `/c-suite`, keeping the query string, and in a way that keeps the method of a form post. No page MAY be served under `/gg8`. The GitHub Pages copy has no section and no redirect.

#### Scenario: Old home page
- **WHEN** a visitor requests `/gg8`
- **THEN** they are redirected permanently to `/c-suite`

#### Scenario: Old deep link keeps its query
- **WHEN** a visitor requests `/gg8/membership/apply?application=sent`
- **THEN** they are redirected permanently to `/c-suite/membership/apply?application=sent`

#### Scenario: Old form post still reaches the handler
- **WHEN** a cached page posts a form to `/gg8/membership/applications`
- **THEN** the response redirects permanently to `/c-suite/membership/applications` with the method kept

#### Scenario: Nothing is served under the old path
- **WHEN** a visitor follows a redirect from a former file such as a former image
- **THEN** it ends in 404

### Requirement: C-Suite stays out of the static site and private pages stay out of search
The GitHub Pages static copy MUST NOT contain any C-Suite page or link. The public C-Suite content pages (`/c-suite`, `/c-suite/program`, `/c-suite/about`, `/c-suite/membership`) MAY be indexed by search engines. The sign-in, application, enquiry and staff pages MUST tell search engines not to index or follow them.

#### Scenario: Static site build
- **WHEN** the site is built for GitHub Pages
- **THEN** the output contains no `c-suite` pages and no link to `/c-suite`

#### Scenario: Private pages not indexed
- **WHEN** a visitor receives `/c-suite/sign-in`, or a signed-in account receives `/c-suite/membership/apply`, `/c-suite/contact` or `/c-suite/staff`
- **THEN** the page carries a robots directive of `noindex, nofollow`

### Requirement: Every C-Suite page carries the C-Suite navigation
Every C-Suite page MUST carry a navigation with links to Home (`/c-suite`), Program (`/c-suite/program`), About (`/c-suite/about`) and Membership (`/c-suite/membership`). It MUST say who is signed in, with a way to sign out, or else offer "Sign in with your CCG account" linking to `/c-suite/sign-in`. It MUST NOT link to any CCG page.

#### Scenario: Signed-out navigation
- **WHEN** a visitor with no session opens any C-Suite page
- **THEN** the page links to Home, Program, About and Membership, and to `/c-suite/sign-in`

#### Scenario: Signed-in navigation
- **WHEN** a signed-in account opens any C-Suite page
- **THEN** the page names the signed-in account and offers to sign out

### Requirement: Members sign in with their CCG account inside C-Suite
`/c-suite/sign-in` MUST sign in an existing CCG account by email and password, using the same session as the CCG site. The section MUST NOT hold accounts or passwords of its own. A failed sign-in MUST return to `/c-suite/sign-in` and say the email or password is incorrect. A successful sign-in MUST land on the allowed return page if one was requested (only `/c-suite/membership/apply` or `/c-suite/contact`), and otherwise on `/c-suite/membership`. The page MUST link to CCG account creation, Google sign-in and password reset, each returning to the requested return page, else `/c-suite/membership/apply`. Signing out from the section MUST end the session and return to `/c-suite`. A signed-in account opening `/c-suite/sign-in` MUST be sent straight on.

#### Scenario: Sign in and return to the application
- **WHEN** a CCG account signs in at `/c-suite/sign-in?next=/c-suite/membership/apply` with the right email and password
- **THEN** the session cookie is set and the response redirects with 303 to `/c-suite/membership/apply`

#### Scenario: Sign in and return to the enquiry form
- **WHEN** a CCG account signs in at `/c-suite/sign-in?next=/c-suite/contact` with the right email and password
- **THEN** the response redirects with 303 to `/c-suite/contact`

#### Scenario: Sign in without a return page
- **WHEN** a CCG account signs in at `/c-suite/sign-in` with no return page, or with a disallowed one such as `//evil.example` or `/admin`
- **THEN** it lands on `/c-suite/membership`

#### Scenario: Wrong credentials
- **WHEN** a sign-in at `/c-suite/sign-in` uses a wrong password
- **THEN** the visitor is returned to `/c-suite/sign-in` with the return page kept
- **AND** the page says the email or password is incorrect, and no session is created

#### Scenario: Create a CCG account from C-Suite
- **WHEN** a new visitor follows "Create a CCG account" from `/c-suite/sign-in` and registers
- **THEN** a MEMBER account is created and the visitor lands on `/c-suite/membership/apply`

#### Scenario: Sign out
- **WHEN** a signed-in account signs out from a C-Suite page
- **THEN** the session is revoked and the visitor lands on `/c-suite`

### Requirement: The home club pillars are never clipped
On `/c-suite`, the club act ("The Club" with its intro and the Learn, Connect and Play cards) MUST show every card's number, title, text and short line, and the whole intro, at any viewport. Where the viewport is wider than 960px and tall enough, the act MUST keep its pinned horizontal pan. Where the pan cannot fit the visible height, the act MUST show its cards as an ordinary scrolling layout instead of clipping them. Narrow viewports (960px or narrower), reduced motion and no-JavaScript visits MUST keep their current layouts.

#### Scenario: Landscape tablet
- **WHEN** a visitor on a 1440 × 727 or 1280 × 720 viewport scrolls through the club act of `/c-suite`
- **THEN** at every point of the pan, the bottom of each card on screen is inside the act's visible area, above its bottom rule
- **AND** each card's short line ("Business insights & practical tools", "Peer exchange & executive networking", "Golf experience & relationship building") is fully visible when that card is on screen
- **AND** the intro's text is fully visible when the intro is on screen

#### Scenario: Small laptop
- **WHEN** a visitor on a 1366 × 650 viewport scrolls through the club act of `/c-suite`
- **THEN** the act still pans horizontally
- **AND** no card or intro text is clipped

#### Scenario: Very short wide viewport
- **WHEN** a visitor on a 1024 × 600 viewport opens `/c-suite`
- **THEN** the club act does not pin. The intro and the three cards scroll by as ordinary content, each card with its full picture, title, text and short line.

#### Scenario: Desktop keeps its pan
- **WHEN** a visitor on a 1440 × 900 or 1920 × 1080 viewport scrolls through the club act of `/c-suite`
- **THEN** the act pins and pans horizontally as before, and no card or intro text is clipped

### Requirement: The C-Suite header fits every desktop width
On viewports wider than 960px, the C-Suite header MUST fit within the screen's width, signed in or signed out, so no C-Suite page scrolls sideways because of it. Signed in, the header MUST still show the whole sentence "Signed in with your CCG account as {name}." for any name, wrapping it when needed, together with the link to the application and the sign-out button. Signed out, it MUST still show the link "Sign in with your CCG account". Viewports 960px or narrower keep the menu.

#### Scenario: Signed out on narrow desktops
- **WHEN** a visitor with no session opens any C-Suite page at 961, 1024, 1100, 1280, 1366, 1440 or 1920px wide
- **THEN** the header reaches no further than the screen's right edge
- **AND** the page does not scroll sideways

#### Scenario: Signed in on narrow desktops
- **WHEN** a signed-in account opens a C-Suite page at 961, 1024 or 1280px wide
- **THEN** the header reaches no further than the screen's right edge
- **AND** it shows "Signed in with your CCG account as {name}.", the link to the application and the sign-out button

#### Scenario: A long name
- **WHEN** a signed-in account with a long name opens a C-Suite page at any width above 960px
- **THEN** the sentence wraps onto more lines within the header instead of widening the page
