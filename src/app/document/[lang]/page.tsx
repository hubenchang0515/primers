import { categories, existingContent, title } from "@/utils/document";
import { documentMetadata, noindex, siteUrl } from "@/utils/seo";
import Navigation from "@/components/Navigation";
import { Content } from "@/components/Content";
import MainPage from "@/components/MainPage";
import { TitleBarItem } from "@/components/TitleBar";
import { docState } from "@/utils/git";
import { Paper } from "@mui/material";
import { Metadata } from "next";
import SearchBox from "@/components/SearchBox";
import { notFound } from "next/navigation";

export interface PageParams {
    lang:string;        // 语言： 例如 中文（zh）、英文（en）
}

// 生成元数据
export async function generateMetadata({params}:{params:Promise<PageParams>}): Promise<Metadata> {
    const lang = decodeURIComponent((await params).lang);
    const markdown = await existingContent(lang, "00.index.md");
    if (markdown === undefined) return { robots: noindex };
    return documentMetadata(markdown, lang);
}

// 生成页面
export default async function LanguagePage({params}:{params:Promise<PageParams>}) {
    const lang = decodeURIComponent((await params).lang);
    const markdown = await existingContent(lang, "00.index.md");
    if (markdown === undefined) notFound();
    const state = await docState(lang, "00.index.md");

    const titleItems:TitleBarItem[] = (await categories(lang)).filter(item=>!item.endsWith('.hide')).map((item) => {
        return {
            label: title(item),
            url: `/document/${lang}/${item}`,
        }
    });

    return (
        <MainPage lang={lang} depth={2} titleItems={titleItems}>
            <Paper sx={{padding:'1rem'}}>
                <Content content={markdown} state={state} lang={lang} url={siteUrl('document', lang)}/>
            </Paper>
            <SearchBox lang={lang}/>
            <Navigation lang={lang} items={titleItems}/>
        </MainPage>
    )
}
