var ApiRequest = class ApiRequest {
  constructor(requestMethod, uri) {
    this._requestMethod = requestMethod;
    this._uri = uri;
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
  makeRequest(messageListener, urlRequest) {
    urlRequest.method = this._requestMethod;
    this._urlRequest = urlRequest;
    this._messageListener = messageListener;
    let urlLoader = new URLLoader();
    urlLoader.dataFormat = URLLoaderDataFormat.TEXT;
    this.configureListeners(urlLoader);
    urlLoader.load(urlRequest);
  }
  configureListeners(eventDispatcher) {
    eventDispatcher.addEventListener(FlashEvent.COMPLETE, this.completeHandler);
    eventDispatcher.addEventListener(FlashEvent.OPEN, this.openHandler);
    eventDispatcher.addEventListener(FlashProgressEvent.PROGRESS, this.progressHandler);
    eventDispatcher.addEventListener(SecurityErrorEvent.SECURITY_ERROR, this.securityErrorHandler);
    eventDispatcher.addEventListener(HTTPStatusEvent.HTTP_STATUS, this.httpStatusHandler);
    eventDispatcher.addEventListener(IOErrorEvent.IO_ERROR, this.apiIoErrorHandler);
  }
  removeListeners(eventDispatcher) {
    eventDispatcher.removeEventListener(FlashEvent.COMPLETE, this.completeHandler);
    eventDispatcher.removeEventListener(FlashEvent.OPEN, this.openHandler);
    eventDispatcher.removeEventListener(FlashProgressEvent.PROGRESS, this.progressHandler);
    eventDispatcher.removeEventListener(SecurityErrorEvent.SECURITY_ERROR, this.securityErrorHandler);
    eventDispatcher.removeEventListener(HTTPStatusEvent.HTTP_STATUS, this.httpStatusHandler);
    eventDispatcher.removeEventListener(IOErrorEvent.IO_ERROR, this.apiIoErrorHandler);
  }
  completeHandler = __name((event) => {
    let target = event.target;
    if (target == null || (this.removeListeners(target), this._messageListener == null)) return;
    let responseText = typeof target.data == "string" ? target.data : String(target.data ?? "");
    let isJson = responseText.startsWith("{") || responseText.startsWith("[");
    let isXml = responseText.startsWith("<");
    try {
      let response = responseText;
      if (isJson) {
        response = JSON.parse(responseText);
      } else {
        if (isXml) {
          response = responseText;
        }
      }
      if (
        this._currentStatus >= 400 ||
        (isJson && typeof response == "object" && response != null && "error" in response)
      ) {
        let errorData = response ?? {};
        let isCaptcha =
          errorData.error === ApiRequest.ERROR_TYPE_INVALID_CAPTCHA ||
          errorData.message === ApiRequest.ERROR_TYPE_INVALID_CAPTCHA;
        this._messageListener.apiError(
          this._uri,
          this._currentStatus,
          isJson ? String(errorData.error ?? "") : "",
          response,
          isCaptcha,
        );
      } else this._messageListener.dispatchApiResponse(this._uri, response);
    } catch {
      this._messageListener.dispatchApiRawResponse(this._uri, target.data);
    }
  }, "completeHandler");
  openHandler = __name((event) => {}, "openHandler");
  progressHandler = __name((event) => {}, "progressHandler");
  securityErrorHandler = __name((event) => {
    let target = event.target;
    if (target != null) {
      this.removeListeners(target);
    }
    this._messageListener?.apiError(this._uri, -1, SecurityErrorEvent.SECURITY_ERROR, null);
  }, "securityErrorHandler");
  httpStatusHandler = __name((event) => {
    this._currentStatus = event.status;
    this._urlRequest;
  }, "httpStatusHandler");
  apiIoErrorHandler = __name((event) => {
    let target = event.target;
    if (target != null) {
      this.removeListeners(target);
    }
    let errorData = { message: target?.data ?? event.text };
    let isCaptcha = false;
    if (typeof target?.data == "string" && target.data.length > 0)
      try {
        let parsed = JSON.parse(target.data);
        errorData = parsed;
        isCaptcha = parsed.captcha === true;
      } catch {
        errorData = target.data;
      }
    this._messageListener?.apiError(this._uri, -2, IOErrorEvent.IO_ERROR, errorData, isCaptcha);
  }, "apiIoErrorHandler");
};
