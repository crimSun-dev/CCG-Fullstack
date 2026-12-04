## MODIFIED Requirements

### Requirement: Every public marketing page shows framed photography
The Home page, `/why`, `/philosophy`, `/programs` and its three program detail pages, `/team`, `/locations` and `/contact`, plus the shared "Get in touch" panel that closes Home and every inner page except `/contact`, SHALL show the people and place photographs the site's photo ledger assigns to them. `/coach` SHALL show CK Song's portrait and the closing panel, `/team` the five portraits and the closing panel, `/locations` the photographs in its opening and the closing panel, and `/contact` the one photograph in its opening; none of these four SHALL show any other photograph. Sections the owner has cleared SHALL show no photograph: Home's "The job of a CEO", and the opening and the last section of `/why`.

The ledger SHALL account for each of the 89 supplied event frames (40 CCG, 45 C-Suite, and 4 supplied on 4 December 2026). Each frame SHALL have at most one still place on the site, or be published only to open in living fields, or be held back with a recorded reason, such as being a near-duplicate of a placed frame. A frame with a still place MAY also open in living fields. A photograph SHALL NOT appear twice among one page's living fields, nor stand still in a section next to the field it opens in. Near-duplicates of one moment SHALL NOT appear on the same page. No page SHALL show more than 24 event frames. Frames assigned to the testimonial section SHALL appear only with an approved testimonial; until then one coaching photograph SHALL stand in that place. The five team portraits MAY appear on both Home and `/team`. The Home hero emblem film, the welcome note, `/privacy`, `/login`, `/register`, `/account`, `/admin` pages and the 404 page SHALL show no event photograph. A photograph SHALL NOT sit behind a form field.

#### Scenario: A marketing page shows its assigned frames
- **WHEN** a visitor opens any page named above
- **THEN** every frame the ledger currently shows on that page is present, and no other event frame is

#### Scenario: The ledger covers every supplied frame
- **WHEN** the ledger is checked against the supplied photo set
- **THEN** every one of the 89 event frames has one still place, or opens in at least one living field, or is held back with a reason
- **AND** none has two still places, none is both published and held back, and no page is assigned more than 24

#### Scenario: Cleared sections stay clear
- **WHEN** a visitor opens Home, `/why`, `/philosophy`, `/coach`, `/team`, `/locations`, `/contact` or a program detail page
- **THEN** none of the photographs the owner asked to remove from that page is there

#### Scenario: The band under the benefits on Home
- **WHEN** a visitor reaches the band below "Coaching program benefits" on Home
- **THEN** it shows the supplied Power Talk group photograph, and the near-identical one it replaces is nowhere on the site

#### Scenario: Quiet pages stay plain
- **WHEN** a visitor opens `/privacy`, `/login`, `/register`, the 404 page, or a signed-in account opens `/account` or `/admin`
- **THEN** the page contains no event photograph

#### Scenario: Contact form is clear of photographs
- **WHEN** a visitor opens `/contact` or reaches a closing panel
- **THEN** no photograph is rendered behind the enquiry form's fields

### Requirement: Living photograph fields
Living fields SHALL stand where the owner's photo brief puts them: Home's vision section; the opening of `/philosophy`, `/programs`, the three program detail pages, `/locations` and `/contact`; every section of `/philosophy`; and "The forces on a CEO" and the research section of `/why`. A field SHALL hold close-ups cut from the photographs the brief gives that section and no others, at the site's soft-edged shape, set around the section's words and never over them. The fewer close-ups a field holds, the larger each SHALL be: one or two SHALL together span most of the space the words leave free.

With motion allowed, the close-ups SHALL rise gently into place one after another and then drift slowly, with slight depth as the page scrolls; they SHALL NOT tumble, bounce or collide. What a field does next SHALL depend only on how many photographs it holds. A field with one photograph SHALL behave as "A single photograph opens once and stays" requires. In a field with two or more, a close-up that can open SHALL swell into its whole photograph behind its section, under a veil that keeps the words readable, when the visitor points at it or taps it, and in turn while nobody does, one at a time and only in the section across the middle of the screen; while it is the backdrop the other close-ups in its section SHALL fade out of the way, and they SHALL return with it when it goes back to its place. Two photographs SHALL alternate. Three or more SHALL each have one turn, in a shuffled order, before any comes round again.

Every page with a field of two or more photographs SHALL offer a control that pauses every such field on the page. A field of one photograph SHALL NOT offer it. A close-up SHALL NOT repeat within a page. With reduced motion or without JavaScript, the close-ups of a field with two or more photographs SHALL stand still in their places with no control shown.

#### Scenario: A photograph takes the section
- **WHEN** a visitor points at a close-up that can open, in a field of two or more
- **THEN** its whole photograph fills its place behind the words and the other close-ups fade away
- **AND** moving away returns it to its place, and the others come back

#### Scenario: Two photographs alternate
- **WHEN** a visitor watches a field of two photographs without touching it
- **THEN** one opens, holds and goes back, then the other does, and the same one never opens twice running

#### Scenario: Fewer photographs, larger close-ups
- **WHEN** the openings of inner pages with one, two and four photographs are compared at 390 or 1440 px
- **THEN** each close-up is larger the fewer there are
- **AND** the close-ups of a field of one or two span at least 60% of the width the words leave free

#### Scenario: Every supplied photograph can open
- **WHEN** any field of one or two photographs is shown, or the opening of `/locations`
- **THEN** each of its photographs can open behind the section, including tall ones

#### Scenario: The forces on a CEO are unchanged
- **WHEN** a visitor opens "The forces on a CEO" on `/why`
- **THEN** it holds the same six close-ups as before this change, and the same ones can open

#### Scenario: Pause
- **WHEN** a visitor activates "Pause photos"
- **THEN** every field of two or more photographs on the page settles in place and holds still until "Play photos" is activated

#### Scenario: No pause where nothing keeps changing
- **WHEN** a visitor opens a page whose only field holds one photograph
- **THEN** no pause control is shown

#### Scenario: Words stay clear
- **WHEN** a page with living fields is shown at rest at any width from 390 to 1920 px
- **THEN** no close-up lies on the words of its section

#### Scenario: At rest without motion
- **WHEN** a visitor with reduced motion, or without JavaScript, opens a page with a field of two or more photographs
- **THEN** every close-up in it is fully visible and unmoved, and no pause control is shown

## ADDED Requirements

### Requirement: A single photograph opens once and stays
A living field with one photograph SHALL show its close-up, then open it once through the CCG mark into the whole photograph behind the section, using the same opening as every other field. The photograph SHALL then remain the section's background for as long as the visitor stays on the page. It SHALL NOT return to its close-up and SHALL NOT open again, whatever the visitor does on the page. Once open it SHALL keep filling its place when the window or the device's orientation changes, and SHALL do no further work. The change from the opening to the resting photograph SHALL NOT be visible. With reduced motion or without JavaScript the photograph SHALL be the section's background from the first paint, with no close-up and no animation. Opening the page afresh MAY play the opening again.

#### Scenario: It opens and stays
- **WHEN** a visitor rests on a section with one photograph
- **THEN** its close-up opens through the mark into the background of the section
- **AND** 10 seconds later the photograph is still the background and no close-up has returned

#### Scenario: Scrolling away and back
- **WHEN** the visitor scrolls the opened section off the screen and returns
- **THEN** the photograph is still open and does not open a second time

#### Scenario: Leaving during the opening
- **WHEN** the visitor scrolls away while the photograph is opening, then returns
- **THEN** the photograph is fully open

#### Scenario: Touching it changes nothing
- **WHEN** the visitor taps the opened photograph, moves a pointer over it and away, or pauses other fields on the page
- **THEN** it stays open

#### Scenario: Turning the device
- **WHEN** the device is turned, or the window resized, after the photograph has opened
- **THEN** the photograph still fills its place with no gap, and the words stay readable

#### Scenario: Reduced motion or no JavaScript
- **WHEN** a visitor with reduced motion, or without JavaScript, opens the page
- **THEN** the photograph is the section's background at first paint, under the same veil, and no close-up of it is shown

#### Scenario: A device that falls behind
- **WHEN** the device keeps missing frames before the photograph has opened
- **THEN** the photograph still becomes the background once, by a plainer opening, and stays

#### Scenario: Nothing runs once it is open
- **WHEN** the photograph has opened and the visitor does nothing
- **THEN** the field schedules no frames or timers and repaints nothing

### Requirement: Photographs keep the owner's crop and their own resolution
Where the owner supplied a cropped version of a photograph, the site SHALL show only what is inside that crop, as a close-up, as a background and as a still. Photographs SHALL be published from the highest-resolution original available. On a screen wide enough to set words beside photographs, a photograph too small or too tall to stand behind the whole section SHALL stand on the side away from the words and fade into the ground, and SHALL NOT be enlarged more than 1.1 times at a 1440 px window. On a narrow screen a section's single photograph SHALL stand above or below the words, across the full width, and fade into the ground behind the nearest of them.

#### Scenario: Cropped people stay out
- **WHEN** either photograph in the opening of `/philosophy` is shown as a close-up or as the background
- **THEN** nobody outside the owner's crop is visible

#### Scenario: A small photograph
- **WHEN** the values section of `/philosophy` or the opening of `/locations` shows one of its small photographs at 1440 px
- **THEN** the photograph stands beside the words, enlarged at most 1.1 times, with no hard edge

#### Scenario: A phone
- **WHEN** a section or a page opening with one photograph is shown at 390 px after it has opened
- **THEN** the photograph spans the screen beside the words, above or below them, with no hard edge
- **AND** no face in it lies behind the words

### Requirement: Words over a photograph that stays are readable
Text standing over any photograph that can become a section's background SHALL meet WCAG AA contrast against the brightest part of that photograph after the page's veil: 4.5:1 for body text and 3:1 for large text, at every width from 390 to 1920 px.

#### Scenario: Body text over a bright slide
- **WHEN** the benefits list on `/philosophy` stands over either of its photographs
- **THEN** the list's contrast is at least 4.5:1

#### Scenario: Titles
- **WHEN** a page title stands over its opened photograph
- **THEN** the title's contrast is at least 3:1

### Requirement: Every closing panel shows the same photograph
The "Get in touch" panel SHALL show one and the same photograph on Home and on every inner page that ends with the panel: the one the owner supplied for it. It SHALL be still, carry a description, and keep the faces of the four people in it visible. Text over it SHALL meet WCAG AA.

#### Scenario: One photograph everywhere
- **WHEN** a visitor reaches the closing panel on Home, `/philosophy`, `/why`, `/programs`, each program detail page, `/coach`, `/team` and `/locations`
- **THEN** every panel shows the same photograph

#### Scenario: The faces are in view
- **WHEN** the panel is shown at 390, 1024 or 1440 px
- **THEN** all four people's faces are inside it
