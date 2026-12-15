import { HomePage } from "@/components/HomePage";
import { pageMetadata } from "../shell";

export const metadata = pageMetadata("en");

export default function Page() {
  return <HomePage lang="en" />;
}
