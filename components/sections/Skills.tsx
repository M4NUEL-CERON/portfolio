import type { CSSProperties } from "react";
import type { Copy } from "@/content/copy";
import { SKILLS } from "@/content/site";
import { Lit } from "../ui/Lit";

/** Every technology I work with, grouped, each with its logo (or a plain station ring when it has none). */
export function Skills({ t }: { t: Copy }) {
  return (
    <section id="stack" className="skills">
      <h2>
        <Lit parts={t.skillsTitle} />
      </h2>
      {SKILLS.map(({ group, items }) => (
        <div key={group} className="skill-group">
          <h3>{t.skillGroups[group]}</h3>
          <ul>
            {items.map(([name, icon]) => (
              <li key={name}>
                <span className={icon ? "icon" : "icon ring"} aria-hidden="true"
                  style={icon ? ({ "--src": `url(/icons/${icon}.svg)` } as CSSProperties) : undefined} />
                {name}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
