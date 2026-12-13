import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { readFile } from 'node:fs/promises';

export const prerender = true;

const formatDate = (date: Date) =>
    date.toISOString().slice(0, 10);

const readSource = async (entry: {
    filePath?: string;
    body?: string;
}) => entry.filePath
    ? readFile(entry.filePath, 'utf8')
    : entry.body ?? '';

export const GET: APIRoute = async () => {
    const [posts, notes, daily] = await Promise.all([
        getCollection('blog'),
        getCollection('notes'),
        getCollection('daily'),
    ]);

    posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
    notes.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
    daily.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());

    const sections: string[] = [
        '# yoshino-nya',
        '',
        'Full Markdown content index.',
    ];

    sections.push('', '## Posts');
    for (const post of posts) {
        sections.push(
            '',
            `# ${post.data.title}`,
            `Date: ${formatDate(post.data.date)}`,
            `Source: /blog/${post.id}.md`,
            '',
            await readSource(post),
        );
    }

    sections.push('', '## Notes');
    for (const note of notes) {
        sections.push(
            '',
            `# ${note.data.title}`,
            `Date: ${formatDate(note.data.date)}`,
            `Source: /notes/${note.id}.md`,
            '',
            await readSource(note),
        );
    }

    sections.push('', '## Daily');
    for (const entry of daily) {
        sections.push(
            '',
            `# Daily ${formatDate(entry.data.date)}`,
            `Source: /daily/${entry.id}.md`,
            '',
            await readSource(entry),
        );
    }

    return new Response(`${sections.join('\n').trimEnd()}\n`, {
        headers: {
            'Content-Type': 'text/plain; charset=utf-8',
        },
    });
};
