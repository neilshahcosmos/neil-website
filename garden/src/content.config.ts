/*
 * The garden's content model. Each folder in src/content/ is a collection
 * every .md / .mdx file becomes a page at /<collection>/<file-name>/
 */

import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

/*
 * Growth stages:
 *     nebula    - a loose cloud of an idea, unfinished
 *     protostar - taking shape, mostly coherent, still changing
 *     star      - mature and stable
 */

export const STAGES = [ 'nebula', 'protostar', 'star' ] as const;

const common = {
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    stage: z.enum(STAGES).default('nebula'),
    tags: z.array(z.string()).default([]),
    cover: z.string().optional(),
    example: z.boolean().default(false)
}

const essays = defineCollection({
    loader: glob({
        pattern: '**/[^_]*.{md,mdx}',
        base: './src/content/essays'
    }),
    schema: z.object({ 
        ...common, 
        subtitle: z.string().optional()
    }),
});

const thoughts = defineCollection({
    loader: glob({
        pattern: '**/[^_]*.{md,mdx}',
        base: './src/content/thoughts'
    }),
    schema: z.object({ 
        ...common,
    }),
});

const projects = defineCollection({
    loader: glob({
        pattern: '**/[^_]*.{md,mdx}',
        base: './src/content/projects'
    }),
    schema: z.object({ 
        ...common, 
        kind: z.enum(['code', 'game', 'tool', 'site', 'other']).default('code'),
        live: z.string().optional(),
        repo: z.string().optional(),
        play: z.string().optional(), // folder in public/code/play that holds compiled game
    }),
});

const reviews = defineCollection({
    loader: glob({
        pattern: '**/[^_]*.{md,mdx}',
        base: './src/content/reviews'
    }),
    schema: z.object({ 
        ...common,
        stage: z.enum(STAGES).default('star'),
        film: z.string(),
        year: z.number(),
        director: z.string().optional(),
        rating: z.number().min(0).max(10),
        imdb: z.string().regex(/tt\d+/, 'Use an IMDb link, or ID like tt0816692')
                        .transform((s) => s.match(/tt\d+/)![0])
                        .optional(),
    }),
});

export const collections = { essays, thoughts, projects, reviews };
