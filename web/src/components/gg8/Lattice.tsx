// A carved gebyok screen, drawn as gold-leaf line on forest: a rotated square, a ring and a
// four-petal knot per cell, with small rosettes at the joins. Line only, never filled shapes.

export function Lattice({ id }: { id: string }) {
  const pid = `gg8-lattice-${id}`;
  return (
    <svg aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMin slice">
      <defs>
        <pattern id={pid} width="60" height="60" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="#e2a843" strokeWidth="1" opacity="0.55">
            <circle cx="30" cy="30" r="13" />
            <path d="M30 4 L56 30 L30 56 L4 30 Z" />
            <path d="M30 17 C 36 24 36 36 30 43 C 24 36 24 24 30 17Z" />
            <path d="M17 30 C 24 24 36 24 43 30 C 36 36 24 36 17 30Z" />
            <circle cx="0" cy="0" r="5" />
            <circle cx="60" cy="0" r="5" />
            <circle cx="0" cy="60" r="5" />
            <circle cx="60" cy="60" r="5" />
          </g>
        </pattern>
      </defs>
      <rect x="0" y="0" width="100%" height="100%" fill={`url(#${pid})`} />
    </svg>
  );
}
