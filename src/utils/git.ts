import 'server-only';
import path from "path";
import { DOCUMENT_CONFIG, OWNER_CONFIG } from "@/config";
import { execFile } from "child_process";

export interface DocState {
    createdTime: Date;
    updatedTime: Date;
    author: string;
    email: string;
}

// 获取 Git 记录的文档状态（创建与更新时间）
export async function docHistory(lang:string, category:string, chapter?:string, doc?:string): Promise<DocState | undefined> {
    const dir = path.join(process.cwd(), DOCUMENT_CONFIG.root);
    const file = path.join(process.cwd(), DOCUMENT_CONFIG.root, 'document', lang, category, chapter??"", doc??"");

    return new Promise((resolve) => {
        execFile('git', ['-C', dir, 'log', '--format=%aI%x00%an%x00%ae', '--', file], (err, stdout) => {
            if (err) {
                console.error(err);
                resolve(undefined);
                return;
            }

            const lines = stdout.trimEnd().split('\n');
            if (!lines[0]) {
                resolve(undefined);
                return;
            }

            const [updated, author, email] = lines[0].split('\0');
            const [created] = lines[lines.length - 1].split('\0');
            resolve({ createdTime: new Date(created), updatedTime: new Date(updated), author, email });
        });
    });
}

export async function docState(lang:string, category:string, chapter?:string, doc?:string): Promise<DocState> {
    return (await docHistory(lang, category, chapter, doc)) ?? {
        createdTime: new Date(),
        updatedTime: new Date(),
        author: OWNER_CONFIG.name,
        email: OWNER_CONFIG.email,
    };
}
