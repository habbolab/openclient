var BinaryFileLoader = class extends AssetLoaderEventBroker {
  static {
    __name(this, "BinaryFileLoader");
  }
  _url;
  _type;
  _data = null;
  _loader;
  _id;
  constructor(type, urlRequest = null, id = -1) {
    super();
    this._url = urlRequest?.url ?? "";
    this._type = type;
    this._loader = new URLLoader();
    this._loader.dataFormat = "binary";
    this._loader.addEventListener(FlashEvent.COMPLETE, this.loadEventHandler);
    this._loader.addEventListener(FlashProgressEvent.PROGRESS, this.loadEventHandler);
    this._loader.addEventListener(IOErrorEvent.IO_ERROR, this.loadEventHandler);
    this._loader.addEventListener(SecurityErrorEvent.SECURITY_ERROR, this.securityErrorEventHandler);
    this._id = id;
    if (urlRequest != null) {
      this.load(urlRequest);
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
  load(urlRequest) {
    if (this._loader == null) return;
    this._url = urlRequest.url;
    this._data = null;
    this._retries = 0;
    this._loader.dataFormat = "binary";
    let preloadedData = PreloadedResourceRegistry.get(urlRequest.url);
    if (typeof preloadedData == "string") {
      this._data = preloadedData;
      let timer = new Timer(10, 1);
      timer.addEventListener(TimerEvent.TIMER, this.onPreloadedDataTimer);
      timer.start();
      return;
    }
    this._loader.load(urlRequest);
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
  assetLoadEventHandler(event) {
    super.assetLoadEventHandler(event);
  }
  securityErrorEventHandler = __name((event) => {
    this.loadEventHandler(event);
  }, "securityErrorEventHandler");
  onPreloadedDataTimer = __name((event) => {
    let target = event.target;
    target?.stop();
    target?.removeEventListener(TimerEvent.TIMER, this.onPreloadedDataTimer);
    this.loadEventHandler(new FlashEvent(FlashEvent.COMPLETE));
  }, "onPreloadedDataTimer");
  loadEventHandler = __name((event) => {
    this.assetLoadEventHandler(event);
  }, "loadEventHandler");
};
