## MODIFIED Requirements

### Requirement: Programs lists two partner tiles after the three programs
The Programs section on `/` and the `/programs` page SHALL list the three catalog programs in their existing order, followed by a "C-Suite Business Coaching & Golf" tile and a "K-nity" tile. Each tile SHALL be a logo button: its logo, with alternative text naming the program, and no descriptive text or photograph. A light SHALL cross the logo once when the button is first wholly on screen, and again on hover or keyboard focus; it SHALL NOT loop, and SHALL NOT play for a visitor who prefers reduced motion. A tile SHALL have no detail page, price, date, venue or the word "camp". The C-Suite tile SHALL link to the C-Suite home page, `/c-suite`, in the same tab. The K-nity tile SHALL link to `https://k-nity.com` and open it in a new tab without exposing the opener. The tiles are partner links, not catalog offers: the public catalog SHALL still expose only `leadership-advisory`, `group-coaching` and `premium-coaching`.

#### Scenario: Five entries in order
- **WHEN** a visitor opens `/` or `/programs`
- **THEN** the Programs section lists the three catalog programs, then the C-Suite tile, then the K-nity tile

#### Scenario: Logo buttons answer
- **WHEN** a visitor points at a tile or focuses it with the keyboard
- **THEN** a light crosses its logo and its border brightens
- **AND** with reduced motion only the border changes

#### Scenario: Tile links
- **WHEN** a visitor follows the C-Suite tile on the live site
- **THEN** they arrive at the C-Suite home page in the same tab
- **AND** following the K-nity tile opens `https://k-nity.com` in a new tab with `noopener`, leaving the CCG page open

#### Scenario: Tiles stay out of the catalog
- **WHEN** a visitor requests `/programs/kenity`, `/programs/camp`, `/programs/c-suite`, `/kenity` or `/camp`
- **THEN** the response is 404, as `/programs/internship` remains

#### Scenario: No commercial detail
- **WHEN** the two tiles' text is read
- **THEN** it contains no price, calendar date, venue or the word "camp", and uses neither "GG8" nor "Grand Golf"

## REMOVED Requirements

### Requirement: The static GitHub Pages copy serves the photographs and no GG8 link
**Reason**: The section's name and path change, so the requirement's title and its scenarios name the wrong link.
**Migration**: "The static GitHub Pages copy serves the photographs and no C-Suite link" below.

## ADDED Requirements

### Requirement: The static GitHub Pages copy serves the photographs and no C-Suite link
A GitHub Pages build SHALL reference every photograph and partner logo under its site base path so none returns 404. In that build the C-Suite tile SHALL render without a link, and the build SHALL contain no link to `/c-suite` and no `/gg8` link.

#### Scenario: Static build URLs
- **WHEN** the site is built for GitHub Pages
- **THEN** every photograph and logo URL in the output sits under the site's base path, and none refers to the host root

#### Scenario: C-Suite tile has no link on Pages
- **WHEN** the static build's Programs section is inspected
- **THEN** the C-Suite tile has no `href`, and the output contains no link to `/c-suite` or `/gg8`

### Requirement: CCG's Programs pages show no golf photographs
`/programs`, its three program detail pages and the Programs section of Home SHALL show no golf or clubhouse frame: golf belongs to the C-Suite section's pages, where the photo ledger now assigns the nineteen frames that were on `/programs`. `/programs` SHALL show no photograph below the partner tiles (owner, 3 December 2026); the shared enquiry band still closes the page, and every photography rule of this capability SHALL still hold on it.

#### Scenario: No golf frames on Programs
- **WHEN** a visitor opens `/programs`
- **THEN** none of the frames the ledger gives the C-Suite pages is present on the page

#### Scenario: Programs ends with the partner tiles
- **WHEN** a visitor opens `/programs`
- **THEN** no event frame follows the K-nity and C-Suite tiles, the ledger assigns the page none, and the enquiry band closes the page

#### Scenario: Every frame still sits in one place
- **WHEN** the ledger is checked against the supplied photo set
- **THEN** each of the 85 event frames is assigned to exactly one place on the whole site, the C-Suite pages included, or held back with a recorded reason
