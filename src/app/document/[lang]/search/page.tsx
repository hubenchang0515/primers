import MainPage from "@/components/MainPage";
import { TitleBarItem } from "@/components/TitleBar";
import { SITE_CONFIG } from "@/config";
import { categories, title } from "@/utils/document";
import { noindex } from "@/utils/seo";
import { Metadata } from "next";
import Search from "@/components/Search";
import { searchTree } from "@/utils/search";
import { Suspense } from "react";

export interface PageParams {
    lang:string;        // 语言： 例如 中文（zh）、英文（en）
}

// 生成元数据
export async function generateMetadata({params}:{params:Promise<PageParams>}): Promise<Metadata> {
    const { lang } = await params;

    return {
        title: `${lang === 'zh' ? '搜索文档' : 'Search Documentation'} | ${SITE_CONFIG.title}`,
        robots: noindex,
    };
}

// 生成页面
export default async function SearchPage({params}:{params:Promise<PageParams>}) {
    const path = (await params);
    const root = await searchTree(path.lang);

    const titleItems:TitleBarItem[] = (await categories(decodeURIComponent(path.lang))).filter(item=>!item.endsWith('.hide')).map((item) => {
        return {
            label: title(item),
            url: `/document/${path.lang}/${item}`,
        }
    });

    return (
        <MainPage lang={path.lang} depth={2} titleItems={titleItems} disableDiscussion>
            <Suspense>
                <Search lang={path.lang} root={root}/>
            </Suspense>
        </MainPage>
    )
}
