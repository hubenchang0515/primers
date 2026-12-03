import HomeLanding, { landingDescription, landingTitle } from "@/components/HomeLanding";
import JsonLd from "@/components/JsonLd";
import { SITE_CONFIG } from "@/config";
import { languageAlternates, pageMetadata, siteUrl } from "@/utils/seo";

export async function generateMetadata() {
    return pageMetadata({
        title: landingTitle,
        description: landingDescription,
        url: siteUrl(),
        lang: 'en',
        languages: await languageAlternates(),
    });
}

export default function Home() {
    return (
        <>
            <JsonLd json={{
                '@context': 'https://schema.org',
                '@type': 'WebSite',
                name: SITE_CONFIG.title,
                alternateName: SITE_CONFIG.brand,
                url: siteUrl(),
            }}/>
            <HomeLanding/>
        </>
    );
}
