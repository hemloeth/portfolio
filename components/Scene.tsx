import Image from "next/image";
import { projects } from "@/data/projects";
import type { Controls } from "@/lib/useExhibition";

export default function Scene({ canvas, active, ready, full }: Controls) {
  const project = projects[active];
  return (
    <div className="room">
      {(!ready || !full) && (
        <Image
          unoptimized
          src={`/rooms/${project.slug}.webp`}
          alt={project.alt}
          fill
          loading="eager"
          draggable={false}
        />
      )}
      <canvas
        aria-label="Walk through nine digital marketing exhibits"
        ref={canvas}
        className={ready && full ? "rendered" : ""}
      />
    </div>
  );
}
