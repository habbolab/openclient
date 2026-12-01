var ApiRequest = class ApiRequest {
  constructor(e, r) {
    this._requestMethod = e;
    this._uri = r;
  }
  static {
    __name(this, "ApiRequest");
  }
  static ERROR_TYPE_INVALID_CAPTCHA = "invalid-captcha";
  _messageListener = null;
  _urlRequest = null;
  _currentStatus = 0;
  get uri() {
    // patch 065-protocol-file
    return globalThis.__ocWords?.out.get(this._uri) ?? this._uri;
    // end patch 065-protocol-file
  }
  get requestMethod() {
    return this._requestMethod;
  }
  dispose() {
    this._messageListener = null;
    this._urlRequest = null;
    this._requestMethod = "";
    this._uri = "";
    this._currentStatus = 0;
  }
  makeRequest(e, r) {
    r.method = this._requestMethod;
    this._urlRequest = r;
    this._messageListener = e;
    let t = new URLLoader();
    t.dataFormat = URLLoaderDataFormat.TEXT;
    this.configureListeners(t);
    t.load(r);
  }
  configureListeners(e) {
    e.addEventListener(FlashEvent.COMPLETE, this.completeHandler);
    e.addEventListener(FlashEvent.OPEN, this.openHandler);
    e.addEventListener(FlashProgressEvent.PROGRESS, this.progressHandler);
    e.addEventListener(SecurityErrorEvent.SECURITY_ERROR, this.securityErrorHandler);
    e.addEventListener(HTTPStatusEvent.HTTP_STATUS, this.httpStatusHandler);
    e.addEventListener(IOErrorEvent.IO_ERROR, this.apiIoErrorHandler);
  }
  removeListeners(e) {
    e.removeEventListener(FlashEvent.COMPLETE, this.completeHandler);
    e.removeEventListener(FlashEvent.OPEN, this.openHandler);
    e.removeEventListener(FlashProgressEvent.PROGRESS, this.progressHandler);
    e.removeEventListener(SecurityErrorEvent.SECURITY_ERROR, this.securityErrorHandler);
    e.removeEventListener(HTTPStatusEvent.HTTP_STATUS, this.httpStatusHandler);
    e.removeEventListener(IOErrorEvent.IO_ERROR, this.apiIoErrorHandler);
  }
  completeHandler = __name((e) => {
    let r = e.target;
    if (r == null || (this.removeListeners(r), this._messageListener == null)) return;
    let t = typeof r.data == "string" ? r.data : String(r.data ?? "");
    let i = t.startsWith("{") || t.startsWith("[");
    let s = t.startsWith("<");
    try {
      let o = t;
      if (i) {
        o = JSON.parse(t);
      } else {
        if (s) {
          o = t;
        }
      }
      if (this._currentStatus >= 400 || (i && typeof o == "object" && o != null && "error" in o)) {
        let d = o ?? {};
        let c =
          d.error === ApiRequest.ERROR_TYPE_INVALID_CAPTCHA || d.message === ApiRequest.ERROR_TYPE_INVALID_CAPTCHA;
        this._messageListener.apiError(this._uri, this._currentStatus, i ? String(d.error ?? "") : "", o, c);
      } else this._messageListener.dispatchApiResponse(this._uri, o);
    } catch {
      this._messageListener.dispatchApiRawResponse(this._uri, r.data);
    }
  }, "completeHandler");
  openHandler = __name((e) => {}, "openHandler");
  progressHandler = __name((e) => {}, "progressHandler");
  securityErrorHandler = __name((e) => {
    let r = e.target;
    if (r != null) {
      this.removeListeners(r);
    }
    this._messageListener?.apiError(this._uri, -1, SecurityErrorEvent.SECURITY_ERROR, null);
  }, "securityErrorHandler");
  httpStatusHandler = __name((e) => {
    this._currentStatus = e.status;
    this._urlRequest;
  }, "httpStatusHandler");
  apiIoErrorHandler = __name((e) => {
    let r = e.target;
    if (r != null) {
      this.removeListeners(r);
    }
    let t = { message: r?.data ?? e.text };
    let i = false;
    if (typeof r?.data == "string" && r.data.length > 0)
      try {
        let s = JSON.parse(r.data);
        t = s;
        i = s.captcha === true;
      } catch {
        t = r.data;
      }
    this._messageListener?.apiError(this._uri, -2, IOErrorEvent.IO_ERROR, t, i);
  }, "apiIoErrorHandler");
};
