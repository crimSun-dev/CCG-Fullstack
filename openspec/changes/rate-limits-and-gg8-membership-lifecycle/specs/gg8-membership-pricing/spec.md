## Purpose

Keeps GG8 TC membership prices as an append-only list of plans, so the listed price can change in future while every stored application and membership keeps the price that applied to it.

## ADDED Requirements

### Requirement: Stored applications and memberships keep the price that was shown
Every application and every membership MUST reference a plan, and MUST store that plan's price as it stood when the application was made. The stored price MUST always match its plan. The price on the public listing MUST be the price of a plan that exists.

#### Scenario: Application records its plan and price
- **WHEN** an account applies while the listing shows Rp 5.000.000 per month
- **THEN** the application references plan `gg8-monthly` and stores IDR 5,000,000

#### Scenario: Mismatched price impossible
- **WHEN** an application or membership would be stored with a price that differs from its plan's price
- **THEN** the database rejects it

#### Scenario: Listing matches a plan
- **WHEN** the listing's plan code and price are checked against the stored plans
- **THEN** a plan with that code and price exists

### Requirement: A new price is added, never edited in place
A plan's code, name and price MUST NOT change once stored, and a plan MUST NOT be deleted. A new price MUST be introduced as a new plan, leaving existing applications and memberships on their original plan and price.

#### Scenario: Editing a plan refused
- **WHEN** anything tries to change the price of plan `gg8-monthly` or delete it
- **THEN** the database refuses

#### Scenario: Price change keeps history
- **WHEN** a new plan with a different monthly price is added and the listing switches to it
- **THEN** applications and memberships made under `gg8-monthly` still show IDR 5,000,000
