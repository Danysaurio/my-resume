import SiteLayout, { sharedMetadata } from "@/app/SiteLayout";

export const metadata = sharedMetadata;

export default function Layout({ children }: { children: React.ReactNode }) {
  return <SiteLayout lang="es">{children}</SiteLayout>;
}
