import Image from "next/image";
import {
  ArrowRight,
  ArrowLeft,
  Box,
  Image as Still,
  LayoutGrid,
  Waves,
  CirclePause,
} from "lucide-react";
import { projects, artwork } from "@/data/projects";
import type { Controls } from "@/lib/useExhibition";

export function Masthead({ go, reduced, toggle, mode, switchMode, active, full }: Controls) {
  return (
    <div className="mast">
      <button className="signature" aria-label="Return to entrance" onClick={() => go(0)}>
        <svg width="53" height="32" viewBox="3 16 59 32" fill="currentColor" aria-hidden="true">
          <path d="M4 47 15 17h14c10 0 14 10 3 17l3 4 14-21h6l5 30h-9l-2-17-10 17h-8L20 32h4c6 0 8-8 2-8h-5l-8 23Z" />
          <path fill="var(--accent)" d="m41 47 7-11 1 11Z" />
        </svg>
        <span>Rustam Ali</span>
      </button>
      <div className="walk-tools">
        <button aria-label="Reduced motion" aria-pressed={reduced} onClick={toggle}>
          {reduced ? <CirclePause size={18} /> : <Waves size={19} />}
          <span>Motion {reduced ? "off" : "on"}</span>
        </button>
        {mode === "unsupported" ? (
          <span className="mono">Still view</span>
        ) : (
          <button className="mode" onClick={switchMode}>
            {full ? <Still size={16} /> : <Box size={16} />}
            {full ? "Still view" : "Enter 3D"}
          </button>
        )}
        <button className="bio-link" onClick={() => go(active, "about")}>
          About
        </button>
        <button className="browse" onClick={() => go(active, "index")}>
          <LayoutGrid size={16} />
          Index
        </button>
      </div>
    </div>
  );
}
export function Departments({ go, active }: Controls) {
  return (
    <div className="stops" role="navigation" aria-label="Departments">
      <button className="skip" onClick={() => go(active - 1)} aria-label="Previous exhibit">
        <ArrowLeft />
      </button>
      <div className="strip">
        {projects.map((p, i) => (
          <button
            key={p.slug}
            title={p.department}
            aria-label={p.department}
            aria-current={i === active ? "page" : undefined}
            onClick={() => go(i, null, true)}
          >
            <Image unoptimized width={38} height={48} src={artwork(p, true)} alt="" />
          </button>
        ))}
        <div className="route">
          <i />
        </div>
      </div>
      <button className="skip" onClick={() => go(active + 1)} aria-label="Next exhibit">
        <ArrowRight />
      </button>
    </div>
  );
}
