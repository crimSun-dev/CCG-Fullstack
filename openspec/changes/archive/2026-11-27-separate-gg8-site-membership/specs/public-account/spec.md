## MODIFIED Requirements

### Requirement: Who may hold an account
The system MUST allow public MEMBER accounts with passwords alongside ADMIN, EDITOR, and STAFF accounts. After sign-in, an account MUST land on its role home unless the allowed return page `/gg8/membership/apply` was requested, in which case it MUST land on that page. Any other return page value MUST be ignored.

#### Scenario: Member and staff both sign in
- **WHEN** a MEMBER account and an ADMIN account sign in with their respective credentials and no return page
- **THEN** the MEMBER account lands on the account page
- **AND** the ADMIN account lands on the admin management portal
- **AND** Google sign-in remains available for accounts linked to Google

#### Scenario: Sign-in with an allowed GG8 return page
- **WHEN** a MEMBER account or an ADMIN account signs in, by password or Google, with return page `/gg8/membership/apply`
- **THEN** either account lands on `/gg8/membership/apply`

#### Scenario: Former GG8 return pages are ignored
- **WHEN** an account signs in with return page `/gg8` or `/gg8/contact`
- **THEN** it lands on its role home as if no return page was given

#### Scenario: Sign-in with a disallowed return page
- **WHEN** an account signs in with a return page that is not the allowed page, such as `//evil.example`, `https://evil.example/gg8/membership/apply`, `/gg8/membership/apply?x=1` or `/admin`
- **THEN** it lands on its role home as if no return page was given
- **AND** the redirect never points off the public site host
