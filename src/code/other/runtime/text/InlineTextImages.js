var InlineTextImages = class {
  constructor(onImageLoaded) {
    this._onImageLoaded = onImageLoaded;
  }
  static {
    __name(this, "InlineTextImages");
  }
  _entries = [];
  clear() {
    for (let e of this._entries) {
      e.abort.abort();
      e.bitmap?.close();
      e.bitmap = null;
    }
    this._entries = [];
  }
  set(e, t) {
    this.clear();
    this._entries = e.map((image) => ({ image, bitmap: null, abort: new AbortController() }));
    for (let r of this._entries) {
      let a;
      try {
        a = new URL(r.image.src, globalThis.location?.href);
      } catch {
        continue;
      }
      if (!(!["http:", "https:"].includes(a.protocol) || !t.includes(a.hostname))) {
        this.load(r, a.href);
      }
    }
  }
  content(e) {
    let t = [];
    let r = 0;
    for (let a of e) {
      let s = a.start;
      for (; r < this._entries.length && this._entries[r].image.start <= a.end;) {
        let o = this._entries[r++];
        let start = o.image.start;
        if (start > s) {
          t.push({
            kind: "text",
            run: { ...a, start: s, end: start, text: a.text.slice(s - a.start, start - a.start) },
          });
        }
        t.push({ kind: "image", entry: o });
        s = start;
      }
      if (a.end > s) {
        t.push({ kind: "text", run: { ...a, start: s, text: a.text.slice(s - a.start) } });
      }
    }
    for (; r < this._entries.length; r++) t.push({ kind: "image", entry: this._entries[r] });
    return t;
  }
  async load(e, t) {
    try {
      let r = await fetch(resolveHttpRequestUrl(t), { signal: e.abort.signal });
      if (!r.ok) return;
      let imageBitmap = await createImageBitmap(await r.blob());
      if (e.abort.signal.aborted) {
        imageBitmap.close();
        return;
      }
      e.bitmap = imageBitmap;
      this._onImageLoaded();
    } catch {}
  }
};
