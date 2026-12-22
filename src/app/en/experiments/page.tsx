import Experiments from "@/app/_experiments/Experiments";
import { pageMetadata } from "@/app/seo";

export const metadata = pageMetadata("en", "experiments");

export default function Page() {
  return <Experiments lang="en" />;
}
