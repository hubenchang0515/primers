import 'server-only';
import { SITE_CONFIG } from '@/config';
import type { Metadata } from 'next';
import { toString } from 'mdast-util-to-string';
import remarkCjkFriendly from 'remark-cjk-friendly';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import { content } from './document';
import { name, wrapLang } from './language';
import { title } from './text';
import { translatedPaths } from './seoTranslations';

export function siteUrl(...segments: string[]) {
    const pathname = segments.map(encodeURIComponent).join('/');
    return new URL(`${SITE_CONFIG.basePath}/${pathname}`, SITE_CONFIG.origin).href;
}

export const siteMetadata: Metadata = {
    metadataBase: new URL(siteUrl()),
    title: SITE_CONFIG.title,
    description: SITE_CONFIG.description,
    icons: { icon: siteUrl('favicon.svg') },
};

export const noindex = { index: false, follow: true };

export function indexableDocument(lang: string, category?: string) {
    return category !== 'EX.Site.hide' && !(lang === 'zh' && category === 'EX.资讯.hide');
}

const parser = unified().use(remarkParse).use(remarkGfm).use(remarkCjkFriendly);

// These source headings omit the command variant or name a different topic.
const headingOverrides = new Map([
    ['zh/03.HTML/90.实践案例/AI.扫雷.md', '扫雷'],
    ['zh/06.C/EX.标准库.hide/EX.isalnum.md', 'C 语言标准库函数 isalnum'],
    ['zh/06.C/EX.标准库.hide/EX.tss_set.md', 'C 语言标准库函数 tss_set'],
    ['zh/10.Bash/90.帮助手册/EX.kill（procps）.md', 'Bash 的 kill 命令（procps）'],
    ['zh/10.Bash/90.帮助手册/EX.time(GNU).md', 'Bash 的 time 命令（GNU）'],
]);

function summarizeMarkdown(markdown: string) {
    const nodes = parser.parse(markdown).children;
    const options = { includeImageAlt: false, includeHtml: false };
    const heading = nodes.find(node => node.type === 'heading' && node.depth === 1);
    const paragraphs = nodes.filter(node => node.type === 'paragraph');
    const description = paragraphs
        .map(node => toString(node, options).replace(/\s+/g, ' ').trim())
        .find(paragraph => paragraph && !paragraph.startsWith('!'));

    return {
        heading: heading && toString(heading, options).replace(/\s+/g, ' ').trim(),
        description: description && ([...description].length > 155
            ? `${[...description].slice(0, 154).join('').trimEnd()}…`
            : description),
    };
}

async function routeExists([lang, category, chapter, doc]: readonly string[]) {
    try {
        await content(lang, category ?? '00.index.md', category && !chapter ? '00.index.md' : chapter, doc);
        return true;
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') return false;
        throw error;
    }
}

export async function languageAlternates(path: readonly string[] = []) {
    const pair = translatedPaths(path);
    if (!pair || !(await Promise.all(pair.map(routeExists))).every(Boolean)) return undefined;

    const [en, zh] = pair;
    return {
        en: siteUrl('document', ...en),
        'zh-CN': siteUrl('document', ...zh),
        ...(!en[1] && { 'x-default': siteUrl() }),
    };
}

interface PageMetadata {
    title: string;
    description: string;
    url: string;
    lang: string;
    languages?: Awaited<ReturnType<typeof languageAlternates>>;
    article?: boolean;
}

export function pageMetadata({ title, description, url, lang, languages, article }: PageMetadata): Metadata {
    return {
        title,
        description,
        alternates: { canonical: url, languages },
        openGraph: {
            type: article ? 'article' : 'website',
            title,
            description,
            url,
            siteName: SITE_CONFIG.title,
            locale: lang === 'en' ? 'en_US' : wrapLang(lang).replace('-', '_'),
            images: [{
                url: siteUrl('og-cover.jpg'),
                alt: SITE_CONFIG.title,
                width: 1200,
                height: 630,
                type: 'image/jpeg',
            }],
        },
        twitter: {
            card: 'summary',
            title,
            description,
            images: [{ url: siteUrl('pwa', 'icon-512x512.png'), alt: SITE_CONFIG.title }],
        },
    };
}

export async function documentMetadata(markdown: string, lang: string, category?: string, chapter?: string, doc?: string) {
    const path = [lang, category, chapter, doc].filter((segment): segment is string => segment !== undefined);
    const scope = category && title(category);
    const brand = lang === 'zh' ? SITE_CONFIG.title : SITE_CONFIG.brand;
    const summary = summarizeMarkdown(markdown);
    const heading = category
        ? headingOverrides.get(path.join('/')) || summary.heading || title(doc ?? category)
        : lang === 'zh' ? '中文编程教程与参考手册' : 'Programming Tutorials and Reference Guides in English';
    const topic = scope && !heading.toLowerCase().includes(scope.toLowerCase());
    const chapterTitle = category === '99.通识基础' && chapter && title(chapter);
    const pageTitle = [heading, chapterTitle, topic && scope, brand].filter(Boolean).join(' | ');
    const description = summary.description || (lang === 'zh'
        ? `在 Primers 阅读${heading}，查找相关教程和参考资料。`
        : `Read ${heading} and find related tutorials and reference material on Primers.`);
    const url = siteUrl('document', ...path);

    if (!indexableDocument(lang, category)) {
        return { title: pageTitle, description, robots: noindex };
    }

    return pageMetadata({
        title: pageTitle,
        description,
        url,
        lang,
        languages: await languageAlternates(path),
        article: Boolean(doc),
    });
}

export function documentBreadcrumbs(lang: string, category: string, chapter?: string, doc?: string) {
    const items = [
        { name: lang === 'zh' ? '首页' : 'Home', item: siteUrl() },
        { name: name(lang), item: siteUrl('document', lang) },
        { name: title(category), item: siteUrl('document', lang, category) },
    ];
    if (chapter && doc) {
        items.push({ name: title(doc), item: siteUrl('document', lang, category, chapter, doc) });
    }

    return {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: items.map((item, index) => ({ '@type': 'ListItem', position: index + 1, ...item })),
    };
}
