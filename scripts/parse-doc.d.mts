export const TRANSFORMATIONS: string[];
export function parseDoc(raw: string, name: string, options?: { allowLongDashes?: boolean }): { doc: Record<string, string> | null; problems: string[] };
