import type { Copy } from "@/content/copy";
import { Lit } from "../ui/Lit";

export function Timetable({ t }: { t: Copy }) {
  return (
    <section id="timetable" className="timetable">
      <h2>
        <Lit parts={t.timetableTitle} />
      </h2>
      {t.jobs.map((job) => (
        <div key={job.org} className="row">
          <time className="tnum">{job.when}</time>
          <div>
            <h3>
              {job.title} <span>· {job.org}</span>
            </h3>
            <p className="where">{job.area}</p>
            <ul>
              {job.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      ))}
      <div className="row">
        <time className="tnum">{t.school.when}</time>
        <div>
          <h3>
            {t.school.title} <span>· {t.school.org}</span>
          </h3>
          <p className="where">Popayán, Colombia</p>
        </div>
      </div>
    </section>
  );
}
