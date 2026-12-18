import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const appTemplate = readFileSync(new URL('../src/app.html', import.meta.url), 'utf8')
const rootLayout = readFileSync(new URL('../src/routes/+layout.svelte', import.meta.url), 'utf8')

describe('application template security', () => {
  test('does not execute scripts from the global application template', () => {
    expect(appTemplate).not.toMatch(/<script\b/i)
  })

  test('keeps newsletter subscription available as a native form', () => {
    expect(rootLayout).toContain('method="post"')
    expect(rootLayout).toContain('action="https://emailoctopus.com/lists/c8fa6cdc-0d6b-11f1-abc9-07697c2a729d/members/embedded/1.3/add"')
    expect(rootLayout).toMatch(/name="field_0"[\s\S]*type="email"[\s\S]*required/)
  })
})
