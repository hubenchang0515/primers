import { categories, chapters, docs, languages } from '@/utils/document';
import { docHistory } from '@/utils/git';
import { indexableDocument, siteUrl } from '@/utils/seo';
import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const sites: MetadataRoute.Sitemap = [{ url: siteUrl() }];

    for (const lang of await languages()) {
        const language = await docHistory(lang, '00.index.md');
        sites.push({ url: siteUrl('document', lang), lastModified: language?.updatedTime });

        for (const category of await categories(lang)) {
            if (!indexableDocument(lang, category)) continue;

            const index = await docHistory(lang, category, '00.index.md');
            sites.push({ url: siteUrl('document', lang, category), lastModified: index?.updatedTime });

            for (const chapter of await chapters(lang, category)) {
                for (const doc of await docs(lang, category, chapter)) {
                    const lesson = await docHistory(lang, category, chapter, doc);
                    sites.push({ url: siteUrl('document', lang, category, chapter, doc), lastModified: lesson?.updatedTime });
                }
            }
        }
    }

    return sites;
}
