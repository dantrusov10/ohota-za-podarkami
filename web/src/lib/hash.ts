export async function hashPin(pin: string, salt = 'ohota-za-podarkami'): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${pin}`)
  const buf = await crypto.subtle.digest('SHA-256', data)
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function verifyPin(pin: string, hash: string): Promise<boolean> {
  if (!hash) return false
  const h = await hashPin(pin)
  return h === hash
}
