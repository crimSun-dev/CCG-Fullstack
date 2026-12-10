## REMOVED Requirements

### Requirement: Arriving from CCG's C-Suite button opens through the doors
**Reason**: The doors are replaced by the golf passage (owner feedback of 10 December 2026: the doors looked like a wedding invitation). The arrival's behaviour is unchanged.
**Migration**: See the ADDED requirement "Arriving from CCG's C-Suite button opens through the passage", which keeps every scenario of this one with "doors" read as "passage".

## ADDED Requirements

### Requirement: Arriving from CCG's C-Suite button opens through the passage
When a visitor presses the C-Suite logo button in the Programs section of CCG's `/` or `/programs` page and arrives at `/c-suite`, the C-Suite home SHALL first show the passage's shut picture below the C-Suite header, naming Home, before any of the page is visible beneath it, and SHALL then open it onto the home page once the page has painted, with the same picture, timing and easing as the opening half of the passage between C-Suite pages. The home page's own entrance SHALL play as the passage opens, as it does after a passage between C-Suite pages. The passage SHALL play only for that arrival: a visit to `/c-suite` by any other route (a typed address, a bookmark, a search result, a reload, Back or Forward, or a link from anywhere else) SHALL open the page with no passage. No CCG page SHALL show the passage. With reduced motion the arrival SHALL use the passage's reduced form (a short dim that lifts, with no picture and no movement across the screen). Without JavaScript the button SHALL remain a plain link and the page SHALL open with no passage. The passage SHALL never leave the page covered: if it has not opened within its existing safety delay, it SHALL open on its own. The static copy of the site, where the C-Suite button has no link, is unaffected.

#### Scenario: Arriving from the Programs page
- **WHEN** a visitor presses the C-Suite logo button on `/programs`
- **THEN** `/c-suite` first shows the passage's shut picture below the header, naming Home, with none of the page visible beneath it
- **AND** the passage then opens onto the C-Suite home, and when it has finished the page is fully visible and usable

#### Scenario: Arriving from the Programs section of the home page
- **WHEN** a visitor presses the C-Suite logo button in the Programs section of `/`
- **THEN** `/c-suite` opens through the passage in the same way

#### Scenario: Any other visit opens plainly
- **WHEN** a visitor opens `/c-suite` by typing its address, from a bookmark or a search result, by reloading it, by Back or Forward, or from any link other than CCG's C-Suite logo button
- **THEN** the page opens with no passage

#### Scenario: The passage plays once per press
- **WHEN** a visitor arrives through the passage from CCG's button and then reloads `/c-suite`
- **THEN** the reloaded page opens with no passage

#### Scenario: Reduced motion
- **WHEN** a visitor who prefers reduced motion presses CCG's C-Suite logo button
- **THEN** `/c-suite` opens with a short dim that lifts, with no picture and no movement across the screen

#### Scenario: The page is never left covered
- **WHEN** the passage is shut on arrival and the page cannot finish its first paint
- **THEN** the passage opens on its own within its existing safety delay

#### Scenario: CCG keeps its own look
- **WHEN** a visitor presses CCG's C-Suite logo button
- **THEN** no part of the C-Suite passage is drawn on the CCG page before it is left


### Requirement: The passage between C-Suite pages
When a visitor follows a link from one C-Suite page to another C-Suite page in the same tab, the section SHALL cover the page below the C-Suite header with the passage, load the next page behind it, and open the passage onto the next page. The passage SHALL be drawn as golf, in the section's forest and gold (the picture the owner chose is recorded in this change's design). It SHALL show no doors, leaves, lattice or other ornament, gilt frames or flare of light. While shut it SHALL name the page being opened (Home, Program, About or Membership), using the section's own navigation names. When the page is not one of those, it SHALL name no page. The name SHALL leave the screen before any of the next page is uncovered. The new page's own entrance SHALL play as the passage opens. Links to staff pages, links that open a new tab or window, links followed with a modifier key or a middle click, downloads, and links to the page already shown SHALL get no passage. With reduced motion the passage SHALL be a short dim that lifts, with no picture and no movement across the screen. Without JavaScript every link SHALL be a plain navigation with no passage. No CCG page SHALL draw any part of the passage.

#### Scenario: From Home to Program
- **WHEN** a visitor on `/c-suite` follows the nav's Program link
- **THEN** the page closes behind the passage, which shows its golf picture and names Program
- **AND** the passage then opens onto `/c-suite/program`, whose entrance plays as it opens, and when it has finished the page is fully visible and usable

#### Scenario: The passage names each page
- **WHEN** a visitor follows a link to `/c-suite`, `/c-suite/program`, `/c-suite/about` or `/c-suite/membership`
- **THEN** the shut passage names Home, Program, About or Membership respectively

#### Scenario: A link that is redirected
- **WHEN** a signed-out visitor follows the Membership page's Apply link and is sent to the sign-in page instead
- **THEN** the shut passage names Membership, and that name has left the screen before the sign-in page is uncovered

#### Scenario: A page that is not in the navigation
- **WHEN** a visitor follows a link to a C-Suite page that has no entry in the section's navigation
- **THEN** the passage plays and names no page

#### Scenario: No ornament
- **WHEN** the passage is closing, shut or opening
- **THEN** no doors, leaves, lattice, gilt frame or flare of light is drawn

#### Scenario: Links that get no passage
- **WHEN** a visitor follows a link to a staff page, opens a link in a new tab, uses a modifier key or the middle button, follows a download link, or follows a link to the page already shown
- **THEN** the browser navigates plainly with no passage

#### Scenario: Reduced motion
- **WHEN** a visitor who prefers reduced motion follows a link to another C-Suite page
- **THEN** the page dims briefly and the dim lifts onto the next page, with no picture and no movement across the screen

#### Scenario: CCG pages draw no passage
- **WHEN** a visitor moves between CCG pages
- **THEN** no part of the C-Suite passage is drawn
