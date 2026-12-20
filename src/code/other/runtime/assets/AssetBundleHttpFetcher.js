var AssetBundleHttpFetcher = class {
  constructor(resolveUrl = (url) => url) {
    this._resolveUrl = resolveUrl;
  }
  static {
    __name(this, "AssetBundleHttpFetcher");
  }
  async fetchBytes(url, signal) {
    let resolvedUrl = this._resolveUrl(url);
    let response = await fetch(resolvedUrl, { signal });
    let buffer = await response.arrayBuffer();
    return {
      url,
      ok: response.ok,
      status: response.status,
      contentType: response.headers.get("content-type"),
      bytes: new Uint8Array(buffer),
    };
  }
};
var AssetBundleLibrarySource = class {
  constructor(fetcher = new AssetBundleHttpFetcher()) {
    this._fetcher = fetcher;
  }
  static {
    __name(this, "AssetBundleLibrarySource");
  }
  async load(request) {
    let candidates = request.directHabUrl != null ? [request.directHabUrl] : getBundleUrlCandidates(request.sourceUrl);
    if (candidates.length === 0)
      throw new Error(`No HAB URL is available for asset library "${request.libraryName}" from ${request.sourceUrl}.`);
    let failures = [];
    for (let url of candidates) {
      let bytes = await this._fetcher.fetchBytes(url, request.signal);
      if (!bytes.ok) {
        failures.push(`${bytes.url} (status ${bytes.status})`);
        continue;
      }
      let bundle = parseAssetBundle(bytes.bytes, bytes.url);
      return finalizeLibraryBundle(bundle, request, bytes.url);
    }
    throw new Error(`Failed to load HAB asset library "${request.libraryName}": ${failures.join(", ")}.`);
  }
};
