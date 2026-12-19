"use client";
import { ArrowUpRight, Mouse, MoveHorizontal } from "lucide-react";
import type { CSSProperties } from "react";
import { projects, numberOf } from "@/data/projects";
import { useExhibition } from "@/lib/useExhibition";
import { Masthead, Departments } from "./Navigation";
import Entrance from "./Entrance";
import Scene from "./Scene";
import Panels from "./Panels";

export default function Exhibition() {
  const state = useExhibition();
  const { scroll, mode, active, reduced, go, handlers, ready, full, panel } = state;
  const project = projects[Math.max(0, active)];
  const end = projects.length - 1;
  return (
    <main
      aria-label="Portfolio exhibition"
      className="walk"
      ref={scroll}
      data-mode={mode}
      data-reduced={reduced}
      data-room={active}
      style={{ "--accent": active > 0 ? project.light : "#ff7740", "--steps": end + 1 } as CSSProperties}
      {...handlers}
    >
      <div className="viewport">
        <Scene {...state} />
        <div className="shade" />
        <Masthead {...state} />
        {active < 0 ? (
          <Entrance go={go} />
        ) : (
          <section className="info" aria-live="polite">
            <div className="mono">
              <b>{numberOf(active)}</b> / {project.department}
            </div>
            <h1>{project.title}</h1>
            <p>
              {project.format} <i /> Concept Work
            </p>
            <button className="cta" onClick={() => go(active, "case")}>
              View case study <ArrowUpRight size={18} />
            </button>
          </section>
        )}
        <div className="guide mono">
          {ready && full && !reduced ? (
            <>
              <Mouse size={18} />
              {active === end ? "Scroll back" : "Scroll to walk"}
              <span />
              <MoveHorizontal size={19} />
              Drag to look
            </>
          ) : (
            <>Select an exhibit</>
          )}
        </div>

        <Departments {...state} />
      </div>
      {panel && <Panels active={active} go={go} panel={panel} />}
      <div className="distance" aria-hidden="true" />
    </main>
  );
}
