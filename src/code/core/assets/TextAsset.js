var TextAsset = class TextAsset {
  constructor(e, t = null) {
    this._decl = e;
    this._url = t;
  }
  static {
    __name(this, "TextAsset");
  }
  _disposed = false;
  _content = "";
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
      this._content = "";
      this._decl = null;
      this._url = null;
    }
  }
  setUnknownContent(e) {
    if (typeof e == "string") {
      this._content = e;
      return;
    }
    if (e instanceof ByteArray) {
      this._content = e.readUTFBytes(e.length);
      return;
    }
    if (e instanceof Uint8Array) {
      this._content = ByteArray.fromBytesCopy(e).readUTFBytes(e.length);
      return;
    }
    if (e instanceof TextAsset) {
      this._content = e._content;
      return;
    }
    this._content = e == null ? "" : String(e);
  }
  setFromOtherAsset(e) {
    if (!(e instanceof TextAsset)) throw new Error("Provided asset is not of type TextAsset!");
    this._content = e._content;
  }
  setParamsDesc(e) {}
};
