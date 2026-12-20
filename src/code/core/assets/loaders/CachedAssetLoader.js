var CachedAssetLoader = class extends EventDispatcherWrapper {
  static {
    __name(this, "CachedAssetLoader");
  }
  _url;
  _content;
  _mimeType;
  _bytes;
  _id;
  constructor(url, mimeType, content, a = null, s = -1) {
    super();
    this._url = url;
    this._mimeType = mimeType;
    this._content = content;
    this._id = s;
    this._bytes = a ?? this.buildBytes(content);
    if (this._bytes != null) {
      this._bytes.position = 0;
    }
  }
  get url() {
    return this._url;
  }
  get content() {
    return this._content;
  }
  get bytes() {
    return this._bytes ?? new ByteArray();
  }
  get mimeType() {
    return this._mimeType;
  }
  get bytesLoaded() {
    return this._bytes?.length ?? 0;
  }
  get bytesTotal() {
    return this._bytes?.length ?? 0;
  }
  get errorCode() {
    return 0;
  }
  get id() {
    return this._id;
  }
  load(urlRequest) {
    if (urlRequest != null) {
      this._url = urlRequest.url;
    }
    queueMicrotask(() => {
      if (!this.disposed) {
        this.dispatchEvent(new AssetLoaderEvent(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, 0));
      }
    });
  }
  dispose() {
    if (!this.disposed) {
      this._content = null;
      this._bytes = null;
      super.dispose();
    }
  }
  buildBytes(e) {
    return e instanceof ByteArray
      ? e
      : typeof e == "string"
        ? ByteArray.fromUTF8String(e)
        : e instanceof xmlFactory
          ? ByteArray.fromUTF8String(e.toXMLString())
          : ByteArray.fromUTF8String(String(e ?? ""));
  }
};
