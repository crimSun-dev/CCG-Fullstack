// Who may do what with C-Suite membership data (owner decision, 27 Nov 2026). Staff pages use these
// to show controls; every staff action handler checks them again itself.

// Read applications and memberships.
export function canReadCSuite(role: string): boolean {
  return role === "STAFF" || role === "EDITOR" || role === "ADMIN" || role === "OWNER";
}

// Accept or decline applications, and cancel memberships.
export function canDecideCSuite(role: string): boolean {
  return role === "ADMIN" || role === "OWNER";
}
