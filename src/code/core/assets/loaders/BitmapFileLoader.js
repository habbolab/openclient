var BitmapFileLoader = class extends BinaryFileLoader {
  static {
    __name(this, "BitmapFileLoader");
  }
  _loaderContext = {};
  _decodedContent = null;
  _contentStale = true;
  constructor(e, urlRequest = null, r = -1) {
    super(e, urlRequest, r);
  }
  get content() {
    if (!this._contentStale) return this._decodedContent;
    let loadedBytes = this.getLoadedBytes();
    if (loadedBytes.length < 1) return null;
    this._contentStale = false;
    this._decodedContent = null;
    if (this._type === "image/png")
      try {
        let t = loadedBytes.clone();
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
  load(urlRequest) {
    this.resetDecodedContent();
    super.load(urlRequest);
  }
  dispose() {
    this.resetDecodedContent();
    super.dispose();
  }
  getLoadedBytes() {
    let data = this._data ?? this._loader?.data ?? null;
    return data instanceof ByteArray
      ? data
      : typeof data == "string"
        ? ByteArray.fromUTF8String(data)
        : new ByteArray();
  }
  resetDecodedContent() {
    this._decodedContent = null;
    this._contentStale = true;
  }
};
