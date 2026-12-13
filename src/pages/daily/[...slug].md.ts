import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { readFile } from 'node:fs/promises';

export const prerender = true;

export const getStaticPaths: GetStaticPaths = async () => {
    const entries = await getCollection('daily');
    return entries.map((entry) => ({
        params: { slug: entry.id },
        props: { entry },
    }));
};

export const GET: APIRoute = async ({ props }) => {
    const entry = props.entry;
    const source = entry.filePath
        ? await readFile(entry.filePath, 'utf8')
        : entry.body ?? '';

    return new Response(source, {
        headers: {
            'Content-Type': 'text/markdown; charset=utf-8',
            'Content-Disposition': 'inline',
        },
    });
};
