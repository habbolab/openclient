var TextAsset = class TextAsset {
  constructor(decl, url = null) {
    this._decl = decl;
    this._url = url;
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
  setUnknownContent(content) {
    if (typeof content == "string") {
      this._content = content;
      return;
    }
    if (content instanceof ByteArray) {
      this._content = content.readUTFBytes(content.length);
      return;
    }
    if (content instanceof Uint8Array) {
      this._content = ByteArray.fromBytesCopy(content).readUTFBytes(content.length);
      return;
    }
    if (content instanceof TextAsset) {
      this._content = content._content;
      return;
    }
    this._content = content == null ? "" : String(content);
  }
  setFromOtherAsset(soundAsset) {
    if (!(soundAsset instanceof TextAsset)) throw new Error("Provided asset is not of type TextAsset!");
    this._content = soundAsset._content;
  }
  setParamsDesc(paramsDesc) {}
};
