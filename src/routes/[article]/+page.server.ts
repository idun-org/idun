import { error } from '@sveltejs/kit'
import { getEditorialPage } from '#lib/server/editorial.js'

export function load({ params }: { params: { article: string } }) {
  const article = getEditorialPage(params.article)
  if (!article) error(404, 'This page could not be found')
  return { article }
}
