"use client"

import { SearchNode } from "@/utils/search";
import { Alert, Box, Button, Divider, List, ListItem, ListItemButton, ListItemText, Paper, Skeleton, Typography } from "@mui/material"
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "./Link";
import SearchBox from "./SearchBox";
import I18n from "@/utils/i18n";
import { SITE_CONFIG } from "@/config";

const searchEngines = [
    { name: 'Google', icon: 'google', url: 'https://www.google.com/search?q=' },
    { name: 'Bing', icon: 'bing', url: 'https://www.bing.com/search?q=' },
    { name: 'DuckDuckGo', icon: 'duckduckgo', url: 'https://www.duckduckgo.com/search?q=' },
    { name: 'Yandex', icon: 'yandex', url: 'https://www.yandex.com/search?text=' },
];

export interface SearchProps {
    lang?: string,
    root: SearchNode,
}

interface TitlePart {
    text: string;
    highlighted: boolean;
}

interface SearchResult {
    url: string;
    title: TitlePart[];
}

function matchTitle(title: string, words: string[]): TitlePart[] | undefined {
    const compact = title.replace(/\s/g, '');
    const normalized = compact.toLocaleLowerCase();
    if (!words.every(word => normalized.includes(word))) return;

    const matches = new Uint8Array(normalized.length);
    for (const word of words) {
        let index = normalized.indexOf(word);
        while (index !== -1) {
            matches.fill(1, index, index + word.length);
            index = normalized.indexOf(word, index + 1);
        }
    }

    const parts: TitlePart[] = [];
    let compactOffset = 0;
    let normalizedOffset = 0;
    for (const character of title) {
        if (!/\s/.test(character)) compactOffset += character.length;

        // Lowercasing can change the number of code units for a character.
        const end = compact.length === normalized.length
            ? compactOffset
            : compact.slice(0, compactOffset).toLocaleLowerCase().length;
        const highlighted = matches.subarray(normalizedOffset, end).includes(1);
        const previous = parts[parts.length - 1];
        if (previous?.highlighted === highlighted) {
            previous.text += character;
        } else {
            parts.push({ text: character, highlighted });
        }
        normalizedOffset = end;
    }
    return parts;
}

// 搜索
export function search(node:SearchNode, callback:(node:SearchNode)=>void) {
    callback(node);

    if (node.children) {
        for (const child of node.children) {
            search(child, callback)
        }
    }
}

export default function Search(props:SearchProps) {
    const i18n = new I18n(props.lang);
    const searchParams = useSearchParams();
    const text = searchParams.get('text')?.trim();
    const query = encodeURIComponent(`${text ?? ''} site:${SITE_CONFIG.origin}${SITE_CONFIG.basePath}`);
    const [waiting, setWaiting] = useState(true);
    const [results, setResults] = useState<SearchResult[]>([]);

    useEffect(() => {
        setWaiting(true);
        const results: SearchResult[] = [];
        if (text) {
            const words = text.toLocaleLowerCase().split(/\s+/);
            search(props.root, node => {
                if (!node.text) return;

                const title = matchTitle(node.text, words);
                if (title) results.push({ url: node.url, title });
            });
        }
        setResults(results);
        setWaiting(false);
    }, [props.root, text]);

    return (
        <Box sx={{flex:1, display:'flex', flexDirection:'column', gap:1}}>
            <SearchBox lang={props.lang} defaultValue={text??""}/>
            {
                <Paper sx={{flex:1, display:'flex', flexDirection:'column'}}>
                    <Typography sx={{display:'flex', flexWrap:'wrap'}}>
                        {searchEngines.map(engine => (
                            <Button
                                key={engine.name}
                                sx={{flex:1, textTransform:'none', fontWeight:'bold'}}
                                LinkComponent={Link}
                                disabled={!text}
                                href={`${engine.url}${query}`}
                                aria-label={engine.name}
                            >
                                <img src={`${SITE_CONFIG.basePath}/icons/${engine.icon}.png`} alt="" width={24} height={24}/>
                                <Box component="span" sx={{ml:0.5, display:{xs:'none', sm:'inline'}}}>
                                    {engine.name}
                                </Box>
                            </Button>
                        ))}
                    </Typography>
                    <Divider/>
                    <Alert severity="info">{i18n.t("search.try")}</Alert>
                    <Box sx={{flex:1}}>
                        {
                            waiting ? <Skeleton variant="rectangular" height='100%' /> :
                            results.length === 0 ? !text ? <></> : <Alert severity="warning">{i18n.t("search.empty")}</Alert> :
                            <Box>
                                <List sx={{margin:0, padding:0}}>
                                    {
                                        results.map((item, index) => {
                                            return (
                                                <ListItem disablePadding key={index}>
                                                    <ListItemButton LinkComponent={Link} href={item.url}>
                                                        <ListItemText
                                                            sx={{
                                                                overflowWrap: 'anywhere',
                                                                '& mark': {bgcolor:'transparent', color:'secondary.main', fontWeight:'bold'},
                                                            }}
                                                            primary={item.title.map((part, index) =>
                                                                part.highlighted ? <mark key={index}>{part.text}</mark> : part.text
                                                            )}
                                                            secondary={item.url}
                                                        />
                                                    </ListItemButton>
                                                </ListItem>
                                            )
                                        })
                                    }
                                </List>
                            </Box>
                        }
                    </Box>
                </Paper>
            }
        </Box>
    )
}
