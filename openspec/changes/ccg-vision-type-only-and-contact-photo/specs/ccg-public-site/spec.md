## MODIFIED Requirements

### Requirement: Every public marketing page shows framed photography
The Home page, `/why`, `/philosophy`, `/programs` and its three program detail pages, `/team`, `/locations` and `/contact`, plus the shared "Get in touch" panel that closes Home and every inner page except `/contact`, SHALL show the people and place photographs the site's photo ledger assigns to them. `/coach` SHALL show CK Song's portrait and the closing panel, `/team` the five portraits and the closing panel, `/locations` the photographs in its opening and the closing panel, and `/contact` the one photograph in its opening, the Seoul street photograph the owner chose on 7 December 2026; none of these four SHALL show any other photograph. Home's Vision section SHALL show one photograph, CK Song speaking before the Power Talk 2.0 slide, the one the owner kept on 7 December 2026. Sections the owner has cleared SHALL show no photograph: Home's "The job of a CEO", the Vision section of `/philosophy`, and the opening and the last section of `/why`.

The ledger SHALL account for each of the 90 supplied event frames (40 CCG, 45 C-Suite, 4 supplied on 4 December 2026 and 1 on 6 December 2026). Each frame SHALL have at most one still place on the site, or be published only to open in living fields, or be held back with a recorded reason, such as being a near-duplicate of a placed frame or having been removed or replaced by the owner. A frame with a still place MAY also open in living fields. A photograph SHALL NOT appear twice among one page's living fields, nor stand still in a section next to the field it opens in. Near-duplicates of one moment SHALL NOT appear on the same page. No page SHALL show more than 24 event frames. Frames assigned to the testimonial section SHALL appear only with an approved testimonial; until then one coaching photograph SHALL stand in that place. The five team portraits MAY appear on both Home and `/team`. The Home hero emblem film, the welcome note, `/privacy`, `/login`, `/register`, `/account`, `/admin` pages and the 404 page SHALL show no event photograph. A photograph SHALL NOT sit behind a form field.

#### Scenario: A marketing page shows its assigned frames
- **WHEN** a visitor opens any page named above
- **THEN** every frame the ledger currently shows on that page is present, and no other event frame is

#### Scenario: The ledger covers every supplied frame
- **WHEN** the ledger is checked against the supplied photo set
- **THEN** every one of the 90 event frames has one still place, or opens in at least one living field, or is held back with a reason
- **AND** none has two still places, none is both published and held back, and no page is assigned more than 24

#### Scenario: Cleared sections stay clear
- **WHEN** a visitor opens Home, `/why`, `/philosophy`, `/coach`, `/team`, `/locations`, `/contact` or a program detail page
- **THEN** none of the photographs the owner asked to remove from that page is there

#### Scenario: The Vision of /philosophy is words only
- **WHEN** a visitor reaches the Vision section of `/philosophy`, at any width, with or without motion
- **THEN** the section shows its words and no photograph, close-up or backdrop

#### Scenario: The group photograph has left Home's Vision
- **WHEN** a visitor reaches the Vision section on Home
- **THEN** the only photograph in it is CK Song before the Power Talk 2.0 slide, and the Power Talk group photograph does not appear or open there

#### Scenario: The photograph the owner replaced is gone from the site
- **WHEN** the published photographs are listed
- **THEN** the five colleagues at the restaurant table are not among them, and that photograph is held back with the owner's 7 December request as its reason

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
Living fields SHALL stand where the owner's photo brief puts them: Home's vision section; the opening of `/philosophy`, `/programs`, the three program detail pages, `/locations` and `/contact`; the Mission, Purpose, Values and Benefits sections of `/philosophy`; and "The forces on a CEO" and the research section of `/why`. A field SHALL hold close-ups cut from the photographs the brief gives that section and no others, at the site's soft-edged shape, set around the section's words and never over them. The fewer close-ups a field holds, the larger each SHALL be: one or two SHALL together span most of the space the words leave free.

With motion allowed, the close-ups SHALL rise gently into place one after another and then drift slowly, with slight depth as the page scrolls; they SHALL NOT tumble, bounce or collide. What a field does next SHALL depend only on how many photographs it holds. A field with one photograph SHALL behave as "A single photograph opens once and stays" requires. In a field with two or more, a close-up that can open SHALL swell into its whole photograph behind its section, under a veil that keeps the words readable, when the visitor points at it or taps it, and in turn while nobody does, one at a time and only in the section across the middle of the screen; while it is the backdrop the other close-ups in its section SHALL fade out of the way, and they SHALL return with it when it goes back to its place. Two photographs SHALL alternate. Three or more SHALL each have one turn, in a shuffled order, before any comes round again.

Every page with a field of two or more photographs SHALL offer a control that pauses every such field on the page. A page with no such field SHALL NOT offer it, and neither SHALL a field of one photograph. A close-up SHALL NOT repeat within a page. With reduced motion or without JavaScript, the close-ups of a field with two or more photographs SHALL stand still in their places with no control shown.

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
- **WHEN** a visitor opens Home, whose only field holds one photograph, or any other page whose only field holds one
- **THEN** no pause control is shown

#### Scenario: Philosophy keeps its pause
- **WHEN** a visitor opens `/philosophy` with motion allowed
- **THEN** a pause control is shown, for its opening and its Benefits section

#### Scenario: Words stay clear
- **WHEN** a page with living fields is shown at rest at any width from 390 to 1920 px
- **THEN** no close-up lies on the words of its section

#### Scenario: At rest without motion
- **WHEN** a visitor with reduced motion, or without JavaScript, opens a page with a field of two or more photographs
- **THEN** every close-up in it is fully visible and unmoved, and no pause control is shown

## ADDED Requirements

### Requirement: The Contact opening shows the Seoul street photograph, opened once
The opening of `/contact` SHALL hold exactly one photograph: four colleagues in dark clothes standing together on a Seoul street, the same photograph as the "Get in touch" panel. As a field of one photograph it SHALL follow "A single photograph opens once and stays" in full. Its close-up SHALL show the four faces. It SHALL open once through the CCG mark into the whole photograph and then stay as the opening's background for as long as the visitor stays on the page. It SHALL NOT return to its close-up or open again. The page SHALL offer no pause control. With reduced motion or without JavaScript it SHALL be the background from the first paint, with no close-up and no animation. Because the photograph is taller than it is wide, on a wide screen it SHALL stand on the side of the opening away from the title and fade into the ground, enlarged at most 1.1 times at a 1440 px window. On a narrow screen it SHALL span the width above or below the title. At every width no face SHALL lie behind the words, and the title SHALL meet WCAG AA large-text contrast over it. The photograph SHALL be published at its own full width so it never has to be enlarged to open.

#### Scenario: It opens once and stays
- **WHEN** a visitor opens `/contact` with motion allowed and waits 10 seconds
- **THEN** the close-up of the four has opened through the mark into the whole photograph, exactly once, and the photograph is still the background
- **AND** no pause control is shown

#### Scenario: Nothing brings the close-up back
- **WHEN** the visitor scrolls away and back, taps the photograph, or moves a pointer over it and away
- **THEN** it stays open and does not open a second time

#### Scenario: Reduced motion or no JavaScript
- **WHEN** a visitor with reduced motion, or without JavaScript, opens `/contact`
- **THEN** the Seoul street photograph is the opening's background at first paint, and no close-up is shown

#### Scenario: A tall photograph keeps to the side
- **WHEN** `/contact` is shown at 1440 px after the photograph has opened
- **THEN** the photograph stands on the side away from the title, with no hard edge, enlarged at most 1.1 times
- **AND** all four faces are in view and none lies behind the words

#### Scenario: A phone
- **WHEN** `/contact` is shown at 390 px after the photograph has opened
- **THEN** the photograph spans the screen above or below the title, with no hard edge, and no face lies behind the words

#### Scenario: Once per page
- **WHEN** a visitor opens `/contact`
- **THEN** the Seoul street photograph appears there only in the opening, and the page has no "Get in touch" panel to show it a second time

### Requirement: Home's Vision keeps one photograph, opened once
Home's Vision section SHALL hold exactly one photograph: CK Song speaking before the Power Talk 2.0 slide, the one the owner kept on 7 December 2026. As a field of one photograph it SHALL follow "A single photograph opens once and stays" in full. Its close-up SHALL first stand in the band below the vision line, on the white field, with a short soft edge. It SHALL then open once through the CCG mark and stay for as long as the visitor stays on the page. It SHALL NOT return to its close-up or open again. Home SHALL offer no pause control. With reduced motion or without JavaScript it SHALL be in its resting place from the first paint, with no close-up and no animation.

On a screen wide enough to set words beside photographs, the photograph SHALL rest behind the whole section under a veil. The vision line SHALL then turn white and meet WCAG AA large-text contrast over it, and the construction emblem SHALL step back. On a narrow screen the photograph SHALL rest in the band below the line, across the full width, with short soft edges. There the line SHALL keep its ink on the white field, and the photograph SHALL NOT lie behind it.

#### Scenario: It opens once and stays
- **WHEN** a visitor rests on Home's Vision with motion allowed, scrolls away and returns
- **THEN** CK Song's close-up has opened through the mark exactly once, and the photograph is still the section's background
- **AND** no pause control is shown on Home

#### Scenario: Reduced motion or no JavaScript
- **WHEN** a visitor with reduced motion, or without JavaScript, opens Home
- **THEN** the photograph is in its resting place at first paint, and no close-up of it is shown

#### Scenario: Wide screen
- **WHEN** Home's Vision is shown at 1440 px after the photograph has opened
- **THEN** the photograph fills the section behind the line, the line is white at 3:1 or more over it, and the emblem has faded

#### Scenario: A phone
- **WHEN** Home's Vision is shown at 390 px
- **THEN** the photograph spans the screen below the vision line, the line keeps its ink on the white field, and no part of the photograph lies behind it
