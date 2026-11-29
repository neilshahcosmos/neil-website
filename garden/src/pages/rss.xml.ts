import rss from '@astrojs/rss';
import {
    all_entries,
    get_url_from_entry,
    PAGE_TYPE_LABEL
} from '../lib/garden';

export async function GET(context: { site: any; }) {
    const items = await all_entries();
    return rss({
        title: 'Neil Shah',
        description: 'A digital garden: math and physics, essays, projects, games and film reviews',
        site: context.site,
        items: items.map((e) => ({
            title: `${PAGE_TYPE_LABEL[e.collection].one} : ${e.data.title}`,
            description: e.data.description,
            pubDate: e.data.updated ?? e.data.date,
            link: get_url_from_entry(e),
        })),
    });
}
