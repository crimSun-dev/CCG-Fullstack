## MODIFIED Requirements

### Requirement: C-Suite photographs are real event photographs
Every photograph on a C-Suite page MUST be one of the following: a frame from the supplied C-Suite event set; the fairway photograph the owner supplied on 6 December 2026 for the Learn card; or a credited, licensed photograph in the Jakarta course guide. No generated, illustrated or stock image MAY stand for a photograph, and no image MAY carry a baked-in title or logo; the one exception is the generated gate in the home page's first screen, which the owner kept (3 December 2026). The site's photo ledger MUST record every place an event frame or owner-supplied photograph has. A frame MAY stand in more than one place on the C-Suite pages, each time as its own crop, but MUST NOT appear twice on one page. The fairway glimpsed beyond the home page's gate counts as a place. The focal region recorded for what is shown of a frame MUST stay inside the visible part of the image at every viewport width, with no face cropped or faded, no photograph MAY be displayed wider than its source image's pixel width in CSS pixels, and no page MAY scroll horizontally because of a photograph. A photograph that carries meaning MUST have alternative text that describes what it shows; a purely decorative one MUST have none. Photographs below the first screen MUST load lazily and reserve their space so the page does not shift as they arrive. With reduced motion, or without JavaScript, every photograph MUST be fully visible and at rest from the first paint.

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
- **AND** Connect, Play, On the course, The guest experience and both membership listings show the same photographs as before

#### Scenario: The Learn card's fairway of 6 December 2026
- **WHEN** a visitor opens `/c-suite` and reaches the club's three cards
- **THEN** the "01 Learn" card shows the owner's fairway photograph (a striped fairway and bunker below a terraced garden with two gazebos), with alternative text that describes it
- **AND** the clubhouse group photograph that stood there before is on no page of the site, and the ledger holds it back with the owner's replacement as its reason
- **AND** the Connect and Play cards, the cards' words and the sideways pan are as before

#### Scenario: A phone shows the Learn photograph whole
- **WHEN** a visitor opens `/c-suite` on a 390 × 844 viewport
- **THEN** the Learn card's photograph is shown at its own proportions within 1%, with nothing of it cropped, and it still fades into its card

#### Scenario: A phone shows the membership photograph whole
- **WHEN** a visitor opens `/c-suite/membership` on a 390 × 844 viewport
- **THEN** the page's featured photograph is shown at its own proportions within 1%, uncropped, and no wider than its section

#### Scenario: Faces stay in frame
- **WHEN** any C-Suite photograph is rendered at 390, 768, 1024 or 1440 px viewport width
- **THEN** its recorded focal region is fully inside the visible part of the image

#### Scenario: Reduced motion
- **WHEN** a visitor with a reduced-motion preference, or with JavaScript off, opens any C-Suite page
- **THEN** every photograph is fully visible and nothing about the photographs moves, scales or fades in
