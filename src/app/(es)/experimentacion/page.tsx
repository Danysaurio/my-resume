import Experiments from "@/app/_experiments/Experiments";
import { pageMetadata } from "@/app/seo";

export const metadata = pageMetadata("es", "experiments");

export default function Page() {
  return <Experiments lang="es" />;
}
