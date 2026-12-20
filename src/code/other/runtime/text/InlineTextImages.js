var InlineTextImages = class {
  constructor(onImageLoaded) {
    this._onImageLoaded = onImageLoaded;
  }
  static {
    __name(this, "InlineTextImages");
  }
  _entries = [];
  clear() {
    for (let entry of this._entries) {
      entry.abort.abort();
      entry.bitmap?.close();
      entry.bitmap = null;
    }
    this._entries = [];
  }
  set(images, allowedHosts) {
    this.clear();
    this._entries = images.map((image) => ({ image, bitmap: null, abort: new AbortController() }));
    for (let entry of this._entries) {
      let url;
      try {
        url = new URL(entry.image.src, globalThis.location?.href);
      } catch {
        continue;
      }
      if (!(!["http:", "https:"].includes(url.protocol) || !allowedHosts.includes(url.hostname))) {
        this.load(entry, url.href);
      }
    }
  }
  content(runs) {
    let parts = [];
    let entryIndex = 0;
    for (let run of runs) {
      let cursor = run.start;
      for (; entryIndex < this._entries.length && this._entries[entryIndex].image.start <= run.end;) {
        let entry = this._entries[entryIndex++];
        let start = entry.image.start;
        if (start > cursor) {
          parts.push({
            kind: "text",
            run: { ...run, start: cursor, end: start, text: run.text.slice(cursor - run.start, start - run.start) },
          });
        }
        parts.push({ kind: "image", entry });
        cursor = start;
      }
      if (run.end > cursor) {
        parts.push({ kind: "text", run: { ...run, start: cursor, text: run.text.slice(cursor - run.start) } });
      }
    }
    for (; entryIndex < this._entries.length; entryIndex++)
      parts.push({ kind: "image", entry: this._entries[entryIndex] });
    return parts;
  }
  async load(entry, url) {
    try {
      let response = await fetch(resolveHttpRequestUrl(url), { signal: entry.abort.signal });
      if (!response.ok) return;
      let imageBitmap = await createImageBitmap(await response.blob());
      if (entry.abort.signal.aborted) {
        imageBitmap.close();
        return;
      }
      entry.bitmap = imageBitmap;
      this._onImageLoaded();
    } catch {}
  }
};
