## REMOVED Requirements

### Requirement: ADMIN and OWNER decide applications
**Reason**: The section is renamed to C-Suite and its path moves to `/c-suite`. An accepted application no longer carries a plan or a price.
**Migration**: "ADMIN and OWNER decide applications" in `c-suite-membership`.

### Requirement: The applicant is told the decision
**Reason**: The acceptance email no longer mentions payment.
**Migration**: "The applicant is told the decision" in `c-suite-membership`.

### Requirement: An applicant may withdraw
**Reason**: The section is renamed to C-Suite and its path moves to `/c-suite`.
**Migration**: "An applicant may withdraw" in `c-suite-membership`.

### Requirement: One live membership per account, and reapplying after a closed application
**Reason**: The section is renamed to C-Suite and its path moves to `/c-suite`.
**Migration**: "One live membership per account, and reapplying after a closed application" in `c-suite-membership`.

### Requirement: ADMIN and OWNER record payments by hand
**Reason**: There is no price, so there is nothing to record a payment against.
**Migration**: None. Staff arrange anything beyond sign-up with the applicant outside the site.

### Requirement: Membership state follows its dates
**Reason**: Without payments there is no paid-through date, so no pending-payment or lapsed state.
**Migration**: "A membership is active until it is cancelled" in `c-suite-membership`.

### Requirement: The apply page shows the account's own state
**Reason**: The pending-payment and lapsed views no longer exist.
**Migration**: "The apply page shows the account's own state" in `c-suite-membership`.

### Requirement: Every lifecycle action leaves a permanent audit record
**Reason**: Recording a payment is no longer an action.
**Migration**: "Every lifecycle action leaves a permanent audit record" in `c-suite-membership`.

### Requirement: Contact details are erased after the retention period
**Reason**: The application's plan and price are no longer kept.
**Migration**: "Contact details are erased after the retention period" in `c-suite-membership`.
