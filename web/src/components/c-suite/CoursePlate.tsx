import type { Course } from "@/content/c-suite-courses";

// The illustrated plate shown for a course that has no licensed photograph yet. One template,
// varied only by a seed from the slug and the hole count, and labelled as an illustration on the
// card. It shows a hole drawn in gold line: tee, fairway, a bunker, the green and its flag.

function seed(slug: string) {
  let h = 2166136261;
  for (const ch of slug) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

export function CoursePlate({ course }: { course: Course }) {
  const r = seed(course.slug);
  const bend = 60 + r() * 120;
  const lean = r() > 0.5 ? 1 : -1;
  const gx = 200 + lean * (40 + r() * 70);
  const gy = 70 + r() * 30;
  const bx = 200 + lean * -(30 + r() * 40);
  const by = 150 + r() * 50;
  const tees = Math.round((course.holes ?? 18) / 9);
  const fairway = `M200 272 C ${200 - lean * bend} 210, ${gx + lean * 30} 150, ${gx} ${gy + 24}`;

  return (
    <svg className="cs-plate-art" viewBox="0 0 400 300" role="img" aria-label={`Illustration of a golf hole for ${course.name}`}>
      <rect width="400" height="300" fill="#0c3c2c" />
      <g stroke="#e2a843" strokeOpacity="0.18" strokeWidth="1">
        {Array.from({ length: 9 }, (_, i) => (
          <line key={i} x1="0" y1={30 + i * 30} x2="400" y2={30 + i * 30} />
        ))}
      </g>
      <path d={fairway} fill="none" stroke="#72d4a0" strokeOpacity="0.28" strokeWidth="46" strokeLinecap="round" />
      <path d={fairway} fill="none" stroke="#e2a843" strokeWidth="1.5" strokeDasharray="2 6" />
      <ellipse cx={bx} cy={by} rx="16" ry="9" fill="none" stroke="#f8f4e8" strokeOpacity="0.7" />
      <ellipse cx={gx} cy={gy + 24} rx="34" ry="20" fill="#72d4a0" fillOpacity="0.35" stroke="#e2a843" />
      <line x1={gx} y1={gy + 24} x2={gx} y2={gy - 16} stroke="#f8f4e8" strokeWidth="1.5" />
      <path d={`M${gx} ${gy - 16} l18 6 -18 6z`} fill="#e2a843" />
      <g fill="#e2a843">
        {Array.from({ length: tees }, (_, i) => (
          <rect key={i} x={372 - i * 8} y="22" width="4" height="12" />
        ))}
      </g>
    </svg>
  );
}
