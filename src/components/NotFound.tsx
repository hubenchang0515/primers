"use client";

import I18n from "@/utils/i18n";
import { SITE_CONFIG } from "@/config";
import { Alert, List, ListItem, ListItemButton, ListItemText, Paper, Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import MainPage from "./MainPage";
import type { SearchNode } from "@/utils/search";
import Link from "./Link";
import { like, title } from "@/utils/text";
import { useEffect, useSyncExternalStore, type ReactNode } from "react";

interface SimilarNode {
    url: string,
    rank: number,
    text?: string,
    title?: string,
}

function findSimilar(root:SearchNode, lang:string, category:string, chapter: string, doc:string) {
    const similar:SimilarNode[] = [];
    for (const langNode of root.children??[]) {
        const rank1 = like(langNode.title, title(lang)) ? 1 : 0;

        if (like(langNode.title, title(lang)) && !category) {
            similar.push({...langNode, rank: rank1 + 1});
            break;
        }

        for (const categoryNode of langNode.children??[]) {
            const rank2 = rank1 + (like(categoryNode.title, title(category)) ? 2 : 0);

            if (like(categoryNode.title, title(category)) && !chapter) {
                similar.push({...categoryNode, rank: rank2 + 2});
                break;
            }

            for (const chapterNode of categoryNode.children??[]) {
                const rank3 = rank2 + (like(chapterNode.title, title(chapter)) ? 3 : 0);

                for (const docNode of chapterNode.children??[]) {
                    if (!like(docNode.title, title(doc))) {
                        continue;
                    }

                    similar.push({...docNode, text: `${categoryNode.title} -> ${chapterNode.title} -> ${docNode.title}`, rank: rank3 + 4});
                }
            }
        }
    }

    similar.sort((x, y) => y.rank - x.rank);
    return similar;
}


export interface NotFoundProps {
    root: SearchNode;
    fallback: ReactNode;
}

interface NotFoundContentProps {
    similar: SimilarNode[];
    lang?: string;
    path: string;
}

function NotFoundContent({ similar, lang, path }: NotFoundContentProps) {
    const i18n = new I18n(lang);
    const exactMatch = similar[0]?.rank === 10 ? similar[0].url : undefined;
    const router = useRouter();

    useEffect(() => {
        if (exactMatch) router.replace(exactMatch);
    }, [exactMatch, router]);
    
    return (
        <MainPage lang={lang} depth={1} disableDiscussion>
            <Paper sx={{flex:1}}>
                <Typography variant="h1" align="center" sx={{fontSize:'clamp(1.25rem, 6vw, 2.5rem)', fontWeight:'bolder', marginBlock:'1rem'}}>
                    {
                        exactMatch ?
                        <>Waiting...</> :
                        <>404 Not Found</>
                    }
                </Typography>
                <Alert severity="warning">
                    <span style={{wordBreak:'break-all'}}>{i18n.t('notfound.alert')}</span>
                    <span style={{color:'red', textDecoration:'underline', wordBreak:'break-all'}}>{path}</span>
                </Alert>
                <Alert severity="info">{i18n.t('notfound.similar')}</Alert>
                <List sx={{margin:0, padding:0}}>
                    {
                        similar.map((item, index) => {
                            return (
                                <ListItem disablePadding key={index}>
                                    <ListItemButton LinkComponent={Link} href={item.url}>
                                            <ListItemText primary={item.text} secondary={item.url}/>
                                    </ListItemButton>
                                </ListItem>
                            )
                        })
                    }
                </List>
            </Paper>
        </MainPage>
    )
}

// The same exported 404.html can be served at any missing URL.
const subscribe = () => () => {};
const getBrowserPath = () => window.location.pathname;
const getStaticPath = () => null;

function decodeSegment(segment: string) {
    try {
        return decodeURIComponent(segment);
    } catch {
        return segment;
    }
}

export default function NotFound({ root, fallback }: NotFoundProps) {
    const pathname = useSyncExternalStore(subscribe, getBrowserPath, getStaticPath);
    if (pathname === null) return fallback;

    const segments = pathname.slice(SITE_CONFIG.basePath.length).split('/').slice(1).map(decodeSegment);
    const [section, lang = '', category = '', chapter = '', doc = ''] = segments;
    if (section !== 'document') return fallback;

    const similar = findSimilar(root, lang, category, chapter, doc);
    if (similar.length === 0) return fallback;

    const displayLang = root.children?.find(node => like(node.title, lang))?.title;
    return <NotFoundContent similar={similar} lang={displayLang} path={`/${segments.join('/')}`}/>;
}
