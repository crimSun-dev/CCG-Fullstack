// Where the golf club section lives. No imports on purpose: a CCG page may read this without pulling
// in any of that section's database code (tests/unit/gg8-isolation.test.ts). The one CCG link to it
// is the Programs tile in content/partner-programs.ts, the only module allowed to import this
// (tests/unit/partner-programs.test.ts). A rename changes this constant and that tile's label only.

export const GG8_HOME = "/gg8";
