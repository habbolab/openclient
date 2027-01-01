var AssetBundleLibrarySource = class {
  constructor(resolveUrl = new AssetBundleHttpFetcher()) {
    this._fetcher = resolveUrl;
  }
  static {
    __name(this, "AssetBundleLibrarySource");
  }
  async download(e, { libraryName: t, signal: r, maxRetryCount: a = 0 }) {
    let n = Number.isSafeInteger(a) ? a : 0;
    let o = [];
    let d = 0;
    for (let c of e)
      for (;;) {
        r?.throwIfAborted();
        try {
          let bytes = await this._fetcher.fetchBytes(c, r);
          if (bytes.ok) return bytes;
          if (bytes.status < 500 || d >= n) {
            o.push(`${bytes.url} (status ${bytes.status})`);
            break;
          }
        } catch (error) {
          r?.throwIfAborted();
          if (!(error instanceof TypeError)) throw error;
          if (d >= n) {
            if (c === e.at(-1)) throw error;
            o.push(`${c} (${error.message})`);
            break;
          }
        }
        await _i4a42c191d3adea(100 * 2 ** Math.min(d, 4), r);
        d++;
      }
    throw new Error(`Failed to load HAB asset library "${t}": ${o.join(", ")}.`);
  }
  async load(request) {
    let candidates = request.directHabUrl != null ? [request.directHabUrl] : getBundleUrlCandidates(request.sourceUrl);
    if (candidates.length === 0)
      throw new Error(`No HAB URL is available for asset library "${request.libraryName}" from ${request.sourceUrl}.`);
    let bytes = await this.download(candidates, request);
    let bundle = parseAssetBundle(bytes.bytes, bytes.url);
    return finalizeLibraryBundle(bundle, request, bytes.url);
  }
};
