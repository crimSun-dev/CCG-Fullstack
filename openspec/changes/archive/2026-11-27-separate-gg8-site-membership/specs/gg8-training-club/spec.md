## REMOVED Requirements

### Requirement: GG8 pages require a signed-in CCG account
**Reason**: GG8 TC becomes a public section separate from the CCG site. Its overview and membership listing are open to everyone, so the price can be seen before signing in.
**Migration**: Only the membership application needs a signed-in CCG account (gg8-membership, "Applying needs a signed-in CCG account").

### Requirement: Sign-in returns the visitor to the GG8 page they asked for
**Reason**: `/gg8` and `/gg8/contact` no longer need sign-in, so they are no longer return pages.
**Migration**: The only return page is `/gg8/membership/apply` (gg8-membership, and public-account "Who may hold an account").

### Requirement: GG8 names appear in their assigned places
**Reason**: The club is now named Grand Golf Business Training Club, and the CCG nav and account links are removed.
**Migration**: See gg8-site, "GG8 TC names appear in their assigned places".

### Requirement: GG8 content comes only from the programme deck
**Reason**: The section now also carries the membership plan and its price.
**Migration**: See gg8-site, "GG8 TC content comes from the programme deck and the owner's membership terms".

### Requirement: GG8 pages stay private to search and to the static site
**Reason**: The overview and listing are now public.
**Migration**: See gg8-site, "GG8 TC stays out of the static site and private pages stay out of search". The static-site exclusion is kept.
