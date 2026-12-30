import { GuidePage } from "@/app/_guides/GuidePage";
import { guideMetadata } from "@/app/seo";

export const metadata = guideMetadata("en", "blog");

export default function Page() {
  return <GuidePage lang="en" id="blog" />;
}
