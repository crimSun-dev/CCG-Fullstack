import Link from "next/link";
import { C_SUITE_NAMES } from "@/lib/c-suite-brand";

export default function CSuiteNotFound() {
  return (
    <div className="cs-notfound">
      <h1>Page not found</h1>
      <p>
        <Link className="cs-textlink" href="/c-suite">
          Back to {C_SUITE_NAMES.short}
        </Link>
      </p>
    </div>
  );
}
