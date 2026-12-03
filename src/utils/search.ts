import path from "path";
import { categories, chapters, content, docs, languages, title } from "./document"
import { anchorHash } from "./crypto";

export interface SearchNode {
    url: string,
    text?: string,
    title?: string,
    children?: SearchNode[]
}

// 提取 markdown 标题
function extractMarkdownHeadings(content: string) {
    const headingRegex = /^(#{1,6})\s+(.+)$/gm;
    const headings: {title:string; level:number}[] = [];
    
    let match;
    while ((match = headingRegex.exec(content)) !== null) {
        const title = match[2].trim();
        headings.push({
            title: title,
            level: match[1].length,
        });
    }
    
    return headings;
}

// 解析并生成 doc 节点
async function parseDoc(lang:string, category:string, chapter:string, doc:string, includeHeadings:boolean) {
    const node:SearchNode = {
        title: title(doc),
        url: path.join('/document', lang, category, chapter, doc),
    }

    if (!includeHeadings) return node;

    const headings = extractMarkdownHeadings(await content(lang, category, chapter, doc));
    node.text = '';
    node.children = [];
    for (const heading of headings) {
        if (heading.level === 1) {
            node.children.push({
                text: heading.title,
                url: node.url,
            })
        } else {
            node.children.push({
                text: heading.title,
                url: node.url + "#" + await anchorHash(heading.title),
            })
        }
    }

    return node;
}

// 解析并生成 chapter 节点
async function parseChapter(lang:string, category:string, chapter:string, includeHeadings:boolean) {
    const childrens = await docs(lang, category, chapter);
    const node:SearchNode = {
        text: '',
        title: title(chapter??''),
        url: path.join('/document', lang, category, chapter??""),
        children: [],
    }

    for (const child of childrens) {
        node.children?.push(await parseDoc(lang, category, chapter, child, includeHeadings));
    }

    return node;
}

// 解析并生成 category 节点
async function parseCategory(lang:string, category:string, includeHeadings:boolean) {
    const childrens = await chapters(lang, category);
    const node:SearchNode = {
        text: '',
        title: title(category??''),
        url: path.join('/document', lang, category),
        children: [],
    }

    for (const child of childrens) {
        node.children?.push(await parseChapter(lang, category, child, includeHeadings));
    }

    return node;
}

// 解析并生成 language 节点
async function parseLanguage(lang:string, includeHeadings:boolean) {
    const childrens = await categories(lang);
    const node:SearchNode = {
        text: '',
        title: title(lang??''),
        url: path.join('/document', lang),
        children: [],
    }

    for (const child of childrens) {
        node.children?.push(await parseCategory(lang, child, includeHeadings));
    }

    return node;
}

// 生成根节点
export async function searchTree(lang?:string, { includeHeadings = true } = {}) {
    if (lang) {
        return parseLanguage(lang, includeHeadings);
    }

    const childrens = await languages();
    const node:SearchNode = {
        text: '',
        url: path.join('/document'),
        children: [],
    }

    for (const child of childrens) {
        node.children?.push(await parseLanguage(child, includeHeadings));
    }

    return node;
}
