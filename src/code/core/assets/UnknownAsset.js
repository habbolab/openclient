var UnknownAsset = class {
  constructor(decl, url = null) {
    this._decl = decl;
    this._url = url;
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
  setUnknownContent(content) {
    this._content = content;
  }
  setFromOtherAsset(soundAsset) {
    this._content = soundAsset.content;
  }
  setParamsDesc(paramsDesc) {}
  toString() {
    return `UnknownAsset: ${String(this._content)}`;
  }
};
