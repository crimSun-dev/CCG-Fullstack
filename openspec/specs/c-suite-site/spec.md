# c-suite-site Specification

## Purpose

Provides C-Suite Business Coaching & Golf as a section separate from the CCG coaching site: its own bare pages under `/c-suite`, one name, no logo and no price, real event photographs only, and public content from the programme decks. It is served by the same app but shares none of CCG's page chrome, and it replaces the former Grand Golf section.

## Requirements

### Requirement: Arriving from CCG's C-Suite button opens through the doors
When a visitor presses the C-Suite logo button in the Programs section of CCG's `/` or `/programs` page and arrives at `/c-suite`, the C-Suite home SHALL first show its page-transition doors shut below the C-Suite header, before any of the page is visible beneath them, and SHALL then open them onto the home page once it has painted, with the same leaves, timing and easing as the opening half of the passage between C-Suite pages. The home page's own entrance SHALL play as the doors part, as it does after a passage between C-Suite pages. The doors SHALL play only for that arrival: a visit to `/c-suite` by any other route (a typed address, a bookmark, a search result, a reload, Back or Forward, or a link from anywhere else) SHALL open the page with no doors. No CCG page SHALL show the doors. With reduced motion the arrival SHALL use the passage's reduced form (a short dim that lifts, with no swing). Without JavaScript the button SHALL remain a plain link and the page SHALL open with no doors. The doors SHALL never leave the page covered: if they have not opened within the passage's existing safety delay, they SHALL open on their own. The static copy of the site, where the C-Suite button has no link, is unaffected.

#### Scenario: Arriving from the Programs page
- **WHEN** a visitor presses the C-Suite logo button on `/programs`
- **THEN** `/c-suite` first shows the doors shut below the header, with none of the page visible beneath them
- **AND** the doors then swing open onto the C-Suite home, and when they have finished the page is fully visible and usable

#### Scenario: Arriving from the Programs section of the home page
- **WHEN** a visitor presses the C-Suite logo button in the Programs section of `/`
- **THEN** `/c-suite` opens through the doors in the same way

#### Scenario: Any other visit opens plainly
- **WHEN** a visitor opens `/c-suite` by typing its address, from a bookmark or a search result, by reloading it, by Back or Forward, or from any link other than CCG's C-Suite logo button
- **THEN** the page opens with no doors

#### Scenario: The doors play once per press
- **WHEN** a visitor arrives through the doors from CCG's button and then reloads `/c-suite`
- **THEN** the reloaded page opens with no doors

#### Scenario: Reduced motion
- **WHEN** a visitor who prefers reduced motion presses CCG's C-Suite logo button
- **THEN** `/c-suite` opens with a short dim that lifts and no swinging doors

#### Scenario: The page is never left covered
- **WHEN** the doors are shut on arrival and the page cannot finish its first paint
- **THEN** the doors open on their own within the passage's existing safety delay

#### Scenario: CCG keeps its own look
- **WHEN** a visitor presses CCG's C-Suite logo button
- **THEN** no C-Suite doors are drawn on the CCG page before it is left
