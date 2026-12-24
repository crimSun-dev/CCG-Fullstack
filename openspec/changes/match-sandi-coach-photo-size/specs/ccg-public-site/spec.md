## MODIFIED Requirements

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
