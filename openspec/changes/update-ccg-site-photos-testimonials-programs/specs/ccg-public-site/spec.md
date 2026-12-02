## Purpose

Defines the public CK Coaching Group site's human layer: the real event photography shown on every marketing page and how it is framed, loaded and described; the testimonial section and the approval that gates it; the two partner tiles after the three programs; and the five-person Team section. It sets the limits that keep that layer premium: no visible photo rectangles, bounded motion, bounded weight, and no unapproved words attributed to anyone.

## ADDED Requirements

### Requirement: Every public marketing page shows framed photography
The Home page (its dark sections and the white vision section; the welcome note stays type only), `/why`, `/philosophy`, `/coach`, `/programs` and its three program detail pages, `/team`, `/locations` and `/contact`, plus the shared enquiry band that closes every inner page, SHALL show the people photographs the site's photo ledger assigns to them. The ledger SHALL account for each of the 85 supplied event frames (40 CCG, 45 C-Suite): either assigned to exactly one place on the site, or held back with a recorded reason, such as being a near-duplicate of a placed frame. No page SHALL show more than 24 event frames. Near-duplicates of one moment SHALL NOT be shown side by side. Frames assigned to the testimonial section SHALL appear only with an approved testimonial; until then one coaching photograph SHALL stand in that place. The five team portraits MAY appear on both Home and `/team`. The Home hero emblem film, `/privacy`, `/login`, `/register`, `/account`, `/admin` pages and the 404 page SHALL show no event photograph. A photograph SHALL NOT sit behind a form field.

#### Scenario: A marketing page shows its assigned frames
- **WHEN** a visitor opens any page named above
- **THEN** every frame the ledger currently shows on that page is present, and no other event frame is

#### Scenario: The ledger covers every supplied frame once
- **WHEN** the ledger is checked against the supplied photo set
- **THEN** every one of the 85 event frames is either assigned or held back with a reason, none is assigned twice or both, and no page is assigned more than 24

#### Scenario: Quiet pages stay plain
- **WHEN** a visitor opens `/privacy`, `/login`, `/register`, the 404 page, or a signed-in account opens `/account` or `/admin`
- **THEN** the page contains no event photograph

#### Scenario: Contact form is clear of photographs
- **WHEN** a visitor opens `/contact` or reaches an enquiry band
- **THEN** no photograph is rendered behind the enquiry form's fields

### Requirement: Photographs dissolve into the page and are never cropped through a face
Every photograph SHALL fade into the page ground at its edges. It SHALL carry no border, no drop shadow and no corner radius above 2 px, and SHALL NOT be shown as a card, polaroid, collage, carousel or grid. A run of several frames SHALL read as one continuous strip. The face or focal region recorded for each frame SHALL stay fully visible at every viewport width, and no photograph SHALL be displayed wider than its source image's pixel width in CSS pixels. No page SHALL scroll horizontally because of a photograph.

#### Scenario: No visible rectangle
- **WHEN** any photograph is rendered at 390, 768, 1024 or 1440 px viewport width
- **THEN** it has no border and no drop shadow, no corner radius above 2 px, and an edge fade on all four sides

#### Scenario: Focal region stays in view
- **WHEN** a page is rendered at 390, 768, 1024 and 1440 px
- **THEN** the recorded focal region of every photograph on it is inside that photograph's visible area

#### Scenario: Nothing is enlarged past its source
- **WHEN** any photograph is rendered at any supported viewport
- **THEN** its displayed width in CSS pixels does not exceed its source image's pixel width

#### Scenario: Phones do not scroll sideways
- **WHEN** any page named in the first requirement is opened at 390 px width and scrolled to the end
- **THEN** the page has no horizontal overflow

#### Scenario: Bright and dark frames get different treatment
- **WHEN** a frame whose edges are bright is placed beside a frame whose edges are dark
- **THEN** the bright frame's fade is longer and its darkening stronger, so neither shows a visible edge against the page ground

### Requirement: The CK Song portrait frame is unchanged
The CK Song portrait on `/coach` SHALL keep the edge-dissolve, tonal grade, source image and maximum width it has before this change. The photographic layer SHALL reuse the same dissolving idea for other frames without altering how this portrait renders.

#### Scenario: Portrait renders as before
- **WHEN** `/coach` is rendered at 390 and 1440 px
- **THEN** the portrait's mask, filter and maximum width match the values recorded before this change

### Requirement: Photographs load lazily and stay light
Every photograph SHALL declare its dimensions so the page does not shift as it loads, and SHALL load lazily, except that at most one frame per page, one that sits in the first viewport, MAY load eagerly. Photographs SHALL be served in the smallest published width that fits their display size. The total photograph bytes loaded by scrolling a whole page, measured at device pixel ratio 1, SHALL NOT exceed 1.2 MB at 390 px width or 3.5 MB at 1440 px width. Cumulative layout shift on every page SHALL stay under 0.1.

#### Scenario: Dimensions and lazy loading
- **WHEN** any page's markup is inspected
- **THEN** every photograph has explicit width and height, and all but at most one carry lazy loading

#### Scenario: Weight on a phone
- **WHEN** a page is scrolled end to end at 390 px width and device pixel ratio 1
- **THEN** the photograph bytes loaded total at most 1.2 MB

#### Scenario: Weight on a desktop
- **WHEN** a page is scrolled end to end at 1440 px width and device pixel ratio 1
- **THEN** the photograph bytes loaded total at most 3.5 MB

#### Scenario: No layout shift
- **WHEN** a page loads and its photographs arrive late
- **THEN** content does not move and the measured cumulative layout shift is under 0.1

### Requirement: Photographs are accessible
Each standalone or informative photograph SHALL have non-empty alternative text describing what it shows. A run of atmosphere frames SHALL carry one description for the whole run, and the run's individual images SHALL have empty alternative text. Partner logos SHALL have alternative text naming the program. Text set over a photograph SHALL meet WCAG AA contrast: 4.5:1 for body text and 3:1 for large text, measured against the brightest part of the photograph beneath it after the page's darkening.

#### Scenario: Standalone photograph has a description
- **WHEN** a photograph is shown on its own, such as a portrait or the lead testimonial image
- **THEN** it has non-empty alternative text that describes it

#### Scenario: A run is labelled once
- **WHEN** a run of atmosphere frames is rendered
- **THEN** the run carries one accessible label and each frame in it has empty alternative text

#### Scenario: Text on a photograph is readable
- **WHEN** text is rendered over a photograph on any page
- **THEN** its contrast ratio against the photograph beneath it is at least 4.5:1, or 3:1 for large text

### Requirement: Published photo files carry no personal data and no originals
Every published photograph SHALL be a downscaled derivative with no EXIF or location data. Each SHALL have a provenance record naming its origin file, recording the owner's consent (confirmed on 2 December 2026, or the date the owner supplied a later photo), and giving its creation date. The original source images SHALL NOT be committed to the repository. The published photograph set SHALL total no more than 25 MB.

#### Scenario: No metadata
- **WHEN** any published photo file is inspected
- **THEN** it holds no EXIF, GPS or camera data, and its pixel width is no larger than its source's

#### Scenario: Provenance on every file
- **WHEN** the published photo directory is listed
- **THEN** every photo file has a provenance record with its origin file, consent and creation date

#### Scenario: No originals in the repository
- **WHEN** the repository's tracked files are listed
- **THEN** none is one of the supplied original JPEGs, and the published photo set is at most 25 MB

### Requirement: Photographic motion is limited and respects the visitor
Whole photographs (event frames placed by the ledger) SHALL have no more than two authored light motions, each tied to scrolling, and MAY drift slightly with the scroll where they are scattered. There SHALL be no carousel of whole photographs. A photograph SHALL NOT animate while off screen. When the visitor prefers reduced motion, or JavaScript is unavailable, every photograph SHALL appear at rest, fully visible and unmoved. Living photograph fields are governed by their own requirement.

#### Scenario: Reduced motion
- **WHEN** a visitor with reduced-motion preference opens any page
- **THEN** every photograph is fully visible and nothing about photographs moves, scales or fades in

#### Scenario: No JavaScript
- **WHEN** a page is opened with JavaScript disabled
- **THEN** every photograph is fully visible at rest

#### Scenario: The motion budget holds
- **WHEN** the site's photograph motions are enumerated
- **THEN** there are at most two, each driven by scroll position, and none runs while its photograph is off screen

### Requirement: Living photograph fields
Home's vision and "The job of a CEO" sections, the opening of every inner page that has photographs, and every section of `/philosophy` and `/why` SHALL carry a living field: close-ups of people cut from published event frames, at the site's soft-edged shape, set around the section's words and never over them. With motion allowed, the close-ups SHALL rise gently into place one after another and then drift slowly, with slight depth as the page scrolls; they SHALL NOT tumble, bounce or collide. A close-up cut from a wide frame MAY swell into that whole photograph behind its section, under a veil that keeps the words readable, when the visitor points at it or taps it, and in turn while nobody does, one at a time and only in the section across the middle of the screen; while it is the backdrop the other close-ups in its section SHALL fade out of the way, and they SHALL return with it when it goes back to its place. Every page with a living field SHALL offer a control that pauses every field on the page. A close-up SHALL NOT repeat within a page. With reduced motion or without JavaScript, the close-ups SHALL stand still in their places with no control shown.

#### Scenario: A photograph takes the section
- **WHEN** a visitor points at a close-up that can open
- **THEN** its whole photograph fills the section behind the words and the other close-ups fade away
- **AND** moving away returns it to its place, and the others come back

#### Scenario: Pause
- **WHEN** a visitor activates "Pause photos"
- **THEN** every field on the page settles in place and holds still until "Play photos" is activated

#### Scenario: Words stay clear
- **WHEN** a page with living fields is shown at rest at any width from 390 to 1920 px
- **THEN** no close-up lies on the words of its section

#### Scenario: At rest without motion
- **WHEN** a visitor with reduced motion, or without JavaScript, opens such a page
- **THEN** every close-up is fully visible and unmoved, and no pause control is shown

### Requirement: A testimonial is public only with a recorded approval
Testimonial wording SHALL appear on a public page only when an approval record exists for it, naming who approved it, when, and by which channel. A testimonial with no approval record SHALL NOT appear anywhere a visitor can reach, including the page markup and any data the page sends to the browser. While no testimonial is approved, the Home page SHALL show no testimonial heading. An approved testimonial SHALL show the attribution exactly as approved and SHALL NOT be given a name, role or organisation the speaker did not approve. When approved testimonials include one about CK Song, it SHALL lead the section as a large pull quote beside his frame, followed by the remaining approved quotes as plain ruled rows without star ratings, avatar circles or quote icons. A signed-in staff account SHALL be able to preview every testimonial, each marked as a draft where unapproved, at `/admin/testimonials`.

#### Scenario: Nothing approved
- **WHEN** a visitor opens Home and no testimonial has an approval record
- **THEN** the page has no testimonial heading and none of the drafted testimonial wording
- **AND** one coaching photograph stands where the section will be

#### Scenario: Unapproved text never leaves the server
- **WHEN** any public route is fetched while a testimonial has no approval record
- **THEN** its wording is absent from the response body and from any data sent to the browser

#### Scenario: Approved testimonial is attributed as approved
- **WHEN** a testimonial has an approval record
- **THEN** it appears with exactly the name and role the speaker approved, and with none that they did not

#### Scenario: CK Song leads
- **WHEN** an approved testimonial about CK Song exists
- **THEN** it is the section's lead pull quote, beside his framed photograph, ahead of every other quote

#### Scenario: Staff preview marks drafts
- **WHEN** a signed-in staff account opens `/admin/testimonials`
- **THEN** every testimonial is shown, and each without an approval record is marked as a draft

#### Scenario: Preview requires sign-in
- **WHEN** a visitor who is not signed in requests `/admin/testimonials`
- **THEN** they are redirected to `/login` and no testimonial wording is returned

### Requirement: Programs lists two partner tiles after the three programs
The Programs section on `/` and the `/programs` page SHALL list the three catalog programs in their existing order, followed by a "C-Suite Business Coaching & Golf" tile and a "K-nity" tile. Each tile SHALL be a logo button: its logo, with alternative text naming the program, and no descriptive text or photograph. A light SHALL cross the logo once when the button is first wholly on screen, and again on hover or keyboard focus; it SHALL NOT loop, and SHALL NOT play for a visitor who prefers reduced motion. A tile SHALL have no detail page, price, date, venue or the word "camp". The C-Suite tile SHALL link to the GG8 TC home page in the same tab. The K-nity tile SHALL link to `https://k-nity.com` and open it in a new tab without exposing the opener. The tiles are partner links, not catalog offers: the public catalog SHALL still expose only `leadership-advisory`, `group-coaching` and `premium-coaching`.

#### Scenario: Five entries in order
- **WHEN** a visitor opens `/` or `/programs`
- **THEN** the Programs section lists the three catalog programs, then the C-Suite tile, then the K-nity tile

#### Scenario: Logo buttons answer
- **WHEN** a visitor points at a tile or focuses it with the keyboard
- **THEN** a light crosses its logo and its border brightens
- **AND** with reduced motion only the border changes

#### Scenario: Tile links
- **WHEN** a visitor follows the C-Suite tile on the live site
- **THEN** they arrive at the GG8 TC home page in the same tab
- **AND** following the K-nity tile opens `https://k-nity.com` in a new tab with `noopener`, leaving the CCG page open

#### Scenario: Tiles stay out of the catalog
- **WHEN** a visitor requests `/programs/kenity`, `/programs/camp`, `/programs/c-suite`, `/kenity` or `/camp`
- **THEN** the response is 404, as `/programs/internship` remains

#### Scenario: No commercial detail
- **WHEN** the two tiles' text is read
- **THEN** it contains no price, calendar date, venue or the word "camp", and does not use the name "GG8 TC"

### Requirement: The Team section shows five people with photographs
The `/team` page and the Home team strip SHALL show five people in this order, each with a photograph: CK Song, Erry Sunarli, Sandi Benedicta, JS OH, Draven Chen. The five portraits SHALL be cropped to matching head sizes and drawn at one size. CK Song's photograph SHALL be cropped from the existing portrait. The section SHALL be headed "The CCG team". Draven Chen's entry SHALL show the role "Lead Developer" and a link to `https://crimsun-dev.github.io/portfolio/` that opens in a new tab without exposing the opener. Erry Sunarli's entry SHALL show the role "GM Indonesia" and a link to `https://www.errysunarli.com/` that opens in a new tab without exposing the opener. No email address or phone number SHALL appear in the team section. Draven Chen's record SHALL reach an already-populated database exactly once through the migration, and running it again SHALL change nothing.

#### Scenario: Five people in order
- **WHEN** a visitor opens `/team`
- **THEN** the five people appear in the stated order, each with a photograph

#### Scenario: Draven's entry
- **WHEN** a visitor reads Draven Chen's entry
- **THEN** it shows his role line, and his portfolio link opens in a new tab with `noopener`

#### Scenario: Erry's entry
- **WHEN** a visitor reads Erry Sunarli's entry
- **THEN** it shows "GM Indonesia", and his website link opens in a new tab with `noopener`

#### Scenario: Migration adds him once
- **WHEN** the migration runs against a database holding the four existing people, and then runs again
- **THEN** exactly one Draven Chen record exists, with sort order 4, after both runs

### Requirement: The static GitHub Pages copy serves the photographs and no GG8 link
A GitHub Pages build SHALL reference every photograph and partner logo under its site base path so none returns 404. In that build the C-Suite tile SHALL render without a link, and the build SHALL contain no link to `/gg8`.

#### Scenario: Static build URLs
- **WHEN** the site is built for GitHub Pages
- **THEN** every photograph and logo URL in the output sits under the site's base path, and none refers to the host root

#### Scenario: C-Suite tile has no link on Pages
- **WHEN** the static build's Programs section is inspected
- **THEN** the C-Suite tile has no `href`, and the output contains no link to `/gg8`
