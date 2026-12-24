import Studio from "@/app/_studio/Studio";
import { pageMetadata } from "@/app/seo";

export const metadata = pageMetadata("en");

export default function Page() {
  return <Studio lang="en" />;
}
