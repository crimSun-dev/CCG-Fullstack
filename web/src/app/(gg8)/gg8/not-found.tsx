import Link from "next/link";
import { GG8_NAMES } from "@/lib/gg8-brand";

export default function Gg8NotFound() {
  return (
    <div className="gg8-notfound">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/gg8/emblem.webp" alt="" width={391} height={264} />
      <h1>Page not found</h1>
      <p>
        <Link className="gg8-textlink" href="/gg8">
          Back to {GG8_NAMES.short}
        </Link>
      </p>
    </div>
  );
}
