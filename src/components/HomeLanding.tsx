import MainPage from "@/components/MainPage";
import Navigation from "@/components/Navigation";
import PrintButton from "@/components/PrintButton";
import ShareButton from "@/components/ShareButton";
import { SITE_CONFIG } from "@/config";
import { languages } from "@/utils/document";
import { name } from "@/utils/language";
import { siteUrl } from "@/utils/seo";
import { Paper, Stack, Typography } from "@mui/material";

export const landingTitle = `Programming Tutorials in English and Chinese | ${SITE_CONFIG.title}`;
export const landingDescription = "Explore programming tutorials and reference guides in English and Simplified Chinese. Choose a language to get started with Primers.";

export default async function HomeLanding() {
    const titleItems = (await languages()).map(lang => ({
        label: name(lang),
        url: `/document/${lang}`,
    }));

    return (
        <MainPage depth={1}>
            <Paper component="main" sx={{ padding: '1rem' }}>
                <Stack direction="row" justifyContent="flex-end">
                    <PrintButton url={siteUrl()}/>
                    <ShareButton url={siteUrl()}/>
                </Stack>
                <article>
                    <Typography variant="h1" sx={{ fontSize: 'clamp(1.25rem, 6vw, 2.5rem)', fontWeight: 'bolder', marginBlock: '1rem' }}>
                        {SITE_CONFIG.title}
                    </Typography>
                    <Typography sx={{ marginBottom: 2 }}>{landingDescription}</Typography>
                    <Typography lang="zh-CN">在 Primers 查阅编程教程与参考手册。选择简体中文或 English 浏览文档。</Typography>
                </article>
            </Paper>
            <Navigation items={titleItems}/>
        </MainPage>
    );
}
