var AssetBundleHttpFetcher = class {
  constructor(urlTransform = (url) => url) {
    this.urlTransform = urlTransform;
  }
  static {
    __name(this, "AssetBundleHttpFetcher");
  }
  async fetchBytes(url, signal) {
    let resolvedUrl = this.urlTransform(url);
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
