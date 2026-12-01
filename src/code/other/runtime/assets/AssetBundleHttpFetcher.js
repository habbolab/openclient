var AssetBundleHttpFetcher = class {
  constructor(e = (t) => t) {
    this._resolveUrl = e;
  }
  static {
    __name(this, "AssetBundleHttpFetcher");
  }
  async fetchBytes(e, t) {
    let r = this._resolveUrl(e);
    let a = await fetch(r, { signal: t });
    let s = await a.arrayBuffer();
    return { url: e, ok: a.ok, status: a.status, contentType: a.headers.get("content-type"), bytes: new Uint8Array(s) };
  }
};
var AssetBundleLibrarySource = class {
  constructor(e = new AssetBundleHttpFetcher()) {
    this._fetcher = e;
  }
  static {
    __name(this, "AssetBundleLibrarySource");
  }
  async load(e) {
    let t = e.directHabUrl != null ? [e.directHabUrl] : getBundleUrlCandidates(e.sourceUrl);
    if (t.length === 0)
      throw new Error(`No HAB URL is available for asset library "${e.libraryName}" from ${e.sourceUrl}.`);
    let r = [];
    for (let a of t) {
      let s = await this._fetcher.fetchBytes(a, e.signal);
      if (!s.ok) {
        r.push(`${s.url} (status ${s.status})`);
        continue;
      }
      let o = parseAssetBundle(s.bytes, s.url);
      return finalizeLibraryBundle(o, e, s.url);
    }
    throw new Error(`Failed to load HAB asset library "${e.libraryName}": ${r.join(", ")}.`);
  }
};
