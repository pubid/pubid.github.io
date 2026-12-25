import rss from '@astrojs/rss'
import type { APIContext } from 'astro'
import { getCollection } from 'astro:content'

export async function GET(context: APIContext) {
  // `index` is the blog's own collection entry placeholder, not a post.
  const posts = await getCollection('blog', ({ data, id }) => !data.draft && id !== 'index')
  const items = posts
    .map((post) => ({
      title: post.data.title ?? 'Untitled',
      pubDate: post.data.pubDate ?? post.data.date ?? new Date(0),
      description: post.data.description ?? '',
      link: `/blog/${post.id}`,
    }))
    .sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime())

  return rss({
    title: 'PubID Blog',
    description: 'PubID — Universal Publication Identifier: standards-identifier parsing, URN schemes and the identifier-parsing benchmark.',
    site: context.site ?? 'https://www.pubid.com',
    items,
  })
}
