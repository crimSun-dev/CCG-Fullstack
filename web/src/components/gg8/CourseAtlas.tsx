"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { AREAS, ATLAS_COPY, MAP_SIZE, PUBLIC_COURSES, project, type Area, type Course } from "@/content/gg8-courses";
import { CoursePlate } from "./CoursePlate";

// The Jakarta course atlas: a list beside a map, after the Dynasty 8 listing grammar but drawn in
// the club's own hand. The map is an original illustration built from Kevin Lynch's elements:
// the coast is the edge, five toll roads are the paths, the five areas are the districts, the two
// airports are nodes and Monas is the landmark. The draw-in reads the act's --p in CSS; this file
// owns selection, area framing and zoom. Without JavaScript it renders the list and every pin.

type LonLat = [number, number];
const P = ([lon, lat]: LonLat) => project(lat, lon);
const line = (pts: LonLat[]) => pts.map((pt, i) => `${i ? "L" : "M"}${P(pt).x} ${P(pt).y}`).join(" ");

const COAST: LonLat[] = [
  [106.55, -6.05], [106.62, -6.062], [106.68, -6.082], [106.72, -6.096], [106.76, -6.106],
  [106.8, -6.118], [106.84, -6.124], [106.87, -6.106], [106.9, -6.1], [106.96, -6.094],
  [107.0, -6.076], [107.05, -6.055], [107.1, -6.05],
];
const ROADS: { name: string; pts: LonLat[] }[] = [
  { name: "Jagorawi", pts: [[106.875, -6.245], [106.885, -6.31], [106.89, -6.37], [106.882, -6.47], [106.84, -6.56], [106.82, -6.6], [106.85, -6.665]] },
  { name: "Jakarta-Cikampek", pts: [[106.875, -6.245], [106.94, -6.25], [106.99, -6.25], [107.07, -6.27], [107.15, -6.29], [107.25, -6.33]] },
  { name: "Jakarta-Tangerang", pts: [[106.79, -6.175], [106.76, -6.19], [106.7, -6.2], [106.62, -6.215], [106.55, -6.222]] },
  { name: "Sedyatmo", pts: [[106.79, -6.125], [106.74, -6.115], [106.7, -6.112], [106.66, -6.122]] },
  { name: "JORR", pts: [[106.722, -6.118], [106.73, -6.19], [106.76, -6.255], [106.79, -6.29], [106.84, -6.3], [106.885, -6.3], [106.94, -6.27], [106.955, -6.2], [106.95, -6.14], [106.94, -6.1]] },
];
const CILIWUNG: LonLat[] = [[106.81, -6.62], [106.83, -6.5], [106.84, -6.4], [106.845, -6.3], [106.86, -6.24], [106.84, -6.19], [106.82, -6.15], [106.81, -6.12]];
const DISTRICTS: { label: string; at: LonLat }[] = [
  { label: "JAKARTA", at: [106.83, -6.215] },
  { label: "TANGERANG", at: [106.6, -6.17] },
  { label: "DEPOK", at: [106.79, -6.39] },
  { label: "BOGOR", at: [106.76, -6.57] },
  { label: "BEKASI", at: [107.04, -6.22] },
];
const AIRPORTS: LonLat[] = [[106.655, -6.126], [106.893, -6.266]];
const MONAS: LonLat = [106.8272, -6.1754];
const LAND = `${line(COAST)} L${MAP_SIZE.w} 0 L${MAP_SIZE.w} ${MAP_SIZE.h} L0 ${MAP_SIZE.h} Z`;

const DROP_AT: Record<Area, number> = { JAKARTA: 0.4, TANGERANG: 0.5, DEPOK_BOGOR: 0.58, BEKASI: 0.66 };
const ZOOMS = [1, 1.6, 2.4];

type Box = { x: number; y: number; w: number; h: number };
const FULL: Box = { x: 0, y: 0, w: MAP_SIZE.w, h: MAP_SIZE.h };

function frameFor(courses: Course[]): Box {
  const pts = courses.map((c) => project(c.lat, c.lon));
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  const pad = 140;
  const x = Math.min(...xs) - pad;
  const y = Math.min(...ys) - pad;
  const w = Math.max(...xs) - Math.min(...xs) + pad * 2;
  const h = Math.max(...ys) - Math.min(...ys) + pad * 2;
  const size = Math.max(w, h * (MAP_SIZE.w / MAP_SIZE.h), 360);
  const hh = size * (MAP_SIZE.h / MAP_SIZE.w);
  return { x: x + w / 2 - size / 2, y: y + h / 2 - hh / 2, w: size, h: hh };
}

function zoomed(box: Box, factor: number): Box {
  const w = box.w / factor;
  const h = box.h / factor;
  return { x: box.x + (box.w - w) / 2, y: box.y + (box.h - h) / 2, w, h };
}

export function CourseAtlas() {
  const [area, setArea] = useState<Area | "ALL">("ALL");
  const [zoom, setZoom] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [hot, setHot] = useState<string | null>(null);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const [side, setSide] = useState<"left" | "right">("left");
  const opener = useRef<HTMLElement | null>(null);
  const cardRef = useRef<HTMLElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);

  const shown = useMemo(() => (area === "ALL" ? PUBLIC_COURSES : PUBLIC_COURSES.filter((c) => c.area === area)), [area]);
  const box = useMemo(() => zoomed(area === "ALL" ? FULL : frameFor(shown), ZOOMS[zoom]), [area, shown, zoom]);
  const scale = MAP_SIZE.w / box.w;
  const course = PUBLIC_COURSES.find((c) => c.slug === selected) ?? null;

  const open = useCallback((slug: string, from: HTMLElement | null) => {
    opener.current = from;
    const pin = mapRef.current?.querySelector<SVGGElement>(`[data-pin="${slug}"]`);
    const card = mapRef.current?.getBoundingClientRect();
    if (pin && card) {
      // Dock the card on the half of the map away from the pin, so the pin stays in view,
      // and grow its image out of the pin's position relative to the card.
      const pr = pin.getBoundingClientRect();
      const px = pr.left + pr.width / 2;
      const cardW = Math.min(400, card.width - 48);
      const dock: "left" | "right" = px - card.left < card.width / 2 ? "right" : "left";
      const cardLeft = dock === "left" ? card.left + 24 : card.right - 76 - cardW;
      const x = ((px - cardLeft) / cardW) * 100;
      const y = ((pr.top + pr.height / 2 - card.top - 24) / ((cardW * 3) / 4)) * 100;
      setSide(dock);
      setOrigin({ x: Math.max(-60, Math.min(160, x)), y: Math.max(-40, Math.min(160, y)) });
    }
    setSelected(slug);
  }, []);

  const close = useCallback(() => {
    setSelected(null);
    opener.current?.focus();
  }, []);

  useEffect(() => {
    if (!selected) return;
    cardRef.current?.focus();
    const onKey = (e: globalThis.KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, close]);

  const tabs: { id: Area | "ALL"; label: string }[] = [{ id: "ALL", label: ATLAS_COPY.all }, ...AREAS];
  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const i = tabs.findIndex((t) => t.id === area);
    const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
    setArea(next.id);
    setZoom(0);
    tabsRef.current?.querySelector<HTMLButtonElement>(`[data-tab="${next.id}"]`)?.focus();
    e.preventDefault();
  };

  return (
    <>
      <div className="gg8-atlas__side">
        <h2 id="gg8-courses">{ATLAS_COPY.heading}</h2>
        <p className="gg8-atlas__lead">{ATLAS_COPY.lead}</p>
        <p className="gg8-atlas__note">{ATLAS_COPY.disclaimer}</p>
        <div className="gg8-atlas__tabs" role="tablist" aria-label="Areas" ref={tabsRef} onKeyDown={onTabKey}>
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              data-tab={t.id}
              aria-selected={area === t.id}
              aria-controls="gg8-atlas-list"
              tabIndex={area === t.id ? 0 : -1}
              onClick={() => {
                setArea(t.id);
                setZoom(0);
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
        <ul className="gg8-atlas__list" id="gg8-atlas-list" role="tabpanel" aria-labelledby="gg8-courses">
          {shown.map((c) => (
            <li key={c.slug}>
              <button
                type="button"
                className="gg8-atlas__item"
                aria-pressed={selected === c.slug}
                data-hot={hot === c.slug}
                onMouseEnter={() => setHot(c.slug)}
                onMouseLeave={() => setHot(null)}
                onFocus={() => setHot(c.slug)}
                onBlur={() => setHot(null)}
                onClick={(e) => open(c.slug, e.currentTarget)}
              >
                <b>{c.name}</b>
                <span>{c.district}</span>
                {c.holes ? (
                  <i>
                    {c.holes} {ATLAS_COPY.holes}
                  </i>
                ) : null}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="gg8-atlas__map" ref={mapRef}>
        <svg
          className="gg8-map-svg"
          viewBox={`${box.x.toFixed(1)} ${box.y.toFixed(1)} ${box.w.toFixed(1)} ${box.h.toFixed(1)}`}
          preserveAspectRatio="xMidYMid meet"
          role="group"
          aria-label={ATLAS_COPY.mapLabel}
        >
          <defs>
            <pattern id="gg8-sea" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M0 12 H24" stroke="#e2a843" strokeOpacity="0.12" strokeWidth="1" />
            </pattern>
            <radialGradient id="gg8-halo">
              <stop offset="0" stopColor="#e2a843" stopOpacity="0.55" />
              <stop offset="1" stopColor="#e2a843" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect x={-2000} y={-2000} width={5000} height={5000} fill="#021912" />
          <rect x={-2000} y={-2000} width={5000} height={5000} fill="url(#gg8-sea)" />
          <path className="gg8-map__land" d={LAND} fill="#104a37" stroke="#e2a843" strokeOpacity="0.25" strokeWidth={1 / scale} />
          <path className="gg8-map__coast" d={line(COAST)} pathLength={1} fill="none" stroke="#e2a843" strokeWidth={2 / scale} />
          <path className="gg8-map__river" d={line(CILIWUNG)} pathLength={1} fill="none" stroke="#72d4a0" strokeOpacity="0.55" strokeWidth={1.5 / scale} />
          {ROADS.map((r) => (
            <path key={r.name} className="gg8-map__road" d={line(r.pts)} pathLength={1} fill="none" stroke="#f8f4e8" strokeOpacity="0.62" strokeWidth={2.4 / scale} strokeLinejoin="round" />
          ))}
          {DISTRICTS.map((d) => {
            const p = P(d.at);
            return (
              <text key={d.label} className="gg8-map__label" x={p.x} y={p.y} fontSize={13 / scale} letterSpacing={3 / scale} fill="#c4c2c4" textAnchor="middle" fontFamily="var(--gg8-text)">
                {d.label}
              </text>
            );
          })}
          <text className="gg8-map__label" x={P([106.78, -6.075]).x} y={P([106.78, -6.075]).y} fontSize={12 / scale} letterSpacing={4 / scale} fill="#72d4a0" fillOpacity="0.7" textAnchor="middle" fontFamily="var(--gg8-text)">
            JAVA SEA
          </text>
          {AIRPORTS.map((a, i) => {
            const p = P(a);
            return (
              <g key={i} className="gg8-map__node" transform={`translate(${p.x} ${p.y}) scale(${1 / scale})`}>
                <path d="M0 -7 L2 -1 L8 2 L8 4 L2 2 L1 7 L3 9 L3 10 L0 9 L-3 10 L-3 9 L-1 7 L-2 2 L-8 4 L-8 2 L-2 -1 Z" fill="#c4c2c4" fillOpacity="0.8" />
              </g>
            );
          })}
          <g className="gg8-map__mark" transform={`translate(${P(MONAS).x} ${P(MONAS).y}) scale(${1 / scale})`}>
            <path d="M-2 -26 L2 -26 L3 -6 L8 -6 L8 0 L-8 0 L-8 -6 L-3 -6 Z" fill="#e2a843" />
            <path d="M0 -34 C 3 -31 3 -28 0 -26 C -3 -28 -3 -31 0 -34Z" fill="#f0cd84" />
            <text x="12" y="-8" fontSize="12" fill="#f0cd84" fontFamily="var(--gg8-text)" letterSpacing="2">
              {ATLAS_COPY.landmark.toUpperCase()}
            </text>
          </g>

          {PUBLIC_COURSES.map((c) => {
            const p = project(c.lat, c.lon);
            const order = PUBLIC_COURSES.filter((x) => x.area === c.area).indexOf(c);
            const dim = area !== "ALL" && c.area !== area;
            return (
              <g key={c.slug} transform={`translate(${p.x} ${p.y})`}>
                <g transform={`scale(${1.55 / Math.sqrt(scale)})`}>
                  <g
                    className="gg8-pin"
                    data-pin={c.slug}
                    data-dim={dim}
                    data-hot={hot === c.slug}
                    role="button"
                    tabIndex={dim ? -1 : 0}
                    aria-pressed={selected === c.slug}
                    aria-label={`${c.name}, ${c.district}`}
                    style={{ ["--at" as string]: DROP_AT[c.area] + order * 0.014 }}
                    onMouseEnter={() => setHot(c.slug)}
                    onMouseLeave={() => setHot(null)}
                    onClick={(e) => open(c.slug, e.currentTarget as unknown as HTMLElement)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        open(c.slug, e.currentTarget as unknown as HTMLElement);
                      }
                    }}
                  >
                    <circle className="gg8-pin__halo" r="22" fill="url(#gg8-halo)" />
                    <circle r="14" fill="transparent" />
                    <g className="gg8-pin__head">
                      <line x1="0" y1="0" x2="0" y2="-26" stroke="#f8f4e8" strokeWidth="1.6" />
                      <path d="M0 -26 L14 -21 L0 -16 Z" fill="#e2a843" />
                      <path d="M-4 0 L4 0 L1 6 L-1 6 Z" fill="#72d4a0" />
                      <circle className="gg8-pin__ring" r="5" cy="0" fill="none" stroke="#e2a843" strokeWidth="1.2" />
                    </g>
                  </g>
                </g>
              </g>
            );
          })}
        </svg>

        <div className="gg8-atlas__zoom">
          <button type="button" aria-label="Zoom in" disabled={zoom === ZOOMS.length - 1} onClick={() => setZoom((z) => Math.min(ZOOMS.length - 1, z + 1))}>
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </button>
          <button type="button" aria-label="Zoom out" disabled={zoom === 0} onClick={() => setZoom((z) => Math.max(0, z - 1))}>
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M1 7h12" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </button>
        </div>
        <p className="gg8-atlas__osm">Positions © OpenStreetMap contributors</p>

        {course ? (
          <article
            className="gg8-card"
            data-side={side}
            ref={cardRef}
            tabIndex={-1}
            aria-labelledby="gg8-card-title"
            style={{ ["--ox" as string]: `${origin.x}%`, ["--oy" as string]: `${origin.y}%` }}
          >
            <div className="gg8-card__media" key={course.slug}>
              {course.photo ? (
                <img
                  src={`${course.photo.src}-1200.webp`}
                  srcSet={`${course.photo.src}-600.webp 600w, ${course.photo.src}-1200.webp 1200w`}
                  sizes="400px"
                  alt={course.photo.alt}
                />
              ) : (
                <CoursePlate course={course} />
              )}
            </div>
            <div className="gg8-card__body">
              <h3 id="gg8-card-title">{course.name}</h3>
              <p className="gg8-card__district">{course.district}</p>
              {course.holes || course.designer || course.opened ? (
                <dl className="gg8-card__stats">
                  {course.holes ? (
                    <div>
                      <dt>{ATLAS_COPY.holes}</dt>
                      <dd>{course.holes}</dd>
                    </div>
                  ) : null}
                  {course.designer ? (
                    <div>
                      <dt>{ATLAS_COPY.designer}</dt>
                      <dd>{course.designer}</dd>
                    </div>
                  ) : null}
                  {course.opened ? (
                    <div>
                      <dt>{ATLAS_COPY.opened}</dt>
                      <dd>{course.opened}</dd>
                    </div>
                  ) : null}
                </dl>
              ) : null}
              <p>{course.fact}</p>
              <p className="gg8-card__credit">
                {course.photo ? (
                  <>
                    {ATLAS_COPY.photoBy} {course.photo.credit},{" "}
                    <a href={course.photo.sourceUrl} target="_blank" rel="noopener noreferrer">
                      {course.photo.license}
                    </a>
                  </>
                ) : (
                  ATLAS_COPY.plate
                )}
              </p>
              <div className="gg8-card__foot">
                {course.site ? (
                  <a className="gg8-textlink" href={course.site} target="_blank" rel="noopener noreferrer">
                    {ATLAS_COPY.officialSite}
                  </a>
                ) : (
                  <span />
                )}
                <button type="button" className="gg8-card__close" onClick={close}>
                  {ATLAS_COPY.close}
                </button>
              </div>
            </div>
          </article>
        ) : null}
      </div>
    </>
  );
}
