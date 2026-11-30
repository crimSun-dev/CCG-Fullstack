## ADDED Requirements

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
