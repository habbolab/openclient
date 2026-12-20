var XmlAsset = class XmlAsset {
  constructor(decl, url = null) {
    this._decl = decl;
    this._url = url;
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
  setUnknownContent(unknown) {
    this._content = null;
    this._unknown = unknown;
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
      let byteArray = ByteArray.fromBytesCopy(this._unknown);
      this._content = xmlFactory(byteArray.readUTFBytes(byteArray.length));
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
  setFromOtherAsset(soundAsset) {
    if (!(soundAsset instanceof XmlAsset)) throw new Error("Provided asset is not of type XmlAsset!");
    this._content = soundAsset._content;
  }
  setParamsDesc(paramsDesc) {}
  toString() {
    return `XmlAsset _url:${this._url} _content:${this._content} _unknown:${String(this._unknown)}`;
  }
};
