// With two root layouts there is no shared one to wrap the 404, so it brings its own <html>.
import { Shell } from "./shell";

export const metadata = { title: "404 — Manuel Cerón" };

export default function GlobalNotFound() {
  return (
    <Shell lang="en">
      <section>
        <h2>Wrong <em>stop</em></h2>
        <p><a href="/">Back to the start of the line</a> · <a href="/es">Volver al inicio</a></p>
      </section>
    </Shell>
  );
}
