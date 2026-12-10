## MODIFIED Requirements

### Requirement: C-Suite photographs are real event photographs
Every photograph on a C-Suite page MUST be a frame from the supplied C-Suite event set, or a credited, licensed photograph in the Jakarta course guide. No generated, illustrated or stock image MAY stand for a photograph, and no image MAY carry a baked-in title or logo; the one exception is the generated gate in the home page's first screen, which the owner kept (3 December 2026). The site's photo ledger MUST record every place an event frame has. A frame MAY stand in more than one place on the C-Suite pages, each time as its own crop, but MUST NOT appear twice on one page. The fairway glimpsed beyond the home page's gate counts as a place. The focal region recorded for what is shown of a frame MUST stay inside the visible part of the image at every viewport width, with no face cropped or faded, no photograph MAY be displayed wider than its source image's pixel width in CSS pixels, and no page MAY scroll horizontally because of a photograph. A photograph that carries meaning MUST have alternative text that describes what it shows; a purely decorative one MUST have none. Photographs below the first screen MUST load lazily and reserve their space so the page does not shift as they arrive. With reduced motion, or without JavaScript, every photograph MUST be fully visible and at rest from the first paint.

#### Scenario: Every page shows its assigned frames
- **WHEN** a visitor opens `/c-suite`, `/c-suite/program`, `/c-suite/membership` or `/c-suite/sign-in`
- **THEN** every frame the ledger assigns to that page is present, and no other event frame is

#### Scenario: No generated imagery
- **WHEN** any C-Suite page is loaded and every image it requests is listed
- **THEN** none is one of the former generated deck images other than the home page's gate, and the other former image files answer 404

#### Scenario: The golf frames moved from CCG
- **WHEN** the ledger is read
- **THEN** each of the 19 golf and clubhouse frames that were on CCG's `/programs` page is assigned to a C-Suite page or held back with a recorded reason, and none is both
- **AND** no golf frame is assigned to a CCG page

#### Scenario: No photograph twice on a page
- **WHEN** the photographs on any one C-Suite page are listed
- **THEN** no event frame appears there more than once, even as a different crop

#### Scenario: The owner's photographs of 4 December 2026
- **WHEN** a visitor opens `/c-suite` and `/c-suite/program`
- **THEN** "Why convene this group?", the row of three below it, the Program opening and the masterclass show Korean golf courses, and none of the five photographs they replaced is on the site
- **AND** Learn, Connect, Play, On the course, The guest experience and both membership listings show the same photographs as before

#### Scenario: A phone shows the membership photograph whole
- **WHEN** a visitor opens `/c-suite/membership` on a 390 × 844 viewport
- **THEN** the page's featured photograph is shown at its own proportions within 1%, uncropped, and no wider than its section

#### Scenario: Faces stay in frame
- **WHEN** any C-Suite photograph is rendered at 390, 768, 1024 or 1440 px viewport width
- **THEN** its recorded focal region is fully inside the visible part of the image

#### Scenario: Reduced motion
- **WHEN** a visitor with a reduced-motion preference, or with JavaScript off, opens any C-Suite page
- **THEN** every photograph is fully visible and nothing about the photographs moves, scales or fades in

## ADDED Requirements

### Requirement: Unframed photographs dissolve into the page
Every photograph on a C-Suite page SHALL fade into the ground behind it on all four sides, with no line, box, shadow or straight edge around it. Three kinds keep their present look: the photographs in the two membership listings, which are framed; the photographs in the course map's cards, which sit in the same frame; and the home page's gate, which fills the screen. Each side's fade SHALL be long enough that a bright sky does not read as a blurred rectangle. In Learn, Connect and Play the photograph SHALL fade into its card, and the card, its words and the sideways pan SHALL be as before. Photographs in a row SHALL blend into one another at their sides. At a viewport of 960 px or less that row SHALL stand in one column.

#### Scenario: No visible edge
- **WHEN** any C-Suite page is viewed at 390, 768, 1024 or 1440 px viewport width
- **THEN** no line or straight edge is visible around any photograph other than the three kinds named above

#### Scenario: People stay clear
- **WHEN** the Learn, Connect and Play photographs are viewed at any of those widths
- **THEN** every face that was visible before is still inside the photograph and not faded

#### Scenario: Membership is unchanged
- **WHEN** the membership listings on `/c-suite` and `/c-suite/membership` are compared with how they were before this change
- **THEN** their photographs and frames look the same

#### Scenario: The row on a phone
- **WHEN** a visitor reaches the row of three photographs on `/c-suite` at 390 px
- **THEN** they stand one below another across the width of the section, and the page does not scroll sideways

### Requirement: A Korean course photograph opens from a golf shot, once
With motion allowed, each of the six Korean course photographs on `/c-suite` ("Why convene this group?" and the row of three) and `/c-suite/program` (the opening and the masterclass) SHALL open once per page view: a fine line follows a ball to a point in the photograph, and the photograph opens outward from that point until the whole of it stands in the page. It SHALL then stay. The ball SHALL come down on grass, never on water, sand, a tree or a building, and the last of the row SHALL come down in the cup. The opening SHALL start when the photograph has loaded and the point where the ball lands is well on screen, SHALL run to its end without further scrolling, and SHALL show no CCG mark or logo. Where the row stands side by side it SHALL open from left to right, with one ball in the air at a time.

A photograph already on screen when the page becomes ready SHALL NOT be hidden in order to open it. The Program page's opening photograph SHALL open as the page arrives and, after a passage between C-Suite pages, only as the passage opens. With reduced motion, without JavaScript, or if the script that runs the opening fails, every photograph SHALL be fully visible with no opening. If a photograph cannot be loaded, its place SHALL NOT stay covered. No other C-Suite photograph SHALL open this way.

#### Scenario: Scrolling to a course photograph
- **WHEN** a visitor scrolls to "Why convene this group?" and stops
- **THEN** a ball lands on the grass, the photograph opens from there, and a minute later it is still fully shown

#### Scenario: The row plays a hole
- **WHEN** a visitor at 1440 px scrolls to the row of three
- **THEN** the tee, the fairway and the green open in that order, the next ball leaving only once the last has landed, and the last ball drops into the cup

#### Scenario: It happens once
- **WHEN** a photograph has opened and the visitor scrolls away and back, resizes the window or turns the phone
- **THEN** it is still open and fills its place, and no second shot is played

#### Scenario: Arriving part-way down
- **WHEN** a visitor opens or reloads a page at a position where a course photograph is already on screen, other than the Program opening
- **THEN** that photograph is shown at once and is not hidden

#### Scenario: Through the passage to Program
- **WHEN** a visitor goes from another C-Suite page to `/c-suite/program` through the passage
- **THEN** the opening photograph's shot starts only as the passage opens

#### Scenario: Reduced motion or no JavaScript
- **WHEN** a visitor who prefers reduced motion, or has JavaScript off, opens either page
- **THEN** every course photograph is fully visible from the first paint, with no ball, line or opening

#### Scenario: The script fails
- **WHEN** the page's scripts fail to load
- **THEN** every course photograph is fully visible within three seconds of the page painting

### Requirement: Course photographs are the backdrop of their section
Each Korean course photograph on `/c-suite` ("Why convene this group?") and `/c-suite/program` (the opening, the masterclass, "On the course" and "The guest experience") SHALL stand behind its section's words as the section's backdrop, across the full width of the screen, not as a frame beside them. The backdrop SHALL dissolve into the page at every edge of its section, with no line, box or straight edge. The section's words SHALL be shaded from the photograph so they meet WCAG AA contrast. The row of three on `/c-suite` SHALL run from one edge of the screen to the other as one stretch of course. Where a backdrop opens from a golf shot, the ball SHALL fly across the section and the backdrop SHALL open behind the words. "On the course" and "The guest experience" keep their photographs and open without a shot.

#### Scenario: Behind the words
- **WHEN** "Why convene this group?" or any of the four Program sections is viewed at 390, 1024 or 1440 px
- **THEN** its photograph fills the width of the screen behind the heading and text, and no edge of the photograph is visible

#### Scenario: The words stay readable
- **WHEN** the text over a backdrop is measured against the pixels behind it
- **THEN** every line meets WCAG AA contrast

#### Scenario: Opening on the backdrop
- **WHEN** a visitor scrolls until the ball's landing point in a backdrop is well on screen
- **THEN** the ball flies across the section, and the backdrop opens from where it lands, behind the words, and stays

### Requirement: Course photographs are sharp and name no venue
Each of the six Korean course photographs SHALL be drawn from a file at least as wide, in pixels, as the space it fills on a double-density screen, or from the full width of its part of the original where that is smaller. None SHALL be enlarged beyond its original, generated, or altered except for cropping, light grading and its faded edge. None SHALL show a readable club name, club logo, sign or banner.

#### Scenario: Sharp on a double-density screen
- **WHEN** `/c-suite` or `/c-suite/program` is opened at 1440 px on a double-density screen
- **THEN** each course photograph's file is at least as wide as the pixels it fills, or is the full width of its part of the original

#### Scenario: No venue is named
- **WHEN** the six photographs are read at full size
- **THEN** no club name, logo, sign or banner can be read in any of them

#### Scenario: The unsuitable file is never published
- **WHEN** the site's published files are listed
- **THEN** none comes from the supplied photograph of a city street with protest banners
