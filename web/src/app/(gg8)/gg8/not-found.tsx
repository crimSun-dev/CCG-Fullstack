import Link from "next/link";
import { GG8_NAMES } from "@/lib/gg8-brand";

export default function Gg8NotFound() {
  return (
    <>
      <h1>Page not found</h1>
      <p>
        <Link href="/gg8">Back to {GG8_NAMES.short}</Link>
      </p>
    </>
  );
}
