var SoundAsset = class SoundAsset {
  static {
    __name(this, "SoundAsset");
  }
  _disposed = false;
  _content = null;
  _decl;
  _url;
  constructor(decl, url = null) {
    this._decl = decl;
    this._url = url;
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
  setUnknownContent(content) {
    if (content instanceof ByteArray) {
      this._content = new Sound(content);
      return;
    }
    if (content instanceof ArrayBuffer) {
      this._content = new Sound(content);
      return;
    }
    if (typeof content == "function") {
      this._content = new content();
      return;
    }
    if (content instanceof Sound) {
      this._content = content;
      return;
    }
    if (content instanceof SoundAsset) {
      this._content = content._content;
      return;
    }
    this._content = content;
  }
  setFromOtherAsset(soundAsset) {
    if (soundAsset instanceof SoundAsset) {
      this._content = soundAsset._content;
    }
  }
  setParamsDesc(paramsDesc) {}
};
