/* 
 * garden.ts
 * 
 * Helpers for querying the garden!
 */

import type { Page } from "astro";
import { getCollection, type CollectionEntry } from "astro:content";
import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'

export type PageType = 'essays' | 'thoughts' | 'projects' | 'reviews';
export type Stage = 'nebula' | 'protostar' | 'star';
export type Entry = CollectionEntry<PageType>;

export const STAGES: Stage[] = ['nebula', 'protostar', 'star'];
export const PAGE_TYPES: PageType[] = ['essays', 'thoughts', 'projects', 'reviews'];

export const PAGE_TYPE_LABEL: Record<PageType, { one: string; many: string; blurb: string; }> = {
    essays: {
        one: 'Essay',
        many: 'Essays',
        blurb: 'Longer pieces, opinionated and edited!'
    },
    thoughts: {
        one: 'Thought',
        many: 'Thoughts',
        blurb: 'Short, loose notes!'
    },
    projects: {
        one: 'Project',
        many: 'Projects',
        blurb: 'Code, games, and tools I\'ve built!'
    },
    reviews: {
        one: 'Review',
        many: 'Reviews',
        blurb: 'Films I\'ve watched and what I made of them!'
    }
}
export const STAGE_INFO = {
    nebula: {
        label: 'Nebula',
        blurb: 'A loose cloud of an idea, still unfinished.'
    },
    protostar: {
        label: 'Protostar',
        blurb: 'Taking shape. Mostly coherent, but still accreting.'
    },
    star: {
        label: 'Star',
        blurb: 'Mature and stable. Revisited now and then.'
    }
}

export const get_url_from_entry = (e: Entry) => `/${e.collection}/${e.id}/`

export function fmt_date(date: Date) {
    return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

const by_date = (a: Entry, b: Entry) => 
    (b.data.updated ?? b.data.date).valueOf() - (a.data.updated ?? a.data.date).valueOf();

export async function entries<T extends PageType>(page_type: T): Promise<CollectionEntry<T>[]> {
    const items = await getCollection(page_type);
    return items.sort(by_date);
}

export async function all_entries(): Promise<Entry[]> {
    const lists = await Promise.all(PAGE_TYPES.map(entries));
    return lists.flat().sort(by_date);
}

/*
 * Math notes from the Quarto Project
 */

export interface MathNote {
    title: string;
    description: string;
    date: Date;
    section: string;
    url: string;
    image?: string;
}

export function math_notes(): MathNote[] {
    const math_root = path.resolve(process.cwd(), '../notes');
    if (!fs.existsSync(math_root))
        return [];

    const notes: MathNote[] = []
    for (const section of fs.readdirSync(math_root)) {
        const dir = path.join(math_root, section);
        if (section.startsWith('_') || 
            section.startsWith('.') || 
            !fs.statSync(dir).isDirectory())
            continue;
        
        const index_file = path.join(dir, 'index.qmd');
        if (!fs.existsSync(index_file))
            continue;

        const front_matter = matter(fs.readFileSync(index_file, 'utf8'));
        const section_title = String(front_matter.data.title ?? section);
        
        for (const file of fs.readdirSync(dir)) {
            if (!file.endsWith('.qmd') || file === 'index.qmd')
                continue;

            const { data } = matter(fs.readFileSync(path.join(dir, file), 'utf8'));
            if (data.draft)
                continue;

            const slug = file.replace(/\.qmd$/, '');
            let image: string | undefined;
            if (typeof data.image === 'string')
                image = data.image.startsWith('/') ? `/notes${data.image}` : `/notes/${section}/${data.image}`;

            notes.push({
                title: String(data.title ?? slug),
                description: String(data.description ?? ''),
                date: new Date(data.date ?? 0),
                section: section_title,
                url: `/notes/${section}/${slug}.html`,
                image,
            });
        }
    }

    return notes.sort(
        (a, b) => b.date.valueOf() - a.date.valueOf()
    )
}
