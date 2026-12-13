import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { readFile } from 'node:fs/promises';

export const prerender = true;

export const getStaticPaths: GetStaticPaths = async () => {
    const notes = await getCollection('notes');
    return notes.map((note) => ({
        params: { slug: note.id },
        props: { note },
    }));
};

export const GET: APIRoute = async ({ props }) => {
    const note = props.note;
    const source = note.filePath
        ? await readFile(note.filePath, 'utf8')
        : note.body ?? '';

    return new Response(source, {
        headers: {
            'Content-Type': 'text/markdown; charset=utf-8',
            'Content-Disposition': 'inline',
        },
    });
};
