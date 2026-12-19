import { ArrowDownRight } from "lucide-react";
import { projects, numberOf } from "@/data/projects";
import type { Controls } from "@/lib/useExhibition";

export default function Entrance({ go }: Pick<Controls, "go">) {
  return (
    <section className="info entrance">
      <div className="mono">
        <b>Rustam Ali</b> / Portfolio
      </div>
      <h1>
        Digital <br />
        Marketing
      </h1>
      <p>Explore nine concept campaigns</p>
      <div className="skills">
        {projects.map((p, i) => (
          <button key={p.id} onClick={() => go(i, null, true)} aria-label={"Explore " + p.department}>
            <small>{numberOf(i)}</small>
            {p.department}
          </button>
        ))}
      </div>
      <button className="cta" onClick={() => go(0)}>
        Enter gallery <ArrowDownRight size={19} />
      </button>
    </section>
  );
}
