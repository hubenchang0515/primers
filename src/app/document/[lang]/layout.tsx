import DocumentShell from "@/components/DocumentShell";
import { languages } from "@/utils/document";
import { wrapLang } from "@/utils/language";
import { siteMetadata } from "@/utils/seo";

export const metadata = siteMetadata;
export const dynamicParams = false;

export async function generateStaticParams() {
    return (await languages()).map(lang => ({ lang }));
}

export default async function LanguageLayout({ children, params }: LayoutProps<"/document/[lang]">) {
    const { lang } = await params;
    return <DocumentShell lang={wrapLang(lang)}>{children}</DocumentShell>;
}
