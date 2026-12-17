interface ResetPreviewEntry {
  url: string;
  expiresAt: number;
}

const PREVIEW_TTL_MS = 2 * 60 * 1000;

const globalForPreview = globalThis as unknown as {
  __pixelmartResetPreview?: Map<string, ResetPreviewEntry>;
};

function getPreviewStore(): Map<string, ResetPreviewEntry> {
  if (!globalForPreview.__pixelmartResetPreview) {
    globalForPreview.__pixelmartResetPreview = new Map();
  }
  return globalForPreview.__pixelmartResetPreview;
}

function pruneExpiredEntries(store: Map<string, ResetPreviewEntry>): void {
  const now = Date.now();
  for (const [key, entry] of store.entries()) {
    if (entry.expiresAt <= now) {
      store.delete(key);
    }
  }
}

export function recordDevResetPreview(email: string, url: string): void {
  if (process.env.NODE_ENV === "production") {
    return;
  }

  const store = getPreviewStore();
  pruneExpiredEntries(store);

  const normalizedEmail = email.trim().toLowerCase();
  store.set(normalizedEmail, {
    url,
    expiresAt: Date.now() + PREVIEW_TTL_MS,
  });

  process.stdout.write(
    `\n[PixelMart Dev] Password reset link for ${normalizedEmail}:\n${url}\n\n`,
  );
}

export function consumeDevResetPreview(email: string): string | null {
  if (process.env.NODE_ENV === "production") {
    return null;
  }

  const store = getPreviewStore();
  const normalizedEmail = email.trim().toLowerCase();
  const entry = store.get(normalizedEmail);
  store.delete(normalizedEmail);

  if (!entry || entry.expiresAt <= Date.now()) {
    return null;
  }

  return entry.url;
}
