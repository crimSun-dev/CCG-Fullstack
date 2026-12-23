## REMOVED Requirements

### Requirement: The coach page presents CK Song and Erry Sunarli
**Reason**: `/coach` now presents three people.
**Migration**: Replaced by "The coach page presents CK Song, Erry Sunarli and Sandi Benedicta", which keeps every rule for CK Song's and Erry Sunarli's sections and adds Sandi Benedicta's.

## ADDED Requirements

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

### Requirement: Sandi Benedicta's section on the coach page
Sandi Benedicta's role SHALL read "Creation Director" on `/coach`, `/team` and Home's team strip. On a database that is already populated, the new description SHALL fill only an empty one, so that wording edited at `/admin` is never overwritten and a second run changes nothing. The photograph on `/coach` SHALL never be drawn wider than its source, SHALL show the whole face, and SHALL dissolve into the page ground on every side with no visible rectangle of its white wall. It SHALL be a still portrait: it does not open through the mark, take turns or offer Pause.

#### Scenario: The photograph on the dark ground
- **WHEN** a visitor reaches Sandi Benedicta's section at 390, 1024 or 1440 px
- **THEN** the face is fully visible, no straight edge of the white wall shows, and the photograph is no wider than its published file

#### Scenario: Edited wording survives
- **WHEN** the update runs on a database where Sandi Benedicta's description was already edited
- **THEN** the edited wording stays
