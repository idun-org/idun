export type IdentityLanguage = 'da' | 'en'

export function identityPath(path: string, query: string, lang: IdentityLanguage) {
  const params = new URLSearchParams(query)
  params.set('lang', lang)
  return `${path}?${params}`
}

export const permissionDescriptions: Record<string, [string, string]> = {
  openid: ['Recognize your account with an identifier unique to this application', 'Genkend din konto med et id, der er unikt for denne tjeneste'],
  profile: ['Read your display name and profile picture', 'Læs dit visningsnavn og profilbillede'],
  email: ['Read your email address and whether it is confirmed', 'Læs din e-mailadresse, og om den er bekræftet'],
  'idun:identity': ['Read whether your identity is verified, by whom and until when', 'Læs, om din identitet er bekræftet, af hvem og indtil hvornår']
}
