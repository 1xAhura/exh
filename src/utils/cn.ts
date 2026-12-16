/**
 * Tiny class-name joiner. Keeping this dependency-free avoids pulling in
 * clsx + tailwind-merge for what this design system actually needs.
 */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}
