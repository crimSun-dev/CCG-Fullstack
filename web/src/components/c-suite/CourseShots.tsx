"use client";

import { useEffect } from "react";
import { playCourseShots } from "@/lib/course-shots";

/** Plays the golf shot that opens each Korean course photograph below the first screen. Renders nothing. */
export function CourseShots() {
  useEffect(() => playCourseShots(), []);
  return null;
}
