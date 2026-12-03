import type { CSuiteInterest } from "@/lib/publish-gate";

// The members-only enquiry form's choices (/c-suite/contact). The values are the lead table's
// C-Suite interest codes (publish-gate.ts, C_SUITE_INTEREST_CODES); only the labels live here.
export const C_SUITE_INTERESTS: readonly { value: CSuiteInterest; label: string }[] = [
  { value: "c-suite-event", label: "Attend the event" },
  { value: "c-suite-partnership", label: "Partnership / sponsorship" },
  { value: "c-suite-general", label: "General enquiry" },
];
