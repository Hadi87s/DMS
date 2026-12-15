/** Avatar letters for a user: skips titles like "د." and separators like "-"; one letter for Arabic names. */
export function userInitials(name: string) {
  const words = name.split(/\s+/).filter(w => /^\p{L}{2,}/u.test(w))
  if (!words.length) return name.trim().slice(0, 1)
  return /[a-z]/i.test(words[0]) ? words.slice(0, 2).map(w => w[0].toUpperCase()).join('') : words[0][0]
}
