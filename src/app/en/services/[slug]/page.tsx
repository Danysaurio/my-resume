import {
  GuidePage,
  guideParams,
  resolveGuide,
  type GuideProps,
} from "@/app/_guides/GuidePage";
import { guideMetadata } from "@/app/seo";

export const dynamicParams = false;
export function generateStaticParams() {
  return guideParams("en", "service");
}

export async function generateMetadata({ params }: GuideProps) {
  return guideMetadata("en", await resolveGuide("en", "service", params));
}

export default async function Page({ params }: GuideProps) {
  return (
    <GuidePage lang="en" id={await resolveGuide("en", "service", params)} />
  );
}
