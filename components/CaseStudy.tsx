import { useState } from "react";
import Image from "next/image";
import { ArrowRight, Play, Square } from "lucide-react";
import { artwork, projects, numberOf, type Project } from "@/data/projects";

function StudyArt({ project }: { project: Project }) {
  const [playing, setPlaying] = useState(false);
  const video = project.id === "video-motion";
  return (
    <div className="study-art">
      <Image src={artwork(project)} alt={project.alt} fill unoptimized priority />
      {video && (
        <>
          {playing && (
            <div
              className="title-film"
              onAnimationEnd={(e) => {
                if (e.currentTarget === e.target) setPlaying(false);
              }}
            >
              <i />
              <strong>PARALLAX</strong>
            </div>
          )}
          <button className="play" onClick={() => setPlaying(!playing)}>
            {playing ? <Square size={16} /> : <Play size={16} />}
            {playing ? "Stop" : "Play title study · 9s"}
          </button>
        </>
      )}
    </div>
  );
}

export default function CaseStudy({ active, next }: { active: number; next: () => void }) {
  const project = projects[active];
  const [sample, setSample] = useState(0);
  return (
    <article className="study">
      <StudyArt project={project} />
      <div className="study-copy">
        <div className="mono eyebrow">
          {numberOf(active)} / {project.department} <span>Concept work</span>
        </div>
        <h2 id="panel-title">{project.title}</h2>
        <p className="subtitle">{project.format}</p>
        <h3>Brief</h3>
        <p>{project.brief}</p>
        <h3>Creative approach</h3>
        <p>{project.approach}</p>
        <h3>Deliverables</h3>
        <ul>
          {project.deliverables.map((label) => (
            <li key={label}>{label}</li>
          ))}
        </ul>
        <div className="samples">
          <h3>{project.sample.label}</h3>
          <div
            className={project.featured ? "switches campaign" : "switches"}
            role="group"
            aria-label={project.sample.label}
          >
            {project.sample.steps.map(([name], i) => (
              <button key={name} aria-pressed={sample === i} onClick={() => setSample(i)}>
                {project.featured && (
                  <span
                    className="social-post"
                    aria-hidden="true"
                    style={{ backgroundImage: `url("${artwork(project)}")` }}
                  >
                    <strong>{["She saw the match.", "Whose story?", ""][i]}</strong>
                  </span>
                )}
                {name}
              </button>
            ))}
          </div>
          <p aria-live="polite">{project.sample.steps[sample][1]}</p>
        </div>
        <button className="forward" onClick={next}>
          Next case study <ArrowRight size={18} />
        </button>
      </div>
    </article>
  );
}
