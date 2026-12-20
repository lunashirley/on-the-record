// One copy of the "looks like private data" patterns: the build refuses content that matches, the live GitHub feed drops items that match.
export const LEAKS = {
  "an email address": /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}/,
  "a phone number": /\+\d{1,3}[ .-]?\d{2,4}[ .-]?\d{3,4}[ .-]?\d{3,4}|\b\d{3}[ .-]\d{3}[ .-]\d{3}\b|\b0\d{1,3}-\d{3,4}-\d{4}\b/,
  "a local file path": /\b[A-Z]:\\\\?[A-Za-z]|\/Users\/|AppData|My Drive/,
  "a long id or key": /\b[0-9a-fA-F]{32,}\b|\b[A-Za-z0-9_-]{40,}\b/,
  "a credential": /\b(password|passwd|api[ _-]?key|secret|token|credential)s?["']?\s*[:=]\s*\S/i,
};
