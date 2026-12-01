var UnknownAsset = class {
  constructor(e, t = null) {
    this._decl = e;
    this._url = t;
  }
  static {
    __name(this, "UnknownAsset");
  }
  _disposed = false;
  _content = null;
  get url() {
    return this._url;
  }
  get content() {
    return this._content;
  }
  get disposed() {
    return this._disposed;
  }
  get declaration() {
    return this._decl;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._content = null;
      this._decl = null;
      this._url = null;
    }
  }
  setUnknownContent(e) {
    this._content = e;
  }
  setFromOtherAsset(e) {
    this._content = e.content;
  }
  setParamsDesc(e) {}
  toString() {
    return `UnknownAsset: ${String(this._content)}`;
  }
};
