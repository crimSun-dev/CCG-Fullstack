## ADDED Requirements

### Requirement: The site builds and serves when the GG8 TC database is unavailable
When `GG8_DATABASE_URL` is set but its database can't be reached, or its migrations fail, the build MUST still complete and print a warning naming the GG8 TC database. The CCG site MUST serve normally. Only the GG8 TC pages and endpoints that read or write GG8 TC data may be affected, and they MUST answer as "not open right now" rather than with a server error.

#### Scenario: GG8 database down at build
- **WHEN** the site is built with a `GG8_DATABASE_URL` whose host can't be reached
- **THEN** the build exits successfully with a warning about the GG8 TC database
- **AND** after start, `/` and `/contact` return 200

#### Scenario: GG8 database down at runtime
- **WHEN** the GG8 TC database becomes unreachable while the server runs
- **THEN** CCG pages keep returning 200
- **AND** `/gg8` and `/gg8/membership` keep returning 200
- **AND** the GG8 application endpoint answers `503`
