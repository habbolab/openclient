var AssetBundleLibrarySource = class {
  constructor(resolveUrl = new AssetBundleHttpFetcher()) {
    this._fetcher = resolveUrl;
  }
  static {
    __name(this, "AssetBundleLibrarySource");
  }
  async download(urls, { libraryName, signal, maxRetryCount: maxRetryCountOption = 0 }) {
    let maxRetries = Number.isSafeInteger(maxRetryCountOption) ? maxRetryCountOption : 0;
    let failures = [];
    let retryCount = 0;
    for (let url of urls)
      for (;;) {
        signal?.throwIfAborted();
        try {
          let bytes = await this._fetcher.fetchBytes(url, signal);
          if (bytes.ok) return bytes;
          if (bytes.status < 500 || retryCount >= maxRetries) {
            failures.push(`${bytes.url} (status ${bytes.status})`);
            break;
          }
        } catch (error) {
          signal?.throwIfAborted();
          if (!(error instanceof TypeError)) throw error;
          if (retryCount >= maxRetries) {
            if (url === urls.at(-1)) throw error;
            failures.push(`${url} (${error.message})`);
            break;
          }
        }
        await delay_(100 * 2 ** Math.min(retryCount, 4), signal);
        retryCount++;
      }
    throw new Error(`Failed to load HAB asset library "${libraryName}": ${failures.join(", ")}.`);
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
