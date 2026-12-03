## MODIFIED Requirements

### Requirement: Each limited action refuses requests past its limit
The system MUST refuse an action once its count within the window exceeds the maximum below. A refused request MUST change nothing and send no email. A JSON caller MUST get `429` with a `Retry-After` header in seconds. A browser form post MUST come back to its page with a message saying there were too many attempts and roughly how many minutes to wait.

| Action | Counted per | Window | Max | What counts |
|---|---|---|---|---|
| Password sign-in | email address | 15 min | 5 | failed attempts |
| Password sign-in | client address | 15 min | 20 | failed attempts |
| Registration | client address | 60 min | 5 | every submission |
| Password-reset request | client address | 15 min | 5 | every submission |
| Password-reset request | email address | 60 min | 3 | every submission |
| Password-reset code entry | client address | 15 min | 10 | failed attempts |
| Email-change request | account | 60 min | 5 | every submission |
| Google sign-in start | client address | 15 min | 30 | every start |
| Enquiry (CCG `/contact` and C-Suite `/c-suite/contact` together) | client address | 10 min | 5 | every submission |
| C-Suite membership application | account | 10 min | 5 | every submission, including duplicates and invalid ones |
| C-Suite application withdrawal | account | 10 min | 5 | every submission |

The existing per-code rules stay in force on top of these limits: one code per minute, 5 wrong tries per code, and 15-minute expiry.

#### Scenario: Registration flood
- **WHEN** one client address submits a sixth registration within 60 minutes
- **THEN** no account is created
- **AND** a browser sees the registration page with a too-many-attempts message

#### Scenario: Enquiry flood
- **WHEN** one client address posts a sixth enquiry within 10 minutes
- **THEN** the response is `429` with `Retry-After` and nothing is stored

#### Scenario: Reset code guessing across codes
- **WHEN** one client address enters an eleventh wrong reset code within 15 minutes, even across different emails
- **THEN** the attempt is refused without checking the code

#### Scenario: Google start flood
- **WHEN** one client address starts Google sign-in a thirty-first time within 15 minutes
- **THEN** it is not sent to Google and sees a too-many-attempts message

#### Scenario: The window passes
- **WHEN** a limited client waits until the window has passed
- **THEN** the action is accepted again

### Requirement: Sign-in lockout reveals nothing and spares the password check
Password sign-in at `/login` and at `/c-suite/sign-in` MUST share the same counts. Once either count is over its limit, a sign-in attempt MUST be refused without checking the password, even if the password is correct. The refusal MUST look the same whether or not the email belongs to an account. A successful sign-in MUST clear the failure count for that email. Google sign-in and password reset MUST stay available to a locked email.

#### Scenario: Lockout after five failures
- **WHEN** five wrong passwords are tried for one email within 15 minutes and a sixth attempt uses the correct password
- **THEN** the sixth attempt is refused with the too-many-attempts message and no session is created

#### Scenario: Unknown email looks the same
- **WHEN** an email with no account is tried six times within 15 minutes
- **THEN** the sixth response is identical in status and wording to the locked response for a real account

#### Scenario: Shared count across both sign-in forms
- **WHEN** three failures happen at `/login` and three at `/c-suite/sign-in` for the same email within 15 minutes
- **THEN** the next attempt at either form is refused

#### Scenario: Success clears the count
- **WHEN** an account fails four times and then signs in correctly
- **THEN** its next failure starts a fresh count of one

#### Scenario: Locked email can still reset
- **WHEN** an email is locked out of password sign-in
- **THEN** a password-reset request for it is still accepted, subject to the reset limits
