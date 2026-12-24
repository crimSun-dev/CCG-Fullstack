# ccg-public-site Specification

## Purpose

The public CK Coaching Group site: its marketing pages under `/`, their photographs, and the motion that carries a visitor between them, presented as an international executive coaching group.

## Requirements

### Requirement: The passage between CCG pages
When a visitor follows a link from one public CCG page to another public CCG page in the same tab, the site SHALL cover the page below the CCG header with the passage, load the next page behind it, and open the passage onto the next page. The public pages are Home, `/philosophy`, `/why`, `/programs` and each program's page, `/coach`, `/team`, `/locations`, `/contact` and `/privacy`. The passage SHALL be drawn from the CCG emblem, in the site's black, blues and pale center: while it is shut it SHALL show the emblem with its two Cs turned apart from their resting angle, and as it opens the two Cs SHALL turn into the emblem's resting angle (the lock) before any of the next page is uncovered, and the next page SHALL open out of the emblem's center. While shut it SHALL name the page being opened with the header navigation's own name for it ("Home" for `/`, "Programs" for a program's page). The name SHALL leave the screen before any of the next page is uncovered. The shut picture SHALL be complete the moment it is shown. It SHALL show no flare, glow, gilt or ornament that the emblem does not contain. The new page SHALL be at its top when it is uncovered, and its own opening SHALL play as the passage opens. Links to the sign-in, registration, password and account pages, to `/admin`, to the C-Suite section, to staff or lab pages, links that open a new tab or window, links followed with a modifier key or a middle click, downloads, and links to the page already shown SHALL get no passage. Back and Forward SHALL be plain navigations. With reduced motion the passage SHALL be a short dim that lifts, with no picture and no movement across the screen. Without JavaScript every link SHALL be a plain navigation. The passage SHALL never leave the page covered: it SHALL open within one second of the visitor landing on any page, including a page other than the one the link named, and on its own after a safety delay if the page never paints.

#### Scenario: From Philosophy to Programs
- **WHEN** a visitor on `/philosophy` follows the header's Programs link
- **THEN** the page closes behind the passage, which shows the emblem with its two Cs turned apart and names Programs
- **AND** the two Cs lock, the name leaves, and `/programs` opens out of the emblem's center at its top, its own opening playing as the passage opens, and when the passage has finished the page is fully visible and usable

#### Scenario: The passage names each page
- **WHEN** a visitor follows a link to Home, `/philosophy`, `/why`, `/programs`, a program's page, `/coach`, `/team`, `/locations` or `/contact`
- **THEN** the shut passage names Home, Philosophy, Why coaching, Programs, Programs, The coach, Team, Locations or Contact respectively

#### Scenario: The lock comes before the page
- **WHEN** the passage opens
- **THEN** no part of the next page is uncovered until the two Cs rest at the emblem's own angle and the page's name has left the screen

#### Scenario: Links that get no passage
- **WHEN** a visitor follows the Sign in link, a link to `/account`, `/admin` or a C-Suite page, opens a link in a new tab, uses a modifier key or the middle button, follows a download, or follows a link to the page already shown
- **THEN** the browser navigates plainly with no passage

#### Scenario: A link that is redirected
- **WHEN** a visitor follows a CCG link whose page sends them on to another page
- **THEN** the passage opens onto the page they land on within one second of it arriving

#### Scenario: Back during the passage
- **WHEN** a visitor presses Back while the passage is closing or shut
- **THEN** the passage opens within one second onto the page the browser shows

#### Scenario: Reduced motion
- **WHEN** a visitor who prefers reduced motion follows a link to another CCG page
- **THEN** the page dims briefly and the dim lifts onto the next page, with no picture and no movement across the screen

#### Scenario: No JavaScript
- **WHEN** a visitor without JavaScript follows a link to another CCG page
- **THEN** the browser navigates plainly with no passage

#### Scenario: Nothing is left running
- **WHEN** the passage has finished
- **THEN** no part of it is animating or kept on its own layer

### Requirement: CCG's own pages show no photograph with Korean signage
No photograph on a public CCG page SHALL show Korean shop signs, Korean-text screens, or the Korean finger-heart gesture, in its close-up, its whole frame or its crop as published. Every photograph SHALL be one of the site's own real event or office photographs, a photograph of a building that houses a CCG office, supplied by the owner, or a portrait of a CCG team member, supplied by the owner; none SHALL be generated or stock. A photograph's description SHALL describe the picture as published, and SHALL name a city only where the picture shows it as fact (the Locations page's offices). The C-Suite section's photographs are outside this requirement.

#### Scenario: The Contact page and the closing panel
- **WHEN** a visitor opens `/contact`, or reaches the "Get in touch" panel on any page that ends with it
- **THEN** the photograph shows no Korean sign, screen or gesture, and the panel shows the same photograph on every page, with every face in it visible

#### Scenario: The Philosophy page
- **WHEN** a visitor opens `/philosophy` and reaches its Values section
- **THEN** neither the opening's photographs nor the Values photograph shows a Korean sign, screen or gesture

#### Scenario: The research section
- **WHEN** a visitor opens `/why` and reaches "What the research says"
- **THEN** no slide or screen in its photograph shows Korean text

#### Scenario: The Locations opening
- **WHEN** a visitor opens `/locations`
- **THEN** none of its opening's photographs shows a Seoul street, a Seoul tower or a Korean shop sign, and one of them is the tower that houses the Jakarta head office

#### Scenario: Descriptions follow the pictures
- **WHEN** a screen reader reads a replaced photograph's description
- **THEN** it describes the photograph as published and does not call it a Seoul street, plaza or tower

#### Scenario: Real photographs only
- **WHEN** any photograph on a public CCG page is traced to its source
- **THEN** it is one of the supplied event or office photographs, the owner-supplied photograph of the building that houses the Jakarta head office, or an owner-supplied portrait of a CCG team member

### Requirement: The owner's placement of 16 December 2026
On `/philosophy`, the Values section SHALL show one photograph: the seminar room before the slide reading "Money is Meaning". The Benefits section SHALL show one photograph: the speaker before the slide reading "Miracle of $1". On `/why`, "What the research says" SHALL show one photograph: the seminar room before the slide reading "Timing beats speed". The `/locations` opening SHALL show four photographs: The Prominence at dusk, and the office's corridor, desks and CK Hall. The group photograph formerly behind Values, the "Hungry Tiger" slide and the Seoul tower SHALL appear on no public CCG page. Each section SHALL behave by the number of photographs it holds: one opens once through the mark and stays, and three or more take turns in shuffled order with Pause.

#### Scenario: Values
- **WHEN** a visitor reaches Values on `/philosophy`
- **THEN** the "Money is Meaning" photograph opens once through the mark and stays behind "We lead with Respect and Integrity", and the group photograph is nowhere on the page

#### Scenario: Benefits
- **WHEN** a visitor reaches "Coaching program benefits" on `/philosophy`
- **THEN** only the "Miracle of $1" photograph opens, once, and stays, and the section offers no Pause

#### Scenario: The research section opens once
- **WHEN** a visitor reaches "What the research says" on `/why`
- **THEN** its one photograph opens once and stays, the section offers no Pause, and the "Hungry Tiger" slide is nowhere on the page

#### Scenario: Locations take turns
- **WHEN** a visitor stays on `/locations`
- **THEN** its four photographs take turns in shuffled order, every one once before any repeats, and pressing Pause stops them

#### Scenario: Pause on the Philosophy page
- **WHEN** a visitor presses Pause on `/philosophy` after Values and Benefits have opened
- **THEN** the opening stops changing, and the Values and Benefits photographs stay open as they were

#### Scenario: Reduced motion
- **WHEN** a visitor who prefers reduced motion reaches Values, Benefits or "What the research says"
- **THEN** its photograph is the section's background from the first paint, with no animation

#### Scenario: The words stay readable
- **WHEN** the Values or Benefits photograph has opened and stays
- **THEN** the Values heading keeps a contrast of at least 3:1 and the Benefits list at least 4.5:1 against the photograph behind them

### Requirement: The coach page presents CK Song, Erry Sunarli and Sandi Benedicta
`/coach` SHALL present three people, each in a section of their own with a name, a role, a description and a photograph: CK Song first, then Erry Sunarli, then Sandi Benedicta, then "Coaching program benefits". CK Song's and Erry Sunarli's sections SHALL also show a tagline; Sandi Benedicta's SHALL show none, and SHALL leave no gap where it would be. The sections of Erry Sunarli and Sandi Benedicta SHALL use the same type styles and the same arrangement of words and photograph as CK Song's at every width. Their roles and descriptions SHALL be the ones staff edit at `/admin`; an empty role or description SHALL leave no empty line, and if a person's record is absent the page SHALL show no part of that person's section. Neither section SHALL show an email address or phone number. The page SHALL keep the heading "The coach".

#### Scenario: Three people in order
- **WHEN** a visitor opens `/coach`
- **THEN** CK Song's section comes first, Erry Sunarli's follows with his name, tagline, "GM Indonesia", description and photograph, Sandi Benedicta's follows with name, "Creation Director", description and photograph, and "Coaching program benefits" comes after all three

#### Scenario: On a phone
- **WHEN** a visitor opens `/coach` at 390 px wide
- **THEN** each person's photograph stands above that person's words, no words cover a face, and the page does not scroll sideways

#### Scenario: Staff edit the description
- **WHEN** staff change Erry Sunarli's or Sandi Benedicta's description at `/admin`
- **THEN** `/coach` and `/team` show the new description

#### Scenario: No record
- **WHEN** the team has no record named Erry Sunarli, or none named Sandi Benedicta
- **THEN** `/coach` shows the others and the benefits, with no empty section in that person's place

### Requirement: CK Song is titled Head of Coach
CK Song's role SHALL read "Head of Coach" on `/coach`, on `/team` and in Home's team strip. Home's welcome note SHALL keep its signature "CK Song, PhD, CCG Founder". On a database that is already populated, the new role SHALL replace only "CCG Founder", and Erry Sunarli's description SHALL fill only an empty one, so that wording edited at `/admin` is never overwritten and a second run changes nothing.

#### Scenario: The title everywhere it is shown
- **WHEN** a visitor reads CK Song's role on `/coach`, `/team` or Home's team strip
- **THEN** it reads "Head of Coach"

#### Scenario: The welcome note
- **WHEN** a visitor reads Home's welcome note
- **THEN** it is signed "CK Song, PhD, CCG Founder"

#### Scenario: Edited wording survives
- **WHEN** the update runs on a database where CK Song's role or Erry Sunarli's description was already edited
- **THEN** the edited wording stays

### Requirement: Erry Sunarli's photographs of 23 December 2026
`/team` and Home's team strip SHALL show Erry Sunarli in the owner's management photograph, and `/coach` SHALL show him in the owner's coach photograph; the earlier photograph of him in a leather chair SHALL appear on no public page. The team portrait SHALL match the other four in head size and eye line. The coach photograph SHALL show his whole head and SHALL dissolve into the page ground on every side with no visible rectangle. It SHALL be a still portrait like CK Song's: it does not open through the mark, take turns or offer Pause.

#### Scenario: The team portrait
- **WHEN** a visitor opens `/team` or reaches Home's team strip
- **THEN** Erry Sunarli is shown in a dark suit and striped tie, his head about the size of the other four, and the leather-chair photograph is nowhere on the page

#### Scenario: The coach photograph on the dark ground
- **WHEN** a visitor reaches Erry Sunarli's section at 390, 1024 or 1440 px
- **THEN** his face is fully visible and no straight edge of the bright background shows against the page

#### Scenario: Still
- **WHEN** a visitor stays on `/coach`
- **THEN** his photograph does not change or animate, and his section offers no Pause

### Requirement: Sandi Benedicta's section on the coach page
Sandi Benedicta's role SHALL read "Creation Director" on `/coach`, `/team` and Home's team strip. On a database that is already populated, the new description SHALL fill only an empty one, so that wording edited at `/admin` is never overwritten and a second run changes nothing. The photograph on `/coach` SHALL be drawn at the same width and height as Erry Sunarli's, and SHALL show Sandi Benedicta to the waist or below, with the head about the size of CK Song's and Erry Sunarli's and the eyes near the same height in the frame. It SHALL never be drawn wider than its source, SHALL show the whole face, and SHALL dissolve into the page ground on every side with no visible rectangle of its background. It SHALL be a still portrait: it does not open through the mark, take turns or offer Pause. The portrait on `/team` and Home's team strip SHALL keep the team's closer crop.

#### Scenario: The same size as the other two
- **WHEN** a visitor compares the three photographs on `/coach` at 390, 1024 or 1440 px
- **THEN** Sandi Benedicta's is as wide and as high as Erry Sunarli's, to within 1 px, and the three heads look about the same size

#### Scenario: The photograph on the dark ground
- **WHEN** a visitor reaches Sandi Benedicta's section at 390, 1024 or 1440 px
- **THEN** the face is fully visible, no straight edge of its background shows, and the photograph is no wider than its published file

#### Scenario: The team portrait stays
- **WHEN** a visitor opens `/team` or reaches Home's team strip
- **THEN** Sandi Benedicta's portrait there is the same close crop as before

#### Scenario: Edited wording survives
- **WHEN** the update runs on a database where Sandi Benedicta's description was already edited
- **THEN** the edited wording stays
