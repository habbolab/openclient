var BinaryFileLoader = class extends AssetLoaderEventBroker {
  static {
    __name(this, "BinaryFileLoader");
  }
  _url;
  _type;
  _data = null;
  _loader;
  _id;
  constructor(e, t = null, r = -1) {
    super();
    this._url = t?.url ?? "";
    this._type = e;
    this._loader = new URLLoader();
    this._loader.dataFormat = "binary";
    this._loader.addEventListener(FlashEvent.COMPLETE, this.loadEventHandler);
    this._loader.addEventListener(FlashProgressEvent.PROGRESS, this.loadEventHandler);
    this._loader.addEventListener(IOErrorEvent.IO_ERROR, this.loadEventHandler);
    this._loader.addEventListener(SecurityErrorEvent.SECURITY_ERROR, this.securityErrorEventHandler);
    this._id = r;
    if (t != null) {
      this.load(t);
    }
  }
  get url() {
    return this._url;
  }
  get content() {
    return this._data ?? this._loader?.data ?? null;
  }
  get bytes() {
    return this.content instanceof ByteArray
      ? this.content
      : typeof this.content == "string"
        ? ByteArray.fromUTF8String(this.content)
        : new ByteArray();
  }
  get mimeType() {
    return this._type;
  }
  get bytesLoaded() {
    return this.bytes.length;
  }
  get bytesTotal() {
    return this.bytes.length;
  }
  get id() {
    return this._id;
  }
  load(e) {
    if (this._loader == null) return;
    this._url = e.url;
    this._data = null;
    this._retries = 0;
    this._loader.dataFormat = "binary";
    let t = PreloadedResourceRegistry.get(e.url);
    if (typeof t == "string") {
      this._data = t;
      let r = new Timer(10, 1);
      r.addEventListener(TimerEvent.TIMER, this.onPreloadedDataTimer);
      r.start();
      return;
    }
    this._loader.load(e);
  }
  retry() {
    return this.disposed || this._loader == null || ++this._retries > this._maxRetries
      ? false
      : (this._loader.load(new URLRequest(`${this._url}${this._url.includes("?") ? "&" : "?"}retry=${this._retries}`)),
        true);
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._loader?.removeEventListener(FlashEvent.COMPLETE, this.loadEventHandler);
      this._loader?.removeEventListener(FlashProgressEvent.PROGRESS, this.loadEventHandler);
      this._loader?.removeEventListener(IOErrorEvent.IO_ERROR, this.loadEventHandler);
      this._loader?.removeEventListener(SecurityErrorEvent.SECURITY_ERROR, this.securityErrorEventHandler);
      this._loader = null;
      this._data = null;
      this._type = "";
      this._url = "";
    }
  }
  assetLoadEventHandler(e) {
    super.assetLoadEventHandler(e);
  }
  securityErrorEventHandler = __name((e) => {
    this.loadEventHandler(e);
  }, "securityErrorEventHandler");
  onPreloadedDataTimer = __name((e) => {
    let t = e.target;
    t?.stop();
    t?.removeEventListener(TimerEvent.TIMER, this.onPreloadedDataTimer);
    this.loadEventHandler(new FlashEvent(FlashEvent.COMPLETE));
  }, "onPreloadedDataTimer");
  loadEventHandler = __name((e) => {
    this.assetLoadEventHandler(e);
  }, "loadEventHandler");
};
