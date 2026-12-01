var SoundAsset = class SoundAsset {
  static {
    __name(this, "SoundAsset");
  }
  _disposed = false;
  _content = null;
  _decl;
  _url;
  constructor(e, t = null) {
    this._decl = e;
    this._url = t;
  }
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
      this._content = null;
      this._decl = null;
      this._url = null;
      this._disposed = true;
    }
  }
  setUnknownContent(e) {
    if (e instanceof ByteArray) {
      this._content = new Sound(e);
      return;
    }
    if (e instanceof ArrayBuffer) {
      this._content = new Sound(e);
      return;
    }
    if (typeof e == "function") {
      this._content = new e();
      return;
    }
    if (e instanceof Sound) {
      this._content = e;
      return;
    }
    if (e instanceof SoundAsset) {
      this._content = e._content;
      return;
    }
    this._content = e;
  }
  setFromOtherAsset(e) {
    if (e instanceof SoundAsset) {
      this._content = e._content;
    }
  }
  setParamsDesc(e) {}
};
