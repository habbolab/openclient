var AssetBundleHttpFetcher = class {
  constructor(resolveUrl = (t) => t) {
    this._resolveUrl = resolveUrl;
  }
  static {
    __name(this, "AssetBundleHttpFetcher");
  }
  async fetchBytes(e, signal) {
    let r = this._resolveUrl(e);
    let a = await fetch(r, { signal });
    let s = await a.arrayBuffer();
    return { url: e, ok: a.ok, status: a.status, contentType: a.headers.get("content-type"), bytes: new Uint8Array(s) };
  }
};
var AssetBundleLibrarySource = class {
  constructor(fetcher = new AssetBundleHttpFetcher()) {
    this._fetcher = fetcher;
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
      let bytes = await this._fetcher.fetchBytes(a, e.signal);
      if (!bytes.ok) {
        r.push(`${bytes.url} (status ${bytes.status})`);
        continue;
      }
      let o = parseAssetBundle(bytes.bytes, bytes.url);
      return finalizeLibraryBundle(o, e, bytes.url);
    }
    throw new Error(`Failed to load HAB asset library "${e.libraryName}": ${r.join(", ")}.`);
  }
};
