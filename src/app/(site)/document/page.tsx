import HomeLanding, { landingDescription, landingTitle } from "@/components/HomeLanding";
import { pageMetadata, siteUrl } from "@/utils/seo";

export const metadata = pageMetadata({
    title: landingTitle,
    description: landingDescription,
    url: siteUrl(),
    lang: 'en',
});

export default HomeLanding;
