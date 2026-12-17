import Home from "@/app/Home";
import { pageMetadata } from "@/app/seo";

export const metadata = pageMetadata("en");

export default function Page() {
  return <Home lang="en" />;
}
