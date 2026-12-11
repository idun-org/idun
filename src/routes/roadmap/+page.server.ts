import { getEditorialPage } from '#lib/server/editorial.js'

export function load() {
  return { article: getEditorialPage('roadmap')! }
}
