## REMOVED Requirements

### Requirement: Who may hold an account
**Reason**: Its one allowed sign-in return page moves from `/gg8/membership/apply` to `/c-suite/membership/apply`, and its scenario titles carried the former name.
**Migration**: "Who may hold an account, and where sign-in may return" below, which keeps every rule and scenario of the former requirement.

## ADDED Requirements

### Requirement: Who may hold an account, and where sign-in may return
The system MUST allow public MEMBER accounts with passwords alongside ADMIN, EDITOR, and STAFF accounts. After sign-in, an account MUST land on its role home unless an allowed return page, `/c-suite/membership/apply` or `/c-suite/contact`, was requested, in which case it MUST land on that page. Any other return page value MUST be ignored, including the former `/gg8/membership/apply`.

#### Scenario: Member and staff both sign in
- **WHEN** a MEMBER account and an ADMIN account sign in with their respective credentials and no return page
- **THEN** the MEMBER account lands on the account page
- **AND** the ADMIN account lands on the admin management portal
- **AND** Google sign-in remains available for accounts linked to Google

#### Scenario: Sign-in with an allowed C-Suite return page
- **WHEN** a MEMBER account or an ADMIN account signs in, by password or Google, with return page `/c-suite/membership/apply` or `/c-suite/contact`
- **THEN** either account lands on that page

#### Scenario: Former return pages are ignored
- **WHEN** an account signs in with return page `/c-suite`, `/gg8`, `/gg8/contact` or `/gg8/membership/apply`
- **THEN** it lands on its role home as if no return page was given

#### Scenario: Sign-in with a disallowed return page
- **WHEN** an account signs in with a return page that is not an allowed page, such as `//evil.example`, `https://evil.example/c-suite/membership/apply`, `/c-suite/membership/apply?x=1` or `/admin`
- **THEN** it lands on its role home as if no return page was given
- **AND** the redirect never points off the public site host
