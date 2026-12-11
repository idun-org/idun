import { Marked } from 'marked'
import { editorialPages, type EditorialPage } from '#lib/content/pages.js'
import project from '#lib/content/en/project.md?raw'
import principles from '#lib/content/en/principles.md?raw'
import individuals from '#lib/content/en/individuals.md?raw'
import organisations from '#lib/content/en/organisations.md?raw'
import technology from '#lib/content/en/technology.md?raw'
import privacy from '#lib/content/en/privacy.md?raw'
import governance from '#lib/content/en/governance.md?raw'
import supporters from '#lib/content/en/supporters.md?raw'
import roadmap from '#lib/content/en/roadmap.md?raw'
import faq from '#lib/content/en/faq.md?raw'
import contact from '#lib/content/en/contact.md?raw'

const documents = { project, principles, individuals, organisations, technology, privacy, governance, supporters, roadmap, faq, contact }

export function getEditorialPage(slug: string) {
  if (!Object.hasOwn(editorialPages, slug)) return undefined
  const key = slug as EditorialPage
  const contents: { id: string, title: string }[] = []
  const parser = new Marked({
    renderer: {
      heading({ text, tokens, depth }) {
        const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
        if (depth === 2) contents.push({ id, title: text })
        return `<h${depth} id="${id}">${this.parser.parseInline(tokens)}</h${depth}>`
      }
    }
  })
  // Only repository-authored Markdown is parsed. Never pass user input here.
  const blocks = documents[key].split(/<!-- component:(architecture|repositories|foundations) -->/).map((part, index) => {
    if (index % 2 === 0) return { type: 'markdown' as const, html: parser.parse(part, { async: false }) }
    return { type: part as 'architecture' | 'repositories' | 'foundations' }
  })
  return { slug: key, ...editorialPages[key], blocks, contents, readingMinutes: Math.ceil(documents[key].split(/\s+/).length / 220) }
}
