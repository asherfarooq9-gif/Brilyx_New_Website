/** Kept apart from the 3D code so pages can name an object without loading three.js. */
export const OBJECT_KEYS = ["logo", "pages", "voice", "links"] as const
export type ObjectKey = (typeof OBJECT_KEYS)[number]
