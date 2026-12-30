import { GuidePage } from "@/app/_guides/GuidePage";
import { guideMetadata } from "@/app/seo";

export const metadata = guideMetadata("es", "blog");

export default function Page() {
  return <GuidePage lang="es" id="blog" />;
}
