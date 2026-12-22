import Victoria from "@/app/_experiments/victoria/Victoria";
import { pageMetadata } from "@/app/seo";

export const metadata = pageMetadata("es", "victoria");

export default function Page() {
  return <Victoria lang="es" />;
}
