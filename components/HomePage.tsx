import { content, type Lang } from "@/content/copy";
import { Choreography } from "./scenery/Choreography";
import { RideOnScroll } from "./scenery/RideOnScroll";
import { Contact } from "./sections/Contact";
import { Hero } from "./sections/Hero";
import { ProjectLines } from "./sections/ProjectLines";
import { Skills } from "./sections/Skills";
import { Timetable } from "./sections/Timetable";

/** The whole page, one language at a time: / renders English, /es renders Spanish. */
export function HomePage({ lang }: { lang: Lang }) {
  const t = content[lang];
  return (
    <main lang={lang}>
      <RideOnScroll />
      <Choreography />
      <Hero t={t} lang={lang} />
      <ProjectLines t={t} />
      <Skills t={t} />
      <Timetable t={t} />
      <Contact t={t} lang={lang} />
    </main>
  );
}
