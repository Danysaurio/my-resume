import {
  GuidePage,
  guideParams,
  resolveGuide,
  type GuideProps,
} from "@/app/_guides/GuidePage";
import { guideMetadata } from "@/app/seo";

export const dynamicParams = false;
export function generateStaticParams() {
  return guideParams("es", "post");
}

export async function generateMetadata({ params }: GuideProps) {
  return guideMetadata("es", await resolveGuide("es", "post", params));
}

export default async function Page({ params }: GuideProps) {
  return <GuidePage lang="es" id={await resolveGuide("es", "post", params)} />;
}
