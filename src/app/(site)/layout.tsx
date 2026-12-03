import DocumentShell from "@/components/DocumentShell";
import { siteMetadata } from "@/utils/seo";

export const metadata = siteMetadata;

export default function SiteLayout({ children }: { children: React.ReactNode }) {
    return <DocumentShell lang="en">{children}</DocumentShell>;
}
