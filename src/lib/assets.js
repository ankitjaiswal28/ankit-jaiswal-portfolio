// Fetches binary assets with byte-level progress so the loader can show a real %.
const cache = new Map();

/** @returns {Promise<ArrayBuffer|null>} null on failure (caller shows a fallback). */
export function fetchWithProgress(url, onProgress = () => {}) {
  if (cache.has(url)) return cache.get(url);
  const p = (async () => {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`${res.status}`);
      const total = Number(res.headers.get('content-length')) || 0;
      if (!res.body || !total) {
        const buf = await res.arrayBuffer();
        onProgress(1);
        return buf;
      }
      const reader = res.body.getReader();
      const chunks = [];
      let got = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        got += value.length;
        onProgress(Math.min(got / total, 1));
      }
      const out = new Uint8Array(got);
      let off = 0;
      for (const c of chunks) { out.set(c, off); off += c.length; }
      return out.buffer;
    } catch {
      onProgress(1);
      return null;
    }
  })();
  cache.set(url, p);
  return p;
}

export const AVATAR_URL = `/models/ankit.glb`;
