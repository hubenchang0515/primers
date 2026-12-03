import JsonLd from "@/components/JsonLd";
import Catalog from "@/components/Catalog";
import { Content } from "@/components/Content";
import MainPage from "@/components/MainPage";
import { SideMenuGroup } from "@/components/SideMenu";
import { TitleBarItem } from "@/components/TitleBar";
import { documentBreadcrumbs, documentMetadata, indexableDocument, noindex, siteUrl } from "@/utils/seo";
import { categories, chapters, docs, existingContent, title } from "@/utils/document";
import { docState } from "@/utils/git";
import { Paper } from "@mui/material";
import { Metadata } from "next";
import { notFound } from "next/navigation";

export interface PageParams {
    lang:string;        // 语言： 例如 中文（zh）、英文（en）
    category:string;    // 分类： 例如 Python 等
}

// 生成静态页面路径
export async function generateStaticParams({ params }: { params: Pick<PageParams, 'lang'> }) {
    return (await categories(decodeURIComponent(params.lang))).map(category => ({
        category,
    }));
}

// 生成元数据
export async function generateMetadata({params}:{params:Promise<PageParams>}): Promise<Metadata> {
    const path = await params;
    const lang = decodeURIComponent(path.lang);
    const category = decodeURIComponent(path.category);
    const markdown = await existingContent(lang, category, "00.index.md");
    if (markdown === undefined) return { robots: noindex };
    return documentMetadata(markdown, lang, category);
}

// 生成页面
export default async function CategoryPage({params}:{params:Promise<PageParams>}) {
    const path = await params;
    const lang = decodeURIComponent(path.lang);
    const category = decodeURIComponent(path.category);
    const markdown = await existingContent(lang, category, "00.index.md");
    if (markdown === undefined) notFound();
    const state = await docState(lang, category, "00.index.md");

    const titleItems:TitleBarItem[] = (await categories(lang)).filter(item=>!item.endsWith('.hide')).map((item) => {
        return {
            label: title(item),
            url: `/document/${path.lang}/${item}`,
        }
    })
    const currentTitle = titleItems.findIndex(item=>item.label === title(category));

    const sideGroups:SideMenuGroup[] = await Promise.all(((await chapters(lang, category)).filter(item=>!item.endsWith('.hide')).map(async (chapter) => {
        return {
            label: title(chapter),
            items: (await docs(lang, category, chapter)).filter(item=>!item.endsWith('.hide')).map((doc) => {
                return {
                    label: title(doc),
                    url: `/document/${path.lang}/${path.category}/${chapter}/${doc}`,
                };
            }),
        };
    })));

    return (
        <MainPage lang={lang} depth={2} titleItems={titleItems} currentTitle={currentTitle} sideGroups={sideGroups}>
            {indexableDocument(lang, category) && <JsonLd json={documentBreadcrumbs(lang, category)}/>}
            <Paper sx={{padding:'1rem'}}>
                <Content content={markdown} state={state} lang={lang} url={siteUrl('document', lang, category)}/>
            </Paper>
            <Catalog groups={sideGroups} lang={lang}/>
        </MainPage>
    )
}
