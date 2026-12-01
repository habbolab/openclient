var XmlAsset = class XmlAsset {
  constructor(e, t = null) {
    this._decl = e;
    this._url = t;
  }
  static {
    __name(this, "XmlAsset");
  }
  _disposed = false;
  _unknown = null;
  _content = null;
  get url() {
    return this._url;
  }
  get content() {
    if (this._content == null) {
      this.prepareLazyContent();
    }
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
      this._unknown = null;
      this._content = null;
      this._decl = null;
      this._url = null;
    }
  }
  setUnknownContent(e) {
    this._content = null;
    this._unknown = e;
  }
  prepareLazyContent() {
    if (typeof this._unknown == "string") {
      this._content = xmlFactory(this._unknown);
      return;
    }
    if (this._unknown instanceof ByteArray) {
      this._content = xmlFactory(this._unknown.readUTFBytes(this._unknown.length));
      return;
    }
    if (this._unknown instanceof Uint8Array) {
      let e = ByteArray.fromBytesCopy(this._unknown);
      this._content = xmlFactory(e.readUTFBytes(e.length));
      return;
    }
    if (this._unknown instanceof xmlFactory) {
      this._content = this._unknown;
      return;
    }
    if (this._unknown instanceof XmlAsset) {
      this._content = this._unknown._content;
    }
  }
  setFromOtherAsset(e) {
    if (!(e instanceof XmlAsset)) throw new Error("Provided asset is not of type XmlAsset!");
    this._content = e._content;
  }
  setParamsDesc(e) {}
  toString() {
    return `XmlAsset _url:${this._url} _content:${this._content} _unknown:${String(this._unknown)}`;
  }
};
