import Home from "@/app/Home";
import { pageMetadata } from "@/app/seo";

export const metadata = pageMetadata("es", "cv");

export default function Page() {
  return <Home lang="es" />;
}
