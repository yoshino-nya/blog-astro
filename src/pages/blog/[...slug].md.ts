import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { readFile } from 'node:fs/promises';

export const prerender = true;

export const getStaticPaths: GetStaticPaths = async () => {
    const posts = await getCollection('blog');
    return posts.map((post) => ({
        params: { slug: post.id },
        props: { post },
    }));
};

export const GET: APIRoute = async ({ props }) => {
    const post = props.post;
    const source = post.filePath
        ? await readFile(post.filePath, 'utf8')
        : post.body ?? '';

    return new Response(source, {
        headers: {
            'Content-Type': 'text/markdown; charset=utf-8',
            'Content-Disposition': 'inline',
        },
    });
};
