import { Content } from "@/components/Content";
import JsonLd from "@/components/JsonLd";
import MainPage from "@/components/MainPage";
import Pagination from "@/components/Pagination";
import { documentBreadcrumbs, documentMetadata, indexableDocument, noindex, siteUrl } from "@/utils/seo";
import { categories, chapters, docs, existingContent, title, prevDoc, nextDoc } from "@/utils/document";
import { docState } from "@/utils/git";
import { Paper } from "@mui/material";
import { Metadata } from "next";
import { notFound } from "next/navigation";

export interface PageParams {
    lang:string;        // 语言： 例如 中文（zh）、英文（en）
    category:string;    // 分类： 例如 Python 等
    chapter:string;     // 章节： 例如 基础语法、容器类型等
    doc:string;         // 文档： xxx.md
}

// 生成静态页面路径
export async function generateStaticParams({ params }: { params: Pick<PageParams, 'lang'> }) {
    const lang = decodeURIComponent(params.lang);
    const paths: Omit<PageParams, 'lang'>[] = [];
    for (const category of await categories(lang)) {
        for (const chapter of await chapters(lang, category)) {
            for (const doc of await docs(lang, category, chapter)) {
                paths.push({ category, chapter, doc });
            }
        }
    }
    return paths;
}

// 生成元数据
export async function generateMetadata({params}:{params:Promise<PageParams>}): Promise<Metadata> {
    const path = await params;
    const lang = decodeURIComponent(path.lang);
    const category = decodeURIComponent(path.category);
    const chapter = decodeURIComponent(path.chapter);
    const doc = decodeURIComponent(path.doc);
    const markdown = await existingContent(lang, category, chapter, doc);
    if (markdown === undefined) return { robots: noindex };
    return documentMetadata(markdown, lang, category, chapter, doc);
}

// 生成页面
export default async function DocPage({params}:{params:Promise<PageParams>}) {
    const path = await params;
    const lang = decodeURIComponent(path.lang);
    const category = decodeURIComponent(path.category);
    const chapter = decodeURIComponent(path.chapter);
    const doc = decodeURIComponent(path.doc);
    const markdown = await existingContent(lang, category, chapter, doc);
    if (markdown === undefined) notFound();
    const state = await docState(lang, category, chapter, doc);
    const prev = await prevDoc(lang, category, chapter, doc);
    const next = await nextDoc(lang, category, chapter, doc);

    const titleItems = (await categories(lang)).filter(item=>!item.endsWith('.hide')).map((item) => {
        return {
            name: item,
            label: title(item),
            url: `/document/${path.lang}/${item}`,
        }
    })
    const currentTitle = titleItems.findIndex(item=>item.name === category);

    const sideGroups = await Promise.all(((await chapters(lang, category)).filter(item=>!item.endsWith('.hide')).map(async (chapter) => {
        return {
            name: chapter,
            label: title(chapter),
            items: (await docs(lang, category, chapter)).filter(item=>!item.endsWith('.hide')).map((doc) => {
                return {
                    name: doc,
                    label: title(doc),
                    url: `/document/${path.lang}/${path.category}/${chapter}/${doc}`,
                };
            }),
        };
    })));
    const selectedSideGroup = sideGroups.findIndex(group=>group.name === chapter);
    const selectedDoc = selectedSideGroup >= 0 && selectedSideGroup < sideGroups.length ? sideGroups[selectedSideGroup].items?.findIndex(item=>item.name === doc) : undefined;

    return (
        <MainPage lang={lang} depth={3} titleItems={titleItems} currentTitle={currentTitle} sideGroups={sideGroups} selectedSideGroup={selectedSideGroup} selectedDoc={selectedDoc}>
            {indexableDocument(lang, category) && <JsonLd json={documentBreadcrumbs(lang, category, chapter, doc)}/>}
            <Pagination lang={lang} prev={prev} next={next} sx={{display:{xs:'none', md:'block'}}}/>
            <Paper sx={{padding:'1rem'}}>
                <Content content={markdown} state={state} lang={lang} url={siteUrl('document', lang, category, chapter, doc)}/>
            </Paper>
            <Pagination lang={lang} prev={prev} next={next}/>
        </MainPage>
    )
}
