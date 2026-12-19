import { useEffect, useRef } from "react";
import Image from "next/image";
import { ArrowUpRight, X } from "lucide-react";
import { projects, numberOf, artwork } from "@/data/projects";
import type { Panel } from "@/lib/useExhibition";
import CaseStudy from "./CaseStudy";

type Props = {
  panel: NonNullable<Panel>;
  active: number;
  go: (i: number, panel?: Panel) => void;
};

export default function Panels({ panel, active, go }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = before;
    };
  }, []);
  useEffect(() => {
    ref.current?.scrollTo(0, 0);
    ref.current?.querySelector("button")?.focus({ preventScroll: true });
  }, [panel, active]);

  const close = () => go(active);
  return (
    <dialog
      ref={ref}
      className={"panel panel-" + panel}
      aria-labelledby="panel-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="panel-top">
        <button className="close" onClick={close} aria-label="Close">
          <X size={21} />
        </button>
      </div>
      {panel === "case" && (
        <CaseStudy key={active} active={active} next={() => go(active + 1, "case")} />
      )}
      {panel === "index" && (
        <div className="directory">
          <div className="mono eyebrow">Rustam Ali / Portfolio</div>
          <h2 id="panel-title">Project index</h2>
          <button className="index-about" onClick={() => go(active, "about")}>
            About
          </button>
          <div className="listing">
            {projects.map((p, i) => (
              <button key={p.id} onClick={() => go(i)} aria-current={active === i ? "true" : undefined}>
                <span className="mono">{numberOf(i)}</span>
                <Image src={artwork(p, true)} unoptimized width={33} height={41} alt="" />
                <strong>{p.department}</strong>
                <span>{p.title}</span>
                <ArrowUpRight size={18} />
              </button>
            ))}
          </div>
        </div>
      )}
      {panel === "about" && (
        <section className="bio">
          <div className="mono eyebrow">About the exhibition</div>
          <h2 id="panel-title">Rustam Ali</h2>
          <p>
            I put together this digital marketing portfolio to explore what happens between a first
            impression and a decision.
          </p>
          <p>
            Start with a film poster, compare two running shoe ads or follow a fragrance from discovery
            to a sample request. Each study shows the thinking behind the work.
          </p>
          <p className="disclosure">
            All nine projects are independent concepts with AI-generated artwork. The brands, campaigns
            and scenarios are fictional.
          </p>
          <button className="cta" onClick={() => go(active, "index")}>
            Browse projects <ArrowUpRight size={19} />
          </button>
        </section>
      )}
    </dialog>
  );
}
