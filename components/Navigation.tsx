import {
  Share2,
  Megaphone,
  Search,
  PenTool,
  Clapperboard,
  Box,
  PanelsTopLeft,
  Mail,
  ChartNoAxesColumn,
  LayoutGrid,
  Waves,
  CirclePause,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import { useEffect, useRef } from "react";
import { projects } from "@/data/projects";

const icons = [
  Share2,
  Megaphone,
  Search,
  PenTool,
  Clapperboard,
  Box,
  PanelsTopLeft,
  Mail,
  ChartNoAxesColumn,
];

export function Header({
  reduced,
  toggle,
  about,
  index,
  home,
}: {
  reduced: boolean;
  toggle: () => void;
  about: () => void;
  index: () => void;
  home: () => void;
}) {
  return (
    <header>
      <button className="signature" onClick={home} aria-label="Rustam Ali, return to featured project">
        <svg width="53" height="32" viewBox="3 16 59 32" fill="currentColor" aria-hidden="true">
          <path d="M4 47 15 17h14c10 0 14 10 3 17l3 4 14-21h6l5 30h-9l-2-17-10 17h-8L20 32h4c6 0 8-8 2-8h-5l-8 23Z" />
          <path fill="var(--accent)" d="m41 47 7-11 1 11Z" />
        </svg>
        <span>Rustam Ali</span>
      </button>
      <div className="tools">
        <button
          className="motion"
          onClick={toggle}
          aria-pressed={reduced}
          aria-label="Reduced motion"
          title={reduced ? "Enable motion" : "Reduce motion"}
        >
          {reduced ? <CirclePause size={19} /> : <Waves size={19} />}
          <span>Motion {reduced ? "off" : "on"}</span>
        </button>
        <button className="about" onClick={about} aria-haspopup="dialog">
          About
        </button>
        <button className="index" onClick={index} aria-haspopup="dialog">
          <LayoutGrid size={16} />
          Index
        </button>
      </div>
    </header>
  );
}

export function Departments({
  active,
  select,
  reduced,
}: {
  active: number;
  select: (i: number) => void;
  reduced: boolean;
}) {
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = nav.current!;
    const item = el.children[active] as HTMLElement;
    if (el.scrollWidth > el.clientWidth)
      el.scrollTo({
        left: item.offsetLeft - (el.clientWidth - item.offsetWidth) / 2,
        behavior: reduced ? "instant" : "smooth",
      });
  }, [active, reduced]);

  return (
    <nav ref={nav} aria-label="Departments">
      {projects.map((project, i) => {
        const Icon = icons[i];
        return (
          <button
            key={project.id}
            onClick={() => select(i)}
            aria-current={active === i ? "page" : undefined}
          >
            <Icon aria-hidden="true" strokeWidth={1.65} />
            <span>{project.department}</span>
          </button>
        );
      })}
    </nav>
  );
}

export function StepButton({ next, move }: { next?: boolean; move: () => void }) {
  const Icon = next ? ArrowRight : ArrowLeft;
  return (
    <button
      className={"step " + (next ? "next" : "prev")}
      aria-label={next ? "Next project" : "Previous project"}
      onClick={move}
    >
      <Icon strokeWidth={1.55} size={24} />
    </button>
  );
}
