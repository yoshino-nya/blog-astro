import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { readFile } from 'node:fs/promises';

export const prerender = true;

const formatDate = (date: Date) =>
    date.toISOString().slice(0, 10);

export const GET: APIRoute = async () => {
    const [posts, notes, daily] = await Promise.all([
        getCollection('blog'),
        getCollection('notes'),
        getCollection('daily'),
    ]);

    posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
    notes.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
    daily.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());

    const postLines = posts.map((post) =>
        `- [${post.data.title}](/blog/${post.id}.md)`,
    );
    const noteLines = notes.map((note) =>
        `- [${note.data.title}](/notes/${note.id}.md)`,
    );
    const dailyLines = daily.map((entry) =>
        `- [${formatDate(entry.data.date)}](/daily/${entry.id}.md)`,
    );

    const text = [
        '# yoshino-nya',
        '',
        'This site contains personal posts, notes, and daily entries. Raw Markdown links are provided for direct reading and AI use.',
        '',
        '## Posts',
        ...postLines,
        '',
        '## Notes',
        ...noteLines,
        '',
        '## Daily',
        ...dailyLines,
        '',
        '## Full text',
        '- [llms-full.txt](/llms-full.txt)',
        '',
    ].join('\n');

    return new Response(text, {
        headers: {
            'Content-Type': 'text/plain; charset=utf-8',
        },
    });
};
