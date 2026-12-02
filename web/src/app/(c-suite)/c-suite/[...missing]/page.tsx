import { notFound } from "next/navigation";

// Any /c-suite/... address that is not a C-Suite page lands here, so it gets the C-Suite section's bare 404
// ((c-suite)/c-suite/not-found.tsx) and never the CCG one.
export default function CSuiteMissing() {
  notFound();
}
