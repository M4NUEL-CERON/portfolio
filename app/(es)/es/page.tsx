import { HomePage } from "@/components/HomePage";
import { pageMetadata } from "../../shell";

export const metadata = pageMetadata("es");

export default function Page() {
  return <HomePage lang="es" />;
}
