## Purpose

Keeps every animated surface of the CCG site and its C-Suite section free of stutter, flashes and stuck transitions on
phones, tablets and desktops in the Chromium, WebKit and Firefox engines, without changing what a capable desktop shows.

## ADDED Requirements

### Requirement: Nothing visible at first paint blinks
An image, photograph close-up or emblem that has been shown fully lit (opacity 0.95 or more) SHALL NOT then
become less visible until the visitor acts (points, taps, scrolls or presses a key). This SHALL hold on a first
load, a reload, Back, Forward and a navigation inside the site, in every supported engine. Two designed changes
are exempt:
- photographs below the fold MAY still rise into place when they are scrolled into view;
- close-ups MAY fade out of the way while a photograph is the backdrop of their own section, as the living-field
  requirement already describes.

#### Scenario: An inner page opens with its photographs on screen
- **WHEN** a visitor opens an inner CCG page whose opening section has living photographs visible on arrival
- **THEN** none of those photographs becomes less visible in any frame before the visitor acts

#### Scenario: A reload part-way down a page
- **WHEN** a visitor reloads a page scrolled so that a living field is on screen
- **THEN** that field's photographs are not hidden and then shown again

#### Scenario: Back to a page with living photographs
- **WHEN** a visitor goes Back to a page whose living field is on screen at the restored position
- **THEN** that field's photographs stay visible throughout

### Requirement: Hand-offs never dim or double
When one rendering of a subject replaces another of the same subject, the subject SHALL stay fully visible
throughout, and no second offset copy of it SHALL be visible. Such hand-offs include the still emblem giving way
to the moving 3D emblem, and a close-up opening into its whole photograph.

#### Scenario: The home emblem starts moving
- **WHEN** the home page's 3D emblem takes over from the still emblem
- **THEN** the emblem is never shown at less than full strength during the hand-off

#### Scenario: A close-up opens into its photograph
- **WHEN** a living close-up opens into its whole photograph behind the section
- **THEN** at no frame are the opening disc and the spreading photograph both visible at different positions

### Requirement: A navigation shows the new page at once
After the visitor follows a link to another page of the site, the new page SHALL appear on its first frame at its
top, or at its restored position for Back and Forward, with no visible scroll in between. Links to a place on the
same page MAY still scroll smoothly. Visitors who prefer reduced motion SHALL see no smooth scrolling at all.

#### Scenario: Following a link from far down a page
- **WHEN** a visitor scrolled far down one CCG page follows a link to another CCG page
- **THEN** the new page's top is shown on its first frame, and no intermediate scroll position is ever shown

#### Scenario: An in-page link
- **WHEN** a visitor follows a link to a section further down the same page
- **THEN** the page MAY glide to that section

### Requirement: The C-Suite passage always opens onto where the visitor lands
When a passage between C-Suite pages covers the page, it SHALL open within one second of the visitor landing
on any page, including a page other than the one the link named (for example the sign-in page a members-only
link redirects to). They SHALL also open within one second when the visitor goes Back or Forward during the
passage. The existing safety delay SHALL remain only as a last resort for a page that never paints.

#### Scenario: A signed-out visitor presses Contact
- **WHEN** a signed-out visitor on a C-Suite page presses the footer's Contact link
- **THEN** the passage closes, and opens onto the C-Suite sign-in page within one second of it arriving

#### Scenario: A signed-out visitor presses Apply
- **WHEN** a signed-out visitor presses Apply or Sign up on the C-Suite membership page
- **THEN** the passage opens onto the sign-in page within one second of it arriving

#### Scenario: Back during the passage
- **WHEN** a visitor presses Back while the passage is closing or shut
- **THEN** the passage opens within one second onto the page the browser shows

### Requirement: Scrolling never relayouts photographs
While a visitor scrolls any CCG or C-Suite page, no photograph or pinned scene SHALL change its layout size from
one frame to the next. On the tablet test profile with slowed processing, no frame during a scripted scroll of the
home page, `/philosophy` or the C-Suite home SHALL exceed the frame budget recorded in this change's design.

#### Scenario: Scrolling through the C-Suite opening scene
- **WHEN** a visitor scrolls through the C-Suite home's opening doorway scene
- **THEN** the doorway widens and the photograph grows without any change in the photograph's laid-out size

#### Scenario: Frame budget on a tablet
- **WHEN** the tablet profile scrolls the C-Suite home from top to bottom at a steady rate
- **THEN** no frame takes longer than the recorded budget

### Requirement: A page at rest costs nothing
With no input and no scrolling, a page on a touch device SHALL paint nothing between living-photograph turns. On
every device, an effect SHALL do no per-frame work while its section is off screen or the tab is hidden.

#### Scenario: Idle home page on a tablet
- **WHEN** the home page sits untouched on the tablet profile for ten seconds between photograph turns
- **THEN** nothing on the page is repainted in that time

#### Scenario: Hidden tab
- **WHEN** the visitor switches to another tab
- **THEN** no animation frame work runs for the hidden page

### Requirement: A tablet gets the still decoration whatever is attached to it
Continuous decorative motion SHALL run only on devices with a mouse or trackpad and no touchscreen. A device
with a touchscreen SHALL get the held-still decoration even when a keyboard, touchpad or mouse is attached,
and on it a page at rest SHALL make the screen redraw nothing, and a scroll or a photograph's opening SHALL
draw no more than the photographs themselves need.

#### Scenario: A tablet with a keyboard cover and touchpad
- **WHEN** the site is opened on a tablet whose keyboard cover has a touchpad
- **THEN** the ground, the bar and the close-ups hold still, as on the tablet alone

#### Scenario: Nothing redraws at rest on a tablet
- **WHEN** a page sits untouched on the tablet profile after its photograph has opened
- **THEN** the screen is not redrawn in that time

#### Scenario: A desktop is unchanged
- **WHEN** the site is opened with a mouse and no touchscreen
- **THEN** every decorative motion runs as before

### Requirement: Browsing does not accumulate work
However many pages a visitor moves between inside the site, each page SHALL do no more per-frame work and hold no
more window-level listeners than on a first visit.

#### Scenario: Returning to the home page several times
- **WHEN** a visitor moves between the home page and `/team` five times by following links
- **THEN** the home page runs the same number of per-frame callbacks and window listeners as on the first visit

### Requirement: The emblem survives a lost graphics context
If the graphics context that draws the home page's 3D emblem is lost, the still emblem SHALL be shown within one
frame and the page SHALL keep working. When the context is restored, or the page is shown again from the browser's
back-forward cache, the moving emblem SHALL resume, or the still emblem SHALL remain.

#### Scenario: The context is lost
- **WHEN** the browser takes away the home page's 3D emblem's graphics context
- **THEN** the still emblem is visible on the next frame, with no blank or black area where the emblem was

#### Scenario: Back to the home page from the cache
- **WHEN** a visitor goes Back to the home page restored from the back-forward cache
- **THEN** the emblem is visible, either still or moving

### Requirement: Motion holds in every supported engine and device class
Every requirement in this capability SHALL be verified in the Chromium, WebKit and Firefox engines at desktop width,
and on phone and tablet profiles. With reduced motion, or without JavaScript, every page SHALL show its photographs
and emblem fully visible and still, as it does today, in all three engines.

#### Scenario: The same page in three engines
- **WHEN** the home page, `/philosophy`, one inner page and the C-Suite home are opened in Chromium, WebKit and Firefox
- **THEN** each passes the blink, hand-off, navigation and at-rest checks above

#### Scenario: Reduced motion in every engine
- **WHEN** a visitor who prefers reduced motion opens those pages in any of the three engines
- **THEN** every photograph and the emblem are fully visible and nothing moves, scales or fades in
