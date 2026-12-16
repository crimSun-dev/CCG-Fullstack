## MODIFIED Requirements

### Requirement: CCG's own pages show no photograph with Korean signage
No photograph on a public CCG page SHALL show Korean shop signs, Korean-text screens, or the Korean finger-heart gesture, in its close-up, its whole frame or its crop as published. Every photograph SHALL be one of the site's own real event or office photographs, or a photograph of a building that houses a CCG office, supplied by the owner; none SHALL be generated or stock. A photograph's description SHALL describe the picture as published, and SHALL name a city only where the picture shows it as fact (the Locations page's offices). The C-Suite section's photographs are outside this requirement.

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
- **THEN** it is one of the supplied event or office photographs, or the owner-supplied photograph of the building that houses the Jakarta head office

## ADDED Requirements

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
