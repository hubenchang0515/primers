import { Metadata } from "next";
import { SITE_CONFIG } from "@/config";
import Install from "@/components/Install";
import { noindex } from "@/utils/seo";

// 生成元数据
export async function generateMetadata(): Promise<Metadata> {
    return {
        title: `Install - ${SITE_CONFIG.title}`,
        description: `Install PWA of ${SITE_CONFIG.title}`,
        robots: noindex,
    };
}

// 生成页面
export default async function Page() {
    return <Install/>
}
