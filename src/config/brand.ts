// Public display identity and asset paths. No environment-specific settings or secrets.
export const BRAND = {
  name: 'Purla',
  logo: {
    light: '/purla_logo.svg',
    dark: '/purla_logo_white.svg',
  },
  favicon: '/purla_logo.svg',
} as const;

// Resolve the {brand} placeholder once when the locale dictionaries are loaded.
export function withBrandName<T extends Record<string, string>>(
  messages: T,
  name: string = BRAND.name
): Record<keyof T, string> {
  const resolved: Record<keyof T, string> = { ...messages };
  for (const key in messages) {
    resolved[key] = messages[key].replaceAll('{brand}', () => name);
  }
  return resolved;
}
