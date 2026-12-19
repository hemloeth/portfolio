"use client";

import { useLayoutEffect, useRef } from "react";
import Image from "next/image";
import { artwork, projects, wrap } from "@/data/projects";
import { createGallery } from "@/lib/camera";

type Props = {
  active: number;
  reduced: boolean;
  select: (i: number) => void;
  open: () => void;
};

export default function Scene({ active, reduced, select, open }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const controller = useRef<ReturnType<typeof createGallery> | null>(null);
  const start = useRef(active);
  useLayoutEffect(() => {
    const scene = createGallery(stage.current!, start.current);
    controller.current = scene;
    return () => scene.dispose();
  }, []);
  useLayoutEffect(() => {
    controller.current?.focus(active, reduced);
  }, [active, reduced]);

  return (
    <div
      className="stage"
      ref={stage}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const rect = e.currentTarget.getBoundingClientRect();
        controller.current?.look(
          (e.clientX / rect.width) * 2 - 1,
          ((e.clientY - rect.top) / rect.height) * 2 - 1,
        );
      }}
      onPointerLeave={() => controller.current?.look(0, 0)}
    >
      <div className="dust" aria-hidden="true" />
      <div className="orbits" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      {projects.map((project, i) => {
        const current = i === active;
        const nearby = [wrap(active - 1), wrap(active + 1)].includes(i);
        const image = artwork(project, !(current || nearby));
        return (
          <button
            key={project.id}
            className="frame"
            data-frame=""
            data-current={current}
            aria-label={
              current
                ? `Open ${project.title} case study`
                : `Select ${project.title}, ${project.department}`
            }
            tabIndex={current ? 0 : -1}
            onClick={() => (current ? open() : select(i))}
          >
            <span className="print">
              <Image
                unoptimized
                fill
                priority={i === 0}
                loading={i === 0 ? undefined : "eager"}
                src={image}
                alt={project.alt}
                draggable={false}
              />
            </span>
            <span
              className="reflection"
              aria-hidden="true"
              style={{ backgroundImage: `url("${image}")` }}
            />
          </button>
        );
      })}
    </div>
  );
}
