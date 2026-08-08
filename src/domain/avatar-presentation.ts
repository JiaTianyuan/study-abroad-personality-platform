export const AVATAR_PRESENTATIONS = ["masculine", "feminine"] as const;

export type AvatarPresentation = (typeof AVATAR_PRESENTATIONS)[number];

export const PERSONALITY_TYPE_COUNT = 81;
export const TARGET_PORTRAIT_COUNT = PERSONALITY_TYPE_COUNT * AVATAR_PRESENTATIONS.length;
export const TARGET_PERLER_PATTERN_COUNT =
  PERSONALITY_TYPE_COUNT * AVATAR_PRESENTATIONS.length;

export function isAvatarPresentation(value: unknown): value is AvatarPresentation {
  return AVATAR_PRESENTATIONS.includes(value as AvatarPresentation);
}
