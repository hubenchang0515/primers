import DocumentShell from "@/components/DocumentShell";
import NotFound from "@/components/NotFound";
import NotFoundMessage from "@/components/NotFoundMessage";
import { searchTree } from "@/utils/search";
import { siteMetadata } from "@/utils/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
    ...siteMetadata,
    title: "404 Not Found | Primers",
};

export default async function GlobalNotFound() {
    const root = await searchTree(undefined, { includeHeadings: false });
    return (
        <DocumentShell lang="en">
            <NotFound root={root} fallback={<NotFoundMessage/>}/>
        </DocumentShell>
    );
}
