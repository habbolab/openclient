var AssetBundleHttpFetcher = class {
  constructor(e = (t) => t) {
    this._rd93da0cb0e74e5 = e;
  }
  static {
    __name(this, "AssetBundleHttpFetcher");
  }
  async fetchBytes(e, signal) {
    let r = this._rd93da0cb0e74e5(e);
    let a = await fetch(r, { signal });
    let n = await a.arrayBuffer();
    return { url: e, ok: a.ok, status: a.status, contentType: a.headers.get("content-type"), bytes: new Uint8Array(n) };
  }
};
