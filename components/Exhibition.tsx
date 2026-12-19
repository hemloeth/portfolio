"use client";
import { ArrowUpRight, Mouse, Sparkle, MoveHorizontal } from "lucide-react";
import type { CSSProperties } from "react";
import Scene from "./Scene";
import { Departments, Header, StepButton } from "./Navigation";
import Panels from "./Panels";
import { useExhibition } from "@/lib/useExhibition";
import { projects, numberOf } from "@/data/projects";

export default function Exhibition() {
  const { active, panel, go, advance, swipe, reduced, toggle } = useExhibition();
  const project = projects[active];
  const open = () => go(active, "case");
  return (
    <div
      className="exhibition"
      data-reduced={reduced}
      style={{ "--light": project.light } as CSSProperties}
    >
      <Header
        reduced={reduced}
        toggle={toggle}
        about={() => go(active, "about")}
        index={() => go(active, "index")}
        home={() => go(0)}
      />
      <main aria-label="Portfolio exhibition" {...swipe}>
        <div className="kicker mono">
          {project.featured ? (
            <>
              <Sparkle size={14} fill="currentColor" /> Featured project
            </>
          ) : (
            project.department
          )}
        </div>
        <Scene active={active} select={go} reduced={reduced} open={open} />
        <div className="caption">
          <div className="titlebar">
            <StepButton move={() => advance(-1)} />
            <div className="title" aria-live="polite" aria-atomic="true">
              <h1 key={project.id}>{project.title}</h1>
              <p>
                {project.format}
                <span className="separator" /> <span>Concept Work</span>
              </p>
            </div>
            <StepButton next move={() => advance(1)} />
          </div>
          <button className="cta" onClick={open} aria-haspopup="dialog">
            View case study <ArrowUpRight size={19} strokeWidth={1.8} />
          </button>
        </div>
        <div className="hint mono">
          <Mouse size={18} strokeWidth={1.5} />
          <span>Scroll to explore</span>
          <MoveHorizontal size={18} />
          <span>Swipe to explore</span>
        </div>
        <div className="counter mono" aria-label={`Project ${active + 1} of ${projects.length}`}>
          <b>{numberOf(active)}</b>
          <div aria-hidden="true">
            {projects.map((p, i) => (
              <i key={p.id} className={active === i ? "on" : ""} />
            ))}
          </div>
          {numberOf(projects.length - 1)}
        </div>
      </main>
      <Departments active={active} select={go} reduced={reduced} />
      {panel && <Panels panel={panel} active={active} go={go} />}
    </div>
  );
}
