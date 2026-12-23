## ADDED Requirements

### Requirement: The coach page presents CK Song and Erry Sunarli
`/coach` SHALL present two people, each in a section of their own with a name, a tagline, a role, a description and a photograph: CK Song first, then Erry Sunarli, then "Coaching program benefits". Erry Sunarli's section SHALL use the same type styles and the same arrangement of words and photograph as CK Song's at every width. His role and description SHALL be the ones staff edit at `/admin`; an empty role or description SHALL leave no empty line, and if his record is absent the page SHALL show no part of his section. The section SHALL show no email address or phone number. The page SHALL keep the heading "The coach".

#### Scenario: Two people in order
- **WHEN** a visitor opens `/coach`
- **THEN** CK Song's section comes first, Erry Sunarli's section follows it with his name, tagline, "GM Indonesia", description and photograph, and "Coaching program benefits" comes after both

#### Scenario: On a phone
- **WHEN** a visitor opens `/coach` at 390 px wide
- **THEN** each person's photograph stands above that person's words, no words cover a face, and the page does not scroll sideways

#### Scenario: Staff edit the description
- **WHEN** staff change Erry Sunarli's description at `/admin`
- **THEN** `/coach` and `/team` show the new description

#### Scenario: No record
- **WHEN** the team has no record named Erry Sunarli
- **THEN** `/coach` shows CK Song and the benefits, with no empty section between them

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

## MODIFIED Requirements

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
