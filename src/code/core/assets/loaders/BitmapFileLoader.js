var BitmapFileLoader = class extends BinaryFileLoader {
  static {
    __name(this, "BitmapFileLoader");
  }
  _loaderContext = {};
  _decodedContent = null;
  _contentStale = true;
  constructor(e, t = null, r = -1) {
    super(e, t, r);
  }
  get content() {
    if (!this._contentStale) return this._decodedContent;
    let e = this.getLoadedBytes();
    if (e.length < 1) return null;
    this._contentStale = false;
    this._decodedContent = null;
    if (this._type === "image/png")
      try {
        let t = e.clone();
        t.position = 0;
        this._decodedContent = new Bitmap(new PngBitmapDataDecoder().decode(t));
      } catch {
        this._decodedContent = null;
      }
    return this._decodedContent;
  }
  get bytes() {
    return this.getLoadedBytes();
  }
  get loaderContext() {
    return this._loaderContext;
  }
  load(e) {
    this.resetDecodedContent();
    super.load(e);
  }
  dispose() {
    this.resetDecodedContent();
    super.dispose();
  }
  getLoadedBytes() {
    let e = this._data ?? this._loader?.data ?? null;
    return e instanceof ByteArray ? e : typeof e == "string" ? ByteArray.fromUTF8String(e) : new ByteArray();
  }
  resetDecodedContent() {
    this._decodedContent = null;
    this._contentStale = true;
  }
};
