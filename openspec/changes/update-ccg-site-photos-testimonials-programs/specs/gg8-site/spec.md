## MODIFIED Requirements

### Requirement: GG8 TC pages stand apart from the CCG site
Every page under `/gg8` MUST be rendered without any of the CCG site's page chrome: no CCG navigation, footer, logo, fonts, stylesheets, background effects or motion. The pages MUST be plain semantic HTML. Their browser title MUST end with "Grand Golf Business Training Club", never "CK Coaching Group". The CCG site MUST NOT link to GG8 TC from its navigation, its account page, or its sign-in and sign-up pages. The single permitted CCG link to GG8 TC is the "C-Suite Business Coaching & Golf" tile in the Programs section of `/` and `/programs`, which links to `/gg8`; no other CCG page, and no other place on those two pages, links to GG8 TC, and no CCG page uses the label "GG8 TC".

#### Scenario: GG8 page has no CCG chrome
- **WHEN** a visitor opens `/gg8`
- **THEN** the page has no CCG site navigation, no CCG footer, no CCG logo and no CCG stylesheet
- **AND** the browser title ends with "Grand Golf Business Training Club"

#### Scenario: CCG pages have no GG8 link
- **WHEN** a visitor opens any CCG page other than `/` and `/programs`, including `/contact` and `/privacy`, or a signed-in account opens `/account`
- **THEN** the page contains no link to `/gg8` and no "GG8 TC" label

#### Scenario: The Programs tile is the one GG8 link
- **WHEN** a visitor opens `/` or `/programs` on the live site
- **THEN** the page contains exactly one link to `/gg8`, inside the Programs section on the tile labelled "C-Suite Business Coaching & Golf"
- **AND** the page shows no "GG8 TC" label, and its navigation and footer contain no link to `/gg8`

#### Scenario: CCG sign-in carries no GG8 wording
- **WHEN** a visitor opens `/login` or `/register`, with or without a return page
- **THEN** the page shows no GG8 TC name or wording

#### Scenario: CCG pages keep their URLs and look
- **WHEN** a visitor opens any CCG page that existed before this change
- **THEN** it is served at the same URL with the same CCG navigation and footer as before
- **AND** its styling differs from before only by the photographic layer defined in the `ccg-public-site` capability
