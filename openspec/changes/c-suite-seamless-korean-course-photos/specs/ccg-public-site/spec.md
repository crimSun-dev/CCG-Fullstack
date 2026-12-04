## MODIFIED Requirements

### Requirement: Every public marketing page shows framed photography
The Home page, `/why`, `/philosophy`, `/programs` and its three program detail pages, `/team`, `/locations` and `/contact`, plus the shared "Get in touch" panel that closes Home and every inner page except `/contact`, SHALL show the people and place photographs the site's photo ledger assigns to them. `/coach` SHALL show CK Song's portrait and the closing panel, `/team` the five portraits and the closing panel, `/locations` the photographs in its opening and the closing panel, and `/contact` the one photograph in its opening; none of these four SHALL show any other photograph. Sections the owner has cleared SHALL show no photograph: Home's "The job of a CEO", and the opening and the last section of `/why`.

The ledger SHALL account for each of the 89 supplied event frames (40 CCG, 45 C-Suite, and 4 supplied on 4 December 2026). Each frame SHALL have at most one still place on the CCG pages, or be published only to open in living fields, or be placed on the C-Suite pages as the `c-suite-site` capability allows, or be held back with a recorded reason, such as being a near-duplicate of a placed frame. A golf frame SHALL NOT have a still place on a CCG page. A frame with a still place MAY also open in living fields. A photograph SHALL NOT appear twice among one page's living fields, nor stand still in a section next to the field it opens in. Near-duplicates of one moment SHALL NOT appear on the same page. No page SHALL show more than 24 event frames. Frames assigned to the testimonial section SHALL appear only with an approved testimonial; until then one coaching photograph SHALL stand in that place. The five team portraits MAY appear on both Home and `/team`. The Home hero emblem film, the welcome note, `/privacy`, `/login`, `/register`, `/account`, `/admin` pages and the 404 page SHALL show no event photograph. A photograph SHALL NOT sit behind a form field.

#### Scenario: A marketing page shows its assigned frames
- **WHEN** a visitor opens any page named above
- **THEN** every frame the ledger currently shows on that page is present, and no other event frame is

#### Scenario: The ledger covers every supplied frame
- **WHEN** the ledger is checked against the supplied photo set
- **THEN** every one of the 89 event frames has a still place, or opens in at least one living field, or is held back with a reason
- **AND** none has two still places on the CCG pages, none is both published and held back, and no page is assigned more than 24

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
