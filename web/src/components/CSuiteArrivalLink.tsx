"use client";

import type { AnchorHTMLAttributes } from "react";
import { markArrival, marksArrival } from "@/lib/c-suite-arrival";

/**
 * The C-Suite logo button's anchor, unchanged in markup, which leaves the one-shot arrival mark on a
 * plain press so /c-suite opens through its passage (lib/c-suite-arrival.ts). The link always proceeds;
 * without JavaScript it is a plain link.
 */
export function CSuiteArrivalLink({ children, onClick, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      {...props}
      onClick={(e) => {
        onClick?.(e);
        if (marksArrival(e)) markArrival();
      }}
    >
      {children}
    </a>
  );
}
