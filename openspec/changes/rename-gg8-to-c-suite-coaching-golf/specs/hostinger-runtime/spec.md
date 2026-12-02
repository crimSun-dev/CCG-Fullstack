## REMOVED Requirements

### Requirement: The site builds and serves when the GG8 TC database is unavailable
**Reason**: The section and its database variable are renamed to C-Suite; the behaviour is unchanged.
**Migration**: "The site builds and serves when the C-Suite database is unavailable" below.

## ADDED Requirements

### Requirement: The site builds and serves when the C-Suite database is unavailable
When `C_SUITE_DATABASE_URL` is set but its database can't be reached, or its migrations fail, the build MUST still complete and print a warning naming the C-Suite database. The CCG site MUST serve normally. Only the C-Suite pages and endpoints that read or write C-Suite data may be affected, and they MUST answer as "not open right now" rather than with a server error.

#### Scenario: C-Suite database down at build
- **WHEN** the site is built with a `C_SUITE_DATABASE_URL` whose host can't be reached
- **THEN** the build exits successfully with a warning about the C-Suite database
- **AND** after start, `/` and `/contact` return 200

#### Scenario: C-Suite database down at runtime
- **WHEN** the C-Suite database becomes unreachable while the server runs
- **THEN** CCG pages keep returning 200
- **AND** `/c-suite` and `/c-suite/membership` keep returning 200
- **AND** the C-Suite application endpoint answers `503`

#### Scenario: Old variable name only
- **WHEN** the site is built or started with `GG8_DATABASE_URL` set and `C_SUITE_DATABASE_URL` unset
- **THEN** the C-Suite database is treated as not set up, with a warning that names the new variable
