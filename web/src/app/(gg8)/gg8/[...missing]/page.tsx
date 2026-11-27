import { notFound } from "next/navigation";

// Any /gg8/... address that is not a GG8 page lands here, so it gets the GG8 section's bare 404
// ((gg8)/gg8/not-found.tsx) and never the CCG one.
export default function Gg8Missing() {
  notFound();
}
