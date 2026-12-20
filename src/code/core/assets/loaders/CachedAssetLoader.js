var CachedAssetLoader = class extends EventDispatcherWrapper {
  static {
    __name(this, "CachedAssetLoader");
  }
  _url;
  _content;
  _mimeType;
  _bytes;
  _id;
  constructor(url, mimeType, content, bytes = null, id = -1) {
    super();
    this._url = url;
    this._mimeType = mimeType;
    this._content = content;
    this._id = id;
    this._bytes = bytes ?? this.buildBytes(content);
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
  buildBytes(content) {
    return content instanceof ByteArray
      ? content
      : typeof content == "string"
        ? ByteArray.fromUTF8String(content)
        : content instanceof xmlFactory
          ? ByteArray.fromUTF8String(content.toXMLString())
          : ByteArray.fromUTF8String(String(content ?? ""));
  }
};
